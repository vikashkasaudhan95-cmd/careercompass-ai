# CareerCompass AI — AI-Powered Career Development Platform

Built for the **UnsaidTalks AI-Powered Career Development Platform** hackathon challenge.

## Features Implemented
- **User Onboarding:** Captures education, interests, current skills, target career role (or "Not Sure" auto-matching), weekly study hours, and target timeline.
- **Career Path Discovery:** Scores and ranks roles (*AI/ML Engineer*, *Full Stack Developer*, *Data Scientist*, *Cloud & DevOps Engineer*)
    based on student profile alignment.
- **Interactive Skill Assessment:** Real-time proficiency sliders that dynamically update strengths, skill gaps, and readiness percentage.
- **Skill Gap Analysis:** Identifies missing core competencies relative to the selected target role.
- **Personalized Learning Roadmap:** Adapts weekly phases and milestones to the student's timeline and hours per week, with persistent task completion checkboxes.
- **Portfolio Projects & Interview Prep:** Suggests role-matched projects and structured interview questions/tips.
- **AI Career Mentor:** Provides contextual guidance out of the box and supports an optional **Gemini API** key for live LLM responses.

## Tech Stack
- HTML5, CSS3, Vanilla JavaScript (`localStorage` for state persistence)
- Optional live LLM integration via Google Gemini REST API (`gemini-2.5-flash`)

## Setup & Run Locally
1. Clone or download the repository.
2. Open the folder in **Visual Studio Code**.
3. Run `index.html` using the **Live Server** extension (or any local static server).
