import React, { useEffect, useState } from 'react';
import type { AppId, MeadowSettings, SoundController } from '../../types/os';
import type { WindowState } from './WindowFrame';
import {
  AppPixelIcon,
  MotionControlIcon,
  SpeakerIcon,
  WindowsFlagIcon,
} from './icons';

interface TaskbarProps {
  windows: WindowState[];
  activeWindowId: AppId | null;
  startMenuOpen: boolean;
  startButtonRef: React.RefObject<HTMLButtonElement | null>;
  sound: SoundController;
  meadowSettings: MeadowSettings;
  onToggleStartMenu: () => void;
  onSelectWindowTab: (id: AppId) => void;
  onToggleMotionPaused: () => void;
}

function formatClock(date: Date): { time: string; dateStr: string } {
  const hours24 = date.getHours();
  const period = hours24 >= 12 ? 'PM' : 'AM';
  const hours12 = hours24 % 12 || 12;
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const hh = String(hours12).padStart(2, '0');

  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();

  return {
    time: `${hh}:${minutes} ${period}`,
    dateStr: `${day}/${month}/${year}`,
  };
}

export const Taskbar: React.FC<TaskbarProps> = ({
  windows,
  activeWindowId,
  startMenuOpen,
  startButtonRef,
  sound,
  meadowSettings,
  onToggleStartMenu,
  onSelectWindowTab,
  onToggleMotionPaused,
}) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 10000);
    return () => window.clearInterval(timer);
  }, []);

  const openWindows = windows.filter((w) => w.isOpen);
  const { time, dateStr } = formatClock(now);

  return (
    <footer className="win-taskbar" aria-label="Barra de tareas">
      <button
        ref={startButtonRef}
        type="button"
        className={`win-btn font-bold px-2.5 h-[24px] shrink-0${
          startMenuOpen ? ' win-btn-pressed' : ''
        }`}
        onClick={onToggleStartMenu}
        aria-expanded={startMenuOpen}
        aria-haspopup="menu"
      >
        <WindowsFlagIcon size={15} />
        <span>Start</span>
      </button>

      <div className="win-taskbar-divider" aria-hidden="true" />

      <div className="win-taskbar-tabs" role="list" aria-label="Ventanas abiertas">
        {openWindows.map((win) => {
          const isCurrent = !win.isMinimized && activeWindowId === win.id;
          return (
            <button
              key={win.id}
              type="button"
              role="listitem"
              className={`win-tab win-taskbar-tab${
                isCurrent ? ' win-tab-active' : ''
              }`}
              onClick={() => onSelectWindowTab(win.id)}
              title={win.title}
              aria-label={
                win.isMinimized
                  ? `Restaurar ${win.title}`
                  : isCurrent
                    ? `Minimizar ${win.title}`
                    : `Enfocar ${win.title}`
              }
            >
              <AppPixelIcon appId={win.id} size={14} />
              <span className="win-taskbar-tab-label">{win.title}</span>
            </button>
          );
        })}
      </div>

      {/* Classic System Tray */}
      <div className="win-inset win-tray" aria-label="Bandeja del sistema">
        <button
          type="button"
          className="win-tray-btn"
          onClick={() => sound.setMuted(!sound.muted)}
          aria-label={sound.muted ? 'Activar audio' : 'Silenciar audio'}
          title={sound.muted ? 'Activar audio' : 'Silenciar audio'}
        >
          <SpeakerIcon muted={sound.muted} size={14} />
        </button>

        <button
          type="button"
          className="win-tray-btn"
          onClick={onToggleMotionPaused}
          aria-label={
            meadowSettings.motionPaused
              ? 'Reanudar viento y movimiento'
              : 'Pausar viento y movimiento'
          }
          title={
            meadowSettings.motionPaused
              ? 'Reanudar viento y movimiento (WCAG 2.2.2)'
              : 'Pausar viento y movimiento (WCAG 2.2.2)'
          }
        >
          <MotionControlIcon paused={meadowSettings.motionPaused} size={14} />
        </button>

        <div className="win-tray-clock" aria-label={`Hora actual ${time}, ${dateStr}`}>
          <span>{time}</span>
          <span>{dateStr}</span>
        </div>
      </div>
    </footer>
  );
};
