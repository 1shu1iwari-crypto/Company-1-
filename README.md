# DentaCare Clinic — Client & Doctor Portal

A dental clinic web application split into **two distinct sites** with real-time cross-tab synchronization and a pluggable WhatsApp notification architecture for future integration.

## Two Separate Sites

1. **Client / Patient Site (`/`, `/login`, `/patient`)**
   - Simple, patient-friendly clinic landing page (`/`) with today's dentist availability and a direct **Book Appointment & Patient Intake** form.
   - Simple phone-number sign-in (`/login`) and **Patient Portal** (`/patient`) with Today's Schedule, editable Medical/Personal Details, Prescriptions, and Appointments.
   - Any profile updates, allergies, medical conditions, or bookings submitted by the patient sync immediately to the Doctor site.

2. **Doctor Site (`/doctor`, `/doctor/dashboard`)**
   - Dedicated dark-clinical **Doctor Landing Page** (`/doctor`) showing live clinic queue counts and clinician sign-in (demo PIN: `1234`).
   - **Clinical Dashboard** (`/doctor/dashboard`) with real-time cross-tab sync (`BroadcastChannel` + `storage` events), pending request approvals, patient intake & allergy visibility, keyword-based dental Rx builder, and FDI tooth treatment plans.

## Future WhatsApp Architecture (`src/lib/whatsapp/`)

- `types.ts`, `templates.ts`, `providers.ts`, `service.ts` — event-driven notification layer (`appointment.booked`, `appointment.confirmed`, `appointment.cancelled`, `prescription.issued`) decoupled from UI.
- Uses `NoopWhatsAppProvider` by default and includes `SupabaseEdgeWhatsAppProvider` + `supabase/functions/whatsapp-send/index.ts` ready for Twilio or Meta WhatsApp Cloud API. See `src/lib/whatsapp/README.md` for configuration.

## Running Locally

```bash
npm install
npm run dev
```

Runs at `http://localhost:8081` (`/` for Client Site, `/doctor` for Doctor Site).
