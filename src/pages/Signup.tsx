import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { ChevronLeft } from "lucide-react";

function Signup() {
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await signup({ username, email, password, fullName });
      navigate("/");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Signup failed. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-[#0a0a0f] text-white">
      {/* LEFT PANEL */}
      <div className="hidden md:flex flex-col justify-center items-center w-1/2 relative px-10">
        {/* Logo */}
        <div className="absolute top-10 left-10">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 flex items-center justify-center shadow-lg">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              className="w-8 h-8 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Instagram outline */}
              <rect x="3" y="3" width="18" height="18" rx="5" />
              {/* Camera lens */}
              <circle cx="12" cy="12" r="4" />
              {/* Top-right dot */}
              <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
            </svg>
          </div>
        </div>

        {/* Heading */}
        <div className="text-center mb-8 max-w-md">
          <h1 className="text-4xl font-semibold leading-snug">
            See everyday moments from your{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">
              close friends
            </span>
            .
          </h1>
        </div>

        {/* Phone mockup stack */}
        <div className="relative w-80 max-w-full flex items-center justify-center">
          <img
            src="/instagram-hero.jpg"
            alt="Instagram Moments"
            className="w-full h-auto max-h-[420px] object-contain drop-shadow-2xl rounded-2xl"
          />
        </div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex flex-col justify-center w-full md:w-1/2 px-6 sm:px-16 lg:px-24 bg-[#111116] border-l border-white/10">
        <div className="w-full max-w-sm mx-auto">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-300 hover:text-white mb-8 text-sm"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <h2 className="text-2xl font-bold mb-1">Sign up</h2>
          <p className="text-sm text-gray-400 mb-6">
            Sign up to see photos and videos from your friends.
          </p>

          {error && (
            <div className="mb-4 text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded p-2 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="w-full px-4 py-3 text-sm bg-transparent border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-gray-400 transition"
            />

            <input
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              className="w-full px-4 py-3 text-sm bg-transparent border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-gray-400 transition"
            />

            <input
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 text-sm bg-transparent border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-gray-400 transition"
            />

            <input
              type="password"
              placeholder="Password (min 6 chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
              className="w-full px-4 py-3 text-sm bg-transparent border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-gray-400 transition"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600/60 hover:bg-blue-600 active:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed transition mt-2 cursor-pointer"
            >
              {loading ? "Signing up..." : "Sign up"}
            </button>
          </form>

          <div className="text-center mt-8 text-sm">
            <span className="text-gray-400">Have an account? </span>
            <Link to="/login" className="text-blue-400 font-semibold hover:underline">
              Log in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Signup;