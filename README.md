# Conversational Software Adaptation

This repository provides the source implementations of two conversational software adaptation prototypes and anonymised instruments from the second user study.

- **ConvAdapt (2024):** explores conversational interface adaptation through generated changes to interface code.
- **ModelConvAdapt (2025):** translates natural-language requests into runtime style and arrangement models, payment-preparation payloads and transaction-analysis plans interpreted by existing application code.

## Repository contents

- `ConvAdapt/my-conv-adap-app/`: ConvAdapt frontend.
- `ConvAdapt/server-side/`: ConvAdapt backend.
- `ConvAdapt/client-side(ARCHIVED - NOT IN USE)/`: earlier, archived frontend.
- `MyConvAdapt/parameter-constrained-adaptation/client-side/`: ModelConvAdapt React frontend.
- `MyConvAdapt/parameter-constrained-adaptation/server-side/`: ModelConvAdapt Express backend.
- `UserStudy/`: anonymised questionnaire, invitation and explanatory statement.

## ModelConvAdapt

ModelConvAdapt demonstrates four forms of conversational support:

1. Changing presentation through a shared style model containing Tailwind classes.
2. Rearranging existing components through page-specific placement choices.
3. Preparing payment forms from structured fields.
4. Generating analysis plans for execution over locally held demonstration transactions.

The main chatbot uses an LLM selector followed by a specialised prompt for styling, arrangement or payment preparation. Analysis has a dedicated panel and a limited keyword-based fallback from the chatbot.

Style changes include comparison, rejection and modification controls, together with an in-memory history for returning to earlier style versions. These facilities do not provide general rollback for arrangement changes or task payloads.

Payment processing is simulated. The application does not connect to a banking service or transfer funds.

## Running ModelConvAdapt

### Requirements

- Node.js and npm.
- A Gemini API credential.
- An OpenAI API credential for the supplied server's OpenAI client initialisation.

Credentials must be supplied locally and must not be committed to the repository.

### Backend

From the repository root:

```bash
cd ModelConvAdapt/parameter-constrained-adaptation
npm install
```

Create a local file named `server-side/.env`:

```dotenv
GEMINI_API_KEY=YOUR_GEMINI_API_CREDENTIAL
OPENAI_API_KEY=YOUR_OPENAI_API_CREDENTIAL
PORT=3002
```

Then start the server:

```bash
cd server-side
node server.js
```

The backend uses port 3002 by default.

### Frontend

In a separate terminal, from the repository root:

```bash
cd ModelConvAdapt/parameter-constrained-adaptation/client-side
npm install
npm run dev
```

Open the local address printed by Vite. The frontend expects the backend at `http://localhost:3002`.

### Model configuration

The supplied server configures
`gemini-2.5-flash-lite-preview-06-17`.

| Request | Temperature | topP | topK | Maximum output tokens |
|---|---:|---:|---:|---:|
| Intent selector | 0.3 | 0.8 | 40 | 2048 |
| Style, arrangement and payment preparation | 0.1 | 0.8 | 40 | 2048 |
| Analysis planner | 0.1 | Not explicitly specified | 40 | 1024 |

Prompts and generation settings are embedded in `server-side/server.js`.

This is the configuration recorded in the supplied source snapshot. Running the application requires access to the configured model endpoint. Substituting another model changes the configuration and may change its behaviour.

## ConvAdapt

This 2024 implementation contains a Next.js frontend and a separate backend. Its frontend uses Firebase services.

See `ConvAdapt/my-conv-adap-app/README.md` for setup instructions and `2024/server-side/.env-example` for configuration placeholders. The supplied backend references Gemini and OpenAI services.

The archived frontend is retained for completeness and is not the main ConvAdapt implementation.

## Data handling

ModelConvAdapt sends conversational requests to its backend and the configured cloud model.

For styling and arrangement requests, the frontend supplies its current style and arrangement models to the backend. The specialised LLM prompt receives the model relevant to the selected pathway.

For transaction analysis, the model receives the question, column definitions, observed category and status values, and dataset metadata. Raw transaction rows remain in the browser, where accepted plans are executed.

Payment requests may disclose recipient details, amounts and descriptions included in the user's message. Use demonstration information when trying the application.

## Study 2 instruments

The `UserStudy/` directory contains:

- `SurveyQuestions.pdf`
- `InvitationforUserStudy.pdf`
- `ExplanatoryStatement.pdf`

These are anonymised copies of the study materials. Investigator, institutional and contact details have been removed for anonymous review.

The study procedure comprised free exploration, instructed activities and a questionnaire. The questionnaire covers prior chatbot experience, interface adaptation, task support, privacy, fairness and willingness to use conversational adaptation.

No participant responses, consent records or identifiable participant data are included.

## Scope of this artifact

This repository contains research prototype implementations, rather than a production banking application.

Generated responses require checking. Style and arrangement handling does not enforce all constraints requested in the prompts, including colour contrast and mutually exclusive layout choices. Analysis plans undergo server-side checks before browser-side execution, but these checks do not establish that a plan matches the user's intent.

The source is provided to support inspection of the architecture, prompts, runtime representations and study instruments.
