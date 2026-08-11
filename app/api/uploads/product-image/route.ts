import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "../../../../lib/auth";
import { supabaseAdmin } from "../../../../lib/supabaseAdmin";

const MAX_FILE_SIZE = 6 * 1024 * 1024;

function getFileExtension(fileName: string) {
  const parts = fileName.split(".");
  return parts.length > 1 ? parts.pop()?.toLowerCase() || "jpg" : "jpg";
}

async function requireAdmin() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return null;
  }

  return session;
}

export async function POST(request: Request) {
  const session = await requireAdmin();

  if (!session) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  try {
    const bucketName = process.env.SUPABASE_PRODUCT_IMAGE_BUCKET || "product-images";

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No image file provided." },
        { status: 400 }
      );
    }

    if (!file.type.startsWith("image/")) {
      return NextResponse.json(
        { error: "Only image files are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image must be 6 MB or smaller." },
        { status: 400 }
      );
    }

    const extension = getFileExtension(file.name);
    const safeFileName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.]+/g, "-")
      .replace(/^-|-$/g, "");

    const filePath = `products/${Date.now()}-${safeFileName || `product.${extension}`}`;

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucketName)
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
      .from(bucketName)
      .getPublicUrl(filePath);

    return NextResponse.json({
      imageUrl: data.publicUrl,
      path: filePath,
    });
  } catch (error) {
    console.error("Product image upload route error:", error);

    return NextResponse.json(
      { error: "Unable to upload product image." },
      { status: 500 }
    );
  }
}