import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import {
  getExam,
  getSessionForUser,
  getSessionQuestions,
  getSessionRemainingSeconds,
  saveAnswer,
} from "@/lib/services";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const user = await getCurrentUser();
    requireRole(user, "student");
    const { sessionId } = await params;
    const id = parseInt(sessionId, 10);

    const session = await getSessionForUser(id, user.id);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    const exam = await getExam(session.exam_id);
    if (!exam) {
      return NextResponse.json({ error: "Exam not found" }, { status: 404 });
    }

    const questions = await getSessionQuestions(id);
    const remainingSeconds = getSessionRemainingSeconds(session, exam);

    return NextResponse.json({
      session: {
        id: session.id,
        status: session.status,
        started_at: session.started_at,
        total_questions: session.total_questions,
      },
      exam: {
        id: exam.id,
        title: exam.title,
        duration_minutes: exam.duration_minutes,
      },
      questions,
      remainingSeconds,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const user = await getCurrentUser();
    requireRole(user, "student");
    const { sessionId } = await params;
    const id = parseInt(sessionId, 10);
    const body = await request.json();

    const session = await getSessionForUser(id, user.id);
    if (!session) {
      return NextResponse.json({ error: "Session not found" }, { status: 404 });
    }

    await saveAnswer(id, parseInt(body.questionId, 10), body.selectedOption);
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
