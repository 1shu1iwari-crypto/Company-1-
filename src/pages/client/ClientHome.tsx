import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarPlus,
  Clock,
  ArrowRight,
  CheckCircle2,
  ClipboardList,
  Stethoscope,
  FileText,
  ShieldCheck,
} from "lucide-react";
import ClientHeader from "@/components/layout/ClientHeader";
import BookAppointmentDialog from "@/components/patient/BookAppointmentDialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useClinic } from "@/context/ClinicContext";

export default function ClientHome() {
  const { state, patientSession } = useClinic();
  const navigate = useNavigate();
  const [bookOpen, setBookOpen] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | undefined>();

  const availableToday = state.dentists.filter((d) => d.availableToday);
  const currentPatient = patientSession?.patientId
    ? state.patients.find((p) => p.id === patientSession.patientId) || null
    : null;

  const openBooking = (docId?: string) => {
    setSelectedDoctorId(docId);
    setBookOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ClientHeader onBookClick={() => openBooking()} />

      {/* Simple, Clean Patient Hero */}
      <section
        className="text-white py-16 md:py-20"
        style={{ background: "var(--gradient-hero)" }}
      >
        <div className="container mx-auto px-4">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-emerald-100">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                Trusted Family Dental Care • Same-Day Appointments
              </div>

              <h1 className="text-3xl md:text-5xl font-bold tracking-tight leading-tight">
                Simple, Gentle Dental Care Built Around You
              </h1>

              <p className="text-base md:text-lg text-slate-200 max-w-2xl leading-relaxed">
                Check today&apos;s dentist availability, book your appointment with your dental symptoms, and access your prescriptions and medical profile anytime.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => openBooking()}
                  className="font-semibold"
                >
                  <CalendarPlus className="w-4 h-4 mr-2" />
                  Book Appointment
                </Button>

                <Button
                  size="lg"
                  variant="outline"
                  asChild
                  className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white"
                >
                  <Link to={patientSession ? "/patient" : "/login"}>
                    {patientSession ? "Open My Portal" : "Patient Sign In"}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Today's Available Dentists */}
            <div className="lg:col-span-5">
              <Card className="bg-white/95 text-foreground shadow-xl border-0 rounded-2xl">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Clock className="w-5 h-5 text-secondary" />
                      Today&apos;s Dentists
                    </CardTitle>
                    <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                      {availableToday.length} Available Today
                    </Badge>
                  </div>
                  <CardDescription>
                    Choose a specialist and request your preferred time slot
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-2.5">
                  {state.dentists.map((doc) => (
                    <div
                      key={doc.id}
                      className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${
                        doc.availableToday
                          ? "bg-accent/40 border-secondary/25"
                          : "bg-muted/40 border-border opacity-75"
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-sm text-foreground">{doc.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {doc.specialty} • {doc.availableToday ? `${doc.shiftStart} – ${doc.shiftEnd}` : "Next: Tomorrow"}
                        </p>
                      </div>
                      <Button
                        size="sm"
                        variant={doc.availableToday ? "default" : "outline"}
                        onClick={() => openBooking(doc.id)}
                      >
                        Book
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Simple 3-Step Patient Flow */}
      <section className="py-14 container mx-auto px-4">
        <div className="text-center max-w-xl mx-auto mb-10">
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            How Your Visit Works
          </h2>
          <p className="text-muted-foreground mt-2 text-sm">
            No complex steps — everything you fill goes straight to your attending dentist.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <Card className="card-feature">
            <div className="w-11 h-11 rounded-xl bg-sky-100 text-sky-700 flex items-center justify-center mb-4">
              <ClipboardList className="w-5 h-5" />
            </div>
            <CardTitle className="text-lg mb-2">1. Share Your Details</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              Fill out your dental concern, allergies, and preferred slot. Your medical info syncs directly with your dentist.
            </CardDescription>
          </Card>

          <Card className="card-feature">
            <div className="w-11 h-11 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center mb-4">
              <Stethoscope className="w-5 h-5" />
            </div>
            <CardTitle className="text-lg mb-2">2. Dentist Confirmation</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              The clinic doctor reviews your request and confirms your chair &amp; time slot with a digital visit ticket.
            </CardDescription>
          </Card>

          <Card className="card-feature">
            <div className="w-11 h-11 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <CardTitle className="text-lg mb-2">3. Prescriptions &amp; History</CardTitle>
            <CardDescription className="text-sm leading-relaxed">
              Access all your past visits, tooth treatment plans, and printable digital prescriptions anytime in My Portal.
            </CardDescription>
          </Card>
        </div>

        <div className="mt-10 rounded-2xl border bg-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
            <div>
              <p className="font-semibold text-foreground">Need dental care today?</p>
              <p className="text-xs text-muted-foreground">
                Book online in under a minute — no registration hassle required.
              </p>
            </div>
          </div>
          <Button onClick={() => openBooking()}>
            <CalendarPlus className="w-4 h-4 mr-2" />
            Book Now
          </Button>
        </div>
      </section>

      <footer className="mt-auto border-t bg-card py-6">
        <div className="container mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>DentaCare Clinic • Patient Care Website</span>
          <Link to="/doctor" className="hover:text-primary underline-offset-4 hover:underline">
            Clinician? Open Doctor Portal →
          </Link>
        </div>
      </footer>

      <BookAppointmentDialog
        open={bookOpen}
        onOpenChange={setBookOpen}
        patient={currentPatient}
        defaultDoctorId={selectedDoctorId}
        onBooked={() => navigate("/patient")}
      />
    </div>
  );
}
