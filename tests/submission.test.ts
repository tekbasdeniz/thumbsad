import { describe, expect, it } from 'vitest';
import { requireAcceptedSubmission } from '@/lib/submission';

describe('explicit save acknowledgement', () => {
  it.each([200, 201])('accepts only an explicit true acknowledgement at HTTP %s', async status => {
    await expect(requireAcceptedSubmission(Response.json({ success: true }, { status }))).resolves.toEqual({ alreadyRegistered: false });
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


describe('deployed Apps Script contracts', () => {
  it('accepts the real newsletter and webinar acknowledgement', async () => {
    await expect(requireAcceptedSubmission(Response.json({result: 'success'}), 'apps-script')).resolves.toEqual({alreadyRegistered: false});
  });
  it('preserves an already registered response without claiming a new record', async () => {
    await expect(requireAcceptedSubmission(Response.json({result: 'success', message: 'already_registered'}), 'apps-script')).resolves.toEqual({alreadyRegistered: true});
    await expect(requireAcceptedSubmission(Response.json({success: true, alreadyRegistered: true}))).resolves.toEqual({alreadyRegistered: true});
  });
  it.each([{result: 'error'}, {result: 'success',success: false}, {result: 'success', error: 'failed'}, {success:true}, {}])('fails closed for unconfirmed upstream responses %j', async data => {
    await expect(requireAcceptedSubmission(Response.json(data), 'apps-script')).rejects.toThrow();
  });
  it('rejects an HTTP failure despite a legacy success body', async () => {
    await expect(requireAcceptedSubmission(Response.json({result:'success'}, {status:500}), 'apps-script')).rejects.toThrow();
  });
});
