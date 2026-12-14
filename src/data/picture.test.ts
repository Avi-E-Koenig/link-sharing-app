import { IMAGE_FORMAT, IMAGE_TOO_BIG } from '../domain/validation.ts';
import { readPicture } from './picture.ts';

/** jsdom can't decode images: a stand-in that "loads" with a given size. */
function fakeImage(width: number, height: number, fail = false) {
  vi.stubGlobal(
    'Image',
    class {
      naturalWidth = width;
      naturalHeight = height;
      onload: (() => void) | null = null;
      onerror: (() => void) | null = null;
      set src(_: string) {
        queueMicrotask(() => (fail ? this.onerror?.() : this.onload?.()));
      }
    },
  );
}

const file = (type: string) => new File(['x'], `me.${type.split('/')[1]}`, { type });

beforeEach(() => {
  // jsdom has no canvas: readPicture then keeps the original file
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
  URL.createObjectURL = vi.fn(() => 'blob:me');
  URL.revokeObjectURL = vi.fn();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('accepts a PNG or JPG up to 1024×1024 as a data URL', async () => {
  fakeImage(1024, 800);
  const result = await readPicture(file('image/png'));
  expect(result).toEqual({ ok: true, dataUrl: expect.stringMatching(/^data:image\/png;base64,/) });

  fakeImage(300, 300);
  expect(await readPicture(file('image/jpeg'))).toMatchObject({ ok: true });
});

it('refuses other formats before loading them', async () => {
  fakeImage(100, 100);
  expect(await readPicture(file('image/gif'))).toEqual({ ok: false, error: IMAGE_FORMAT });
  expect(URL.createObjectURL).not.toHaveBeenCalled();
});

it('refuses an image over 1024px on either side', async () => {
  fakeImage(1025, 200);
  expect(await readPicture(file('image/png'))).toEqual({ ok: false, error: IMAGE_TOO_BIG });
  fakeImage(200, 1025);
  expect(await readPicture(file('image/png'))).toEqual({ ok: false, error: IMAGE_TOO_BIG });
});

it('refuses a file that is not really an image', async () => {
  fakeImage(0, 0, true);
  expect(await readPicture(file('image/png'))).toEqual({ ok: false, error: IMAGE_FORMAT });
});

it('frees the temporary object URL', async () => {
  fakeImage(100, 100);
  await readPicture(file('image/png'));
  expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:me');
});
