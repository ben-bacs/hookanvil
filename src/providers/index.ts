import type { ProviderPlugin } from '../core/types.js';
import { clerkProvider } from './clerk.js';
import { discordProvider } from './discord.js';
import { githubProvider } from './github.js';
import { gitlabProvider } from './gitlab.js';
import { lemonSqueezyProvider } from './lemonsqueezy.js';
import { linearProvider } from './linear.js';
import { paddleProvider } from './paddle.js';
import { razorpayProvider } from './razorpay.js';
import { resendProvider } from './resend.js';
import { sentryProvider } from './sentry.js';
import { shopifyProvider } from './shopify.js';
import { slackProvider } from './slack.js';
import { standardProvider } from './standard.js';
import { stripeProvider } from './stripe.js';
import { twilioProvider } from './twilio.js';
import { woocommerceProvider } from './woocommerce.js';
import { workosProvider } from './workos.js';

const builtInProviders: ProviderPlugin[] = [
  stripeProvider,
  githubProvider,
  gitlabProvider,
  clerkProvider,
  workosProvider,
  shopifyProvider,
  woocommerceProvider,
  razorpayProvider,
  slackProvider,
  linearProvider,
  sentryProvider,
  paddleProvider,
  lemonSqueezyProvider,
  resendProvider,
  twilioProvider,
  discordProvider,
  standardProvider
];

const registry = new Map<string, ProviderPlugin>(
  builtInProviders.map((provider) => [provider.id, provider])
);

export function listProviders(): ProviderPlugin[] {
  return Array.from(registry.values());
}

export function getProvider(id: string): ProviderPlugin {
  const normalized = id.trim().toLowerCase();
  const provider = registry.get(normalized);
  if (!provider) {
    const available = Array.from(registry.keys()).join(', ');
    throw new Error(`Unknown webhook provider "${id}". Available providers: ${available}`);
  }
  return provider;
}

export function registerProvider(provider: ProviderPlugin): void {
  registry.set(provider.id.toLowerCase(), provider);
}

export {
  stripeProvider,
  githubProvider,
  gitlabProvider,
  clerkProvider,
  workosProvider,
  shopifyProvider,
  woocommerceProvider,
  razorpayProvider,
  slackProvider,
  linearProvider,
  sentryProvider,
  paddleProvider,
  lemonSqueezyProvider,
  resendProvider,
  twilioProvider,
  discordProvider,
  standardProvider
};
