import React, { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import {
  ImagePlus,
  X,
  Loader2,
  AlertCircle,
  UploadCloud,
} from "lucide-react";

const MAX_CAPTION_LENGTH = 2200;

function CreatePost() {
  const [caption, setCaption] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  const applyFile = (file: File | undefined | null) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file");
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    applyFile(e.target.files?.[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingOver(false);
    applyFile(e.dataTransfer.files?.[0]);
  };

  const handleRemoveImage = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setImageFile(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    if (!imageFile) {
      setError("Please select an image");
      return;
    }

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("image", imageFile);
    formData.append("caption", caption);

    try {
      await API.post("/posts/create", formData);
      navigate("/");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to create post. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar />

      <div className="flex-1 overflow-y-auto">
        <main className="max-w-lg mx-auto py-8 px-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 p-6 shadow-sm transition-colors">
            <div className="border-b border-gray-100 dark:border-gray-700 pb-4 mb-5 text-center">
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Create new post
              </h1>
              <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                Share a photo with your followers
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Image Upload Area */}
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDraggingOver(true);
                }}
                onDragLeave={() => setIsDraggingOver(false)}
                onDrop={handleDrop}
                className="block w-full cursor-pointer"
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                {imagePreview ? (
                  <div className="relative group rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full object-cover max-h-96"
                    />

                    {/* Hover overlay: change image */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 text-white text-xs font-semibold transition">
                      <ImagePlus size={15} />
                      Click to change image
                    </div>

                    {/* Remove image button — always visible, top-right */}
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full p-1.5 transition cursor-pointer"
                      title="Remove image"
                    >
                      <X size={15} />
                    </button>
                  </div>
                ) : (
                  <div
                    className={`border-2 border-dashed rounded-lg h-64 flex flex-col items-center justify-center gap-2 transition ${
                      isDraggingOver
                        ? "border-blue-400 bg-blue-50 dark:bg-blue-950/20"
                        : "border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500 hover:border-gray-400 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-750"
                    }`}
                  >
                    {isDraggingOver ? (
                      <>
                        <UploadCloud size={30} strokeWidth={1.5} className="text-blue-400" />
                        <span className="text-sm font-medium text-blue-500">
                          Drop your image here
                        </span>
                      </>
                    ) : (
                      <>
                        <ImagePlus size={30} strokeWidth={1.5} />
                        <span className="text-sm font-medium">
                          Click to upload, or drag and drop
                        </span>
                        <span className="text-xs text-gray-400 dark:text-gray-500">
                          PNG or JPG
                        </span>
                      </>
                    )}
                  </div>
                )}
              </label>

              {/* Caption Textarea */}
              <div className="mt-4">
                <textarea
                  value={caption}
                  onChange={(e) =>
                    setCaption(e.target.value.slice(0, MAX_CAPTION_LENGTH))
                  }
                  placeholder="Write a caption..."
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-400 focus:border-blue-400 focus:bg-white dark:focus:bg-gray-700 transition resize-none"
                />
                <div className="text-right text-[11px] text-gray-400 dark:text-gray-500 mt-1">
                  {caption.length}/{MAX_CAPTION_LENGTH}
                </div>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-2.5 font-medium">
                  <AlertCircle size={16} className="shrink-0" />
                  {error}
                </div>
              )}

              {/* Share Button */}
              <button
                type="submit"
                disabled={loading || !imageFile}
                className="w-full flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg text-sm disabled:opacity-50 disabled:cursor-not-allowed transition mt-4 cursor-pointer"
              >
                {loading ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Sharing...
                  </>
                ) : (
                  "Share"
                )}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default CreatePost;