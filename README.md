
-----

# 🌐 Frontend README: Vite + React Client

This repository contains the client-side course player application, built with Vite for a fast development experience. It provides the user interface for watching videos, completing quizzes, and viewing navigation.

## 🌟 Project Status: Milestone 3 Complete

The frontend fully integrates with the secure backend. Users can register, log in, browse course content via the sidebar, take a mastery gate quiz, and have their progress saved and retrieved upon subsequent logins.

| Feature | Status | Component |
| :--- | :--- | :--- |
| **Authentication Flow** | ✅ Working | `Login.jsx`, `Register.jsx` |
| **Course Player UI** | ✅ Complete | `App.jsx`, `VideoView.jsx` |
| **Navigation** | ✅ Working | `Sidebar.jsx` (Includes completion status) |
| **"Continue Learning"**| ✅ Working | `App.jsx` (Sets `currentVideoIndex` based on `userProgress`) |
| **Progress Saving** | ✅ Working | `QuizView.jsx` calls `POST /api/progress/{id}` |

-----

## 💻 Setup and Installation

### Prerequisites

  * Node.js (v18+) and npm.
  * The **FastAPI Backend** must be running on `http://localhost:8000`.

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

The application will be accessible via the address provided in your console (default: `http://localhost:5173`).

-----

## 📂 File Structure

| Directory / File | Category | Purpose |
| :--- | :--- | :--- |
| **`src/App.jsx`** | **Core App** | Manages authentication, data fetching (content & progress), and the "Continue Learning" logic. Acts as the main controller. |
| **`src/components/Sidebar.jsx`**| **Navigation** | Displays video list, marks completed videos, and allows user to jump between content. |
| **`src/components/QuizView.jsx`**| **Mastery Gate**| Calculates quiz score and submits the result to the backend via `POST /api/progress`. |
| **`src/utils/auth.js`** | **Utility** | Handles setting, getting, and removing the JWT token from browser `localStorage`. |

-----

## ⏭️ Next Steps: Milestone 4

The final frontier is adding true **AI-Powered** functionality.

  * **Goal:** Replace the static `course_data.json` quiz data with content generated dynamically based on the video URL.
  * **Focus:** Integrating the Google Gemini API into the backend.
