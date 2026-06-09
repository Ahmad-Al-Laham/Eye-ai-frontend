# MedAI — Medical AI Analysis System

A production-grade React frontend for an AI-powered medical analysis platform.

## Tech Stack

| Tool | Purpose |
|---|---|
| Vite + React 18 | Build tool & framework |
| Redux Toolkit + RTK Query | State management & data fetching |
| React Router v6 | Client-side routing |
| Tailwind CSS | Styling (dark theme, custom design tokens) |
| Framer Motion | Page transitions & chat animations |
| React Hook Form + Zod | Forms & validation |
| React Markdown | Markdown rendering in AI responses |
| Lucide React | Icons |

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env.local
# Edit VITE_API_URL to point to your backend

# 3. Start dev server
npm run dev
```

## Folder Structure

```
src/
├── app/            # Redux store
├── features/
│   ├── auth/       # authSlice (token, user, isAuthenticated)
│   └── chat/       # chatSlice (local message sessions)
├── services/       # RTK Query API endpoints
│   ├── baseApi.js  # Shared base with auth header injection
│   ├── authApi.js
│   ├── patientsApi.js
│   ├── imagesApi.js
│   ├── analysesApi.js
│   └── chatApi.js
├── components/
│   ├── layout/     # AppShell (collapsible sidebar + topbar)
│   └── ui/         # ProtectedRoute, Spinner
├── pages/
│   ├── LoginPage.jsx
│   ├── RegisterPage.jsx
│   ├── DashboardPage.jsx
│   ├── PatientsPage.jsx       # Patient CRUD grid
│   ├── PatientDetailPage.jsx  # Images, upload, analyses
│   └── ChatPage.jsx           # Gemini-style AI chat
└── App.jsx         # Route definitions
```

## Features

### Authentication
- Login / Register with form validation (Zod)
- JWT token persisted in `localStorage`
- `ProtectedRoute` redirects unauthenticated users
- Auth header auto-injected on all API calls via RTK Query `prepareHeaders`

### Patient Management
- Responsive card grid with search filtering
- Create patient modal with validation (name no numbers, age 0–130)
- Delete with confirmation
- Navigate to patient detail

### Patient Detail — Images & Analysis
- Drag-and-drop image upload zone with preview
- Image gallery with hover actions
- "Analyze" button per image → `runAnalysis` mutation → results panel
- Confidence score animated bar (green/yellow/red)
- Collapsible analysis cards with findings & recommendations
- RTK Query cache tags auto-invalidate on upload/delete

### AI Chat Interface
- Gemini-style layout: scrollable history + pinned input bar
- Per-patient conversation, loaded from server history
- **Image → Analyze → Chat chain**: attaching an image auto-triggers upload → analysis → message with `analysis_id`
- Framer Motion typing animation on AI responses
- Animated typing indicator (bouncing dots)
- Markdown rendering in AI messages
- Clear chat history button
- Scroll-to-bottom button

## API Expected Shape

| Method | Endpoint | Notes |
|---|---|---|
| POST | `/api/v1/auth/login` | form-data; returns `{ access_token }` |
| POST | `/api/v1/auth/register` | form-data |
| GET | `/api/v1/patients` | `?skip=&limit=` |
| POST | `/api/v1/patients` | JSON body |
| GET/PATCH/DELETE | `/api/v1/patients/:id` | |
| POST | `/api/v1/patients/:id/images` | multipart; returns `{ id, url, filename }` |
| GET/DELETE | `/api/v1/patients/:id/images` | |
| POST | `/api/v1/patients/:id/analyses` | `{ image_id }`; returns `{ id, result: { confidence, findings, recommendations } }` |
| GET | `/api/v1/patients/:id/analyses` | |
| POST | `/api/v1/patients/:id/chat` | `{ message, analysis_id? }`; returns `{ response }` |
| GET | `/api/v1/patients/:id/chat` | returns array of `{ id, role, content, created_at }` |
| DELETE | `/api/v1/patients/:id/chat` | clears history |

## Build for Production

```bash
npm run build
# Output in /dist
```
# Eye-ai-frontend
