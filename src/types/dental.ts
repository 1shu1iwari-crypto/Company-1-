import type { WhatsAppDispatchResult } from "@/lib/whatsapp/types";

export type UserRole = "patient" | "doctor";

export interface SessionUser {
  id: string;
  role: UserRole;
  name: string;
  phone: string;
  patientId?: string;
  doctorId?: string;
}

export interface Dentist {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  chairNumber: string;
  experienceYears: number;
  shiftStart: string; // e.g. "09:00"
  shiftEnd: string;   // e.g. "17:00"
  availableToday: boolean;
  todaySlots: string[];
  avatarInitials: string;
  bio: string;
}

export interface Patient {
  id: string;
  patientCode: string;
  fullName: string;
  phone: string; // 10-digit or E.164
  whatsappOptIn: boolean;
  age: number;
  gender: "Male" | "Female" | "Other";
  bloodGroup: string;
  allergies: string;
  chronicConditions: string;
  dentalProgram: string;
  emergencyContact: string;
  registeredAt: string;
  updatedAt?: string;
}

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled";

export type PriorityLevel = "low" | "medium" | "high";

export interface AiTriageReport {
  urgency: PriorityLevel;
  confidence: number;
  recommendedSpecialty: string;
  suggestedDoctorId: string;
  suggestedSlot: string;
  conflictFree: boolean;
  autoConfirmEligible: boolean;
  summary: string;
  analyzedAt: string;
}

export interface Appointment {
  id: string;
  ticketCode: string;
  patientId: string;
  doctorId: string;
  appointmentDate: string; // YYYY-MM-DD
  appointmentTime: string; // HH:mm
  reason: string;
  dentalArea?: string;
  painLevel?: "mild" | "moderate" | "severe";
  patientNotes?: string;
  status: AppointmentStatus;
  priority: PriorityLevel;
  aiTriage?: AiTriageReport;
  staffConfirmedBy?: string;
  doctorConfirmedAt?: string;
  denialReason?: string;
  feeEstimate?: number;
  createdAt: string;
}

export interface PrescriptionMedicine {
  id: string;
  medicineName: string;
  keywordTag?: string;
  dosage: string;
  frequency: string;
  duration: string;
  mealTiming: "before_meal" | "after_meal" | "with_meal" | "bedtime" | "any_time";
  instructions?: string;
}

export interface Prescription {
  id: string;
  rxCode: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  diagnosis: string;
  toothNumbers?: string[];
  notes?: string;
  medicines: PrescriptionMedicine[];
  whatsappStatus: "sent" | "queued" | "skipped";
  createdAt: string;
}

export interface TreatmentPlan {
  id: string;
  planCode: string;
  appointmentId: string;
  patientId: string;
  doctorId: string;
  toothNumbers: string[];
  procedureName: string;
  phase: "planned" | "in_progress" | "completed";
  clinicalNotes: string;
  followUpDate?: string;
  estimatedCost?: number;
  createdAt: string;
}

export interface ClinicSyncEvent {
  id: string;
  type:
    | "patient_updated"
    | "appointment_booked"
    | "appointment_confirmed"
    | "appointment_cancelled"
    | "prescription_issued"
    | "treatment_saved";
  summary: string;
  timestamp: string;
}

export interface DentalClinicState {
  dentists: Dentist[];
  patients: Patient[];
  appointments: Appointment[];
  prescriptions: Prescription[];
  treatmentPlans: TreatmentPlan[];
  whatsappLogs: WhatsAppDispatchResult[];
  lastUpdatedAt: string;
  lastSyncEvent?: ClinicSyncEvent;
}
