import mysql from "mysql2";

const db = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT || 3306),
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "wescore_football",
  ssl: process.env.DB_SSL === "true" ? {
    rejectUnauthorized: true,
    verifyIdentity: true,
    ca: process.env.DB_CA?.replace(/\\n/g, "\n")
  } : undefined,
  connectionLimit: 4,
  dateStrings: true
});

export default db;
