# 🏥 Healthcare Expert System

A professional, production-ready full-stack web application that simulates a medical expert's decision-making using a **Rule-Based Expert System**. Built for accuracy, scalability, and modern user experience.

---

## 🚀 Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Framer Motion, Axios, Zustand, Lucide React, Recharts.
- **Backend**: Node.js, Express.js, JWT, REST API.
- **Database**: Supabase (PostgreSQL) with Row Level Security (RLS).
- **Architecture**: MVC (Model-View-Controller) with Service Layer and Rule Engine.

---

## ✨ Core Features

### 1. AI Expert System Engine
- **Weighted Scoring**: Symptoms have severity weights (0.1 - 5.0).
- **Rule-Based Logic**: Knowledge base of 60+ rules mapping symptoms to diseases.
- **Required Symptoms**: Specific rules enforce mandatory symptoms for certain diseases.
- **Confidence Scoring**: Calculates a percentage match based on weighted coverage and match ratio.

### 2. User Experience
- **Symptom Checker**: A multi-step intuitive wizard to select symptoms.
- **Health Dashboard**: Statistics on diagnosis history and recent activities.
- **PDF Reports**: Generate and download professional medical reports of your diagnosis.
- **Diagnosis History**: Securely track and review all past health assessments.

### 3. Admin Power
- **Knowledge Management**: Full CRUD for symptoms, diseases, and expert rules.
- **Analytics Dashboard**: System-wide trends, common diseases, and user metrics.
- **User Management**: Monitor and control system access.

---

## 📁 Folder Structure

```text
HealthCare Expert System/
├── backend/                # Node.js Express API
│   ├── src/
│   │   ├── config/         # Database & App config
│   │   ├── controllers/    # Request handlers
│   │   ├── middleware/     # Auth & Validation
│   │   ├── routes/         # API Endpoints
│   │   ├── services/       # Expert System Logic (Rule Engine)
│   │   └── server.js       # Entry Point
│   └── .env.example        # Env Template
├── frontend/               # React Vite App
│   ├── src/
│   │   ├── components/     # UI & Layout
│   │   ├── pages/          # View Components
│   │   ├── services/       # API Service Layer
│   │   ├── store/          # Zustand State (Auth)
│   │   └── App.jsx         # Router & Main Entry
├── database/               # SQL Schema & Seed
│   └── schema.sql          # PostgreSQL Tables & Policies
└── README.md
```

---

## 🛠️ Installation & Setup

### 1. Database Setup (Supabase)
1. Create a project at [supabase.com](https://supabase.com).
2. Go to the **SQL Editor** and paste the contents of `database/schema.sql`.
3. Go to **Project Settings -> API** and get your `URL`, `Anon Key`, and `Service Role Key`.

### 2. Backend Configuration
1. Navigate to `backend/`.
2. Create a `.env` file from `.env.example`.
3. Fill in your Supabase credentials and a `JWT_SECRET`.
4. Run: `npm install`
5. Run: `npm run seed` (This populates the medical rules and admin account).

### 3. Frontend Configuration
1. Navigate to `frontend/`.
2. Ensure `.env` has `VITE_API_URL=http://localhost:5000/api`.
3. Run: `npm install`

### 4. Running the Project
- **Backend**: `npm run dev` (Runs on port 5000)
- **Frontend**: `npm run dev` (Runs on port 5173)

---

## 🔑 Admin Access
- **Email**: `admin@healthcare.com`
- **Password**: `Admin@123`

---

## ⚠️ Disclaimer
*This system is for educational purposes and provides preliminary guidance only. It is NOT a substitute for professional medical advice, diagnosis, or treatment.*
