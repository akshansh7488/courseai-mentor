# Hosting CourseAI

Set OPENAI_API_KEY in the hosting dashboard's server-side secret settings. Keep the value out of source files, commits, browser bundles and GitHub. The hosting platform must authenticate users and supply the trusted identity headers. Use the development HTTP adapter only on loopback.

Bind D1 as DB and file storage as BUCKET. Apply drizzle/0000_courseai.sql for a fresh database, then drizzle/0001_ai_usage.sql before enabling owner-funded generation. The Sites deployment package includes the migrations and their journal. Verify ai_usage exists after migration. Without quota storage, owner access fails closed.

OPENAI_MODEL optionally selects a Responses API model supporting strict structured output. The default is gpt-4.1-mini. AI_DAILY_LIMIT defaults to 40 units per signed-in user per UTC day. Chat and lesson requests reserve one unit and roadmaps two. Personal-key calls bypass the owner quota. Use OPENAI_BASE_URL only for a trusted provider or the local test double.

To rotate the key, create a replacement project key, update the server secret, roll out the configuration, verify a signed-in generation, then revoke the old credential. Never send a key to chat or error logs.
