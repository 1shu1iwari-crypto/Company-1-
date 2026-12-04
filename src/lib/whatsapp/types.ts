export type WhatsAppProviderType = "noop" | "supabase_edge" | "meta_cloud" | "twilio";

export type WhatsAppEventType =
  | "appointment.booked"
  | "appointment.confirmed"
  | "appointment.cancelled"
  | "prescription.issued"
  | "reminder.upcoming";

export type WhatsAppDeliveryStatus =
  | "queued"
  | "sent"
  | "failed"
  | "skipped_disabled"
  | "skipped_opted_out";

export interface WhatsAppDispatchRequest {
  event: WhatsAppEventType;
  toPhone: string;
  recipientName: string;
  templateName: string;
  body: string;
  metadata?: Record<string, string | undefined>;
}

export interface WhatsAppDispatchResult {
  id: string;
  event: WhatsAppEventType;
  provider: WhatsAppProviderType;
  status: WhatsAppDeliveryStatus;
  toPhone: string;
  providerMessageId?: string;
  error?: string;
  timestamp: string;
}

export interface WhatsAppProvider {
  readonly name: WhatsAppProviderType;
  send(request: WhatsAppDispatchRequest): Promise<WhatsAppDispatchResult>;
}

export interface WhatsAppConfig {
  enabled: boolean;
  provider: WhatsAppProviderType;
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  edgeFunctionName?: string;
}
