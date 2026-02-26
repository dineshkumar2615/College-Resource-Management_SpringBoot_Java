# 🏫 College Resource Management System

> A full-stack web application built with **Spring Boot (Java)** and **React + Vite**, designed to streamline resource management across educational institutions.

[![Java](https://img.shields.io/badge/Java-17-orange?logo=java)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2-brightgreen?logo=springboot)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://react.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green?logo=mongodb)](https://www.mongodb.com/atlas)
[![License](https://img.shields.io/badge/License-Academic-lightgrey)](LICENSE)

---

## 📌 Project Overview

The **College Resource Management System (CRM)** is a web-based platform designed for educational institutions to efficiently manage resources such as labs, classrooms, and equipment. The system supports multiple roles — **Admin, Principal, HOD, Faculty, and Student** — each with dedicated dashboards and role-specific features including resource booking, complaint management, announcements, and real-time notifications.

---

## 🛠️ Tech Stack

| Layer        | Technology                                      |
|--------------|-------------------------------------------------|
| **Frontend** | React 18, Vite, Tailwind CSS, Chart.js          |
| **Backend**  | Java 17, Spring Boot 3.2, Maven                 |
| **Database** | MongoDB Atlas                                   |
| **Auth**     | JWT (JSON Web Tokens)                           |
| **Real-time**| WebSocket (STOMP + SockJS)                      |
| **UI Libs**  | React Big Calendar, Lucide Icons, Chart.js      |

---

## 📁 Project Structure

```
College-Resource-Management_SpringBoot_Java/
├── client/                         # React frontend (Vite)
│   ├── src/
│   │   ├── api/                    # Axios API configuration
│   │   ├── components/             # Reusable UI components
│   │   ├── context/                # Auth context (React Context API)
│   │   ├── pages/                  # Page components
│   │   │   ├── Login.jsx
│   │   │   ├── Dashboard/
│   │   │   ├── Bookings/
│   │   │   ├── Resources/
│   │   │   ├── Complaints/
│   │   │   └── Announcements/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   └── package.json
│
└── server-java/                    # Spring Boot backend
    ├── src/
    │   └── main/
    │       ├── java/com/campus/
    │       │   ├── config/         # Security, WebSocket, CORS config
    │       │   ├── controller/     # REST API controllers
    │       │   ├── model/          # MongoDB document models
    │       │   ├── repository/     # Spring Data MongoDB repositories
    │       │   ├── service/        # Business logic services
    │       │   └── util/           # JWT utilities
    │       └── resources/
    │           └── application.properties
    └── pom.xml
```

---

## 🚀 Getting Started

### Prerequisites

- **Java 17+**
- **Maven 3.8+**
- **Node.js 18+** and **npm**
- **MongoDB Atlas** account (free tier works)

---

### ⚙️ Backend Setup (Spring Boot)

1. **Clone the repository:**
   ```bash
   git clone https://github.com/dineshkumar2615/College-Resource-Management_SpringBoot_Java.git
   cd College-Resource-Management_SpringBoot_Java/server-java
   ```

2. **Configure `application.properties`:**

   Open `src/main/resources/application.properties` and update:
   ```properties
   spring.data.mongodb.uri=YOUR_MONGODB_ATLAS_URI
   spring.data.mongodb.database=campus_rms

   jwt.secret=YOUR_JWT_SECRET_KEY
   jwt.expiration=604800000

   server.port=8080
   ```
   > Replace placeholders with your actual MongoDB Atlas URI and a secure JWT secret key.

3. **Build and run:**
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
   The backend starts at **http://localhost:8080**

---

### 🌐 Frontend Setup (React + Vite)

1. **Navigate to the client folder:**
   ```bash
   cd College-Resource-Management_SpringBoot_Java/client
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```
   The frontend starts at **http://localhost:5173**

---

## 👥 Roles & Features

| Role          | Key Features                                                              |
|---------------|---------------------------------------------------------------------------|
| **Admin**     | Manage users, resources, bookings, announcements, and complaints          |
| **Principal** | View all dashboards and institutional reports                             |
| **HOD**       | Approve faculty requests, oversee department resources                    |
| **Faculty**   | Book resources, raise requests, submit complaints                         |
| **Student**   | View available resources, submit booking requests                         |

---

## 🔐 Default Test Credentials

All default passwords: **`123456`**

| Institute | Role    | Email               |
|-----------|---------|---------------------|
| KSRCT     | Admin   | admin@ksrct.in      |
| KSRCT     | Faculty | itfac1@ksrct.in     |
| KSRCT     | Student | itstu1@ksrct.in     |
| KSRCE     | Admin   | admin@ksrce.in      |

> See `credential.txt` for the full list of seeded users across all institutes.

---

## 📡 API Endpoints

| Endpoint                  | Description                          |
|---------------------------|--------------------------------------|
| `POST /api/auth/login`    | User login, returns JWT token        |
| `GET  /api/users`         | Get all users (Admin only)           |
| `GET  /api/resources`     | List all resources                   |
| `POST /api/bookings`      | Create a new booking                 |
| `GET  /api/announcements` | Fetch announcements                  |
| `POST /api/complaints`    | Submit a complaint                   |
| `GET  /api/requests`      | View resource requests               |
| `WS   /ws`                | WebSocket endpoint (STOMP + SockJS)  |

---

## 🏗️ Production Build

**Frontend:**
```bash
cd client
npm run build
# Output → client/dist/
```

**Backend:**
```bash
cd server-java
mvn clean package
java -jar target/campus-rms-1.0.0.jar
```

---

## 📝 Configuration Notes

- Ensure your MongoDB Atlas cluster allows connections from your IP (or `0.0.0.0/0` for development).
- CORS is configured to allow `http://localhost:5173` by default.
- JWT tokens expire after **7 days** (604800000 ms).
- WebSocket real-time notifications are enabled via `/ws`.

---

## 🤝 Team

**Team 5** — College Resource Management System  
Developed as part of an academic project.

---

## 📄 License

This project is intended for **academic purposes only**.
