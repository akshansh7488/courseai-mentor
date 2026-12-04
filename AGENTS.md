HARD RULES
1. No special cases for individual questions or words. Delete the existing ones. Every
   fix must work for questions nobody anticipated.
2. Context is resolved by the model, not keyword tricks.
3. Citations are attached only for excerpt indices the model says it used, validated
   by the server.
4. Every answer is labelled "From your course" or "General guidance".
5. env.OPENAI_API_KEY is used only for signed-in users, only after a per-user quota
   check succeeds, and never appears in front-end code, responses, logs or errors.
   Personal keys are never logged or stored server-side.
6. If no model is available, keep the question, show a Retry button, and say exactly
   what connection is needed.
7. No new npm dependencies, no CDNs (CSP is script-src 'self'). If you add a server
   module, update scripts/build.mjs to strip `import ... from './...'` lines and
   `export` keywords from every concatenated file.
8. Keep existing features working: instructor uploads, corrections, gaps, bookmarks,
   classroom, planner.
9. Everything must be tested offline with `npm test`. Mock OpenAI through
   env.OPENAI_BASE_URL (default https://api.openai.com/v1) pointing at a local server.
Also save these rules as AGENTS.md in the repo root.

