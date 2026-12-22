export type GameState = 'MENU' | 'PLAYING' | 'PAUSED' | 'GAME_OVER';
export const PALETTE = { bgDeep: 0x100a1d, panel: 0x1e1436, accent: 0x8b5cf6, accentLight: 0xddd6fe, danger: 0xef4444, textPrimary: '#f8fafc', textSecondary: '#cbd5e1', textMuted: '#94a3b8', accentCss: '#8b5cf6' } as const;
export const GAME_CONSTANTS = { GAME_ID: 'GAME-018', TITLE: 'MERGE BACK', STORAGE_KEY: 'merge_back_v1', FONT_FAMILY: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif", MONO_FAMILY: "'SF Mono', 'Fira Code', Consolas, monospace" } as const;
export const SCENES = { BOOT: 'BootScene', PRELOAD: 'PreloadScene', MENU: 'MenuScene', GAME: 'GameScene', PAUSE: 'PauseScene', GAME_OVER: 'GameOverScene' } as const;
