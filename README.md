# FinPlan

A financial planning app built with Next.js, Firebase, MongoDB, and OpenAI.

## Prerequisites

- Node.js 18+
- Firebase project
- MongoDB Atlas cluster
- OpenAI API key

## Local Setup

**1. Install dependencies**

```bash
npm install
```

**2. Configure environment**

```bash
cp .env.example .env.local
```

Fill in `.env.local` with your credentials:

| Variable | Where to get it |
|---|---|
| `MONGODB_URI` | MongoDB Atlas → Connect → Drivers |
| `NEXT_PUBLIC_FIREBASE_*` | Firebase Console → Project Settings → General |
| `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY` | Firebase Console → Project Settings → Service Accounts → Generate new private key |
| `OPENAI_API_KEY` | [platform.openai.com/api-keys](https://platform.openai.com/api-keys) |
| `NEXT_PUBLIC_ADMIN_PASSWORD` | Choose any password |

**3. Run**

```bash
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Build for production |
| `npm start` | Start production server |
