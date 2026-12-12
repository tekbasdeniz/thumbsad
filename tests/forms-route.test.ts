// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { POST } from '@/app/api/forms/[kind]/route';
const webinar = { fullName: 'Example Person', email: 'person@example.test', marketingConsent: true, program: 'Example webinar', language: 'en' };
const insights = { fullName: 'Example Person', email: 'person@example.test', consent: true, language: 'EN', utmSource: 'direct' };
const request = (data: unknown) => new NextRequest('https://example.test/api/forms/test', { method: 'POST', body: JSON.stringify(data) });
const context = (kind: string) => ({ params: Promise.resolve({ kind }) });
beforeEach(() => {
  vi.stubEnv('NEXT_PUBLIC_WEBINAR_SCRIPT_URL', 'https://sheets.example.test/webinar');
  vi.stubEnv('NEXT_PUBLIC_INSIGHTS_SHEET_URL', 'https://sheets.example.test/newsletter');
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
describe('readable, acknowledged form proxies', () => {
  it.each([['webinar', webinar], ['insights', insights]])('preserves the existing %s payload and accepts a confirmed save', async (kind, data) => {
    const fetch = vi.fn().mockResolvedValue(Response.json({ result: "success" })); vi.stubGlobal('fetch', fetch);
    const response = await POST(request(data), context(kind));
    expect(response.status).toBe(200); expect(await response.json()).toEqual({ success: true, alreadyRegistered: false });
    const payload = JSON.parse(fetch.mock.calls[0][1].body);
    expect(payload.email).toBe(data.email); expect(payload.consent).toBeUndefined();
    expect(fetch.mock.calls[0][1].mode).not.toBe('no-cors');
    expect(fetch.mock.calls[0][1].signal).toBeInstanceOf(AbortSignal);
  });
  it.each([['webinar', webinar], ['insights', insights]])('rejects transport and application failures for %s', async (kind, data) => {
    for (const reply of [Response.json({ success: true }, { status: 500 }), Response.json({ success: false }), Response.json({}), new Response('<html>Sign in</html>')]) {
      vi.stubGlobal('fetch', vi.fn().mockResolvedValue(reply));
      const response = await POST(request(data), context(kind));
      expect(response.status).toBe(502); expect(await response.json()).toEqual({ success: false });
    }
  });
  it('does not forward missing consent or invalid emails', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    expect((await POST(request({ ...webinar, marketingConsent: false }), context('webinar'))).status).toBe(400);
    expect((await POST(request({ ...insights, consent: false }), context('insights'))).status).toBe(400);
    expect((await POST(request({ ...insights, email: 'bad' }), context('insights'))).status).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });
  it('rejects unknown routes and malformed JSON without forwarding', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    expect((await POST(request(webinar), context('other'))).status).toBe(404);
    const bad = new NextRequest('https://example.test/api/forms/insights', { method: 'POST', body: '{' });
    expect((await POST(bad, context('insights'))).status).toBe(400); expect(fetch).not.toHaveBeenCalled();
  });
  it('fails closed on network errors and missing newsletter configuration', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network')));
    expect((await POST(request(webinar), context('webinar'))).status).toBe(502);
    vi.stubEnv('NEXT_PUBLIC_INSIGHTS_SHEET_URL', '');
    expect((await POST(request(insights), context('insights'))).status).toBe(500);
  });
});

it('propagates the real duplicate acknowledgement without claiming a new subscription', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({result: 'success', message: 'already_registered'})));
  const response = await POST(request(insights), context('insights'));
  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({success: true, alreadyRegistered: true});
});
