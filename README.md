# CourseAI Mentor

CourseAI answers questions from course notes and captioned lectures. The public algorithms demo includes an original narrated video. Instructors can create invite-only courses, publish PDFs, notes and video transcripts, correct materials, and review unanswered topics. Signed-in learners can bookmark answers and review source revisions.

Run `npm ci && npm run dev` with Node 22+ for the anonymous demo. Open the printed local URL. Hosted account features use Sites-managed identity, D1 and R2. Migrations are in drizzle. Configure OPENAI_API_KEY on the server to enable generated answers. OPENAI_MODEL overrides the model. Without a key the service returns ranked original excerpts.
