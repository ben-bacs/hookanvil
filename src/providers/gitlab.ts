import { randomUUID } from 'node:crypto';
import { getHeader, timingSafeEqualStr } from '../core/sign.js';
import type { ProviderPlugin } from '../core/types.js';

export const gitlabProvider: ProviderPlugin = {
  id: 'gitlab',
  name: 'GitLab',
  description: 'GitLab project and group webhook token verification',
  docsUrl:
    'https://docs.gitlab.com/ee/user/project/integrations/webhooks.html#validate-payloads-by-using-a-secret-token',
  defaultSecret: 'glwh_test_secret_token_123456',
  signatureHeader: 'X-Gitlab-Token',
  supportsTimestamp: false,
  contentType: 'application/json',
  algorithmLabel: 'Static Secret Token (X-Gitlab-Token)',
  events: [
    {
      name: 'Push Hook',
      description: 'Commits were pushed to a repository branch',
      samplePayload: {
        object_kind: 'push',
        event_name: 'push',
        ref: 'refs/heads/main',
        before: '0000000000000000000000000000000000000000',
        after: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
        user_username: 'octocat',
        project: {
          id: 101,
          name: 'hookanvil',
          path_with_namespace: 'acme/hookanvil'
        },
        commits: [
          {
            id: 'a1b2c3d4e5f6a1b2c3d4e5f6a1b2c3d4e5f6a1b2',
            message: 'feat: add GitLab webhook provider'
          }
        ]
      }
    },
    {
      name: 'Merge Request Hook',
      description: 'A merge request was opened or updated',
      samplePayload: {
        object_kind: 'merge_request',
        event_type: 'merge_request',
        user: { username: 'octocat' },
        project: { id: 101, path_with_namespace: 'acme/hookanvil' },
        object_attributes: {
          id: 5001,
          iid: 14,
          title: 'Add webhook verification',
          state: 'opened',
          action: 'open',
          source_branch: 'feat/gitlab',
          target_branch: 'main'
        }
      }
    },
    {
      name: 'Issue Hook',
      description: 'An issue was created or updated',
      samplePayload: {
        object_kind: 'issue',
        event_type: 'issue',
        user: { username: 'contributor' },
        project: { id: 101, path_with_namespace: 'acme/hookanvil' },
        object_attributes: {
          id: 9001,
          iid: 1,
          title: 'Support GitLab webhooks',
          state: 'opened',
          action: 'open'
        }
      }
    },
    {
      name: 'Pipeline Hook',
      description: 'A CI/CD pipeline status changed',
      samplePayload: {
        object_kind: 'pipeline',
        object_attributes: {
          id: 77001,
          ref: 'main',
          status: 'success',
          duration: 42
        },
        project: { id: 101, path_with_namespace: 'acme/hookanvil' }
      }
    }
  ],
  sign({ eventName, secret }) {
    return {
      headers: {
        'X-Gitlab-Token': secret,
        'X-Gitlab-Event': eventName,
        'X-Gitlab-Event-UUID': randomUUID()
      }
    };
  },
  verify({ headers, secret }) {
    const token = getHeader(headers, 'x-gitlab-token');
    if (!token) {
      return { valid: false, provider: 'gitlab', reason: 'Missing X-Gitlab-Token header' };
    }
    const valid = timingSafeEqualStr(token, secret);
    return valid
      ? { valid: true, provider: 'gitlab', signatureHeader: token }
      : {
          valid: false,
          provider: 'gitlab',
          reason: 'X-Gitlab-Token mismatch',
          signatureHeader: token
        };
  }
};
