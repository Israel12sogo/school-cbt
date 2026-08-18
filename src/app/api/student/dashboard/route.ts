import { NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { getStudentResults, listActiveExamsForStudent } from "@/lib/services";

export async function GET() {
  try {
    const user = await getCurrentUser();
    requireRole(user, "student");
    const exams = await listActiveExamsForStudent(user.id);
    const results = await getStudentResults(user.id);
    return NextResponse.json({ exams, results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
