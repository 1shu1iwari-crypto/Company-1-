import { Link, useLocation, useNavigate } from "react-router-dom";
import { Stethoscope, LogOut, RotateCcw, ExternalLink, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useClinic } from "@/context/ClinicContext";
import { toast } from "sonner";

export default function DoctorHeader() {
  const { doctorSession, logoutDoctor, resetDemoData } = useClinic();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logoutDoctor();
    toast.success("Signed out of Doctor Portal");
    navigate("/doctor");
  };

  const handleReset = () => {
    resetDemoData();
    toast.success("Clinic demo data reset to defaults");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950 text-slate-100">
      <div className="container mx-auto px-4 h-[68px] flex items-center justify-between gap-4">
        <Link to="/doctor" className="flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-teal-600 flex items-center justify-center text-white shadow-sm">
            <Stethoscope className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <div className="font-bold text-base text-white tracking-tight">
              DentaCare Clinical
            </div>
            <div className="text-[11px] text-teal-300 font-medium">
              Doctor Operations &amp; EMR Workspace
            </div>
          </div>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          <Link
            to="/doctor"
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              location.pathname === "/doctor"
                ? "bg-slate-800 text-white"
                : "text-slate-300 hover:text-white hover:bg-slate-800/70"
            }`}
          >
            Doctor Home
          </Link>
          {doctorSession && (
            <Link
              to="/doctor/dashboard"
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                location.pathname === "/doctor/dashboard"
                  ? "bg-teal-600/20 text-teal-300 border border-teal-500/30"
                  : "text-slate-300 hover:text-white hover:bg-slate-800/70"
              }`}
            >
              Clinical Queue
            </Link>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="hidden sm:inline-flex border-emerald-500/40 bg-emerald-500/10 text-emerald-300 gap-1.5 text-[11px]"
          >
            <Activity className="w-3 h-3 animate-pulse" />
            Live Sync
          </Badge>

          <Button
            variant="ghost"
            size="icon"
            title="Reset Demo Data"
            onClick={handleReset}
            className="text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <RotateCcw className="w-4 h-4" />
          </Button>

          <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-slate-300 hover:text-white hover:bg-slate-800 hidden sm:inline-flex"
          >
            <Link to="/">
              Patient Site
              <ExternalLink className="w-3.5 h-3.5 ml-1.5" />
            </Link>
          </Button>

          {doctorSession && (
            <div className="flex items-center gap-2">
              <Badge className="bg-slate-800 text-slate-100 hover:bg-slate-800 border border-slate-700 hidden md:inline-flex">
                {doctorSession.name}
              </Badge>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="border-slate-700 bg-slate-900 text-slate-200 hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="w-3.5 h-3.5 mr-1.5" />
                Sign Out
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
