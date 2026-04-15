import { NextRequest, NextResponse } from "next/server";
import { uploadImage } from "@/lib/storage";
import { IMAGE_CONSTRAINTS } from "@/lib/constants";

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    // Validate file type
    if (!IMAGE_CONSTRAINTS.acceptedTypes.includes(file.type as typeof IMAGE_CONSTRAINTS.acceptedTypes[number])) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Accepted: JPEG, PNG, WebP` },
        { status: 400 },
      );
    }

    // Validate file size
    if (file.size > IMAGE_CONSTRAINTS.maxSizeBytes) {
      return NextResponse.json(
        { error: `File too large (${(file.size / 1024 / 1024).toFixed(1)}MB). Max: 5MB` },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    // Upload and get public URL
    const url = await uploadImage(buffer, file.name);

    return NextResponse.json({ url });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Upload failed" },
      { status: 500 },
    );
  }
}
