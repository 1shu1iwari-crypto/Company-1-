import { useState } from "react";
import { ClipboardCheck } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DENTAL_PROCEDURES, FDI_TEETH } from "@/data/dentalMedicines";
import { Dentist, Patient } from "@/types/dental";
import { useClinic } from "@/context/ClinicContext";
import { toast } from "sonner";

interface DentalTreatmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: string;
  patient: Patient;
  doctor: Dentist;
}

export default function DentalTreatmentDialog({
  open,
  onOpenChange,
  appointmentId,
  patient,
  doctor,
}: DentalTreatmentDialogProps) {
  const { saveTreatmentPlan } = useClinic();
  const [procedureName, setProcedureName] = useState(DENTAL_PROCEDURES[3]);
  const [phase, setPhase] = useState<"planned" | "in_progress" | "completed">("in_progress");
  const [selectedTeeth, setSelectedTeeth] = useState<string[]>(["36"]);
  const [clinicalNotes, setClinicalNotes] = useState("");
  const [followUpDate, setFollowUpDate] = useState("");
  const [estimatedCost, setEstimatedCost] = useState("2500");

  const toggleTooth = (t: string) => {
    setSelectedTeeth((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clinicalNotes.trim()) {
      toast.error("Please enter clinical procedure notes");
      return;
    }

    const plan = saveTreatmentPlan({
      appointmentId,
      patientId: patient.id,
      doctorId: doctor.id,
      toothNumbers: selectedTeeth.length > 0 ? selectedTeeth : ["General"],
      procedureName,
      phase,
      clinicalNotes: clinicalNotes.trim(),
      followUpDate: followUpDate || undefined,
      estimatedCost: estimatedCost ? Number(estimatedCost) : undefined,
    });

    toast.success(`Treatment Plan ${plan.planCode} saved to patient records`);
    setClinicalNotes("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-secondary" />
            Dental Treatment Plan & Procedure Notes — {patient.fullName}
          </DialogTitle>
          <DialogDescription>
            Record tooth procedures, clinical observations, and follow-up schedule for the patient&apos;s dental record.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Dental Procedure</Label>
              <Select value={procedureName} onValueChange={setProcedureName}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DENTAL_PROCEDURES.map((proc) => (
                    <SelectItem key={proc} value={proc}>
                      {proc}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label>Treatment Phase</Label>
              <Select
                value={phase}
                onValueChange={(v) =>
                  setPhase(v as "planned" | "in_progress" | "completed")
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="planned">Planned</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label>Tooth Numbers (FDI Chart)</Label>
            <div className="flex flex-wrap gap-1 p-2 border rounded-md bg-muted/30 max-h-24 overflow-y-auto">
              {FDI_TEETH.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => toggleTooth(t)}
                  className={`text-[11px] px-2 py-0.5 rounded border ${
                    selectedTeeth.includes(t)
                      ? "bg-secondary text-white border-secondary"
                      : "bg-white hover:bg-accent"
                  }`}
                >
                  #{t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="tp-followup">Follow-up Date (optional)</Label>
              <Input
                id="tp-followup"
                type="date"
                value={followUpDate}
                onChange={(e) => setFollowUpDate(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tp-cost">Estimated Procedure Fee (₹)</Label>
              <Input
                id="tp-cost"
                type="number"
                value={estimatedCost}
                onChange={(e) => setEstimatedCost(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="tp-notes">Clinical Procedure Notes</Label>
            <Textarea
              id="tp-notes"
              rows={3}
              placeholder="E.g., Local anesthesia 2% lignocaine administered, canals shaped & irrigated, temporary restoration placed..."
              value={clinicalNotes}
              onChange={(e) => setClinicalNotes(e.target.value)}
              required
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="secondary">
              Save Treatment Plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
