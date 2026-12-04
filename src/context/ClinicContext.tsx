import React, { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  Appointment,
  ClinicSyncEvent,
  DentalClinicState,
  Dentist,
  Patient,
  Prescription,
  PrescriptionMedicine,
  PriorityLevel,
  SessionUser,
  TreatmentPlan,
} from "@/types/dental";
import { createInitialClinicState } from "@/data/seedData";
import { analyzeBookingWithAI } from "@/lib/aiStaffEngine";
import { normalizePhone, whatsappService } from "@/lib/whatsapp";

const STORAGE_KEY = "dentacare_clinic_state_v2";
const PATIENT_SESSION_KEY = "dentacare_patient_session_v2";
const DOCTOR_SESSION_KEY = "dentacare_doctor_session_v2";
const SYNC_CHANNEL_NAME = "dentacare_clinic_sync_v2";

export interface PatientIntakeFields {
  fullName: string;
  phone: string;
  age?: number;
  gender?: "Male" | "Female" | "Other";
  bloodGroup?: string;
  allergies?: string;
  chronicConditions?: string;
  dentalProgram?: string;
  emergencyContact?: string;
  whatsappOptIn?: boolean;
}

export interface BookAppointmentInput {
  patientId?: string;
  patientIntake?: PatientIntakeFields;
  doctorId: string;
  appointmentDate: string;
  appointmentTime: string;
  reason: string;
  dentalArea?: string;
  painLevel?: "mild" | "moderate" | "severe";
  patientNotes?: string;
}

interface IssuePrescriptionInput {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  diagnosis: string;
  toothNumbers?: string[];
  notes?: string;
  medicines: PrescriptionMedicine[];
}

interface CreateTreatmentPlanInput {
  appointmentId: string;
  patientId: string;
  doctorId: string;
  toothNumbers: string[];
  procedureName: string;
  phase: "planned" | "in_progress" | "completed";
  clinicalNotes: string;
  followUpDate?: string;
  estimatedCost?: number;
}

interface ClinicContextValue {
  state: DentalClinicState;
  patientSession: SessionUser | null;
  doctorSession: SessionUser | null;
  // Auth (separated per site so Patient and Doctor tabs work simultaneously)
  loginAsPatient: (phone: string, fullName?: string) => SessionUser;
  logoutPatient: () => void;
  loginAsDoctor: (doctorId: string) => SessionUser;
  logoutDoctor: () => void;
  // Patient profile & intake
  updatePatientProfile: (patientId: string, patch: Partial<Patient>) => void;
  // Appointments
  bookAppointment: (input: BookAppointmentInput) => {
    appointment: Appointment;
    patient: Patient;
  };
  confirmAppointment: (
    appointmentId: string,
    opts?: { confirmedBy?: string; doctorId?: string; appointmentTime?: string }
  ) => Appointment | null;
  denyAppointment: (appointmentId: string, reason: string) => void;
  updateAppointmentPriority: (appointmentId: string, priority: PriorityLevel) => void;
  // Doctor Clinical Actions
  issuePrescriptionAndComplete: (input: IssuePrescriptionInput) => Prescription;
  saveTreatmentPlan: (input: CreateTreatmentPlanInput) => TreatmentPlan;
  // Helpers
  getDentistById: (id: string) => Dentist | undefined;
  getPatientById: (id: string) => Patient | undefined;
  resetDemoData: () => void;
}

const ClinicContext = createContext<ClinicContextValue | null>(null);

function loadPersistedState(): DentalClinicState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as DentalClinicState;
      if (parsed?.dentists?.length && parsed?.patients?.length) {
        return {
          ...parsed,
          whatsappLogs: parsed.whatsappLogs || [],
          lastUpdatedAt: parsed.lastUpdatedAt || new Date().toISOString(),
        };
      }
    }
  } catch {
    // Fallback to initial seed
  }
  return createInitialClinicState();
}

function loadSession(key: string): SessionUser | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as SessionUser) : null;
  } catch {
    return null;
  }
}

export const ClinicProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<DentalClinicState>(loadPersistedState);
  const [patientSession, setPatientSession] = useState<SessionUser | null>(() =>
    loadSession(PATIENT_SESSION_KEY)
  );
  const [doctorSession, setDoctorSession] = useState<SessionUser | null>(() =>
    loadSession(DOCTOR_SESSION_KEY)
  );

  const channelRef = useRef<BroadcastChannel | null>(null);

  const persistAndBroadcast = (next: DentalClinicState) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore quota errors
    }
    try {
      channelRef.current?.postMessage({ type: "STATE_SYNC", payload: next });
    } catch {
      // ignore broadcast errors
    }
  };

  const commitState = (
    updater: (prev: DentalClinicState) => DentalClinicState,
    syncEvent?: Omit<ClinicSyncEvent, "id" | "timestamp">
  ) => {
    setState((prev) => {
      const nowIso = new Date().toISOString();
      const baseNext = updater(prev);
      const next: DentalClinicState = {
        ...baseNext,
        lastUpdatedAt: nowIso,
        lastSyncEvent: syncEvent
          ? {
              id: `evt-${crypto.randomUUID().slice(0, 8)}`,
              timestamp: nowIso,
              ...syncEvent,
            }
          : baseNext.lastSyncEvent,
      };
      persistAndBroadcast(next);
      return next;
    });
  };

  // Real-time cross-tab synchronization via BroadcastChannel + storage event
  useEffect(() => {
    if (typeof BroadcastChannel !== "undefined") {
      const channel = new BroadcastChannel(SYNC_CHANNEL_NAME);
      channelRef.current = channel;
      channel.onmessage = (event) => {
        if (event.data?.type === "STATE_SYNC" && event.data?.payload) {
          setState(event.data.payload as DentalClinicState);
        }
      };
    }

    const handleStorage = (e: StorageEvent) => {
      if (e.key === STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue) as DentalClinicState;
          if (parsed?.dentists?.length) {
            setState(parsed);
          }
        } catch {
          // ignore malformed storage
        }
      } else if (e.key === PATIENT_SESSION_KEY) {
        setPatientSession(e.newValue ? (JSON.parse(e.newValue) as SessionUser) : null);
      } else if (e.key === DOCTOR_SESSION_KEY) {
        setDoctorSession(e.newValue ? (JSON.parse(e.newValue) as SessionUser) : null);
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => {
      window.removeEventListener("storage", handleStorage);
      channelRef.current?.close();
      channelRef.current = null;
    };
  }, []);

  useEffect(() => {
    try {
      if (patientSession) {
        localStorage.setItem(PATIENT_SESSION_KEY, JSON.stringify(patientSession));
      } else {
        localStorage.removeItem(PATIENT_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [patientSession]);

  useEffect(() => {
    try {
      if (doctorSession) {
        localStorage.setItem(DOCTOR_SESSION_KEY, JSON.stringify(doctorSession));
      } else {
        localStorage.removeItem(DOCTOR_SESSION_KEY);
      }
    } catch {
      // ignore
    }
  }, [doctorSession]);

  const appendWhatsAppLog = (entry: DentalClinicState["whatsappLogs"][number]) => {
    commitState((prev) => ({
      ...prev,
      whatsappLogs: [entry, ...(prev.whatsappLogs || [])].slice(0, 50),
    }));
  };

  const loginAsPatient = (phone: string, fullName?: string): SessionUser => {
    const normalized = normalizePhone(phone);
    let targetPatient = state.patients.find((p) => normalizePhone(p.phone) === normalized);

    if (!targetPatient) {
      const nowIso = new Date().toISOString();
      const patientCode = `DC-PAT-${Math.floor(1200 + Math.random() * 8700)}`;
      targetPatient = {
        id: `pat-${crypto.randomUUID().slice(0, 8)}`,
        patientCode,
        fullName: fullName?.trim() || `Patient ${normalized.slice(-4)}`,
        phone: normalized,
        whatsappOptIn: true,
        age: 28,
        gender: "Other",
        bloodGroup: "O+",
        allergies: "None reported",
        chronicConditions: "None",
        dentalProgram: "General Dental Care",
        emergencyContact: normalized,
        registeredAt: nowIso.split("T")[0],
        updatedAt: nowIso,
      };
      commitState(
        (prev) => ({
          ...prev,
          patients: [targetPatient!, ...prev.patients],
        }),
        {
          type: "patient_updated",
          summary: `New patient registered: ${targetPatient.fullName}`,
        }
      );
    }

    const user: SessionUser = {
      id: targetPatient.id,
      role: "patient",
      name: targetPatient.fullName,
      phone: targetPatient.phone,
      patientId: targetPatient.id,
    };
    setPatientSession(user);
    return user;
  };

  const logoutPatient = () => setPatientSession(null);

  const loginAsDoctor = (doctorId: string): SessionUser => {
    const doc = state.dentists.find((d) => d.id === doctorId) || state.dentists[0];
    const user: SessionUser = {
      id: doc.id,
      role: "doctor",
      name: doc.name,
      phone: "+919000011111",
      doctorId: doc.id,
    };
    setDoctorSession(user);
    return user;
  };

  const logoutDoctor = () => setDoctorSession(null);

  const updatePatientProfile = (patientId: string, patch: Partial<Patient>) => {
    const nowIso = new Date().toISOString();
    const normalizedPatch: Partial<Patient> = {
      ...patch,
      ...(patch.phone ? { phone: normalizePhone(patch.phone) } : {}),
      updatedAt: nowIso,
    };

    const existing = state.patients.find((p) => p.id === patientId);
    commitState(
      (prev) => ({
        ...prev,
        patients: prev.patients.map((p) =>
          p.id === patientId ? { ...p, ...normalizedPatch } : p
        ),
      }),
      {
        type: "patient_updated",
        summary: `${normalizedPatch.fullName || existing?.fullName || "Patient"} updated their medical & contact details`,
      }
    );

    if (patientSession?.patientId === patientId) {
      setPatientSession((prev) =>
        prev
          ? {
              ...prev,
              name: normalizedPatch.fullName || prev.name,
              phone: normalizedPatch.phone || prev.phone,
            }
          : null
      );
    }
  };

  const bookAppointment = (input: BookAppointmentInput) => {
    const nowIso = new Date().toISOString();
    const intake = input.patientIntake;
    const normalizedPhone = intake?.phone ? normalizePhone(intake.phone) : undefined;

    let resolvedPatient =
      (input.patientId && state.patients.find((p) => p.id === input.patientId)) ||
      (normalizedPhone &&
        state.patients.find((p) => normalizePhone(p.phone) === normalizedPhone)) ||
      undefined;

    let isNewPatient = false;
    if (!resolvedPatient) {
      isNewPatient = true;
      resolvedPatient = {
        id: `pat-${crypto.randomUUID().slice(0, 8)}`,
        patientCode: `DC-PAT-${Math.floor(1200 + Math.random() * 8700)}`,
        fullName: intake?.fullName?.trim() || "Walk-in Patient",
        phone: normalizedPhone || "+910000000000",
        whatsappOptIn: intake?.whatsappOptIn ?? true,
        age: intake?.age ?? 28,
        gender: intake?.gender ?? "Other",
        bloodGroup: intake?.bloodGroup?.trim() || "O+",
        allergies: intake?.allergies?.trim() || "None reported",
        chronicConditions: intake?.chronicConditions?.trim() || "None",
        dentalProgram: intake?.dentalProgram?.trim() || "General Dental Care",
        emergencyContact: intake?.emergencyContact?.trim() || normalizedPhone || "",
        registeredAt: nowIso.split("T")[0],
        updatedAt: nowIso,
      };
    } else if (intake) {
      resolvedPatient = {
        ...resolvedPatient,
        fullName: intake.fullName?.trim() || resolvedPatient.fullName,
        phone: normalizedPhone || resolvedPatient.phone,
        age: intake.age ?? resolvedPatient.age,
        gender: intake.gender ?? resolvedPatient.gender,
        bloodGroup: intake.bloodGroup?.trim() || resolvedPatient.bloodGroup,
        allergies: intake.allergies?.trim() || resolvedPatient.allergies,
        chronicConditions: intake.chronicConditions?.trim() || resolvedPatient.chronicConditions,
        dentalProgram: intake.dentalProgram?.trim() || resolvedPatient.dentalProgram,
        emergencyContact: intake.emergencyContact?.trim() || resolvedPatient.emergencyContact,
        whatsappOptIn: intake.whatsappOptIn ?? resolvedPatient.whatsappOptIn,
        updatedAt: nowIso,
      };
    }

    // Derive severity keyword boost if painLevel is severe
    const triageReason =
      input.painLevel === "severe" && !/severe|emergency/i.test(input.reason)
        ? `Severe ${input.reason}`
        : input.reason;

    const aiTriage = analyzeBookingWithAI({
      reason: triageReason,
      dentalArea: input.dentalArea,
      requestedDate: input.appointmentDate,
      requestedTime: input.appointmentTime,
      requestedDoctorId: input.doctorId,
      dentists: state.dentists,
      existingAppointments: state.appointments,
    });

    const newApt: Appointment = {
      id: `apt-${crypto.randomUUID().slice(0, 8)}`,
      ticketCode: `DC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 8999)}`,
      patientId: resolvedPatient.id,
      doctorId: input.doctorId,
      appointmentDate: input.appointmentDate,
      appointmentTime: input.appointmentTime,
      reason: input.reason.trim(),
      dentalArea: input.dentalArea?.trim() || undefined,
      painLevel: input.painLevel,
      patientNotes: input.patientNotes?.trim() || undefined,
      status: "pending",
      priority: aiTriage.urgency,
      aiTriage,
      createdAt: nowIso.split("T")[0],
    };

    const patientRecord = resolvedPatient;

    commitState(
      (prev) => ({
        ...prev,
        patients: isNewPatient
          ? [patientRecord, ...prev.patients]
          : prev.patients.map((p) => (p.id === patientRecord.id ? patientRecord : p)),
        appointments: [newApt, ...prev.appointments],
      }),
      {
        type: "appointment_booked",
        summary: `${patientRecord.fullName} submitted appointment ${newApt.ticketCode} (${newApt.priority.toUpperCase()} priority)`,
      }
    );

    // Ensure patient session reflects this patient on the client side
    setPatientSession({
      id: patientRecord.id,
      role: "patient",
      name: patientRecord.fullName,
      phone: patientRecord.phone,
      patientId: patientRecord.id,
    });

    // Future WhatsApp integration hook (runs cleanly in background)
    const doctor = state.dentists.find((d) => d.id === newApt.doctorId) || state.dentists[0];
    void whatsappService
      .notifyAppointmentBooked(newApt, patientRecord, doctor)
      .then((res) => {
        if (res.status !== "skipped_disabled") {
          appendWhatsAppLog(res);
        }
      });

    return { appointment: newApt, patient: patientRecord };
  };

  const confirmAppointment = (
    appointmentId: string,
    opts?: { confirmedBy?: string; doctorId?: string; appointmentTime?: string }
  ): Appointment | null => {
    const target = state.appointments.find((a) => a.id === appointmentId);
    if (!target) return null;

    const finalDoctorId = opts?.doctorId || target.doctorId;
    const finalTime = opts?.appointmentTime || target.appointmentTime;
    const nowIso = new Date().toISOString();

    const updatedApt: Appointment = {
      ...target,
      doctorId: finalDoctorId,
      appointmentTime: finalTime,
      status: "confirmed",
      staffConfirmedBy: opts?.confirmedBy || doctorSession?.name || "Attending Dentist",
      doctorConfirmedAt: nowIso,
    };

    const patient = state.patients.find((p) => p.id === updatedApt.patientId);
    const doctor = state.dentists.find((d) => d.id === updatedApt.doctorId) || state.dentists[0];

    commitState(
      (prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) => (a.id === appointmentId ? updatedApt : a)),
      }),
      {
        type: "appointment_confirmed",
        summary: `Appointment ${updatedApt.ticketCode} confirmed by ${doctor.name}`,
      }
    );

    if (patient) {
      void whatsappService
        .notifyAppointmentConfirmed(updatedApt, patient, doctor)
        .then((res) => {
          if (res.status !== "skipped_disabled") {
            appendWhatsAppLog(res);
          }
        });
    }

    return updatedApt;
  };

  const denyAppointment = (appointmentId: string, reason: string) => {
    const target = state.appointments.find((a) => a.id === appointmentId);
    const patient = target ? state.patients.find((p) => p.id === target.patientId) : undefined;

    commitState(
      (prev) => ({
        ...prev,
        appointments: prev.appointments.map((a) =>
          a.id === appointmentId
            ? { ...a, status: "cancelled", denialReason: reason.trim() }
            : a
        ),
      }),
      {
        type: "appointment_cancelled",
        summary: `Appointment ${target?.ticketCode || ""} cancelled`,
      }
    );

    if (target && patient) {
      void whatsappService
        .notifyAppointmentCancelled(target, patient, reason)
        .then((res) => {
          if (res.status !== "skipped_disabled") {
            appendWhatsAppLog(res);
          }
        });
    }
  };

  const updateAppointmentPriority = (appointmentId: string, priority: PriorityLevel) => {
    commitState((prev) => ({
      ...prev,
      appointments: prev.appointments.map((a) =>
        a.id === appointmentId ? { ...a, priority } : a
      ),
    }));
  };

  const issuePrescriptionAndComplete = (input: IssuePrescriptionInput): Prescription => {
    const nowIso = new Date().toISOString();
    const rxCode = `RX-DC-${Math.floor(1000 + Math.random() * 8999)}`;

    const patient = state.patients.find((p) => p.id === input.patientId) || state.patients[0];
    const doctor = state.dentists.find((d) => d.id === input.doctorId) || state.dentists[0];
    const waConfig = whatsappService.getConfig();

    const prescription: Prescription = {
      id: `rx-${crypto.randomUUID().slice(0, 8)}`,
      rxCode,
      appointmentId: input.appointmentId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      diagnosis: input.diagnosis.trim(),
      toothNumbers: input.toothNumbers,
      notes: input.notes?.trim() || undefined,
      medicines: input.medicines,
      whatsappStatus: waConfig.enabled && patient.whatsappOptIn ? "sent" : "queued",
      createdAt: nowIso,
    };

    commitState(
      (prev) => ({
        ...prev,
        prescriptions: [prescription, ...prev.prescriptions],
        appointments: prev.appointments.map((a) =>
          a.id === input.appointmentId ? { ...a, status: "completed" } : a
        ),
      }),
      {
        type: "prescription_issued",
        summary: `Prescription ${rxCode} issued for ${patient.fullName}`,
      }
    );

    void whatsappService
      .notifyPrescriptionIssued(prescription, patient, doctor)
      .then((res) => {
        if (res.status !== "skipped_disabled") {
          appendWhatsAppLog(res);
        }
      });

    return prescription;
  };

  const saveTreatmentPlan = (input: CreateTreatmentPlanInput): TreatmentPlan => {
    const plan: TreatmentPlan = {
      id: `tp-${crypto.randomUUID().slice(0, 8)}`,
      planCode: `TP-DC-${Math.floor(100 + Math.random() * 899)}`,
      appointmentId: input.appointmentId,
      patientId: input.patientId,
      doctorId: input.doctorId,
      toothNumbers: input.toothNumbers,
      procedureName: input.procedureName,
      phase: input.phase,
      clinicalNotes: input.clinicalNotes,
      followUpDate: input.followUpDate,
      estimatedCost: input.estimatedCost,
      createdAt: new Date().toISOString(),
    };

    const patient = state.patients.find((p) => p.id === input.patientId);

    commitState(
      (prev) => ({
        ...prev,
        treatmentPlans: [plan, ...prev.treatmentPlans],
      }),
      {
        type: "treatment_saved",
        summary: `Treatment plan ${plan.planCode} saved for ${patient?.fullName || "patient"}`,
      }
    );

    return plan;
  };

  const getDentistById = (id: string) => state.dentists.find((d) => d.id === id);
  const getPatientById = (id: string) => state.patients.find((p) => p.id === id);

  const resetDemoData = () => {
    const fresh = createInitialClinicState();
    setState(fresh);
    persistAndBroadcast(fresh);
  };

  return (
    <ClinicContext.Provider
      value={{
        state,
        patientSession,
        doctorSession,
        loginAsPatient,
        logoutPatient,
        loginAsDoctor,
        logoutDoctor,
        updatePatientProfile,
        bookAppointment,
        confirmAppointment,
        denyAppointment,
        updateAppointmentPriority,
        issuePrescriptionAndComplete,
        saveTreatmentPlan,
        getDentistById,
        getPatientById,
        resetDemoData,
      }}
    >
      {children}
    </ClinicContext.Provider>
  );
};

export function useClinic() {
  const ctx = useContext(ClinicContext);
  if (!ctx) throw new Error("useClinic must be used within ClinicProvider");
  return ctx;
}
