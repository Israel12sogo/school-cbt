import { NextRequest, NextResponse } from "next/server";
import {
  createToken,
  getUserByUsername,
  setAuthCookie,
  toSafeUser,
  verifyPassword,
} from "@/lib/auth";
import { ensureSeeded } from "@/lib/db";

export async function POST(request: NextRequest) {
  try {
    await ensureSeeded();
    const { username, password } = await request.json();

    if (!username || !password) {
      return NextResponse.json(
        { error: "Username and password are required" },
        { status: 400 }
      );
    }

    const user = await getUserByUsername(username.trim());
    if (!user) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      return NextResponse.json(
        { error: "Invalid credentials" },
        { status: 401 }
      );
    }

    const safeUser = toSafeUser(user);
    const token = await createToken(safeUser);
    await setAuthCookie(token);

    return NextResponse.json({ user: safeUser });
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
