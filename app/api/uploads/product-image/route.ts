import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

async function requireInventoryUploader() {
  const session = await getServerSession(authOptions);

  if (!session) {
    return null;
  }

  const role = (session.user as any).role;

  if (role !== "ADMIN" && role !== "STAFF" && role !== "SELLER") {
    return null;
  }

  return session;
}

function getFileExtension(fileName: string) {
  const parts = fileName.split(".");
  const extension = parts.length > 1 ? parts.pop() : "";

  return extension ? extension.toLowerCase() : "jpg";
}

export async function POST(request: Request) {
  const session = await requireInventoryUploader();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const bucket =
      process.env.SUPABASE_PRODUCT_IMAGE_BUCKET || "product-images";

    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files can be uploaded." },
        { status: 400 }
      );
    }

    const maxSizeBytes = 6 * 1024 * 1024;

    if (file.size > maxSizeBytes) {
      return NextResponse.json(
        { error: "Image must be smaller than 6 MB." },
        { status: 400 }
      );
    }

    const extension = getFileExtension(file.name);
    const timestamp = Date.now();
    const randomId = crypto.randomUUID();

    const filePath = `products/${timestamp}-${randomId}.${extension}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucket)
      .upload(filePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      console.error("Product image upload error:", uploadError);

      return NextResponse.json(
        { error: "Image could not be uploaded." },
        { status: 500 }
      );
    }

    const { data } = supabaseAdmin.storage
      .from(bucket)
      .getPublicUrl(filePath);

    return NextResponse.json({
      imageUrl: data.publicUrl,
    });
  } catch (error) {
    console.error("Product image upload route error:", error);

    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 }
    );
  }
}