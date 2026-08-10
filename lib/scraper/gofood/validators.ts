import { z } from 'zod';

const ALLOWED_DOMAINS = [
  'gofood.co.id',
  'www.gofood.co.id',
  'gofood.link',
  'gofood.co',
  'food.gojek.com',
  'www.food.gojek.com',
];

export const gofoodUrlSchema = z.string().url('Please enter a valid URL').refine((urlStr) => {
  try {
    const parsed = new URL(urlStr);
    
    // Disallow non-http/https
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return false;
    }

    const hostname = parsed.hostname.toLowerCase();

    // Check SSRF blocked hostnames / IPs
    if (isPrivateOrLocalHost(hostname)) {
      return false;
    }

    // Check allowed domain
    return ALLOWED_DOMAINS.some((domain) => hostname === domain || hostname.endsWith(`.${domain}`));
  } catch {
    return false;
  }
}, {
  message: 'Only valid GoFood pages (e.g. https://gofood.co.id/...) are supported.',
});

export function isPrivateOrLocalHost(hostname: string): boolean {
  const lower = hostname.toLowerCase().trim();

  if (
    lower === 'localhost' ||
    lower === '127.0.0.1' ||
    lower === '0.0.0.0' ||
    lower === '::1' ||
    lower.endsWith('.local') ||
    lower.endsWith('.internal')
  ) {
    return true;
  }

  // Check IPv4 private ranges
  const ipv4Regex = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/;
  const match = lower.match(ipv4Regex);
  if (match) {
    const [, p1, p2] = match.map(Number);
    // 10.0.0.0/8
    if (p1 === 10) return true;
    // 127.0.0.0/8
    if (p1 === 127) return true;
    // 172.16.0.0/12
    if (p1 === 172 && p2 >= 16 && p2 <= 31) return true;
    // 192.168.0.0/16
    if (p1 === 192 && p2 === 168) return true;
    // 169.254.0.0/16 (link-local)
    if (p1 === 169 && p2 === 254) return true;
    // 0.0.0.0/8
    if (p1 === 0) return true;
  }

  return false;
}
