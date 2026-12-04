import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  Lock,
  ArrowRight,
  Activity,
  ClipboardCheck,
  Pill,
  Users,
  Clock,
  AlertTriangle,
} from "lucide-react";
import DoctorHeader from "@/components/layout/DoctorHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useClinic } from "@/context/ClinicContext";
import { toast } from "sonner";

export default function DoctorLanding() {
  const navigate = useNavigate();
  const { state, doctorSession, loginAsDoctor } = useClinic();
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    doctorSession?.doctorId || state.dentists[0]?.id || "doc-1"
  );
  const [pin, setPin] = useState("1234");

  const pendingCount = state.appointments.filter((a) => a.status === "pending").length;
  const confirmedCount = state.appointments.filter((a) => a.status === "confirmed").length;
  const urgentCount = state.appointments.filter(
    (a) => a.priority === "high" && a.status !== "completed" && a.status !== "cancelled"
  ).length;

  const handleDoctorLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() !== "1234") {
      toast.error("Invalid Doctor PIN (demo PIN is 1234)");
      return;
    }
    const user = loginAsDoctor(selectedDoctorId);
    toast.success(`Signed in as ${user.name}`);
    navigate("/doctor/dashboard");
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <DoctorHeader />

      {/* Clinical Hero + Doctor Sign-In */}
      <section className="py-14 md:py-20 border-b border-slate-800/80 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950/60">
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left: Clinical Overview & Live Queue Pulse */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-teal-500/10 border border-teal-500/30 text-xs font-medium text-teal-300">
                <Activity className="w-3.5 h-3.5" />
                Clinician Landing Portal • Real-Time Patient Sync
              </div>

              <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight text-white">
                Clinical Control Center for Attending Dentists
              </h1>

              <p className="text-base md:text-lg text-slate-300 max-w-2xl leading-relaxed">
                Every appointment request, medical allergy, and patient profile submitted on the Client site arrives here in real time. Review intake details, approve chairs, prescribe medicines, and log FDI treatment plans.
              </p>

              {/* Live Queue Metrics Preview */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs">
                    <span>Pending</span>
                    <Clock className="w-4 h-4 text-amber-400" />
                  </div>
                  <p className="text-2xl font-bold text-amber-400 mt-1">{pendingCount}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs">
                    <span>Confirmed</span>
                    <ClipboardCheck className="w-4 h-4 text-emerald-400" />
                  </div>
                  <p className="text-2xl font-bold text-emerald-400 mt-1">{confirmedCount}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs">
                    <span>High Priority</span>
                    <AlertTriangle className="w-4 h-4 text-rose-400" />
                  </div>
                  <p className="text-2xl font-bold text-rose-400 mt-1">{urgentCount}</p>
                </div>
                <div className="rounded-xl border border-slate-800 bg-slate-900/80 p-3.5">
                  <div className="flex items-center justify-between text-slate-400 text-xs">
                    <span>Patients</span>
                    <Users className="w-4 h-4 text-teal-400" />
                  </div>
                  <p className="text-2xl font-bold text-white mt-1">{state.patients.length}</p>
                </div>
              </div>
            </div>

            {/* Right: Doctor Access Card */}
            <div className="lg:col-span-5">
              <Card className="bg-slate-900 border-slate-800 text-slate-100 shadow-2xl">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="w-10 h-10 rounded-xl bg-teal-500/15 text-teal-300 flex items-center justify-center">
                      <Stethoscope className="w-5 h-5" />
                    </div>
                    <Badge variant="outline" className="border-slate-700 text-slate-300 text-xs">
                      Demo PIN: 1234
                    </Badge>
                  </div>
                  <CardTitle className="text-xl text-white pt-2">
                    {doctorSession ? "Clinician Session Active" : "Doctor Portal Sign In"}
                  </CardTitle>
                  <CardDescription className="text-slate-400">
                    {doctorSession
                      ? `Signed in as ${doctorSession.name}. Open your dashboard or switch clinician below.`
                      : "Select your dentist profile and enter your clinical access PIN."}
                  </CardDescription>
                </CardHeader>

                <CardContent className="space-y-4">
                  {doctorSession && (
                    <Button
                      asChild
                      className="w-full bg-teal-600 hover:bg-teal-500 text-white"
                    >
                      <Link to="/doctor/dashboard">
                        Open Clinical Dashboard
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                  )}

                  <form onSubmit={handleDoctorLogin} className="space-y-4 pt-1">
                    <div className="space-y-1.5">
                      <Label className="text-slate-300">Dentist Account</Label>
                      <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
                        <SelectTrigger className="bg-slate-950 border-slate-800 text-slate-100">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {state.dentists.map((d) => (
                            <SelectItem key={d.id} value={d.id}>
                              {d.name} — {d.specialty}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-1.5">
                      <Label htmlFor="doc-pin" className="text-slate-300">
                        Clinical PIN
                      </Label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
                        <Input
                          id="doc-pin"
                          type="password"
                          value={pin}
                          onChange={(e) => setPin(e.target.value)}
                          className="pl-9 bg-slate-950 border-slate-800 text-slate-100"
                        />
                      </div>
                    </div>

                    <Button
                      type="submit"
                      variant={doctorSession ? "outline" : "default"}
                      className={
                        doctorSession
                          ? "w-full border-slate-700 bg-slate-950 text-slate-200 hover:bg-slate-800"
                          : "w-full bg-teal-600 hover:bg-teal-500 text-white"
                      }
                    >
                      {doctorSession ? "Switch Dentist & Enter" : "Enter Doctor Dashboard"}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Capabilities */}
      <section className="py-14 container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-6">
          <Card className="bg-slate-900 border-slate-800 text-slate-100">
            <CardHeader>
              <Activity className="w-6 h-6 text-teal-400 mb-2" />
              <CardTitle className="text-lg text-white">Live Patient Intake Sync</CardTitle>
              <CardDescription className="text-slate-400">
                New bookings, updated allergies, medical conditions, and pain severity filled on the Client site appear on your queue immediately.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900 border-slate-800 text-slate-100">
            <CardHeader>
              <Pill className="w-6 h-6 text-teal-400 mb-2" />
              <CardTitle className="text-lg text-white">Keyword Dental Rx Builder</CardTitle>
              <CardDescription className="text-slate-400">
                Type short keywords (&ldquo;amox&rdquo;, &ldquo;keto&rdquo;, &ldquo;rinse&rdquo;) with automatic patient allergy alerts and instant portal sync.
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="bg-slate-900 border-slate-800 text-slate-100">
            <CardHeader>
              <ClipboardCheck className="w-6 h-6 text-teal-400 mb-2" />
              <CardTitle className="text-lg text-white">FDI Tooth Treatment Plans</CardTitle>
              <CardDescription className="text-slate-400">
                Chart affected FDI teeth, track procedure phases, log clinical notes, and keep patient history centralized.
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      <footer className="mt-auto border-t border-slate-800 py-6">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>DentaCare Clinical • Doctor Operations Portal</span>
          <Link to="/" className="hover:text-teal-300 underline-offset-4 hover:underline">
            ← Go to Patient Clinic Website
          </Link>
        </div>
      </footer>
    </div>
  );
}
