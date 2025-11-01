# 🚀 YouTube Learner Frontend (Vite + React)

This repository contains the client-side application for the AI-Powered Goal-Driven Learning Platform. It is built using **Vite** and **React** for a fast, modern development experience and interacts with a secure FastAPI backend.

## ✨ Project Status: Milestone 2 Complete

The application has a functioning core loop and a robust authentication system.

| Feature | Status |
| :--- | :--- |
| **Core Loop (Watch -\> Quiz -\> Unlock)** | ✅ **Working** |
| **Data Source** | Database (via FastAPI) |
| **Authentication (Login/Register)** | ✅ **Working** |
| **Progress Saving** | 🚧 **Pending** (Milestone 3) |

-----

## 💻 Setup and Installation

Follow these steps to get the frontend development server running.

### Prerequisites

  * Node.js (v18+) and npm
  * Ensure the **FastAPI Backend** is running on `http://localhost:8000`.

### Installation Steps

1.  **Navigate** to the frontend project directory (e.g., `youtube-learner-vite`).
2.  **Install** dependencies:
    ```bash
    npm install
    ```
3.  **Start** the development server:
    ```bash
    npm run dev
    ```

The application should automatically open in your browser, typically at `http://localhost:5173` (or `http://localhost:3000` if configured in `vite.config.js`).

-----

## 📂 File Structure

The project uses a clean, component-based structure to separate concerns.

```
youtube-learner-vite/
├── src/
│   ├── App.jsx           # Main application component (handles routing, auth state, and data fetching)
│   ├── main.jsx          # Vite entry point
│   ├── components/       # Reusable UI modules
│   │   ├── Login.jsx     # Handles form-urlencoded submission to /api/auth/login
│   │   ├── Register.jsx  # Handles JSON submission to /api/auth/register
│   │   ├── VideoView.jsx # Renders the embedded YouTube player
│   │   └── QuizView.jsx  # Contains the Mastery Gate logic and scoring
│   └── utils/
│       └── auth.js       # Utility for managing the JWT token in localStorage
├── vite.config.js        # Vite configuration
└── package.json
```

-----

## 🔑 Authentication Flow

The frontend securely manages user authentication using JWT tokens.

1.  **Login/Register:**
      * The user submits credentials via `Login.jsx` or `Register.jsx`.
      * The backend responds with a **JWT access token**.
      * The `Login.jsx` component saves this token using `setAuthToken()` to the browser's `localStorage`.
2.  **Access Protected Data:**
      * The `App.jsx` component checks the state (`token`).
      * When fetching course data from `/api/courses/{id}`, the **Authorization header** is included: `Authorization: Bearer [token]`.
3.  **Logout:**
      * The `handleLogout` function in `App.jsx` calls `removeAuthToken()` to clear the token from storage, immediately returning the user to the login screen.

-----

## ⚙️ Core Components

### 1\. `App.jsx` (Controller)

  * **Authentication State:** Manages `token` and `view` (`login`/`register`/`course`).
  * **Data Fetching:** Executes the protected `GET /api/courses/3` request.
  * **Progress:** Manages the `currentVideoIndex` and passes `handleQuizSuccess` to the quiz view.

### 2\. `QuizView.jsx` (Mastery Gate)

  * **State:** Tracks user selections (`selectedAnswers`).
  * **Scoring Logic:** On submission, calculates the percentage score.
  * **Gate Check:** If score $\ge 70\%$, it calls the parent function `onQuizSuccess`, which increments the video index, unlocking the next video.

-----

## ⏭️ Next Steps (Milestone 3 Focus)

The immediate next task is to implement the persistence layer for user learning.

  * **Goal:** Modify `QuizView.jsx` to send the quiz score and video ID to a new, protected backend endpoint (`POST /api/progress`).
  * **Result:** When the user logs back in, their video progress will be loaded from the database, and they will start exactly where they left off.