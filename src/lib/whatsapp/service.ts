import { Appointment, Dentist, Patient, Prescription } from "@/types/dental";
import { createWhatsAppProvider } from "./providers";
import {
  formatAppointmentBookedMessage,
  formatAppointmentCancelledMessage,
  formatPrescriptionWhatsAppBody,
  formatTicketWhatsAppBody,
  normalizePhone,
} from "./templates";
import {
  WhatsAppConfig,
  WhatsAppDispatchRequest,
  WhatsAppDispatchResult,
  WhatsAppProvider,
} from "./types";

function readEnvConfig(): WhatsAppConfig {
  const env = (import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {};
  const enabled = env.VITE_WHATSAPP_ENABLED === "true";
  const provider = (env.VITE_WHATSAPP_PROVIDER as WhatsAppConfig["provider"]) || "noop";

  return {
    enabled,
    provider: enabled ? provider : "noop",
    supabaseUrl: env.VITE_SUPABASE_URL,
    supabaseAnonKey: env.VITE_SUPABASE_ANON_KEY,
    edgeFunctionName: env.VITE_WHATSAPP_EDGE_FUNCTION || "whatsapp-send",
  };
}

export class WhatsAppNotificationService {
  private config: WhatsAppConfig;
  private provider: WhatsAppProvider;

  constructor(initialConfig: WhatsAppConfig = readEnvConfig()) {
    this.config = initialConfig;
    this.provider = createWhatsAppProvider(initialConfig);
  }

  configure(nextConfig: Partial<WhatsAppConfig>) {
    this.config = { ...this.config, ...nextConfig };
    this.provider = createWhatsAppProvider(this.config);
  }

  getConfig(): WhatsAppConfig {
    return { ...this.config };
  }

  async dispatch(
    request: WhatsAppDispatchRequest,
    opts?: { patientOptIn?: boolean }
  ): Promise<WhatsAppDispatchResult> {
    if (opts?.patientOptIn === false) {
      return {
        id: `wa-evt-${crypto.randomUUID().slice(0, 8)}`,
        event: request.event,
        provider: this.provider.name,
        status: "skipped_opted_out",
        toPhone: normalizePhone(request.toPhone),
        timestamp: new Date().toISOString(),
      };
    }
    return this.provider.send(request);
  }

  notifyAppointmentBooked(appointment: Appointment, patient: Patient, doctor: Dentist) {
    return this.dispatch(
      {
        event: "appointment.booked",
        toPhone: patient.phone,
        recipientName: patient.fullName,
        templateName: "dental_appointment_booked",
        body: formatAppointmentBookedMessage(appointment, patient, doctor),
        metadata: {
          appointmentId: appointment.id,
          ticketCode: appointment.ticketCode,
          patientId: patient.id,
          doctorId: doctor.id,
        },
      },
      { patientOptIn: patient.whatsappOptIn }
    );
  }

  notifyAppointmentConfirmed(appointment: Appointment, patient: Patient, doctor: Dentist) {
    return this.dispatch(
      {
        event: "appointment.confirmed",
        toPhone: patient.phone,
        recipientName: patient.fullName,
        templateName: "dental_appointment_confirmed",
        body: formatTicketWhatsAppBody(appointment, patient, doctor),
        metadata: {
          appointmentId: appointment.id,
          ticketCode: appointment.ticketCode,
          patientId: patient.id,
          doctorId: doctor.id,
        },
      },
      { patientOptIn: patient.whatsappOptIn }
    );
  }

  notifyAppointmentCancelled(appointment: Appointment, patient: Patient, reason?: string) {
    return this.dispatch(
      {
        event: "appointment.cancelled",
        toPhone: patient.phone,
        recipientName: patient.fullName,
        templateName: "dental_appointment_cancelled",
        body: formatAppointmentCancelledMessage(appointment, patient, reason),
        metadata: {
          appointmentId: appointment.id,
          ticketCode: appointment.ticketCode,
          patientId: patient.id,
        },
      },
      { patientOptIn: patient.whatsappOptIn }
    );
  }

  notifyPrescriptionIssued(prescription: Prescription, patient: Patient, doctor: Dentist) {
    return this.dispatch(
      {
        event: "prescription.issued",
        toPhone: patient.phone,
        recipientName: patient.fullName,
        templateName: "dental_prescription_issued",
        body: formatPrescriptionWhatsAppBody(prescription, patient, doctor),
        metadata: {
          prescriptionId: prescription.id,
          rxCode: prescription.rxCode,
          patientId: patient.id,
          doctorId: doctor.id,
        },
      },
      { patientOptIn: patient.whatsappOptIn }
    );
  }
}

export const whatsappService = new WhatsAppNotificationService();
