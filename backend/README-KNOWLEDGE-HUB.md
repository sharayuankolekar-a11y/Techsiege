# Knowledge Hub Backend — Accessibility Bridge

## 1. Module Overview

The **Knowledge Hub** backend module extends the TechSiege Accessibility Bridge API under `/api/knowledge/*`. It enables patients, visitors, and caregivers to:
- Browse beginner **Indian Sign Language (ISL)** lessons (12 topics) and **Hospital Communication** lessons (7 topics).
- Use **Visual Communication Cards** (10 phrases with English, Kannada, and Hindi translations).
- Complete **backend-scored quizzes** without exposing answer keys before submission.
- Use an **AI Learning Assistant** (`ask`, `simplify`, `practice`) powered by the existing Groq AI service (`groqAiService.js`).
- Track completed lessons and quiz attempts per session.
- Save personal, non-diagnostic **accessibility and learning preferences** (including optional ADHD-friendly and autism-friendly pacing/display controls).

---

## 2. API Endpoint List & HTTP Methods

Base URL: `http://localhost:5000/api/knowledge`

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/knowledge/categories` | List Knowledge Hub learning categories |
| `GET` | `/api/knowledge/lessons` | List lessons (filters: `category`, `difficulty`, `supportMode`, `search`) |
| `GET` | `/api/knowledge/lessons/:id` | Get a single lesson (`?supportMode=standard\|adhd-friendly\|autism-friendly`) |
| `GET` | `/api/knowledge/cards` | List visual communication cards (`?category=`, `?language=en\|kn\|hi`) |
| `GET` | `/api/knowledge/resources` | Get verified external ISL resources and optional ADHD/autism support profiles |
| `GET` | `/api/knowledge/quizzes` | List beginner quizzes (without answer keys) |
| `GET` | `/api/knowledge/quizzes/:id` | Get a single quiz and its questions (without answer keys) |
| `POST` | `/api/knowledge/quizzes/:id/submit` | Submit quiz answers, score on backend, and record quiz attempt |
| `POST` | `/api/knowledge/ask` | AI Learning Assistant Q&A (with emergency & gesture-recognition safety guards) |
| `POST` | `/api/knowledge/simplify` | Simplify educational/hospital text into short numbered steps |
| `POST` | `/api/knowledge/practice` | Generate beginner practice questions from a `lessonId` or `topic` |
| `GET` | `/api/knowledge/progress` | Retrieve completed lessons, quiz attempts, and progress summary |
| `POST` | `/api/knowledge/progress` | Record a completed lesson and/or quiz attempt |
| `GET` | `/api/knowledge/preferences` | Retrieve accessibility and learning preferences |
| `PUT` | `/api/knowledge/preferences` | Update accessibility and learning preferences |

---

## 3. Example Requests & Responses

### `GET /api/knowledge/lessons/isl-help?supportMode=adhd-friendly`
**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "lesson": {
      "id": "isl-help",
      "title": "ISL Sign for \"Help\"",
      "category": "isl-learning",
      "difficultyLevel": "beginner",
      "mediaUrl": null,
      "sourceUrl": "https://islrtc.nic.in",
      "estimatedMinutes": 3,
      "quizAvailable": true,
      "quizId": "quiz-isl-hospital-signs",
      "activeSupportMode": "adhd-friendly",
      "pacingGuide": {
        "oneActivityAtATime": true,
        "estimatedMinutes": 3,
        "suggestedBreakAfterLesson": true,
        "microTasks": [
          "Look up \"Help\" on the ISLRTC dictionary.",
          "Practice pairing the sign with the \"I need help.\" card."
        ]
      }
    }
  }
}
```

### `POST /api/knowledge/quizzes/quiz-isl-basics/submit`
**Request Body:**
```json
{
  "sessionId": "visitor-1",
  "answers": [
    { "questionId": "q1", "selectedOptionId": "a" },
    { "questionId": "q2", "selectedOptionId": "b" },
    { "questionId": "q3", "selectedOptionId": "c" },
    { "questionId": "q4", "selectedOptionId": "a" }
  ]
}
```
*(Also accepts `{ "answers": { "q1": "a", "q2": "b", "q3": "c", "q4": "a" } }`.)*

**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "quizId": "quiz-isl-basics",
    "quizTitle": "Beginner Indian Sign Language (ISL) Foundations",
    "score": 4,
    "totalQuestions": 4,
    "percentage": 100,
    "feedback": "Excellent work! You answered every question correctly.",
    "results": [
      {
        "questionId": "q1",
        "selectedOptionId": "a",
        "correctOptionId": "a",
        "isCorrect": true,
        "explanation": "Standard ISL uses a two-handed manual alphabet for A–Z."
      }
    ],
    "progressSummary": {
      "completedLessonsCount": 0,
      "totalLessonsCount": 19,
      "overallProgressPercentage": 0,
      "quizAttemptsCount": 1,
      "averageQuizPercentage": 100
    }
  }
}
```

### `POST /api/knowledge/ask`
**Request Body:**
```json
{
  "question": "How can I practice Indian Sign Language numbers calmly?",
  "topic": "ISL Numbers",
  "language": "en"
}
```
**Response (`200 OK`):**
```json
{
  "success": true,
  "data": {
    "answer": "Start with numbers 0 to 10 using the official ISLRTC dictionary...",
    "keySteps": [
      "Open the ISLRTC dictionary at https://islrtc.nic.in.",
      "Practice 3 to 5 numbers at a time."
    ],
    "safetyNotice": "Educational communication guidance only; not medical advice.",
    "emergencyEscalated": false,
    "language": "en",
    "source": "backend-ai",
    "model": "openai/gpt-oss-120b"
  }
}
```

### `POST /api/knowledge/simplify`
**Request Body:**
```json
{
  "text": "Proceed to the outpatient registration desk with your referral slip before 10 AM.",
  "language": "en"
}
```

### `POST /api/knowledge/practice`
**Request Body:**
```json
{
  "lessonId": "isl-thank-you",
  "questionCount": 2,
  "language": "en"
}
```

### `POST /api/knowledge/progress`
**Request Body:**
```json
{
  "sessionId": "visitor-1",
  "lessonId": "isl-help"
}
```

### `PUT /api/knowledge/preferences`
**Request Body:**
```json
{
  "sessionId": "visitor-1",
  "simplifiedLanguage": true,
  "reducedMotion": true,
  "largeText": false,
  "audioEnabled": true,
  "focusMode": true,
  "visualInstructions": true,
  "preferredLanguage": "en",
  "preferredLearningPace": "bite-sized"
}
```

---

## 4. Error Responses

All errors follow the backend's centralized JSON format:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request body.",
    "details": [
      {
        "field": "preferredLanguage",
        "message": "Invalid option: expected one of \"en\"|\"kn\"|\"hi\""
      }
    ]
  }
}
```

Common error codes:
- `400 VALIDATION_ERROR` — Missing fields, invalid IDs, invalid preference types, oversized input, or malformed quiz answers.
- `400 INCOMPLETE_QUIZ_SUBMISSION` / `INVALID_QUIZ_OPTION` / `INVALID_QUIZ_QUESTION` / `DUPLICATE_QUIZ_ANSWER`
- `404 LESSON_NOT_FOUND` / `QUIZ_NOT_FOUND`
- `429 AI_RATE_LIMIT_EXCEEDED` — AI route rate limit exceeded.
- `503 AI_NOT_CONFIGURED` / `502 AI_MODEL_NOT_FOUND` / `503 AI_UNAVAILABLE` — Groq API errors handled gracefully without fabricating responses.

---

## 5. Required Environment Variables

The Knowledge Hub reuses existing `backend/.env` variables:
- `GROQ_API_KEY` — Required for `/api/knowledge/ask`, `/api/knowledge/simplify`, and `/api/knowledge/practice`.
- `GROQ_MODEL` — Groq model ID (defaults to `openai/gpt-oss-120b`).
- `KNOWLEDGE_DATA_FILE_PATH` *(optional)* — Defaults to `data/knowledge-hub.json` (relative to `backend/`).

---

## 6. Storage Structure

Knowledge Hub progress and preferences are persisted in `backend/data/knowledge-hub.json` (gitignored) using atomic temp-file writes and a serialized write queue to prevent race conditions:

```json
{
  "sessions": {
    "default-session": {
      "completedLessons": [
        { "lessonId": "isl-help", "completedAt": "2026-12-04T12:00:00.000Z" }
      ],
      "quizAttempts": [
        {
          "quizId": "quiz-isl-basics",
          "score": 4,
          "totalQuestions": 4,
          "percentage": 100,
          "recordedAt": "2026-12-04T12:05:00.000Z"
        }
      ],
      "preferences": {
        "simplifiedLanguage": false,
        "reducedMotion": false,
        "largeText": false,
        "audioEnabled": true,
        "focusMode": false,
        "visualInstructions": true,
        "preferredLanguage": "en",
        "preferredLearningPace": "standard"
      },
      "updatedAt": "2026-12-04T12:05:00.000Z"
    }
  }
}
```

---

## 7. Frontend Integration Guide

1. Generate or store a lightweight anonymous `sessionId` (e.g., in `localStorage`, matching `[A-Za-z0-9_-]{1,64}`) and pass it in `?sessionId=...` on `GET` requests or in the JSON body on `POST`/`PUT` requests.
2. Load `/api/knowledge/preferences` on startup to apply `largeText`, `reducedMotion`, `simplifiedLanguage`, `audioEnabled`, `focusMode`, `visualInstructions`, `preferredLanguage`, and `preferredLearningPace`.
3. Pass `?supportMode=adhd-friendly` or `?supportMode=autism-friendly` to `/api/knowledge/lessons` or `/api/knowledge/lessons/:id` when the learner chooses those optional pacing/structure tools.
4. Render quizzes using `/api/knowledge/quizzes/:id` and submit answers to `POST /api/knowledge/quizzes/:id/submit` for backend grading.

---

## 8. Example PowerShell Testing Commands

```powershell
# 1. Categories & Lessons
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/categories" -Method Get
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/lessons?category=isl-learning&supportMode=adhd-friendly" -Method Get
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/cards?language=kn" -Method Get

# 2. Quiz & Submission
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/quizzes/quiz-isl-basics" -Method Get
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/quizzes/quiz-isl-basics/submit" `
  -Method Post -ContentType "application/json" `
  -Body '{"sessionId":"demo1","answers":[{"questionId":"q1","selectedOptionId":"a"},{"questionId":"q2","selectedOptionId":"b"},{"questionId":"q3","selectedOptionId":"c"},{"questionId":"q4","selectedOptionId":"a"}]}'

# 3. AI Learning Assistant
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/ask" `
  -Method Post -ContentType "application/json" `
  -Body '{"question":"How should I ask for directions in a hospital?","language":"en"}'

# 4. Progress & Preferences
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/progress" `
  -Method Post -ContentType "application/json" `
  -Body '{"sessionId":"demo1","lessonId":"isl-help"}'
Invoke-RestMethod -Uri "http://localhost:5000/api/knowledge/preferences" `
  -Method Put -ContentType "application/json" `
  -Body '{"sessionId":"demo1","focusMode":true,"simplifiedLanguage":true}'
```

---

## 9. Known Limitations

- **No User Authentication**: Because the existing backend has no user accounts/auth middleware, progress and preferences are scoped by an anonymous `sessionId` (defaulting to `default-session`).
- **ISL Media URLs**: Individual sign videos are not bundled or hotlinked; `mediaUrl` is `null` where direct verified media URLs are unavailable, and learners are directed to the official ISLRTC portal.
- **No Sign Gesture Recognition**: The AI Learning Assistant provides text-based learning support only and does not analyze camera/video gestures.
- **Single-Instance File Storage**: `knowledge-hub.json` is intended for local/hackathon deployments; multi-server production should migrate to PostgreSQL or MongoDB.

---

## 10. External Learning Resource Attribution

- **Indian Sign Language Research and Training Centre (ISLRTC)** — Ministry of Social Justice and Empowerment, Government of India: [https://islrtc.nic.in](https://islrtc.nic.in) (Official ISL Dictionary & Sign Learn references).
