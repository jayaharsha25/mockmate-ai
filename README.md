# 🚀 MockMate AI

An AI-powered mock interview and resume analysis platform designed to help candidates prepare for technical and non-technical interviews with personalized feedback, resume insights, and performance analytics.

---

## 📌 Overview

MockMate AI provides a complete interview preparation experience by combining:

* AI-generated interview questions
* Resume analysis
* Voice-enabled interview sessions
* AI-powered feedback and scoring
* Interview performance tracking
* Role-based authentication system

The platform helps users identify strengths, improve weak areas, and build confidence before real interviews.

---

## ✨ Features

### 🎯 AI Mock Interviews

* Generate interview questions based on:

  * Job Role
  * Difficulty Level
  * Interview Type
* Multiple interview categories
* Dynamic question generation using AI

### 🎤 Voice-Based Interview Practice

* Speech-to-text support
* Real-time answer recording
* Hands-free interview experience

### 📄 Resume Analyzer

* Upload PDF resumes
* Extract resume content automatically
* AI-powered resume analysis
* Skills identification
* Strength detection
* Improvement suggestions
* Interview question recommendations

### 🤖 AI Feedback Engine

After every interview:

* Performance evaluation
* Strength analysis
* Weakness identification
* Personalized improvement suggestions
* Interview score generation

### 📊 Performance Dashboard

Track:

* Total Interviews
* Average Score
* Best Score
* Worst Score
* AI Reports Generated

Includes:

* Performance trend charts
* Interview history
* Analytics overview

### 🔐 Authentication System

* User Registration
* Login
* JWT Authentication
* Protected Routes
* Role-Based Access Control

Supported Roles:

* Candidate
* Recruiter
* Admin
* CEO

---

## 🏗️ System Architecture

```text
Frontend (React + Vite)
        │
        ▼
Backend (Node.js + Express)
        │
        ▼
MongoDB Database
        │
        ▼
Gemini AI API
```

---

## 🛠️ Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* React Router DOM
* Recharts
* Framer Motion

### Backend

* Node.js
* Express.js
* JWT Authentication
* Multer
* PDF Parsing

### Database

* MongoDB
* Mongoose

### AI Services

* Google Gemini AI

### Development Tools

* Git
* GitHub
* VS Code

---

## 📂 Project Structure

```text
mockmate-ai/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── routes/
│   │   ├── services/
│   │   └── assets/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   └── uploads/
│
└── README.md
```

---

## ⚙️ Installation

### Clone Repository

```bash
git clone https://github.com/jayaharsha25/mockmate-ai.git
cd mockmate-ai
```

### Backend Setup

```bash
cd server
npm install
```

Create `.env`

```env
PORT=5000
MONGO_URI=YOUR_MONGODB_URI
JWT_SECRET=YOUR_SECRET_KEY
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Run Backend

```bash
npm run dev
```

---

### Frontend Setup

```bash
cd client
npm install
npm run dev
```

---

## 🚀 Future Enhancements

* AI Video Interviewer
* AI Avatar Interview Coach
* Live Coding Interviews
* Recruiter Dashboard
* Company-Specific Interview Preparation
* Interview Recording & Playback
* Resume ATS Scoring
* Multi-Language Support
* Advanced Analytics

---

## 🎓 Learning Outcomes

This project helped in gaining practical experience with:

* Full Stack Development
* REST API Design
* Authentication & Authorization
* MongoDB Data Modeling
* AI API Integration
* Resume Parsing
* State Management
* Frontend Architecture
* Git & GitHub Workflow

---

## 👨‍💻 Author

**Harsha Kotha**

B.Tech Student | AI & Machine Learning Enthusiast

GitHub:
https://github.com/jayaharsha25

---

## ⭐ Support

If you found this project useful, consider giving it a star on GitHub.
