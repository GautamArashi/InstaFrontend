import { useState, useEffect } from "react";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import type { Post } from "../types";

function SavedPosts() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSavedPosts = async () => {
      try {
        const response = await API.get("/posts/saved");
        const fetchedPosts = response.data.savedPosts || response.data;
        setPosts(Array.isArray(fetchedPosts) ? fetchedPosts : []);
      } catch (err: any) {
        setError("Failed to load saved posts");
      } finally {
        setLoading(false);
      }
    };

    fetchSavedPosts();
  }, []);

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar />

      <div className="flex-1 overflow-y-auto">
        <main className="max-w-2xl mx-auto py-8 px-4">
          <h1 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
            Saved Posts
          </h1>

          {loading && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400 font-medium">
              Loading...
            </div>
          )}

          {error && (
            <div className="text-center py-12 text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg p-4">
              {error}
            </div>
          )}

          {!loading && !error && posts.length === 0 && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400 font-medium bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-8">
              No saved posts yet
            </div>
          )}

          {!loading && !error && posts.length > 0 && (
            <div className="grid grid-cols-3 gap-1 sm:gap-2">
              {posts.map((post) => (
                <div
                  key={post._id}
                  className="aspect-square bg-gray-100 dark:bg-gray-800 overflow-hidden cursor-pointer hover:opacity-90 transition rounded-xs"
                >
                  {post.image ? (
                    <img
                      src={post.image}
                      alt={post.caption || "Saved post"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-gray-400 dark:text-gray-500">
                      Post
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default SavedPosts;
