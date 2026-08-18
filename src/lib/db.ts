import {
  createClient,
  type Client,
  type ResultSet,
  type InValue,
} from "@libsql/client";
import path from "path";
import fs from "fs";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK(role IN ('admin', 'student')),
  full_name TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  subject TEXT NOT NULL,
  question_text TEXT NOT NULL,
  option_a TEXT NOT NULL,
  option_b TEXT NOT NULL,
  option_c TEXT NOT NULL,
  option_d TEXT NOT NULL,
  correct_option TEXT NOT NULL CHECK(correct_option IN ('A', 'B', 'C', 'D')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exams (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  duration_minutes INTEGER NOT NULL,
  question_count INTEGER NOT NULL,
  subject TEXT,
  is_active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS exam_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL,
  exam_id INTEGER NOT NULL,
  started_at TEXT NOT NULL DEFAULT (datetime('now')),
  submitted_at TEXT,
  score INTEGER,
  total_questions INTEGER NOT NULL,
  time_taken_seconds INTEGER,
  status TEXT NOT NULL DEFAULT 'in_progress' CHECK(status IN ('in_progress', 'submitted', 'expired')),
  FOREIGN KEY (user_id) REFERENCES users(id),
  FOREIGN KEY (exam_id) REFERENCES exams(id)
);

CREATE TABLE IF NOT EXISTS exam_session_questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  order_index INTEGER NOT NULL,
  FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  UNIQUE(session_id, question_id)
);

CREATE TABLE IF NOT EXISTS exam_answers (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id INTEGER NOT NULL,
  question_id INTEGER NOT NULL,
  selected_option TEXT CHECK(selected_option IN ('A', 'B', 'C', 'D')),
  is_correct INTEGER NOT NULL DEFAULT 0,
  FOREIGN KEY (session_id) REFERENCES exam_sessions(id) ON DELETE CASCADE,
  FOREIGN KEY (question_id) REFERENCES questions(id),
  UNIQUE(session_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_questions_subject ON questions(subject);
CREATE INDEX IF NOT EXISTS idx_exam_sessions_user ON exam_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_exam_sessions_exam ON exam_sessions(exam_id);
`;

let client: Client | null = null;
let schemaReady: Promise<void> | null = null;
let seeded = false;

function getClientConfig() {
  const tursoUrl = process.env.TURSO_DATABASE_URL;
  const tursoToken = process.env.TURSO_AUTH_TOKEN;

  if (tursoUrl) {
    return { url: tursoUrl, authToken: tursoToken };
  }

  const dataDir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
  return { url: `file:${path.join(dataDir, "cbt.db")}` };
}

export function getClient(): Client {
  if (!client) {
    client = createClient(getClientConfig());
  }
  return client;
}

async function ensureSchema() {
  if (!schemaReady) {
    schemaReady = getClient().executeMultiple(SCHEMA);
  }
  await schemaReady;
}

function rowToObject<T>(row: Record<string, unknown>): T {
  const obj: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(row)) {
    obj[key] = typeof value === "bigint" ? Number(value) : value;
  }
  return obj as T;
}

export async function execute(sql: string, args: InValue[] = []) {
  await ensureSchema();
  return getClient().execute({ sql, args });
}

export async function queryOne<T>(
  sql: string,
  args: InValue[] = []
): Promise<T | undefined> {
  const result = await execute(sql, args);
  if (result.rows.length === 0) return undefined;
  return rowToObject<T>(result.rows[0] as Record<string, unknown>);
}

export async function queryAll<T>(
  sql: string,
  args: InValue[] = []
): Promise<T[]> {
  const result = await execute(sql, args);
  return result.rows.map((row) =>
    rowToObject<T>(row as Record<string, unknown>)
  );
}

export async function withTransaction<T>(
  fn: () => Promise<T>
): Promise<T> {
  await ensureSchema();
  const c = getClient();
  await c.execute("BEGIN IMMEDIATE");
  try {
    const result = await fn();
    await c.execute("COMMIT");
    return result;
  } catch (error) {
    await c.execute("ROLLBACK");
    throw error;
  }
}

export function lastInsertId(result: ResultSet): number {
  return Number(result.lastInsertRowid ?? 0);
}

export async function ensureSeeded() {
  if (seeded) return;
  const { seedIfEmpty } = await import("./seed");
  await seedIfEmpty();
  seeded = true;
}

export function shuffleArray<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function isRemoteDatabase(): boolean {
  return Boolean(process.env.TURSO_DATABASE_URL);
}
