import { Appointment, Dentist, Patient, Prescription } from "@/types/dental";

export function normalizePhone(raw: string): string {
  const digits = raw.replace(/\D/g, "");
  if (digits.length === 10) return `+91${digits}`;
  if (digits.startsWith("91") && digits.length === 12) return `+${digits}`;
  return raw.startsWith("+") ? raw : `+${digits}`;
}

export function buildWaMeUrl(phone: string, text: string): string {
  const digits = normalizePhone(phone).replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export function formatAppointmentBookedMessage(
  appointment: Appointment,
  patient: Patient,
  doctor: Dentist
): string {
  return [
    `*DentaCare Clinic — Appointment Request Received*`,
    `Ticket ID: *${appointment.ticketCode}*`,
    `Patient: ${patient.fullName}`,
    `Dentist: ${doctor.name} (${doctor.specialty})`,
    `Requested Slot: ${appointment.appointmentDate} at ${appointment.appointmentTime}`,
    `Reason: ${appointment.reason}`,
    ``,
    `Our clinic will confirm your slot shortly.`,
  ].join("\n");
}

export function formatTicketWhatsAppBody(
  appointment: Appointment,
  patient: Patient,
  doctor: Dentist
): string {
  return [
    `*DentaCare Clinic — Confirmed Appointment Ticket*`,
    `Ticket ID: *${appointment.ticketCode}*`,
    `Patient: ${patient.fullName} (${patient.patientCode})`,
    `Dentist: ${doctor.name} (${doctor.specialty})`,
    `Chair / Room: ${doctor.chairNumber}`,
    `Date & Time: ${appointment.appointmentDate} at ${appointment.appointmentTime}`,
    `Reason: ${appointment.reason}`,
    `Status: Confirmed`,
    ``,
    `Please arrive 10 mins early and show Ticket *${appointment.ticketCode}* at reception.`,
  ].join("\n");
}

export function formatAppointmentCancelledMessage(
  appointment: Appointment,
  patient: Patient,
  reason?: string
): string {
  return [
    `*DentaCare Clinic — Appointment Update*`,
    `Hello ${patient.fullName},`,
    `Your appointment (*${appointment.ticketCode}*) on ${appointment.appointmentDate} at ${appointment.appointmentTime} has been cancelled.`,
    reason ? `Note: ${reason}` : "",
    `Please visit the patient portal to pick another slot.`,
  ]
    .filter(Boolean)
    .join("\n");
}

export function formatPrescriptionWhatsAppBody(
  prescription: Prescription,
  patient: Patient,
  doctor: Dentist
): string {
  const medLines = prescription.medicines.map(
    (m, i) =>
      `${i + 1}. *${m.medicineName}* (${m.dosage}) — ${m.frequency} for ${m.duration} [${m.mealTiming.replace("_", " ")}]`
  );

  return [
    `*DentaCare Clinic — Digital Dental Prescription*`,
    `Rx Code: *${prescription.rxCode}*`,
    `Patient: ${patient.fullName} (${patient.patientCode})`,
    `Prescribed By: ${doctor.name} (${doctor.specialty})`,
    `Diagnosis: ${prescription.diagnosis || "Dental consultation"}`,
    prescription.toothNumbers?.length
      ? `Tooth/Area: #${prescription.toothNumbers.join(", #")}`
      : "",
    ``,
    `*Medicines:*`,
    ...(medLines.length > 0 ? medLines : ["No oral medicines prescribed"]),
    prescription.notes ? `\n*Doctor Notes:* ${prescription.notes}` : "",
    ``,
    `View & print anytime in your DentaCare Patient Portal.`,
  ]
    .filter(Boolean)
    .join("\n");
}
