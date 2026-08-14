import { useState, useEffect, useCallback } from "react";
import { useParams, Link } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import { useAuth } from "../context/AuthContext";

interface PostSummary {
  _id: string;
  image?: string;
  caption?: string;
}

interface ProfileUserData {
  _id: string;
  username: string;
  fullName: string;
  bio?: string;
  profilePicture?: string;
  postsCount: number;
  followersCount: number;
  followingCount: number;
  posts: PostSummary[];
  followers: Array<string | { _id: string }>;
  following: Array<string | { _id: string }>;
}

function ProfileSkeleton() {
  return (
    <div
      className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-6 sm:p-8 shadow-sm animate-pulse"
      aria-hidden="true"
    >
      <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 pb-8">
        <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gray-200 dark:bg-gray-700 flex-shrink-0" />
        <div className="flex flex-col gap-4 flex-1 w-full">
          <div className="h-6 w-40 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-4 w-56 bg-gray-200 dark:bg-gray-700 rounded" />
          <div className="h-4 w-72 bg-gray-200 dark:bg-gray-700 rounded" />
        </div>
      </div>
      <div className="border-t border-gray-200 dark:border-gray-700 pt-6 grid grid-cols-3 gap-1 sm:gap-2">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-square bg-gray-200 dark:bg-gray-700 rounded-xs" />
        ))}
      </div>
    </div>
  );
}

function Avatar({ user, size = "large" }: { user: ProfileUserData; size?: "large" }) {
  const [imgError, setImgError] = useState(false);
  const dimension = size === "large" ? "w-24 h-24 sm:w-32 sm:h-32" : "w-10 h-10";

  if (!user.profilePicture || imgError) {
    return (
      <div
        className={`${dimension} rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-3xl font-bold text-white uppercase border border-gray-300 dark:border-gray-700 select-none`}
        role="img"
        aria-label={`${user.username}'s avatar`}
      >
        {user.username?.[0] || "U"}
      </div>
    );
  }

  return (
    <img
      src={user.profilePicture}
      alt={`${user.username}'s profile picture`}
      className={`${dimension} rounded-full object-cover border border-gray-300 dark:border-gray-700`}
      onError={() => setImgError(true)}
    />
  );
}

function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();

  const [profileUser, setProfileUser] = useState<ProfileUserData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [isFollowing, setIsFollowing] = useState<boolean>(false);
  const [followersCount, setFollowersCount] = useState<number>(0);
  const [followLoading, setFollowLoading] = useState<boolean>(false);
  const [followError, setFollowError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!username) {
      setLoading(false);
      setError("No username provided");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await API.get(`/users/profile/${username}`);
      const fetchedUser: ProfileUserData = response.data.user || response.data;
      setProfileUser(fetchedUser);

      const initialFollowersCount =
        fetchedUser.followersCount ?? fetchedUser.followers?.length ?? 0;
      setFollowersCount(initialFollowersCount);

      if (currentUser?._id && fetchedUser.followers) {
        const alreadyFollowing = fetchedUser.followers.some((f) =>
          typeof f === "string" ? f === currentUser._id : f._id === currentUser._id
        );
        setIsFollowing(alreadyFollowing);
      } else {
        setIsFollowing(false);
      }
    } catch (err: any) {
      const status = err?.response?.status;
      setError(
        status === 404
          ? "This user doesn't exist"
          : "Couldn't load this profile. Please try again."
      );
      setProfileUser(null);
    } finally {
      setLoading(false);
    }
  }, [username, currentUser?._id]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const handleFollowToggle = async () => {
    if (!profileUser || !currentUser) return;

    // Optimistic update
    const prevFollowing = isFollowing;
    const prevCount = followersCount;
    setIsFollowing(!prevFollowing);
    setFollowersCount(prevFollowing ? prevCount - 1 : prevCount + 1);
    setFollowLoading(true);
    setFollowError(null);

    try {
      const response = await API.put(`/users/follow/${profileUser._id}`);
      setIsFollowing(response.data.following);
      setFollowersCount(response.data.followersCount);
    } catch (err) {
      // Roll back on failure
      setIsFollowing(prevFollowing);
      setFollowersCount(prevCount);
      setFollowError("Couldn't update follow status. Try again.");
    } finally {
      setFollowLoading(false);
    }
  };

  const isOwnProfile = currentUser?.username === profileUser?.username;

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar />

      <div className="flex-1 overflow-y-auto">
        <main className="max-w-2xl mx-auto py-8 px-4">
          {loading && <ProfileSkeleton />}

          {!loading && error && (
            <div
              role="alert"
              className="text-center py-12 px-4 text-red-700 dark:text-red-300 font-medium bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg"
            >
              <p>{error}</p>
              <button
                onClick={fetchProfile}
                className="mt-3 inline-flex items-center px-4 py-1.5 rounded text-sm font-semibold border border-red-300 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/40 transition focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                Retry
              </button>
            </div>
          )}

          {!loading && !error && profileUser && (
            <div className="bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-lg p-6 sm:p-8 shadow-sm transition-colors">
              {/* Header Section */}
              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 sm:gap-8 pb-8">
                {/* Left Avatar */}
                <div className="flex-shrink-0">
                  <Avatar user={profileUser} />
                </div>

                {/* Right Profile Info */}
                <div className="flex flex-col gap-4 text-center sm:text-left flex-1 min-w-0">
                  {/* Username & Action Button Header */}
                  <div className="flex flex-col sm:flex-row items-center gap-4">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white tracking-tight break-words">
                      {profileUser.username}
                    </h1>

                    {isOwnProfile ? (
                      <Link
                        to="/edit-profile"
                        className="px-4 py-1.5 rounded text-sm font-semibold border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-900 dark:text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        Edit profile
                      </Link>
                    ) : currentUser ? (
                      <button
                        onClick={handleFollowToggle}
                        disabled={followLoading}
                        aria-pressed={isFollowing}
                        className={`px-4 py-1.5 rounded text-sm font-semibold cursor-pointer transition disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                          isFollowing
                            ? "bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-900 dark:text-white"
                            : "bg-blue-500 hover:bg-blue-600 text-white"
                        }`}
                      >
                        {followLoading ? "..." : isFollowing ? "Following" : "Follow"}
                      </button>
                    ) : (
                      <Link
                        to="/login"
                        className="px-4 py-1.5 rounded text-sm font-semibold bg-blue-500 hover:bg-blue-600 text-white transition focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        Log in to follow
                      </Link>
                    )}
                  </div>

                  {followError && (
                    <p role="alert" className="text-xs text-red-600 dark:text-red-400 -mt-2">
                      {followError}
                    </p>
                  )}

                  {/* Stats Row */}
                  <div className="flex items-center justify-center sm:justify-start gap-6 text-sm text-gray-700 dark:text-gray-300">
                    <div>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {profileUser.postsCount ?? profileUser.posts?.length ?? 0}
                      </span>{" "}
                      posts
                    </div>
                    <div>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {followersCount}
                      </span>{" "}
                      followers
                    </div>
                    <div>
                      <span className="font-bold text-gray-900 dark:text-white">
                        {profileUser.followingCount ?? profileUser.following?.length ?? 0}
                      </span>{" "}
                      following
                    </div>
                  </div>

                  {/* Full Name & Bio */}
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-base break-words">
                      {profileUser.fullName}
                    </div>
                    {profileUser.bio && (
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 whitespace-pre-line break-words">
                        {profileUser.bio}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Posts Grid Section */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                {!profileUser.posts || profileUser.posts.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <p className="font-medium">No posts yet</p>
                    {isOwnProfile && (
                      <p className="text-sm mt-1">Share your first post to see it here.</p>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-3 gap-1 sm:gap-2">
                    {profileUser.posts.map((post) => (
                      <div
                        key={post._id}
                        role="button"
                        tabIndex={0}
                        className="aspect-square bg-gray-100 dark:bg-gray-700 overflow-hidden cursor-pointer hover:opacity-90 transition rounded-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
                      >
                        {post.image ? (
                          <img
                            src={post.image}
                            alt={post.caption || "Profile post"}
                            loading="lazy"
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
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default Profile;