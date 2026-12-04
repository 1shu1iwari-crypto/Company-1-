import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { format, parseISO } from "date-fns";
import {
  Calendar,
  Clock,
  FileText,
  Pill,
  Plus,
  Printer,
  Stethoscope,
  Ticket,
  User,
  AlertCircle,
  ClipboardList,
  Edit3,
  Save,
} from "lucide-react";
import ClientHeader from "@/components/layout/ClientHeader";
import { useClinic } from "@/context/ClinicContext";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Appointment } from "@/types/dental";
import { printDentalPrescription, printPatientSummary } from "@/lib/printDentalDocument";
import BookAppointmentDialog from "@/components/patient/BookAppointmentDialog";
import TicketDialog from "@/components/patient/TicketDialog";
import { toast } from "sonner";

export default function PatientPortal() {
  const navigate = useNavigate();
  const { state, patientSession, getDentistById, updatePatientProfile } = useClinic();

  const [activeTab, setActiveTab] = useState("schedule");
  const [bookOpen, setBookOpen] = useState(false);
  const [preselectedDoctorId, setPreselectedDoctorId] = useState<string | undefined>();
  const [ticketApt, setTicketApt] = useState<Appointment | null>(null);
  const [editingDetails, setEditingDetails] = useState(false);

  useEffect(() => {
    if (!patientSession) {
      navigate("/login");
    }
  }, [patientSession, navigate]);

  const patient = useMemo(() => {
    if (!patientSession?.patientId) return state.patients[0];
    return state.patients.find((p) => p.id === patientSession.patientId) || state.patients[0];
  }, [state.patients, patientSession]);

  // Full editable drafts so any field the patient updates syncs immediately to the Doctor side
  const [fullNameDraft, setFullNameDraft] = useState(patient.fullName);
  const [phoneDraft, setPhoneDraft] = useState(patient.phone);
  const [ageDraft, setAgeDraft] = useState(String(patient.age));
  const [genderDraft, setGenderDraft] = useState<"Male" | "Female" | "Other">(patient.gender);
  const [bloodGroupDraft, setBloodGroupDraft] = useState(patient.bloodGroup);
  const [allergiesDraft, setAllergiesDraft] = useState(patient.allergies);
  const [conditionsDraft, setConditionsDraft] = useState(patient.chronicConditions);
  const [programDraft, setProgramDraft] = useState(patient.dentalProgram);
  const [emergencyDraft, setEmergencyDraft] = useState(patient.emergencyContact);
  const [whatsappOptInDraft, setWhatsappOptInDraft] = useState(patient.whatsappOptIn);

  useEffect(() => {
    setFullNameDraft(patient.fullName);
    setPhoneDraft(patient.phone);
    setAgeDraft(String(patient.age));
    setGenderDraft(patient.gender);
    setBloodGroupDraft(patient.bloodGroup);
    setAllergiesDraft(patient.allergies);
    setConditionsDraft(patient.chronicConditions);
    setProgramDraft(patient.dentalProgram);
    setEmergencyDraft(patient.emergencyContact);
    setWhatsappOptInDraft(patient.whatsappOptIn);
  }, [patient]);

  const patientAppointments = useMemo(
    () =>
      state.appointments
        .filter((a) => a.patientId === patient.id)
        .sort((a, b) => b.appointmentDate.localeCompare(a.appointmentDate)),
    [state.appointments, patient.id]
  );

  const previousAppointments = useMemo(
    () =>
      patientAppointments.filter(
        (a) => a.status === "completed" || a.status === "cancelled"
      ),
    [patientAppointments]
  );

  const upcomingAppointments = useMemo(
    () =>
      patientAppointments.filter(
        (a) => a.status === "pending" || a.status === "confirmed"
      ),
    [patientAppointments]
  );

  const patientPrescriptions = useMemo(
    () =>
      state.prescriptions
        .filter((rx) => rx.patientId === patient.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [state.prescriptions, patient.id]
  );

  const patientTreatmentPlans = useMemo(
    () =>
      state.treatmentPlans
        .filter((tp) => tp.patientId === patient.id)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [state.treatmentPlans, patient.id]
  );

  const todayStr = format(new Date(), "yyyy-MM-dd");

  const saveIndividualDetails = () => {
    updatePatientProfile(patient.id, {
      fullName: fullNameDraft.trim() || patient.fullName,
      phone: phoneDraft.trim() || patient.phone,
      age: Number(ageDraft) || patient.age,
      gender: genderDraft,
      bloodGroup: bloodGroupDraft.trim() || patient.bloodGroup,
      allergies: allergiesDraft.trim() || "None reported",
      chronicConditions: conditionsDraft.trim() || "None",
      dentalProgram: programDraft.trim() || patient.dentalProgram,
      emergencyContact: emergencyDraft.trim() || patient.emergencyContact,
      whatsappOptIn: whatsappOptInDraft,
    });
    setEditingDetails(false);
    toast.success("Profile updated & synced to your doctor");
  };

  const openBookWithDoctor = (docId?: string) => {
    setPreselectedDoctorId(docId);
    setBookOpen(true);
  };

  if (!patientSession) return null;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <ClientHeader onBookClick={() => openBookWithDoctor()} />

      <main className="flex-1 container mx-auto px-4 py-8 space-y-6">
        {/* Patient Header Card */}
        <Card className="border-secondary/25 bg-gradient-to-r from-primary/5 via-card to-sky-50/60">
          <CardContent className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-primary text-primary-foreground flex items-center justify-center font-bold text-lg shrink-0">
                {patient.fullName
                  .split(" ")
                  .map((w) => w[0])
                  .slice(0, 2)
                  .join("")}
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-foreground">{patient.fullName}</h1>
                  <Badge variant="outline" className="font-mono text-xs">
                    {patient.patientCode}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {patient.phone} • Program:{" "}
                  <span className="font-medium text-foreground">{patient.dentalProgram}</span> •
                  Blood Group:{" "}
                  <span className="font-medium text-foreground">{patient.bloodGroup}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  printPatientSummary(
                    patient,
                    patientPrescriptions.length,
                    previousAppointments.length
                  )
                }
              >
                <Printer className="w-4 h-4 mr-1.5" />
                Print Health Card
              </Button>
              <Button size="sm" onClick={() => openBookWithDoctor()}>
                <Plus className="w-4 h-4 mr-1.5" />
                New Appointment
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Main 4 Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-2 sm:grid-cols-4 w-full h-auto p-1">
            <TabsTrigger value="schedule" className="py-2.5 gap-1.5">
              <Clock className="w-4 h-4" />
              Today&apos;s Schedule
            </TabsTrigger>
            <TabsTrigger value="details" className="py-2.5 gap-1.5">
              <User className="w-4 h-4" />
              My Details
            </TabsTrigger>
            <TabsTrigger value="prescriptions" className="py-2.5 gap-1.5">
              <Pill className="w-4 h-4" />
              Prescriptions ({patientPrescriptions.length})
            </TabsTrigger>
            <TabsTrigger value="appointments" className="py-2.5 gap-1.5">
              <Calendar className="w-4 h-4" />
              Appointments ({patientAppointments.length})
            </TabsTrigger>
          </TabsList>

          {/* TAB 1: Today's Schedule */}
          <TabsContent value="schedule" className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-7 shadow-sm">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-xl">
                    <Stethoscope className="w-5 h-5 text-secondary" />
                    Dentists &amp; Timings
                  </CardTitle>
                  <CardDescription>
                    Select a dentist and available slot to request an appointment.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {state.dentists.map((doc) => (
                    <div
                      key={doc.id}
                      className={`p-4 rounded-xl border transition-all ${
                        doc.availableToday
                          ? "bg-sky-50/70 border-sky-200"
                          : "bg-muted/40 border-border opacity-75"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-semibold text-foreground">{doc.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {doc.specialty}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {doc.chairNumber} • {doc.qualifications}
                          </p>
                          <p className="text-xs font-medium text-primary">
                            {doc.availableToday
                              ? `Today: ${doc.shiftStart} – ${doc.shiftEnd}`
                              : `Next Available: Tomorrow ${doc.shiftStart} – ${doc.shiftEnd}`}
                          </p>
                        </div>

                        <div className="flex flex-col items-start sm:items-end gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {doc.todaySlots.slice(0, 4).map((slot) => (
                              <Badge
                                key={slot}
                                variant="secondary"
                                className="bg-white text-foreground border text-[11px]"
                              >
                                {slot}
                              </Badge>
                            ))}
                          </div>
                          <Button
                            size="sm"
                            variant={doc.availableToday ? "default" : "outline"}
                            onClick={() => openBookWithDoctor(doc.id)}
                          >
                            Book with {doc.name.split(" ").slice(0, 2).join(" ")}
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card className="lg:col-span-5 shadow-sm">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" />
                    Your Upcoming Visits
                  </CardTitle>
                  <CardDescription>
                    Updates automatically once your dentist confirms your booking.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {upcomingAppointments.length === 0 ? (
                    <div className="text-center py-8 text-muted-foreground">
                      <Calendar className="w-10 h-10 mx-auto mb-2 opacity-40" />
                      <p className="text-sm">No upcoming appointments booked.</p>
                      <Button size="sm" className="mt-3" onClick={() => openBookWithDoctor()}>
                        Book Appointment
                      </Button>
                    </div>
                  ) : (
                    upcomingAppointments.map((apt) => {
                      const doc = getDentistById(apt.doctorId);
                      return (
                        <div
                          key={apt.id}
                          className={`p-4 rounded-xl border-l-4 border bg-card space-y-2 ${
                            apt.status === "confirmed"
                              ? "border-l-emerald-500 bg-emerald-50/40"
                              : "border-l-amber-500 bg-amber-50/40"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-semibold text-sm text-foreground">
                                {doc?.name || "Dentist"}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {apt.appointmentDate === todayStr ? "Today" : apt.appointmentDate} at{" "}
                                <span className="font-semibold text-foreground">
                                  {apt.appointmentTime}
                                </span>{" "}
                                • {doc?.chairNumber}
                              </p>
                            </div>
                            <Badge
                              className={
                                apt.status === "confirmed"
                                  ? "bg-emerald-600 hover:bg-emerald-600"
                                  : "bg-amber-500 hover:bg-amber-500"
                              }
                            >
                              {apt.status === "confirmed" ? "Confirmed" : "Awaiting Doctor"}
                            </Badge>
                          </div>
                          <p className="text-xs text-muted-foreground">
                            <strong>Reason:</strong> {apt.reason}
                          </p>
                          {apt.status === "confirmed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="w-full border-emerald-400 text-emerald-800 hover:bg-emerald-50"
                              onClick={() => setTicketApt(apt)}
                            >
                              <Ticket className="w-4 h-4 mr-1.5" />
                              View Visit Ticket ({apt.ticketCode})
                            </Button>
                          )}
                        </div>
                      );
                    })
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 2: Individual Details (All fields editable -> syncs live to doctor side) */}
          <TabsContent value="details" className="space-y-6">
            <div className="grid lg:grid-cols-12 gap-6">
              <Card className="lg:col-span-5">
                <CardHeader className="flex flex-row items-start justify-between">
                  <div>
                    <CardTitle className="text-lg">Patient &amp; Medical Intake</CardTitle>
                    <CardDescription>
                      Changes you save here update immediately on the doctor&apos;s screen.
                    </CardDescription>
                  </div>
                  <Button
                    variant={editingDetails ? "default" : "outline"}
                    size="sm"
                    onClick={() =>
                      editingDetails ? saveIndividualDetails() : setEditingDetails(true)
                    }
                  >
                    {editingDetails ? (
                      <>
                        <Save className="w-3.5 h-3.5 mr-1.5" />
                        Save
                      </>
                    ) : (
                      <>
                        <Edit3 className="w-3.5 h-3.5 mr-1.5" />
                        Edit
                      </>
                    )}
                  </Button>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {editingDetails ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="space-y-1">
                          <Label className="text-xs">Full Name</Label>
                          <Input
                            value={fullNameDraft}
                            onChange={(e) => setFullNameDraft(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Mobile Number</Label>
                          <Input
                            value={phoneDraft}
                            onChange={(e) => setPhoneDraft(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">Age</Label>
                          <Input
                            type="number"
                            value={ageDraft}
                            onChange={(e) => setAgeDraft(e.target.value)}
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Gender</Label>
                          <Select
                            value={genderDraft}
                            onValueChange={(v) =>
                              setGenderDraft(v as "Male" | "Female" | "Other")
                            }
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Male">Male</SelectItem>
                              <SelectItem value="Female">Female</SelectItem>
                              <SelectItem value="Other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Blood Group</Label>
                          <Input
                            value={bloodGroupDraft}
                            onChange={(e) => setBloodGroupDraft(e.target.value)}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <Label className="text-xs">Dental Program Enrolled</Label>
                        <Input
                          value={programDraft}
                          onChange={(e) => setProgramDraft(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Known Drug Allergies</Label>
                        <Input
                          value={allergiesDraft}
                          onChange={(e) => setAllergiesDraft(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Medical / Dental Conditions</Label>
                        <Input
                          value={conditionsDraft}
                          onChange={(e) => setConditionsDraft(e.target.value)}
                        />
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Emergency Contact</Label>
                        <Input
                          value={emergencyDraft}
                          onChange={(e) => setEmergencyDraft(e.target.value)}
                        />
                      </div>
                      <div className="flex items-center space-x-2 pt-1">
                        <Checkbox
                          id="profile-wa-optin"
                          checked={whatsappOptInDraft}
                          onCheckedChange={(checked) =>
                            setWhatsappOptInDraft(Boolean(checked))
                          }
                        />
                        <Label
                          htmlFor="profile-wa-optin"
                          className="text-xs text-muted-foreground font-normal cursor-pointer"
                        >
                          Allow WhatsApp reminders when clinic enables messaging
                        </Label>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-muted/50">
                        <div>
                          <p className="text-xs text-muted-foreground">Patient ID</p>
                          <p className="font-mono font-semibold">{patient.patientCode}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Mobile Phone</p>
                          <p className="font-medium">{patient.phone}</p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Age / Gender</p>
                          <p className="font-medium">
                            {patient.age} yrs • {patient.gender}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">Blood Group</p>
                          <p className="font-medium">{patient.bloodGroup}</p>
                        </div>
                      </div>

                      <div className="space-y-2.5">
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Dental Program</p>
                          <p className="font-medium text-foreground">{patient.dentalProgram}</p>
                        </div>
                        <div className="p-3 rounded-lg border border-amber-200 bg-amber-50/60">
                          <p className="text-xs text-amber-800 font-medium flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Drug Allergies
                          </p>
                          <p className="text-sm text-amber-950 mt-0.5">{patient.allergies}</p>
                        </div>
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Conditions &amp; Notes</p>
                          <p className="font-medium text-foreground">{patient.chronicConditions}</p>
                        </div>
                        <div className="p-3 rounded-lg border">
                          <p className="text-xs text-muted-foreground">Emergency Contact</p>
                          <p className="font-medium text-foreground">{patient.emergencyContact}</p>
                        </div>
                      </div>
                    </>
                  )}

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() =>
                      printPatientSummary(
                        patient,
                        patientPrescriptions.length,
                        previousAppointments.length
                      )
                    }
                  >
                    <Printer className="w-4 h-4 mr-2" />
                    Print Patient Health Summary
                  </Button>
                </CardContent>
              </Card>

              <Card className="lg:col-span-7">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ClipboardList className="w-5 h-5 text-primary" />
                    Visit History, Diagnosis &amp; Treatment Records
                  </CardTitle>
                  <CardDescription>
                    Clinical findings and procedures recorded by your dentist.
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {patientTreatmentPlans.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                        Dental Procedures
                      </h3>
                      {patientTreatmentPlans.map((tp) => {
                        const doc = getDentistById(tp.doctorId);
                        return (
                          <div
                            key={tp.id}
                            className="p-3.5 rounded-xl border bg-accent/30 space-y-1.5"
                          >
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="font-mono text-xs">
                                  {tp.planCode}
                                </Badge>
                                <span className="font-semibold text-sm">{tp.procedureName}</span>
                              </div>
                              <Badge
                                variant={tp.phase === "completed" ? "default" : "secondary"}
                                className={
                                  tp.phase === "completed"
                                    ? "bg-emerald-600 hover:bg-emerald-600"
                                    : ""
                                }
                              >
                                {tp.phase.replace("_", " ")}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Tooth #{tp.toothNumbers.join(", #")} • {doc?.name}
                              {tp.estimatedCost ? ` • Est. ₹${tp.estimatedCost}` : ""}
                            </p>
                            <p className="text-xs text-foreground">{tp.clinicalNotes}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="space-y-2">
                    <h3 className="text-xs uppercase tracking-wider font-semibold text-muted-foreground">
                      Completed Visits &amp; Diagnosis
                    </h3>
                    {previousAppointments.length === 0 ? (
                      <p className="text-sm text-muted-foreground py-4">
                        No past clinical visits recorded yet.
                      </p>
                    ) : (
                      previousAppointments.map((apt) => {
                        const doc = getDentistById(apt.doctorId);
                        const linkedRx = patientPrescriptions.find(
                          (r) => r.appointmentId === apt.id
                        );
                        return (
                          <div
                            key={apt.id}
                            className="p-3.5 rounded-xl border bg-card space-y-1.5"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-sm">
                                {format(parseISO(apt.appointmentDate), "MMMM d, yyyy")} •{" "}
                                {apt.appointmentTime}
                              </span>
                              <Badge variant="outline">{apt.ticketCode}</Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              Dentist: {doc?.name} ({doc?.specialty})
                            </p>
                            <p className="text-xs">
                              <strong>Complaint:</strong> {apt.reason}
                            </p>
                            {linkedRx && (
                              <p className="text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1.5 rounded-md border border-emerald-200">
                                <strong>Diagnosis:</strong> {linkedRx.diagnosis}
                              </p>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* TAB 3: Prescriptions */}
          <TabsContent value="prescriptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <FileText className="w-5 h-5 text-primary" />
                  Prescription History
                </CardTitle>
                <CardDescription>
                  {patientPrescriptions.length} prescription(s) issued by your dentist.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                {patientPrescriptions.length === 0 ? (
                  <div className="text-center py-10 text-muted-foreground">
                    <Pill className="w-10 h-10 mx-auto mb-2 opacity-40" />
                    <p>No prescriptions issued yet.</p>
                  </div>
                ) : (
                  patientPrescriptions.map((rx) => {
                    const doc = getDentistById(rx.doctorId) || state.dentists[0];
                    return (
                      <div
                        key={rx.id}
                        className="rounded-xl border bg-card shadow-sm overflow-hidden"
                      >
                        <div className="p-4 border-b bg-muted/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="font-semibold text-base text-foreground">
                                {format(new Date(rx.createdAt), "MMMM d, yyyy")}
                              </span>
                              <Badge variant="outline" className="font-mono text-xs">
                                {rx.rxCode}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground">
                              <strong>Diagnosis:</strong> {rx.diagnosis} •{" "}
                              <strong>Doctor:</strong> {doc.name}
                              {rx.toothNumbers?.length
                                ? ` • Tooth #${rx.toothNumbers.join(", #")}`
                                : ""}
                            </p>
                          </div>

                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => printDentalPrescription(rx, patient, doc)}
                          >
                            <Printer className="w-3.5 h-3.5 mr-1.5" />
                            Print Rx
                          </Button>
                        </div>

                        <div className="overflow-x-auto">
                          <table className="w-full text-sm">
                            <thead className="bg-muted/40 text-xs text-muted-foreground border-b">
                              <tr>
                                <th className="py-2.5 px-3 text-left w-10">#</th>
                                <th className="py-2.5 px-3 text-left">Medicine</th>
                                <th className="py-2.5 px-3 text-left">Dosage</th>
                                <th className="py-2.5 px-3 text-left">Frequency</th>
                                <th className="py-2.5 px-3 text-left">Duration</th>
                                <th className="py-2.5 px-3 text-left">Timing</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {rx.medicines.map((med, idx) => (
                                <tr key={med.id} className="hover:bg-muted/20">
                                  <td className="py-2.5 px-3 text-muted-foreground">{idx + 1}</td>
                                  <td className="py-2.5 px-3 font-medium">
                                    {med.medicineName}
                                    {med.instructions && (
                                      <p className="text-[11px] text-muted-foreground font-normal">
                                        {med.instructions}
                                      </p>
                                    )}
                                  </td>
                                  <td className="py-2.5 px-3">{med.dosage}</td>
                                  <td className="py-2.5 px-3">{med.frequency}</td>
                                  <td className="py-2.5 px-3">{med.duration}</td>
                                  <td className="py-2.5 px-3 capitalize">
                                    {med.mealTiming.replace("_", " ")}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {rx.notes && (
                          <div className="px-4 py-2.5 bg-amber-50/60 border-t text-xs text-amber-950">
                            <strong>Notes:</strong> {rx.notes}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TAB 4: Appointments */}
          <TabsContent value="appointments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-primary" />
                  Appointments History &amp; Bookings
                </CardTitle>
                <CardDescription>
                  Track your past visits, active bookings, or book a new appointment.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    Previous Appointments ({previousAppointments.length})
                  </h3>
                  {previousAppointments.length === 0 ? (
                    <div className="rounded-lg border border-dashed p-5 text-center text-sm text-muted-foreground">
                      No previous appointments yet.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {previousAppointments.map((apt) => {
                        const doc = getDentistById(apt.doctorId);
                        return (
                          <div
                            key={apt.id}
                            className="p-4 rounded-xl border bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm">
                                  {apt.appointmentDate} • {apt.appointmentTime}
                                </span>
                                <Badge variant="outline" className="font-mono text-xs">
                                  {apt.ticketCode}
                                </Badge>
                                <Badge
                                  variant={
                                    apt.status === "completed" ? "outline" : "destructive"
                                  }
                                  className={
                                    apt.status === "completed"
                                      ? "border-emerald-500 text-emerald-700"
                                      : ""
                                  }
                                >
                                  {apt.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {doc?.name} ({doc?.specialty}) — {apt.reason}
                              </p>
                              {apt.denialReason && (
                                <p className="text-xs text-destructive">
                                  Note: {apt.denialReason}
                                </p>
                              )}
                            </div>

                            {apt.status === "completed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => setActiveTab("prescriptions")}
                              >
                                View Rx
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {upcomingAppointments.length > 0 && (
                  <div className="space-y-3 pt-2 border-t">
                    <h3 className="text-sm font-semibold text-foreground">
                      Upcoming / Active Appointments ({upcomingAppointments.length})
                    </h3>
                    <div className="space-y-2.5">
                      {upcomingAppointments.map((apt) => {
                        const doc = getDentistById(apt.doctorId);
                        return (
                          <div
                            key={apt.id}
                            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                              apt.status === "confirmed"
                                ? "bg-emerald-50/50 border-emerald-200"
                                : "bg-amber-50/50 border-amber-200"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="font-semibold text-sm">
                                  {apt.appointmentDate} • {apt.appointmentTime}
                                </span>
                                <Badge variant="outline" className="font-mono text-xs">
                                  {apt.ticketCode}
                                </Badge>
                                <Badge
                                  className={
                                    apt.status === "confirmed"
                                      ? "bg-emerald-600 hover:bg-emerald-600"
                                      : "bg-amber-500 hover:bg-amber-500"
                                  }
                                >
                                  {apt.status === "confirmed" ? "Confirmed" : "Pending Doctor Review"}
                                </Badge>
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {doc?.name} ({doc?.chairNumber}) — {apt.reason}
                              </p>
                            </div>
                            {apt.status === "confirmed" && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="border-emerald-400 text-emerald-800 hover:bg-emerald-50"
                                onClick={() => setTicketApt(apt)}
                              >
                                <Ticket className="w-4 h-4 mr-1.5" />
                                Ticket QR
                              </Button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t flex items-center justify-between gap-4">
                  <p className="text-xs text-muted-foreground">
                    Need a dental checkup, pain consultation, or follow-up?
                  </p>
                  <Button onClick={() => openBookWithDoctor()} size="lg" className="px-6">
                    <Plus className="w-4 h-4 mr-2" />
                    New Appointment
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>

      <BookAppointmentDialog
        open={bookOpen}
        onOpenChange={setBookOpen}
        patient={patient}
        defaultDoctorId={preselectedDoctorId}
      />

      <TicketDialog
        open={!!ticketApt}
        onOpenChange={(open) => !open && setTicketApt(null)}
        appointment={ticketApt}
        patient={patient}
        doctor={(ticketApt && getDentistById(ticketApt.doctorId)) || state.dentists[0]}
      />
    </div>
  );
}
