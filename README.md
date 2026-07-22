# TechLearn AI Portal

AI-powered secure Learning Management System built with React, TypeScript, Supabase, PostgreSQL, and Gemini AI.

<div align="center">
  
  ![TechLearn AI](https://img.shields.io/badge/TechLearn%20AI-v2.0-6366f1?style=for-the-badge&logo=graduation-cap)
  ![React](https://img.shields.io/badge/React-18.3-61dafb?style=for-the-badge&logo=react)
  ![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?style=for-the-badge&logo=typescript)
  ![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ecf8e?style=for-the-badge&logo=supabase)
  ![Vite](https://img.shields.io/badge/Vite-5.4-646cff?style=for-the-badge&logo=vite)
  ![License](https://img.shields.io/badge/License-MIT-yellow?style=for-the-badge)

</div>

## Features

- Role-based Student & Teacher authentication
- Course management
- Assignment submission and grading
- AI learning assistant
- Secure database with RLS
- Responsive modern UI

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Architecture](#-architecture)
- [Features](#-features)
- [AI Implementation](#-ai-implementation)
- [Cybersecurity Implementation](#-cybersecurity-implementation)
- [Database Design](#-database-design)
- [Installation](#-installation)
- [Environment Variables](#-environment-variables)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)
- [Testing Checklist](#-testing-checklist)

---

## 🎯 Project Overview

**TechLearn AI Portal** is a full-stack enterprise-grade Learning Management System that demonstrates advanced software engineering skills across three domains:

| Domain | Technologies |
|--------|-------------|
| **Frontend** | React 18, TypeScript 5, Vite, Tailwind CSS, Shadcn UI |
| **Backend** | Node.js, Express, Google Gemini AI (Gemini 3.6 Flash) |
| **Database** | Supabase (PostgreSQL), Row Level Security, Realtime subscriptions |
| **Security** | Zero-trust architecture, RBAC, input sanitization, server-side API proxying |

The system supports two primary user roles:
- **Students** — Enroll in courses, submit assignments, get AI tutoring, track progress
- **Teachers** — Create courses, grade submissions with AI assistance, view class analytics

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                        Client (Browser)                       │
│  React + TypeScript + Vite + Tailwind + Shadcn UI            │
│                                                               │
│  Pages: Landing · Auth · Dashboard · Courses · Analytics     │
│          CourseDetail · AssignmentDetail · Discussions        │
│          Profile · Notifications · Security                   │
└───────────────────────────┬──────────────────────────────────┘
                            │ HTTP / WebSocket
┌───────────────────────────▼──────────────────────────────────┐
│                    Express Server (Node.js)                    │
│                                                               │
│  GET  /api/health              — Liveness check               │
│  POST /api/ai/student-assistant — Student AI tutor            │
│  POST /api/ai/teacher-assistant — Teacher AI copilot          │
│  POST /api/ai/evaluate-submission — AI grading suggestion     │
│                                                               │
│  Google Gemini SDK (server-side only, GEMINI_API_KEY hidden)  │
└───────────────────────────┬──────────────────────────────────┘
                            │ Supabase Client
┌───────────────────────────▼──────────────────────────────────┐
│                  Supabase (PostgreSQL + Realtime)             │
│                                                               │
│  Tables: profiles · courses · enrollments · assignments       │
│           submissions · grades · course_materials             │
│           discussion_posts · discussion_likes · notifications │
│                                                               │
│  Security: RLS on every table · Auth JWT verification         │
│  Realtime: notifications channel (live push)                  │
└──────────────────────────────────────────────────────────────┘
```

---

## ✨ Features

### 🎓 Student Features
- **Dashboard** — Live enrolled course count, pending assignments, grade average, upcoming deadlines
- **Course Enrollment** — Browse and enroll in courses with one click
- **Assignment Submission** — Submit text-based solutions with sanitized content
- **AI Tutor** — 3 modes: General Q&A, Assignment Hint (no direct answers), Concept Explainer
- **Analytics** — Personal grade trend chart, submission history, completion pie chart
- **Profile** — Edit bio, skills, view learning stats
- **Notifications** — Real-time alerts for new assignments, grades, announcements

### 👨‍🏫 Teacher Features  
- **Dashboard** — Course count, student enrollment, assignment stats, AI quick-actions
- **Course Management** — Create/manage courses with materials upload
- **Assignment Creation** — Create assignments with due dates; AI drafts descriptions
- **AI Grading Assistant** — AI suggests grade (0–100), strengths, weaknesses, improvements (teacher confirms final grade)
- **Class Analytics** — Course engagement bar chart, grade distribution, submission rates
- **Discussion Management** — Post announcements, respond to threads
- **Profile** — Expertise areas, courses created count, teaching stats

### 🏗️ Platform Features
- **Discussion Forum** — Threaded replies, like/upvote, search, course filter, AI thread analysis
- **Real-Time Notifications** — Supabase Realtime subscriptions, unread count badge, popover center
- **Security Dashboard** — Live server health, RBAC status, RLS info, live audit log, last auth time
- **File Management** — Course material upload (URL-based), type categorization, download tracking
- **Testing Suite** — Built-in testing runner modal for QA demonstrations

---

## 🤖 AI Implementation

### Architecture — Zero-Trust API Key Design
```
[Browser]  →  POST /api/ai/student-assistant  →  [Express Server]  →  [Gemini API]
              (no API key in browser bundle)        (GEMINI_API_KEY)
```

**API key is NEVER exposed to the client.** It lives exclusively in `process.env.GEMINI_API_KEY` on the server.

### AI Endpoints

| Endpoint | Role | Capability |
|----------|------|------------|
| `POST /api/ai/student-assistant` | Student/Teacher | General Q&A, Assignment Hints (guided), Concept Explanation |
| `POST /api/ai/teacher-assistant` | Teacher | Course Outline, Assignment Draft, Feedback Generation, Summarize Submissions |
| `POST /api/ai/evaluate-submission` | Teacher | Structured grading: `suggestedGrade`, `strengths`, `weaknesses`, `improvements` |

### Prompt Security
- All prompts are sanitized on the client (XSS script tag removal)
- Prompt text is length-capped on the server (4000 char max)
- Role-specific system instructions prevent prompt injection abuse
- Offline fallback mode when API key is not configured

### Grading Philosophy
AI in `evaluate-submission` is **advisory only**. The response includes a disclaimer that the teacher makes the final grade decision. The UI reinforces this through UI copy and a separate "Submit Final Grade" button.

---

## 🔒 Cybersecurity Implementation

### 1. Server-Side API Key Isolation
```typescript
// server.ts — API key never reaches the browser
const getAiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null; // Graceful offline fallback
  return new GoogleGenAI({ apiKey });
};
```

### 2. Role-Based Access Control (RBAC)
```typescript
// AppSidebar — route-level access restriction
const teacherMenuItems = ["Dashboard", "Courses", "Create Course", "Analytics", "Security"];
const studentMenuItems = ["Dashboard", "Explore Courses", "My Courses", "Analytics", "Security"];
// Students cannot navigate to /create-course or /create-assignment
```

### 3. Database Row Level Security (RLS)
All 10 database tables have RLS enabled. Key policies:
```sql
-- Students can only see their own submissions
CREATE POLICY "Students can view their own submissions"
  ON public.submissions FOR SELECT
  USING (auth.uid() = student_id);

-- Teachers can only edit their own courses
CREATE POLICY "Teachers can update their own courses"  
  ON public.courses FOR UPDATE
  USING (auth.uid() = teacher_id);
```

### 4. Input Sanitization (XSS Protection)
```typescript
// Applied to all user-generated content before DB write
const sanitizeInput = (text: string) =>
  text.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "[Sanitized]");
```

### 5. Session Management
- Supabase JWT-based session tokens
- `onAuthStateChange` listener for real-time session validity
- Demo mode with localStorage isolation (no real session conflicts)

### 6. Storage Security
- Assignment submissions in private bucket (student-scoped paths)
- Course materials in public bucket (read-only for enrolled students)
- RLS policies on `storage.objects` prevent cross-user access

---

## 🗄️ Database Design

### Entity Relationship

```
auth.users (Supabase Auth)
│
├── profiles (1:1)
│     └── role, full_name, bio, skills, avatar_url
│
├── courses (teacher creates)
│     ├── enrollments (students join)
│     ├── assignments
│     │     └── submissions (students submit)
│     │           └── grades (teachers grade)
│     ├── course_materials
│     └── discussion_posts
│           └── discussion_likes
│
└── notifications (real-time alerts)
```

### Tables

| Table | Purpose | RLS |
|-------|---------|-----|
| `profiles` | User metadata (name, bio, skills, role) | Owner-only write |
| `courses` | Course catalog | Public read, teacher write |
| `enrollments` | Student-course links | Student-scoped |
| `assignments` | Course tasks | Enrolled/teacher access |
| `submissions` | Student work | Student/teacher scoped |
| `grades` | Graded results | Submission-owner read |
| `course_materials` | Files/links | Enrolled access |
| `discussion_posts` | Forum threads | Enrolled/teacher access |
| `discussion_likes` | Upvotes | Auth users |
| `notifications` | Real-time alerts | Owner-only |

---

## 🚀 Installation

### Prerequisites
- Node.js 18+
- npm or bun
- Supabase account (free tier works)
- Google AI Studio API key (optional — offline fallback available)

### Steps

```bash
# 1. Clone the repository
git clone https://github.com/Mahesh09s/Student-Teacher-portal.git
cd Student-Teacher-portal

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
# Edit .env with your Supabase URL, key, and Gemini key

# 4. Run database migrations
# Go to Supabase Dashboard → SQL Editor
# Run each file in supabase/migrations/ in chronological order

# 5. Start the development server
npm run dev
# Runs on http://localhost:3000
```

---

## ⚙️ Environment Variables

Create a `.env` file in the project root:

```env
# Supabase — get from your Supabase project settings
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here

# Google Gemini AI — get from https://aistudio.google.com/
# Optional — app works in offline fallback mode without this
GEMINI_API_KEY=your-gemini-api-key-here
```

> ⚠️ **Security**: `GEMINI_API_KEY` must NOT have the `VITE_` prefix — this ensures it stays server-side only and is never bundled into the frontend JavaScript.

---

## 🌐 Deployment

### Development
```bash
npm run dev          # Starts Vite dev server + Express on port 3000
```

### Production Build
```bash
npm run build        # Builds Vite frontend + bundles Express server
npm start            # Runs dist/server.cjs
```

### Recommended Hosting
| Platform | Config |
|----------|--------|
| **Railway** | Set env vars in dashboard, deploy from GitHub |
| **Render** | Node.js service, set build: `npm run build`, start: `npm start` |
| **Vercel** | Not recommended (requires serverless adaptation for Express) |

---

## 📸 Screenshots

> *Landing page, Dashboard, Analytics, Profile, Discussions, Security*

| Page | Description |
|------|-------------|
| Landing | Hero section with CTA, Features, About, Team, Contact |
| Dashboard | Live stats, course list, upcoming deadlines, AI widget |
| Courses | Card grid with search, category filters, enrollment |
| Analytics | Grade trend chart, pie chart, bar chart |
| Profile | Avatar, bio, skills editor, learning stats |
| Discussions | Threaded forum with AI analysis, likes, search |
| Security | Live healthcheck, RBAC status, audit log |
| AI Modal | Student tutor + Teacher copilot tabs |

---

## ✅ Testing Checklist

### Authentication
- [ ] Sign up as Student → role assigned correctly
- [ ] Sign up as Teacher → teacher routes accessible
- [ ] Demo mode toggle (Student ↔ Teacher)
- [ ] Sign out clears session and localStorage

### Student Workflows
- [ ] Enroll in a course
- [ ] View course materials
- [ ] Submit an assignment
- [ ] Request AI hint on assignment
- [ ] View grade in assignment detail
- [ ] Analytics page shows grade trend

### Teacher Workflows
- [ ] Create a course
- [ ] Create an assignment
- [ ] View student submissions
- [ ] Use AI grading suggestion
- [ ] Submit final grade
- [ ] Generate course outline with AI
- [ ] Analytics page shows engagement chart

### AI System
- [ ] Student tutor responds (or shows offline fallback)
- [ ] Teacher copilot generates course outline
- [ ] AI evaluation returns structured JSON (grade + strengths + weaknesses)
- [ ] Copy response to clipboard

### Security
- [ ] Security dashboard pings /api/health
- [ ] Gemini API key not visible in browser DevTools → Network tab
- [ ] Student cannot access /create-course directly
- [ ] XSS test: `<script>alert(1)</script>` in discussion post → sanitized

### Notifications
- [ ] Notification bell shows correct unread count
- [ ] Clicking notification marks it as read
- [ ] Mark all read works
- [ ] /notifications page loads all notifications

### UI/UX
- [ ] Sidebar collapses on mobile
- [ ] All pages load without console errors
- [ ] Dark theme consistent across all pages
- [ ] Charts render correctly on Analytics page

---

## 👨‍💻 Author

**Mahesh Seerla** — Full-Stack Engineer · AI Engineer · Cybersecurity Architect

- GitHub: [@Mahesh09s](https://github.com/Mahesh09s)
- Project: [Student-Teacher-portal](https://github.com/Mahesh09s/Student-Teacher-portal)

---

## 📄 License

MIT License — feel free to fork, extend, and use in your own portfolio.
