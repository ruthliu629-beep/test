import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { getUsageInfo } from "@/lib/quota";

/** GET /api/user/usage — current usage info for the signed-in user */
export async function GET() {
  const { userId: clerkId } = await auth();

  if (!clerkId) {
    // Guest — return default free info
    return NextResponse.json({
      plan: "FREE",
      usageCount: 0,
      limit: 5,
      remaining: 5,
      isGuest: true,
    });
  }

  const info = await getUsageInfo(clerkId);
  return NextResponse.json({ ...info, isGuest: false });
}
