import { addAmbientBackdrop, burstFX, floatPopup } from '../ui/GameFX';
import Phaser from 'phaser';
import { audioManager } from '../audio/AudioManager';
import { GAME_CONSTANTS, GameState, PALETTE, SCENES } from '../config/constants';
import { platformAdapter } from '../platform';
import { saveManager } from '../storage/SaveManager';
import { formatScore, getTextResolution } from '../utils/helpers';

export class GameScene extends Phaser.Scene {
  private state: GameState = 'PLAYING';
  private gfx!: Phaser.GameObjects.Graphics;
  private hudText!: Phaser.GameObjects.Text;
  private texts: Phaser.GameObjects.Text[] = [];
  private tiles: number[] = [16];
  private targetCount = 4; private moves = 0; private maxMoves = 5; private score = 0; private level = 1;
  constructor() { super(SCENES.GAME); }
  public create(): void {
    this.cameras.main.setBackgroundColor(PALETTE.bgDeep);
    addAmbientBackdrop(this, PALETTE.accent, 14);
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => { if (this.state === 'PLAYING') burstFX(this, p.x, p.y, PALETTE.accent, 12); });
    this.state = 'PLAYING'; this.level = 1; this.score = 0;
    this.gfx = this.add.graphics();
    this.hudText = this.add.text(20, 18, '', { fontFamily: GAME_CONSTANTS.MONO_FAMILY, fontSize: '14px', fontStyle: 'bold', color: PALETTE.accentCss }).setResolution(getTextResolution()).setDepth(5);
    const pBtn = this.add.text(this.scale.width - 22, 22, '⏸', { fontSize: '22px', color: '#f8fafc' }).setOrigin(1, 0).setInteractive({ useHandCursor: true }).setDepth(5);
    pBtn.on('pointerdown', (_p: Phaser.Input.Pointer, _x: number, _y: number, e: Phaser.Types.Input.EventData) => { e.stopPropagation(); this.pauseGame(); });
    this.loadLevel();
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.state !== 'PLAYING' || (p.x > this.scale.width - 70 && p.y < 70)) return;
      const bw = Math.min(360, this.scale.width - 40);
      const startX = (this.scale.width - bw) / 2;
      const tw = bw / this.tiles.length;
      const idx = Math.floor((p.x - startX) / tw);
      if (idx >= 0 && idx < this.tiles.length) this.splitTile(idx);
    });
    const onKey = (e: KeyboardEvent) => { if (e.code === 'Escape' || e.code === 'KeyP') this.pauseGame(); };
    window.addEventListener('keydown', onKey); this.events.once('shutdown', () => window.removeEventListener('keydown', onKey));
    platformAdapter.reportGameStart(); this.expose();
  }
  private loadLevel(): void {
    const startVal = [16, 32, 32, 64][(this.level - 1) % 4];
    this.targetCount = [4, 5, 6, 8][(this.level - 1) % 4];
    this.tiles = [startVal]; this.moves = 0; this.maxMoves = this.targetCount + 2;
    this.render();
  }
  private splitTile(idx: number): void {
    if (this.tiles[idx] <= 2) return;
    audioManager.unlock(); audioManager.playClick();
    const half = this.tiles[idx] / 2;
    this.tiles.splice(idx, 1, half, half);
    this.moves += 1;
    if (this.tiles.length === this.targetCount) {
      this.score += Math.max(50, 200 - this.moves * 15); this.level += 1;
      if (this.level > 4) {
        this.state = 'GAME_OVER';
        const isNewBest = saveManager.recordRun(this.score, this.score, 0);
        platformAdapter.reportScore(this.score);
        this.scene.launch(SCENES.GAME_OVER, { score: this.score, bestScore: saveManager.getBestScore(), isNewBest, label: 'ALL SPLIT!' });
      } else this.time.delayedCall(250, () => this.loadLevel());
    } else if (this.moves >= this.maxMoves) {
      floatPopup(this, this.scale.width / 2, this.scale.height * 0.34, 'OUT OF MOVES — RESET', '#f87171');
      this.loadLevel();
    }
    this.render(); this.expose();
  }
  public pauseGame(): void { if (this.state !== 'PLAYING') return; this.state = 'PAUSED'; this.scene.pause(); this.scene.launch(SCENES.PAUSE); this.expose(); }
  public resumeFromPause(): void { if (this.state !== 'PAUSED') return; this.state = 'PLAYING'; this.scene.resume(); this.expose(); }
  private render(): void {
    const { width, height } = this.scale;
    const g = this.gfx; g.clear(); 
    this.texts.forEach((t) => t.destroy()); this.texts = [];
    const bw = Math.min(360, width - 40); const startX = (width - bw) / 2; const tw = bw / this.tiles.length;
    this.tiles.forEach((v, i) => {
      g.fillStyle(PALETTE.panel, 1).fillRoundedRect(startX + i * tw + 4, height / 2 - 42, tw - 8, 84, 12);
      g.lineStyle(2, PALETTE.accent, 0.9).strokeRoundedRect(startX + i * tw + 4, height / 2 - 42, tw - 8, 84, 12);
      this.texts.push(this.add.text(startX + i * tw + tw / 2, height / 2, `${v}`, { fontFamily: GAME_CONSTANTS.FONT_FAMILY, fontSize: `${tw < 54 ? 18 : 26}px`, fontStyle: 'bold', color: '#f8fafc' }).setOrigin(0.5).setResolution(getTextResolution()));
    });
    this.hudText.setText(`LVL ${this.level}/4 · SPLIT TO ${this.targetCount} TILES · MOVES ${this.moves}/${this.maxMoves} · ${formatScore(this.score)}`);
  }
  private expose(): void { (window as unknown as Record<string, unknown>).__MERGE_BACK__ = { state: this.state, score: this.score, level: this.level }; }
}

