import { getHeader, hmacHex, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

function githubEventHeader(eventName: string): string {
  return eventName.split('.')[0] ?? eventName;
}

export const githubProvider: ProviderPlugin = {
  id: 'github',
  name: 'GitHub',
  description: 'Repository pushes, pull requests, issues & releases',
  docsUrl: 'https://docs.github.com/en/webhooks/using-webhooks/validating-webhook-deliveries',
  defaultSecret: 'ghsec_test_hookanvil_github_secret',
  signatureHeader: 'X-Hub-Signature-256',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'HMAC-SHA256 (sha256=<hex>)',
  events: [
    {
      name: 'push',
      description: 'Commits pushed to a repository branch',
      samplePayload: {
        ref: 'refs/heads/main',
        before: '0000000000000000000000000000000000000000',
        after: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
        repository: { id: 1001, name: 'hookanvil', full_name: 'acme/hookanvil', private: false },
        pusher: { name: 'octocat', email: 'octocat@github.com' },
        commits: [
          {
            id: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
            message: 'feat: add chaos mode runner',
            author: { name: 'Octocat', email: 'octocat@github.com' }
          }
        ]
      }
    },
    {
      name: 'pull_request.opened',
      description: 'A pull request was opened',
      samplePayload: {
        action: 'opened',
        number: 42,
        pull_request: {
          id: 4200,
          number: 42,
          state: 'open',
          title: 'Add webhook chaos testing',
          user: { login: 'octocat' },
          head: { ref: 'feat/chaos', sha: 'deadbeefdeadbeefdeadbeefdeadbeefdeadbeef' },
          base: { ref: 'main' }
        },
        repository: { id: 1001, name: 'hookanvil', full_name: 'acme/hookanvil' }
      }
    },
    {
      name: 'pull_request.merged',
      description: 'A pull request was closed and merged',
      samplePayload: {
        action: 'closed',
        number: 42,
        pull_request: {
          id: 4200,
          number: 42,
          state: 'closed',
          merged: true,
          title: 'Add webhook chaos testing',
          user: { login: 'octocat' }
        },
        repository: { id: 1001, name: 'hookanvil', full_name: 'acme/hookanvil' }
      }
    },
    {
      name: 'issues.opened',
      description: 'An issue was opened',
      samplePayload: {
        action: 'opened',
        issue: {
          id: 9001,
          number: 12,
          title: 'Add Postmark provider',
          state: 'open',
          user: { login: 'contributor' },
          labels: [{ name: 'provider' }]
        },
        repository: { id: 1001, name: 'hookanvil', full_name: 'acme/hookanvil' }
      }
    },
    {
      name: 'release.published',
      description: 'A new release was published',
      samplePayload: {
        action: 'published',
        release: {
          id: 501,
          tag_name: 'v0.1.0',
          name: 'HookAnvil v0.1.0',
          draft: false,
          prerelease: false
        },
        repository: { id: 1001, name: 'hookanvil', full_name: 'acme/hookanvil' }
      }
    }
  ],
  scenarios: [
    {
      name: 'pr-lifecycle',
      description: 'pull_request.opened -> push -> pull_request.merged',
      steps: [
        {
          event: 'pull_request.opened',
          label: 'PR opened',
          buildPayload: (ctx) => ({
            action: 'opened',
            number: ctx.prNumber,
            pull_request: {
              number: ctx.prNumber,
              state: 'open',
              title: 'Automated PR lifecycle check',
              head: { ref: 'feat/lifecycle', sha: ctx.commitSha },
              base: { ref: 'main' }
            },
            repository: { full_name: 'acme/hookanvil' }
          })
        },
        {
          event: 'push',
          label: 'Follow-up commit pushed',
          buildPayload: (ctx) => ({
            ref: 'refs/heads/feat/lifecycle',
            after: ctx.commitSha,
            repository: { full_name: 'acme/hookanvil' },
            commits: [{ id: ctx.commitSha, message: `fix: address review on #${ctx.prNumber}` }]
          })
        },
        {
          event: 'pull_request.merged',
          label: 'PR merged',
          buildPayload: (ctx) => ({
            action: 'closed',
            number: ctx.prNumber,
            pull_request: {
              number: ctx.prNumber,
              state: 'closed',
              merged: true,
              merge_commit_sha: ctx.commitSha
            },
            repository: { full_name: 'acme/hookanvil' }
          })
        }
      ]
    }
  ],
  sign({ eventName, rawBody, secret, eventId }) {
    const digest = hmacHex('sha256', secret, rawBody);
    return {
      headers: {
        'X-Hub-Signature-256': `sha256=${digest}`,
        'X-GitHub-Event': githubEventHeader(eventName),
        'X-GitHub-Delivery': eventId
      }
    };
  },
  verify({ rawBody, headers, secret }) {
    const header = getHeader(headers, 'x-hub-signature-256');
    if (!header) {
      return { valid: false, provider: 'github', reason: 'Missing X-Hub-Signature-256 header' };
    }
    if (!header.startsWith('sha256=')) {
      return {
        valid: false,
        provider: 'github',
        reason: 'X-Hub-Signature-256 must start with sha256=',
        signatureHeader: header
      };
    }
    const expected = `sha256=${hmacHex('sha256', secret, rawBody)}`;
    const valid = timingSafeEqualStr(header, expected);
    return valid
      ? { valid: true, provider: 'github', signatureHeader: header }
      : { valid: false, provider: 'github', reason: 'HMAC-SHA256 digest mismatch', signatureHeader: header };
  }
};
