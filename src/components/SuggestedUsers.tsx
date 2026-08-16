import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";

interface SuggestedUser {
  _id: string;
  username: string;
  fullName: string;
  profilePicture?: string;
}

function SuggestedUsers() {
  const { user: currentUser } = useAuth();
  const [suggestions, setSuggestions] = useState<SuggestedUser[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [followingIds, setFollowingIds] = useState<string[]>([]);

  useEffect(() => {
    const fetchSuggested = async () => {
      if (!currentUser) return;
      try {
        const response = await API.get("/users/suggested");
        const usersList = response.data.users || response.data;
        setSuggestions(Array.isArray(usersList) ? usersList : []);
      } catch (err) {
        console.error("Failed to fetch suggested users:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchSuggested();
  }, [currentUser]);

  const handleFollow = async (userId: string) => {
    try {
      await API.put(`/users/follow/${userId}`);
      setFollowingIds((prev) => [...prev, userId]);
    } catch (err) {
      console.error("Failed to follow user:", err);
    }
  };

  return (
    <div className="bg-white dark:bg-black p-4 rounded-lg border border-gray-200 dark:border-gray-800 transition-colors duration-200">
      {/* Current User Header */}
      {currentUser && (
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-gray-100 dark:border-gray-800">
          <Link
            to={`/profile/${currentUser.username}`}
            className="flex items-center gap-3 group"
          >
            {currentUser.profilePicture ? (
              <img
                src={currentUser.profilePicture}
                alt={currentUser.username}
                className="w-11 h-11 rounded-full object-cover border border-gray-300 dark:border-gray-700"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-sm font-bold text-gray-600 dark:text-gray-300 uppercase">
                {currentUser.username?.[0] || "U"}
              </div>
            )}
            <div className="flex flex-col text-left">
              <span className="font-bold text-sm text-gray-900 dark:text-white group-hover:underline leading-tight">
                {currentUser.username}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 leading-tight">
                {currentUser.fullName}
              </span>
            </div>
          </Link>
        </div>
      )}

      {/* Suggestions Section Title */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-semibold text-sm text-gray-500 dark:text-gray-400">
          Suggested for you
        </span>
        <button className="text-xs font-semibold text-gray-900 dark:text-white hover:opacity-75 transition cursor-pointer">
          See All
        </button>
      </div>

      {/* Content */}
      {loading && (
        <div className="text-xs text-gray-400 dark:text-gray-500 py-3 text-center">
          Loading suggestions...
        </div>
      )}

      {!loading && suggestions.length === 0 && (
        <div className="text-xs text-gray-400 dark:text-gray-500 py-3 text-center">
          No suggestions available
        </div>
      )}

      {!loading && suggestions.length > 0 && (
        <div className="flex flex-col gap-3">
          {suggestions.map((item) => {
            const isFollowing = followingIds.includes(item._id);

            return (
              <div
                key={item._id}
                className="flex items-center justify-between gap-3"
              >
                <Link
                  to={`/profile/${item.username}`}
                  className="flex items-center gap-2.5 flex-1 min-w-0 group"
                >
                  {item.profilePicture ? (
                    <img
                      src={item.profilePicture}
                      alt={item.username}
                      className="w-8 h-8 rounded-full object-cover border border-gray-300 dark:border-gray-700 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-xs font-bold text-gray-600 dark:text-gray-300 uppercase flex-shrink-0">
                      {item.username?.[0] || "U"}
                    </div>
                  )}

                  <div className="flex flex-col text-left truncate">
                    <span className="font-bold text-xs text-gray-900 dark:text-white group-hover:underline truncate leading-tight">
                      {item.username}
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400 truncate leading-tight mt-0.5">
                      {item.fullName}
                    </span>
                  </div>
                </Link>

                <button
                  onClick={() => handleFollow(item._id)}
                  disabled={isFollowing}
                  className={`text-xs font-semibold cursor-pointer transition disabled:cursor-default ${
                    isFollowing
                      ? "text-gray-400 dark:text-gray-500"
                      : "text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
                  }`}
                >
                  {isFollowing ? "Following" : "Follow"}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default SuggestedUsers;
