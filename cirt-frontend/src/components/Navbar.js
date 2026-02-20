import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect, useRef } from "react";
import { LuMenu, LuX, LuShieldCheck, LuUser, LuLogOut, LuLayoutDashboard, LuSun, LuMoon, LuChevronDown } from "react-icons/lu";
import { Button } from "./ui/Button";
import { useAuth } from "../context/AuthContext";

function Navbar() {
  const { user, logout } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    if (localStorage.getItem("theme") === "dark") {
      document.documentElement.classList.add("dark");
      setTheme("dark");
    } else {
      document.documentElement.classList.remove("dark");
      setTheme("light");
    }
  }, []);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    localStorage.setItem("theme", newTheme);
    if (newTheme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  };

  const getDashboardLink = () => {
    if (!user) return "/";
    if (user.role === "ADMIN") return "/admin";
    if (user.role === "EMPLOYEE") return "/employee";
    return "/user";
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4 md:px-8">
        {/* Logo */}
        <Link to="/" className="flex items-center space-x-2">
          <LuShieldCheck className="h-6 w-6 text-primary" />
          <span className="text-xl font-bold tracking-tight">CIRT</span>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden md:flex items-center space-x-4">
          {!user ? (
            <>
              <Link to="/login/professional">
                <Button variant="ghost" className="text-slate-600 dark:text-slate-300">Professional Portal</Button>
              </Link>
              <Link to="/login/user">
                <Button size="sm">Log In</Button>
              </Link>
            </>
          ) : (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <LuUser className="h-5 w-5" />
                </div>
                <span className="text-sm font-medium hidden lg:block">{user.name || "User"}</span>
                <LuChevronDown className={`h - 4 w - 4 text - slate - 500 transition - transform ${dropdownOpen ? "rotate-180" : ""} `} />
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-slate-900 rounded-md shadow-lg border border-slate-200 dark:border-slate-800 py-1 animation-fade-in origin-top-right">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800">
                    <p className="text-sm font-medium truncate">{user.name || "User"}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.role}</p>
                  </div>
                  <Link to={getDashboardLink()} onClick={() => setDropdownOpen(false)} className="flex items-center gap-2 px-4 py-2 text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 w-full text-left">
                    <LuLayoutDashboard className="h-4 w-4" /> Dashboard
                  </Link>
                  <button onClick={() => { logout(); setDropdownOpen(false); }} className="flex items-center gap-2 px-4 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 w-full text-left">
                    <LuLogOut className="h-4 w-4" /> Logout
                  </button>
                </div>
              )}
            </div>
          )}
          <Button variant="ghost" size="icon" onClick={toggleTheme} className="ml-2">
            {theme === "light" ? <LuMoon className="h-4 w-4" /> : <LuSun className="h-4 w-4" />}
          </Button>
        </div>

        {/* Mobile Menu Button */}
        <button
          className="md:hidden p-2 text-muted-foreground hover:text-foreground"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? <LuX className="h-6 w-6" /> : <LuMenu className="h-6 w-6" />}
        </button>
      </div>

      {/* Mobile Navigation */}
      {isOpen && (
        <div className="md:hidden border-t bg-background p-4 space-y-4 shadow-lg animate-in slide-in-from-top-5">
          {!user ? (
            <div className="space-y-2">
              <Link to="/login/professional" onClick={() => setIsOpen(false)}>
                <Button variant="outline" className="w-full justify-start">Professional Portal</Button>
              </Link>
              <Link to="/login/user" onClick={() => setIsOpen(false)}>
                <Button className="w-full justify-start">Citizen Login</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center gap-3 px-2 py-2 mb-2 bg-slate-50 dark:bg-slate-800 rounded-lg">
                <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                  <LuUser className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-medium">{user.name || "User"}</p>
                  <p className="text-xs text-muted-foreground">{user.role}</p>
                </div>
              </div>
              <Link to={getDashboardLink()} onClick={() => setIsOpen(false)}>
                <Button variant="ghost" className="w-full justify-start gap-2">
                  <LuLayoutDashboard className="h-4 w-4" /> Dashboard
                </Button>
              </Link>
              <Button onClick={() => { logout(); setIsOpen(false); }} variant="destructive" className="w-full justify-start gap-2">
                <LuLogOut className="h-4 w-4" /> Logout
              </Button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
