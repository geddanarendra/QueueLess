# QueueLess — Smart Hospital Queue Management System

## Project Goal

Build a **simple, modern, full-stack web application** called **QueueLess** that solves a real-world problem: patients spending long periods waiting at hospitals and clinics without knowing their queue position or estimated waiting time.

The application should allow patients to book a queue token, view their live queue position, and receive notifications when their turn is approaching. Receptionists/doctors should be able to manage the queue from a dashboard.

The project should be **simple enough for a beginner/intermediate developer to understand and maintain**, but polished enough to demonstrate as a college/placement project.

---

# Technology Stack

Use the following stack:

### Frontend

* React.js
* Vite
* JavaScript
* HTML5
* CSS3
* React Router
* Axios

### Backend

* Node.js
* Express.js
* REST API

### Database

* MongoDB
* Mongoose

### Authentication

* JWT
* bcrypt for password hashing

Do NOT use unnecessary technologies or complicated architecture.

---

# User Roles

The application should have three roles:

## 1. Patient

Patients can:

* Register
* Login
* View available doctors
* Select a doctor
* Select an available date
* Generate/book a queue token
* View current token number
* View their token number
* View number of patients ahead
* View estimated waiting time
* View queue status
* Cancel their token
* View appointment/token history
* Receive notification when their turn is approaching

---

## 2. Receptionist

Receptionists can:

* Login
* View today's queue
* View patients waiting
* Generate tokens for walk-in patients
* Call the next patient
* Mark patient as completed
* Mark patient as skipped
* Cancel a token
* View current token number
* View estimated waiting time
* View doctor-wise queues

Receptionist dashboard should be simple and easy to use.

---

## 3. Doctor

Doctors can:

* Login
* View today's patients
* View current queue
* See patient details
* Call the next patient
* Mark consultation as completed
* Skip a patient
* View basic appointment history

---

# Core Queue Logic

The most important part of the application is the queue system.

Example:

Doctor: Dr. Kumar

Today's queue:

```text
Token 101 → Completed
Token 102 → Completed
Token 103 → In Progress
Token 104 → Waiting
Token 105 → Waiting
Token 106 → Waiting
```

The patient with token `105` should see:

```text
Your Token: 105

Current Token: 103

Patients Ahead: 1

Estimated Waiting Time: 20 minutes

Status: Waiting
```

When token `104` is completed:

```text
Current Token: 105

Patients Ahead: 0

Status: Your Turn
```

---

# Waiting Time Calculation

Use a simple calculation.

Example:

```text
Average consultation time = 10 minutes

Patients ahead = 3

Estimated waiting time = 3 × 10
                        = 30 minutes
```

Allow the average consultation time to be configured by the receptionist/admin.

Do not implement complicated machine-learning prediction.

---

# Real-Time Queue

The queue should update without requiring the user to manually refresh the page.

For the first version, use a simple polling approach:

```text
Frontend requests queue status every 5 seconds.
```

If implementing WebSockets is simple, Socket.IO can be used, but do not make the project unnecessarily complicated.

---

# Notifications

Implement a simple in-app notification system.

Examples:

```text
Your token is approaching.

You are next in the queue.
```

```text
Your consultation is ready.

Please proceed to Room 2.
```

For the initial version, do NOT require paid SMS or WhatsApp APIs.

Use browser/in-app notifications instead.

---

# Main Pages

## Public Pages

### Home

Create an attractive landing page containing:

* QueueLess logo/name
* Short description
* "Book Token" button
* "Check Queue" button
* Login button
* Register button
* Explanation of how QueueLess works
* Benefits section

Example:

```text
QueueLess

Skip the long wait.
Know your queue.
Reach your doctor on time.

[Book a Token]
[Check Queue]
```

---

## Authentication Pages

### Register

Fields:

```text
Name
Email
Phone
Password
Confirm Password
Role
```

For security, patients should be able to register normally.

Doctor and receptionist accounts should preferably be created by an administrator rather than allowing anyone to register as staff.

### Login

Fields:

```text
Email
Password
```

After login, redirect the user according to their role.

---

# Patient Dashboard

Create a clean dashboard.

Display:

```text
Welcome, Narendra

Today's Token

Token Number: 105

Doctor: Dr. Kumar

Current Token: 103

Patients Ahead: 1

Estimated Waiting Time: 20 min

Status: Waiting
```

Buttons:

```text
View Queue
Cancel Token
Appointment History
Notifications
```

---

# Book Token Page

The patient should be able to:

1. Select department
2. Select doctor
3. Select date
4. Select available time/session
5. Click "Generate Token"

After successful booking:

```text
Token Booked Successfully!

Token Number: 105

Doctor: Dr. Kumar

Date: 09 August 2026

Estimated Waiting Time: 20 minutes
```

Provide a clear confirmation screen.

---

# Queue Display Page

Create a public-style queue display.

Example:

```text
Dr. Kumar

CURRENT TOKEN

103

Now Serving

104 → Next
105 → Waiting
106 → Waiting
107 → Waiting
```

This page should automatically update.

This could be displayed on a TV/tablet at the hospital reception.

---

# Receptionist Dashboard

Create a professional dashboard.

Display:

```text
Today's Overview

Total Patients: 42
Waiting: 12
Completed: 27
Skipped: 3
```

Queue table:

| Token | Patient | Doctor    | Status      | Action   |
| ----- | ------- | --------- | ----------- | -------- |
| 101   | Ravi    | Dr. Kumar | Completed   | View     |
| 102   | Sita    | Dr. Kumar | Completed   | View     |
| 103   | Arun    | Dr. Kumar | In Progress | Complete |
| 104   | Rahul   | Dr. Kumar | Waiting     | Call     |
| 105   | Priya   | Dr. Kumar | Waiting     | Call     |

Actions:

- Call
- Complete
- Skip
- Cancel
- View patient

---

# Doctor Dashboard

Display:

```text
Welcome Dr. Kumar

Current Patient:
Token 103

Patient:
Arun Kumar

Status:
In Consultation
```

Buttons:

```text
Complete Consultation
Skip Patient
Next Patient
```

Below this, show today's queue.

---

# Appointment History

Patients should be able to see:

```text
Date
Doctor
Department
Token
Status
Consultation Time
```

Example:

| Date   | Doctor    | Token | Status    |
| ------ | --------- | ----- | --------- |
| 09 Aug | Dr. Kumar | 105   | Completed |
| 02 Aug | Dr. Ravi  | 42    | Completed |
| 25 Jul | Dr. Kumar | 87    | Cancelled |

---

# Database Models

Create the following MongoDB models.

## User

```javascript
{
  name,
  email,
  phone,
  password,
  role,
  createdAt
}
```

Role:

```text
patient
doctor
receptionist
admin
```

---

## Doctor

```javascript
{
  userId,
  name,
  specialization,
  department,
  roomNumber,
  averageConsultationTime,
  available
}
```

---

## Queue

```javascript
{
  doctorId,
  date,
  tokenNumber,
  patientId,
  status,
  createdAt,
  calledAt,
  completedAt
}
```

Status values:

```text
waiting
called
in-progress
completed
skipped
cancelled
```

---

## Notification

```javascript
{
  userId,
  message,
  type,
  isRead,
  createdAt
}
```

---

# Backend API

Create REST APIs.

## Authentication

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

## Doctors

```text
GET /api/doctors
GET /api/doctors/:id
POST /api/doctors
PUT /api/doctors/:id
```

## Queue

```text
POST /api/queue/book
GET /api/queue/today/:doctorId
GET /api/queue/status/:tokenId
PUT /api/queue/:id/call
PUT /api/queue/:id/complete
PUT /api/queue/:id/skip
PUT /api/queue/:id/cancel
```

## Patient

```text
GET /api/patients/appointments
GET /api/patients/queue
```

## Notifications

```text
GET /api/notifications
PUT /api/notifications/:id/read
```

Protect APIs using JWT authentication and role-based authorization.

---

# Token Generation Logic

Tokens should reset for each doctor/session/day.

Example:

```text
09 August

Dr. Kumar:
101
102
103
104

Dr. Ravi:
101
102
103
```

Do not use one global token counter for all doctors.

Make sure two patients cannot accidentally receive the same token number.

---

# UI/UX Requirements

The UI should look like a **modern healthcare SaaS dashboard**.

Use:

* Clean white/neutral background
* Professional healthcare design
* Rounded cards
* Clear typography
* Responsive layout
* Sidebar dashboard
* Status badges
* Progress indicators
* Simple icons
* Good spacing
* Mobile responsive design

Avoid excessive animations.

The interface should be easy for elderly patients to understand.

Use large buttons and readable text.

---

# Folder Structure

Use a clean structure.

```text
QueueLess/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── context/
│   │   ├── hooks/
│   │   ├── utils/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   └── package.json
│
├── server/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── utils/
│   ├── config/
│   ├── server.js
│   └── package.json
│
├── .env.example
├── README.md
└── package.json
```

---

# Security

Implement basic security:

* Hash passwords using bcrypt
* JWT authentication
* Protected routes
* Role-based authorization
* Validate user input
* Never store plain-text passwords
* Keep MongoDB credentials in `.env`
* Do not expose secrets in frontend code

---

# Important Constraints

Keep the project beginner-friendly.

Do NOT add:

* Microservices
* Docker
* Kubernetes
* AI/ML
* Complex payment systems
* Paid APIs
* SMS APIs
* WhatsApp APIs
* Complicated DevOps
* Unnecessary libraries

The main goal is to demonstrate:

```text
React
   ↓
REST API
   ↓
Node + Express
   ↓
MongoDB
```

---

# Development Requirements

Build the project step-by-step.

First create:

1. Project structure
2. Backend server
3. MongoDB connection
4. User authentication
5. Role-based access
6. Doctor management
7. Token generation
8. Queue management
9. Patient dashboard
10. Receptionist dashboard
11. Doctor dashboard
12. Real-time queue updates
13. Notifications
14. Responsive UI

After completing each major feature, make sure it works before moving to the next feature.

---

# Error Handling

Implement proper error handling.

Examples:

```text
Invalid login
Email already exists
Doctor unavailable
Queue is full
Token already cancelled
Unauthorized access
Invalid token
Database error
```

Show user-friendly error messages instead of raw backend errors.

---

# README

Create a complete README.md containing:

* Project name
* Project description
* Problem statement
* Solution
* Features
* Tech stack
* User roles
* System architecture
* Database models
* API endpoints
* Installation instructions
* Environment variables
* How to run frontend
* How to run backend
* Screenshots section
* Future improvements

---

# Future Improvements

Mention these as future enhancements but do not implement them initially:

* SMS notifications
* WhatsApp notifications
* Online payments
* Multiple hospital branches
* AI-based waiting-time prediction
* Hospital analytics
* Mobile application
* QR-based token scanning
* Voice announcements
* Multi-language support

---

# Final Objective

The final application should feel like a **real hospital queue management product**, not a simple CRUD college project.

A patient should be able to:

```text
Register
   ↓
Login
   ↓
Select Doctor
   ↓
Book Token
   ↓
See Queue Position
   ↓
Track Waiting Time
   ↓
Receive Notification
   ↓
Attend Consultation
   ↓
View History
```

A receptionist should be able to:

```text
Login
   ↓
View Queue
   ↓
Call Patient
   ↓
Complete / Skip Patient
   ↓
Move Queue Forward
```

A doctor should be able to:

```text
Login
   ↓
View Patients
   ↓
Start Consultation
   ↓
Complete Consultation
   ↓
Call Next Patient
```

Build the application with **clean, understandable code**, proper comments where necessary, reusable React components, RESTful APIs, and a professional UI.
