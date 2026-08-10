import { describe, it, expect } from 'vitest';
import { gofoodUrlSchema, isPrivateOrLocalHost } from '../lib/scraper/gofood/validators';

describe('URL Validator & SSRF Security', () => {
  it('validates supported GoFood URLs', () => {
    const valid1 = gofoodUrlSchema.safeParse('https://gofood.co.id/jakarta/restaurant/warung-makan-test');
    expect(valid1.success).toBe(true);

    const valid2 = gofoodUrlSchema.safeParse('https://www.gofood.co.id/bandung/restaurant/kopi-test');
    expect(valid2.success).toBe(true);

    const valid3 = gofoodUrlSchema.safeParse('https://gofood.link/a/b1c2d3');
    expect(valid3.success).toBe(true);
  });

  it('rejects unsupported or arbitrary domains', () => {
    const invalid1 = gofoodUrlSchema.safeParse('https://google.com');
    expect(invalid1.success).toBe(false);

    const invalid2 = gofoodUrlSchema.safeParse('https://example.com/menu');
    expect(invalid2.success).toBe(false);
  });

  it('blocks private IPs and localhost (SSRF Protection)', () => {
    expect(isPrivateOrLocalHost('localhost')).toBe(true);
    expect(isPrivateOrLocalHost('127.0.0.1')).toBe(true);
    expect(isPrivateOrLocalHost('0.0.0.0')).toBe(true);
    expect(isPrivateOrLocalHost('10.0.0.1')).toBe(true);
    expect(isPrivateOrLocalHost('192.168.1.1')).toBe(true);
    expect(isPrivateOrLocalHost('172.20.0.1')).toBe(true);
    expect(isPrivateOrLocalHost('169.254.169.254')).toBe(true);

    const localhostResult = gofoodUrlSchema.safeParse('http://localhost:3000');
    expect(localhostResult.success).toBe(false);

    const ipResult = gofoodUrlSchema.safeParse('http://127.0.0.1/admin');
    expect(ipResult.success).toBe(false);
  });
});
