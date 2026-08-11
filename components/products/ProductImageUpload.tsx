"use client";

import { ChangeEvent, useState } from "react";

type ProductImageUploadProps = {
  initialImageUrl?: string;
  inputName?: string;
};

export default function ProductImageUpload({
  initialImageUrl = "",
  inputName = "imageUrl",
}: ProductImageUploadProps) {
  const [imageUrl, setImageUrl] = useState(initialImageUrl);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] || null;

    setSelectedFile(file);
    setMessage("");
    setError("");
  }

  async function uploadImage() {
    if (!selectedFile) {
      setError("Choose an image file first.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch("/api/uploads/product-image", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.error || "Image upload failed.");
        setUploading(false);
        return;
      }

      setImageUrl(data.imageUrl);
      setMessage("Image uploaded successfully.");
      setUploading(false);
    } catch (uploadError) {
      console.error("Image upload failed:", uploadError);
      setError("Image upload failed.");
      setUploading(false);
    }
  }

  return (
    <div className="grid gap-3 rounded border border-slate-800 bg-slate-950 p-4 md:col-span-3">
      <div>
        <p className="text-sm font-semibold text-white">Product Image</p>
        <p className="mt-1 text-xs text-slate-500">
          Upload an image or paste an image URL manually.
        </p>
      </div>

      {imageUrl && (
        <div className="flex items-center gap-4 rounded border border-slate-800 bg-slate-900 p-3">
          <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-800">
            {imageUrl}
          </div>

          <div className="min-w-0">
            <p className="text-sm font-semibold text-green-300">
              Current Image
            </p>
            <p className="break-all text-xs text-slate-500">
              {imageUrl}
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="rounded bg-slate-900 p-3 text-sm text-white"
        />

        <button
          type="button"
          onClick={uploadImage}
          disabled={uploading}
          className="rounded bg-red-700 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
        >
          {uploading ? "Uploading..." : "Upload Image"}
        </button>
      </div>

      <label className="grid gap-2">
        <span className="text-sm font-semibold text-slate-300">
          Image URL
        </span>

        <input
          name={inputName}
          value={imageUrl}
          onChange={(event) => setImageUrl(event.target.value)}
          placeholder="Image URL"
          className="rounded bg-slate-900 p-3 text-white placeholder:text-slate-500"
        />
      </label>

      {message && (
        <p className="rounded border border-green-800 bg-green-950 p-3 text-sm text-green-300">
          {message}
        </p>
      )}

      {error && (
        <p className="rounded border border-red-800 bg-red-950 p-3 text-sm text-red-300">
          {error}
        </p>
      )}
    </div>
  );
}