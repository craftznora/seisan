# Seisan Mobile (Expo)

This is a role-based mobile app for Seisan.

## Roles

- admin: sees admin summary and uses desktop for full features.
- manager/staff: limited worker app for:
  - daily production entry
  - attendance QR scanning

## Setup

1. Install dependencies

```bash
cd mobile
npm install
```

2. Configure API base URL to your running Next.js web app (HTTPS required for live camera)

```bash
EXPO_PUBLIC_API_BASE_URL=https://localhost:3000
```

On a physical device, use your machine LAN IP with HTTPS, for example:

```bash
EXPO_PUBLIC_API_BASE_URL=https://192.168.1.10:3000
```

3. Start Next.js in HTTPS mode from project root

```bash
npm run dev:https
```

4. Start app

```bash
npm run start
```

## Auth

Mobile uses token auth endpoints:

- POST /api/mobile/auth/login
- GET /api/mobile/auth/session
- POST /api/mobile/auth/logout

## Worker features

- POST /api/mobile/worker/production
- POST /api/mobile/worker/attendance
- GET /api/mobile/workers
