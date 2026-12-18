import { describe, it, expect, afterEach } from 'vitest';
import { withBasePath, stripBasePath } from './base-path';
import { rewriteM3u8, getLiveStreamBase, isProxiedUri } from './m3u8';
import { buildImageUrl } from './utils';

describe('base-path subpath support (/moontv)', () => {
  const originalEnv = process.env.NEXT_PUBLIC_BASE_PATH;

  afterEach(() => {
    if (originalEnv === undefined) {
      delete process.env.NEXT_PUBLIC_BASE_PATH;
    } else {
      process.env.NEXT_PUBLIC_BASE_PATH = originalEnv;
    }
  });

  it('prefixes root-relative paths idempotently without touching external URLs', () => {
    process.env.NEXT_PUBLIC_BASE_PATH = '/moontv';
    expect(withBasePath('/api/auth')).toBe('/moontv/api/auth');
    expect(withBasePath('/moontv/api/auth')).toBe('/moontv/api/auth');
    expect(withBasePath('https://example.com/a.m3u8')).toBe('https://example.com/a.m3u8');
    expect(stripBasePath('/moontv/live')).toBe('/live');
  });

  it('rewrites m3u8 and image proxy URLs with /moontv prefix', () => {
    process.env.NEXT_PUBLIC_BASE_PATH = '/moontv';
    const out = rewriteM3u8('seg1.ts', 'https://cdn.example.com/live/index.m3u8');
    expect(out).toBe('/moontv/api/proxy?url=' + encodeURIComponent('https://cdn.example.com/live/seg1.ts'));
    expect(isProxiedUri(out)).toBe(true);

    const liveOut = rewriteM3u8('seg1.ts', 'https://cdn.example.com/live/index.m3u8', 0, getLiveStreamBase());
    expect(liveOut).toBe('/moontv/api/live/stream?url=' + encodeURIComponent('https://cdn.example.com/live/seg1.ts'));
    expect(isProxiedUri(liveOut)).toBe(true);

    expect(buildImageUrl('https://img3.doubanio.com/a.jpg', 'proxy', '')).toBe(
      '/moontv/api/proxy?url=' + encodeURIComponent('https://img3.doubanio.com/a.jpg')
    );
  });
});
