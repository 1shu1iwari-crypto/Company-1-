// Supabase Edge Function adapter for live WhatsApp delivery (Twilio or Meta WhatsApp Cloud API).
// Deploy with: supabase functions deploy whatsapp-send
//
// Twilio secrets:
//   WHATSAPP_PROVIDER=twilio
//   TWILIO_ACCOUNT_SID=...
//   TWILIO_AUTH_TOKEN=...
//   TWILIO_WHATSAPP_FROM=whatsapp:+14155238886
//
// Meta Cloud API secrets:
//   WHATSAPP_PROVIDER=meta
//   META_WHATSAPP_TOKEN=...
//   META_PHONE_NUMBER_ID=...

import { serve } from "https://deno.land/std@0.190.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { event, toPhone, templateName, message, metadata } = await req.json();
    const provider = Deno.env.get("WHATSAPP_PROVIDER") || "twilio";

    if (provider === "meta") {
      const token = Deno.env.get("META_WHATSAPP_TOKEN");
      const phoneNumberId = Deno.env.get("META_PHONE_NUMBER_ID");

      if (!token || !phoneNumberId) {
        return new Response(
          JSON.stringify({
            success: true,
            simulated: true,
            event,
            message: "Meta Cloud API secrets not set; skipping live send.",
          }),
          { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
        );
      }

      const resp = await fetch(`https://graph.facebook.com/v20.0/${phoneNumberId}/messages`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messaging_product: "whatsapp",
          to: String(toPhone).replace(/\D/g, ""),
          type: "text",
          text: { body: message },
        }),
      });

      const result = await resp.json();
      return new Response(
        JSON.stringify({ success: resp.ok, provider: "meta", templateName, metadata, result }),
        {
          status: resp.ok ? 200 : 400,
          headers: { "Content-Type": "application/json", ...corsHeaders },
        }
      );
    }

    const accountSid = Deno.env.get("TWILIO_ACCOUNT_SID");
    const authToken = Deno.env.get("TWILIO_AUTH_TOKEN");
    const fromNumber = Deno.env.get("TWILIO_WHATSAPP_FROM") || "whatsapp:+14155238886";

    if (!accountSid || !authToken) {
      return new Response(
        JSON.stringify({
          success: true,
          simulated: true,
          event,
          message: "Twilio secrets not set; skipping live send.",
        }),
        { status: 200, headers: { "Content-Type": "application/json", ...corsHeaders } }
      );
    }

    const params = new URLSearchParams({
      To: `whatsapp:${toPhone}`,
      From: fromNumber,
      Body: message,
    });

    const resp = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`,
      {
        method: "POST",
        headers: {
          Authorization: "Basic " + btoa(`${accountSid}:${authToken}`),
          "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params.toString(),
      }
    );

    const result = await resp.json();
    return new Response(
      JSON.stringify({ success: resp.ok, provider: "twilio", templateName, metadata, result }),
      {
        status: resp.ok ? 200 : 400,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
});
