import "server-only";
import mysql, { type Pool, type PoolConnection, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";
import { dbConfig } from "./db-config";

const globalForDb = globalThis as unknown as { __pool?: Pool };

// Sur Netlify, chaque instance de fonction a son propre pool : on le garde petit pour ne pas
// épuiser les connexions autorisées par l'hébergeur MySQL.
const PROD = process.env.NODE_ENV === "production";

function createPool(): Pool {
  return mysql.createPool({
    ...dbConfig(),
    connectionLimit: PROD ? 3 : 10,
    maxIdle: PROD ? 1 : 10,
    idleTimeout: 20_000,
    connectTimeout: 8_000,
    enableKeepAlive: true,
    decimalNumbers: true,
    dateStrings: false,
    timezone: "Z",
  });
}

function pool(): Pool {
  if (!globalForDb.__pool) globalForDb.__pool = createPool();
  return globalForDb.__pool;
}

/** Connexion coupée par le serveur pendant la mise en veille de la fonction. */
function isStale(e: unknown) {
  const code = (e as { code?: string })?.code ?? "";
  return ["PROTOCOL_CONNECTION_LOST", "ECONNRESET", "EPIPE"].includes(code) || /closed state/i.test((e as Error)?.message ?? "");
}

/** Connexion vérifiée, à libérer avec release(). À utiliser pour toute écriture, qu'on ne peut pas rejouer sans risque. */
export async function getConnection(): Promise<PoolConnection> {
  for (let attempt = 0; ; attempt++) {
    const conn = await pool().getConnection();
    try {
      await conn.ping();
      return conn;
    } catch (e) {
      conn.destroy();
      if (attempt >= 3) throw e;
    }
  }
}

/** Lecture (SELECT) : rejouée si la connexion dormante était coupée. */
export async function query<T>(sql: string, params: unknown[] = []): Promise<T[]> {
  for (let attempt = 0; ; attempt++) {
    try {
      const [rows] = await pool().query<RowDataPacket[]>(sql, params);
      return rows as unknown as T[];
    } catch (e) {
      if (attempt >= 3 || !isStale(e)) throw e;
    }
  }
}

export async function queryOne<T>(sql: string, params: unknown[] = []): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows[0] ?? null;
}

export async function execute(sql: string, params: unknown[] = []): Promise<ResultSetHeader> {
  const conn = await getConnection();
  try {
    const [res] = await conn.execute<ResultSetHeader>(sql, params as never[]);
    return res;
  } finally {
    conn.release();
  }
}
