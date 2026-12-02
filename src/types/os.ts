export type AppId = 'projects' | 'about' | 'skills' | 'contact' | 'meadow';

export interface MeadowSettings {
  windStrength: number; // default 1.0 (0.0 to 2.2)
  flowerGlow: number; // default 1.0 (0.5 to 1.6)
  cloudSpeed: number; // default 1.0 (0.0 to 2.5)
  timeOfDay: 'bliss' | 'golden'; // default 'bliss'
  motionPaused: boolean; // default false (respects prefers-reduced-motion)
}

export type SoundEffect =
  | 'biosBeep'
  | 'biosTick'
  | 'bootChime'
  | 'iconClick'
  | 'loaderTick'
  | 'windowOpen'
  | 'windowClose'
  | 'windowMinimize'
  | 'tabSwitch'
  | 'success';

export interface SoundController {
  muted: boolean;
  setMuted: (muted: boolean) => void;
  play: (effect: SoundEffect) => void;
  startAmbientWind: () => void;
  updateWindIntensity: (gustLevel: number, mouseSpeed: number) => void;
  stopAmbientWind: () => void;
}
