import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import API from "../api/axios";
import Navbar from "../components/Navbar";
import SuggestedUsers from "../components/SuggestedUsers";
import { useAuth } from "../context/AuthContext";
import type { Post, Comment } from "../types";
import {
  Heart,
  Bookmark,
  MessageCircle,
  Send,
  Trash2,
  MoreHorizontal,
  ImageOff,
  Users,
} from "lucide-react";

function Feed() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [commentsMap, setCommentsMap] = useState<Record<string, Comment[]>>({});
  const [commentsLoading, setCommentsLoading] = useState<string | null>(null);

  const [newCommentText, setNewCommentText] = useState<Record<string, string>>({});
  const [submittingComment, setSubmittingComment] = useState<string | null>(null);

  const [savedPostIds, setSavedPostIds] = useState<string[]>([]);

  // purely visual: which post's "..." menu is open, and which post's heart
  // just got tapped (drives the pop animation)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [pulsingLikeId, setPulsingLikeId] = useState<string | null>(null);

  const { user } = useAuth();

  useEffect(() => {
    const fetchFeed = async () => {
      try {
        const response = await API.get("/posts/feed");
        setPosts(response.data.posts);
      } catch (err: any) {
        setError("Failed to load feed");
      } finally {
        setLoading(false);
      }
    };

    const fetchSavedPosts = async () => {
      try {
        const response = await API.get("/posts/saved");
        const savedList = response.data.savedPosts || response.data;
        if (Array.isArray(savedList)) {
          setSavedPostIds(savedList.map((p: any) => p._id || p));
        }
      } catch (err) {
        console.error("Failed to fetch saved posts:", err);
      }
    };

    if (user) {
      fetchFeed();
      fetchSavedPosts();
    }
  }, [user]);

  const handleLike = async (postId: string) => {
    if (!user) return;

    // trigger the little pop animation regardless of outcome
    setPulsingLikeId(postId);
    setTimeout(() => setPulsingLikeId(null), 300);

    try {
      const response = await API.put(`/posts/like/${postId}`);
      const { liked } = response.data;

      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post._id === postId) {
            const isCurrentlyLiked = post.likes.includes(user._id);
            let updatedLikes = [...post.likes];

            if (liked && !isCurrentlyLiked) {
              updatedLikes.push(user._id);
            } else if (!liked && isCurrentlyLiked) {
              updatedLikes = updatedLikes.filter((id) => id !== user._id);
            }

            return { ...post, likes: updatedLikes };
          }
          return post;
        })
      );
    } catch (err) {
      console.error("Failed to toggle like:", err);
    }
  };

  const handleSavePost = async (postId: string) => {
    if (!user) return;

    try {
      const response = await API.put(`/posts/save/${postId}`);
      const { saved } = response.data;

      setSavedPostIds((prev) =>
        saved ? [...prev, postId] : prev.filter((id) => id !== postId)
      );
    } catch (err) {
      console.error("Failed to toggle save post:", err);
    }
  };

  const toggleComments = async (postId: string) => {
    if (expandedPostId === postId) {
      setExpandedPostId(null);
      return;
    }

    setExpandedPostId(postId);

    if (!commentsMap[postId]) {
      setCommentsLoading(postId);
      try {
        const response = await API.get(`/comments/${postId}`);
        const fetchedComments = response.data.comments || response.data;
        setCommentsMap((prev) => ({
          ...prev,
          [postId]: fetchedComments,
        }));
      } catch (err) {
        console.error("Failed to fetch comments:", err);
      } finally {
        setCommentsLoading(null);
      }
    }
  };

  const handleAddComment = async (postId: string) => {
    const text = newCommentText[postId]?.trim();
    if (!text) return;

    setSubmittingComment(postId);

    try {
      const response = await API.post(`/comments/${postId}`, { text });
      const createdComment = response.data.comment || response.data;

      // Prepend to comments list in commentsMap
      setCommentsMap((prev) => ({
        ...prev,
        [postId]: [createdComment, ...(prev[postId] || [])],
      }));

      // Reset input field
      setNewCommentText((prev) => ({
        ...prev,
        [postId]: "",
      }));

      // Update post comments count in posts state
      setPosts((prevPosts) =>
        prevPosts.map((post) => {
          if (post._id === postId) {
            return {
              ...post,
              comments: [...post.comments, createdComment._id],
            };
          }
          return post;
        })
      );
    } catch (err) {
      console.error("Failed to add comment:", err);
    } finally {
      setSubmittingComment(null);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm("Are you sure you want to delete this post?")) return;

    try {
      await API.delete(`/posts/${postId}`);
      setPosts((prevPosts) => prevPosts.filter((post) => post._id !== postId));
    } catch (err) {
      console.error("Failed to delete post:", err);
      alert("Failed to delete post. Please try again.");
    } finally {
      setOpenMenuId(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-200">
      <Navbar />

      <div className="flex-1 overflow-y-auto">
        <main className="max-w-5xl mx-auto py-6 px-4 flex justify-center gap-8">
          {/* Left Column: Feed Content */}
          <div className="max-w-xl w-full">
            {/* Loading state: skeleton cards instead of a bare text line */}
            {loading && (
              <div className="flex flex-col gap-6">
                {[0, 1].map((i) => (
                  <div
                    key={i}
                    className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl overflow-hidden animate-pulse"
                  >
                    <div className="flex items-center gap-2 p-3.5">
                      <div className="w-9 h-9 rounded-full bg-gray-200 dark:bg-gray-700" />
                      <div className="h-3 w-24 rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                    <div className="h-80 bg-gray-200 dark:bg-gray-700" />
                    <div className="p-3.5 flex flex-col gap-2">
                      <div className="h-3 w-16 rounded bg-gray-200 dark:bg-gray-700" />
                      <div className="h-3 w-40 rounded bg-gray-200 dark:bg-gray-700" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {error && (
              <div className="flex flex-col items-center gap-2 text-center py-14 text-red-600 dark:text-red-400 font-medium bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-xl p-6">
                <ImageOff size={28} strokeWidth={1.75} />
                <span>{error}</span>
                <span className="text-xs font-normal text-red-500/80 dark:text-red-400/70">
                  Refresh the page to try again
                </span>
              </div>
            )}

            {!loading && !error && posts.length === 0 && (
              <div className="flex flex-col items-center gap-2 text-center py-16 text-gray-500 dark:text-gray-400 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-10">
                <Users size={30} strokeWidth={1.5} className="text-gray-400 dark:text-gray-500" />
                <p className="font-semibold text-gray-700 dark:text-gray-200">
                  No posts yet
                </p>
                <p className="text-sm">Follow people to see their posts here.</p>
              </div>
            )}

            {!loading && !error && posts.length > 0 && (
              <div className="flex flex-col gap-6">
                {posts.map((post) => {
                  const isLiked = user ? post.likes.includes(user._id) : false;
                  const isSaved = savedPostIds.includes(post._id);
                  const isExpanded = expandedPostId === post._id;
                  const isOwner = user && post.user?._id === user._id;
                  const isMenuOpen = openMenuId === post._id;
                  const isPulsing = pulsingLikeId === post._id;

                  return (
                    <div
                      key={post._id}
                      className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl shadow-sm hover:shadow-md overflow-hidden transition-shadow duration-200"
                    >
                      {/* Top of card */}
                      <div className="flex items-center justify-between p-3.5 border-b border-gray-100 dark:border-gray-700/50">
                        <div className="flex items-center gap-2.5">
                          <Link to={`/profile/${post.user?.username}`}>
                            {post.user?.profilePicture ? (
                              <img
                                src={post.user.profilePicture}
                                alt={post.user.username}
                                className="w-9 h-9 rounded-full object-cover ring-2 ring-offset-2 ring-offset-white dark:ring-offset-gray-800 ring-pink-500/60"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-indigo-400 to-pink-500 flex items-center justify-center text-xs font-bold text-white uppercase">
                                {post.user?.username?.[0] || "U"}
                              </div>
                            )}
                          </Link>

                          <Link
                            to={`/profile/${post.user?.username}`}
                            className="font-semibold text-sm text-gray-900 dark:text-white hover:underline"
                          >
                            {post.user?.username || "user"}
                          </Link>
                        </div>

                        {/* Owner menu: "..." button that reveals a delete option */}
                        {isOwner && (
                          <div className="relative">
                            <button
                              onClick={() =>
                                setOpenMenuId(isMenuOpen ? null : post._id)
                              }
                              className="p-1.5 rounded-full text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-700/60 transition cursor-pointer"
                              title="Post options"
                            >
                              <MoreHorizontal size={18} />
                            </button>

                            {isMenuOpen && (
                              <div className="absolute right-0 mt-1 w-40 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg overflow-hidden z-10">
                                <button
                                  onClick={() => handleDeletePost(post._id)}
                                  className="flex items-center gap-2 w-full px-3.5 py-2.5 text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer"
                                >
                                  <Trash2 size={15} />
                                  Delete post
                                </button>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Post Image (double-click to like, Instagram-style) */}
                      <div className="bg-black flex items-center justify-center">
                        <img
                          src={post.image}
                          alt={post.caption || "Post"}
                          onDoubleClick={() => handleLike(post._id)}
                          className="w-full object-cover max-h-[500px] select-none"
                        />
                      </div>

                      {/* Below Image Padding Area */}
                      <div className="p-3.5 flex flex-col gap-2">
                        {/* Action Bar (Like, Comment, Save Buttons) */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <button
                              onClick={() => handleLike(post._id)}
                              className={`flex items-center gap-1.5 text-sm font-semibold cursor-pointer transition ${
                                isLiked
                                  ? "text-red-500 hover:text-red-600"
                                  : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                              }`}
                            >
                              <Heart
                                size={20}
                                className={`transition-transform duration-200 ${
                                  isPulsing ? "scale-125" : "scale-100"
                                }`}
                                fill={isLiked ? "currentColor" : "none"}
                                strokeWidth={isLiked ? 0 : 2}
                              />
                              <span>{isLiked ? "Liked" : "Like"}</span>
                            </button>

                            <button
                              onClick={() => toggleComments(post._id)}
                              className="flex items-center gap-1.5 text-sm font-semibold text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white cursor-pointer transition"
                            >
                              <MessageCircle size={19} />
                              <span>Comment</span>
                            </button>
                          </div>

                          {/* Bookmark / Save Button */}
                          <button
                            onClick={() => handleSavePost(post._id)}
                            className={`flex items-center gap-1.5 text-sm font-semibold cursor-pointer transition ${
                              isSaved
                                ? "text-blue-500 dark:text-blue-400 hover:text-blue-600"
                                : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                            }`}
                          >
                            <Bookmark
                              size={18}
                              fill={isSaved ? "currentColor" : "none"}
                              strokeWidth={isSaved ? 0 : 2}
                            />
                            <span>{isSaved ? "Saved" : "Save"}</span>
                          </button>
                        </div>

                        {/* Likes Count */}
                        <div className="text-sm text-gray-900 dark:text-white font-semibold">
                          {post.likes?.length || 0} likes
                        </div>

                        {/* Caption */}
                        {post.caption && (
                          <div className="text-sm text-gray-900 dark:text-gray-100 leading-snug">
                            <b className="mr-1 text-gray-900 dark:text-white">
                              {post.user?.username}
                            </b>
                            <span>{post.caption}</span>
                          </div>
                        )}

                        {/* Comments Toggle */}
                        <button
                          onClick={() => toggleComments(post._id)}
                          className="text-xs text-gray-500 dark:text-gray-400 font-medium cursor-pointer hover:underline text-left"
                        >
                          {isExpanded
                            ? "Hide comments"
                            : post.comments?.length
                            ? `View all ${post.comments.length} comments`
                            : "View comments"}
                        </button>

                        {/* Comments Section */}
                        {isExpanded && (
                          <div className="mt-1 pt-2.5 border-t border-gray-100 dark:border-gray-700/50 flex flex-col gap-2.5">
                            {commentsLoading === post._id ? (
                              <div className="flex flex-col gap-2">
                                {[0, 1].map((i) => (
                                  <div key={i} className="flex items-center gap-2 animate-pulse">
                                    <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700" />
                                    <div className="h-2.5 w-32 rounded bg-gray-200 dark:bg-gray-700" />
                                  </div>
                                ))}
                              </div>
                            ) : commentsMap[post._id] &&
                              commentsMap[post._id].length > 0 ? (
                              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                                {commentsMap[post._id].map((comment) => (
                                  <div
                                    key={comment._id}
                                    className="flex items-start gap-2 text-xs text-gray-900 dark:text-gray-200 leading-snug"
                                  >
                                    {comment.user?.profilePicture ? (
                                      <img
                                        src={comment.user.profilePicture}
                                        alt={comment.user.username}
                                        className="w-5 h-5 rounded-full object-cover mt-0.5 shrink-0"
                                      />
                                    ) : (
                                      <div className="w-5 h-5 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center text-[9px] font-bold text-gray-500 dark:text-gray-300 uppercase mt-0.5 shrink-0">
                                        {comment.user?.username?.[0] || "U"}
                                      </div>
                                    )}
                                    <div>
                                      <b className="mr-1.5 text-gray-900 dark:text-white">
                                        {comment.user?.username}
                                      </b>
                                      <span>{comment.text}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 text-xs text-gray-400 dark:text-gray-500">
                                <MessageCircle size={14} />
                                No comments yet — say something first
                              </div>
                            )}

                            {/* Add Comment Input Form */}
                            <form
                              onSubmit={(e) => {
                                e.preventDefault();
                                handleAddComment(post._id);
                              }}
                              className="flex items-center gap-2 pt-2.5 border-t border-gray-100 dark:border-gray-700/50 mt-0.5"
                            >
                              <input
                                type="text"
                                placeholder="Add a comment..."
                                value={newCommentText[post._id] || ""}
                                onChange={(e) =>
                                  setNewCommentText((prev) => ({
                                    ...prev,
                                    [post._id]: e.target.value,
                                  }))
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    handleAddComment(post._id);
                                  }
                                }}
                                className="flex-1 text-xs bg-transparent border-none focus:outline-none text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 py-1"
                              />
                              <button
                                type="submit"
                                disabled={
                                  !newCommentText[post._id]?.trim() ||
                                  submittingComment === post._id
                                }
                                className="flex items-center gap-1 text-xs font-semibold text-blue-500 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 disabled:text-gray-300 dark:disabled:text-gray-600 disabled:cursor-not-allowed transition cursor-pointer"
                              >
                                {submittingComment === post._id ? (
                                  "Posting..."
                                ) : (
                                  <>
                                    <Send size={13} />
                                    Post
                                  </>
                                )}
                              </button>
                            </form>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right Column: Suggested Users Sidebar (Desktop Only) */}
          <div className="hidden lg:block w-80 shrink-0">
            <div className="sticky top-20">
              <SuggestedUsers />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}

export default Feed;