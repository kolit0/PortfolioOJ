import React from 'react';
import { Cloud, Eye, Flower2, Pause, Play, RotateCcw, Sun, Sunrise, Volume2, VolumeX, Wind } from 'lucide-react';
import { MeadowSettings, SoundController } from '../../types/os';
import {
  WIN98_RAISED,
  WIN98_SUNKEN,
  Win98Button,
  Win98GroupBox
} from './retroPrimitives';

export interface MeadowConfigAppProps {
  settings: MeadowSettings;
  onUpdateSettings: (patch: Partial<MeadowSettings>) => void;
  onActivateZen?: () => void;
  sound?: SoundController;
}

const DEFAULT_MEADOW_SETTINGS: MeadowSettings = {
  windStrength: 1.0,
  flowerGlow: 1.0,
  cloudSpeed: 1.0,
  timeOfDay: 'bliss',
  motionPaused: false
};

export const MeadowConfigApp: React.FC<MeadowConfigAppProps> = ({
  settings,
  onUpdateSettings,
  onActivateZen,
  sound
}) => {
  const isMuted = sound?.muted ?? false;

  const handleToggleTime = (timeOfDay: MeadowSettings['timeOfDay']) => {
    sound?.play('tabSwitch');
    onUpdateSettings({ timeOfDay });
  };

  const handleReset = () => {
    sound?.play('iconClick');
    onUpdateSettings(DEFAULT_MEADOW_SETTINGS);
  };

  return (
    <div className="flex flex-col h-full bg-[#c0c0c0] text-[#111] p-2.5 overflow-y-auto select-none gap-2.5">
      {/* Top Preview Banner (Win98 Display Properties style) */}
      <div className={`${WIN98_RAISED} p-2 flex items-center justify-between gap-3`}>
        <div className="flex items-center gap-2.5">
          <div
            className={`${WIN98_SUNKEN} w-14 h-10 shrink-0 flex items-center justify-center`}
            style={{
              background:
                settings.timeOfDay === 'bliss'
                  ? 'linear-gradient(180deg, #38bdf8 0%, #93c5fd 58%, #4ade80 58%, #16a34a 100%)'
                  : 'linear-gradient(180deg, #fb923c 0%, #fde047 58%, #65a30d 58%, #15803d 100%)'
            }}
          >
            {settings.timeOfDay === 'bliss' ? (
              <Sun className="w-4 h-4 text-[#fef08a] drop-shadow" />
            ) : (
              <Sunrise className="w-4 h-4 text-[#fff7ed] drop-shadow" />
            )}
          </div>
          <div>
            <div className="text-[12px] font-bold text-[#000080]">
              Propiedades de Pantalla y Clima 3D
            </div>
            <div className="text-[10.5px] text-[#333]">
              Pradera WebGL en tiempo real · 52,000 flores instanciadas
            </div>
          </div>
        </div>

        <Win98Button
          onClick={handleReset}
          className="flex items-center gap-1 shrink-0"
          title="Restaurar valores por defecto"
        >
          <RotateCcw className="w-3 h-3" />
          <span className="hidden sm:inline">Restaurar</span>
        </Win98Button>
      </div>

      {/* Preset Toggle: Windows Bliss vs Hora Dorada */}
      <Win98GroupBox title="Atmósfera e Iluminación">
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleToggleTime('bliss')}
            className={`p-2 flex items-center justify-center gap-2 text-[11px] font-bold cursor-pointer ${
              settings.timeOfDay === 'bliss'
                ? 'bg-[#000080] text-white border-2 border-t-[#404040] border-l-[#404040] border-r-white border-b-white'
                : `${WIN98_RAISED} text-[#111]`
            }`}
          >
            <Sun className="w-4 h-4 text-[#facc15]" />
            <span>Windows Bliss</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleTime('golden')}
            className={`p-2 flex items-center justify-center gap-2 text-[11px] font-bold cursor-pointer ${
              settings.timeOfDay === 'golden'
                ? 'bg-[#000080] text-white border-2 border-t-[#404040] border-l-[#404040] border-r-white border-b-white'
                : `${WIN98_RAISED} text-[#111]`
            }`}
          >
            <Sunrise className="w-4 h-4 text-[#fb923c]" />
            <span>Hora Dorada</span>
          </button>
        </div>
      </Win98GroupBox>

      {/* Real-time Sliders */}
      <Win98GroupBox title="Parámetros Climáticos y Shader">
        <div className="space-y-3 text-[11px]">
          {/* Wind Strength */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="meadow-wind" className="flex items-center gap-1.5 font-bold">
                <Wind className="w-3.5 h-3.5 text-[#008080]" />
                <span>Fuerza del Viento</span>
              </label>
              <span className="font-mono bg-[#dfdfdf] border border-[#808080] px-1.5 py-0.5 text-[10px]">
                {settings.windStrength.toFixed(2)}x
              </span>
            </div>
            <input
              id="meadow-wind"
              type="range"
              min={0}
              max={2.2}
              step={0.05}
              value={settings.windStrength}
              onChange={(e) => onUpdateSettings({ windStrength: parseFloat(e.target.value) })}
              className="w-full accent-[#000080] cursor-pointer"
            />
          </div>

          {/* Flower Glow */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="meadow-glow" className="flex items-center gap-1.5 font-bold">
                <Flower2 className="w-3.5 h-3.5 text-[#db2777]" />
                <span>Brillo de Flores (52,000)</span>
              </label>
              <span className="font-mono bg-[#dfdfdf] border border-[#808080] px-1.5 py-0.5 text-[10px]">
                {settings.flowerGlow.toFixed(2)}x
              </span>
            </div>
            <input
              id="meadow-glow"
              type="range"
              min={0.5}
              max={1.6}
              step={0.05}
              value={settings.flowerGlow}
              onChange={(e) => onUpdateSettings({ flowerGlow: parseFloat(e.target.value) })}
              className="w-full accent-[#000080] cursor-pointer"
            />
          </div>

          {/* Cloud Speed */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor="meadow-clouds" className="flex items-center gap-1.5 font-bold">
                <Cloud className="w-3.5 h-3.5 text-[#0284c7]" />
                <span>Velocidad de Nubes</span>
              </label>
              <span className="font-mono bg-[#dfdfdf] border border-[#808080] px-1.5 py-0.5 text-[10px]">
                {settings.cloudSpeed.toFixed(2)}x
              </span>
            </div>
            <input
              id="meadow-clouds"
              type="range"
              min={0}
              max={2.5}
              step={0.05}
              value={settings.cloudSpeed}
              onChange={(e) => onUpdateSettings({ cloudSpeed: parseFloat(e.target.value) })}
              className="w-full accent-[#000080] cursor-pointer"
            />
          </div>
        </div>
      </Win98GroupBox>

      {/* Motion, Audio & Zen Mode */}
      <Win98GroupBox title="Control de Sistema y Modo Zen">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-2.5">
          <Win98Button
            active={settings.motionPaused}
            onClick={() => {
              sound?.play('iconClick');
              onUpdateSettings({ motionPaused: !settings.motionPaused });
            }}
            className="flex items-center justify-center gap-1.5 py-1.5"
          >
            {settings.motionPaused ? (
              <>
                <Play className="w-3.5 h-3.5 text-[#15803d]" />
                <span>Reanudar Animación</span>
              </>
            ) : (
              <>
                <Pause className="w-3.5 h-3.5 text-[#b45309]" />
                <span>Pausar Animación</span>
              </>
            )}
          </Win98Button>

          <Win98Button
            active={isMuted}
            onClick={() => {
              const nextMuted = !isMuted;
              sound?.setMuted(nextMuted);
              if (!nextMuted) {
                sound?.play('iconClick');
              }
            }}
            className="flex items-center justify-center gap-1.5 py-1.5"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-3.5 h-3.5 text-[#dc2626]" />
                <span>Audio Silenciado</span>
              </>
            ) : (
              <>
                <Volume2 className="w-3.5 h-3.5 text-[#000080]" />
                <span>Silenciar Audio</span>
              </>
            )}
          </Win98Button>
        </div>

        <Win98Button
          onClick={() => {
            sound?.play('windowMinimize');
            onActivateZen?.();
          }}
          className="w-full py-2 flex items-center justify-center gap-2 text-[#000080]"
        >
          <Eye className="w-4 h-4" />
          <span>Activar Modo Zen (Ocultar Ventanas y Contemplar Pradera)</span>
        </Win98Button>
      </Win98GroupBox>
    </div>
  );
};
