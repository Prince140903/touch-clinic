# The Touch Clinic

Reference-led Next.js site and CMS foundation for The Touch Clinic.

## Run locally

```bash
npm install
cp .env.example .env.local
npm run dev
```

Set `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `ADMIN_SESSION_SECRET` in `.env.local` to use `/admin`. The admin area uses an HttpOnly signed session cookie; there is no public registration. The CMS writes drafts to `data/drafts.json` and publishes to `data/services.json`. For production, move content writes to the GitHub Contents API using `GITHUB_TOKEN`, `GITHUB_OWNER`, `GITHUB_REPO`, and `GITHUB_BRANCH`; configure `VERCEL_DEPLOY_HOOK` if an explicit deployment hook is needed. EmailJS browser-safe configuration is reserved in `.env.example` for the enquiry form integration.

## CMS

Open `/admin`, enter the server-configured admin key, select one of five reusable template identifiers, save a draft or publish. Public navigation and listings read only published, active services.
