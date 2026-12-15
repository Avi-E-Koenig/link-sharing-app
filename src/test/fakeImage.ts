/**
 * jsdom can't decode images: swaps in an Image that "loads" with the given
 * size, or fails to load. Undo with vi.unstubAllGlobals().
 */
export function fakeImage(width: number, height: number, fail = false) {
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
