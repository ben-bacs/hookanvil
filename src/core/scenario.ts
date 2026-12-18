import { deliverWebhook } from './deliver.js';
import { randomId, signWebhook } from './sign.js';
import type {
  ProviderPlugin,
  ScenarioContext,
  ScenarioOptions,
  ScenarioReport,
  ScenarioStepResult
} from './types.js';

export function createScenarioContext(
  overrides: Partial<ScenarioContext> = {}
): ScenarioContext {
  return {
    timestamp: Math.floor(Date.now() / 1000),
    customerId: randomId('cus', 6),
    subscriptionId: randomId('sub', 6),
    invoiceId: randomId('in', 6),
    paymentIntentId: randomId('pi', 6),
    sessionId: randomId('cs_test', 6),
    orderId: randomId('ord', 6),
    refundId: randomId('re', 6),
    userId: randomId('user', 6),
    orgId: randomId('org', 6),
    issueId: randomId('iss', 6),
    prNumber: Math.floor(100 + Math.random() * 899),
    commitSha: randomId('', 20).slice(1),
    deliveryPrefix: randomId('scn', 4),
    emailId: randomId('email', 6),
    transactionId: randomId('txn', 6),
    ...overrides
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * Runs a correlated multi-event lifecycle scenario with shared entity IDs.
 */
export async function runScenario(
  provider: ProviderPlugin,
  scenarioName: string,
  options: ScenarioOptions
): Promise<ScenarioReport> {
  const scenario = provider.scenarios?.find((s) => s.name === scenarioName);
  if (!scenario) {
    const available = provider.scenarios?.map((s) => s.name).join(', ') || 'none';
    throw new Error(
      `Scenario "${scenarioName}" not found for provider "${provider.id}". Available: ${available}`
    );
  }

  const context = createScenarioContext(options.contextOverrides);
  const steps: ScenarioStepResult[] = [];
  const timeoutMs = options.timeoutMs ?? 10_000;

  for (let i = 0; i < scenario.steps.length; i++) {
    const step = scenario.steps[i]!;
    const delay = options.delayMs ?? step.delayMs ?? 0;
    if (i > 0 && delay > 0) {
      await sleep(delay);
    }

    const payload = step.buildPayload ? step.buildPayload(context) : undefined;
    const signed = signWebhook(provider, step.event, {
      secret: options.secret,
      payload,
      eventId: `${context.deliveryPrefix}_step${i + 1}`,
      timestamp: context.timestamp + i,
      url: options.to
    });

    const delivery = await deliverWebhook(signed, {
      to: options.to,
      timeoutMs
    });

    steps.push({
      index: i + 1,
      event: step.event,
      label: step.label ?? step.event,
      delivery
    });
  }

  const passed = steps.filter((s) => s.delivery.ok).length;
  const total = steps.length;

  return {
    provider: provider.id,
    scenario: scenario.name,
    to: options.to,
    context,
    passed,
    failed: total - passed,
    total,
    steps,
    executedAt: new Date().toISOString()
  };
}
