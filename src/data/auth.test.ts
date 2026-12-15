import { COULD_NOT_SAVE_ACCOUNT, createAccount, currentUser, logIn, logOut } from './auth.ts';

beforeEach(() => {
  localStorage.clear();
});

describe('createAccount', () => {
  it('stores the account and signs the user in', async () => {
    expect(await createAccount('Ben@Example.com', 'password1')).toEqual({ ok: true });
    expect(currentUser()).toBe('ben@example.com');
  });

  it('never stores the password itself', async () => {
    await createAccount('ben@example.com', 'password1');
    expect(JSON.stringify({ ...localStorage })).not.toContain('password1');
  });

  it('refuses an email that already has an account, in any letter case', async () => {
    await createAccount('ben@example.com', 'password1');
    expect(await createAccount('BEN@example.com ', 'password2')).toEqual({
      ok: false,
      error: 'Account already exists',
    });
  });
});

describe('logIn', () => {
  beforeEach(async () => {
    await createAccount('ben@example.com', 'password1');
    logOut();
  });

  it('signs in with the right password', async () => {
    expect(await logIn(' ben@example.com', 'password1')).toEqual({ ok: true });
    expect(currentUser()).toBe('ben@example.com');
  });

  it('refuses a wrong password', async () => {
    expect(await logIn('ben@example.com', 'password2')).toEqual({
      ok: false,
      error: 'Please check again',
    });
    expect(currentUser()).toBeNull();
  });

  it('gives an unknown email the same answer as a wrong password', async () => {
    expect(await logIn('ann@example.com', 'password1')).toEqual({
      ok: false,
      error: 'Please check again',
    });
  });
});

describe('logOut', () => {
  it('ends the session', async () => {
    await createAccount('ben@example.com', 'password1');
    logOut();
    expect(currentUser()).toBeNull();
  });
});

describe('a browser that refuses to store', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  function refuseStorage() {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('full', 'QuotaExceededError');
    });
  }

  it('does not sign in an account it could not save', async () => {
    refuseStorage();
    expect(await createAccount('ben@example.com', 'password1')).toEqual({
      ok: false,
      error: COULD_NOT_SAVE_ACCOUNT,
    });
    expect(currentUser()).toBeNull();
  });

  it('does not sign in when only the account could not be stored', async () => {
    const setItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'devlinks:accounts') throw new DOMException('full', 'QuotaExceededError');
      setItem.call(this, key, value);
    });
    expect(await createAccount('ben@example.com', 'password1')).toMatchObject({ ok: false });
    expect(currentUser()).toBeNull();
  });

  it('keeps no account when the session could not start, so a retry works', async () => {
    const setItem = Storage.prototype.setItem;
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(function (this: Storage, key, value) {
      if (key === 'devlinks:session') throw new DOMException('full', 'QuotaExceededError');
      setItem.call(this, key, value);
    });
    expect(await createAccount('ben@example.com', 'password1')).toMatchObject({ ok: false });

    vi.restoreAllMocks();
    expect(await createAccount('ben@example.com', 'password1')).toEqual({ ok: true });
  });

  it('reports a session it could not start', async () => {
    await createAccount('ben@example.com', 'password1');
    logOut();
    refuseStorage();
    expect(await logIn('ben@example.com', 'password1')).toEqual({
      ok: false,
      error: COULD_NOT_SAVE_ACCOUNT,
    });
    expect(currentUser()).toBeNull();
  });
});

describe('stored data that is not ours', () => {
  it('treats unreadable accounts as none', async () => {
    localStorage.setItem('devlinks:accounts', '{not json');
    expect(await logIn('ben@example.com', 'password1')).toMatchObject({ ok: false });
    expect(await createAccount('ben@example.com', 'password1')).toEqual({ ok: true });
  });
});
