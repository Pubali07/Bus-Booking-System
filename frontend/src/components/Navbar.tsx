import { useState, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { assets, menuLinks } from "../assets/assets";

const navIcons: Record<string, string> = {
  Home: assets.dashboardIcon,
  Buses: assets.listIcon,
  "My Bookings": assets.check_icon,
};
const navIconsColored: Record<string, string> = {
  Home: assets.dashboardIconColored,
  Buses: assets.listIcon,
  "My Bookings": assets.tick_icon,
};

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;

    navigate(`/buses?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
    setSearchQuery("");
  };

  const openSearch = () => {
    setSearchOpen(true);
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-4">
        <Link
          to="/"
          className="flex items-center gap-2.5 no-underline shrink-0"
        >
          <div className="w-9 h-9 rounded-xl bg-linear-to-br from-indigo-600 to-blue-400 flex items-center justify-center text-lg shadow-md shadow-indigo-200">
            🚌
          </div>
          <span className="font-extrabold text-xl text-slate-800 tracking-tight">
            Bus<span className="text-indigo-600">Book</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-1">
          {menuLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-150 no-underline
                  ${
                    active
                      ? "bg-indigo-50 text-indigo-600 font-bold"
                      : "text-slate-500 hover:bg-slate-50 hover:text-indigo-600"
                  }`}
              >
                <img
                  src={
                    active ? navIconsColored[link.name] : navIcons[link.name]
                  }
                  alt=""
                  className="w-4 h-4"
                />
                {link.name}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {searchOpen ? (
            <form
              onSubmit={handleSearch}
              className="hidden md:flex items-center gap-2 bg-white border border-indigo-300 rounded-xl px-3 py-2 shadow-sm ring-2 ring-indigo-100 transition-all"
            >
              <img
                src={assets.search_icon}
                alt=""
                className="w-4 h-4 opacity-40 shrink-0"
              />
              <input
                ref={inputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="City or route..."
                className="text-sm text-slate-700 placeholder:text-slate-300 outline-none w-36 bg-transparent font-medium"
              />
              <button type="submit" className="sr-only">
                Search
              </button>
              <button
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  setSearchQuery("");
                }}
                className="cursor-pointer border-0 bg-transparent p-0"
              >
                <img
                  src={assets.close_icon}
                  alt="Close"
                  className="w-3.5 h-3.5 opacity-30 hover:opacity-70 transition-opacity"
                />
              </button>
            </form>
          ) : (
            <button
              onClick={openSearch}
              className="hidden md:flex items-center gap-2 bg-indigo-50 border border-indigo-100 rounded-xl px-3 py-2 cursor-pointer hover:border-indigo-300 transition-colors"
            >
              <img
                src={assets.search_icon}
                alt="Search"
                className="w-4 h-4 opacity-40"
              />
              <span className="text-slate-400 text-sm">Search routes...</span>
            </button>
          )}

          <img
            src={assets.user_profile}
            alt="Profile"
            className="hidden md:block w-9 h-9 rounded-full object-cover border-2 border-indigo-100 cursor-pointer hover:border-indigo-400 transition-colors"
          />

          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden w-9 h-9 flex items-center justify-center border border-slate-200 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <img
              src={mobileOpen ? assets.close_icon : assets.menu_icon}
              alt="Menu"
              className="w-5 h-5"
            />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-6 pb-4">
          <form
            onSubmit={handleSearch}
            className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 mt-3 mb-1"
          >
            <img
              src={assets.search_icon}
              alt=""
              className="w-4 h-4 opacity-40 shrink-0"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search city or route..."
              className="flex-1 text-sm text-slate-700 placeholder:text-slate-300 outline-none bg-transparent font-medium"
            />
            <button
              type="submit"
              className="text-indigo-600 text-xs font-bold cursor-pointer border-0 bg-transparent px-1"
            >
              Go
            </button>
          </form>

          {menuLinks.map((link) => {
            const active = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center gap-3 py-3.5 border-b border-slate-100 no-underline text-sm font-medium transition-colors
                  ${active ? "text-indigo-600 font-bold" : "text-slate-700"}`}
              >
                <img
                  src={
                    active ? navIconsColored[link.name] : navIcons[link.name]
                  }
                  alt=""
                  className="w-5 h-5"
                />
                {link.name}
              </Link>
            );
          })}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
