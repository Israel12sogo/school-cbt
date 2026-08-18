import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { createExam, getSubjects, listExams } from "@/lib/services";

export async function GET() {
  try {
    const user = await getCurrentUser();
    requireRole(user, "admin");
    const exams = await listExams();
    const subjects = await getSubjects();
    return NextResponse.json({ exams, subjects });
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

    const { title, description, duration_minutes, question_count, subject, is_active } = body;
    if (!title || !duration_minutes || !question_count) {
      return NextResponse.json({ error: "Required fields missing" }, { status: 400 });
    }

    const id = await createExam({
      title,
      description: description || "",
      duration_minutes: parseInt(duration_minutes, 10),
      question_count: parseInt(question_count, 10),
      subject: subject || null,
      is_active: is_active ? 1 : 0,
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
