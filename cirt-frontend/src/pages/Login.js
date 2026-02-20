import { useState, useEffect } from "react";
import { useNavigate, Link, useParams } from "react-router-dom";
import { LuUser, LuLock, LuEye, LuEyeOff, LuShield, LuBriefcase } from "react-icons/lu";
import { Button } from "../components/ui/Button";
import { Input } from "../components/ui/Input";
import { Label } from "../components/ui/Label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "../components/ui/Card";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { type } = useParams(); // 'user' or 'professional'
  const { login } = useAuth();
  const navigate = useNavigate();

  const [role, setRole] = useState("USER"); // Default to USER
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Initialize Role based on URL param
  useEffect(() => {
    if (type === "professional") {
      setRole("EMPLOYEE"); // Default pro role
    } else {
      setRole("USER");
    }
  }, [type]);

  const handleLogin = (e) => {
    e.preventDefault();

    if (!username || !password) {
      toast.error("Please enter both username and password.");
      return;
    }

    setLoading(true);
    const authHeaders = "Basic " + btoa(username + ":" + password);

    fetch("http://localhost:8080/api/auth/login", {
      method: "POST",
      headers: {
        "Authorization": authHeaders
      }
    })
      .then(res => {
        if (res.ok) {
          return res.text();
        } else {
          throw new Error("Invalid credentials");
        }
      })
      .then(resRole => {
        // Enforce role check
        if (type === "user" && resRole !== "USER") {
          throw new Error("Invalid portal. Please use Professional Login.");
        }
        if (type === "professional" && (resRole !== "ADMIN" && resRole !== "EMPLOYEE")) {
          throw new Error("Invalid portal. Please use Citizen Login.");
        }

        // Also ensure the selected role (if toggleable) matches the returned role if needed, 
        // though backend often returns the *actual* role. 
        // We trust the backend response `resRole` as the source of truth for the session.

        // Determine redirect path
        let path = "/user";
        if (resRole === "ADMIN") path = "/admin";
        else if (resRole === "EMPLOYEE") path = "/employee";

        login(authHeaders, resRole, username, path);
      })
      .catch(err => {
        console.error(err);
        toast.error(err.message);
        setLoading(false);
      });
  };

  const isProfessional = type === "professional";

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 p-4 transition-colors duration-500">
      <Card className="w-full max-w-sm shadow-xl bg-white/80 dark:bg-slate-900/90 backdrop-blur-md border border-white/20 dark:border-slate-700">
        <CardHeader className="space-y-1 text-center">
          <div className="flex justify-center mb-2">
            <div className="p-3 bg-primary/10 rounded-full dark:bg-primary/20">
              {isProfessional ? (
                <LuBriefcase className="h-8 w-8 text-primary dark:text-blue-400" />
              ) : (
                <LuUser className="h-8 w-8 text-primary dark:text-blue-400" />
              )}
            </div>
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isProfessional ? "Professional Portal" : "Citizen Login"}
          </CardTitle>
          <CardDescription className="text-slate-500 dark:text-slate-400">
            Enter your credentials to access your account
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            {/* Role Toggle for Professionals */}
            {isProfessional && (
              <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-1 mb-4 border border-slate-200 dark:border-slate-700">
                <button
                  type="button"
                  onClick={() => setRole("EMPLOYEE")}
                  className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === "EMPLOYEE"
                    ? "bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                >
                  Employee
                </button>
                <button
                  type="button"
                  onClick={() => setRole("ADMIN")}
                  className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${role === "ADMIN"
                    ? "bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm"
                    : "text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                >
                  Admin
                </button>
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="username" className="dark:text-slate-200">Email</Label>
              <Input
                id="username"
                type="email"
                placeholder="admin@cirt.com"
                icon={<LuUser className="h-4 w-4 dark:text-slate-400" />}
                className="dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:placeholder-slate-500"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password" className="dark:text-slate-200">Password</Label>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  icon={<LuLock className="h-4 w-4 dark:text-slate-400" />}
                  className="dark:bg-slate-800 dark:border-slate-700 dark:text-white dark:placeholder-slate-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-2.5 text-muted-foreground hover:text-foreground dark:text-slate-400 dark:hover:text-white transition-colors"
                >
                  {showPassword ? (
                    <LuEyeOff className="h-4 w-4" />
                  ) : (
                    <LuEye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
            <Button className="w-full" type="submit" disabled={loading}>
              {loading ? "Logging in..." : "Sign In"}
            </Button>
          </form>
        </CardContent>
        {!isProfessional && (
          <CardFooter className="flex flex-col space-y-2 text-center text-sm text-muted-foreground dark:text-slate-400">
            <div>
              Don't have an account?{" "}
              <Link to="/register" className="text-primary hover:text-primary/90 underline-offset-4 hover:underline dark:text-blue-400">
                Sign up
              </Link>
            </div>
            <div className="pt-2 border-t w-full border-slate-200 dark:border-slate-700">
              <Link to="/login/professional" className="text-xs text-slate-500 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-300">
                Admin / Employee Login
              </Link>
            </div>
          </CardFooter>
        )}
        {isProfessional && (
          <CardFooter className="flex justify-center text-sm">
            <Link to="/login/user" className="text-primary hover:text-primary/90 underline-offset-4 hover:underline dark:text-blue-400">
              Back to Citizen Login
            </Link>
          </CardFooter>
        )}
      </Card>
    </div>
  );
}

export default Login;
