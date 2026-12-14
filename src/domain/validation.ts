// Field rules shared by the forms. Each returns the error text the design
// shows next to the field, or null when the value is fine.
import { isValidPlatformUrl } from './platforms.ts';

export type FieldError = string | null;

export const EMPTY = "Can't be empty";
export const CHECK_AGAIN = 'Please check again';
export const CHECK_URL = 'Please check the URL';
export const PASSWORDS_DIFFER = 'Passwords don’t match';
export const IMAGE_FORMAT = 'Use a PNG or JPG image';
export const IMAGE_TOO_BIG = 'Image must be below 1024x1024px';

export const MIN_PASSWORD_LENGTH = 8;
export const MAX_IMAGE_SIDE = 1024;

export function validateRequired(value: string): FieldError {
  return value.trim() === '' ? EMPTY : null;
}

// Deliberately loose: something@domain.tld, no spaces. The real check is the
// confirmation email a back end would send.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(value: string, { optional = false } = {}): FieldError {
  const text = value.trim();
  if (text === '') return optional ? null : EMPTY;
  return EMAIL.test(text) ? null : CHECK_AGAIN;
}

export function validateNewPassword(value: string): FieldError {
  if (value === '') return EMPTY;
  return value.length < MIN_PASSWORD_LENGTH ? CHECK_AGAIN : null;
}

export function validatePasswordMatch(password: string, confirmation: string): FieldError {
  if (confirmation === '') return EMPTY;
  return confirmation === password ? null : PASSWORDS_DIFFER;
}

export function validateLinkUrl(platformId: string, url: string): FieldError {
  if (url.trim() === '') return EMPTY;
  return isValidPlatformUrl(platformId, url) ? null : CHECK_URL;
}

export function validateImageFile(file: File, size: { width: number; height: number }): FieldError {
  if (file.type !== 'image/png' && file.type !== 'image/jpeg') return IMAGE_FORMAT;
  return size.width > MAX_IMAGE_SIDE || size.height > MAX_IMAGE_SIDE ? IMAGE_TOO_BIG : null;
}
