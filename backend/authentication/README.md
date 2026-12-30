# Authentication microservice

Standalone authentication service for the HR Policy platform. It owns user credentials and refresh-token sessions; other microservices should validate the short-lived access token and use the user `sub` claim as the identity.

## Run locally

1. Create a PostgreSQL database and apply `migrations/001_authentication.sql`.
2. Copy `.env.example` to `.env` and set strong JWT secrets.
3. Install dependencies from this directory with `npm install`.
4. Start with `npm run dev`.

The service listens on `http://localhost:4001` by default.

## Endpoints

- `GET /health`
- `POST /api/v1/auth/register`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `GET /api/v1/auth/me` with `Authorization: Bearer <access-token>`

Public registration always creates an `employee`. Admin roles must be assigned through a separate protected administrative workflow.

## Seed administrator accounts

Set these variables in the authentication service `.env`; passwords are intentionally not stored in source code:

```env
SEED_SUPER_ADMIN_NAME=Platform Owner
SEED_SUPER_ADMIN_EMAIL=superadmin@example.com
SEED_SUPER_ADMIN_PASSWORD=use-a-strong-password
SEED_HR_ADMIN_NAME=HR Administrator
SEED_HR_ADMIN_EMAIL=hradmin@example.com
SEED_HR_ADMIN_PASSWORD=use-a-different-strong-password
SEED_TEAM_NAME=HR Operations
SEED_TEAM_SLUG=hr-operations
```

Then run migrations followed by `npm run rbac:seed`. Existing users are not overwritten.
