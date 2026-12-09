import { NextResponse } from "next/server";
import { getObjectFromS3, uploadBufferToS3 } from "@/lib/s3";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
]);

const MAX_FILE_BYTES = 6 * 1024 * 1024; // 6 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = String(formData.get("folder") || "kyc");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select a document or image file to upload." },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WebP images or PDF documents are supported." },
        { status: 400 }
      );
    }

    if (file.size <= 0 || file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { error: "File size must be between 1 byte and 6 MB." },
        { status: 400 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const uploaded = await uploadBufferToS3({
      buffer,
      contentType: file.type,
      folder,
      originalName: file.name,
    });

    return NextResponse.json({ ok: true, ...uploaded }, { status: 201 });
  } catch (error) {
    console.error("POST /api/upload/s3 error:", error);
    return NextResponse.json(
      { error: "Unable to upload document to AWS S3." },
      { status: 500 }
    );
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const key = searchParams.get("key")?.trim() ?? "";

    if (!key || !key.startsWith("spn-solar/")) {
      return NextResponse.json({ error: "Invalid object key." }, { status: 400 });
    }

    const output = await getObjectFromS3(key);
    if (!output.Body) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }

    const bytes = await output.Body.transformToByteArray();
    const bodyBuffer = Buffer.from(bytes);

    return new NextResponse(bodyBuffer, {
      status: 200,
      headers: {
        "Content-Type": output.ContentType || "application/octet-stream",
        "Cache-Control": "private, max-age=1800",
      },
    });
  } catch (error) {
    console.error("GET /api/upload/s3 error:", error);
    return NextResponse.json(
      { error: "Unable to fetch document from AWS S3." },
      { status: 500 }
    );
  }
}
