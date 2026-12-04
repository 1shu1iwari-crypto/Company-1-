import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import {
  Stethoscope,
  Calendar,
  Users,
  Pill,
  ClipboardCheck,
  CheckCircle2,
  XCircle,
  Search,
  Clock,
  FileText,
  AlertTriangle,
  Eye,
  Inbox,
} from "lucide-react";
import DoctorHeader from "@/components/layout/DoctorHeader";
import { useClinic } from "@/context/ClinicContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Appointment, Patient } from "@/types/dental";
import DentalPrescriptionDialog from "@/components/doctor/DentalPrescriptionDialog";
import DentalTreatmentDialog from "@/components/doctor/DentalTreatmentDialog";
import PatientHistorySheet from "@/components/doctor/PatientHistorySheet";
import { toast } from "sonner";

export default function DoctorDashboard() {
  const navigate = useNavigate();
  const {
    state,
    doctorSession,
    getDentistById,
    getPatientById,
    confirmAppointment,
    denyAppointment,
  } = useClinic();

  const [searchQuery, setSearchQuery] = useState("");
  const [showAllDoctors, setShowAllDoctors] = useState(true);
  const [doctorOverrides, setDoctorOverrides] = useState<Record<string, string>>({});
  const [slotOverrides, setSlotOverrides] = useState<Record<string, string>>({});
  const [rxTarget, setRxTarget] = useState<Appointment | null>(null);
  const [planTarget, setPlanTarget] = useState<Appointment | null>(null);
  const [historyPatient, setHistoryPatient] = useState<Patient | null>(null);

  const lastSeenEventIdRef = useRef<string | undefined>(state.lastSyncEvent?.id);

  useEffect(() => {
    if (!doctorSession) {
      navigate("/doctor");
    }
  }, [doctorSession, navigate]);

  // Notify doctor immediately when patient updates intake or books a visit from Client site
  useEffect(() => {
    const evt = state.lastSyncEvent;
    if (!evt || evt.id === lastSeenEventIdRef.current) return;
    lastSeenEventIdRef.current = evt.id;
    if (evt.type === "patient_updated" || evt.type === "appointment_booked") {
      toast.info("Live Patient Update", {
        description: evt.summary,
      });
    }
  }, [state.lastSyncEvent]);

  const currentDoctor = useMemo(
    () =>
      getDentistById(doctorSession?.doctorId || state.dentists[0].id) ||
      state.dentists[0],
    [doctorSession, state.dentists, getDentistById]
  );

  const scopedAppointments = useMemo(() => {
    return state.appointments
      .filter((apt) => (showAllDoctors ? true : apt.doctorId === currentDoctor.id))
      .filter((apt) => {
        if (!searchQuery.trim()) return true;
        const q = searchQuery.toLowerCase();
        const pat = getPatientById(apt.patientId);
        return (
          pat?.fullName.toLowerCase().includes(q) ||
          pat?.patientCode.toLowerCase().includes(q) ||
          pat?.phone.includes(q) ||
          apt.ticketCode.toLowerCase().includes(q) ||
          apt.reason.toLowerCase().includes(q)
        );
      });
  }, [state.appointments, showAllDoctors, currentDoctor.id, searchQuery, getPatientById]);

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const pendingVisits = scopedAppointments.filter((a) => a.status === "pending");
  const todayVisits = scopedAppointments.filter(
    (a) => a.appointmentDate === todayStr && a.status !== "completed" && a.status !== "cancelled"
  );
  const upcomingVisits = scopedAppointments.filter(
    (a) => a.appointmentDate > todayStr && a.status !== "completed" && a.status !== "cancelled"
  );
  const previousVisits = scopedAppointments.filter(
    (a) => a.status === "completed" || a.status === "cancelled" || a.appointmentDate < todayStr
  );

  const filteredPatients = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return [...state.patients]
      .sort((a, b) =>
        (b.updatedAt || b.registeredAt).localeCompare(a.updatedAt || a.registeredAt)
      )
      .filter((p) => {
        if (!q) return true;
        return (
          p.fullName.toLowerCase().includes(q) ||
          p.patientCode.toLowerCase().includes(q) ||
          p.phone.includes(q) ||
          p.allergies.toLowerCase().includes(q)
        );
      });
  }, [state.patients, searchQuery]);

  const highPriorityCount = scopedAppointments.filter(
    (a) => a.priority === "high" && a.status !== "completed" && a.status !== "cancelled"
  ).length;

  const handleDoctorApprove = (apt: Appointment) => {
    const docId = doctorOverrides[apt.id] || apt.doctorId;
    const slot = slotOverrides[apt.id] || apt.appointmentTime;
    const doc = getDentistById(docId) || currentDoctor;

    const updated = confirmAppointment(apt.id, {
      confirmedBy: doc.name,
      doctorId: docId,
      appointmentTime: slot,
    });
    if (updated) {
      toast.success(`Confirmed ${updated.ticketCode}`, {
        description: "Synced immediately to the patient's portal.",
      });
    }
  };

  const renderAppointmentCard = (apt: Appointment) => {
    const patient = getPatientById(apt.patientId) || state.patients[0];
    const selectedDocId = doctorOverrides[apt.id] || apt.doctorId;
    const doctor = getDentistById(selectedDocId) || currentDoctor;
    const selectedSlot = slotOverrides[apt.id] || apt.appointmentTime;
    const rx = state.prescriptions.find((r) => r.appointmentId === apt.id);

    return (
      <Card key={apt.id} className="border hover:shadow-md transition-shadow">
        <CardContent className="p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div className="space-y-1.5">
              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={() => setHistoryPatient(patient)}
                  className="font-semibold text-base text-foreground hover:text-primary hover:underline text-left"
                >
                  {patient.fullName}
                </button>
                <Badge variant="outline" className="font-mono text-xs">
                  {patient.patientCode}
                </Badge>
                <Badge
                  className={
                    apt.priority === "high"
                      ? "bg-destructive text-white"
                      : apt.priority === "medium"
                      ? "bg-amber-500 text-white"
                      : "bg-emerald-600 text-white"
                  }
                >
                  {apt.priority.toUpperCase()} PRIORITY
                </Badge>
                {apt.painLevel && (
                  <Badge variant="secondary" className="text-xs capitalize">
                    Pain: {apt.painLevel}
                  </Badge>
                )}
              </div>

              <p className="text-xs text-muted-foreground">
                {patient.phone} • {patient.age} yrs ({patient.gender}, {patient.bloodGroup}) •
                Allergies: <span className="font-semibold text-foreground">{patient.allergies}</span>
              </p>

              {patient.chronicConditions &&
                patient.chronicConditions.toLowerCase() !== "none" && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1 inline-block">
                    Medical Condition: {patient.chronicConditions}
                  </p>
                )}

              <p className="text-sm text-foreground flex items-center gap-1.5 pt-0.5">
                <FileText className="w-3.5 h-3.5 text-secondary shrink-0" />
                <span>
                  {apt.reason}
                  {apt.dentalArea ? ` (${apt.dentalArea})` : ""}
                </span>
              </p>

              {apt.patientNotes && (
                <p className="text-xs text-muted-foreground italic">
                  Patient note: &ldquo;{apt.patientNotes}&rdquo;
                </p>
              )}
            </div>

            <div className="text-left sm:text-right space-y-1 shrink-0">
              <p className="text-sm font-semibold flex items-center sm:justify-end gap-1">
                <Clock className="w-3.5 h-3.5 text-primary" />
                {apt.appointmentDate} • {selectedSlot}
              </p>
              <p className="text-xs text-muted-foreground">
                {doctor.name} • {apt.ticketCode}
              </p>
              <Badge
                variant={apt.status === "confirmed" ? "default" : "secondary"}
                className={
                  apt.status === "confirmed"
                    ? "bg-emerald-600 hover:bg-emerald-600"
                    : apt.status === "completed"
                    ? "bg-sky-600 text-white hover:bg-sky-600"
                    : apt.status === "cancelled"
                    ? "bg-destructive text-white hover:bg-destructive"
                    : "bg-amber-500 text-white hover:bg-amber-500"
                }
              >
                {apt.status.toUpperCase()}
              </Badge>
            </div>
          </div>

          {apt.status === "pending" && (
            <div className="pt-3 border-t flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="grid grid-cols-2 gap-2 flex-1 max-w-lg">
                <Select
                  value={selectedDocId}
                  onValueChange={(val) =>
                    setDoctorOverrides((prev) => ({ ...prev, [apt.id]: val }))
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {state.dentists.map((d) => (
                      <SelectItem key={d.id} value={d.id}>
                        {d.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>

                <Select
                  value={selectedSlot}
                  onValueChange={(val) =>
                    setSlotOverrides((prev) => ({ ...prev, [apt.id]: val }))
                  }
                >
                  <SelectTrigger className="h-8 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {doctor.todaySlots.map((s) => (
                      <SelectItem key={s} value={s}>
                        Slot {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => setHistoryPatient(patient)}
                  className="text-primary"
                >
                  <Eye className="w-4 h-4 mr-1.5" />
                  Patient Records
                </Button>
                <Button
                  size="sm"
                  onClick={() => handleDoctorApprove(apt)}
                  className="bg-emerald-600 hover:bg-emerald-700"
                >
                  <CheckCircle2 className="w-4 h-4 mr-1.5" />
                  Approve Visit
                </Button>
                <Button
                  size="sm"
                  variant="destructive"
                  onClick={() => {
                    denyAppointment(apt.id, "Doctor unavailable at selected slot");
                    toast.info("Appointment cancelled");
                  }}
                >
                  <XCircle className="w-4 h-4 mr-1.5" />
                  Deny
                </Button>
              </div>
            </div>
          )}

          {apt.status !== "pending" && (
            <div className="pt-3 border-t flex flex-wrap items-center justify-between gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setHistoryPatient(patient)}
                className="text-primary"
              >
                <Eye className="w-4 h-4 mr-1.5" />
                Patient History &amp; Records
              </Button>

              <div className="flex flex-wrap items-center gap-2">
                {apt.status === "confirmed" && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="border-secondary/50 text-secondary hover:bg-accent"
                      onClick={() => setPlanTarget(apt)}
                    >
                      <ClipboardCheck className="w-4 h-4 mr-1.5" />
                      Treatment Plan
                    </Button>
                    <Button size="sm" onClick={() => setRxTarget(apt)}>
                      <Pill className="w-4 h-4 mr-1.5" />
                      Prescribe Medicine
                    </Button>
                  </>
                )}

                {apt.status === "completed" && rx && (
                  <Badge variant="outline" className="border-emerald-400 text-emerald-800">
                    Rx {rx.rxCode} Issued
                  </Badge>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    );
  };

  if (!doctorSession) return null;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <DoctorHeader />

      <main className="flex-1 container mx-auto px-4 py-8 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Stethoscope className="w-6 h-6 text-primary" />
              <h1 className="text-2xl md:text-3xl font-bold text-foreground">
                Clinical Queue &amp; Treatment Overview
              </h1>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Attending:{" "}
              <span className="font-medium text-foreground">{currentDoctor.name}</span> (
              {currentDoctor.specialty} • {currentDoctor.chairNumber})
            </p>
          </div>

          <div className="flex items-center gap-3 bg-card border rounded-xl px-3.5 py-2">
            <Switch
              id="all-docs"
              checked={showAllDoctors}
              onCheckedChange={setShowAllDoctors}
            />
            <Label htmlFor="all-docs" className="text-xs cursor-pointer">
              Show All Clinic Dentists
            </Label>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Pending Patient Requests</p>
                <p className="text-2xl font-bold mt-1 text-amber-600">
                  {pendingVisits.length}
                </p>
              </div>
              <Inbox className="w-8 h-8 text-amber-500/30" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Today&apos;s Active Visits</p>
                <p className="text-2xl font-bold mt-1">{todayVisits.length}</p>
              </div>
              <Calendar className="w-8 h-8 text-primary/30" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Prescriptions Issued</p>
                <p className="text-2xl font-bold mt-1 text-emerald-600">
                  {state.prescriptions.length}
                </p>
              </div>
              <Pill className="w-8 h-8 text-emerald-500/30" />
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">High Urgency / Pain</p>
                <p className="text-2xl font-bold mt-1 text-destructive">
                  {highPriorityCount}
                </p>
              </div>
              <AlertTriangle className="w-8 h-8 text-destructive/30" />
            </CardContent>
          </Card>
        </div>

        {/* Search Bar */}
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-3" />
          <Input
            placeholder="Search patient name, code, phone, allergy, or ticket ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 bg-card"
          />
        </div>

        {/* Tabs */}
        <Tabs defaultValue="pending" className="space-y-4">
          <TabsList className="grid grid-cols-2 sm:grid-cols-5 w-full h-auto p-1">
            <TabsTrigger value="pending" className="py-2">
              Pending ({pendingVisits.length})
            </TabsTrigger>
            <TabsTrigger value="today" className="py-2">
              Today&apos;s Visits ({todayVisits.length})
            </TabsTrigger>
            <TabsTrigger value="upcoming" className="py-2">
              Upcoming ({upcomingVisits.length})
            </TabsTrigger>
            <TabsTrigger value="previous" className="py-2">
              Previous ({previousVisits.length})
            </TabsTrigger>
            <TabsTrigger value="patients" className="py-2">
              Patient Records ({filteredPatients.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="pending" className="space-y-3">
            {pendingVisits.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                  No pending patient requests awaiting approval.
                </CardContent>
              </Card>
            ) : (
              pendingVisits.map(renderAppointmentCard)
            )}
          </TabsContent>

          <TabsContent value="today" className="space-y-3">
            {todayVisits.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                  No active visits remaining for today.
                </CardContent>
              </Card>
            ) : (
              todayVisits.map(renderAppointmentCard)
            )}
          </TabsContent>

          <TabsContent value="upcoming" className="space-y-3">
            {upcomingVisits.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                  No upcoming visits scheduled.
                </CardContent>
              </Card>
            ) : (
              upcomingVisits.map(renderAppointmentCard)
            )}
          </TabsContent>

          <TabsContent value="previous" className="space-y-3">
            {previousVisits.length === 0 ? (
              <Card>
                <CardContent className="py-10 text-center text-muted-foreground">
                  No previous visits found.
                </CardContent>
              </Card>
            ) : (
              previousVisits.map(renderAppointmentCard)
            )}
          </TabsContent>

          <TabsContent value="patients">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPatients.map((pat) => {
                const patRxCount = state.prescriptions.filter(
                  (r) => r.patientId === pat.id
                ).length;
                const patVisits = state.appointments.filter(
                  (a) => a.patientId === pat.id
                ).length;
                return (
                  <Card key={pat.id} className="hover:shadow-md transition-shadow">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between gap-2">
                        <CardTitle className="text-base">{pat.fullName}</CardTitle>
                        <Badge variant="outline" className="font-mono text-xs">
                          {pat.patientCode}
                        </Badge>
                      </div>
                      <CardDescription>
                        {pat.phone} • {pat.age} yrs ({pat.gender}, {pat.bloodGroup})
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-2.5 text-xs">
                      <p>
                        <strong>Program:</strong> {pat.dentalProgram}
                      </p>
                      <p>
                        <strong>Allergies:</strong> {pat.allergies}
                      </p>
                      <p>
                        <strong>Conditions:</strong> {pat.chronicConditions}
                      </p>
                      <div className="flex items-center justify-between pt-2 border-t">
                        <span className="text-muted-foreground">
                          {patVisits} visit(s) • {patRxCount} Rx
                        </span>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setHistoryPatient(pat)}
                        >
                          <Users className="w-3.5 h-3.5 mr-1.5" />
                          Open Records
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>
        </Tabs>
      </main>

      {rxTarget && (
        <DentalPrescriptionDialog
          open={!!rxTarget}
          onOpenChange={(open) => !open && setRxTarget(null)}
          appointmentId={rxTarget.id}
          patient={getPatientById(rxTarget.patientId) || state.patients[0]}
          doctor={getDentistById(rxTarget.doctorId) || currentDoctor}
        />
      )}

      {planTarget && (
        <DentalTreatmentDialog
          open={!!planTarget}
          onOpenChange={(open) => !open && setPlanTarget(null)}
          appointmentId={planTarget.id}
          patient={getPatientById(planTarget.patientId) || state.patients[0]}
          doctor={getDentistById(planTarget.doctorId) || currentDoctor}
        />
      )}

      <PatientHistorySheet
        open={!!historyPatient}
        onOpenChange={(open) => !open && setHistoryPatient(null)}
        patient={
          historyPatient
            ? getPatientById(historyPatient.id) || historyPatient
            : null
        }
      />
    </div>
  );
}
