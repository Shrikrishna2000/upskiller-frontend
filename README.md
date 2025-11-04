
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

### 🌟 Milestone 4D: Frontend - Course Dashboard & Discovery

The user currently lands on a generic page or a hardcoded course. This milestone creates the entry point for all content.

| Task | Focus | Files to Update/Create |
| :--- | :--- | :--- |
| **1. Build Dashboard UI** | Create the main hub view. | New: `src/components/Dashboard.jsx` |
| **2. Fetch Course List** | Fetch all courses using the new API. | Update: `src/App.jsx` (New state/fetching logic) |
| **3. Routing Fix** | Implement routing so clicking a course loads the `CoursePlayer`. | Update: Frontend routing configuration (e.g., React Router setup) |
| **Definition of Done** | User logs in, sees a dynamic list of course titles (including AI-generated ones), and can click a course to load the `CoursePlayer`. |

***

## ⏭️ Next Steps: Milestone 4E

The final frontier is adding true **AI-Powered** functionality.

  * **Goal:** Replace the static `course_data.json` quiz data with content generated dynamically based on the video URL.
  * **Focus:** Integrating the Google Gemini API into the backend.


### 🎯 Milestone 4E: Frontend - Flashcard Viewer Integration

This validates Milestone 4C's multi-content generation and completes the core course viewer UI based on the PRD's wireframe (UI Tabs).

| Task | Focus | Files to Update/Create |
| :--- | :--- | :--- |
| **1. UI Tab Navigation** | Add tabs (e.g., Quiz, Flashcards) to the `CoursePlayer`. | Update: `src/App.jsx` (State for active tab) |
| **2. Build Flashcard UI** | Create a component to render the `front` and `back` of the flashcard data. | New: `src/components/FlashcardView.jsx` |
| **3. Data Parsing** | Ensure `App.jsx` correctly passes the deserialized `flashcard_data` (now lists of objects) to the new component. | Update: `src/App.jsx` (Data handling) |
| **Definition of Done** | User can navigate from Quiz to Flashcard tabs and interact with the AI-generated flashcards for the current video. |

***

### ⏭️ Milestone 5: Backend - PRD Completion (Notes, Assessments)

Once the core frontend experience is proven, we return to the backend to complete the remaining PRD requirements.

| Task | Focus | Files to Update/Create |
| :--- | :--- | :--- |
| **1. Implement Notes/Assessments** | Define `Notes` and `PreAssessment` models and schemas. | Update: `models.py`, `schemas.py` |
| **2. AI Pipeline Expansion** | Update `ai_pipeline.py` to generate `Notes` alongside Quiz/Flashcards. | Update: `ai_pipeline.py` |
| **3. Persistence for New Content** | Update `services.py` to save `Notes` and handle Assessment logic. | Update: `services.py` |
 **Definition of Done** : The backend fully supports all planned content types, and the main `POST /api/content/generate` endpoint creates records across all content tables. |