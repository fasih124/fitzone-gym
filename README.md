 ---

# 🚀 FitZone Booking & Management System

A full-stack, production-style booking and management system designed for service-based businesses such as gyms, salons, clinics, and consultants.

This project demonstrates my ability to design and build scalable systems with real-world architecture, role-based access control, and clean frontend/backend separation.

> ⚠️ Note Use the Demo account Credentials (mention in Demo Accounts Section ) to login and Please do not modify the demo account credentials

Live Experience: [Live Project Demo](https://fitzone-gym-ten.vercel.app/) 

---

## 📌 Overview

FitZone is a complete appointment booking platform with three roles:

- **Customer** → Browse staff, book appointments, manage bookings
- **Staff** → Manage schedule, availability, and sessions
- **Admin** → Analytics, staff management, customer insights, system control

The system is built with a **production mindset**, not as a basic CRUD demo.

---

## 🧠 Problem It Solves

Most small businesses struggle with:

- Manual booking (WhatsApp / calls)
- Double bookings & scheduling conflicts
- No visibility into business performance
- Poor customer experience

This system solves all of that with:

- Real-time slot-based booking
- Role-based dashboards
- Business analytics
- Scalable backend API

---

## 🏗️ Tech Stack

### Backend

- Node.js
- Express.js
- MongoDB
- JWT Authentication

### Frontend

- React 18 + Vite
- Tailwind CSS (custom design system)
- Zustand (auth state)
- TanStack React Query (server state)
- Axios (interceptors + auth handling)
- React Router v6

### Other Tools

- Recharts (analytics dashboards)
- React Hook Form + Zod (validation)
- Date-fns (date handling)

---

## ⚙️ Key Features

### 🔐 Authentication & Security

- JWT-based authentication
- Role-based route protection (Customer / Staff / Admin)
- Persistent sessions with auto re-authentication
- Axios interceptors for secure API calls

---

### 📅 Smart Booking System

- Dynamic slot generation based on staff availability
- Conflict prevention (no double booking)
- Booking cancellation with rules
- Real-time availability handling

---

### 👥 Multi-Role Dashboards

#### Customer

- Book appointments
- View upcoming & past sessions
- Cancel bookings
- Profile management

#### Staff

- Daily schedule view
- Weekly calendar
- Availability management
- Mark sessions complete / no-show

#### Admin

- Full booking management
- Staff management
- Customer insights
- Business analytics dashboard

---

### 📊 Analytics (Admin)

- Appointments trends
- Peak booking hours
- Staff performance tracking
- Revenue insights

---

## 🧱 Architecture Highlights

This project follows **clean frontend architecture principles**:

- **Zustand → only auth state**
- **React Query → all server data**
- **API layer abstraction (`api/*.api.js`)**
- **Reusable UI components**
- **Strict folder structure**

```bash
client/src/
  api/        → API abstraction layer
  store/      → global state (auth only)
  components/ → reusable UI
  pages/      → feature-based pages
  hooks/      → custom hooks
  utils/      → helpers & validators
```

---

## 🔄 API Design

- RESTful API with clear separation of concerns
- Role-based endpoint protection
- Consistent response structure
- Pagination, filtering, and analytics endpoints

Example:

```http
GET /appointments/slots?staffId=...&date=...
POST /appointments
GET /admin/analytics/overview
```

---

## 🧪 Demo Accounts

```txt
Admin:
admin@demo.com / Demo1234

Staff:
staff@demo.com / Demo1234

Customer:
customer@demo.com / Demo1234
```

---

## ⚡ How to Run Locally

### Backend

```bash
cd server
npm install
npm run dev
```

### Frontend

```bash
cd client
npm install
npm run dev
```

### Environment

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 📸 Screenshots / UI

  <table >
  <tr>
  <th>Home page</th>  <th>Booking page</th><th>Appointments page</th><th>Analytics page</th>
  </tr>
   <tr>
  </tr>
  <td>    <img  src="./photos/01.png" /> </td>
  <td>  <img  src="./photos/02.png" /></td>
  <td> <img src="./photos/05.png" /></td>
  <td> <img src="./photos/06.png" /></td>
  </table>

---

## 💼 Why This Project Matters

This is not just a demo — it demonstrates:

- Real-world system design
- Scalable architecture decisions
- Clean code organization
- Production-ready thinking

---

## 📬 Contact / Hire Me

If you're looking for:

- Booking systems
- SaaS products
- Admin dashboards
- Full-stack applications

Feel free to reach out via My [Github Profile](https://github.com/fasih124).

---

#### ⚠️ Notes

- This is a demo project (not deployed for production use)
- Backend API is locally hosted
- Designed as a proof-of-work for freelance clients

---
