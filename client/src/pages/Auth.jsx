import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Briefcase, Eye, EyeOff, AlertCircle, X, Check } from "lucide-react";
import toast from "react-hot-toast";

const SAMPLE_ROWS = [
  { company: "Stripe", role: "Full Stack Engineer", status: "Interview", badge: "badge-interview", meta: "Thu, 2:00 PM" },
  { company: "Linear", role: "Frontend Engineer", status: "Assessment", badge: "badge-oa", meta: "Due in 3 days" },
  { company: "Datadog", role: "Staff Software Engineer", status: "Offer", badge: "badge-offer", meta: "$195k + equity" },
  { company: "Vercel", role: "Product Engineer", status: "Applied", badge: "badge-applied", meta: "May 12" }
];

const Auth = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { login, register, loginWithGoogle, demoLogin, isAuthenticated } = useAuth();

  const isLogin = location.pathname !== "/register";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [showGoogleHelp, setShowGoogleHelp] = useState(false);
  const googleBtnRef = useRef(null);

  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const hasGoogleClient = Boolean(googleClientId && googleClientId !== "YOUR_GOOGLE_CLIENT_ID");

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || "/";
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  useEffect(() => {
    if (!hasGoogleClient || !window.google?.accounts?.id || !googleBtnRef.current) return;
    try {
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: async (response) => {
          if (response.credential) {
            setLoading(true);
            await loginWithGoogle(response.credential);
            setLoading(false);
          }
        }
      });

      googleBtnRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        text: "continue_with",
        shape: "rectangular",
        width: Math.min(360, googleBtnRef.current.offsetWidth || 340)
      });
    } catch (err) {
      console.warn("Google Sign-In init error:", err);
    }
  }, [hasGoogleClient, googleClientId, isLogin, loginWithGoogle]);

  const switchMode = (toLogin) => {
    navigate(toLogin ? "/login" : "/register", { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    if (isLogin) {
      const res = await login(email, password);
      if (res.success) navigate("/");
    } else {
      if (!name.trim()) {
        toast.error("Please enter your full name");
        setLoading(false);
        return;
      }
      const res = await register(name, email, password);
      if (res.success) navigate("/");
    }
    setLoading(false);
  };

  const handleDemo = async () => {
    setLoading(true);
    const res = await demoLogin();
    if (res.success) navigate("/");
    setLoading(false);
  };

  return (
    <div
      className="min-h-screen grid grid-cols-1 lg:grid-cols-12"
      style={{ backgroundColor: "var(--bg-canvas)", color: "var(--text-primary)" }}
    >
      {/* Left deep navy panel */}
      <div
        className="hidden lg:flex lg:col-span-6 xl:col-span-7 flex-col justify-between p-12 xl:p-16 text-white"
        style={{ backgroundColor: "var(--bg-sidebar)" }}
      >
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#1E5EFF", color: "#FFFFFF" }}
          >
            <Briefcase size={15} strokeWidth={2.2} />
          </div>
          <span className="font-display text-[17px] font-bold tracking-tight">JobTracker</span>
        </div>

        <div className="max-w-lg my-auto py-12">
          <h1 className="font-display text-[40px] xl:text-[46px] leading-[1.1] font-bold tracking-[-0.03em] text-white">
            Keep your entire job search organized.
          </h1>
          <p className="mt-5 text-[15px] leading-relaxed text-slate-300">
            Track every role from wishlist to offer, manage upcoming interviews on a calendar,
            and check how your resume matches each posting.
          </p>

          {/* Clean white preview card contrasting against navy */}
          <div
            className="mt-10 rounded-xl bg-white overflow-hidden"
            style={{
              color: "var(--text-primary)",
              boxShadow: "0 24px 60px -16px rgba(0, 0, 0, 0.45)"
            }}
          >
            <div
              className="px-4 py-2.5 border-b flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider"
              style={{
                borderColor: "var(--border)",
                color: "var(--text-muted)",
                backgroundColor: "var(--bg-subtle)"
              }}
            >
              <span>Active pipeline</span>
              <span className="tabular-nums">4 roles</span>
            </div>
            <div className="divide-y" style={{ borderColor: "var(--border)" }}>
              {SAMPLE_ROWS.map((row) => (
                <div
                  key={row.company}
                  className="px-4 py-3 flex items-center justify-between gap-3"
                  style={{ borderColor: "var(--border)" }}
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-semibold truncate" style={{ color: "var(--text-primary)" }}>
                      {row.role}
                    </p>
                    <p className="text-[12px]" style={{ color: "var(--text-muted)" }}>
                      {row.company}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[12px] tabular-nums hidden sm:inline" style={{ color: "var(--text-muted)" }}>
                      {row.meta}
                    </span>
                    <span className={`jt-badge ${row.badge}`}>{row.status}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[12px] text-slate-300">
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-blue-400" />
            Board &amp; table views
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-blue-400" />
            Interview calendar
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-blue-400" />
            PDF resume scoring
          </span>
          <span className="flex items-center gap-1.5">
            <Check size={14} className="text-blue-400" />
            CSV export
          </span>
        </div>
      </div>

      {/* Right form panel */}
      <div className="lg:col-span-6 xl:col-span-5 flex flex-col justify-between p-6 sm:p-10 bg-white">
        <div className="flex items-center gap-2 lg:hidden">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center"
            style={{ backgroundColor: "#1E5EFF", color: "#FFFFFF" }}
          >
            <Briefcase size={14} strokeWidth={2.2} />
          </div>
          <span className="font-display text-[16px] font-bold tracking-tight">JobTracker</span>
        </div>
        <div className="hidden lg:block" />

        <div className="w-full max-w-sm mx-auto my-12">
          <h2
            className="font-display text-[28px] leading-tight font-bold"
            style={{ color: "var(--text-primary)" }}
          >
            {isLogin ? "Sign in" : "Create your account"}
          </h2>
          <p className="mt-1.5 text-[13px]" style={{ color: "var(--text-secondary)" }}>
            {isLogin
              ? "Welcome back. Enter your details to continue."
              : "Start tracking your applications in under a minute."}
          </p>

          <form onSubmit={handleSubmit} className="mt-7 space-y-4">
            {!isLogin && (
              <div>
                <label htmlFor="auth-name" className="jt-label">
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="jt-input py-2.5"
                />
              </div>
            )}

            <div>
              <label htmlFor="auth-email" className="jt-label">
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="jt-input py-2.5"
              />
            </div>

            <div>
              <label htmlFor="auth-password" className="jt-label">
                Password
              </label>
              <div className="relative">
                <input
                  id="auth-password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={6}
                  autoComplete={isLogin ? "current-password" : "new-password"}
                  placeholder={isLogin ? "Enter your password" : "At least 6 characters"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="jt-input py-2.5 pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded hover:bg-[var(--bg-subtle)]"
                  style={{ color: "var(--text-muted)" }}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="jt-btn-primary w-full py-2.5 mt-1"
            >
              {loading ? "Please wait…" : isLogin ? "Sign in" : "Create account"}
            </button>
          </form>

          <div className="relative my-6 flex items-center">
            <div className="flex-1 border-t" style={{ borderColor: "var(--border)" }} />
            <span className="px-3 text-[12px]" style={{ color: "var(--text-muted)" }}>
              or
            </span>
            <div className="flex-1 border-t" style={{ borderColor: "var(--border)" }} />
          </div>

          <div className="space-y-2.5">
            {hasGoogleClient ? (
              <div ref={googleBtnRef} className="w-full flex justify-center min-h-[40px]" />
            ) : (
              <button
                type="button"
                onClick={() => setShowGoogleHelp(true)}
                className="jt-btn-secondary w-full py-2.5"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                </svg>
                <span>Continue with Google</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleDemo}
              disabled={loading}
              className="jt-btn-secondary w-full py-2.5"
              style={{ borderStyle: "dashed", color: "var(--text-secondary)" }}
            >
              Try with sample data
            </button>
          </div>

          <p className="mt-7 text-center text-[13px]" style={{ color: "var(--text-secondary)" }}>
            {isLogin ? (
              <>
                New here?{" "}
                <button
                  type="button"
                  onClick={() => switchMode(false)}
                  className="font-semibold hover:underline underline-offset-4"
                  style={{ color: "var(--accent)" }}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  type="button"
                  onClick={() => switchMode(true)}
                  className="font-semibold hover:underline underline-offset-4"
                  style={{ color: "var(--accent)" }}
                >
                  Sign in
                </button>
              </>
            )}
          </p>
        </div>

        <p className="text-[12px] text-center lg:text-left" style={{ color: "var(--text-muted)" }}>
          Your applications stay private to your account.
        </p>
      </div>

      {/* Google OAuth setup dialog */}
      {showGoogleHelp && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ backgroundColor: "var(--bg-overlay)", backdropFilter: "blur(3px)" }}
          onClick={() => setShowGoogleHelp(false)}
        >
          <div
            className="jt-card max-w-md w-full p-6 animate-modal"
            style={{ boxShadow: "var(--shadow-lg)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <AlertCircle size={18} style={{ color: "var(--accent)" }} />
                <h3 className="text-[15px] font-semibold">Google sign-in isn&apos;t configured</h3>
              </div>
              <button
                type="button"
                onClick={() => setShowGoogleHelp(false)}
                className="p-1 rounded hover:bg-[var(--bg-subtle)]"
                style={{ color: "var(--text-muted)" }}
                aria-label="Close"
              >
                <X size={16} />
              </button>
            </div>
            <p className="mt-3 text-[13px] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
              To enable Google OAuth locally, add your OAuth Client ID to both environment files:
            </p>
            <div
              className="mt-3 p-3 rounded-lg border text-[12px] font-mono-num space-y-1.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                borderColor: "var(--border)",
                color: "var(--text-primary)"
              }}
            >
              <div>client/.env → VITE_GOOGLE_CLIENT_ID=...</div>
              <div>server/.env → GOOGLE_CLIENT_ID=...</div>
            </div>
            <p className="mt-3 text-[12px]" style={{ color: "var(--text-muted)" }}>
              You can sign in with email and password or click &ldquo;Try with sample data&rdquo; right now.
            </p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setShowGoogleHelp(false)}
                className="jt-btn-primary"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Auth;
