const path = require("path");
const { Pool } = require("pg");
const mysql = require("mysql2");
const dotenv = require("dotenv");

dotenv.config();
dotenv.config({ path: path.join(__dirname, ".env") });
dotenv.config({ path: path.join(__dirname, "..", ".env") });

let pgPool = null;
let mysqlPool = null;
let activeClient = null;
let lastDbError = null;

const DEFAULT_NEON_URL =
  "postgresql://neondb_owner:npg_poD63dSxzTNh@ep-restless-tree-bikj53cz-pooler.c-5.ap-southeast-1.aws.neon.tech/neondb?sslmode=require";

function getPostgresConnectionString() {
  const envUrl = (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.NETLIFY_DATABASE_URL ||
    process.env.NETLIFY_DATABASE_URL_UNPOOLED ||
    ""
  ).trim();
  if (envUrl) return envUrl;
  if (!process.env.DB_HOST && !process.env.PGHOST && !process.env.DB_NAME) {
    return DEFAULT_NEON_URL;
  }
  return "";
}

function shouldUsePostgres() {
  if (getPostgresConnectionString()) return true;
  if ((process.env.DB_CLIENT || "").toLowerCase() === "postgres") return true;
  if (String(process.env.DB_PORT || "") === "5432") return true;
  return false;
}

function sanitizePgConnectionString(rawConnStr) {
  try {
    const parsed = new URL(rawConnStr);
    // pg (node-postgres) can fail or warn on channel_binding=require / sslmode=require overrides;
    // TLS is configured explicitly via the Pool `ssl` option below.
    parsed.searchParams.delete("channel_binding");
    parsed.searchParams.delete("sslmode");
    return parsed.toString();
  } catch {
    return rawConnStr
      .replace(/([?&])channel_binding=[^&]*/gi, "$1")
      .replace(/([?&])sslmode=[^&]*/gi, "$1")
      .replace(/[?&]$/, "");
  }
}

function initPools() {
  if (shouldUsePostgres()) {
    const rawConnStr = getPostgresConnectionString();
    const useSsl =
      process.env.DB_SSL === "true" ||
      (rawConnStr &&
        /sslmode=(require|verify-ca|verify-full)|neon\.tech|supabase|vercel-storage|render\.com/i.test(
          rawConnStr
        ));
    const ssl = useSsl ? { rejectUnauthorized: false } : false;

    pgPool = rawConnStr
      ? new Pool({
          connectionString: sanitizePgConnectionString(rawConnStr),
          ssl,
          max: 5,
          idleTimeoutMillis: 10000,
          connectionTimeoutMillis: 15000,
        })
      : new Pool({
          host: process.env.PGHOST || process.env.DB_HOST || "localhost",
          port: Number(process.env.PGPORT || process.env.DB_PORT || 5432),
          user: process.env.PGUSER || process.env.DB_USER || "postgres",
          password: process.env.PGPASSWORD || process.env.DB_PASSWORD || "",
          database: process.env.PGDATABASE || process.env.DB_NAME || "PulseTask",
          ssl,
          max: 5,
          idleTimeoutMillis: 10000,
          connectionTimeoutMillis: 15000,
        });

    pgPool.on("error", (err) => {
      lastDbError = err.message;
      console.error("PostgreSQL pool error:", err.message);
    });
    activeClient = "postgres";
    return;
  }

  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const database = process.env.DB_NAME;
  if (host && user && database) {
    const cfg = {
      host,
      user,
      password: process.env.DB_PASSWORD || "",
      database,
      port: Number(process.env.DB_PORT || 3306),
      waitForConnections: true,
      connectionLimit: 5,
      queueLimit: 0,
      connectTimeout: 8000,
    };
    if (process.env.DB_SSL === "true") {
      cfg.ssl = { rejectUnauthorized: false };
    }
    mysqlPool = mysql.createPool(cfg).promise();
    activeClient = "mysql";
  }
}

initPools();

function toPgPlaceholders(sql) {
  let idx = 0;
  return sql.replace(/\?/g, () => `$${++idx}`);
}

async function getDb() {
  if (!activeClient) {
    initPools();
  }

  if (activeClient === "postgres" && pgPool) {
    try {
      await pgPool.query("SELECT 1");
      lastDbError = null;
      return {
        dialect: "postgres",
        async query(sql, params = []) {
          const res = await pgPool.query(toPgPlaceholders(sql), params);
          return res.rows;
        },
        async insert(sql, params = []) {
          const withReturning = /returning\s+id/i.test(sql)
            ? sql
            : `${sql.trim().replace(/;$/, "")} RETURNING id`;
          const res = await pgPool.query(toPgPlaceholders(withReturning), params);
          return { insertId: res.rows[0]?.id || null, rowCount: res.rowCount };
        },
        async execute(sql, params = []) {
          const res = await pgPool.query(toPgPlaceholders(sql), params);
          return { rowCount: res.rowCount };
        },
      };
    } catch (err) {
      lastDbError = err.message;
      console.error("PostgreSQL connection failed:", err.message);
      return null;
    }
  }

  if (activeClient === "mysql" && mysqlPool) {
    try {
      await mysqlPool.query("SELECT 1");
      lastDbError = null;
      return {
        dialect: "mysql",
        async query(sql, params = []) {
          const [rows] = await mysqlPool.query(sql, params);
          return rows;
        },
        async insert(sql, params = []) {
          const [res] = await mysqlPool.query(sql, params);
          return { insertId: res.insertId, rowCount: res.affectedRows };
        },
        async execute(sql, params = []) {
          const [res] = await mysqlPool.query(sql, params);
          return { rowCount: res.affectedRows };
        },
      };
    } catch (err) {
      lastDbError = err.message;
      console.error("MySQL connection failed:", err.message);
      return null;
    }
  }

  return null;
}

function getLastDbError() {
  return lastDbError;
}

module.exports = { getDb, getLastDbError };
