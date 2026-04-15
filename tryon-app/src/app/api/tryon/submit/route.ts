import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { submitTryOnTask } from "@/lib/dashscope";
import { useQuota } from "@/lib/quota";
import type { GarmentType } from "@/types";

const VALID_GARMENT_TYPES: GarmentType[] = ["top", "bottom", "dress"];

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { personImageUrl, garmentImageUrl, garmentType } = body;

    // Validate required fields
    if (!personImageUrl || typeof personImageUrl !== "string") {
      return NextResponse.json(
        { error: "personImageUrl is required" },
        { status: 400 },
      );
    }

    if (!garmentImageUrl || typeof garmentImageUrl !== "string") {
      return NextResponse.json(
        { error: "garmentImageUrl is required" },
        { status: 400 },
      );
    }

    if (!VALID_GARMENT_TYPES.includes(garmentType)) {
      return NextResponse.json(
        { error: `garmentType must be one of: ${VALID_GARMENT_TYPES.join(", ")}` },
        { status: 400 },
      );
    }

    // Check usage quota for logged-in users
    const { userId: clerkId } = await auth();
    if (clerkId) {
      const quota = await useQuota(clerkId);
      if (!quota.allowed) {
        return NextResponse.json(
          { error: quota.reason, code: "QUOTA_EXCEEDED" },
          { status: 429 },
        );
      }
    }
    // Guest users: no server-side quota check in V1 (client-side localStorage)

    const result = await submitTryOnTask(
      personImageUrl,
      garmentImageUrl,
      garmentType,
    );

    return NextResponse.json({
      taskId: result.taskId,
      status: result.status,
    });
  } catch (err) {
    console.error("Try-on submit error:", err);
    const message = err instanceof Error ? err.message : "Submit failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
