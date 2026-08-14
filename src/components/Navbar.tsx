import React, { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useNotifications } from "../context/NotificationContext";

const Icon = ({ name, className = "h-6 w-6" }: { name: string; className?: string }) => {
  const paths: Record<string, React.ReactNode> = {
    home: <><path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z" /><path d="M9 21v-6h6v6" /></>,
    search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
    create: <><rect x="3" y="3" width="18" height="18" rx="5" /><path d="M12 8v8M8 12h8" /></>,
    bookmark: <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4Z" />,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></>,
    moon: <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" /></>,
  };

  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {paths[name]}
    </svg>
  );
};

const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const location = useLocation();

  const [searchQuery, setSearchQuery] = useState<string>("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [showDropdown, setShowDropdown] = useState<boolean>(false);
  const [searching, setSearching] = useState<boolean>(false);
  const [showNotifDropdown, setShowNotifDropdown] = useState<boolean>(false);

  const searchContainerRef = useRef<HTMLDivElement>(null);
  const notifContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const response = await API.get(`/users/search?query=${encodeURIComponent(searchQuery.trim())}`);
        const results = response.data.users || response.data;
        setSearchResults(results);
        setShowDropdown(true);
      } catch (err) {
        console.error("User search failed:", err);
        setSearchResults([]);
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    const handleClickOutsideSearch = (event: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutsideSearch);
    return () => document.removeEventListener("mousedown", handleClickOutsideSearch);
  }, []);

  useEffect(() => {
    const handleClickOutsideNotif = (event: MouseEvent) => {
      if (notifContainerRef.current && !notifContainerRef.current.contains(event.target as Node)) {
        setShowNotifDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutsideNotif);
    return () => document.removeEventListener("mousedown", handleClickOutsideNotif);
  }, []);

  const handleResultClick = (username: string) => {
    navigate(`/profile/${username}`);
    setSearchQuery("");
    setSearchResults([]);
    setShowDropdown(false);
  };

  const handleNotifToggle = () => {
    if (!showNotifDropdown) markAllAsRead();
    setShowNotifDropdown((prev) => !prev);
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login");
    } catch (err) {
      console.error("Logout failed:", err);
    }
  };

  const itemClass = (active = false) =>
    `flex w-full items-center gap-4 rounded-xl px-3 py-3 text-sm transition hover:bg-gray-100 dark:hover:bg-white/10 ${
      active
        ? "font-bold text-gray-900 dark:text-white"
        : "font-medium text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
    }`;

  return (
    <nav className="sticky top-0 z-30 flex h-screen w-60 min-w-60 flex-col border-r border-gray-200 dark:border-gray-900 bg-white dark:bg-black px-3 py-7 text-gray-900 dark:text-white transition-colors duration-200">
      <Link to="/" className="mb-10 px-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
        Instagram
      </Link>

      {user && (
        <div className="flex min-h-0 flex-1 flex-col">
          <div className="space-y-2">
            <Link to="/" className={itemClass(location.pathname === "/")}><Icon name="home" />Home</Link>

            <div ref={searchContainerRef} className="relative">
              <div className="flex items-center gap-4 rounded-xl px-3 py-3 text-sm font-medium text-gray-700 dark:text-gray-300 transition focus-within:bg-gray-100 dark:focus-within:bg-white/10 focus-within:text-gray-900 dark:focus-within:text-white">
                <Icon name="search" />
                <input
                  type="text"
                  placeholder="Search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => {
                    if (searchQuery.trim() && searchResults.length > 0) setShowDropdown(true);
                  }}
                  className="min-w-0 flex-1 bg-transparent text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 outline-none"
                />
              </div>

              {showDropdown && (
                <div className="absolute left-0 top-full z-40 mt-1 w-72 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 py-1 shadow-xl">
                  {searching ? (
                    <div className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">Searching...</div>
                  ) : searchResults.length === 0 ? (
                    <div className="px-4 py-3 text-center text-xs font-medium text-gray-500 dark:text-gray-400">No users found</div>
                  ) : (
                    searchResults.map((userItem) => (
                      <div key={userItem._id} onClick={() => handleResultClick(userItem.username)} className="flex cursor-pointer items-center gap-3 border-b border-gray-100 dark:border-gray-900 px-4 py-2 transition last:border-none hover:bg-gray-100 dark:hover:bg-white/10">
                        {userItem.profilePicture ? <img src={userItem.profilePicture} alt={userItem.username} className="h-8 w-8 rounded-full object-cover" /> : <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-xs font-bold uppercase text-gray-600 dark:text-gray-300">{userItem.username?.[0] || "U"}</div>}
                        <div className="flex min-w-0 flex-col text-left"><span className="truncate text-xs font-bold text-gray-900 dark:text-white">{userItem.username}</span><span className="truncate text-xs text-gray-500 dark:text-gray-400">{userItem.fullName}</span></div>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>

            <Link to="/create" className={itemClass(location.pathname === "/create")}><Icon name="create" />Create</Link>
            <Link to="/saved" className={itemClass(location.pathname === "/saved")}><Icon name="bookmark" />Saved</Link>

            <div ref={notifContainerRef} className="relative">
              <button onClick={handleNotifToggle} className={itemClass(false)} title="Notifications">
                <span className="relative"><Icon name="bell" />{unreadCount > 0 && <span className="absolute -right-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full border-2 border-white dark:border-black bg-red-500 px-1 text-[10px] font-bold leading-none text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}</span>
                Notifications
              </button>

              {showNotifDropdown && (
                <div className="absolute left-0 top-full z-40 mt-1 max-h-96 w-72 overflow-y-auto rounded-xl border border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-950 py-1 shadow-xl">
                  <div className="border-b border-gray-200 dark:border-gray-800 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-gray-700 dark:text-white">Notifications</div>
                  {notifications.length === 0 ? <div className="px-4 py-4 text-center text-xs font-medium text-gray-500 dark:text-gray-400">No notifications yet</div> : notifications.map((notif) => {
                    const senderName = notif.sender?.username || "Someone";
                    return <div key={notif._id} className={`flex cursor-pointer items-center gap-2.5 border-b border-gray-100 dark:border-gray-900 px-3 py-2.5 text-xs leading-snug transition last:border-none hover:bg-gray-100 dark:hover:bg-white/10 ${!notif.read ? "bg-blue-50/50 dark:bg-white/10 font-medium" : ""}`} onClick={() => { setShowNotifDropdown(false); if (notif.sender?.username) navigate(`/profile/${notif.sender.username}`); }}>
                      {notif.sender?.profilePicture ? <img src={notif.sender.profilePicture} alt={senderName} className="h-7 w-7 flex-shrink-0 rounded-full object-cover" /> : <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-[10px] font-bold uppercase text-gray-600 dark:text-gray-300">{senderName[0] || "U"}</div>}
                      <div className="flex-1 text-gray-700 dark:text-gray-300"><span className="mr-1 font-bold text-gray-900 dark:text-white">{senderName}</span>{notif.type === "like" && "liked your post"}{notif.type === "comment" && "commented on your post"}{notif.type === "follow" && "started following you"}</div>
                    </div>;
                  })}
                </div>
              )}
            </div>

            <Link to={`/profile/${user.username}`} className={itemClass(location.pathname === `/profile/${user.username}`)}>
              {user.profilePicture ? <img src={user.profilePicture} alt={user.username} className="h-6 w-6 rounded-full object-cover" /> : <div className="flex h-6 w-6 items-center justify-center rounded-full bg-gray-200 dark:bg-gray-700 text-[10px] font-bold uppercase text-gray-600 dark:text-gray-300">{user.username?.[0] || "U"}</div>}
              Profile
            </Link>
          </div>

          <div className="mt-auto space-y-2 pt-8">
            <button onClick={toggleTheme} className={itemClass(false)} title={theme === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"}><Icon name={theme === "light" ? "moon" : "sun"} />{theme === "light" ? "Dark mode" : "Light mode"}</button>
            <button onClick={handleLogout} className="flex w-full items-center rounded-xl px-3 py-3 text-sm font-medium text-red-500 dark:text-red-400 transition hover:bg-red-50 dark:hover:bg-white/10 hover:text-red-600 dark:hover:text-red-300">Logout</button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
