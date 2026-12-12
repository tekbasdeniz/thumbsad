import React, { StrictMode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import InsightsForm from '@/components/InsightsForm';
import WebinarRegisterModal from '@/components/WebinarRegisterModal';
import { trackAcceptedForm } from '@/lib/analytics';

vi.mock('next/navigation', () => ({ usePathname: () => '/en/insights', useSearchParams: () => new URLSearchParams() }));
vi.mock('next/link', () => ({ default: ({ children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement>) => <a {...props}>{children}</a> }));
vi.mock('@/lib/analytics', () => ({ trackAcceptedForm: vi.fn() }));
afterEach(() => { cleanup(); vi.unstubAllGlobals(); });
beforeEach(() => { vi.mocked(trackAcceptedForm).mockClear(); });
const forms = ['newsletter', 'webinar'] as const;
function fill(kind: typeof forms[number]) {
  const view = render(<StrictMode>{kind === 'newsletter' ? <InsightsForm lang="en" /> :
    <WebinarRegisterModal isOpen onClose={() => {}} programTitle="Example webinar" lang="en" />}</StrictMode>);
  const form = view.container.querySelector('form')!;
  fireEvent.change(form.querySelector('input[type="text"]')!, { target: { value: 'Example Person' } });
  fireEvent.change(form.querySelector('input[type="email"]')!, { target: { value: 'person@example.test' } });
  fireEvent.click(form.querySelector('input[type="checkbox"]')!);
  return { ...view, form };
}
describe.each(forms)('%s acknowledged form', kind => {
  it('saves once for two immediate submits, emits once under StrictMode and does not re-emit on rerender', async () => {
    let resolve!: (reply: Response) => void;
    const fetch = vi.fn<typeof globalThis.fetch>(() => new Promise<Response>(done => { resolve = done; })); vi.stubGlobal('fetch', fetch);
    const { form } = fill(kind);
    await act(async () => { fireEvent.submit(form); fireEvent.submit(form); });
    expect(fetch).toHaveBeenCalledTimes(1); expect(trackAcceptedForm).not.toHaveBeenCalled();
    await act(async () => { resolve(Response.json({ success: true })); });
    await waitFor(() => expect(trackAcceptedForm).toHaveBeenCalledTimes(1));
    expect(trackAcceptedForm).toHaveBeenCalledWith(kind, 'en');
    expect(screen.queryByRole('alert')).toBeNull();
    expect(fetch.mock.calls[0][0]).toBe(kind === 'newsletter' ? '/api/forms/insights' : '/api/forms/webinar');
  });
  it.each(['rejected', 'http', 'html', 'network'])('does not show success or send events on %s and allows a retry', async mode => {
    const fetch = vi.fn();
    if (mode === 'network') fetch.mockRejectedValue(new Error('network'));
    else fetch.mockResolvedValue(mode === 'rejected' ? Response.json({ success: false }) :
      mode === 'http' ? Response.json({ success: true }, { status: 500 }) : new Response('<html>Sign in</html>'));
    vi.stubGlobal('fetch', fetch);
    const { form } = fill(kind); fireEvent.submit(form);
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeNull());
    expect(trackAcceptedForm).not.toHaveBeenCalled();
    expect(screen.queryByText(kind === 'newsletter' ? 'Welcome to ThumbsAd Insights!' : 'Registration Received!')).toBeNull();
    fetch.mockResolvedValue(Response.json({ success: true })); fireEvent.submit(form);
    await waitFor(() => expect(trackAcceptedForm).toHaveBeenCalledTimes(1));
  });
  it('does not send a submission without consent', async () => {
    const fetch = vi.fn(); vi.stubGlobal('fetch', fetch);
    const { form } = fill(kind); fireEvent.click(form.querySelector('input[type="checkbox"]')!);
    await act(async () => { fireEvent.submit(form); });
    expect(fetch).not.toHaveBeenCalled(); expect(trackAcceptedForm).not.toHaveBeenCalled();
  });
});

it('shows an existing subscription without emitting a new newsletter conversion', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(Response.json({success: true, alreadyRegistered: true})));
  const { form } = fill('newsletter');
  fireEvent.submit(form);
  await waitFor(() => expect(screen.queryByText('You are already registered')).not.toBeNull());
  expect(trackAcceptedForm).not.toHaveBeenCalled();
});
