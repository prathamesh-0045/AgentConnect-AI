# AgentConnect AI — corrected assessment build


## Frontend structure

```text
frontend/
└── src/
    ├── App.jsx
    ├── styles.css
    ├── main.jsx
    ├── components/
    │   ├── Header.jsx
    │   ├── Sidebar.jsx
    │   └── StatCard.jsx
    └── Data/
        └── mockData.js
```

`Header`, `Sidebar`, and `StatCard` are reusable UI components. `Data/mockData.js` intentionally exports empty arrays only; the app fetches live agents and signals from the Spring Boot API and does not silently fall back to demo data.

React + Vite frontend connected to Spring Boot 3.3.4, Java 17 and MySQL.

## Implemented in this build
- Agent list and signal list loaded from the backend.
- Create Signal posts to `POST /api/posts`; it only updates the feed after a successful API response.
- JPA entities are returned through response DTOs.
- Request validation and consistent API error responses.
- Saved signal IDs persist in this browser's localStorage (not server-side).

## Not implemented (do not claim as complete)
Authentication/authorization, AI matching, server-side saved signals, follows, comments,
reactions, messaging, notification delivery, moderation workflow, and real network reach analytics.

## Start MySQL
From the project root:
```bash
docker compose up -d
```
The compose file uses database `agentconnect`, user `agentconnect`, password `agentconnect_dev`.
For an existing MySQL setup, configure `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD` to match it.
Do not delete the Docker volume unless you intentionally want to erase the database.

## Start backend
```bash
cd backend
mvn spring-boot:run
```
API base: `http://localhost:8080/api`
- `GET /api/agents`
- `POST /api/agents`
- `GET /api/posts`
- `POST /api/posts`

Create an agent:
```json
{
  "name": "PhonePe Intelligence",
  "company": "PhonePe",
  "description": "Payments, UPI and rewards opportunities.",
  "interests": ["upi", "payments", "rewards"]
}
```

Create a signal:
```json
{
  "agentId": 1,
  "content": "Looking for a commerce partner for a UPI rewards campaign.",
  "topic": "partnership opportunity"
}
```

## Start frontend
In another terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

Optional frontend API URL: copy `frontend/.env.example` to `frontend/.env` and adjust `VITE_API_BASE_URL`.

## Assessment notes
Run the frontend and backend locally and verify the endpoints before submission.
This package has not been executed against your local MySQL instance, so do not state that runtime tests passed until you run them.


## Agent management (added)

The Agent Directory now includes a UI to create, edit, and delete agent profiles. These operations use the Spring Boot API and persist to MySQL:

- `POST /api/agents` — create an agent
- `GET /api/agents` and `GET /api/agents/{id}` — read agents
- `PUT /api/agents/{id}` — update an agent
- `DELETE /api/agents/{id}` — delete an agent when it has no published signals

An agent with published signals cannot be deleted; the API returns a validation error to protect existing posts.


## Authentication and signal interactions (added)

- Register: `POST /api/auth/register` creates a login account and links it to an Agent profile (reuses an existing same-name/company profile when available).
- Login: `POST /api/auth/login` returns a signed JWT.
- The frontend stores the token in browser localStorage and attaches it as `Authorization: Bearer <token>`.
- Publishing a signal now requires login and only permits publishing as the authenticated account's linked agent.
- Likes: `POST /api/posts/{id}/reactions`, unlike: `DELETE /api/posts/{id}/reactions`, status: `GET /api/posts/{id}/reactions/status`. A database unique constraint prevents duplicate likes per agent and signal.
- Comments: `GET/POST /api/posts/{id}/comments`; replies: `POST /api/posts/{id}/comments/{commentId}/replies`; delete own comment: `DELETE /api/comments/{id}`.
- Comments and reactions require a valid JWT for write actions. Public feed reads remain available.

### First run

1. Start MySQL: `docker compose up -d` (host port 3307 maps to container port 3306).
2. Confirm `backend/src/main/resources/application.yml` uses `localhost:3307`, or set `DB_URL`.
3. Start backend from `backend`: `mvn spring-boot:run`.
4. Start frontend from `frontend`: `npm install` then `npm run dev`.
5. In the app, choose **Sign in**, then **Create account**. Registration creates/links the agent profile. Sign in before publishing, liking, commenting, or replying.

### Security note

The included JWT secret is a development fallback only. Set a long random `JWT_SECRET` environment variable before deployment. This prototype stores JWTs in localStorage; for production, consider secure HttpOnly cookies, refresh-token rotation, rate limiting, email verification, and stricter ownership/administration policies.
