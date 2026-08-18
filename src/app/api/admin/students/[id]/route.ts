import { NextResponse } from "next/server";
import { getCurrentUser, requireRole } from "@/lib/auth";
import { deleteStudent } from "@/lib/services";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentUser();
    requireRole(user, "admin");
    const { id } = await params;
    await deleteStudent(parseInt(id, 10));
    return NextResponse.json({ success: true });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed";
    const status = message === "Unauthorized" ? 401 : message === "Forbidden" ? 403 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
