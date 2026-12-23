import express from "express";
import cors from "cors";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import db from "./config.js";

const app = express();
app.use(cors({ origin: process.env.FRONTEND_URL || "http://localhost:3000" }));
app.use(express.json({ limit: "16kb" }));

app.get("/health", (req, res) => {
  db.query("SELECT 1 FROM teams LIMIT 1", (err) => {
    if (err) return databaseError(res, err);
    res.json({ ok: true });
  });
});

function error(res, status, message) {
  return res.status(status).json({ error: message });
}

function databaseError(res, err) {
  if (err.code === "ER_DUP_ENTRY") return error(res, 400, "That email or team code is already in use.");
  if (err.code === "ER_ROW_IS_REFERENCED_2") return error(res, 400, "Remove the team's matches first.");
  if (err.code === "ER_NO_REFERENCED_ROW_2") return error(res, 400, "Choose two existing teams.");
  return error(res, 500, "The database is unavailable. Please try again.");
}

function text(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validId(value) {
  return ["string", "number"].includes(typeof value)
    && /^[1-9][0-9]*$/.test(value) && Number(value) <= 2147483647;
}

// Sessions expire after eight hours and are cleared by a server restart.
const sessions = new Map();
function token(req) {
  const header = req.get("Authorization") || "";
  return header.startsWith("Bearer ") ? header.slice(7) : "";
}

function signedIn(req, res, next) {
  const session = sessions.get(token(req));
  if (!session || session.expires <= Date.now()) {
    sessions.delete(token(req));
    return error(res, 401, "Please sign in again.");
  }
  const q = "SELECT id, name, email, role FROM users WHERE id = ?";
  db.query(q, [session.id], (err, data) => {
    if (err) return databaseError(res, err);
    if (!data.length) return error(res, 401, "Account no longer exists.");
    req.user = data[0];
    next();
  });
}

function admin(req, res, next) {
  if (req.user.role !== "admin") return error(res, 403, "Only administrators can change the roster.");
  next();
}

app.post("/api/signup", (req, res) => {
  const body = req.body || {};
  const name = text(body.name);
  const email = text(body.email).toLowerCase();
  const password = body.password;
  if (!name || name.length > 80) return error(res, 400, "Enter a name of up to 80 characters.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 190)
    return error(res, 400, "Enter a valid email address.");
  if (!text(password) || password.length < 8 || password.length > 128)
    return error(res, 400, "Use a password of 8 to 128 characters.");
  const salt = randomBytes(16).toString("hex");
  scrypt(password, salt, 64, (err, key) => {
    if (err) return error(res, 500, "Could not create the account.");
    // The unique email index also protects against simultaneous signups.
    const q = "INSERT INTO users (name,email,password_hash,role) VALUES (?,?,?,'user')";
    db.query(q, [name, email, salt + ":" + key.toString("hex")], (err, data) => {
      if (err?.code === "ER_DUP_ENTRY") return error(res, 400, "This email is already registered.");
      if (err) return databaseError(res, err);
      res.status(201).json({ id: data.insertId, name, email, role: "user" });
    });
  });
});

app.post("/api/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!text(email) || !text(password) || password.length > 128)
    return error(res, 400, "Enter your email and password.");
  const q = "SELECT id,name,email,password_hash,role FROM users WHERE email = ?";
  db.query(q, [text(email).toLowerCase()], (err, data) => {
    if (err) return databaseError(res, err);
    const invalid = () => error(res, 401, "Incorrect email or password.");
    if (!data.length) return invalid();
    const { password_hash, ...user } = data[0];
    const [salt, hash] = password_hash.split(":");
    if (!salt || !/^[0-9a-f]{128}$/.test(hash)) return invalid();
    scrypt(password, salt, 64, (err, key) => {
      if (err) return error(res, 500, "Could not sign in.");
      if (!timingSafeEqual(key, Buffer.from(hash, "hex"))) return invalid();
      const token = randomBytes(32).toString("hex");
      for (const [id, session] of sessions) {
        if (session.expires <= Date.now()) sessions.delete(id);
      }
      sessions.set(token, { id: user.id, expires: Date.now() + 8 * 3600000 });
      res.json({ user, token });
    });
  });
});

app.get("/api/me", signedIn, (req, res) => res.json(req.user));
app.post("/api/logout", (req, res) => {
  sessions.delete(token(req));
  res.json({ message: "Signed out" });
});

app.get("/api/teams", (req, res) => {
  const q = "SELECT id,code,name,city FROM teams ORDER BY id";
  db.query(q, [], (err, data) => {
    if (err) return databaseError(res, err);
    res.json(data);
  });
});

app.get("/api/matches", (req, res) => {
  const q = `SELECT m.*, homeTeam.name AS homeTeamName, awayTeam.name AS awayTeamName
    FROM matches m
    INNER JOIN teams homeTeam ON m.homeTeamId = homeTeam.id
    INNER JOIN teams awayTeam ON m.awayTeamId = awayTeam.id
    ORDER BY m.match_date, m.match_time, m.id`;
  db.query(q, [], (err, data) => {
    if (err) return databaseError(res, err);
    res.json(data);
  });
});

function write(req, res, q, values) {
  const id = req.params.id;
  if (id !== undefined && !validId(id)) return error(res, 400, "Invalid record ID.");
  db.query(q, values, (err, data) => {
    if (err) return databaseError(res, err);
    if (!data.affectedRows) return error(res, 404, "Record not found.");
    if (id) return res.json({ id: Number(id) });
    res.status(201).json({ id: data.insertId });
  });
}

function saveTeam(req, res) {
  const body = req.body || {};
  const code = text(body.code).toUpperCase();
  const name = text(body.name);
  const city = text(body.city);
  if (!/^[A-Z0-9]{2,8}$/.test(code)) return error(res, 400, "Use 2–8 letters or digits for the code.");
  if (!name || !city || name.length > 80 || city.length > 80)
    return error(res, 400, "Team name and city are required, up to 80 characters each.");
  if (req.params.id) {
    const q = "UPDATE teams SET code=?, name=?, city=? WHERE id=?";
    return write(req, res, q, [code, name, city, req.params.id]);
  }
  write(req, res, "INSERT INTO teams (code,name,city) VALUES (?,?,?)", [code, name, city]);
}

function validDate(date) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(date)) return false;
  const value = new Date(date + "T00:00:00Z");
  return !Number.isNaN(value.getTime()) && value.toISOString().slice(0, 10) === date;
}

function score(value) {
  return ["string", "number"].includes(typeof value) && /^\d+$/.test(value)
    && Number(value) <= 2147483647;
}

function saveMatch(req, res) {
  const { homeTeamId, awayTeamId, competition, venue, status, match_date, match_time,
    home_score = 0, away_score = 0 } = req.body || {};
  if (!validId(homeTeamId) || !validId(awayTeamId) || Number(homeTeamId) === Number(awayTeamId))
    return error(res, 400, "Select two different teams.");
  if (!text(competition) || !text(venue) || competition.length > 80 || venue.length > 100)
    return error(res, 400, "Enter a competition and venue within the length limits.");
  if (typeof match_date !== "string" || !validDate(match_date))
    return error(res, 400, "Choose a valid calendar date.");
  if (typeof match_time !== "string" || !/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/.test(match_time))
    return error(res, 400, "Choose a valid kick-off time.");
  if (!["Scheduled", "Live", "Finished"].includes(status)) return error(res, 400, "Invalid status.");
  if (!score(home_score) || !score(away_score)) return error(res, 400, "Scores must be whole numbers of zero or more.");
  const values = [homeTeamId, awayTeamId, competition.trim(), match_date, match_time,
    venue.trim(), status, Number(home_score), Number(away_score)];
  // Both foreign keys are checked by MySQL on every insert and update.
  if (req.params.id) {
    const q = `UPDATE matches SET homeTeamId=?, awayTeamId=?, competition=?, match_date=?,
      match_time=?, venue=?, status=?, home_score=?, away_score=? WHERE id=?`;
    return write(req, res, q, [...values, req.params.id]);
  }
  const q = `INSERT INTO matches (homeTeamId,awayTeamId,competition,match_date,match_time,
    venue,status,home_score,away_score) VALUES (?,?,?,?,?,?,?,?,?)`;
  write(req, res, q, values);
}

app.post("/api/teams", signedIn, admin, saveTeam);
app.put("/api/teams/:id", signedIn, admin, saveTeam);
app.delete("/api/teams/:id", signedIn, admin, (req, res) => {
  write(req, res, "DELETE FROM teams WHERE id=?", [req.params.id]);
});
app.post("/api/matches", signedIn, admin, saveMatch);
app.put("/api/matches/:id", signedIn, admin, saveMatch);
app.delete("/api/matches/:id", signedIn, admin, (req, res) => {
  write(req, res, "DELETE FROM matches WHERE id=?", [req.params.id]);
});

app.use((req, res) => error(res, 404, "Route not found."));
app.use((err, req, res, next) => {
  if (err.status >= 400 && err.status < 500) return error(res, 400, "Invalid JSON request.");
  error(res, 500, "Unable to complete this request.");
});

app.listen(process.env.PORT || 5000, () => console.log("WeScore API ready"));
