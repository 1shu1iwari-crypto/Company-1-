import {
  WhatsAppConfig,
  WhatsAppDispatchRequest,
  WhatsAppDispatchResult,
  WhatsAppProvider,
} from "./types";
import { normalizePhone } from "./templates";

/**
 * Default safe provider when WhatsApp API integration is not configured yet.
 * Records structural intent without exposing fake UI or throwing errors.
 */
export class NoopWhatsAppProvider implements WhatsAppProvider {
  readonly name = "noop" as const;

  async send(request: WhatsAppDispatchRequest): Promise<WhatsAppDispatchResult> {
    return {
      id: `wa-evt-${crypto.randomUUID().slice(0, 8)}`,
      event: request.event,
      provider: this.name,
      status: "skipped_disabled",
      toPhone: normalizePhone(request.toPhone),
      timestamp: new Date().toISOString(),
    };
  }
}

/**
 * Supabase Edge Function adapter.
 * Calls `supabase/functions/whatsapp-send` (which supports Twilio or Meta Cloud API).
 */
export class SupabaseEdgeWhatsAppProvider implements WhatsAppProvider {
  readonly name = "supabase_edge" as const;

  constructor(private readonly config: WhatsAppConfig) {}

  async send(request: WhatsAppDispatchRequest): Promise<WhatsAppDispatchResult> {
    const normalized = normalizePhone(request.toPhone);
    const id = `wa-evt-${crypto.randomUUID().slice(0, 8)}`;

    if (!this.config.supabaseUrl || !this.config.supabaseAnonKey) {
      return {
        id,
        event: request.event,
        provider: this.name,
        status: "failed",
        toPhone: normalized,
        error: "Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY",
        timestamp: new Date().toISOString(),
      };
    }

    const fnName = this.config.edgeFunctionName || "whatsapp-send";
    const endpoint = `${this.config.supabaseUrl.replace(/\/$/, "")}/functions/v1/${fnName}`;

    try {
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${this.config.supabaseAnonKey}`,
          apikey: this.config.supabaseAnonKey,
        },
        body: JSON.stringify({
          event: request.event,
          toPhone: normalized,
          recipientName: request.recipientName,
          templateName: request.templateName,
          message: request.body,
          metadata: request.metadata,
        }),
      });

      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        return {
          id,
          event: request.event,
          provider: this.name,
          status: "failed",
          toPhone: normalized,
          error: data?.error || `HTTP ${resp.status}`,
          timestamp: new Date().toISOString(),
        };
      }

      return {
        id,
        event: request.event,
        provider: this.name,
        status: "sent",
        toPhone: normalized,
        providerMessageId: data?.result?.sid || data?.messageId,
        timestamp: new Date().toISOString(),
      };
    } catch (err) {
      return {
        id,
        event: request.event,
        provider: this.name,
        status: "failed",
        toPhone: normalized,
        error: err instanceof Error ? err.message : String(err),
        timestamp: new Date().toISOString(),
      };
    }
  }
}

export function createWhatsAppProvider(config: WhatsAppConfig): WhatsAppProvider {
  if (!config.enabled || config.provider === "noop") {
    return new NoopWhatsAppProvider();
  }
  if (config.provider === "supabase_edge") {
    return new SupabaseEdgeWhatsAppProvider(config);
  }
  // Future direct client/relay providers can be registered here
  return new NoopWhatsAppProvider();
}
