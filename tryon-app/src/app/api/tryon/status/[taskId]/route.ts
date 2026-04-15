import { NextRequest, NextResponse } from "next/server";
import { queryTaskStatus } from "@/lib/dashscope";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ taskId: string }> },
) {
  try {
    const { taskId } = await params;

    if (!taskId) {
      return NextResponse.json(
        { error: "taskId is required" },
        { status: 400 },
      );
    }

    const result = await queryTaskStatus(taskId);

    return NextResponse.json({
      taskId: result.taskId,
      status: result.status,
      imageUrl: result.imageUrl,
      message: result.message,
    });
  } catch (err) {
    console.error("Task status error:", err);
    return NextResponse.json(
      { error: "Failed to query task status" },
      { status: 500 },
    );
  }
}
