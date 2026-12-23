import { readFileSync } from "node:fs";
import db from "./config.js";

if (!process.env.RENDER || !process.env.DB_HOST) {
  await db.promise().end();
  process.exit(0);
}

// Hosted MySQL already provides a database. Use only its selected schema.
const sql = readFileSync(new URL("./schema.sql", import.meta.url), "utf8")
  .replace(/^--.*$/gm, "")
  .replace(/^(CREATE DATABASE|USE ).*$/gm, "");

const connection = await db.promise().getConnection();
try {
  for (const statement of sql.split(";")) {
    if (statement.trim()) await connection.query(statement);
  }
} catch (err) {
  await connection.rollback();
  throw err;
} finally {
  connection.release();
  await db.promise().end();
}
