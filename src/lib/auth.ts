import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import bcrypt from "bcryptjs";
import { queryOne } from "./db";
import type { SafeUser, User, UserRole } from "./types";

const JWT_SECRET = new TextEncoder().encode(
  process.env.JWT_SECRET || "school-cbt-dev-secret-change-in-production"
);

const COOKIE_NAME = "cbt_session";
const COOKIE_MAX_AGE = 60 * 60 * 8; // 8 hours

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export async function createToken(user: SafeUser): Promise<string> {
  return new SignJWT({
    id: user.id,
    username: user.username,
    role: user.role,
    full_name: user.full_name,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("8h")
    .sign(JWT_SECRET);
}

export async function verifyToken(token: string): Promise<SafeUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return {
      id: payload.id as number,
      username: payload.username as string,
      role: payload.role as UserRole,
      full_name: payload.full_name as string,
    };
  } catch {
    return null;
  }
}

export async function setAuthCookie(token: string) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: COOKIE_MAX_AGE,
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    username: user.username,
    role: user.role,
    full_name: user.full_name,
  };
}

export async function getUserByUsername(
  username: string
): Promise<User | undefined> {
  return queryOne<User>("SELECT * FROM users WHERE username = ?", [username]);
}

export async function getUserById(id: number): Promise<User | undefined> {
  return queryOne<User>("SELECT * FROM users WHERE id = ?", [id]);
}

export function requireRole(user: SafeUser | null, role: UserRole): SafeUser {
  if (!user) {
    throw new Error("Unauthorized");
  }
  if (user.role !== role) {
    throw new Error("Forbidden");
  }
  return user;
}
