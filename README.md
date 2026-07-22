# Secure AI-Powered Student Teacher Learning Management Portal

## 👨‍💻 Primary Developer Profile

**Mahesh Seerla**  
* **Education**: B.Tech Computer Science Engineering (Cyber Security)  
* **Institution**: Madanapalle Institute of Technology & Science (MITS)  
* **GitHub**: [Mahesh09s](https://github.com/Mahesh09s)  
* **Email**: [seerlamahesh17@gmail.com](mailto:seerlamahesh17@gmail.com)  
* **Specialization**: Full Stack Development, Cybersecurity Architecture, AI System Integration, Secure Software Development  

---

## 🚀 Project Overview

The **Secure AI-Powered Student Teacher Learning Management Portal** is a next-generation academic workspace designed to streamline higher education collaboration between university faculty and students. The platform combines full-stack React and Node.js architectures with server-proxied **Gemini 3.6 AI models** and **Zero-Trust Cybersecurity** practices.

It solves core problems in traditional LMS platforms:
1. **Inefficient Feedback Loops**: Faculty spend hours drafting course outlines and assignment rubrics manually.
2. **Student Friction**: Students lack guided, step-by-step hints when stuck on complex technical labs.
3. **API Key Security Risks**: Many web portals expose AI API keys on the client side. This portal proxies all AI traffic through a secure server-side Node.js gateway.
4. **Data Isolation**: Multi-role portals often suffer from authorization bypasses. This platform uses strict Row Level Security (RLS) policies in PostgreSQL/Supabase and client/server RBAC guards.

---

## 🛡️ Key Features

### 🤖 AI Academic Assistant & Copilot (Server-Side Proxied)
* **Student AI Tutor**: Answers domain questions, provides guided step-by-step assignment hints without spoiling solutions, and explains complex concepts.
* **Teacher AI Copilot**: Automatically generates 4-week structured course outlines, assignment specifications, rubric-aligned student submission feedback, and discussion thread summaries.
* **Zero-Trust AI Key Security**: Secrets remain strictly on the backend (`process.env.GEMINI_API_KEY`) inside Express.js routes (`/api/ai/*`).

### 🔐 Cybersecurity Architecture & Compliance
* **Security & Audit Dashboard (`/security`)**: Real-time inspection of active user role claims, session validity, input sanitization logs, and system security policies.
* **Role-Based Access Control (RBAC)**: Fine-grained boundaries enforcing student vs teacher privilege separation across frontend routes and API endpoints.
* **Row Level Security (RLS)**: PostgreSQL policies on Supabase tables (`courses`, `assignments`, `submissions`, `course_materials`, `discussion_posts`) ensuring data isolation per student and instructor.
* **Input Sanitization & Injection Defense**: Automated cleaning of user form entries and discussion posts to mitigate XSS and injection attacks.

### 📚 Course Repository & File Storage
* **Course Materials Manager**: Faculty can publish lecture notes, lab guides, and PDF documents. Students can view and download course resources.
* **Interactive Discussion Forum**: Support for threaded replies, course filtering, search, and instant AI explanation triggers.

### 🧪 Automated System Test Suite
* Built-in interactive test runner verifying Student Auth, Teacher Auth, RBAC guards, `/api/health`, Gemini AI endpoints, and RLS integrity.

---

## 🛠 Technology Stack

* **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Shadcn UI, Lucide Icons, Sonner Toasts
* **Backend Gateway**: Node.js, Express.js (Port 3000)
* **AI Engine**: `@google/genai` TypeScript SDK (Model: `gemini-3.6-flash`)
* **Database & Auth**: Supabase, PostgreSQL, Row Level Security (RLS)
* **Build & Dev Tools**: `tsx`, `esbuild`, Vite, TypeScript, Git

---

## 👨‍💻 My Contribution Scope

* **Full-Stack AI Integration**: Implemented server-side Express API routes (`/api/ai/*`) interfacing with `@google/genai` to guarantee API key isolation.
* **Security Architecture & Dashboard**: Built the Security & Compliance Audit Dashboard (`/security`) and integrated RBAC guards and input sanitization filters.
* **Centralized Auth System**: AuthContext with role detection, demo role switching, and session management.
* **UI/UX Enhancement**: Designed a dark-theme UI with responsive sidebars, dialogs, and progress widgets using Tailwind CSS and Shadcn UI.
* **Course Materials & Threaded Discussions**: Completed course document upload capabilities and threaded discussion forums.
* **Automated System Testing**: Built the interactive test runner modal asserting system workflows.

---

## 📌 Repository Information

* **GitHub Repository**: [https://github.com/Mahesh09s/Student-Teacher-portal](https://github.com/Mahesh09s/Student-Teacher-portal)  
* **Maintained by**: **Mahesh Seerla** (B.Tech CSE - Cyber Security, MITS)
