import {
  validateEmail,
  validateImageFile,
  validateLinkUrl,
  validateNewPassword,
  validatePasswordMatch,
  validateRequired,
} from './validation.ts';

describe('validateRequired', () => {
  it('flags empty and blank values', () => {
    expect(validateRequired('')).toBe("Can't be empty");
    expect(validateRequired('   ')).toBe("Can't be empty");
  });
  it('passes any other text', () => {
    expect(validateRequired('Ben')).toBeNull();
  });
});

describe('validateEmail', () => {
  it('is required unless optional', () => {
    expect(validateEmail('')).toBe("Can't be empty");
    expect(validateEmail('', { optional: true })).toBeNull();
  });
  it.each(['ben@example.com', 'ben.wright+dev@mail.example.co.uk'])('accepts %s', (email) => {
    expect(validateEmail(email)).toBeNull();
  });
  it.each(['ben', 'ben@', '@example.com', 'ben@example', 'ben @example.com'])(
    'rejects %s',
    (email) => {
      expect(validateEmail(email)).toBe('Please check again');
    },
  );
});

describe('validateNewPassword', () => {
  it('needs a value of at least 8 characters', () => {
    expect(validateNewPassword('')).toBe("Can't be empty");
    expect(validateNewPassword('1234567')).toBe('Please check again');
    expect(validateNewPassword('12345678')).toBeNull();
  });
});

describe('validatePasswordMatch', () => {
  it('needs the confirmation to equal the password', () => {
    expect(validatePasswordMatch('12345678', '')).toBe("Can't be empty");
    expect(validatePasswordMatch('12345678', '12345679')).toBe('Passwords don’t match');
    expect(validatePasswordMatch('12345678', '12345678')).toBeNull();
  });
});

describe('validateLinkUrl', () => {
  it('flags an empty URL', () => {
    expect(validateLinkUrl('github', ' ')).toBe("Can't be empty");
  });
  it('flags a URL for the wrong platform', () => {
    expect(validateLinkUrl('github', 'https://gitlab.com/ben')).toBe('Please check the URL');
  });
  it('passes a profile URL', () => {
    expect(validateLinkUrl('github', 'https://github.com/ben')).toBeNull();
  });
});

describe('validateImageFile', () => {
  const file = (type: string) => new File(['x'], 'picture', { type });

  it('accepts PNG and JPG within 1024 × 1024', () => {
    expect(validateImageFile(file('image/png'), { width: 1024, height: 1024 })).toBeNull();
    expect(validateImageFile(file('image/jpeg'), { width: 300, height: 200 })).toBeNull();
  });
  it('rejects other formats', () => {
    expect(validateImageFile(file('image/gif'), { width: 10, height: 10 })).toBe(
      'Use a PNG or JPG image',
    );
  });
  it('rejects images over 1024 px on either side', () => {
    expect(validateImageFile(file('image/png'), { width: 1025, height: 10 })).toBe(
      'Image must be below 1024x1024px',
    );
    expect(validateImageFile(file('image/png'), { width: 10, height: 1025 })).toBe(
      'Image must be below 1024x1024px',
    );
  });
});
