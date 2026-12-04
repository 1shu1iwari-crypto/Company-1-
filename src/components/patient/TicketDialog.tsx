import { QRCodeSVG } from "qrcode.react";
import { CheckCircle2, Printer, Ticket } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Appointment, Dentist, Patient } from "@/types/dental";

interface TicketDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  appointment: Appointment | null;
  patient: Patient;
  doctor: Dentist;
}

export default function TicketDialog({
  open,
  onOpenChange,
  appointment,
  patient,
  doctor,
}: TicketDialogProps) {
  if (!appointment) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ticket className="w-5 h-5 text-emerald-600" />
            Confirmed Appointment Ticket
          </DialogTitle>
          <DialogDescription>
            Present this ticket ID or QR code at DentaCare Clinic reception.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-xl border-2 border-dashed border-emerald-500/40 bg-emerald-50/40 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold">
                Ticket ID
              </p>
              <p className="text-lg font-bold text-primary font-mono">
                {appointment.ticketCode}
              </p>
            </div>
            <Badge className="bg-emerald-600 hover:bg-emerald-600 gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Confirmed
            </Badge>
          </div>

          <div className="flex items-center gap-4 bg-white p-3.5 rounded-lg border">
            <QRCodeSVG
              value={JSON.stringify({
                ticket: appointment.ticketCode,
                patient: patient.patientCode,
                doctor: doctor.name,
                date: appointment.appointmentDate,
                time: appointment.appointmentTime,
              })}
              size={84}
            />
            <div className="text-xs space-y-1">
              <p className="font-semibold text-sm text-foreground">{patient.fullName}</p>
              <p className="text-muted-foreground">{doctor.name}</p>
              <p className="text-muted-foreground">{doctor.chairNumber}</p>
              <p className="font-medium text-primary">
                {appointment.appointmentDate} • {appointment.appointmentTime}
              </p>
            </div>
          </div>

          <div className="text-xs text-muted-foreground space-y-1">
            <p>
              <strong>Reason:</strong> {appointment.reason}
            </p>
            <p>
              <strong>Confirmed by:</strong>{" "}
              {appointment.staffConfirmedBy || doctor.name}
            </p>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="w-4 h-4 mr-1.5" />
            Print Ticket
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
