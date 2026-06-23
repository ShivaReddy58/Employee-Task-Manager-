import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { signUp } from "@/lib/auth";
import { UserPlus, Mail, Lock, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Sign Up – TaskFlow" },
      { name: "description", content: "Create your TaskFlow account." },
    ],
  }),
  component: SignUpPage,
});

function SignUpPage() {
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password) {
      toast.error("All fields are required");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirm) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      const registered = await signUp(email.trim(), password, name.trim());
      setUser(registered);
      toast.success("Welcome to TaskFlow!");
      navigate({ to: "/" });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign up failed";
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
            <UserPlus size={22} />
          </div>
          <h1 className="auth-brand-name">TaskFlow</h1>
        </div>

        <Card className="auth-card">
          <CardHeader className="auth-card-header">
            <CardTitle className="auth-card-title">Create account</CardTitle>
                <p className="auth-card-subtitle">
                  Get started with TaskFlow today
                </p>
              </CardHeader>

              <CardContent>
                <form onSubmit={handleSubmit} className="auth-form">
                  <div className="auth-field">
                    <Label htmlFor="signup-name" className="auth-label">
                      Full name
                    </Label>
                    <div className="auth-input-wrapper">
                      <User size={16} className="auth-input-icon" />
                      <Input
                        id="signup-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Jane Doe"
                        className="auth-input"
                        autoComplete="name"
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <Label htmlFor="signup-email" className="auth-label">
                      Email address
                    </Label>
                    <div className="auth-input-wrapper">
                      <Mail size={16} className="auth-input-icon" />
                      <Input
                        id="signup-email"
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
                    <Label htmlFor="signup-password" className="auth-label">
                      Password
                    </Label>
                    <div className="auth-input-wrapper">
                      <Lock size={16} className="auth-input-icon" />
                      <Input
                        id="signup-password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Min 6 characters"
                        className="auth-input"
                        autoComplete="new-password"
                        required
                      />
                    </div>
                  </div>

                  <div className="auth-field">
                    <Label htmlFor="signup-confirm" className="auth-label">
                      Confirm password
                    </Label>
                    <div className="auth-input-wrapper">
                      <Lock size={16} className="auth-input-icon" />
                      <Input
                        id="signup-confirm"
                        type="password"
                        value={confirm}
                        onChange={(e) => setConfirm(e.target.value)}
                        placeholder="Repeat password"
                        className="auth-input"
                        autoComplete="new-password"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    id="signup-submit"
                    type="submit"
                    disabled={loading}
                    className="auth-submit-btn"
                  >
                    {loading ? (
                      <span className="auth-spinner" />
                    ) : (
                      <>
                        <UserPlus size={16} />
                        Create Account
                      </>
                    )}
                  </Button>
                </form>

                <p className="auth-switch-text">
                  Already have an account?{" "}
                  <Link to="/login" className="auth-switch-link">
                    Sign in
                  </Link>
                </p>
              </CardContent>
        </Card>
      </div>
    </div>
  );
}
