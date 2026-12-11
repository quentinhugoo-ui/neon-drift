import { createKeyboard } from './game/input';
import { GameScene } from './game/scene';
import { createState, start, step } from './game/state';
import { Hud } from './ui/hud';

let state = createState();
const input = createKeyboard(() => {
  if (state.phase !== 'playing') state = start();
});
const scene = new GameScene();
const hud = new Hud();
document.body.prepend(scene.renderer.domElement);

let last = performance.now();
function frame(now: number) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  state = step(state, input, dt);
  scene.render(state, now / 1000);
  hud.update(state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
