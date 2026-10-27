const dotenv = require('dotenv').config();
const express = require('express');
const fetch = (...args) => import('node-fetch').then(({ default: fetch }) => fetch(...args));
const cors = require('cors');
const { OpenAI } = require('openai/index.mjs');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3001;

// Configure CORS middleware
app.use(cors(
    {
        "origin": "*",
        "methods": "GET,HEAD,PUT,PATCH,POST,DELETE",
        "preflightContinue": false,
        "optionsSuccessStatus": 204
    }
)
);

// Gemini API endpoint
const GEMINI_API_ENDPOINT = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro:generateContent';


// Parse JSON bodies
app.use(express.json());

// Initialize OpenAI client
const openai = new OpenAI(process.env.OPENAI_API_KEY);

// Set up uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        cb(null, uploadsDir)
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname))
    }
});

const upload = multer({ storage: storage });

/**
 * Handle chat completion requests
 * 
 * @route POST /api/chatCompletion
 * @param {Object} req.body - The request body
 * @param {string} req.body.message - The user's message
 * @param {string} req.body.currentHTML - The current HTML content
 * @param {string} req.body.currentPage - The current page name
 * @returns {Object} The chat completion response
 */
app.post('/api/chatCompletion', async (req, res) => {
    try {
        const { message, currentHTML, currentPage } = req.body;

        // Get Gemini API key from environment variables
        const geminiApiKey = process.env.GEMINI_API_KEY;
        
        if (!geminiApiKey) {
            throw new Error('GEMINI_API_KEY is not set in environment variables');
        }

        const systemPrompt = `You are an AI assistant integrated into a web application. Your role is to help users modify the content of their ${currentPage} page. You will receive the current HTML content and a user's request for changes. Your task is to update the HTML according to the user's instructions.

Guidelines for your responses:
1. Only output the modified HTML code.
2. Include the entire HTML document in your response, not just the changed parts.
3. Do not include any explanations or comments outside the HTML code.
4. Ensure your changes are syntactically correct and maintain the overall structure of the HTML.
5. Do not include markdown syntax like \`\`\`html at the beginning or end of your response.
6. Start your response directly with the <!DOCTYPE html> declaration.

The changes you make will be reflected in real-time on the user's webpage. Accuracy and attention to detail are crucial.`;

        const userMessage = `Current HTML for ${currentPage} page:

${currentHTML}

User request: ${message}

Please modify the HTML based on this request. Return the entire updated HTML document, incorporating the requested changes while maintaining the overall structure and functionality of the page.`;

        // Structure the API request according to Gemini's format
        const geminiRequestBody = {
            contents: [
                {
                    role: "user",
                    parts: [
                        { text: userMessage }
                    ]
                }
            ],
            systemInstruction: {
                parts: [
                    { text: systemPrompt }
                ]
            },
            generationConfig: {
                temperature: 0.2,
                topP: 0.95,
                topK: 40
            }
        };

        // Make API call to Gemini
        const apiUrl = `${GEMINI_API_ENDPOINT}?key=${geminiApiKey}`;
        const response = await fetch(apiUrl, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(geminiRequestBody)
        });

        if (!response.ok) {
            const errorInfo = await response.text();
            throw new Error(`API call failed with status ${response.status}: ${errorInfo}`);
        }

        const data = await response.json();
        
        // Extract the response content from Gemini's response structure
        let content = '';
        if (data.candidates && 
            Array.isArray(data.candidates) && 
            data.candidates[0] && 
            data.candidates[0].content && 
            data.candidates[0].content.parts && 
            data.candidates[0].content.parts[0] && 
            data.candidates[0].content.parts[0].text) {
            
            content = data.candidates[0].content.parts[0].text;
        } else {
            console.log('Unexpected response structure:', JSON.stringify(data));
            content = 'Error: Could not extract content from response';
        }
        
        // Format the response to match what the frontend expects
        const formattedResponse = {
            choices: [
                {
                    message: {
                        content: content
                    }
                }
            ]
        };

        res.json(formattedResponse);

    } catch (error) {
        console.error('Fetch error:', error.message);
        res.status(500).send('An error occurred: ' + error.message);
    }
});

/**
 * Handle audio transcription requests
 * 
 * @route POST /api/transcribe
 * @param {Object} req.file - The uploaded audio file
 * @returns {Object} The transcription result
 */
app.post('/api/transcribe', upload.single('audio'), async (req, res) => {
    console.log('Received transcription request', new Date().toISOString());
    try {
        if (!req.file) {
            console.error('No audio file uploaded', new Date().toISOString());
            return res.status(400).json({ error: 'No audio file uploaded.' });
        }

        console.log('File received:', req.file.originalname, 'Size:', req.file.size, new Date().toISOString());

        const filePath = path.join(uploadsDir, req.file.filename);

        console.log('Starting OpenAI transcription', new Date().toISOString());
        const transcription = await openai.audio.transcriptions.create({
            file: fs.createReadStream(filePath),
            model: "whisper-1",
        });

        console.log('Transcription completed:', transcription, new Date().toISOString());

        // Clean up: remove the uploaded file after transcription
        fs.unlinkSync(filePath);

        console.log('Sending response to client', new Date().toISOString());
        res.json({ text: transcription.text });
    } catch (error) {
        console.error('Transcription error:', error, new Date().toISOString());
        res.status(500).json({ error: 'An error occurred during transcription: ' + error.message });
    }
});

app.post('/api/imageUpload', upload.single('image'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No image uploaded' });
        }

        const currentHTML = req.body.currentHTML || '';
        if (!currentHTML.trim()) {
            return res.status(400).json({ error: 'Missing current HTML content in request' });
        }

        const imagePath = path.join(__dirname, 'uploads', req.file.filename);
        const imageBuffer = fs.readFileSync(imagePath);
        const base64Image = imageBuffer.toString('base64');

        const geminiApiKey = process.env.GEMINI_API_KEY;
        if (!geminiApiKey) {
            throw new Error('GEMINI_API_KEY is not set in environment variables');
        }

        const systemPrompt = `You are an AI assistant integrated into a web application. Your role is to help users update the current page's HTML layout to visually match the design shown in an uploaded image.

Guidelines:
1. Modify the provided current HTML to match the visual style and layout in the image.
2. Preserve semantic meaning and any functional components in the current HTML.
3. Return a complete HTML document starting with <!DOCTYPE html>.
4. Use Tailwind CSS for styling when applicable.
5. Do not include any markdown syntax or extra explanations — only the modified HTML.
6. Use this uploaded image only as a visual reference for styling. Do not copy or modify the text or structure of my page. Just generate CSS to restyle my current HTML to match the design language (fonts, colors, spacing, layout aesthetics) of the uploaded image.`;

        const geminiRequestBody = {
            contents: [
                {
                    role: "user",
                    parts: [
                        {
                            inlineData: {
                                mimeType: req.file.mimetype,
                                data: base64Image
                            }
                        },
                        {
                            text: `Here is the current HTML of the page:\n\n${currentHTML}\n\nUpdate this HTML to visually match the style in the image. Keep the structure and functionality intact where applicable.`
                        }
                    ]
                }
            ],
            systemInstruction: {
                parts: [
                    { text: systemPrompt }
                ]
            },
            generationConfig: {
                temperature: 0.2,
                topP: 0.95,
                topK: 40
            }
        };

        const response = await fetch(`${GEMINI_API_ENDPOINT}?key=${geminiApiKey}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(geminiRequestBody)
        });

        if (!response.ok) {
            const errorInfo = await response.text();
            throw new Error(`Gemini API call failed with status ${response.status}: ${errorInfo}`);
        }

        const data = await response.json();

        let content = '';
        if (
            data.candidates &&
            Array.isArray(data.candidates) &&
            data.candidates[0]?.content?.parts?.[0]?.text
        ) {
            content = data.candidates[0].content.parts[0].text;
        } else {
            console.log('Unexpected response structure:', JSON.stringify(data));
            content = 'Error: Could not extract content from response';
        }

        res.json({
            choices: [
                {
                    message: {
                        content: content
                    }
                }
            ]
        });

        // Clean up uploaded image
        fs.unlinkSync(imagePath);

    } catch (error) {
        console.error('Image upload error:', error.message);
        res.status(500).json({ error: 'Image upload failed: ' + error.message });
    }
});



  
// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
