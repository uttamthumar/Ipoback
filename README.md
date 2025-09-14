# IPO Backend (Node.js + Express + MySQL)

This backend provides:
- Public APIs: GET /api/ipos, GET /api/ipo/:id
- Admin auth: POST /api/admin/login
- Admin-protected CRUD: POST/PUT/DELETE /api/ipos

## Setup

1. Install dependencies
```bash
npm install
```

2. Create MySQL database and run schema:
```sql
-- run the SQL in sql/schema.sql
```

3. Copy .env.example to .env and set values
```bash
cp .env.example .env
```

4. Create an admin user (run seed script)
- Edit ADMIN credentials inside `seed_admin.js` if needed.
```bash
npm run seed-admin
```

5. Start server (dev)
```bash
npm run dev
```

Server will run on http://localhost:5000 (or PORT from .env)

## Notes
- seed_admin.js will insert admin user with hashed password.
- JWT tokens are signed with JWT_SECRET from .env and expected as `Authorization: Bearer <token>` header for protected routes.
