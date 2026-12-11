import type { Input } from './state';

export function createKeyboard(onStart: () => void): Input {
  const input: Input = { left: false, right: false };
  const set = (code: string, down: boolean) => {
    if (code === 'ArrowLeft' || code === 'KeyA') input.left = down;
    if (code === 'ArrowRight' || code === 'KeyD') input.right = down;
  };
  addEventListener('keydown', (e) => {
    if (e.code === 'Space') onStart();
    set(e.code, true);
  });
  addEventListener('keyup', (e) => set(e.code, false));
  return input;
}
