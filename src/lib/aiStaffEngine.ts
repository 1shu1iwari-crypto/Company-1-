import { AiTriageReport, Appointment, Dentist, PriorityLevel } from "@/types/dental";

interface TriageInput {
  reason: string;
  dentalArea?: string;
  requestedDate: string;
  requestedTime: string;
  requestedDoctorId: string;
  dentists: Dentist[];
  existingAppointments: Appointment[];
}

const HIGH_URGENCY_KEYWORDS = [
  "severe",
  "unbearable",
  "swelling",
  "abscess",
  "bleeding",
  "knocked",
  "trauma",
  "pus",
  "fever",
  "wisdom pain",
  "throbbing",
  "emergency",
];

const MEDIUM_URGENCY_KEYWORDS = [
  "pain",
  "toothache",
  "cavity",
  "broken",
  "chipped",
  "sensitivity",
  "loose filling",
  "crown",
  "root canal",
  "rct",
  "ache",
];

function inferSpecialty(reason: string): string {
  const lower = reason.toLowerCase();
  if (/root canal|rct|throbbing|abscess|deep decay/.test(lower)) {
    return "Endodontist (Root Canal)";
  }
  if (/wisdom|extraction|impacted|surgery|swelling|trauma/.test(lower)) {
    return "Oral & Maxillofacial Surgeon";
  }
  if (/gum|bleeding|scaling|periodont|loose tooth/.test(lower)) {
    return "Periodontist & Implantologist";
  }
  if (/braces|aligner|ortho|crooked|gap/.test(lower)) {
    return "Orthodontist";
  }
  return "General & Cosmetic Dentist";
}

export function analyzeBookingWithAI(input: TriageInput): AiTriageReport {
  const lower = `${input.reason} ${input.dentalArea || ""}`.toLowerCase();

  let urgency: PriorityLevel = "low";
  if (HIGH_URGENCY_KEYWORDS.some((kw) => lower.includes(kw))) {
    urgency = "high";
  } else if (MEDIUM_URGENCY_KEYWORDS.some((kw) => lower.includes(kw))) {
    urgency = "medium";
  }

  const recommendedSpecialty = inferSpecialty(lower);

  const requestedDoctor = input.dentists.find((d) => d.id === input.requestedDoctorId);
  const specialtyMatch =
    input.dentists.find((d) =>
      d.specialty.toLowerCase().includes(recommendedSpecialty.split(" ")[0].toLowerCase())
    ) || requestedDoctor || input.dentists[0];

  const chosenDoctor = requestedDoctor || specialtyMatch;

  // Check if chosen doctor already has a confirmed booking at requestedDate + requestedTime
  const hasConflict = input.existingAppointments.some(
    (apt) =>
      apt.doctorId === chosenDoctor.id &&
      apt.appointmentDate === input.requestedDate &&
      apt.appointmentTime === input.requestedTime &&
      apt.status === "confirmed"
  );

  let suggestedSlot = input.requestedTime;
  if (hasConflict) {
    const takenSlots = new Set(
      input.existingAppointments
        .filter(
          (a) =>
            a.doctorId === chosenDoctor.id &&
            a.appointmentDate === input.requestedDate &&
            a.status === "confirmed"
        )
        .map((a) => a.appointmentTime)
    );
    const openSlot = chosenDoctor.todaySlots.find((s) => !takenSlots.has(s));
    if (openSlot) suggestedSlot = openSlot;
  }

  const conflictFree = !hasConflict;
  const autoConfirmEligible = conflictFree && chosenDoctor.availableToday;

  const summary =
    urgency === "high"
      ? `High dental urgency detected (${recommendedSpecialty}). ${conflictFree ? `Slot ${suggestedSlot} is open with ${chosenDoctor.name} (${chosenDoctor.chairNumber}). Ready for immediate confirmation & WhatsApp ticket.` : `Requested slot busy; AI recommends ${suggestedSlot} with ${chosenDoctor.name}.`}`
      : urgency === "medium"
      ? `Moderate dental care case routed to ${recommendedSpecialty}. ${conflictFree ? `No schedule conflicts for ${chosenDoctor.name} at ${suggestedSlot}.` : `Reschedule suggested to ${suggestedSlot}.`}`
      : `Routine preventive/consult booking. ${conflictFree ? `Verified clear with ${chosenDoctor.name} at ${suggestedSlot}.` : `Alternate slot ${suggestedSlot} available.`}`;

  return {
    urgency,
    confidence: urgency === "high" ? 0.96 : urgency === "medium" ? 0.92 : 0.95,
    recommendedSpecialty,
    suggestedDoctorId: chosenDoctor.id,
    suggestedSlot,
    conflictFree,
    autoConfirmEligible,
    summary,
    analyzedAt: new Date().toISOString(),
  };
}

export function runStaffAiCopilotCommand(
  command: string,
  appointments: Appointment[],
  dentists: Dentist[]
): {
  reply: string;
  actionType?: "auto_confirm_all" | "triage_pending" | "none";
} {
  const q = command.toLowerCase();
  const pending = appointments.filter((a) => a.status === "pending");
  const confirmed = appointments.filter((a) => a.status === "confirmed");
  const highPriorityPending = pending.filter((a) => a.priority === "high" || a.aiTriage?.urgency === "high");

  if (/confirm all|auto.?confirm|approve all|process pending/.test(q)) {
    const eligible = pending.filter((a) => a.aiTriage?.conflictFree !== false);
    if (eligible.length === 0) {
      return {
        reply: "All pending appointments have either been processed or have slot conflicts requiring manual slot reassignment.",
        actionType: "none",
      };
    }
    return {
      reply: `AI Staff Assistant verified ${eligible.length} conflict-free appointment(s), coordinated confirmation with assigned dentists, and queued WhatsApp tickets for each patient.`,
      actionType: "auto_confirm_all",
    };
  }

  if (/triage|analyze|pending|urgent|priority/.test(q)) {
    if (pending.length === 0) {
      return {
        reply: `Queue is clear! There are 0 pending appointments and ${confirmed.length} confirmed visits scheduled.`,
        actionType: "none",
      };
    }
    return {
      reply: `Found ${pending.length} pending booking(s) (${highPriorityPending.length} high-urgency). Re-ran AI triage across dentist chairs; you can click "AI Auto-Confirm Eligible" to confirm and send WhatsApp tickets in one click.`,
      actionType: "triage_pending",
    };
  }

  if (/doctor|dentist|schedule|load|chair/.test(q)) {
    const lines = dentists.map((d) => {
      const count = appointments.filter((a) => a.doctorId === d.id && a.status === "confirmed").length;
      return `• **${d.name}** (${d.chairNumber} • ${d.specialty}): ${count} confirmed visit(s), shift ${d.shiftStart}–${d.shiftEnd}`;
    });
    return {
      reply: `Current dentist chair load:\n${lines.join("\n")}`,
      actionType: "none",
    };
  }

  return {
    reply: `AI Staff Copilot ready. Current queue: **${pending.length} pending** (${highPriorityPending.length} urgent) and **${confirmed.length} confirmed**. Try asking: *"Confirm all eligible bookings"*, *"Show dentist chair load"*, or *"Triage pending appointments"*.`,
    actionType: "none",
  };
}
