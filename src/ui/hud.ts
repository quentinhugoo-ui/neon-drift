import type { GameState } from '../game/state';

const BEST_KEY = 'neon-drift-best';

export class Hud {
  private readonly score = document.getElementById('score')!;
  private readonly best = document.getElementById('best')!;
  private readonly overlay = document.getElementById('overlay')!;
  private readonly message = document.getElementById('message')!;
  private bestScore = Number(localStorage.getItem(BEST_KEY) ?? 0);
  private lastPhase: GameState['phase'] | null = null;

  update(state: GameState): void {
    this.score.textContent = String(state.score);
    this.best.textContent = this.bestScore > 0 ? `Record : ${this.bestScore}` : '';
    if (state.phase === this.lastPhase) return;
    this.lastPhase = state.phase;
    this.overlay.classList.toggle('hidden', state.phase === 'playing');
    if (state.phase === 'over') {
      const record = state.score > this.bestScore;
      if (record) {
        this.bestScore = state.score;
        localStorage.setItem(BEST_KEY, String(state.score));
      }
      this.message.textContent = record
        ? `Nouveau record : ${state.score} points !`
        : `Tu as fait ${state.score} points. Espace pour rejouer.`;
    }
  }
}
