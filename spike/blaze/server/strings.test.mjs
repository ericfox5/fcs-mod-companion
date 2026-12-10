// node --test spike/blaze/server/strings.test.mjs — the texts the server hands the game for its string ids.
import test from 'node:test';
import assert from 'node:assert/strict';
import { localize, localizeAll } from './strings.mjs';

test('the first sign-in screens get words, not ids', () => {
  for (const id of ['SDB_EA_ACCT_WELCOME_BACK_HEADER', 'SDB_EA_ACCT_WELCOME_BACK_CUSTOM_BODY_PS3', 'SDB_EMAIL_ADD', 'SDB_EA_ACCT_UPDATE_EMAIL_PASS', 'SDB_CONTINUE', 'SDB_BACK',
    'SDB_SUBMIT', 'SDB_CANCEL', 'SDB_INFO_SHARING', 'SDB_ORIGIN_ACCOUNT_CREATION_SUCCESS', 'SDB_EA_ACCT_OPTIN_BODY', 'SDB_EA_ACCT_INFO_TO_SHARE', 'SDB_EA_ACCT_SIGNUP_FOR_EA_INFO',
    'SDB_EA_ACCT_SIGNUP_FOR_PARTNER_INFO', 'OSDK_ACCOUNT_CREATION_SUCCESS', 'OSDK_ACCOUNT_CREATION_SPAM_LEAD', 'SDB_EA_ACCT_OPTIN_HEADER', 'SDB_ORIGIN_ACCT_SIGNUP_FOR_ORIGIN_INFO',
    'SDB_ORIGIN_ACCT_SIGNUP_FOR_PARTNER_INFO']) {
    const text = localize(id);
    assert.ok(text && text !== id && !/SDB_|OSDK_/.test(text), id);
    assert.ok(/^[\x20-\x7e]+$/.test(text), `${id}: plain ASCII, the game's font has nothing else`);
  }
  assert.equal(localize('SDB_CONTINUE'), 'Continue');
});
test('an Online Dynasty error id without its own text keeps its code; anything else comes back unchanged', () => {
  assert.equal(localize('SDB_DOD_TIU'), 'Online Dynasty: the league server could not complete that request (TIU).');
  assert.match(localize('SDB_DOD_SVER'), /server error/);
  assert.equal(localize('SDB_HL_UTUH'), 'SDB_HL_UTUH');
  assert.equal(localize('__proto__'), '__proto__'); assert.equal(localize(undefined), '');
  assert.deepEqual(localizeAll(['SDB_BACK', 'X']), { SDB_BACK: 'Back', X: 'X' });
  assert.deepEqual(localizeAll(null), {});
  assert.equal(Object.keys(localizeAll(Array.from({ length: 1000 }, (_, i) => `K${i}`))).length, 256);
});
