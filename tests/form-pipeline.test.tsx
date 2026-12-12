import React, { StrictMode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextRequest } from 'next/server';
import WebinarRegisterModal from '@/components/WebinarRegisterModal';
import { POST } from '@/app/api/forms/[kind]/route';
vi.mock('next/link', () => ({ default: ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a> }));

afterEach(() => { cleanup(); vi.unstubAllEnvs(); vi.unstubAllGlobals(); });
it('connects the real form, real route and real GA4 helper; only the accepted save emits one business event', async () => {
  vi.stubEnv('NODE_ENV', 'production');
  vi.stubEnv('NEXT_PUBLIC_WEBINAR_SCRIPT_URL', 'https://sheets.example.test/save');
  let accepted = false;
  let upstreamCalls = 0;
  const gtag = vi.fn();
  Object.assign(window, { gtag });
  const fetch = vi.fn<typeof globalThis.fetch>(async (input, init) => {
    if (input === '/api/forms/webinar') {
      const request = new NextRequest('https://example.test/api/forms/webinar', { method: 'POST', body: init?.body });
      return POST(request, { params: Promise.resolve({ kind: 'webinar' }) });
    }
    if (input === 'https://sheets.example.test/save') {
      upstreamCalls++;
      return Response.json({ result: accepted ? "success" : "error" });
    }
    throw new Error('Unexpected network request');
  });
  vi.stubGlobal('fetch', fetch);
  const view = render(<StrictMode><WebinarRegisterModal isOpen onClose={() => {}} programTitle="Example webinar" lang="en" /></StrictMode>);
  const form = view.container.querySelector('form')!;
  fireEvent.change(form.querySelector('input[type="text"]')!, { target: { value: 'Example Person' } });
  fireEvent.change(form.querySelector('input[type="email"]')!, { target: { value: 'person@example.test' } });
  fireEvent.click(form.querySelector('input[type="checkbox"]')!);
  fireEvent.submit(form);
  await waitFor(() => expect(screen.queryByRole('alert')).not.toBeNull());
  expect(gtag).not.toHaveBeenCalled();
  accepted = true;
  await act(async () => { fireEvent.submit(form); fireEvent.submit(form); });
  await waitFor(() => expect(gtag.mock.calls.filter(c => c[0] === 'event' && c[1] === 'generate_lead')).toHaveLength(1));
  expect(upstreamCalls).toBe(2); // one rejected attempt, then one accepted attempt
  expect(gtag.mock.calls.filter(c => c[0] === 'event' && c[1] === 'conversion')).toHaveLength(0);
  const commands = JSON.stringify(gtag.mock.calls);
  expect(commands).not.toContain('person@example.test');
  expect(commands).not.toContain('Example Person');
  expect(gtag.mock.calls.find(c => c[1] === 'generate_lead')?.[2]).toEqual({
    send_to: 'G-MM1PQ30MY0', form_id: 'webinar', language: 'en',
  });
});
