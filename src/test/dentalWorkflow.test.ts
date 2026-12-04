import { describe, it, expect } from "vitest";
import { createInitialClinicState } from "@/data/seedData";
import { analyzeBookingWithAI } from "@/lib/aiStaffEngine";
import { DENTAL_MEDICINES } from "@/data/dentalMedicines";
import {
  WhatsAppNotificationService,
  formatPrescriptionWhatsAppBody,
  formatTicketWhatsAppBody,
  normalizePhone,
} from "@/lib/whatsapp";

describe("DentaCare Clinic Core Workflows", () => {
  it("normalizes 10-digit Indian phone numbers and formats WhatsApp templates", () => {
    expect(normalizePhone("9876543210")).toBe("+919876543210");
    const state = createInitialClinicState();
    const ticketBody = formatTicketWhatsAppBody(
      state.appointments[2],
      state.patients[0],
      state.dentists[0]
    );
    expect(ticketBody).toContain(state.appointments[2].ticketCode);
    expect(ticketBody).toContain(state.dentists[0].name);
  });

  it("triages severe dental pain as high urgency", () => {
    const state = createInitialClinicState();
    const triage = analyzeBookingWithAI({
      reason: "Severe wisdom tooth pain and cheek swelling",
      dentalArea: "Tooth #38",
      requestedDate: state.appointments[2].appointmentDate,
      requestedTime: "12:00",
      requestedDoctorId: "doc-2",
      dentists: state.dentists,
      existingAppointments: state.appointments,
    });
    expect(triage.urgency).toBe("high");
    expect(triage.conflictFree).toBe(true);
  });

  it("matches dental medicines by keywords only (e.g. amox, rinse)", () => {
    const amoxMatches = DENTAL_MEDICINES.filter(
      (m) =>
        m.name.toLowerCase().includes("amox") ||
        m.keywords.some((k) => k.includes("amox"))
    );
    expect(amoxMatches.length).toBeGreaterThanOrEqual(2);

    const rinseMatches = DENTAL_MEDICINES.filter((m) =>
      m.keywords.some((k) => k.includes("rinse"))
    );
    expect(rinseMatches.some((m) => m.name.includes("Chlorhexidine"))).toBe(true);
  });

  it("formats prescription message with medicines and diagnosis", () => {
    const state = createInitialClinicState();
    const rxBody = formatPrescriptionWhatsAppBody(
      state.prescriptions[0],
      state.patients[0],
      state.dentists[0]
    );
    expect(rxBody).toContain(state.prescriptions[0].rxCode);
    expect(rxBody).toContain("Azithromycin");
  });

  it("dispatches WhatsApp events safely via future-ready architecture and respects opt-out", async () => {
    const state = createInitialClinicState();
    const service = new WhatsAppNotificationService({ enabled: false, provider: "noop" });

    const disabledResult = await service.notifyAppointmentConfirmed(
      state.appointments[2],
      state.patients[0],
      state.dentists[0]
    );
    expect(disabledResult.status).toBe("skipped_disabled");
    expect(disabledResult.provider).toBe("noop");

    const optedOutPatient = { ...state.patients[0], whatsappOptIn: false };
    const optedOutResult = await service.notifyPrescriptionIssued(
      state.prescriptions[0],
      optedOutPatient,
      state.dentists[0]
    );
    expect(optedOutResult.status).toBe("skipped_opted_out");
  });
});
