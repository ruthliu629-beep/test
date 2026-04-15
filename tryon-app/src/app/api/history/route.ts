import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/prisma";

/** GET /api/history — list user's try-on results */
export async function GET() {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { clerkId },
    include: {
      tryOnResults: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });

  return NextResponse.json({ results: user?.tryOnResults ?? [] });
}

/** POST /api/history — save a try-on result */
export async function POST(request: NextRequest) {
  const { userId: clerkId } = await auth();
  if (!clerkId) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json();
  const { personImageUrl, garmentImageUrl, garmentType, resultImageUrl } = body;

  if (!personImageUrl || !garmentImageUrl || !garmentType || !resultImageUrl) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  // Ensure user exists in DB (lazy create if webhook hasn't fired yet)
  let user = await prisma.user.findUnique({ where: { clerkId } });
  if (!user) {
    user = await prisma.user.create({
      data: { clerkId, email: `${clerkId}@placeholder.local` },
    });
  }

  // TODO: In production, download the DashScope result image and re-upload
  // to our own storage since DashScope URLs expire in 24h.
  // For now, save the original URL directly.

  const result = await prisma.tryOnResult.create({
    data: {
      userId: user.id,
      personImageUrl,
      garmentImageUrl,
      garmentType: garmentType.toUpperCase(),
      resultImageUrl,
    },
  });

  return NextResponse.json({ result }, { status: 201 });
}
