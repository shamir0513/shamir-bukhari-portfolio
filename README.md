# Shamir Bukhari's portfolio

## Publish the repaired version

The parent Git checkout includes unrelated internship folders. Use portfolio-release.zip as the source in a clean checkout of FUTURE_FS_01. Extract at the repository root so backend and frontend remain siblings. Review the changes and push only those project files. Avoid publishing backend.zip, local .env files or databases. No service is updated by extracting the archive alone.

Use Node 24. Run npm ci in both directories before testing. Run npm test in backend and then frontend with production variables unset. Simulated provider errors in the tests are intentional.

## Configure production

1. Create a PostgreSQL database, for example on Neon. Copy its TLS connection string into DATABASE_URL. The API creates the contacts table on first use and needs create, select, insert, update and delete permissions. Use a dedicated database role.
2. Verify a sending domain in [Resend](https://resend.com/domains), add the DNS records it supplies and create a sending API key. Use a bare sender address on that domain for EMAIL_FROM. CONTACT_TO can be your existing Gmail address.
3. Create a [Cloudflare Turnstile](https://dash.cloudflare.com/) widget for the frontend hostname. The site key is public. Keep the secret on the backend.
4. In Render use root backend, build command npm ci --omit=dev and start command npm start. Set NODE_VERSION=24.20.0 and the variables below. Render supplies PORT. Remove obsolete Gmail credentials from production. For multiple sites use comma-separated exact origins without trailing slashes. Use one API instance for the in-memory rate limiter.

```dotenv
NODE_ENV=production
ALLOWED_ORIGINS=https://your-actual-portfolio-host
DATABASE_URL=your-postgres-connection-string
RESEND_API_KEY=your-sending-key
EMAIL_FROM=contact@your-verified-domain.example
CONTACT_TO=Shamirsaiyad0875@gmail.com
TURNSTILE_SECRET=your-secret-key
SEND_ACK=true
```

5. On Vercel or the frontend host use root frontend, build npm run build and output dist. Set both public variables below, then rebuild. Deploy both services together. A build without VITE_API_URL uses the same origin in production.

```dotenv
VITE_API_URL=https://future-fs-01-xiaj.onrender.com
VITE_TURNSTILE_SITE_KEY=your-public-site-key
```

## Verify after deployment

Open https://future-fs-01-xiaj.onrender.com/api/ready and expect HTTP 200 with configured and ok true. This checks storage, required settings and the latest owner send result in this process. It cannot verify credentials before a send. Use /api/health for process liveness.

Submit a unique message from the deployed site using another inbox you control. Verify the owner message in Gmail, check Reply addresses the visitor, and check the acknowledgement in the other inbox. Inspect both events in Resend including bounces and spam folders. A successful API result means provider acceptance. Check the database with this query.

```sql
SELECT to_timestamp(created/1000.0), status, receipt
FROM contacts ORDER BY created DESC LIMIT 20;
```

Review failed or stale sending rows privately in your database and respond manually if necessary. There is no background retry worker. Identical accepted submissions are deduplicated for 24 hours. An acknowledgement failure does not resend the owner notification. Rows older than 30 days are removed on the next validated submission. Restrict database access and set backup retention separately.

## Local use

Keep your existing backend/.env or copy backend/.env.example to backend/.env and provide Gmail credentials using an app password. Run npm start in backend and npm run dev in frontend. Open http://localhost:5173. Local storage defaults to backend/contacts.sqlite. Local Gmail mode sends the owner message only. To send one real test to the portfolio mailbox run node backend/smoke.mjs from the project root. The optional node backend/check-inbox.mjs performs a read-only IMAP subject search. It requires trusted TLS and IMAP access.

Rotate the Gmail app password if the old archive was ever shared. Check cloud version history for older copies. Never place secret values in VITE_ variables.
