// Mock authentication for a front-end-only build: accounts live in this
// browser's localStorage. Passwords are stored as salted SHA-256 hashes so
// they aren't readable in DevTools, but this is NOT real security: anyone
// with access to the browser can change the stored data. A real app checks
// passwords on a server.
import { isRecord, readJson, writeJson } from './storage.ts';
import { CHECK_AGAIN } from '../domain/validation.ts';

type Account = { salt: string; hash: string };
type Accounts = Record<string, Account>;
export type AuthResult = { ok: true } | { ok: false; error: string };

const ACCOUNTS_KEY = 'devlinks:accounts';
const SESSION_KEY = 'devlinks:session';
export const ACCOUNT_EXISTS = 'Account already exists';
export const COULD_NOT_SAVE_ACCOUNT = 'Couldn’t save: browser storage is off or full';

function isAccounts(value: unknown): value is Accounts {
  return (
    isRecord(value) &&
    Object.values(value).every(
      (a) => isRecord(a) && typeof a.salt === 'string' && typeof a.hash === 'string',
    )
  );
}

const normalise = (email: string) => email.trim().toLowerCase();

async function hashPassword(salt: string, password: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
}

/** False when the browser refuses to store the session. */
function startSession(email: string): boolean {
  try {
    localStorage.setItem(SESSION_KEY, email);
    return true;
  } catch {
    return false;
  }
}

const couldNotSave: AuthResult = { ok: false, error: COULD_NOT_SAVE_ACCOUNT };

export async function createAccount(email: string, password: string): Promise<AuthResult> {
  const key = normalise(email);
  const accounts = readJson(ACCOUNTS_KEY, isAccounts, {});
  if (key in accounts) return { ok: false, error: ACCOUNT_EXISTS };

  const salt = crypto.randomUUID();
  const withNew = { ...accounts, [key]: { salt, hash: await hashPassword(salt, password) } };
  // Sign in only once the account is stored, or it would vanish on reload
  if (!writeJson(ACCOUNTS_KEY, withNew)) return couldNotSave;
  if (!startSession(key)) {
    // Undo the account, or a retry would say it already exists
    writeJson(ACCOUNTS_KEY, accounts);
    return couldNotSave;
  }
  return { ok: true };
}

export async function logIn(email: string, password: string): Promise<AuthResult> {
  const key = normalise(email);
  const account = readJson(ACCOUNTS_KEY, isAccounts, {})[key];
  // Same answer for an unknown email and a wrong password: don't reveal which accounts exist
  if (!account || (await hashPassword(account.salt, password)) !== account.hash) {
    return { ok: false, error: CHECK_AGAIN };
  }
  return startSession(key) ? { ok: true } : couldNotSave;
}

export function logOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser(): string | null {
  return localStorage.getItem(SESSION_KEY);
}
