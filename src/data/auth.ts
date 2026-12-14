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

function startSession(email: string) {
  localStorage.setItem(SESSION_KEY, email);
}

export async function createAccount(email: string, password: string): Promise<AuthResult> {
  const key = normalise(email);
  const accounts = readJson(ACCOUNTS_KEY, isAccounts, {});
  if (key in accounts) return { ok: false, error: ACCOUNT_EXISTS };

  const salt = crypto.randomUUID();
  accounts[key] = { salt, hash: await hashPassword(salt, password) };
  writeJson(ACCOUNTS_KEY, accounts);
  startSession(key);
  return { ok: true };
}

export async function logIn(email: string, password: string): Promise<AuthResult> {
  const key = normalise(email);
  const account = readJson(ACCOUNTS_KEY, isAccounts, {})[key];
  // Same answer for an unknown email and a wrong password: don't reveal which accounts exist
  if (!account || (await hashPassword(account.salt, password)) !== account.hash) {
    return { ok: false, error: CHECK_AGAIN };
  }
  startSession(key);
  return { ok: true };
}

export function logOut() {
  localStorage.removeItem(SESSION_KEY);
}

export function currentUser(): string | null {
  return localStorage.getItem(SESSION_KEY);
}
