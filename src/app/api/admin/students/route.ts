import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, hashPassword, requireRole } from "@/lib/auth";
import { createStudent, listStudents } from "@/lib/services";

export async function GET() {
  try {
    const user = await getCurrentUser();
    requireRole(user, "admin");
    const students = await listStudents();
    return NextResponse.json({ students });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    requireRole(user, "admin");
    const body = await request.json();
    const { username, password, full_name } = body;

    if (!username || !password || !full_name) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const passwordHash = await hashPassword(password);
    const id = await createStudent(username.trim(), passwordHash, full_name.trim());
    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status =
      message.includes("UNIQUE") || message.includes("unique")
        ? 409
        : message === "Unauthorized"
          ? 401
          : message === "Forbidden"
            ? 403
            : 500;
    return NextResponse.json(
      { error: status === 409 ? "Username already exists" : message },
      { status }
    );
  }
}
