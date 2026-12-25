
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: Request) {
  const s = await createClient();

  const {
    data: { user },
  } = await s.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  const f = await req.formData();
  const id = String(f.get("id") || "");

  let imageUrls: string[] = [];

  try {
    const rawImages = String(f.get("image_urls") || "[]");
    const parsed = JSON.parse(rawImages);

    if (Array.isArray(parsed)) {
      imageUrls = parsed.filter(
        (url): url is string => typeof url === "string"
      ).slice(0, 5);
    }
  } catch {
    imageUrls = [];
  }

  const videoUrl = String(f.get("video_url") || "");

  const payload = {
    seller_id: user.id,
    title: String(f.get("title") || ""),
    author: String(f.get("author") || ""),
    category: String(f.get("category") || "Other"),
    condition: String(f.get("condition") || "Good"),
    price: Number(f.get("price")),
    district: String(f.get("district") || ""),
    seller_name: String(f.get("seller_name") || ""),
    seller_phone: String(f.get("seller_phone") || ""),
    description: String(f.get("description") || ""),
    image_url: imageUrls[0] || null,
    image_urls: imageUrls,
    video_url: videoUrl || null,
    status: "pending" as const,
  };

  if (
    !payload.title ||
    !Number.isFinite(payload.price) ||
    payload.price <= 0
  ) {
    return NextResponse.redirect(
      new URL("/sell?error=invalid", req.url)
    );
  }

  if (id) {
    const { error } = await s
      .from("books")
      .update(payload)
      .eq("id", id)
      .eq("seller_id", user.id);

    if (error) {
      console.error(error);
      return NextResponse.redirect(
        new URL("/sell?error=save", req.url)
      );
    }
  } else {
    const { error } = await s.from("books").insert(payload);

    if (error) {
      console.error(error);
      return NextResponse.redirect(
        new URL("/sell?error=save", req.url)
      );
    }
  }

  return NextResponse.redirect(new URL("/dashboard", req.url));
}
