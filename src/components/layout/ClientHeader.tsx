import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Sparkles, User, LogOut, LogIn, Menu, X, CalendarPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useClinic } from "@/context/ClinicContext";
import { toast } from "sonner";

interface ClientHeaderProps {
  onBookClick?: () => void;
}

export default function ClientHeader({ onBookClick }: ClientHeaderProps) {
  const { patientSession, logoutPatient } = useClinic();
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutPatient();
    toast.success("Signed out of Patient Portal");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 border-b bg-card/95 backdrop-blur-md">
      <div className="container mx-auto px-4 h-[68px] flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary to-secondary flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-base text-foreground tracking-tight">
              DentaCare Clinic
            </div>
            <div className="text-[11px] text-secondary font-medium">
              Family &amp; Restorative Dentistry
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          <Link
            to="/"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === "/"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            Home
          </Link>
          <Link
            to="/patient"
            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === "/patient"
                ? "bg-primary/10 text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-muted"
            }`}
          >
            My Portal
          </Link>
        </nav>

        <div className="flex items-center gap-2">
          {onBookClick && (
            <Button size="sm" variant="secondary" onClick={onBookClick} className="hidden sm:inline-flex">
              <CalendarPlus className="w-4 h-4 mr-1.5" />
              Book Visit
            </Button>
          )}

          {patientSession ? (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate("/patient")}
                className="gap-1.5"
              >
                <User className="w-3.5 h-3.5" />
                <span className="max-w-[130px] truncate">{patientSession.name}</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-1" />
                Sign Out
              </Button>
            </div>
          ) : (
            <Button size="sm" variant="outline" asChild className="hidden sm:inline-flex">
              <Link to="/login">
                <LogIn className="w-4 h-4 mr-1.5" />
                Patient Sign In
              </Link>
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </Button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t bg-card px-4 py-3 space-y-2">
          <Link
            to="/"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-muted"
          >
            Home
          </Link>
          <Link
            to="/patient"
            onClick={() => setMobileOpen(false)}
            className="block px-3 py-2 rounded-md text-sm font-medium hover:bg-muted"
          >
            My Portal
          </Link>
          {onBookClick && (
            <Button
              size="sm"
              variant="secondary"
              className="w-full"
              onClick={() => {
                setMobileOpen(false);
                onBookClick();
              }}
            >
              <CalendarPlus className="w-4 h-4 mr-1.5" />
              Book Visit
            </Button>
          )}
          <div className="pt-2 border-t flex items-center gap-2">
            {patientSession ? (
              <>
                <Button
                  size="sm"
                  variant="outline"
                  className="flex-1"
                  onClick={() => {
                    setMobileOpen(false);
                    navigate("/patient");
                  }}
                >
                  Open My Portal
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setMobileOpen(false);
                    handleLogout();
                  }}
                >
                  Sign Out
                </Button>
              </>
            ) : (
              <Button
                size="sm"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  navigate("/login");
                }}
              >
                Patient Sign In
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
