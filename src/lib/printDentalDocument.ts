import { format } from "date-fns";
import { escapeHtml } from "@/lib/htmlSanitizer";
import { Dentist, Patient, Prescription } from "@/types/dental";

export function printDentalPrescription(
  prescription: Prescription,
  patient: Patient,
  doctor: Dentist
) {
  const win = window.open("", "_blank", "width=880,height=720");
  if (!win) {
    alert("Please allow popups to print the prescription.");
    return;
  }

  const mealLabel = (val: string) =>
    ({
      before_meal: "Before Meal",
      after_meal: "After Meal",
      with_meal: "With Meal",
      bedtime: "At Bedtime",
      any_time: "Any Time",
    }[val] || val);

  const rows =
    prescription.medicines.length > 0
      ? prescription.medicines
          .map(
            (m, i) => `
          <tr>
            <td style="text-align:center">${i + 1}</td>
            <td><strong>${escapeHtml(m.medicineName)}</strong></td>
            <td>${escapeHtml(m.dosage)}</td>
            <td>${escapeHtml(m.frequency)}</td>
            <td>${escapeHtml(m.duration)}</td>
            <td>${escapeHtml(mealLabel(m.mealTiming))}</td>
            <td>${escapeHtml(m.instructions || "—")}</td>
          </tr>`
          )
          .join("")
      : `<tr><td colspan="7" style="text-align:center;color:#666;">No oral medicines prescribed</td></tr>`;

  const html = `<!DOCTYPE html>
  <html>
    <head>
      <title>Dental Prescription ${escapeHtml(prescription.rxCode)}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #16243b; padding: 36px; max-width: 820px; margin: 0 auto; line-height: 1.5; }
        .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 3px solid #163a5f; padding-bottom: 14px; margin-bottom: 18px; }
        .brand h1 { margin: 0; font-size: 22px; color: #163a5f; }
        .brand p { margin: 2px 0 0; font-size: 12px; color: #0f766e; font-weight: 600; }
        .meta { text-align: right; font-size: 12px; color: #475569; }
        .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; background: #f4f8fb; padding: 14px; border-radius: 8px; border: 1px solid #d9e4ee; margin-bottom: 18px; font-size: 13px; }
        .diag { background: #ecfdf5; border-left: 4px solid #0f766e; padding: 12px 14px; margin-bottom: 18px; font-size: 13px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 18px; font-size: 12.5px; }
        th { background: #163a5f; color: #fff; text-align: left; padding: 8px 10px; }
        td { border: 1px solid #cbd5e1; padding: 8px 10px; }
        tr:nth-child(even) td { background: #f8fafc; }
        .notes { background: #fffbeb; border: 1px solid #fde68a; padding: 10px 14px; border-radius: 6px; font-size: 12.5px; margin-bottom: 24px; }
        .footer { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 32px; border-top: 1px solid #cbd5e1; padding-top: 14px; font-size: 12px; color: #475569; }
        .sig { text-align: right; }
        .sig strong { display: block; color: #163a5f; font-size: 14px; }
        @media print { body { padding: 16px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div class="brand">
          <h1>DentaCare Clinic</h1>
          <p>Digital Dental Prescription & Clinical Record</p>
        </div>
        <div class="meta">
          <div><strong>Rx No:</strong> ${escapeHtml(prescription.rxCode)}</div>
          <div><strong>Date:</strong> ${format(new Date(prescription.createdAt), "PPP")}</div>
        </div>
      </div>

      <div class="grid">
        <div><strong>Patient:</strong> ${escapeHtml(patient.fullName)} (${escapeHtml(patient.patientCode)})</div>
        <div><strong>Doctor:</strong> ${escapeHtml(doctor.name)}</div>
        <div><strong>Phone (WhatsApp):</strong> ${escapeHtml(patient.phone)}</div>
        <div><strong>Specialty:</strong> ${escapeHtml(doctor.specialty)}</div>
        <div><strong>Program:</strong> ${escapeHtml(patient.dentalProgram)}</div>
        <div><strong>Allergies:</strong> ${escapeHtml(patient.allergies)}</div>
      </div>

      <div class="diag">
        <strong>Diagnosis / Clinical Finding:</strong> ${escapeHtml(prescription.diagnosis || "Dental consultation")}
        ${prescription.toothNumbers?.length ? `<br/><strong>Tooth / Area (FDI):</strong> #${escapeHtml(prescription.toothNumbers.join(", #"))}` : ""}
      </div>

      <table>
        <thead>
          <tr>
            <th style="width:32px">#</th>
            <th>Medicine</th>
            <th>Dosage</th>
            <th>Frequency</th>
            <th>Duration</th>
            <th>Timing</th>
            <th>Instructions</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>

      ${prescription.notes ? `<div class="notes"><strong>Doctor Instructions:</strong> ${escapeHtml(prescription.notes)}</div>` : ""}

      <div class="footer">
        <div>
          <div>DentaCare Clinic • Smart Dental Care Portal</div>
          <div>Show Rx code <strong>${escapeHtml(prescription.rxCode)}</strong> at clinic pharmacy.</div>
        </div>
        <div class="sig">
          <strong>${escapeHtml(doctor.name)}</strong>
          <span>${escapeHtml(doctor.qualifications)}</span>
        </div>
      </div>
      <script>window.onload = function(){ window.print(); };</script>
    </body>
  </html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}

export function printPatientSummary(patient: Patient, prescriptionCount: number, visitCount: number) {
  const win = window.open("", "_blank", "width=820,height=640");
  if (!win) {
    alert("Please allow popups to print patient summary.");
    return;
  }

  const html = `<!DOCTYPE html>
  <html>
    <head>
      <title>Patient Card - ${escapeHtml(patient.fullName)}</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; color: #16243b; padding: 36px; max-width: 760px; margin: 0 auto; }
        h1 { color: #163a5f; margin-bottom: 4px; }
        .sub { color: #0f766e; font-weight: 600; margin-bottom: 20px; }
        .box { border: 1px solid #cbd5e1; border-radius: 8px; padding: 18px; background: #f8fafc; }
        .row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e2e8f0; font-size: 14px; }
        .row:last-child { border-bottom: none; }
      </style>
    </head>
    <body>
      <h1>DentaCare Clinic — Patient Health Card</h1>
      <div class="sub">Patient ID: ${escapeHtml(patient.patientCode)} • Printed ${format(new Date(), "PPP")}</div>
      <div class="box">
        <div class="row"><strong>Full Name</strong><span>${escapeHtml(patient.fullName)}</span></div>
        <div class="row"><strong>WhatsApp / Phone</strong><span>${escapeHtml(patient.phone)}</span></div>
        <div class="row"><strong>Age / Gender</strong><span>${patient.age} yrs • ${escapeHtml(patient.gender)}</span></div>
        <div class="row"><strong>Blood Group</strong><span>${escapeHtml(patient.bloodGroup)}</span></div>
        <div class="row"><strong>Dental Program Enrolled</strong><span>${escapeHtml(patient.dentalProgram)}</span></div>
        <div class="row"><strong>Drug Allergies</strong><span>${escapeHtml(patient.allergies)}</span></div>
        <div class="row"><strong>Medical Conditions</strong><span>${escapeHtml(patient.chronicConditions)}</span></div>
        <div class="row"><strong>Emergency Contact</strong><span>${escapeHtml(patient.emergencyContact)}</span></div>
        <div class="row"><strong>Records Summary</strong><span>${visitCount} Visit(s) • ${prescriptionCount} Prescription(s)</span></div>
      </div>
      <script>window.onload = function(){ window.print(); };</script>
    </body>
  </html>`;

  win.document.open();
  win.document.write(html);
  win.document.close();
}
