# SECURITY POLICY — EDU RACING CHAMPIONSHIP

## Core Security Controls
1. **No Secrets in Client or Repository**: API keys (`GEMINI_API_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `JWT_SECRET`) live strictly in server environment variables. Never expose them in `VITE_*` variables or frontend bundles.
2. **Role-Based Access Control (RBAC) + PostgreSQL RLS**: Every protected REST endpoint and Socket.IO event verifies session identity and role (`super_admin`, `teacher`, `student`, `guest`), backed by Supabase PostgreSQL Row Level Security.
3. **Answer-Key Protection**: `correct_answer` and `explanation` fields are stripped from active match payloads sent to students/guests until submission/feedback is allowed.
4. **Server-Authoritative Anti-Cheat**: All race checkpoints, laps, speeds, nitro usage, scores, and rewards are validated server-side with sequence numbers, rate limits, and idempotency keys.
5. **Student Data Minimization**: Only required display names/classroom identifiers are stored; no excessive PII is collected or sent to external AI services.
6. **Safe File Uploads & Branding**: Imports (XLSX/CSV/JSON/DOCX/PDF/TXT) enforce MIME/size limits and safe parsing; custom branding forbids raw HTML/JS execution.
7. **Automated Dependency & Static Checks**: Run `npm audit`, ESLint, and TypeScript strict checks regularly.
