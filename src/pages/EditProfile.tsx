import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";

function EditProfile() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState<string>("");
  const [bio, setBio] = useState<string>("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFullName(user.fullName || "");
      setBio(user.bio || "");
      if (user.profilePicture) {
        setImagePreview(user.profilePicture);
      }
    }
  }, [user]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setError(null);
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();

    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("fullName", fullName);
    formData.append("bio", bio);
    if (imageFile) {
      formData.append("profilePicture", imageFile);
    }

    try {
      await API.put("/users/profile", formData);
      if (user?.username) {
        navigate(`/profile/${user.username}`);
      } else {
        navigate("/");
      }
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Failed to update profile. Please try again.";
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
          <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-700 p-6 shadow-sm transition-colors">
            <h1 className="text-xl font-bold text-gray-900 dark:text-white border-b border-gray-100 dark:border-gray-700 pb-3 mb-6 text-center">
              Edit Profile
            </h1>

            <form onSubmit={handleSubmit}>
              {/* Profile Picture Upload Section */}
              <label className="flex flex-col items-center cursor-pointer group mb-6">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />

                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Profile Preview"
                    className="w-24 h-24 rounded-full object-cover border border-gray-300 dark:border-gray-700 shadow-xs group-hover:opacity-90 transition"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-3xl font-bold text-gray-600 dark:text-gray-300 uppercase border border-gray-300 dark:border-gray-700 group-hover:bg-gray-300 dark:group-hover:bg-gray-600 transition">
                    {user?.username?.[0] || "U"}
                  </div>
                )}

                <span className="text-xs font-semibold text-blue-500 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300 mt-2 transition">
                  Change profile picture
                </span>
              </label>

              {/* Full Name Input */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:bg-white dark:focus:bg-gray-700 transition"
                />
              </div>

              {/* Bio Textarea */}
              <div className="mb-4">
                <label className="block text-xs font-semibold text-gray-700 dark:text-gray-300 mb-1">
                  Bio
                </label>
                <textarea
                  placeholder="Bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 text-sm bg-gray-50 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400 focus:bg-white dark:focus:bg-gray-700 transition resize-none"
                />
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-4 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded p-2 text-center font-medium">
                  {error}
                </div>
              )}

              {/* Save Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white font-semibold py-2 px-4 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed transition mt-2 cursor-pointer"
              >
                {loading ? "Saving..." : "Save"}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
}

export default EditProfile;
