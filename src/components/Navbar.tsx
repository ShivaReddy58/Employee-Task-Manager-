import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, CheckSquare, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { signOut } from "@/lib/auth";
import { toast } from "sonner";

const links = [
  { to: "/", label: "Dashboard" },
  { to: "/employees", label: "Employees" },
  { to: "/create-task", label: "Create Task" },
  { to: "/tasks", label: "Tasks" },
] as const;

export function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();

  async function handleSignOut() {
    try {
      await signOut();
      toast.success("Signed out");
      navigate({ to: "/login" });
    } catch {
      toast.error("Failed to sign out");
    }
  }

  return (
    <header className="navbar-header">
      <div className="navbar-inner">
        {/* Brand */}
        <Link to="/" className="navbar-brand">
          <span className="navbar-brand-icon">
            <CheckSquare size={18} />
          </span>
          <span className="navbar-brand-text">TaskFlow</span>
        </Link>

        {/* Nav links */}
        <nav className="navbar-links">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: true }}
              activeProps={{ className: "navbar-link navbar-link-active" }}
              inactiveProps={{ className: "navbar-link navbar-link-inactive" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* User section */}
        {user ? (
          <div className="navbar-user">
            <span className="navbar-user-email" title={user.email}>
              {user.email}
            </span>
            <Button
              id="navbar-signout"
              variant="ghost"
              size="sm"
              onClick={handleSignOut}
              className="navbar-signout-btn"
            >
              <LogOut size={15} />
              Sign Out
            </Button>
          </div>
        ) : (
          <div className="navbar-user">
            <Link to="/login" className="navbar-signout-btn" style={{ textDecoration: 'none' }}>
              <LogIn size={15} />
              Sign In
            </Link>
          </div>
        )}
      </div>
    </header>
  );
}
