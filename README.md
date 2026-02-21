# 🏫 Campus Resource Management System (CRM)

A full-stack **Campus Resource Management System** built with **Spring Boot** (Java) for the backend and **React + Vite** for the frontend, connected to **MongoDB Atlas**.

---

## 📌 Project Overview

The Campus Resource Management System (CRM) is a web-based platform designed for educational institutions to efficiently manage resources such as labs, classrooms, and equipment. It supports multiple roles — Admin, Principal, HOD, Faculty, and Student — each with role-specific dashboards and features.

---

## 🛠️ Tech Stack

| Layer       | Technology                            |
|-------------|---------------------------------------|
| Frontend    | React 18, Vite, Tailwind CSS          |
| Backend     | Java 17, Spring Boot 3.2, Maven       |
| Database    | MongoDB Atlas                         |
| Auth        | JWT (JSON Web Tokens)                 |
| Real-time   | WebSocket (STOMP + SockJS)            |
| UI Libraries| Chart.js, React Big Calendar, Lucide  |

---

## 📁 Project Structure

```
CRM_Spring Boot/
├── client/               # React frontend (Vite)
│   ├── src/
│   │   ├── api/          # Axios API configuration
│   │   ├── components/   # Reusable UI components
│   │   ├── context/      # Auth context (React Context API)
│   │   ├── pages/        # Page components (Login, Dashboards, etc.)
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
│
└── server-java/          # Spring Boot backend
    ├── src/main/java/com/campus/
    │   ├── config/       # Security, WebSocket, CORS config
    │   ├── controller/   # REST API controllers
    │   ├── model/        # MongoDB document models
    │   ├── repository/   # Spring Data MongoDB repositories
    │   ├── service/      # Business logic services
    │   └── util/         # JWT utilities
    ├── src/main/resources/
    │   └── application.properties   # App configuration (see setup)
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
   git clone https://github.com/Dinesh2615/CRM_SpringBoot-Java.git
   cd "CRM_Spring Boot/server-java"
   ```

2. **Configure the application:**

   Open `src/main/resources/application.properties` and fill in your values:
   ```properties
   spring.data.mongodb.uri=YOUR_MONGODB_URI_HERE
   spring.data.mongodb.database=campus_rms

   jwt.secret=YOUR_JWT_SECRET_KEY_HERE
   jwt.expiration=604800000

   server.port=8080
   ```

   Replace:
   - `YOUR_MONGODB_URI_HERE` → Your MongoDB Atlas connection string (e.g., `mongodb+srv://<user>:<password>@cluster.mongodb.net/campus_rms?appName=CRM`)
   - `YOUR_JWT_SECRET_KEY_HERE` → Any long random secret string for signing JWTs

3. **Build and run the backend:**
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```
   The backend will start at **http://localhost:8080**

---

### 🌐 Frontend Setup (React + Vite)

1. **Navigate to the client directory:**
   ```bash
   cd "CRM_Spring Boot/client"
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Run the development server:**
   ```bash
   npm run dev
   ```
   The frontend will start at **http://localhost:5173**

---

## 👥 Roles & Features

| Role      | Key Features                                                    |
|-----------|-----------------------------------------------------------------|
| Admin     | Manage users, resources, bookings, announcements, complaints    |
| Principal | View all dashboards and reports                                 |
| HOD       | Approve faculty requests, oversee department resources          |
| Faculty   | Book resources, raise requests, submit complaints               |
| Student   | View available resources, submit booking requests               |

---

## 🔐 Default Credentials (for testing)

All default passwords: **`123456`**

Example accounts:
| Institute | Role    | Email               |
|-----------|---------|---------------------|
| KSRCT     | Admin   | admin@ksrct.in      |
| KSRCT     | Faculty | itfac1@ksrct.in     |
| KSRCT     | Student | itstu1@ksrct.in     |
| KSRCE     | Admin   | admin@ksrce.in      |

> See `credential.txt` for the full list of seed users.

---

## 📡 API Overview

The Spring Boot backend exposes REST APIs at `http://localhost:8080/api/`:

- `/api/auth/**` – Login, token validation
- `/api/users/**` – User management (Admin)
- `/api/resources/**` – Resource CRUD
- `/api/bookings/**` – Booking management
- `/api/announcements/**` – Announcements
- `/api/complaints/**` – Complaints handling
- `/api/requests/**` – Resource requests
- WebSocket endpoint: `/ws` (STOMP over SockJS)

---

## 🏗️ Building for Production

**Frontend:**
```bash
cd client
npm run build
# Output in client/dist/
```

**Backend:**
```bash
cd server-java
mvn clean package
java -jar target/campus-rms-1.0.0.jar
```

---

## 📝 Notes

- Make sure your MongoDB Atlas cluster allows connections from your IP (or 0.0.0.0/0 for development).
- CORS is configured to allow `http://localhost:5173` by default.
- JWT tokens expire after 7 days (604800000 ms).

---

## 🤝 Team

**Team 5** — Campus Resource Management System

---

## 📄 License

This project is for academic purposes.
