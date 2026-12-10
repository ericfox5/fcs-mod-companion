// Text for the ids the game asks the server to put into words (Util localizeStrings, 2026-12-08).
// EA's server held these texts; the stub used to send each id back as its own text, so the screens that use them
// showed raw ids (the account screens a new member sees at their first sign-in: SDB_EA_ACCT_WELCOME_BACK_HEADER,
// SDB_CONTINUE, SDB_SUBMIT ...). The wording here is ours, not EA's: it says what this league server does.
// An id with no entry: Online Dynasty error ids (SDB_DOD_*) get a general sentence that keeps the code, so a report
// still names it; anything else is sent back unchanged, as before.
const TEXT = {
  // buttons
  SDB_CONTINUE: 'Continue', SDB_BACK: 'Back', SDB_SUBMIT: 'Submit', SDB_CANCEL: 'Cancel',
  // first sign-in of a league account
  SDB_EA_ACCT_WELCOME_BACK_HEADER: 'Welcome Back',
  SDB_EA_ACCT_WELCOME_BACK_CUSTOM_BODY_PS3: 'You are signed in to the FCS online league with your league account. Your account is managed on the league site.',
  SDB_EMAIL_ADD: 'Email Address',
  SDB_EA_ACCT_UPDATE_EMAIL_PASS: 'Email and password are changed on the league site, not here.',
  SDB_INFO_SHARING: 'Information Sharing',
  SDB_EA_ACCT_OPTIN_HEADER: 'League Account',
  SDB_EA_ACCT_OPTIN_BODY: 'This league server does not share your information with anyone. The choices below are not used.',
  SDB_EA_ACCT_INFO_TO_SHARE: 'Nothing is shared.',
  SDB_EA_ACCT_SIGNUP_FOR_EA_INFO: 'News by email (not used by this league)',
  SDB_EA_ACCT_SIGNUP_FOR_PARTNER_INFO: 'Partner offers (not used by this league)',
  SDB_ORIGIN_ACCT_SIGNUP_FOR_ORIGIN_INFO: 'News by email (not used by this league)',
  SDB_ORIGIN_ACCT_SIGNUP_FOR_PARTNER_INFO: 'Partner offers (not used by this league)',
  SDB_ORIGIN_ACCOUNT_CREATION_SUCCESS: 'Your league account is ready.',
  OSDK_ACCOUNT_CREATION_SUCCESS: 'Your league account is ready.',
  OSDK_ACCOUNT_CREATION_SPAM_LEAD: 'Email choices',
  // Online Dynasty errors whose code reads plainly
  SDB_DOD_UNER: 'Online Dynasty: an unknown error occurred. Please try again.',
  SDB_DOD_DBER: 'Online Dynasty: the league server could not save that. Please try again.',
  SDB_DOD_SVER: 'Online Dynasty: a server error occurred. Please try again later.',
  SDB_DOD_PRF: 'That text is not allowed. Please choose something else.',
  SDB_DOD_MXDN: 'You already run the most Online Dynasties one account may run.',
  SDB_DOD_JDIS: 'This Online Dynasty is not taking new members.',
  SDB_DOD_DYLK: 'This Online Dynasty is being updated by another member. Please try again in a moment.',
  // Asked for at every sign-in and kept for the file transfer error box (league file up/download). Not seen on screen
  // yet: the game probably shows them as labels in front of two numbers, so they are short and read well either way.
  SDB_FILE_TRANSFER_ERROR_TASK: 'File transfer problem. Task',
  SDB_FILE_TRANSFER_ERROR_INCIDENT: 'Incident',
};
const DOD = /^SDB_DOD_([A-Z0-9_]{1,12})$/;
export function localize(id) {
  const key = String(id ?? '');
  if (Object.hasOwn(TEXT, key)) return TEXT[key];
  const m = DOD.exec(key);
  if (m) return `Online Dynasty: the league server could not complete that request (${m[1]}).`;
  return key;
}
export const localizeAll = (ids) => Object.fromEntries((Array.isArray(ids) ? ids : []).slice(0, 256).map((id) => [String(id), localize(id)]));
