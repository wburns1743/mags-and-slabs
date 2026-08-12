"use client";

import { ChangeEvent, useMemo, useState } from "react";

type ProductImageUploadProps = {
  initialImageUrl?: string;
  initialImageUrls?: string[];
  inputName?: string;
};

function uniqueUrls(urls: string[]) {
  return Array.from(
    new Set(
      urls
        .map((url) => url.trim())
        .filter(Boolean)
    )
  );
}

export default function ProductImageUpload({
  initialImageUrl = "",
  initialImageUrls = [],
  inputName = "imageUrl",
}: ProductImageUploadProps) {
  const startingImages = uniqueUrls([
    ...initialImageUrls,
    initialImageUrl,
  ]);

  const [imageUrls, setImageUrls] = useState<string[]>(startingImages);
  const [manualUrl, setManualUrl] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const primaryImageUrl = imageUrls[0] || "";

  const imageUrlsJson = useMemo(() => {
    return JSON.stringify(imageUrls);
  }, [imageUrls]);

  function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files || []);

    setSelectedFiles(files);
    setMessage("");
    setError("");
  }

  function addImageUrl(nextUrl: string) {
    const cleanUrl = nextUrl.trim();

    if (!cleanUrl) {
      return;
    }

    setImageUrls((current) => uniqueUrls([...current, cleanUrl]));
  }

  function addManualUrl() {
    if (!manualUrl.trim()) {
      setError("Enter an image URL first.");
      return;
    }

    addImageUrl(manualUrl);
    setManualUrl("");
    setMessage("Image URL added.");
    setError("");
  }

  function removeImageUrl(urlToRemove: string) {
    setImageUrls((current) =>
      current.filter((url) => url !== urlToRemove)
    );
  }

  function makePrimary(urlToPromote: string) {
    setImageUrls((current) => [
      urlToPromote,
      ...current.filter((url) => url !== urlToPromote),
    ]);
  }

  async function uploadImages() {
    if (selectedFiles.length === 0) {
      setError("Choose one or more image files first.");
      return;
    }

    setUploading(true);
    setMessage("");
    setError("");

    try {
      const uploadedUrls: string[] = [];

      for (const file of selectedFiles) {
        const formData = new FormData();
        formData.append("file", file);

        const response = await fetch("/api/uploads/product-image", {
          method: "POST",
          body: formData,
        });

        const data = await response.json();

        if (!response.ok) {
          setError(data.error || "One or more image uploads failed.");
          setUploading(false);
          return;
        }

        if (data.imageUrl) {
          uploadedUrls.push(data.imageUrl);
        }
      }

      setImageUrls((current) => uniqueUrls([...current, ...uploadedUrls]));
      setSelectedFiles([]);
      setMessage(`Uploaded ${uploadedUrls.length} image(s).`);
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
        <p className="text-sm font-semibold text-white">Product Images</p>
        <p className="mt-1 text-xs text-slate-500">
          Upload one or more images. The first image is used as the primary shop image.
        </p>
      </div>

      <input type="hidden" name={inputName} value={primaryImageUrl} />
      <input type="hidden" name="imageUrls" value={imageUrlsJson} />

      {imageUrls.length > 0 && (
        <div className="grid gap-3">
          {imageUrls.map((imageUrl, index) => (
            <div
              key={imageUrl}
              className="flex items-center gap-4 rounded border border-slate-800 bg-slate-900 p-3"
            >
              <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded bg-slate-800">
                {imageUrl}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {index === 0 ? "Primary Image" : `Gallery Image ${index + 1}`}
                </p>

                <p className="break-all text-xs text-slate-500">
                  {imageUrl}
                </p>

                <div className="mt-2 flex flex-wrap gap-2">
                  {index !== 0 && (
                    <button
                      type="button"
                      onClick={() => makePrimary(imageUrl)}
                      className="rounded border border-slate-700 px-3 py-1 text-xs font-semibold text-slate-300 hover:border-red-600 hover:text-white"
                    >
                      Make Primary
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => removeImageUrl(imageUrl)}
                    className="rounded bg-slate-800 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={handleFileChange}
          className="rounded bg-slate-900 p-3 text-sm text-white"
        />

        <button
          type="button"
          onClick={uploadImages}
          disabled={uploading}
          className="rounded bg-red-700 px-4 py-3 text-sm font-semibold text-white hover:bg-red-600 disabled:bg-slate-700"
        >
          {uploading ? "Uploading..." : "Upload Image(s)"}
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-[1fr_auto]">
        <input
          value={manualUrl}
          onChange={(event) => setManualUrl(event.target.value)}
          placeholder="Paste image URL"
          className="rounded bg-slate-900 p-3 text-white placeholder:text-slate-500"
        />

        <button
          type="button"
          onClick={addManualUrl}
          className="rounded border border-slate-700 px-4 py-3 text-sm font-semibold text-slate-300 hover:border-red-600 hover:text-white"
        >
          Add URL
        </button>
      </div>

      {primaryImageUrl && (
        <p className="break-all rounded border border-slate-800 bg-slate-900 p-3 text-xs text-slate-500">
          Primary image saved to product card: {primaryImageUrl}
        </p>
      )}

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