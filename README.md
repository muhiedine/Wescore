# WeScore | CSCI426 Phase 2

WeScore is a football application for browsing fictional teams and fixtures, saving favourites and managing results. Its React frontend uses the existing WeScore design. The Express API uses mysql2 and JSON.

## Local setup

1. Start MySQL in XAMPP. Import backend/schema.sql in phpMyAdmin. It creates wescore_football and populates an empty league with eight clubs and twelve fixtures. Importing again preserves existing records. The older wescore_phase2 database is separate.
2. From full-website, open a terminal and run the backend.

```
cd backend
npm install
npm start
```

3. In a second terminal, start the frontend.

```
cd frontend
npm install
npm start
```

4. Open http://localhost:3000. The public API uses http://localhost:5000/api/teams and http://localhost:5000/api/matches. Start this version separately from any homework occupying these ports.

The backend reads DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, FRONTEND_URL and PORT from the process environment. Local defaults are in backend/config.js and server.js. Set REACT_APP_API_URL to the server origin without /api before building for another host. Set FRONTEND_URL to the matching frontend origin. Use npm run build in frontend to compile.

## Accounts and roles

On a fresh installation, use Sign in → Create an account. Public signup creates an ordinary user. To make your own registered account an administrator, run the following in phpMyAdmin, replacing the example email with the registered address you control.

```sql
UPDATE wescore_football.users SET role = 'admin'
WHERE email = 'your-address@example.com';
```

Sign in again. No password is seeded. The server stores a salted scrypt hash. A random session token is kept in localStorage and sent as a Bearer token. Sign-out revokes it. In-memory sessions expire after eight hours or a backend restart. Every write checks the current database role.

## Demonstration

- Open Rosters without signing in. Teams and Matches are read-only for guests and supporters.
- Sign in as an administrator. Add a club with a unique code, edit its city and create a match with a different club. Change the status to Finished and enter a score such as 0–0.
- Check the public fixture list and choose View recorded fixtures in Standings. Only finished Premier Division results count. The ten-game Phase 1 snapshot is preserved separately and never recalculated.
- Try removing the linked club. Delete its fixture first and then remove the club.
- Favourites persist in this browser. Contact remains a local preview. Live is a manually selected status for sample data. There is no external score feed.

## Documentation

![Homepage](docs/phase2/home.png)
![Login](docs/phase2/login.png)
![Signup](docs/phase2/signup.png)
![Team roster](docs/phase2/teams.png)
![Match roster](docs/phase2/matches.png)
![Recorded standings](docs/phase2/standings.png)
![Mobile roster](docs/phase2/mobile.png)

The project uses the CSCI426 roster, database and Axios examples. Phase 2 extends them with editing, validation, password hashing and role checks. [Open WeScore Phase 2](https://muhiedine.github.io/Wescore/) on GitHub Pages. The [Render API](https://wescore-api-72030135.onrender.com/health) connects to MySQL on Filess.io. The free server may take a minute to wake up after inactivity.

## Hosting

Deploy render.yaml as a Render Blueprint with an empty dedicated hosted MySQL database. Enter DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD privately in Render. Set DB_SSL=true and FRONTEND_URL=https://muhiedine.github.io for this deployment. For a private certificate authority, add DB_CA with the provider PEM certificate. Startup creates the tables and seeds an empty league. Check /health, /api/teams and /api/matches before enabling the frontend.

Build frontend with PUBLIC_URL=/Wescore and REACT_APP_API_URL set to the verified HTTPS service origin without a trailing slash. Copy build/index.html into each route directory as index.html for direct navigation, then publish the build contents to gh-pages.

Individual project — Mohamad Muhiedine, 72030135. AI assistance was used for code, testing and documentation. Review the implementation and contribution statement before submission.
