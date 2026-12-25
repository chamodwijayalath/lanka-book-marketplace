
"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function BookForm() {
  const [title, setTitle] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [video, setVideo] = useState<File | null>(null);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoPreview, setVideoPreview] = useState("");
  const [uploading, setUploading] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    const urls = images.map((file) => URL.createObjectURL(file));
    setImagePreviews(urls);

    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [images]);

  useEffect(() => {
    if (!video) {
      setVideoPreview("");
      return;
    }

    const url = URL.createObjectURL(video);
    setVideoPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [video]);

  function handleImages(files: FileList | null) {
    if (!files) return;

    const selected = Array.from(files);

    if (selected.length > 5) {
      alert("Photos 5ක් දක්වා පමණක් upload කරන්න.");
      return;
    }

    if (selected.some((file) => !["image/jpeg", "image/png", "image/webp"].includes(file.type))) {
      alert("JPG, PNG හෝ WEBP photos පමණක් තෝරන්න.");
      return;
    }

    if (selected.some((file) => file.size > 8 * 1024 * 1024)) {
      alert("එක් photo එකක් 8 MB ට වඩා කුඩා විය යුතුයි.");
      return;
    }

    setImages(selected);
  }

  function handleVideo(file: File | undefined) {
    if (!file) {
      setVideo(null);
      return;
    }

    if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type)) {
      alert("MP4, WebM හෝ MOV video එකක් තෝරන්න.");
      return;
    }

    if (file.size > 50 * 1024 * 1024) {
      alert("Video එක 50 MB ට වඩා කුඩා විය යුතුයි.");
      return;
    }

    setVideo(file);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (uploading) return;

    setUploading(true);

    try {
      const supabase = createClient();
      const { data: { user }, error: authError } = await supabase.auth.getUser();

      if (authError || !user) {
        alert("කරුණාකර මුලින් login වෙන්න.");
        window.location.href = "/login";
        return;
      }

      const imageUrls: string[] = [];

      for (const file of images) {
        const ext = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

        const { error } = await supabase.storage
          .from("book-images")
          .upload(path, file, { contentType: file.type });

        if (error) throw error;

        const { data } = supabase.storage
          .from("book-images")
          .getPublicUrl(path);

        imageUrls.push(data.publicUrl);
      }

      let videoUrl = "";

      if (video) {
        const ext = video.name.split(".").pop()?.toLowerCase() || "mp4";
        const path = `${user.id}/${crypto.randomUUID()}.${ext}`;

        const { error } = await supabase.storage
          .from("book-videos")
          .upload(path, video, { contentType: video.type });

        if (error) throw error;

        const { data } = supabase.storage
          .from("book-videos")
          .getPublicUrl(path);

        videoUrl = data.publicUrl;
      }

      const form = formRef.current;
      if (!form) return;

      const imageInput = form.querySelector<HTMLInputElement>(
        'input[name="image_urls"]'
      );
      const videoInput = form.querySelector<HTMLInputElement>(
        'input[name="video_url"]'
      );

      if (imageInput) imageInput.value = JSON.stringify(imageUrls);
      if (videoInput) videoInput.value = videoUrl;

      form.submit();
    } catch (error) {
      console.error("Upload error:", error);
      alert(
        error instanceof Error
          ? error.message
          : "Upload කිරීමේදී ගැටලුවක් ඇතිවුණා."
      );
    } finally {
      setUploading(false);
    }
  }

  return (
    <form
      ref={formRef}
      action="/api/books"
      method="post"
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <Field label="Book title" name="title" required onChange={setTitle} />
      <Field label="Author" name="author" />

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm font-bold">
          Category
          <select className="field mt-2" name="category">
            {["Fiction", "Education", "Children", "Business", "Technology", "Biography", "Other"].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>

        <label className="text-sm font-bold">
          Condition
          <select className="field mt-2" name="condition">
            {["Like new", "Very good", "Good", "Acceptable"].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Price (LKR)" name="price" type="number" required />

        <label className="text-sm font-bold">
          District
          <select className="field mt-2" name="district">
            {["Colombo", "Gampaha", "Kalutara", "Kandy", "Galle", "Matara", "Kurunegala", "Jaffna", "Other"].map((x) => <option key={x}>{x}</option>)}
          </select>
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Seller name" name="seller_name" required />
        <Field label="WhatsApp / phone (country code)" name="seller_phone" placeholder="9477XXXXXXX" required />
      </div>

      <label className="block text-sm font-bold">
        Description
        <textarea className="field mt-2 min-h-28" name="description" placeholder="Edition, notes, highlights…" />
      </label>

      <div className="space-y-3 rounded-xl border border-gray-200 p-4">
        <label className="block text-sm font-bold">
          Book Photos (Maximum 5)
          <span className="mt-1 block text-xs font-normal text-gray-500">
            JPG, PNG, WEBP · Maximum 8 MB per photo
          </span>
          <input
            className="field mt-2"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => handleImages(e.target.files)}
          />
        </label>

        {imagePreviews.length > 0 && (
          <div className="grid grid-cols-3 gap-3">
            {imagePreviews.map((url, index) => (
              <div key={url} className="relative">
                <img src={url} alt={`Book photo ${index + 1}`} className="h-28 w-full rounded-lg object-cover" />
                <button
                  type="button"
                  onClick={() => setImages((old) => old.filter((_, i) => i !== index))}
                  className="absolute right-1 top-1 rounded-full bg-black px-2 py-1 text-xs text-white"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="space-y-3 rounded-xl border border-gray-200 p-4">
        <label className="block text-sm font-bold">
          Book Video (Optional)
          <span className="mt-1 block text-xs font-normal text-gray-500">
            MP4, WebM, MOV · Maximum 50 MB
          </span>
          <input
            className="field mt-2"
            type="file"
            accept="video/mp4,video/webm,video/quicktime"
            onChange={(e) => handleVideo(e.target.files?.[0])}
          />
        </label>

        {videoPreview && (
          <div className="space-y-2">
            <video src={videoPreview} controls className="max-h-64 w-full rounded-lg" />
            <button
              type="button"
              onClick={() => setVideo(null)}
              className="text-sm font-bold text-red-600"
            >
              Remove video
            </button>
          </div>
        )}
      </div>

      <input type="hidden" name="image_urls" />
      <input type="hidden" name="video_url" />

      <button
        className="btn w-full"
        type="submit"
        disabled={!title.trim() || uploading}
      >
        {uploading ? "Uploading media..." : "Submit listing for review"}
      </button>

      <p className="text-xs text-[#78847c]">
        Listings are submitted as pending and appear publicly after admin approval.
      </p>
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required = false,
  placeholder,
  onChange,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  placeholder?: string;
  onChange?: (v: string) => void;
}) {
  return (
    <label className="block text-sm font-bold">
      {label}
      <input
        className="field mt-2"
        name={name}
        type={type}
        required={required}
        placeholder={placeholder}
        onChange={(e) => onChange?.(e.target.value)}
      />
    </label>
  );
}
