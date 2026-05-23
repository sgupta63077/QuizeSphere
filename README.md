# QuizSphere - Premium Online Quiz Platform

QuizSphere is a high-fidelity, full-stack Online Quiz Platform built on the **MERN Stack** (MongoDB, Express, React, Node.js) with a modern glassmorphic interface and support for dark/light styling.

---

## Key Features

1. **Robust Security & JWT Authentication**: Registers and logs in users safely, utilizing `bcryptjs` for password hashing and standard token parsing middlewares.
2. **Interactive Student Workspace**:
   - Welcome boards calculating overall grade averages and completions.
   - Dynamic searching and category-based quiz browse grids.
   - MCQ Sheets Player containing real-time sticky countdown timers with auto-submit capabilities.
   - Comprehensive test detail scorecards detailing incorrect options and explanations with charts.
   - Automatic confetti sprays on pass events.
3. **Advanced Leaderboards**: Global standings calculated live utilizing Mongoose pipelines.
4. **Interactive Administrator Hub**:
   - Visual analytics dashboards parsing completions over time and category averages using Recharts graphs.
   - Interactive user lists capable of purging registrations and submissions.
   - Integrated MCQ builders allowing admins to add, configure, and delete MCQ options recursively.
   - Optional negative grading configurations.

---

## Tech Stack & Libraries

- **Backend**: Node.js, Express.js, Mongoose (MongoDB), CORS, JSONWebTokens, BcryptJS.
- **Frontend**: Vite-React, Tailwind CSS, Axios, React Router Dom, Recharts, Lucide Icons, Canvas-Confetti.

---

## Directory Structure

```
/Quiz System
  ├── /server
  │     ├── /models          # User, Quiz, Question, and Result schemas
  │     ├── /controllers     # Auth, Quiz, Question, Result, and User handlers
  │     ├── /middleware      # JWT checkers, error handling
  │     ├── /routes          # API endpoint routes mapping
  │     ├── server.js        # Server execution root
  │     └── .env             # Active credentials and connections configs
  └── /client
        ├── /src
        │     ├── /components  # Reusable elements (Navbar, ProtectedRoute, LoadingSpinner)
        │     ├── /context     # ThemeContext, AuthContext wrappers
        │     ├── /pages       # Routed page boards (Home, Login, Dashboard, Admin, Quiz, Result, Leaderboard)
        │     ├── /services    # Axios connection clients
        │     ├── App.jsx      # Router mapping
        │     └── main.jsx     # Root mounting node
        ├── tailwind.config.js
        └── index.html
```

---

## Quick Setup Instructions

### Prerequisites
- Node.js installed locally.
- MongoDB service installed and running on `mongodb://127.0.0.1:27017` (or a remote MongoDB Atlas connection URI).

### Step 1: Backend Installation & Launch
1. Open a terminal and navigate to the `/server` directory:
   ```bash
   cd server
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Ensure `.env` is populated (pre-configured with local defaults):
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/quiz-system
   JWT_SECRET=supersecretjwtkeyforonlinequizsystem123!
   JWT_EXPIRE=30d
   ```
4. Start the Node.js server (use standard run or nodemon development mode):
   ```bash
   npm run start
   ```
   *The backend server will launch on `http://localhost:5000` and automatically connect to your MongoDB database.*

### Step 2: Frontend Installation & Launch
1. Open a second terminal window and navigate to the `/client` directory:
   ```bash
   cd client
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite local dev server:
   ```bash
   npm run dev
   ```
   *The React application will compile and launch on `http://localhost:5173`. Any API calls directed to `/api/*` will automatically proxy through to the server on port `5000`!*

---

## Demo Verification Walkthrough

1. **Launch Platforms**: Spin up the backend and frontend servers.
2. **Register Admin**: Visit `http://localhost:5173/register` and create an account selecting the **Admin** role type.
3. **Configure Quizzes**: Navigate to the **Admin Panel** via the navbar, click "Create New Quiz", enter a title (e.g. "NodeJS Fundamentals"), specify a category and duration, enable negative marking, and save.
4. **Draft Questions**: The question builder is now unlocked! Input question details (question text, four options, correct answer choice, explanation) and save 2-3 questions. Notice that the quiz totalMarks dynamically update on the dashboard!
5. **Log Out & Register Student**: Click the logout icon, and sign up a new account using the **Student** role.
6. **Execute Exam**: On the student dashboard, look at the welcome stats cards, then click "Start Quiz" on your Node.js assessment. Select answers, click through the pagination, and click "Submit Assessment".
7. **View Results Dashboard**: Upon submission (or timer expiry), view the Pass/Fail banner, check the Recharts Pie graph, review correct vs wrong highlights, and read textbook explanations.
8. **Check Leaderboards**: Click **Leaderboard** in the navbar to see the gold/silver/bronze podium cards dynamically updated!
9. **Review Admin Panel Analytics**: Sign back into your Admin account to view the Area completion logs and Bar charts of category averages on the Administrative Panel!
