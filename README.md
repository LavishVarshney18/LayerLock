# Industrial Flow

Industrial Flow is a comprehensive issue tracking and escalation web application designed specifically for industrial and field environments. It features robust Role-Based Access Control (RBAC), multi-layer dashboards, and Two-Factor Authentication (2FA) for secure operational management.

## 🚀 Features
- **Role-Based Access Control (RBAC):**
  - **Employee:** Reports new issues, views their own reported issues, and uploads details.
  - **Technician:** Claims unassigned tasks, escalates complex issues, and uploads image proof of resolution to complete tasks.
  - **Supervisor:** Dispatches unassigned tasks, handles tech escalations in the "Urgent Alerts" dashboard, and monitors technician workloads via Live Logs.
  - **Manager:** Oversees the entire system, approves or denies new user registrations, reviews resolved task proofs, and has master control over all equipment and personnel.
- **Secure Authentication System:**
  - Password complexity enforcement (8+ chars, letters, numbers, special characters).
  - JWT-based authentication.
  - Optional Multi-Factor Authentication (MFA) via TOTP apps (e.g., Google Authenticator) powered by MongoDB.
- **Task Escalation & Image Proofing:**
  - Technicians can "leave/escalate" tasks which dynamically populates the Supervisor's Urgent Alerts dashboard.
  - Technicians must upload a "Resolution Proof" image to close a task, which is automatically saved and made viewable for Supervisors and Managers.

## 🛠 Tech Stack

### Frontend
- **Framework:** React 19
- **Build Tool:** Vite
- **Styling:** Tailwind CSS v4
- **Routing:** React Router DOM
- **Icons:** Lucide React

### Backend
- **Environment:** Node.js
- **Framework:** Express.js
- **Databases:** 
  - **SQLite3:** Fast, local storage for users, roles, issues, and activity logs.
  - **MongoDB:** Cloud storage dedicated strictly to 2FA configurations, TOTP secrets, and MFA states.
- **Security & Utilities:** jsonwebtoken (JWT), bcrypt (password hashing), speakeasy (TOTP config), qrcode, multer (image uploads), cors.

## ⚙️ How to Start the Project

This project acts as a monorepo consisting of a `frontend` and a `backend/main` directory. You will need to run two separate terminal instances to start both servers.

### 1. Prerequisites
- Node.js installed on your machine.
- MongoDB connection string (URI).

### 2. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend/main
   ```
2. Install necessary dependencies:
   ```bash
   npm install
   ```
3. Set up your environment variables. Create a `.env` file inside `backend/main/` if it doesn't exist, and add:
   ```env
   PORT=8000
   JWT_SECRET=your_super_secret_jwt_key
   MONGO_URI=your_mongodb_connection_string
   ```
4. Start the backend server:
   ```bash
   npm start
   ```
   *The backend will run on `http://localhost:8000`.*

### 3. Frontend Setup
1. Open a new, separate terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install necessary dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
   *The frontend will run on `http://localhost:5173` (or depending on your Vite config).*

## 📁 Directory Structure
```
cyber carnival final/
├── backend/
│   └── main/                 # Node.js/Express Backend
│       ├── database.js       # SQLite connections and schema initialization
│       ├── server.js         # Core API logic, routes, and MongoDB config
│       ├── .env              # Backend environment variables
│       └── uploads/          # Locally stored proof of resolution images
└── frontend/                 # React/Vite Frontend
    ├── src/
    │   ├── components/       # Reusable UI (Dashboards, Navbars, ProtectedRoutes)
    │   ├── pages/            # Page logic (Login, Employee, Tech, Supervisor, Manager)
    │   ├── App.jsx           # Application Router
    │   └── index.css         # Tailwind global styles
    ├── eslint.config.js      # Linter Config
    └── tailwind.config.js    # Styling Config
```
