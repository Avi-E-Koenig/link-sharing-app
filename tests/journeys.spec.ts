// End-to-end user stories, written as in FM's "End-to-end tests" article:
// each story reads "as a user, I want …, so that …", one helper per step.
// Every test starts in a fresh browser context, so localStorage is empty.
import { expect, test, type Page } from '@playwright/test';
import { PLATFORMS } from '../src/domain/platforms.ts';

const PASSWORD = 'password1';
const PICTURE = 'public/images/favicon-32x32.png';

const heading = (page: Page) => page.getByRole('heading', { level: 1 });
const card = (page: Page, n: number) =>
  page.getByRole('listitem', { name: `Link #${n}`, exact: true });
const save = (page: Page) => page.getByRole('button', { name: 'Save' });
const toast = (page: Page) => page.getByTestId('toast-region');

async function iCreateAnAccount(page: Page, email = 'ben@example.com') {
  await page.goto('/create-account');
  await page.getByLabel('Email address').fill(email);
  await page.getByLabel('Create password').fill(PASSWORD);
  await page.getByLabel('Confirm password').fill(PASSWORD);
  await page.getByRole('button', { name: 'Create new account' }).click();
  await expect(heading(page)).toHaveText('Customize your links');
}

async function iAddALink(page: Page, platform: string, url: string) {
  await page.getByRole('button', { name: '+ Add new link' }).click();
  const n = await page.getByRole('listitem', { name: /^Link #\d+$/ }).count();
  const combobox = card(page, n).getByRole('combobox', { name: 'Platform' });
  await expect(combobox).toBeFocused();
  await combobox.click();
  await page.getByRole('option', { name: platform, exact: true }).click();
  await card(page, n).getByRole('textbox', { name: 'Link' }).fill(url);
}

async function iSave(page: Page) {
  await save(page).click();
  await expect(toast(page)).toHaveText('Your changes have been successfully saved!');
}

async function iFillInMyProfile(page: Page) {
  await page.getByRole('link', { name: 'Profile Details' }).click();
  await expect(heading(page)).toHaveText('Profile Details');
  await page.getByLabel(/profile picture/i).setInputFiles(PICTURE);
  await expect(page.getByText('Change Image')).toBeVisible();
  await page.getByRole('textbox', { name: /first name/i }).fill('Ben');
  await page.getByRole('textbox', { name: /last name/i }).fill('Wright');
  await page.getByRole('textbox', { name: /email/i }).fill('ben@example.com');
}

const order = (page: Page) =>
  page.locator('.links-page__list').getByRole('combobox', { name: 'Platform' });

test.describe('building my page', () => {
  test('I want to add links and my details, then preview and share them, so that people can find my profiles', async ({
    page,
    context,
    browserName,
  }) => {
    await iCreateAnAccount(page);
    await expect(page.getByText('Let’s get you started')).toBeVisible();

    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iAddALink(page, 'YouTube', 'https://www.youtube.com/@benwright');
    // The desktop mockup shows the draft before it's saved
    await expect(page.getByTestId('phone-mockup')).toContainText('YouTube');
    await iSave(page);

    await iFillInMyProfile(page);
    await expect(page.getByTestId('phone-mockup')).toContainText('Ben Wright');
    await iSave(page);
    // The picture is stored with the profile, so it survives a reload
    await page.reload();
    await expect(page.getByText('Change Image')).toBeVisible();

    await page.getByRole('link', { name: 'Preview' }).click();
    await expect(heading(page)).toHaveText('Ben Wright');
    const avatar = page.locator('.preview__avatar');
    await expect(avatar).toHaveAttribute('src', /^data:image\//);
    // Decoded, not a broken image
    expect(await avatar.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
    await expect(page.getByText('ben@example.com')).toBeVisible();
    const links = page.getByRole('list', { name: 'Links' }).getByRole('link');
    await expect(links).toHaveText([/GitHub/, /YouTube/]);
    await expect(links.first()).toHaveAttribute('href', 'https://github.com/benwright');

    // Each engine names its clipboard permissions differently; Firefox needs none
    const clipboardPermissions = {
      chromium: ['clipboard-read', 'clipboard-write'],
      webkit: ['clipboard-read'],
      firefox: [],
    };
    await context.grantPermissions(clipboardPermissions[browserName]);
    await page.getByRole('button', { name: 'Share Link' }).click();
    await expect(toast(page)).toContainText('copied to your clipboard');
    expect(await page.evaluate(() => navigator.clipboard.readText())).toMatch(/\/preview$/);

    await page.getByRole('link', { name: 'Back to Editor' }).click();
    await expect(heading(page)).toHaveText('Customize your links');
  });

  test('I want my saved page to still be there after a reload, so that I don’t lose my work', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iSave(page);
    // An unsaved change is a draft: a reload drops it
    await iAddALink(page, 'LinkedIn', 'https://www.linkedin.com/in/benwright');
    await page.reload();

    await expect(page.getByRole('listitem', { name: /^Link #\d+$/ })).toHaveCount(1);
    await expect(order(page)).toHaveText(['GitHub']);
  });
});

test.describe('fixing mistakes', () => {
  test('I want to be told which links are empty or wrong, so that I can fix them before saving', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    await iAddALink(page, 'GitHub', '');
    await iAddALink(page, 'YouTube', 'https://github.com/benwright');
    await save(page).click();

    const url = (n: number) => card(page, n).getByRole('textbox', { name: 'Link' });
    await expect(card(page, 1)).toContainText("Can't be empty");
    await expect(card(page, 2)).toContainText('Please check the URL');
    await expect(url(1)).toBeFocused();
    await expect(toast(page)).toBeEmpty();

    await url(1).fill('https://github.com/benwright');
    await url(2).fill('https://www.youtube.com/@benwright');
    await iSave(page);
  });

  test('I want each platform to accept only its own profile URLs, so that no link leads elsewhere', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    // Every platform gets the next platform's real profile URL: all must be refused
    for (const [i, platform] of PLATFORMS.entries()) {
      await iAddALink(page, platform.name, PLATFORMS[(i + 1) % PLATFORMS.length].example);
    }
    await save(page).click();
    const url = (n: number) => card(page, n).getByRole('textbox', { name: 'Link' });
    for (const n of PLATFORMS.keys()) {
      await expect(card(page, n + 1)).toContainText('Please check the URL');
    }
    await expect(url(1)).toBeFocused();

    for (const [i, platform] of PLATFORMS.entries()) await url(i + 1).fill(platform.example);
    await iSave(page);
    await page.getByRole('link', { name: 'Preview' }).click();
    await expect(page.getByRole('list', { name: 'Links' }).getByRole('link')).toHaveText(
      PLATFORMS.map((p) => new RegExp(p.name)),
    );
  });

  test('I want to be told my names are missing, so that my profile isn’t blank', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    await page.getByRole('link', { name: 'Profile Details' }).click();
    await page.getByRole('textbox', { name: /email/i }).fill('ben@');
    await save(page).click();

    await expect(page.getByText("Can't be empty")).toHaveCount(2);
    await expect(page.getByText('Please check again')).toBeVisible();
    await expect(page.getByRole('textbox', { name: /first name/i })).toBeFocused();
  });

  test('I want to change a saved link, so that my page points to the right profile', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iSave(page);

    const combobox = card(page, 1).getByRole('combobox', { name: 'Platform' });
    await combobox.click();
    await page.getByRole('option', { name: 'GitLab', exact: true }).click();
    await card(page, 1).getByRole('textbox', { name: 'Link' }).fill('https://gitlab.com/benwright');
    await iSave(page);
    await page.reload();

    await expect(order(page)).toHaveText(['GitLab']);
    await page.getByRole('link', { name: 'Preview' }).click();
    const links = page.getByRole('list', { name: 'Links' }).getByRole('link');
    await expect(links).toHaveText([/GitLab/]);
    await expect(links.first()).toHaveAttribute('href', 'https://gitlab.com/benwright');
  });

  test('I want to remove a link I added by mistake, so that it isn’t on my page', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iAddALink(page, 'Twitch', 'https://www.twitch.tv/benwright');
    await card(page, 2).getByRole('button', { name: 'Remove link #2' }).click();
    await iSave(page);

    await page.getByRole('link', { name: 'Preview' }).click();
    await expect(page.getByRole('list', { name: 'Links' }).getByRole('link')).toHaveText([
      /GitHub/,
    ]);
  });
});

/** dnd-kit's screen reader announcements; waiting on them paces the key presses. */
const announcement = (page: Page) => page.locator('.links-page__status');

// dnd-kit's KeyboardSensor announces the pick-up, then adds its keydown
// listener in a setTimeout: one macrotask in the page runs after it, so the
// next key can't arrive before the listener does (a person is never that fast)
const keyboardSensorReady = (page: Page) =>
  page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 0)));

test.describe('reordering', () => {
  // The design's desktop size, so all three cards fit without scrolling the list
  test.use({ viewport: { width: 1440, height: 1024 } });

  test.beforeEach(async ({ page }) => {
    await iCreateAnAccount(page);
    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iAddALink(page, 'YouTube', 'https://www.youtube.com/@benwright');
    await iAddALink(page, 'LinkedIn', 'https://www.linkedin.com/in/benwright');
  });

  test('I want to move a link with the keyboard, so that I can reorder without a mouse', async ({
    page,
  }) => {
    await page.getByRole('application', { name: 'Reorder link #1' }).focus();
    await page.keyboard.press('Space');
    await expect(announcement(page)).toHaveText('Picked up GitHub link at position 1 of 3.');
    await keyboardSensorReady(page);
    await page.keyboard.press('ArrowDown');
    await expect(announcement(page)).toHaveText('GitHub link moved to position 2 of 3.');
    await page.keyboard.press('ArrowDown');
    await expect(announcement(page)).toHaveText('GitHub link moved to position 3 of 3.');
    await page.keyboard.press('Space');
    await expect(announcement(page)).toHaveText('GitHub link dropped at position 3 of 3.');

    await expect(order(page)).toHaveText(['YouTube', 'LinkedIn', 'GitHub']);
    await expect(page.getByRole('application', { name: 'Reorder link #3' })).toBeFocused();
    await iSave(page);
    await page.reload();
    await expect(order(page)).toHaveText(['YouTube', 'LinkedIn', 'GitHub']);
  });

  test('I want to move a link with a click, so that I can reorder without dragging', async ({
    page,
  }) => {
    // WCAG 2.5.7: a single-pointer way to do what the drag does, visible
    // without keyboard focus first
    const down = page.getByRole('button', { name: 'Move link #1 down' });
    const box = await down.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(24);
    expect(box?.height).toBeGreaterThanOrEqual(24);
    await down.click();
    await page.getByRole('button', { name: 'Move link #2 down' }).click();

    await expect(order(page)).toHaveText(['YouTube', 'LinkedIn', 'GitHub']);
  });

  test('I want to drag a link to the top, so that my main profile comes first', async ({
    page,
  }) => {
    const handle = await page.getByRole('application', { name: 'Reorder link #3' }).boundingBox();
    const target = await page.getByRole('application', { name: 'Reorder link #1' }).boundingBox();
    if (!handle || !target) throw new Error('handles not laid out');
    await page.mouse.move(handle.x + 12, handle.y + 12);
    await page.mouse.down();
    await page.mouse.move(handle.x + 12, handle.y - 20, { steps: 5 });
    await page.mouse.move(target.x + 12, target.y - 10, { steps: 15 });
    // Drop only once dnd-kit has registered the move (a fast release can beat it)
    await expect(announcement(page)).toHaveText('LinkedIn link moved to position 1 of 3.');
    await page.mouse.up();

    await expect(order(page)).toHaveText(['LinkedIn', 'GitHub', 'YouTube']);
  });
});

test.describe('accounts', () => {
  test('I want my pages kept apart from another account’s, so that we don’t see each other’s links', async ({
    page,
  }) => {
    await iCreateAnAccount(page, 'ben@example.com');
    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iSave(page);
    await page.getByRole('button', { name: 'Log out' }).click();
    await expect(heading(page)).toHaveText('Login');

    await iCreateAnAccount(page, 'ann@example.com');
    await expect(page.getByText('Let’s get you started')).toBeVisible();
    await page.getByRole('button', { name: 'Log out' }).click();

    await page.getByLabel('Email address').fill('ben@example.com');
    await page.getByLabel('Password').fill('wrong-password');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByText('Please check again')).toBeVisible();
    await page.getByLabel('Password').fill(PASSWORD);
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(order(page)).toHaveText(['GitHub']);
  });

  test('I want the editor closed to visitors who aren’t logged in, so that only I can change my page', async ({
    page,
  }) => {
    for (const path of ['/', '/profile', '/preview']) {
      await page.goto(path);
      await expect(heading(page)).toHaveText('Login');
    }
  });
});

test.describe('on a phone', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('I want to edit and preview on a small screen, so that I can update my page anywhere', async ({
    page,
  }) => {
    await iCreateAnAccount(page);
    await expect(page.getByTestId('phone-mockup')).toBeHidden();
    await iAddALink(page, 'GitHub', 'https://github.com/benwright');
    await iSave(page);
    await iFillInMyProfile(page);
    await iSave(page);

    await page.getByRole('link', { name: 'Preview' }).click();
    await expect(heading(page)).toHaveText('Ben Wright');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(375);
  });
});
