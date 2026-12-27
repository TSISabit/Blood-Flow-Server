# 🩸 LifeFlow — Blood Donation Platform (Server API)

Backend REST API for **LifeFlow**, a full-stack blood donation platform built with **Node.js**, **Express.js**, and **MongoDB**. It handles JWT authentication, role-based access control (**Admin**, **Donor**, **Volunteer**), donation request lifecycles, **SSLCommerz** funding payments, and a bilingual **BloodCare AI** chatbot powered by Google Gemini.

---

## 🌐 Live Links & Repositories

- **Live Client:** [https://bloodflowbd.vercel.app](https://bloodflowbd.vercel.app)
- **Live Server API:** [https://blood-flow-server-virid.vercel.app](https://blood-flow-server-virid.vercel.app)
- **Client Repository:** [https://github.com/TSISabit/Blood-Flow-Client](https://github.com/TSISabit/Blood-Flow-Client)
- **Server Repository:** [https://github.com/TSISabit/Blood-Flow-Server](https://github.com/TSISabit/Blood-Flow-Server)

---

## ✨ Key Features

- **Modular Architecture:** Clean separation of routes, controllers, models, and middlewares.
- **JWT Authentication & RBAC:** Secure login/registration with role-protected endpoints for **Admin**, **Donor**, and **Volunteer**.
- **Donation Request Management:** Full CRUD operations with status transitions (`pending` → `inprogress` → `done` / `canceled`) and filtering.
- **User & Role Management:** Admin endpoints to block/unblock users and update user roles.
- **SSLCommerz Payment Integration:** Sandbox payment initialization, success/fail/cancel callbacks, and real-time funding history storage.
- **BloodCare AI Chatbot:** Bilingual (Bangla & English) assistant using Google Gemini REST API with timeout handling and smart fallback responses.

---

## 🛠️ Tech Stack

- **Runtime & Framework:** Node.js, Express.js
- **Database & ODM:** MongoDB Atlas, Mongoose
- **Authentication & Security:** JSON Web Token (JWT), bcryptjs, CORS, dotenv
- **Integrations:** SSLCommerz Payment Gateway, Google Gemini API
- **Deployment:** Vercel Serverless Functions

---

## 📌 Main API Endpoints

| Module | Base Route | Description |
| :--- | :--- | :--- |
| **Auth** | `/api/auth` | Register, login, and current user verification (`/me`) |
| **Users** | `/api/users` | Donor search, profile update, role & status management |
| **Donations** | `/api/donations` | Create, view, update, delete requests & status transitions |
| **Funding** | `/api/funding` | SSLCommerz payment init, callbacks, and funding history |
| **Chatbot** | `/api/chatbot/ask` | Bilingual BloodCare AI assistant endpoint |

---
