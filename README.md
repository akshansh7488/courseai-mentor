# CourseAI Mentor

CourseAI answers questions from course notes and captioned lectures. The public algorithms demo includes an original narrated video. Instructors can create invite-only courses, publish PDFs, notes and video transcripts, correct materials, and review unanswered topics. Signed-in learners can bookmark answers and review source revisions.

Run `npm ci && npm run dev` with Node 22+ for the anonymous demo. Open the printed local URL. Hosted account features use Sites-managed identity, D1 and R2. Migrations are in drizzle. Configure OPENAI_API_KEY on the server to enable generated answers. OPENAI_MODEL overrides the model. Without a key the service returns ranked original excerpts.

## Context-aware chat and study plans

The mentor interprets the conversation, retrieves candidate course passages, and asks the model to identify the evidence used. General answers, course-backed answers and offline excerpts carry distinct labels. Chat history stays in the tab. Study plans, lesson content and completion are saved in this browser.

Use the chat's study-plan action to build a weekly roadmap and open lesson one. Personal-key users can opt into tab-only key storage for navigation to the planner. See HOSTING.md for owner-funded generation and migration instructions.

Run npm test for offline Worker, SQLite, mock-provider and browser checks. The browser suite uses an existing Playwright installation and Chrome. Set PLAYWRIGHT_PATH to its module path or CHROME_CHANNEL for a different installed browser channel. Screenshots are written to test-output/. For an authenticated local demo run DEV_DB=1 DEV_USER_ID=learner npm run dev.
