import { format } from "date-fns";
import { AlertTriangle, Calendar, FileText, Pill, Printer, User } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Patient } from "@/types/dental";
import { useClinic } from "@/context/ClinicContext";
import { printDentalPrescription } from "@/lib/printDentalDocument";

interface PatientHistorySheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  patient: Patient | null;
}

export default function PatientHistorySheet({
  open,
  onOpenChange,
  patient,
}: PatientHistorySheetProps) {
  const { state, getDentistById } = useClinic();
  if (!patient) return null;

  const visits = state.appointments
    .filter((a) => a.patientId === patient.id)
    .sort((a, b) => b.appointmentDate.localeCompare(a.appointmentDate));

  const prescriptions = state.prescriptions
    .filter((rx) => rx.patientId === patient.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const plans = state.treatmentPlans
    .filter((tp) => tp.patientId === patient.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[88vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-primary" />
            {patient.fullName} — Dental History & Records
          </DialogTitle>
          <DialogDescription>
            {patient.patientCode} • {patient.phone} • {patient.dentalProgram} • Emergency:{" "}
            {patient.emergencyContact || "N/A"}
          </DialogDescription>
        </DialogHeader>

        {/* Clinical Summary Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
          <div className="p-2.5 rounded-lg bg-muted/50 border">
            <span className="text-muted-foreground block">Age / Gender</span>
            <span className="font-semibold">
              {patient.age} yrs • {patient.gender}
            </span>
          </div>
          <div className="p-2.5 rounded-lg bg-muted/50 border">
            <span className="text-muted-foreground block">Blood Group</span>
            <span className="font-semibold">{patient.bloodGroup}</span>
          </div>
          <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 col-span-2">
            <span className="text-amber-800 font-semibold flex items-center gap-1">
              <AlertTriangle className="w-3.5 h-3.5" />
              Allergies & Conditions
            </span>
            <span className="text-amber-950 block mt-0.5">
              {patient.allergies} • {patient.chronicConditions}
            </span>
          </div>
        </div>

        <Tabs defaultValue="prescriptions" className="mt-2">
          <TabsList className="grid grid-cols-3 w-full">
            <TabsTrigger value="prescriptions" className="gap-1.5">
              <Pill className="w-3.5 h-3.5" />
              Prescriptions ({prescriptions.length})
            </TabsTrigger>
            <TabsTrigger value="visits" className="gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              Visits ({visits.length})
            </TabsTrigger>
            <TabsTrigger value="plans" className="gap-1.5">
              <FileText className="w-3.5 h-3.5" />
              Procedures ({plans.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="prescriptions" className="space-y-3 mt-4">
            {prescriptions.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No previous prescriptions for this patient.
              </p>
            ) : (
              prescriptions.map((rx) => {
                const doc = getDentistById(rx.doctorId) || state.dentists[0];
                return (
                  <div key={rx.id} className="rounded-lg border p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-semibold text-sm">
                          {format(new Date(rx.createdAt), "MMM d, yyyy")}
                        </span>
                        <span className="text-xs text-muted-foreground ml-2">
                          ({rx.rxCode}) • {doc.name}
                        </span>
                      </div>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={() => printDentalPrescription(rx, patient, doc)}
                      >
                        <Printer className="w-3 h-3 mr-1" />
                        Print
                      </Button>
                    </div>
                    <p className="text-xs text-emerald-900 bg-emerald-50 px-2.5 py-1 rounded">
                      <strong>Diagnosis:</strong> {rx.diagnosis}
                    </p>
                    <div className="space-y-1 text-xs">
                      {rx.medicines.map((m, i) => (
                        <div key={m.id} className="flex justify-between border-b last:border-b-0 py-1">
                          <span className="font-medium">
                            {i + 1}. {m.medicineName} ({m.dosage})
                          </span>
                          <span className="text-muted-foreground">
                            {m.frequency} • {m.duration}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })
            )}
          </TabsContent>

          <TabsContent value="visits" className="space-y-2.5 mt-4">
            {visits.map((v) => {
              const doc = getDentistById(v.doctorId);
              return (
                <div key={v.id} className="rounded-lg border p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">
                      {v.appointmentDate} at {v.appointmentTime}
                    </span>
                    <Badge variant="outline">{v.status}</Badge>
                  </div>
                  <p className="text-muted-foreground">
                    {doc?.name} • {v.ticketCode}
                    {v.dentalArea ? ` • ${v.dentalArea}` : ""}
                  </p>
                  <p>{v.reason}</p>
                  {v.patientNotes && (
                    <p className="text-muted-foreground italic">
                      Patient note: {v.patientNotes}
                    </p>
                  )}
                </div>
              );
            })}
          </TabsContent>

          <TabsContent value="plans" className="space-y-2.5 mt-4">
            {plans.length === 0 ? (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No treatment plans recorded yet.
              </p>
            ) : (
              plans.map((p) => (
                <div key={p.id} className="rounded-lg border p-3 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{p.procedureName}</span>
                    <Badge variant="secondary">{p.phase}</Badge>
                  </div>
                  <p className="text-muted-foreground">
                    Teeth #{p.toothNumbers.join(", #")} • {p.planCode}
                  </p>
                  <p>{p.clinicalNotes}</p>
                </div>
              ))
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
