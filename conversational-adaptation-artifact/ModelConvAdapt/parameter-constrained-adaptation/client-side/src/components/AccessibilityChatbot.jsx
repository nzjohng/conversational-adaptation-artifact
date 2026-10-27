import React, { useState, useRef, useEffect } from 'react';
import { useCurrentStyles } from '../contexts/AdaptiveStylingContext.jsx';
import { usePaymentPrefill } from '../contexts/PaymentPrefillContext.jsx';
import Comparison from './Comparison.jsx'
import { useLayout } from '../contexts/LayoutContext.jsx';
import { useAnalysis } from '../contexts/AnalysisContext.jsx';

const AccessibilityChatbot = ({ styleOffset}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [input, setInput] = useState('');
	const [isLoading, setIsLoading] = useState(false);
	const [step, setStep] = useState('preview'); // e.g preview, submit, modify etc
	const [status, setStatus] = useState(''); // For user feedback
	const [error, setError] = useState('');
	const inputRef = useRef(null);
	//const { currentStyles, setCurrentStyles } = useCurrentStyles();
	const { currentStylesHistory, addNewStyle, removeLatestStyle, removeNoOfStyles } = useCurrentStyles();
	const { paymentPrefill, setPaymentPrefill } = usePaymentPrefill();
	const [noOfModifications, setNoOfModifications] = useState(0); //number of times the user asked for the changes to be modified. used to remove the unecessary versions from the history later
	const { layout, setLayout } = useLayout(); // layout JSON
	const { runQuestion } = useAnalysis();
		var index = currentStylesHistory.length - 1;
	var styleOffsetindex = parseInt(styleOffset);
	if ((index + styleOffsetindex) < 0) {
		styleOffsetindex = 0
	}
	var currentStyles = currentStylesHistory[index + styleOffsetindex];

	// Focus input when chat opens
	useEffect(() => {
		if (isOpen && inputRef.current) {
			inputRef.current.focus();
		}
	}, [isOpen]);

	// Clear status and error after a delay
	useEffect(() => {
		if (status || error) {
			const timer = setTimeout(() => {
				setStatus('');
				setError('');
			}, 4000);
			return () => clearTimeout(timer);
		}
	}, [status, error]);

	
	const looksLikeAnalysis = (txt) => {
		const s = (txt || '').toLowerCase();
		return /(analy|analysis|summary|summari|trend|spend|spending|transactions?|by\s+category|by\s+month|total|average)/.test(s);
	};
const handlePreview = async (e) => {
		if (e) e.preventDefault();

		if (!input.trim()) {
			setError('Please enter a request');
			return;
		}

		setIsLoading(true);
		setError('');
		setStatus('Processing your request...');

		try {
			const response = await fetch("http://localhost:3002/api/chatCompletion", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					message: input.trim(),
					currentStylingParameters: currentStylesHistory[currentStylesHistory.length - 1],
					currentLayout: layout
				}),
			});

			if (!response.ok) {
				throw new Error(`Server error: ${response.status} ${response.statusText}`);
			}

			const data = await response.json();

			// Validate that we received a valid JSON object
			if (!data || typeof data !== 'object') {
				throw new Error('Invalid response format from server');
			}
			console.log(data);

			if (data["newStylingParams"] != null) {
				// Update styles with the response
				addNewStyle(data["newStylingParams"]);
				setStatus('✓ Interface updated successfully!');
				setStep('submit');
			} else if (data["apiExecution"]["makePayment"] != null) { // only one api integrated so it's hardcoded for now
				setPaymentPrefill(data["apiExecution"]["makePayment"]);
				setStatus('✓ Payment details prefilled!');
				setInput('');
			} else if (data["modifyLayout"] != null) {
				setLayout(data["modifyLayout"]);
				setStatus('✓ Layout modified!');
				setInput('');				
			
			} else if (looksLikeAnalysis(input)) {
				try {
					await runQuestion(input.trim());
					setStatus('✓ Analysis generated — open the AI Analysis panel to view results');
					setInput('');
				} catch (_) {
					setError('Could not generate analysis. Try rephrasing.');
				}
}


		} catch (err) {
			console.error('Chatbot API error:', err);

			// Provide user-friendly error messages
			if (err.name === 'TypeError' && err.message.includes('fetch')) {
				setError('Unable to connect to server. Please check your connection.');
			} else if (err.message.includes('Server error: 5')) {
				setError('Server error occurred. Please try again later.');
			} else if (err.message.includes('Server error: 4')) {
				setError('Request error. Please check your input and try again.');
			} else {
				setError('Something went wrong. Please try again.');
			}

			setStatus('');
		} finally {
			setIsLoading(false);
		}
	};

	const handleReject = async (e) => {
		setInput(''); // Clear input after successful submission
		removeLatestStyle();
		setStatus('✓ Interface updated successfully!');
		setStep('preview');
		setNoOfModifications(0);
	};

	const handleSubmit = async (e) => {
		setInput('')
		setStep('preview');
		removeNoOfStyles(noOfModifications);
		setNoOfModifications(0);
	};

	const handleModify = async (e) => {
		setInput('')
		setStep('modify');
		setNoOfModifications(noOfModifications + 1);
	};

	const handleKeyPress = (e) => {
		if (e.key === 'Enter' && !e.shiftKey) {
			e.preventDefault();
			handlePreview(e);
		}
	};

	const toggleChat = () => {
		setIsOpen(!isOpen);
		if (!isOpen) {
			setError('');
			setStatus('');
		}
	};

	return (
		<>
			{(step === "submit" || step === "modify") && <Comparison />}
			{/* Floating Button */}
			<button
				onClick={toggleChat}
				className={`fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-lg transition-all duration-300 z-50 flex items-center justify-center ${isOpen
					? 'bg-red-500 hover:bg-red-600 rotate-45'
					: `${currentStyles.background_colours.accent_colour} hover:bg-blue-700 hover:scale-110`
					}`}
				aria-label={isOpen ? 'Close accessibility assistant' : 'Open accessibility assistant'} 
			>
				{isOpen ? (
					<svg className={`w-6 h-6 ${currentStyles.text.accented_component_text_colour}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
					</svg>
				) : (
					<svg className={`w-6 h-6 ${currentStyles.text.accented_component_text_colour}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
					</svg>
				)}
			</button>

			{/* Chat Interface */}
			{isOpen && (
				<div className={`${currentStyles.text.primary_text_colour} ${currentStyles.background_colours.primary_colour} fixed bottom-24 right-6 w-96 max-w-[calc(100vw-3rem)] rounded-xl shadow-2xl border border-gray-200 z-40 overflow-hidden`}>
					{/* Header */}
					<div className={`${currentStyles.background_colours.accent_colour} px-4 py-3`}> 
						<div className="flex items-center justify-between"> 
							<div>
								<h3 className={`${currentStyles.text.accented_component_text_colour} ${currentStyles.text.heading}`}>Assistant</h3>
								<p className={`${currentStyles.text.accented_component_text_colour} ${currentStyles.text.paragraph}`}>Make interface adjustments or perform tasks with natural language</p>
							</div>
							<button
								onClick={toggleChat}
								className="text-white hover:text-blue-200 transition-colors"
								aria-label="Close"
							>
								<svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
								</svg>
							</button>
						</div>
					</div>

					{/* Content Area */}
					<div className="p-4 max-h-80 overflow-y-auto">
						{/* Status/Error Messages */}
						{status && (
							<div className="mb-3 p-3 bg-green-50 border border-green-200 rounded-lg">
								<p className="text-green-800 text-sm font-medium">{status}</p>
							</div>
						)}

						{error && (
							<div className="mb-3 p-3 bg-red-50 border border-red-200 rounded-lg">
								<p className="text-red-800 text-sm font-medium">{error}</p>
							</div>
						)}

						{/* Instructions */}
						{!status && !error && (
							<div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
								<p className="text-blue-800 text-sm">
									<strong>How to use:</strong> If you would like to make changes to the interface, please describe them.
									E.g.: "Make the text larger", "Increase contrast", or "Change colors for better visibility".
									You can also make payments: "Please pay $30 to Sam for lunch". Interactions with this chatbot may be stored by Google
									and managed under their privacy policy https://policies.google.com/privacy
								</p>
							</div>
						)}

						{/* Input Section */}
						<div className="space-y-3">
							<div>
								<label htmlFor="accessibility-input" className="sr-only">
									Describe your request
								</label>
								<textarea
									id="accessibility-input"
									ref={inputRef}
									value={input}
									onChange={(e) => setInput(e.target.value)}
									onKeyPress={handleKeyPress}
									placeholder="Describe your request..."
									className="w-full p-3 border border-gray-300 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
									rows={3}
									disabled={isLoading}
								/>
							</div>

							<div className="flex justify-between items-center">
								<span className="text-xs text-gray-500">
									Press Enter to send, Shift+Enter for new line
								</span>
								{(step === "preview" || step === "modify") &&
									<button
										onClick={handlePreview}
										disabled={isLoading || !input.trim()}
										className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
									>
										{isLoading ? (
											<>
												<svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
													<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
													<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
												</svg>
												<span>Processing...</span>
											</>
										) : (
											<>
												<span>Go!</span>
												<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
												</svg>
											</>
										)}
									</button>}
								{step === "submit" &&
									<button
										onClick={handleReject}
										disabled={isLoading || !input.trim()}
										className="px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 focus:ring-2 focus:ring-red-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
									>
										{isLoading ? (
											<>
												<svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
													<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
													<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
												</svg>
												<span>Processing...</span>
											</>
										) : (
											<>
												<span>Reject Changes</span>
												<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
												</svg>
											</>
										)}
									</button>}
								{step === "submit" &&
									<button
										onClick={handleSubmit}
										disabled={isLoading || !input.trim()}
										className="px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
									>
										{isLoading ? (
											<>
												<svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
													<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
													<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
												</svg>
												<span>Processing...</span>
											</>
										) : (
											<>
												<span>Apply Changes</span>
												<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
												</svg>
											</>
										)}
									</button>}
								{step === "submit" &&
									<button
										onClick={handleModify}
										disabled={isLoading || !input.trim()}
										className="px-4 py-2 bg-green-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center space-x-2"
									>
										{isLoading ? (
											<>
												<svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
													<circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
													<path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
												</svg>
												<span>Processing...</span>
											</>
										) : (
											<>
												<span>Modify Changes</span>
												<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
													<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
												</svg>
											</>
										)}
									</button>}
							</div>
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default AccessibilityChatbot;