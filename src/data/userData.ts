// Each user's saved links and profile, stored per account email.
import { PLATFORMS } from '../domain/platforms.ts';
import { isRecord, readJson, writeJson } from './storage.ts';

export type Link = { id: string; platformId: string; url: string };
export type Profile = {
  firstName: string;
  lastName: string;
  email: string;
  /** data URL of the uploaded picture */
  picture: string | null;
};
export type UserData = { links: Link[]; profile: Profile };

export const EMPTY_PROFILE: Profile = { firstName: '', lastName: '', email: '', picture: null };
export const EMPTY_DATA: UserData = { links: [], profile: EMPTY_PROFILE };

const platformIds = new Set(PLATFORMS.map((p) => p.id));

function isLink(value: unknown): value is Link {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.platformId === 'string' &&
    platformIds.has(value.platformId) &&
    typeof value.url === 'string'
  );
}

function isProfile(value: unknown): value is Profile {
  return (
    isRecord(value) &&
    typeof value.firstName === 'string' &&
    typeof value.lastName === 'string' &&
    typeof value.email === 'string' &&
    (value.picture === null || typeof value.picture === 'string')
  );
}

function isUserData(value: unknown): value is UserData {
  return (
    isRecord(value) &&
    Array.isArray(value.links) &&
    value.links.every(isLink) &&
    isProfile(value.profile)
  );
}

const keyFor = (user: string) => `devlinks:data:${user}`;

export function loadUserData(user: string): UserData {
  return readJson(keyFor(user), isUserData, EMPTY_DATA);
}

/** False when the browser refuses to store it (usually a picture too big for the quota). */
export function saveUserData(user: string, data: UserData): boolean {
  return writeJson(keyFor(user), data);
}
