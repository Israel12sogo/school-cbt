import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { submitSession } from "@/lib/services";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const user = await getCurrentUser();
    requireRole(user, "student");
    const { sessionId } = await params;
    const id = parseInt(sessionId, 10);
    const body = await request.json().catch(() => ({}));

    const result = await submitSession(id, user.id, body.forceExpired === true);
    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status =
      message === "Unauthorized"
        ? 401
        : message === "Forbidden"
          ? 403
          : message === "Time expired"
            ? 410
            : 400;
    return NextResponse.json({ error: message }, { status });
  }
}
