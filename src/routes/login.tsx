import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { signIn } from "@/lib/auth";
import { LogIn, Mail, Lock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Login – TaskFlow" },
      { name: "description", content: "Sign in to your TaskFlow account." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Email and password are required");
      return;
    }
    setLoading(true);
    try {
      const loggedUser = await signIn(email.trim(), password);
      setUser(loggedUser);
      toast.success("Welcome back!");
      navigate({ to: "/" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign in failed";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page-wrapper">
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />

      <div className="auth-card-container page-enter">
        {/* Brand */}
        <div className="auth-brand">
          <div className="auth-brand-icon">
            <LogIn size={22} />
          </div>
          <h1 className="auth-brand-name">TaskFlow</h1>
        </div>

        <Card className="auth-card">
          <CardHeader className="auth-card-header">
            <CardTitle className="auth-card-title">Welcome back</CardTitle>
            <p className="auth-card-subtitle">Sign in to your account to continue</p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="auth-form">
              <div className="auth-field">
                <Label htmlFor="login-email" className="auth-label">
                  Email address
                </Label>
                <div className="auth-input-wrapper">
                  <Mail size={16} className="auth-input-icon" />
                  <Input
                    id="login-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="auth-input"
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="auth-field">
                <Label htmlFor="login-password" className="auth-label">
                  Password
                </Label>
                <div className="auth-input-wrapper">
                  <Lock size={16} className="auth-input-icon" />
                  <Input
                    id="login-password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="auth-input"
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              <Button
                id="login-submit"
                type="submit"
                disabled={loading}
                className="auth-submit-btn"
              >
                {loading ? (
                  <span className="auth-spinner" />
                ) : (
                  <>
                    <LogIn size={16} />
                    Sign In
                  </>
                )}
              </Button>
            </form>

            <p className="auth-switch-text">
              Don't have an account?{" "}
              <Link to="/signup" className="auth-switch-link">
                Create one
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
