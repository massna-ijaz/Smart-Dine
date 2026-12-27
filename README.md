# SmartDine AI: Restaurant Management System

SmartDine AI is a restaurant management system with a FastAPI and PostgreSQL backend and a Next.js frontend. The manager, waiters, kitchen and cashier each get their own screen, and the manager can ask an AI assistant about sales, stock and reviews by text or voice. I built it as my internship project at Zylo Technologies in Lahore.

## Features

- Waiter screen with a floor map, the live menu and notes for each table
- Kitchen board that follows every ticket from pending to ready
- Cashier station with unpaid and paid bills, recorded discounts, change and printed receipts
- QR code on the paid receipt that opens a review form for the guest
- Stock counts for drinks and packaged items, reduced when the kitchen starts an order
- Review analysis for comments in English, Urdu and Roman Urdu
- Demand forecast for each dish for the coming month
- AI assistant for the manager, with 9 read-only tools and a voice mode
- Order history export to PDF and Excel
- Separate data for each branch, enforced with PostgreSQL row-level security
- Audit log that is only ever added to

Prices are in Pakistani rupees and business dates follow the Asia/Karachi timezone.

## Tech stack

- Backend: Python 3.12, FastAPI, PostgreSQL, Pydantic, statsmodels, ReportLab, openpyxl
- Frontend: Next.js 16, React 19, TypeScript
- AI: gpt-oss models on Groq, LiveKit Agents, Deepgram and Cartesia

## Run locally

You need Python 3.12, [uv](https://docs.astral.sh/uv/), PostgreSQL and Node.js. The commands below are for Windows PowerShell.

### 1. Set up the backend

```powershell
git clone https://github.com/massna-ijaz/Smart-Dine.git
cd Smart-Dine/backend
uv sync --frozen
Copy-Item .env.example .env
```

In `backend/.env`, set `DATABASE_URL`, a long random `JWT_SECRET_KEY` and your `GROQ_API_KEY`. Then create the database, its tables and the first manager account:

```powershell
uv run python scripts/setup_local_db.py
uv run python scripts/validate_config.py
uv run python scripts/bootstrap_manager.py
```

`setup_local_db.py` connects to `postgres:postgres@127.0.0.1:5432` unless `DATABASE_URL` is also set in your terminal.

### 2. Start the API and the worker

```powershell
uv run uvicorn app.main:app --host 127.0.0.1 --port 8000 --no-access-log
```

The worker runs the forecasts and the review analysis. Start it in a second terminal, from `backend`:

```powershell
uv run python -m app.jobs.worker
```

The API documentation is at http://127.0.0.1:8000/docs.

### 3. Start the frontend

```powershell
cd frontend
Copy-Item .env.example .env.local
npm install
npm run dev
```

Open http://127.0.0.1:3000 and sign in with the manager account.

## Receipt review QR

The paid receipt prints a black-and-white QR code at a fixed 52 mm size. The URL inside it comes from `NEXT_PUBLIC_SITE_URL`, so it must be an address that the guest's phone can reach.

For a test on the same Wi-Fi, put the computer's LAN address in `frontend/.env.local`, for example `NEXT_PUBLIC_SITE_URL=http://192.168.1.25:3000`. Then run `npm run dev:lan` and print a new receipt. For real guests, deploy the frontend to a public HTTPS domain and set the variable to that address. A QR code with `localhost` in it opens only on the computer that made it, and printed codes keep their old address.

## Tests

```powershell
cd backend
uv run pytest
uv run ruff check app scripts tests
```

The database tests are skipped unless `SMARTDINE_TEST_DSN` points to a throwaway PostgreSQL on your own computer. Never point them at a real restaurant's database.

## Documentation

- [API guide](docs/api.md)
- [Architecture](docs/architecture.md) and [database](docs/database.md)
- [Branches and account ownership](docs/branches.md)
- [Cashier and billing](docs/cashier.md)
- [AI assistant](docs/bilingual-ai-assistant.md) and [voice pipeline](docs/livekit-voice-pipeline.md)
- [Deployment on EC2](docs/ec2-deployment.md)
- [Verification report](docs/verification.md)

## FAQ

### How does the demand forecast work?

For each dish it compares a weekly baseline (the same weekday last week) with Holt-Winters exponential smoothing. Both are tested on the last 84 days, the one with the smaller error is used, and the result comes with an 80% prediction interval. It needs six complete months of daily sales. If some days are missing, it says how many and does not guess.

### Can the AI assistant change orders or prices?

No. Its 9 tools only read data such as sales, stock, reviews, expenses and forecasts. The manager makes every change on the normal screens.

### Which languages does the assistant speak?

English and Roman Urdu. It answers in the language of the question, in both chat and voice.

### Does SmartDine work without a Groq key?

Yes. Orders, billing and stock keep working. Only the assistant and the review analysis need Groq, and the voice mode also needs LiveKit and Deepgram keys.

### Does it need Supabase?

No. It runs on plain PostgreSQL through `DATABASE_URL`. An earlier version used a hosted Supabase project, which is why the SQL migrations are in `supabase/migrations`.

## Author

[Massna Ijaz](https://github.com/massna-ijaz), Machine Learning Engineer and Computer Vision Researcher. Portfolio: [massna-ijaz-portfolio.vercel.app](https://massna-ijaz-portfolio.vercel.app)
