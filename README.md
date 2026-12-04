# Accessibility Bridge

Accessibility Bridge is a multilingual, accessibility-first healthcare communication platform designed to help patients and hospital staff communicate clearly during clinical consultations. It combines split-screen WebRTC video calling, bidirectional live speech recognition and translation (English, Kannada, and Hindi), visual communication pictograms, browser-native speech synthesis, and an interactive Accessibility Knowledge Hub.

---

## About the Project

Hospital and clinic interactions frequently break down when patients and staff do not share a spoken language or when patients rely on assistive communication modes (visual, auditory, cognitive, or screen-reader support). Misunderstood symptoms, rushed verbal instructions, and unverified translations create clinical risk and anxiety.

Accessibility Bridge addresses this by providing:
- Structured patient communication via multilingual pictograms, free-text input, or live speech recognition.
- Side-by-side split-screen WebRTC video calls with live speech transcripts and near-real-time translations.
- Explicit translation status indicators (`success`, `unavailable`, `not_needed`) so translation failures never silently display untranslated text as a translation.
- Dedicated patient confirmation workflows (`Confirm Understanding`, `Repeat`, `Clarify`, and `AI Simplify`).
- Accessibility modules and learning resources tailored for Autism, ADHD, Blind, Deaf, Deafblind, and general/cardiac/renal health support.

---

## Key Features

- **Role-Based Patient & Staff Dashboards**
  - **Patient Dashboard (`/patient/dashboard`)**: Send communication requests using preset pictograms, text, or voice; view staff replies and simplified plain-language guidance; confirm understanding or request repetition/clarification; join live video consultations.
  - **Staff Dashboard (`/staff/dashboard`)**: Inspect incoming patient requests with original messages and English translations; draft, speak, or trigger AI-suggested replies; send responses translated into the patient's selected language; manage live video consultations.
- **Two-Way Video Calling (WebRTC + Socket.IO)**
  - Authenticated request-scoped consultation rooms (`call:<requestId>` or `consultation:<userId>`).
  - Peer-to-peer WebRTC offer, answer, and ICE candidate exchange over Socket.IO, with camera/microphone permission error reporting, mute/unmute, camera toggle, call status, and automatic fallback to text communication if media fails.
- **Bidirectional Real-Time Speech Recognition & Translation**
  - Uses the browser Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) to capture interim and final speech in English (`en`), Kannada (`kn`), and Hindi (`hi`).
  - Relays speech events and debounced translations across any of the 6 cross-language pairs (`en <-> kn`, `en <-> hi`, `kn <-> hi`) over authenticated Socket.IO events (`live:speech-update`, `live:speech-translate`, `live:translation-update`).
- **Explicit Translation Failure Visibility**
  - Backend request enrichment and live Socket.IO translation emit explicit `translationStatus` metadata (`success`, `unavailable`, `not_needed`).
  - When Groq translation fails or returns empty text, original messages are preserved and the UI displays an explicit unavailability warning instead of fabricating output or mislabeling untranslated text.
- **Text-to-Speech (TTS) Accessibility Support**
  - Clinical patient and staff communication strictly uses local browser voices (`window.speechSynthesis`) and displays a clear fallback notice if a matching local voice is unavailable.
  - Static public Visual Communication Cards in the Knowledge Hub can fall back to `GET /api/knowledge/tts`, which is server-restricted to an allowlist of approved public card phrases.
- **Knowledge Hub & Accessibility Support Sections**
  - Structured categories, lessons (with step-by-step predictable guidance), quizzes scored server-side without leaking answer keys, 10 multilingual Visual Communication Cards, AI assistant endpoints (`/ask`, `/simplify`, `/practice`), learning progress, and saved accessibility preferences.
  - Eight dedicated support sections covering Autism, ADHD, Blind, Deaf, Deafblind, Heart Health, Kidney Health, and General Health.
- **Authentication, Ownership & Security Controls**
  - Google OAuth sign-in via Supabase Auth paired with server-side email allowlist verification (`AUTHORIZED_PATIENT_EMAIL`, `AUTHORIZED_STAFF_EMAIL`), fail-closed guards, request ownership enforcement, `helmet` security headers, origin-restricted CORS, Zod request validation, and API/AI rate limiting.

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 6, React Router DOM 7, Tailwind CSS v4, Lucide React |
| **Backend** | Node.js (CommonJS), Express 5, Helmet, CORS, Express Rate Limit, Zod |
| **Database & Auth** | Supabase (`@supabase/supabase-js`), PostgreSQL with Row Level Security (RLS), Google OAuth via Supabase Auth, local JSON fallback storage (`data/requests.json`, `data/knowledge-hub.json`) when Supabase is unconfigured |
| **Real-Time Communication** | Socket.IO 4.8 (`socket.io` / `socket.io-client`), WebRTC (`RTCPeerConnection` with Google STUN servers) |
| **AI, Translation & Speech** | Groq SDK (`groq-sdk`, default model `openai/gpt-oss-120b`), Web Speech API (`SpeechRecognition` & `window.speechSynthesis`), allowlist-restricted `/api/knowledge/tts` proxy for public Knowledge Hub cards |
| **Testing & Build** | Node.js built-in test runner (`node --test`), Vite production bundler (`vite build`) |

---

## Project Architecture

1. **Client Application (`frontend/`)**:
   - Authenticates users with Supabase Google OAuth and attaches the Supabase JWT access token to REST requests (`Authorization: Bearer <token>`) and Socket.IO handshakes (`auth.token`).
   - Captures audio/video via `navigator.mediaDevices.getUserMedia` (`useWebRtcCall`), speech transcripts via the Web Speech API (`useSpeechRecognition` / `useLiveSpeechTranslation`), and local audio output via `window.speechSynthesis` (`useSpeechSynthesis`).
2. **API & Signaling Server (`backend/`)**:
   - Validates tokens on every protected REST route (`requireAuth`, `requireRole`) and Socket.IO connection before joining user/role rooms (`user:<id>`, `role:staff`, `call:<requestId>`).
   - Persists communication requests and Knowledge Hub progress/preferences to Supabase PostgreSQL (or local JSON files in `backend/data/` when Supabase is not configured).
   - Calls Groq (`groqAiService` / `knowledgeAiService`) for translation, plain-language simplification, staff response suggestions, and Knowledge Hub AI tools.
   - Relays WebRTC SDP offers/answers, ICE candidates, media state, and live speech/translation events between authorized peers in the same consultation room.

```mermaid
flowchart LR
  Patient["Patient Browser (React + WebRTC + Web Speech API)"]
  Staff["Staff Browser (React + WebRTC + Web Speech API)"]
  API["Express + Socket.IO Server (backend/)"]
  Supa["Supabase Auth + PostgreSQL (RLS)"]
  Groq["Groq AI API (Translation and Simplification)"]

  Patient <-->|"WebRTC Media P2P"| Staff
  Patient <-->|"REST + Socket.IO (JWT)"| API
  Staff <-->|"REST + Socket.IO (JWT)"| API
  API <-->|"JWT Verification and Data"| Supa
  API <-->|"Translation and AI Requests"| Groq
```

---

## Project Folder Structure

```text
Techsiege/
├── backend/
│   ├── src/
│   │   ├── config/          # Environment loader, constants, Socket.IO signaling, Supabase admin client
│   │   ├── controllers/     # Route handlers (auth, health, options, requests, ai, knowledge)
│   │   ├── data/            # Knowledge Hub categories, lessons, cards, quizzes, and resources
│   │   ├── middleware/      # Auth/role checks, Zod validation, rate limiting, error handling
│   │   ├── routes/          # Express route definitions mounted under /api
│   │   ├── services/        # Auth, request persistence, Groq AI, Knowledge Hub, and TTS services
│   │   ├── utils/           # Error classes and text sanitization helpers
│   │   ├── validators/      # Zod schemas for request payloads and query parameters
│   │   ├── app.js           # Express app, Helmet, CORS, JSON limit, and rate limit wiring
│   │   └── server.js        # HTTP server + Socket.IO startup and graceful shutdown
│   ├── tests/               # Node test suites (auth/requests, Knowledge Hub, translation, WebRTC)
│   ├── .env.example         # Backend environment template
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/      # Shared UI, split-screen video/communication, Knowledge Hub components
│   │   ├── context/         # AuthContext, CommunicationContext, AccessibilityContext
│   │   ├── data/            # Pictogram definitions and quick clinical replies
│   │   ├── hooks/           # useWebRtcCall, useSpeechRecognition, useLiveSpeechTranslation, useSpeechSynthesis
│   │   ├── layouts/         # Page shell and section layouts
│   │   ├── lib/             # Supabase browser client
│   │   ├── pages/           # Login, Landing, Patient/Staff dashboards, Knowledge Hub, Accessibility pages
│   │   ├── routes/          # React Router route configuration and role-protected routes
│   │   ├── sections/        # Eight disability and health support modules
│   │   ├── services/        # REST API clients and AI helper modules
│   │   ├── styles/          # Tailwind CSS and accessibility theme utilities
│   │   └── utils/           # Voice/locale matching, Braille, sign language, and category helpers
│   ├── .env.example         # Frontend environment template
│   └── package.json
└── supabase/
    ├── migrations/          # PostgreSQL schema, triggers, RLS policies, and privilege grants
    └── README.md            # Supabase SQL setup and OAuth configuration notes
```

---

## Installation and Setup

### Prerequisites
- Node.js 18+ (for built-in `node --test` and native `fetch`) and npm
- A Supabase project with Google OAuth configured (or local JSON fallback mode for non-auth development/testing)
- A Groq API key for AI translation, simplification, and Knowledge Hub AI endpoints

### 1. Clone the Repository

```bash
git clone <repository-url>
cd Techsiege
```

### 2. Install Dependencies Separately

Install backend dependencies:

```bash
cd backend
npm install
```

Install frontend dependencies:

```bash
cd ../frontend
npm install
```

### 3. Configure Database & Authentication (Supabase)

1. In your Supabase SQL Editor, execute `supabase/migrations/001_initial_schema_and_rls.sql`.
2. Execute `supabase/migrations/002_grant_table_privileges.sql` to ensure `service_role` privileges are granted.
3. Under **Authentication -> URL Configuration**, configure:
   - Site URL: `http://localhost:5173`
   - Redirect URLs: `http://localhost:5173/login` and `http://localhost:5173/**`
4. Enable Google OAuth under **Authentication -> Providers -> Google**.

### 4. Configure Environment Variables

Create `backend/.env` from `backend/.env.example` and `frontend/.env` from `frontend/.env.example`, then fill in your own project values (see [Environment Variables](#environment-variables)).

### 5. Run the Application Locally

Start the backend server (default port `5000`):

```bash
cd backend
npm run dev
```

Start the frontend development server (default port `5173`):

```bash
cd frontend
npm run dev
```

Local URLs:
- Frontend UI: `http://localhost:5173`
- Backend API & Socket.IO server: `http://localhost:5000`
- Health check endpoint: `http://localhost:5000/api/health`

---

## Environment Variables

Do **not** commit `.env` files or place server secrets in `frontend/.env`.

### Backend (`backend/.env` — server-side only)

| Variable | Purpose | Server-Side Only |
| --- | --- | --- |
| `PORT` | Backend HTTP and Socket.IO port (defaults to `5000`) | Yes |
| `NODE_ENV` | Runtime environment (`development`, `test`, `production`) | Yes |
| `CLIENT_ORIGIN` | Comma-separated allowed CORS origins (defaults to `http://localhost:5173,http://127.0.0.1:5173`) | Yes |
| `SUPABASE_URL` | Supabase project URL | Yes |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase service-role / secret key for admin token verification and database access (`SUPABASE_SECRET_KEY` is also accepted as an alias) | **Yes (critical secret)** |
| `AUTHORIZED_PATIENT_EMAIL` | Server-side allowlisted email assigned the `patient` role (required for patient access) | Yes |
| `AUTHORIZED_STAFF_EMAIL` | Server-side allowlisted email assigned the `staff` role (required for staff access) | Yes |
| `GROQ_API_KEY` | Groq API key for translation, simplification, and assistant endpoints | **Yes (critical secret)** |
| `GROQ_MODEL` | Groq model identifier (defaults to `openai/gpt-oss-120b`) | Yes |
| `RATE_LIMIT_WINDOW_MS` | Rate-limit window in milliseconds (defaults to `900000`) | Yes |
| `RATE_LIMIT_MAX` | Maximum API requests per window (`.env.example` sets `200`; `env.js` defaults to `1200` if unset) | Yes |
| `AI_RATE_LIMIT_MAX` | Maximum AI/Groq requests per window (defaults to `30`) | Yes |
| `DATA_FILE_PATH` | Fallback JSON storage path for communication requests relative to `backend/` (defaults to `data/requests.json`) | Yes |
| `KNOWLEDGE_DATA_FILE_PATH` | Fallback JSON storage path for Knowledge Hub data relative to `backend/` (defaults to `data/knowledge-hub.json`) | Yes |

### Frontend (`frontend/.env` — public/browser-bundled)

| Variable | Purpose | Server-Side Only |
| --- | --- | --- |
| `VITE_API_BASE_URL` | Backend Express and Socket.IO base URL (defaults to `http://localhost:5000`) | No (public) |
| `VITE_SUPABASE_URL` | Supabase project URL for browser auth | No (public) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Supabase publishable (`anon`) key for browser auth | No (public) |

---

## Testing

### Backend Test Suite

Run all backend tests (uses Node's built-in test runner with isolated mock/local configuration and synthetic test identities):

```bash
cd backend
npm test
```

Verified backend test results (4 suites, **38/38 tests passing**):
- `tests/authAndRequests.test.js` (8 tests): Server-side allowlist RBAC, unauthorized rejection, staff re-authentication, ownership isolation, bilingual patient/staff workflow + 4 confirmation actions, and fail-closed `503 AUTH_ALLOWLIST_NOT_CONFIGURED` checks.
- `tests/knowledgeHub.test.js` (18 test cases covering checks 1–21): Categories, lessons, 10 localized cards, quiz scoring without leaking answers, mocked Groq assistant routes, progress/preference validation, regression checks, and `/api/knowledge/tts` allowlist (`403 TTS_FORBIDDEN_CONTENT`) + `Cache-Control: no-store`.
- `tests/translationVisibility.test.js` (6 tests): Explicit translation status handling (`success`, `unavailable`, `not_needed`) ensuring failed/empty Groq results never leak source text as translations or expose API keys.
- `tests/webrtcSignaling.test.js` (6 tests): Authenticated Socket.IO connections, patient room ownership isolation, staff request selection checks, WebRTC signaling relay, and bidirectional live speech/translation pipelines.

### Frontend Production Build

Frontend tests are not configured in `frontend/package.json` (`dev`, `build`, `preview` scripts only). To verify the frontend compiles cleanly:

```bash
cd frontend
npm run build
```

> **Note:** End-to-end browser features (live camera permissions, WebRTC peer connection, Web Speech API microphone capture, and local `window.speechSynthesis` voices) require manual verification in a browser session.

---

## Security and Privacy

### Implemented Protections
- **Authentication & Role Enforcement**:
  - Protected `/api/requests/*` routes, `/api/auth/me`, and all Socket.IO connections verify the Supabase JWT access token on the backend and confirm `email_confirmed_at`.
  - Roles (`patient` or `staff`) are assigned strictly by comparing the verified email against `AUTHORIZED_PATIENT_EMAIL` and `AUTHORIZED_STAFF_EMAIL` on the server—client claims cannot elevate privileges.
- **Fail-Closed Allowlist Behavior**:
  - When both allowlist variables are unset, or when `?requiredRole=staff` is requested without `AUTHORIZED_STAFF_EMAIL`, `authenticateRequestToken` throws `503 AUTH_ALLOWLIST_NOT_CONFIGURED`.
  - Any account not matching a configured allowlist entry is denied with HTTP `403`.
- **Ownership & Room Isolation**:
  - Patients can read, confirm, repeat, clarify, simplify, or delete only their own requests (`patientUserId`), and can only join/signal inside rooms tied to requests they own. Staff can view and respond to active consultation requests only after selecting a valid request ID.
- **Clinical Speech & Translation Data Handling**:
  - Patient and staff clinical TTS playback is restricted to browser-native `window.speechSynthesis`; clinical flows do not call `/api/knowledge/tts`.
  - `GET /api/knowledge/tts` enforces an exact-phrase allowlist built exclusively from the 10 static public Visual Communication Cards (`en`, `kn`, `hi`), rejects non-allowlisted strings with `403 TTS_FORBIDDEN_CONTENT`, and returns `Cache-Control: no-store`.
  - Live speech translation uses the backend Groq integration (`GROQ_API_KEY` stays server-side), capped at `500` characters per event and throttled for interim updates.
- **HTTP Hardening**:
  - `helmet` security headers, origin-checked CORS (`CLIENT_ORIGIN`), `64kb` JSON payload limit, Zod input validation, and separate API/AI rate limiters (`express-rate-limit`).

### Honest Limitations
- **Asymmetric single-role `503` reporting**: If `AUTHORIZED_STAFF_EMAIL` is set while `AUTHORIZED_PATIENT_EMAIL` is unset, patient login attempts are denied (fail-closed) with `403 UNAUTHORIZED_DEMO_ACCOUNT` rather than `503 AUTH_ALLOWLIST_NOT_CONFIGURED`, unless both variables are unset.
- **Hook-level override flag**: `useSpeechSynthesis` still exposes an `allowBackendFallback` option defaulting to `false`; current clinical callers never enable it, and the backend blocks arbitrary clinical phrases with `403`, though a dedicated local-only hook wrapper would further harden future callers.
- **Public Knowledge Hub TTS caching**: Approved static Knowledge Hub card audio returned by `/api/knowledge/tts` uses an in-memory `Map` (`MAX_CACHE_ENTRIES = 120`) on the server and fetches from Google Translate TTS without requiring user authentication on that public card route.
- **Data retention**: Communication requests and Knowledge Hub records remain persisted in Supabase (or local JSON files when Supabase is unconfigured) until manually removed or reset (`POST /api/requests/reset` for demo data); there is no automated TTL/scheduled purge.
- **Unauthenticated AI utility endpoints**: `/api/ai/translate` and `/api/ai/suggest-response` are rate-limited and Zod-validated but do not require user authentication (`optionalAuth` is only on `/api/ai/simplify`).
- **WebRTC NAT traversal**: Peer connections use public Google STUN servers without a TURN relay, which may limit connectivity behind restrictive symmetric NATs or corporate firewalls.

---

## Future Improvements

- Add a TURN server alongside STUN for reliable WebRTC video across strict hospital or corporate networks.
- Replace the single-patient / single-staff environment email allowlist with multi-user organization/clinic role management in Supabase.
- Split clinical browser-only speech synthesis into a separate hook with no backend TTS code path.
- Add automated browser E2E tests (e.g., Playwright) covering Google OAuth flows, WebRTC media negotiation, speech recognition mocks, and visual accessibility controls.
- Introduce automated data retention/anonymization policies for stored consultation logs and require authentication on `/api/ai/*` utility endpoints where appropriate.

---

## Contributing and License

### Contributing

1. Fork the repository and create a feature branch from the latest main branch.
2. Make focused changes without committing `.env` files, API keys, or personal email addresses.
3. Run the backend tests (`cd backend && npm test`) and frontend production build (`cd frontend && npm run build`) before opening a pull request.
4. Clearly describe what was tested (automated vs. manual browser verification) in your pull request.

### License

No repository-level `LICENSE` file has been specified for this project (`backend/package.json` lists `"license": "ISC"` in package metadata, while `frontend/package.json` is marked `"private": true` with no license field).
