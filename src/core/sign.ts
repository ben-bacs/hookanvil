import {
  createHash,
  createHmac,
  createPrivateKey,
  createPublicKey,
  randomBytes,
  sign as cryptoSign,
  timingSafeEqual,
  verify as cryptoVerify,
  type KeyObject
} from 'node:crypto';
import type {
  ProviderPlugin,
  SignedWebhookRequest,
  SignOptions,
  VerifyOptions,
  VerifyResult
} from './types.js';

export const DEFAULT_TOLERANCE_SECONDS = 300;

/**
 * Constant-time string comparison that never throws on length mismatch.
 */
export function timingSafeEqualStr(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Still run a dummy compare against itself to keep timing flat-ish
    timingSafeEqual(bufA, bufA);
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

/**
 * Case-insensitive header lookup supporting string | string[] | undefined.
 */
export function getHeader(
  headers: Record<string, string | string[] | undefined>,
  name: string
): string | undefined {
  const target = name.toLowerCase();
  for (const [key, value] of Object.entries(headers)) {
    if (key.toLowerCase() === target) {
      if (Array.isArray(value)) {
        return value[0];
      }
      return value;
    }
  }
  return undefined;
}

export function hmacHex(
  alg: 'sha1' | 'sha256' | 'sha512',
  secret: string | Buffer,
  payload: string | Buffer
): string {
  return createHmac(alg, secret).update(payload).digest('hex');
}

export function hmacBase64(
  alg: 'sha1' | 'sha256' | 'sha512',
  secret: string | Buffer,
  payload: string | Buffer
): string {
  return createHmac(alg, secret).update(payload).digest('base64');
}

/**
 * Decodes a Svix / Standard Webhooks signing secret (`whsec_<base64>`).
 * Falls back to UTF-8 bytes if the secret is not prefixed with `whsec_`.
 */
export function decodeSvixSecret(secret: string): Buffer {
  if (secret.startsWith('whsec_')) {
    return Buffer.from(secret.slice('whsec_'.length), 'base64');
  }
  return Buffer.from(secret, 'utf8');
}

// ASN.1 DER prefixes for Ed25519 keys (RFC 8410)
const ED25519_PKCS8_PREFIX = Buffer.from('302e020100300506032b657004220420', 'hex');
const ED25519_SPKI_PREFIX = Buffer.from('302a300506032b6570032100', 'hex');

export interface DerivedEd25519KeyPair {
  seedHex: string;
  privateKey: KeyObject;
  publicKey: KeyObject;
  publicKeyHex: string;
}

/**
 * Deterministically derives an Ed25519 key pair from either a 64-char hex seed
 * or any arbitrary secret string (hashed with SHA-256 to a 32-byte seed).
 */
export function deriveEd25519KeyPair(secret: string): DerivedEd25519KeyPair {
  const normalizedHex = secret.trim();
  const seed = /^[0-9a-fA-F]{64}$/.test(normalizedHex)
    ? Buffer.from(normalizedHex, 'hex')
    : createHash('sha256').update(secret, 'utf8').digest();

  const pkcs8Der = Buffer.concat([ED25519_PKCS8_PREFIX, seed]);
  const privateKey = createPrivateKey({
    key: pkcs8Der,
    format: 'der',
    type: 'pkcs8'
  });
  const publicKey = createPublicKey(privateKey);
  const spkiDer = publicKey.export({ format: 'der', type: 'spki' });
  const rawPublicKey = spkiDer.subarray(spkiDer.length - 32);

  return {
    seedHex: seed.toString('hex'),
    privateKey,
    publicKey,
    publicKeyHex: rawPublicKey.toString('hex')
  };
}

export function signEd25519(secret: string, message: string): { signatureHex: string; publicKeyHex: string } {
  const { privateKey, publicKeyHex } = deriveEd25519KeyPair(secret);
  const signature = cryptoSign(null, Buffer.from(message, 'utf8'), privateKey);
  return {
    signatureHex: signature.toString('hex'),
    publicKeyHex
  };
}

export function verifyEd25519(publicKeyHex: string, message: string, signatureHex: string): boolean {
  try {
    const cleanPub = publicKeyHex.trim();
    const cleanSig = signatureHex.trim();
    if (!/^[0-9a-fA-F]{64}$/.test(cleanPub) || !/^[0-9a-fA-F]{128}$/.test(cleanSig)) {
      return false;
    }
    const spkiDer = Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(cleanPub, 'hex')]);
    const publicKey = createPublicKey({
      key: spkiDer,
      format: 'der',
      type: 'spki'
    });
    return cryptoVerify(
      null,
      Buffer.from(message, 'utf8'),
      publicKey,
      Buffer.from(cleanSig, 'hex')
    );
  } catch {
    return false;
  }
}

export function randomId(prefix: string, bytes = 8): string {
  return `${prefix}_${randomBytes(bytes).toString('hex')}`;
}

export function maskSecret(secret: string): string {
  if (secret.length <= 8) return '***';
  return `${secret.slice(0, 6)}…${secret.slice(-3)}`;
}

export function validateTimestamp(
  timestamp: number,
  toleranceSeconds = DEFAULT_TOLERANCE_SECONDS,
  nowSeconds = Math.floor(Date.now() / 1000)
): { valid: boolean; reason?: string } {
  if (!Number.isFinite(timestamp) || timestamp <= 0) {
    return { valid: false, reason: 'Invalid timestamp value' };
  }
  const delta = Math.abs(nowSeconds - timestamp);
  if (toleranceSeconds > 0 && delta > toleranceSeconds) {
    return {
      valid: false,
      reason: `Timestamp expired or skewed by ${delta}s (tolerance: ${toleranceSeconds}s)`
    };
  }
  return { valid: true };
}

/**
 * Generates a realistic, spec-accurately signed webhook request for a provider plugin.
 */
export function signWebhook(
  provider: ProviderPlugin,
  eventName: string,
  options: SignOptions = {}
): SignedWebhookRequest {
  const secret = options.secret ?? provider.defaultSecret;
  const timestamp = options.timestamp ?? Math.floor(Date.now() / 1000);
  const eventId = options.eventId ?? randomId(provider.id === 'clerk' || provider.id === 'resend' ? 'msg' : 'evt');

  let rawBody: string;
  if (options.rawBody !== undefined) {
    rawBody = options.rawBody;
  } else {
    const template =
      provider.events.find((e) => e.name === eventName) ??
      provider.events[0];
    const payload = options.payload
      ? structuredClone(options.payload)
      : template
        ? structuredClone(template.samplePayload)
        : { type: eventName, id: eventId };

    if (provider.serializeBody) {
      rawBody = provider.serializeBody(payload);
    } else {
      rawBody = JSON.stringify(payload);
    }
  }

  const signOutput = provider.sign({
    eventName,
    rawBody,
    secret,
    timestamp,
    eventId,
    url: options.url,
    headers: options.headers
  });

  const contentType = signOutput.contentType ?? provider.contentType;
  const headers: Record<string, string> = {
    'Content-Type': contentType,
    'User-Agent': `HookAnvil/0.1.0 (${provider.id})`,
    ...signOutput.headers,
    ...(options.headers ?? {})
  };

  return {
    provider: provider.id,
    event: eventName,
    eventId,
    timestamp,
    url: options.url,
    method: 'POST',
    contentType,
    headers,
    rawBody,
    secretHint: maskSecret(secret),
    meta: signOutput.meta
  };
}

/**
 * Verifies an incoming webhook request against a provider plugin.
 */
export function verifyWebhook(
  provider: ProviderPlugin,
  options: VerifyOptions
): VerifyResult {
  const secret = options.secret ?? provider.defaultSecret;
  return provider.verify({
    rawBody: options.rawBody,
    headers: options.headers,
    secret,
    url: options.url,
    toleranceSeconds: options.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS,
    now: options.now ?? Math.floor(Date.now() / 1000)
  });
}

/**
 * Default helper to flip characters in a signature header value for chaos testing.
 */
export function defaultCorruptSignature(
  headers: Record<string, string>,
  headerName: string
): Record<string, string> {
  const next = { ...headers };
  const targetKey = Object.keys(next).find((k) => k.toLowerCase() === headerName.toLowerCase());
  if (!targetKey) return next;
  const val = next[targetKey] ?? '';
  if (val.length === 0) {
    next[targetKey] = 'invalid_signature';
    return next;
  }
  const flipped = val.endsWith('0') ? val.slice(0, -1) + '1' : val.slice(0, -1) + '0';
  next[targetKey] = flipped;
  return next;
}
