import { useState } from "react";
import {
  Pill,
  Plus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  Printer,
} from "lucide-react";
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
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DentalMedicineCombobox from "./DentalMedicineCombobox";
import { DentalMedicineEntry, FDI_TEETH } from "@/data/dentalMedicines";
import { Dentist, Patient, PrescriptionMedicine } from "@/types/dental";
import { useClinic } from "@/context/ClinicContext";
import { printDentalPrescription } from "@/lib/printDentalDocument";
import { toast } from "sonner";

interface DentalPrescriptionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointmentId: string;
  patient: Patient;
  doctor: Dentist;
}

const FREQUENCY_OPTIONS = [
  "Once daily",
  "Twice daily",
  "Three times daily",
  "Four times daily",
  "As needed (SOS)",
];

const DURATION_OPTIONS = [
  "3 days",
  "5 days",
  "7 days",
  "10 days",
  "14 days",
  "30 days",
];

const createEmptyMed = (): PrescriptionMedicine => ({
  id: crypto.randomUUID(),
  medicineName: "",
  dosage: "",
  frequency: "Twice daily",
  duration: "5 days",
  mealTiming: "after_meal",
  instructions: "",
});

export default function DentalPrescriptionDialog({
  open,
  onOpenChange,
  appointmentId,
  patient,
  doctor,
}: DentalPrescriptionDialogProps) {
  const { issuePrescriptionAndComplete } = useClinic();
  const [diagnosis, setDiagnosis] = useState("");
  const [notes, setNotes] = useState("");
  const [selectedTeeth, setSelectedTeeth] = useState<string[]>([]);
  const [medicines, setMedicines] = useState<PrescriptionMedicine[]>([createEmptyMed()]);

  const toggleTooth = (tooth: string) => {
    setSelectedTeeth((prev) =>
      prev.includes(tooth) ? prev.filter((t) => t !== tooth) : [...prev, tooth]
    );
  };

  const updateMed = (
    id: string,
    patch: Partial<PrescriptionMedicine>
  ) => {
    setMedicines((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  const handleSelectEntry = (
    id: string,
    entry: DentalMedicineEntry,
    kw?: string
  ) => {
    // Check allergy safety (e.g. Penicillin allergy vs Amoxicillin)
    if (
      patient.allergies.toLowerCase().includes("penicillin") &&
      entry.name.toLowerCase().includes("amoxicillin")
    ) {
      toast.warning("Allergy Alert: Patient has Penicillin allergy!", {
        description: "Consider Azithromycin or Clindamycin instead.",
      });
    }

    updateMed(id, {
      medicineName: entry.name,
      keywordTag: kw,
      dosage: entry.defaultDosage,
      frequency: entry.defaultFrequency,
      duration: entry.defaultDuration,
    });
  };

  const handleSaveAndSend = (e: React.FormEvent) => {
    e.preventDefault();
    const validMeds = medicines.filter((m) => m.medicineName.trim() && m.dosage.trim());
    if (validMeds.length === 0 && !diagnosis.trim()) {
      toast.error("Add a diagnosis or at least one medicine with dosage.");
      return;
    }

    const prescription = issuePrescriptionAndComplete({
      appointmentId,
      patientId: patient.id,
      doctorId: doctor.id,
      diagnosis: diagnosis || "Dental Consultation",
      toothNumbers: selectedTeeth,
      notes,
      medicines: validMeds,
    });

    toast.success(`Prescription ${prescription.rxCode} saved`, {
      description: `Available immediately in ${patient.fullName}'s Patient Portal.`,
    });

    setDiagnosis("");
    setNotes("");
    setSelectedTeeth([]);
    setMedicines([createEmptyMed()]);
    onOpenChange(false);
  };

  const handlePreviewPrint = () => {
    const validMeds = medicines.filter((m) => m.medicineName.trim());
    printDentalPrescription(
      {
        id: "preview",
        rxCode: "RX-PREVIEW",
        appointmentId,
        patientId: patient.id,
        doctorId: doctor.id,
        diagnosis: diagnosis || "Dental Consultation",
        toothNumbers: selectedTeeth,
        notes,
        medicines: validMeds,
        whatsappStatus: "queued",
        createdAt: new Date().toISOString(),
      },
      patient,
      doctor
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Pill className="w-5 h-5 text-primary" />
            Prescribe Dental Medicine — {patient.fullName}
          </DialogTitle>
          <DialogDescription>
            Type medicine keywords only (e.g. &ldquo;amox&rdquo;, &ldquo;pain&rdquo;, &ldquo;rinse&rdquo;). Saving updates the patient&apos;s portal immediately.
          </DialogDescription>
        </DialogHeader>

        {patient.allergies &&
          !patient.allergies.toLowerCase().startsWith("none") &&
          !patient.allergies.toLowerCase().startsWith("no known") && (
            <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 flex items-center gap-2.5 text-xs text-destructive font-medium">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Allergy Warning: {patient.allergies}</span>
            </div>
          )}

        <form onSubmit={handleSaveAndSend} className="space-y-5">
          <div className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="rx-diagnosis">Dental Diagnosis</Label>
              <Input
                id="rx-diagnosis"
                placeholder="e.g., Acute Pulpitis Tooth #36 / Post-extraction care"
                value={diagnosis}
                onChange={(e) => setDiagnosis(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label>Affected Tooth / FDI (Optional)</Label>
              <div className="flex flex-wrap gap-1 max-h-20 overflow-y-auto p-1.5 border rounded-md bg-muted/30">
                {FDI_TEETH.slice(0, 16).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTooth(t)}
                    className={`text-[11px] px-1.5 py-0.5 rounded border ${
                      selectedTeeth.includes(t)
                        ? "bg-primary text-white border-primary"
                        : "bg-white hover:bg-accent"
                    }`}
                  >
                    #{t}
                  </button>
                ))}
                {FDI_TEETH.slice(16).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => toggleTooth(t)}
                    className={`text-[11px] px-1.5 py-0.5 rounded border ${
                      selectedTeeth.includes(t)
                        ? "bg-primary text-white border-primary"
                        : "bg-white hover:bg-accent"
                    }`}
                  >
                    #{t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Medicines */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <Label className="text-sm font-semibold">
                Prescribed Medicines (Keyword Search)
              </Label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => setMedicines((prev) => [...prev, createEmptyMed()])}
              >
                <Plus className="w-3.5 h-3.5 mr-1" />
                Add Medicine
              </Button>
            </div>

            {medicines.map((med, idx) => (
              <div
                key={med.id}
                className="rounded-xl border bg-muted/20 p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <Badge variant="outline">Medicine #{idx + 1}</Badge>
                  {medicines.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="text-destructive h-7"
                      onClick={() =>
                        setMedicines((prev) => prev.filter((x) => x.id !== med.id))
                      }
                    >
                      <Trash2 className="w-3.5 h-3.5 mr-1" />
                      Remove
                    </Button>
                  )}
                </div>

                <DentalMedicineCombobox
                  value={med.medicineName}
                  onRawChange={(txt) => updateMed(med.id, { medicineName: txt })}
                  onSelectEntry={(entry, kw) => handleSelectEntry(med.id, entry, kw)}
                />

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Dosage</Label>
                    <Input
                      placeholder="500 mg"
                      value={med.dosage}
                      onChange={(e) => updateMed(med.id, { dosage: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Frequency</Label>
                    <Select
                      value={med.frequency}
                      onValueChange={(v) => updateMed(med.id, { frequency: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {FREQUENCY_OPTIONS.map((f) => (
                          <SelectItem key={f} value={f}>
                            {f}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Duration</Label>
                    <Select
                      value={med.duration}
                      onValueChange={(v) => updateMed(med.id, { duration: v })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {DURATION_OPTIONS.map((d) => (
                          <SelectItem key={d} value={d}>
                            {d}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Meal Timing</Label>
                    <Select
                      value={med.mealTiming}
                      onValueChange={(v) =>
                        updateMed(med.id, {
                          mealTiming: v as PrescriptionMedicine["mealTiming"],
                        })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="after_meal">After Meal</SelectItem>
                        <SelectItem value="before_meal">Before Meal</SelectItem>
                        <SelectItem value="with_meal">With Meal</SelectItem>
                        <SelectItem value="bedtime">At Bedtime</SelectItem>
                        <SelectItem value="any_time">Any Time</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Input
                  placeholder="Special dental instructions (e.g. Warm saline rinses 3x/day, do not spit for 24h)..."
                  value={med.instructions || ""}
                  onChange={(e) => updateMed(med.id, { instructions: e.target.value })}
                  className="text-xs"
                />
              </div>
            ))}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="rx-notes">Additional Clinical Notes</Label>
            <Textarea
              id="rx-notes"
              rows={2}
              placeholder="Post-procedure precautions, next visit instructions..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button type="button" variant="outline" onClick={handlePreviewPrint}>
              <Printer className="w-4 h-4 mr-1.5" />
              Print Preview
            </Button>
            <Button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-700 gap-1.5"
            >
              <CheckCircle2 className="w-4 h-4" />
              Save Prescription
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
