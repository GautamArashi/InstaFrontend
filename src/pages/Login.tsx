import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Heart, ChevronLeft } from "lucide-react";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await login({ email, password });
      navigate("/");
    } catch (err: any) {
      const message =
        err.response?.data?.message || "Login failed. Please check your credentials.";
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
        <div className="text-center mb-12 max-w-md">
          <h1 className="text-4xl font-semibold leading-snug">
            See everyday moments from your{" "}
            <span className="bg-gradient-to-r from-orange-400 to-pink-500 bg-clip-text text-transparent">
              close friends
            </span>
            .
          </h1>
        </div>

        {/* Phone mockup stack */}
       {/* Phone mockup stack */}
<div className="relative w-72 h-96">

  {/* Left Phone */}
  <div className="absolute left-0 top-10 w-40 h-64 rounded-2xl bg-gray-800 shadow-xl rotate-[-8deg] overflow-hidden">
    <img
      src="https://template.canva.com/EAGmFWqmdcg/1/0/640w-WD0kbxrLVQY.jpg"
      alt="Instagram Preview 1"
      className="w-full h-full object-cover"
    />
  </div>

  {/* Right Phone */}
  <div className="absolute right-0 top-6 w-40 h-64 rounded-2xl bg-emerald-800 shadow-xl rotate-[8deg] overflow-hidden">
    <img
      src="https://tse4.mm.bing.net/th/id/OIP.b4oSiCyB1ZpyLCmaEg2n0QAAAA?r=0&pid=Api&P=0&h=180"
      alt="Instagram Preview 2"
      className="w-full h-full object-cover"
    />
  </div>

  {/* Center Phone */}
  <div className="absolute left-1/2 -translate-x-1/2 top-0 w-44 h-72 rounded-2xl bg-amber-800 shadow-2xl overflow-hidden">
    <img
      src="https://cdn.textstudio.com/output/studio/template/preview/stamped/y/v/b/i/2caibvy.webp"
      alt="Instagram Preview 3"
      className="w-full h-full object-cover"
    />

    {/* Bottom line */}
    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 w-32 h-2 rounded-full border border-white/70" />

    {/* Heart */}
    <Heart
      className="absolute bottom-8 right-4 w-5 h-5 text-white/90"
      fill="white"
    />
  </div>

  {/* Floating Heart */}
  <div className="absolute -left-6 bottom-2">
    <Heart
      className="w-8 h-8 text-pink-500"
      fill="currentColor"
    />
  </div>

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

          <h2 className="text-2xl font-bold mb-6">Log into Instagram</h2>

          {error && (
            <div className="mb-4 text-sm text-red-400 bg-red-950/40 border border-red-900/50 rounded p-2 text-center font-medium">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              placeholder="Mobile number, username or email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-4 py-3 text-sm bg-transparent border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-gray-400 transition"
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-4 py-3 text-sm bg-transparent border border-gray-600 rounded-md text-white placeholder-gray-400 focus:outline-none focus:border-gray-400 transition"
            />

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600/60 hover:bg-blue-600 active:bg-blue-700 text-white font-semibold py-3 px-4 rounded-md text-sm disabled:opacity-50 disabled:cursor-not-allowed transition mt-2"
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>

          <div className="text-center mt-5">
            <Link to="/forgot-password" className="text-sm text-white hover:underline">
              Forgot password?
            </Link>
          </div>

          <div className="text-center mt-8 text-sm">
            <span className="text-gray-400">Don't have an account? </span>
            <Link to="/signup" className="text-blue-400 font-semibold hover:underline">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;