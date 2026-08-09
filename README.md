# QueueLess — Smart Hospital Queue Management System

> Skip the long wait. Know your queue. Reach your doctor on time.

QueueLess is a full-stack modern web application designed to solve a major everyday healthcare problem: patients spending hours sitting in crowded hospital waiting rooms with no visibility into their queue status or estimated wait times.

---

## 🎯 Problem Statement
Patients visiting hospital outpatient departments (OPDs) often face:
* Lack of visibility into current serving token numbers
* Long, unpredictable wait times in crowded, unhygienic waiting rooms
* Inability to step away for a break without losing their queue position
* Disorganized walk-in and online queue coordination for receptionists and doctors

## 💡 The QueueLess Solution
QueueLess provides a seamless digital queue system:
1. **Patients** book a queue token, track live token movement, see exact patients ahead, receive turn alerts, and view estimated wait times.
2. **Receptionists** manage doctor queues, call next patients, register walk-ins, mark consultations completed/skipped, and display real-time status on waiting room TV screens.
3. **Doctors** view patient details, start/complete consultations with one click, and manage their daily workflow efficiently.

---

## 🛠️ Technology Stack

* **Frontend**: React.js, Vite, JavaScript, HTML5, CSS3 (Custom SaaS Tokens), React Router v6, Axios, Lucide Icons
* **Backend**: Node.js, Express.js (REST API Architecture)
* **Database**: MongoDB & Mongoose ODM
* **Authentication**: JWT (JSON Web Tokens) & bcryptjs password hashing
* **Real-time Updates**: 5-second HTTP Polling (Lightweight & robust, no Socket.IO dependency required)

---

## 👥 User Roles & Features

### 1. Patient
* Register & Login securely
* View available doctors by department (Cardiology, General Medicine, Pediatrics, Orthopedics)
* Book a daily queue token (Doctor-wise auto-incrementing starting at `#101`)
* Real-time 5-second live status dashboard (Current Token Serving, Patients Ahead, Est. Wait Time)
* In-app notification alerts when turn is approaching
* History of past appointments and consultations
* Ability to cancel an active queue token

### 2. Receptionist / Admin
* Overview dashboard with key metrics (Total, Waiting, Completed, Skipped, Cancelled)
* Doctor-wise queue selector
* Generate instant walk-in patient tokens at reception desk
* One-click controls to **Call**, **Complete**, **Skip**, or **Cancel** tokens
* TV Display Mode for hospital waiting room screens

### 3. Doctor
* Dedicated Doctor Dashboard with room & department information
* Active patient consultation card with patient contact details
* One-click action buttons: `Complete Consultation`, `Skip Patient`, `Call Next Patient`
* Live sequence list of today's scheduled patients

---

## 🗄️ Database Models

### `User`
```javascript
{
  name: String,
  email: String,
  phone: String,
  password: String, // Hashed with bcrypt
  role: 'patient' | 'doctor' | 'receptionist' | 'admin',
  createdAt: Date
}
```

### `Doctor`
```javascript
{
  userId: ObjectId, // Ref: User
  name: String,
  specialization: String,
  department: String,
  roomNumber: String,
  averageConsultationTime: Number, // In minutes (default: 10)
  available: Boolean
}
```

### `Queue`
```javascript
{
  doctorId: ObjectId, // Ref: Doctor
  date: String, // Format: YYYY-MM-DD
  tokenNumber: Number, // Doctor-wise daily sequence (101, 102...)
  patientId: ObjectId, // Ref: User (Optional for walk-in)
  patientName: String,
  patientPhone: String,
  status: 'waiting' | 'called' | 'in-progress' | 'completed' | 'skipped' | 'cancelled',
  calledAt: Date,
  completedAt: Date
}
```

### `Notification`
```javascript
{
  userId: ObjectId, // Ref: User
  message: String,
  type: 'approaching' | 'your_turn' | 'info' | 'cancelled',
  isRead: Boolean,
  createdAt: Date
}
```

---

## 📡 REST API Endpoints

### Authentication
* `POST /api/auth/register` — Register a new patient
* `POST /api/auth/login` — Authenticate user & receive JWT token
* `GET  /api/auth/me` — Restore user session profile

### Doctors
* `GET  /api/doctors` — List available doctors (filterable by department)
* `GET  /api/doctors/:id` — Get single doctor profile
* `POST /api/doctors` — Create a new doctor profile (Admin/Receptionist)
* `PUT  /api/doctors/:id` — Update doctor availability or consultation time

### Queue System
* `POST /api/queue/book` — Generate/book a queue token
* `GET  /api/queue/today/:doctorId` — Fetch today's queue list & statistics
* `GET  /api/queue/status/:tokenId` — Get live token status, patients ahead & wait time
* `PUT  /api/queue/:id/call` — Call patient to doctor room
* `PUT  /api/queue/:id/start` — Start patient consultation
* `PUT  /api/queue/:id/complete` — Mark consultation completed
* `PUT  /api/queue/:id/skip` — Skip absent patient
* `PUT  /api/queue/:id/cancel` — Cancel active token

### Patients & Notifications
* `GET  /api/patients/appointments` — Fetch patient appointment history
* `GET  /api/patients/queue` — Fetch patient active tokens
* `GET  /api/notifications` — Fetch user in-app notifications
* `PUT  /api/notifications/:id/read` — Mark notification as read

---

## ⚡ Quick Start & Installation

### Prerequisites
* [Node.js](https://nodejs.org/) (v18+)
* [MongoDB](https://www.mongodb.com/) (Local server running on `mongodb://127.0.0.1:27017/queueless` or MongoDB Atlas URI)

### 1. Clone & Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Configure Environment Variables
Create a `.env` file in the root directory:
```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/queueless
JWT_SECRET=queueless_super_secret_jwt_key_2026_spec
NODE_ENV=development
```

### 3. Seed Demo Data
Pre-populate the database with Admin, Receptionist, Doctors, Patients, and today's sample queue tokens:
```bash
# Run from root directory
npm run seed
```

#### Demo Credentials:
* **Admin**: `admin@queueless.com` / `password123`
* **Receptionist**: `reception@queueless.com` / `password123`
* **Doctor (Cardiology)**: `dr.kumar@queueless.com` / `password123`
* **Doctor (Gen. Medicine)**: `dr.sharma@queueless.com` / `password123`
* **Patient (Token #104 Waiting)**: `narendra@gmail.com` / `password123`
* **Patient (Token #103 In Consultation)**: `arun@gmail.com` / `password123`

---

## 🚀 Running the Application

### Option A: Run Full Stack Concurrently
```bash
npm run dev
```
* **Frontend**: `http://localhost:3000`
* **Backend API**: `http://localhost:5000`

### Option B: Run Services Separately
```bash
# Terminal 1 - Backend Server
npm run server

# Terminal 2 - Frontend Client
npm run client
```

---

## 🔮 Future Enhancements
* SMS & WhatsApp notifications integration (Twilio / WhatsApp Business API)
* Online consultation fee payments
* Multi-branch hospital management
* QR code token ticket scanning at hospital entry gates
* Voice announcement system for waiting room speakers
