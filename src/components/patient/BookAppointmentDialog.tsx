import { useEffect, useState } from "react";
import { format, addDays } from "date-fns";
import { CalendarPlus, Clock, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useClinic } from "@/context/ClinicContext";
import { Patient } from "@/types/dental";
import { toast } from "sonner";

interface BookAppointmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient?: Patient | null;
  defaultDoctorId?: string;
  onBooked?: () => void;
}

const COMMON_REASONS = [
  "Toothache / Severe pain",
  "Routine dental checkup & scaling",
  "Cavity / Sensitivity to cold",
  "Swollen or bleeding gums",
  "Wisdom tooth pain / swelling",
  "Root canal follow-up / Crown",
];

export default function BookAppointmentDialog({
  open,
  onOpenChange,
  patient,
  defaultDoctorId,
  onBooked,
}: BookAppointmentDialogProps) {
  const { state, bookAppointment } = useClinic();

  // Patient intake fields (syncs directly to Doctor side)
  const [fullName, setFullName] = useState(patient?.fullName || "");
  const [phone, setPhone] = useState(patient?.phone || "");
  const [age, setAge] = useState(patient?.age ? String(patient.age) : "28");
  const [gender, setGender] = useState<"Male" | "Female" | "Other">(patient?.gender || "Other");
  const [bloodGroup, setBloodGroup] = useState(patient?.bloodGroup || "O+");
  const [allergies, setAllergies] = useState(patient?.allergies || "");
  const [chronicConditions, setChronicConditions] = useState(patient?.chronicConditions || "");
  const [whatsappOptIn, setWhatsappOptIn] = useState(patient?.whatsappOptIn ?? true);

  // Appointment fields
  const [doctorId, setDoctorId] = useState(
    defaultDoctorId || state.dentists[0]?.id || "doc-1"
  );
  const [appointmentDate, setAppointmentDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [appointmentTime, setAppointmentTime] = useState("11:00");
  const [dentalArea, setDentalArea] = useState("");
  const [painLevel, setPainLevel] = useState<"mild" | "moderate" | "severe">("mild");
  const [reason, setReason] = useState("");
  const [patientNotes, setPatientNotes] = useState("");

  useEffect(() => {
    if (open) {
      if (defaultDoctorId) {
        setDoctorId(defaultDoctorId);
        const doc = state.dentists.find((d) => d.id === defaultDoctorId);
        if (doc?.todaySlots?.[0]) setAppointmentTime(doc.todaySlots[0]);
      }
      if (patient) {
        setFullName(patient.fullName);
        setPhone(patient.phone);
        setAge(String(patient.age));
        setGender(patient.gender);
        setBloodGroup(patient.bloodGroup);
        setAllergies(patient.allergies);
        setChronicConditions(patient.chronicConditions);
        setWhatsappOptIn(patient.whatsappOptIn);
      }
    }
  }, [open, defaultDoctorId, patient, state.dentists]);

  const selectedDoctor = state.dentists.find((d) => d.id === doctorId);
  const slots = selectedDoctor?.todaySlots || ["10:00", "11:30", "15:00", "16:30"];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim()) {
      toast.error("Please enter your full name");
      return;
    }
    const digits = phone.replace(/\D/g, "");
    if (digits.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }
    if (!reason.trim()) {
      toast.error("Please describe your dental concern or select a quick reason");
      return;
    }

    const { appointment } = bookAppointment({
      patientId: patient?.id,
      patientIntake: {
        fullName: fullName.trim(),
        phone: phone.trim(),
        age: Number(age) || 28,
        gender,
        bloodGroup: bloodGroup.trim() || "O+",
        allergies: allergies.trim() || "None reported",
        chronicConditions: chronicConditions.trim() || "None",
        whatsappOptIn,
      },
      doctorId,
      appointmentDate,
      appointmentTime,
      reason,
      dentalArea,
      painLevel,
      patientNotes,
    });

    toast.success(`Appointment requested (${appointment.ticketCode})`, {
      description: "Your intake details and booking are now visible to the doctor.",
    });

    setReason("");
    setDentalArea("");
    setPatientNotes("");
    onOpenChange(false);
    onBooked?.();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarPlus className="w-5 h-5 text-secondary" />
            Book Dental Appointment &amp; Patient Intake
          </DialogTitle>
          <DialogDescription>
            Fill in your details and symptoms below. Everything you submit updates directly on the doctor&apos;s queue.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Section 1: Patient Details */}
          <div className="rounded-xl border bg-muted/25 p-4 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              1. Patient Details
            </p>
            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="intake-name">Full Name *</Label>
                <Input
                  id="intake-name"
                  placeholder="e.g., Aarav Sharma"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="intake-phone">Mobile Number *</Label>
                <Input
                  id="intake-phone"
                  placeholder="+91 98765 43210"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label htmlFor="intake-age">Age</Label>
                <Input
                  id="intake-age"
                  type="number"
                  min={1}
                  max={110}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label>Gender</Label>
                <Select
                  value={gender}
                  onValueChange={(v) => setGender(v as "Male" | "Female" | "Other")}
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
                <Label htmlFor="intake-blood">Blood Group</Label>
                <Input
                  id="intake-blood"
                  placeholder="O+"
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="intake-allergies">Drug Allergies</Label>
                <Input
                  id="intake-allergies"
                  placeholder="e.g., Penicillin, Sulfa, or None"
                  value={allergies}
                  onChange={(e) => setAllergies(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <Label htmlFor="intake-conditions">Medical Conditions</Label>
                <Input
                  id="intake-conditions"
                  placeholder="e.g., Diabetes, BP, or None"
                  value={chronicConditions}
                  onChange={(e) => setChronicConditions(e.target.value)}
                />
              </div>
            </div>

            <div className="flex items-center space-x-2 pt-1">
              <Checkbox
                id="wa-optin"
                checked={whatsappOptIn}
                onCheckedChange={(checked) => setWhatsappOptIn(Boolean(checked))}
              />
              <Label htmlFor="wa-optin" className="text-xs text-muted-foreground font-normal cursor-pointer">
                Opt in for future WhatsApp appointment &amp; prescription notifications
              </Label>
            </div>
          </div>

          {/* Section 2: Appointment Details */}
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              2. Appointment &amp; Symptoms
            </p>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Select Dentist</Label>
                <Select
                  value={doctorId}
                  onValueChange={(val) => {
                    setDoctorId(val);
                    const doc = state.dentists.find((d) => d.id === val);
                    if (doc?.todaySlots?.[0]) {
                      setAppointmentTime(doc.todaySlots[0]);
                    }
                  }}
                >
                  <SelectTrigger>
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
                <Label>Pain / Urgency Level</Label>
                <Select
                  value={painLevel}
                  onValueChange={(v) => setPainLevel(v as "mild" | "moderate" | "severe")}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mild">Mild (Routine / Checkup)</SelectItem>
                    <SelectItem value="moderate">Moderate (Discomfort / Sensitivity)</SelectItem>
                    <SelectItem value="severe">Severe (Acute Pain / Swelling)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="apt-date">Preferred Date</Label>
                <Input
                  id="apt-date"
                  type="date"
                  min={format(new Date(), "yyyy-MM-dd")}
                  max={format(addDays(new Date(), 30), "yyyy-MM-dd")}
                  value={appointmentDate}
                  onChange={(e) => setAppointmentDate(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label>Time Slot</Label>
                <Select value={appointmentTime} onValueChange={setAppointmentTime}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {slots.map((slot) => (
                      <SelectItem key={slot} value={slot}>
                        <span className="flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          {slot}
                        </span>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5 col-span-2 sm:col-span-1">
                <Label htmlFor="dental-area">Tooth / Area</Label>
                <Input
                  id="dental-area"
                  placeholder="e.g., Lower left molar"
                  value={dentalArea}
                  onChange={(e) => setDentalArea(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="apt-reason">Symptoms / Reason for Visit *</Label>
              <div className="flex flex-wrap gap-1.5">
                {COMMON_REASONS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setReason(preset)}
                    className="text-[11px] px-2.5 py-1 rounded-full border bg-muted/60 hover:bg-accent hover:border-secondary/40 transition-colors"
                  >
                    {preset}
                  </button>
                ))}
              </div>
              <Textarea
                id="apt-reason"
                rows={2}
                placeholder="Describe pain, swelling, sensitivity, or checkup need..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="apt-notes">Additional Notes for Doctor (optional)</Label>
              <Input
                id="apt-notes"
                placeholder="Any recent X-rays, ongoing medicines, or scheduling preferences..."
                value={patientNotes}
                onChange={(e) => setPatientNotes(e.target.value)}
              />
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="gap-1.5">
              <CheckCircle2 className="w-4 h-4" />
              Submit Appointment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
