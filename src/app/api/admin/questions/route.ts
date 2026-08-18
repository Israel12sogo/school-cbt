import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import {
  createQuestion,
  getSubjects,
  listQuestions,
} from "@/lib/services";

export async function GET() {
  try {
    const user = await getCurrentUser();
    requireRole(user, "admin");
    const questions = await listQuestions();
    const subjects = await getSubjects();
    return NextResponse.json({ questions, subjects });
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

    const { subject, question_text, option_a, option_b, option_c, option_d, correct_option } = body;
    if (!subject || !question_text || !option_a || !option_b || !option_c || !option_d || !correct_option) {
      return NextResponse.json({ error: "All fields are required" }, { status: 400 });
    }

    const id = await createQuestion({
      subject,
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
    });

    return NextResponse.json({ id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
