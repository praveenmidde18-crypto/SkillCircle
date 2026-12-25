# SkillCircle – Community Skill Exchange Network

SkillCircle is an AI-powered community skill exchange platform designed to help students learn new technologies through structured roadmaps, curated free learning resources, and progress tracking.

## 🚀 Features

- **AI-Powered Roadmap Generation:** Generate personalized learning roadmaps based on skills and career goals.
- **Career Learning Paths:** Explore structured roadmaps for different technology domains.
- **Free Learning Resources:** Discover resources from YouTube, freeCodeCamp, NPTEL, and official documentation.
- **YouTube Integration:** Search and explore relevant educational videos.
- **Progress Tracking:** Track completed learning milestones and monitor progress.
- **Saved Library:** Bookmark roadmaps and learning resources.
- **Authentication:** Secure user registration and login using JWT-based authentication.
- **Responsive Design:** Access the application across desktop and mobile devices.

## 🛠️ Technology Stack

| Component | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Backend | Java, Spring Boot |
| Database | MySQL |
| Security | Spring Security, JWT |
| API Integration | YouTube Data API |
| AI Integration | Gemini API |
| Build Tools | Maven, npm |

## 📁 Project Structure

```text
SkillCircle/
│
├── frontend/
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/
│   │   │   └── resources/
│   │   └── test/
│   ├── pom.xml
│   └── mvnw
│
└── .gitignore
```

## ⚙️ Local Installation

### 1. Clone the repository

```bash
git clone https://github.com/praveenmidde18-crypto/SkillCircle.git
cd SkillCircle
```

### 2. Backend Setup

Configure your MySQL database and set the required environment variables:

- `DB_URL`
- `DB_USERNAME`
- `DB_PASSWORD`
- `JWT_SECRET`
- `YOUTUBE_API_KEY`

Then run:

```bash
cd backend
.\mvnw.cmd spring-boot:run
```

Backend runs on:

`http://localhost:8080`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Configure `VITE_API_BASE_URL` with your backend API URL as required by the frontend configuration.

Frontend runs on the Vite development URL, usually:

`http://localhost:5173`

## 🔐 Environment Variables

Never commit actual passwords, API keys, or JWT secrets.

Use environment variables for sensitive configuration and refer to `.env.example` for frontend configuration examples.

## 🎯 Project Objective

The main objective of SkillCircle is to simplify technical learning by providing personalized learning paths, free educational resources, and progress monitoring in one platform.

## 👨‍💻 Author

**Praveen Midde**

GitHub: https://github.com/praveenmidde18-crypto

---

*SkillCircle – Learn, Grow, and Share Skills.*