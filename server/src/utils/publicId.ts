import crypto from 'node:crypto';

/**
 * Generates an unguessable 21-character URL-safe public report identifier
 * (~126 bits of entropy from Node's CSPRNG).
 */
export function generatePublicReportId(): string {
  return crypto.randomBytes(16).toString('base64url').slice(0, 21);
}

export function hashIpAddress(ip: string | undefined): string | null {
  if (!ip) {
    return null;
  }
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 24);
}
