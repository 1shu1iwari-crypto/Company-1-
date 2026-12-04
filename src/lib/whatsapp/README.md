# WhatsApp Integration Architecture (Future-Ready)

This module decouples clinic domain events from any specific WhatsApp delivery provider so live messaging can be enabled later without changing UI components.

## Structure
- `types.ts` — Domain events (`appointment.booked`, `appointment.confirmed`, `appointment.cancelled`, `prescription.issued`), delivery statuses, and the `WhatsAppProvider` interface.
- `templates.ts` — Pure message formatters and phone normalization helpers (`normalizePhone`, `buildWaMeUrl`).
- `providers.ts` — Pluggable providers:
  - `NoopWhatsAppProvider` (active by default when disabled/unconfigured).
  - `SupabaseEdgeWhatsAppProvider` (calls `supabase/functions/whatsapp-send`).
- `service.ts` — `WhatsAppNotificationService` (`whatsappService` singleton) that checks `patient.whatsappOptIn`, formats the event template, and dispatches asynchronously.

## How to Enable Live WhatsApp Later
1. Deploy `supabase/functions/whatsapp-send` with Twilio or Meta Cloud API credentials (`TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP_FROM` or `META_WHATSAPP_TOKEN`, `META_PHONE_NUMBER_ID`).
2. Add environment variables to `.env`:
   ```env
   VITE_WHATSAPP_ENABLED=true
   VITE_WHATSAPP_PROVIDER=supabase_edge
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-anon-key
   ```
3. All patient bookings, doctor confirmations, cancellations, and prescriptions automatically flow through `whatsappService`.
