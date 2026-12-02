import React, { useEffect, useRef } from 'react';
import type { AppId } from '../../types/os';
import { APP_CATALOG, APP_ORDER, AppPixelIcon } from './icons';

interface StartMenuProps {
  isOpen: boolean;
  startButtonRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onLaunchApp: (appId: AppId) => void;
  onToggleZenMode: () => void;
  onRebootBios: () => void;
}

export const StartMenu: React.FC<StartMenuProps> = ({
  isOpen,
  startButtonRef,
  onClose,
  onLaunchApp,
  onToggleZenMode,
  onRebootBios,
}) => {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      if (
        menuRef.current?.contains(target) ||
        startButtonRef.current?.contains(target)
      ) {
        return;
      }
      onClose();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        startButtonRef.current?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, startButtonRef]);

  if (!isOpen) return null;

  return (
    <div
      ref={menuRef}
      role="menu"
      aria-label="Menú Inicio"
      className="win-panel win-startmenu win-startmenu-enter"
    >
      <div className="win-startmenu-banner" aria-hidden="true">
        <span className="win-startmenu-banner-text">OtnielOS 98</span>
      </div>

      <div className="win-startmenu-items">
        {APP_ORDER.map((appId) => {
          const app = APP_CATALOG[appId];
          return (
            <button
              key={appId}
              type="button"
              role="menuitem"
              className="win-startmenu-item"
              onClick={() => {
                onClose();
                onLaunchApp(appId);
              }}
            >
              <AppPixelIcon appId={appId} size={18} />
              <span>{app.title}</span>
            </button>
          );
        })}

        <div className="win-startmenu-sep" role="separator" />

        <button
          type="button"
          role="menuitem"
          className="win-startmenu-item"
          onClick={() => {
            onClose();
            onToggleZenMode();
          }}
        >
          <span aria-hidden="true" className="w-[18px] text-center font-bold">
            ✿
          </span>
          <span>Modo Zen (Ver Pradera)</span>
        </button>

        <button
          type="button"
          role="menuitem"
          className="win-startmenu-item"
          onClick={() => {
            onClose();
            onRebootBios();
          }}
        >
          <span aria-hidden="true" className="w-[18px] text-center font-bold">
            ↻
          </span>
          <span>Reiniciar BIOS</span>
        </button>
      </div>
    </div>
  );
};
