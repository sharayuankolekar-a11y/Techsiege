# Accessibility Bridge — Backend API

Backend server for the **Accessibility Bridge** TechSiege hackathon project. It powers real-time patient/visitor and hospital staff communication, request lifecycle persistence, and Groq AI plain-language simplification, multilingual translation (`en`, `kn`, `hi`), and staff reply suggestions.

---

## Project Structure

```text
backend/
├── src/
│   ├── config/
│   │   ├── constants.js        # Pictogram options, languages, quick responses, demo seed
│   │   ├── env.js              # Environment variable loader and defaults
│   │   └── socket.js           # Socket.IO server & broadcast helpers
│   ├── controllers/
│   │   ├── aiController.js     # AI endpoints (simplify, translate, suggest)
│   │   ├── healthController.js # Health check handler
│   │   ├── optionsController.js# Canonical options handler
│   │   └── requestController.js# Request CRUD & workflow handlers
│   ├── middleware/
│   │   ├── errorHandler.js     # 404 + centralized safe error handler
│   │   ├── rateLimiter.js      # Standard & AI rate limiters
│   │   └── validateRequest.js  # Zod validation middleware
│   ├── routes/
│   │   ├── aiRoutes.js
│   │   ├── healthRoutes.js
│   │   ├── index.js
│   │   ├── optionsRoutes.js
│   │   └── requestRoutes.js
│   ├── services/
│   │   ├── groqAiService.js    # Groq SDK integration
│   │   └── requestService.js   # Request business logic & JSON file persistence
│   ├── utils/
│   │   ├── appError.js         # Operational error class
│   │   └── sanitize.js         # Input sanitization & time formatting
│   ├── validators/
│   │   ├── aiValidators.js     # Zod schemas for AI routes
│   │   └── requestValidators.js# Zod schemas for request routes
│   ├── app.js                  # Express app configuration
│   └── server.js               # HTTP + Socket.IO entry point
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

---

## Setup & Running Locally (PowerShell)

1. Navigate to the `backend` folder:
   ```powershell
   cd backend
   ```

2. Create `.env` from `.env.example` and add your Groq API key:
   ```powershell
   Copy-Item .env.example .env
   ```
   Edit `backend/.env` and replace `your_groq_api_key_here` with your real `GROQ_API_KEY`.

3. Start the development server (auto-reloads with `nodemon`):
   ```powershell
   npm run dev
   ```
   Or start in standard mode:
   ```powershell
   npm start
   ```

The server runs on `http://localhost:5000` by default.

---

## Frontend Integration Notes

- **CORS:** Configured for `http://localhost:5173` and `http://127.0.0.1:5173` (configurable via `CLIENT_ORIGIN`).
- **Plain-Language Simplification (`VITE_SIMPLIFY_API_URL`):**
  In the frontend root `.env`, you can set:
  ```env
  VITE_SIMPLIFY_API_URL=http://localhost:5000/api/ai/simplify
  ```
  `POST /api/ai/simplify` accepts `{ "text": "..." }` and returns `{ "success": true, "simplifiedText": "...", "source": "backend-ai", ... }`, matching `src/context/CommunicationContext.jsx`.

---

## Data Storage Note

Requests are persisted locally in `backend/data/requests.json` (auto-seeded with `REQ-1042` on first startup). This avoids requiring an external database server during the hackathon demo while keeping requests across server restarts. For multi-server hospital production, replace `requestService.js` persistence with PostgreSQL (or MongoDB) plus authentication and audit logging.

---

## API Reference

Base URL: `http://localhost:5000/api`

### 1. Health Check
- **`GET /api/health`**
  - **Response (`200 OK`):** Server status, uptime, storage stats, Socket.IO status, and `features.aiConfigured` (`true`/`false`).

### 2. Communication Options
- **`GET /api/options`**
  - **Response (`200 OK`):** Canonical `communicationOptions`, `languageOptions` (`en`, `kn`, `hi`), `quickResponses`, and `accessibilityNeeds`.

### 3. Communication Requests Workflow
- **`GET /api/requests`**
  - **Query params:** `status` (`all` | `pending` | `responded`), `category` (optional), `search` (optional)
  - **Response (`200 OK`):** `{ success: true, data: { requests: [...], stats: { total, pending, responded } } }`

- **`GET /api/requests/:id`**
  - **Response (`200 OK`):** `{ success: true, data: { request } }`

- **`POST /api/requests`**
  - **Body:**
    ```json
    {
      "selectedPictograms": ["need-register"],
      "customMessage": "I need help finding counter 3.",
      "language": "en"
    }
    ```
    *(Accepts pictogram IDs or `{ id, label, category }` objects. At least one pictogram or non-empty `customMessage` is required.)*
  - **Response (`201 Created`):** `{ success: true, data: { request } }`

- **`PATCH /api/requests/:id/respond`**
  - **Body:** `{ "staffResponse": "Please go to counter number 3." }` *(also accepts `responseText`)*
  - **Response (`200 OK`):** `{ success: true, data: { request } }`

- **`POST /api/requests/:id/confirm`**
  - Marks the visitor's feedback as `understood` and generates `confirmationMessage`.
  - **Response (`200 OK`):** `{ success: true, data: { request } }`

- **`POST /api/requests/:id/clarify`**
  - **Body:** `{ "clarificationNote": "I actually need a wheelchair." }` *(also accepts `correctionText`)*
  - Moves request back to `pending` so staff can reply again.
  - **Response (`200 OK`):** `{ success: true, data: { request } }`

- **`POST /api/requests/:id/simplify`**
  - Uses Groq AI to simplify the request's `staffResponse` and stores `simplifiedExplanation`.
  - **Response (`200 OK`):** `{ success: true, simplifiedText, source: "backend-ai", model, data: { request } }`
  - **Error (`503`):** If `GROQ_API_KEY` is missing or Groq is unavailable.

- **`DELETE /api/requests/:id`**
  - Deletes a request by ID.
  - **Response (`200 OK`):** `{ success: true, data: { deletedId } }`

- **`POST /api/requests/reset`**
  - Resets stored requests back to the initial demo sample (`REQ-1042`).
  - **Response (`200 OK`):** `{ success: true, data: { requests, stats } }`

### 4. Groq AI Endpoints
- **`POST /api/ai/simplify`**
  - **Body:** `{ "text": "Please proceed to counter 3...", "language": "en", "requestId": "REQ-1043" }` (`language` and `requestId` optional)
  - **Response (`200 OK`):** `{ success: true, simplifiedText, source: "backend-ai", language, model }`

- **`POST /api/ai/translate`**
  - **Body:** `{ "text": "Please wait here.", "targetLanguage": "kn", "sourceLanguage": "en" }` (`sourceLanguage` optional, defaults to `"auto"`)
  - **Response (`200 OK`):** `{ success: true, data: { translatedText, sourceLanguage, targetLanguage, model } }`

- **`POST /api/ai/suggest-response`**
  - **Body:** `{ "message": "I am in pain.", "category": "Urgent Medical", "language": "en" }`
  - **Response (`200 OK`):** `{ success: true, data: { suggestedResponses: ["...", "...", "..."], language, model } }`

---

## Socket.IO Real-Time Events

Clients connecting to `http://localhost:5000` receive live updates:
- `request:created` -> `{ request, stats }`
- `request:updated` -> `{ request, stats }`
- `request:deleted` -> `{ id, stats }`
- `session:reset` -> `{ requests, stats }`

Clients may optionally emit `join:role` with `'patient'` or `'staff'`.
