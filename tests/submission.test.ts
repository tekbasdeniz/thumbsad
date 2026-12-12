import { describe, expect, it } from 'vitest';
import { requireAcceptedSubmission } from '@/lib/submission';

describe('explicit save acknowledgement', () => {
  it.each([200, 201])('accepts only an explicit true acknowledgement at HTTP %s', async status => {
    await expect(requireAcceptedSubmission(Response.json({ success: true }, { status }))).resolves.toBeUndefined();
  });
  it.each([400, 403, 429, 500, 502])('rejects HTTP %s even if its body says success', async status => {
    await expect(requireAcceptedSubmission(Response.json({ success: true }, { status }))).rejects.toThrow();
  });
  it.each([{}, { success: false }, { success: 'true' }, [], null])('rejects non-acknowledgements: %j', async data => {
    await expect(requireAcceptedSubmission(Response.json(data))).rejects.toThrow();
  });
  it('rejects HTML/login and malformed JSON responses with HTTP 200', async () => {
    await expect(requireAcceptedSubmission(new Response('<html>Sign in</html>'))).rejects.toThrow();
  });
});
