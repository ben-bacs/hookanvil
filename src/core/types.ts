export type ProviderId = string;

export type ChaosMode =
  | 'duplicate'
  | 'out-of-order'
  | 'expired-timestamp'
  | 'bad-signature'
  | 'tampered-body'
  | 'concurrent';

export type ExportFormat = 'curl' | 'vitest' | 'pytest';

export type DoctorSeverity = 'error' | 'warning' | 'info';

export interface DoctorFinding {
  code: string;
  severity: DoctorSeverity;
  title: string;
  explanation: string;
  fix: string;
}

export interface WebhookEventTemplate {
  name: string;
  description: string;
  samplePayload: Record<string, unknown>;
}

export interface ScenarioStep {
  event: string;
  label?: string;
  delayMs?: number;
  buildPayload?: (ctx: ScenarioContext) => Record<string, unknown>;
}

export interface WebhookScenario {
  name: string;
  description: string;
  steps: ScenarioStep[];
}

export interface ScenarioContext {
  timestamp: number;
  customerId: string;
  subscriptionId: string;
  invoiceId: string;
  paymentIntentId: string;
  sessionId: string;
  orderId: string;
  refundId: string;
  userId: string;
  orgId: string;
  issueId: string;
  prNumber: number;
  commitSha: string;
  deliveryPrefix: string;
  emailId: string;
  transactionId: string;
  [key: string]: string | number;
}

export interface ProviderSignInput {
  eventName: string;
  rawBody: string;
  secret: string;
  timestamp: number;
  eventId: string;
  url?: string;
  headers?: Record<string, string>;
}

export interface ProviderSignOutput {
  headers: Record<string, string>;
  contentType?: string;
  meta?: Record<string, string>;
}

export interface ProviderVerifyInput {
  rawBody: string;
  headers: Record<string, string | string[] | undefined>;
  secret: string;
  url?: string;
  toleranceSeconds?: number;
  now?: number;
}

export interface VerifyResult {
  valid: boolean;
  provider: string;
  reason?: string;
  timestamp?: number;
  signatureHeader?: string;
}

export interface ProviderPlugin {
  id: ProviderId;
  name: string;
  description: string;
  docsUrl: string;
  defaultSecret: string;
  signatureHeader: string;
  supportsTimestamp: boolean;
  contentType: 'application/json' | 'application/x-www-form-urlencoded';
  algorithmLabel: string;
  events: WebhookEventTemplate[];
  scenarios?: WebhookScenario[];
  /** Optional custom serializer (used by form-urlencoded providers like Twilio). */
  serializeBody?: (payload: Record<string, unknown>) => string;
  /** Generates spec-accurate signed headers for the given raw body. */
  sign: (input: ProviderSignInput) => ProviderSignOutput;
  /** Verifies an incoming webhook request's cryptographic signature. */
  verify: (input: ProviderVerifyInput) => VerifyResult;
  /** Optional helper to corrupt the signature header for chaos testing. */
  corruptSignature?: (headers: Record<string, string>) => Record<string, string>;
}

export interface SignOptions {
  secret?: string;
  payload?: Record<string, unknown>;
  rawBody?: string;
  timestamp?: number;
  eventId?: string;
  url?: string;
  headers?: Record<string, string>;
}

export interface SignedWebhookRequest {
  provider: string;
  event: string;
  eventId: string;
  timestamp: number;
  url?: string;
  method: 'POST';
  contentType: string;
  headers: Record<string, string>;
  rawBody: string;
  secretHint: string;
  meta?: Record<string, string>;
}

export interface VerifyOptions {
  rawBody: string;
  headers: Record<string, string | string[] | undefined>;
  secret?: string;
  url?: string;
  toleranceSeconds?: number;
  now?: number;
}

export interface DeliveryOptions {
  to: string;
  timeoutMs?: number;
  expectRejection?: boolean;
  chaosMode?: ChaosMode;
}

export interface DeliveryResult {
  request: SignedWebhookRequest;
  to: string;
  status: number;
  statusText: string;
  ok: boolean;
  latencyMs: number;
  responseHeaders: Record<string, string>;
  responseBody: string;
  error?: string;
  findings: DoctorFinding[];
  deliveredAt: string;
}

export interface ChaosCaseResult {
  mode: ChaosMode;
  label: string;
  passed: boolean;
  expected: string;
  actual: string;
  latencyMs: number;
  deliveries: DeliveryResult[];
  findings: DoctorFinding[];
}

export interface ChaosOptions {
  to: string;
  secret?: string;
  payload?: Record<string, unknown>;
  modes?: ChaosMode[];
  timeoutMs?: number;
}

export interface ChaosReport {
  provider: string;
  event: string;
  to: string;
  passed: number;
  failed: number;
  total: number;
  scorePercent: number;
  cases: ChaosCaseResult[];
  executedAt: string;
}

export interface ScenarioStepResult {
  index: number;
  event: string;
  label: string;
  delivery: DeliveryResult;
}

export interface ScenarioOptions {
  to: string;
  secret?: string;
  delayMs?: number;
  timeoutMs?: number;
  contextOverrides?: Partial<ScenarioContext>;
}

export interface ScenarioReport {
  provider: string;
  scenario: string;
  to: string;
  context: ScenarioContext;
  passed: number;
  failed: number;
  total: number;
  steps: ScenarioStepResult[];
  executedAt: string;
}
