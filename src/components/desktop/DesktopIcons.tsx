import React, { useState } from 'react';
import type { AppId } from '../../types/os';
import { APP_CATALOG, APP_ORDER, AppPixelIcon } from './icons';

interface DesktopIconsProps {
  onLaunchApp: (appId: AppId) => void;
}

export const DesktopIcons: React.FC<DesktopIconsProps> = ({ onLaunchApp }) => {
  const [selectedId, setSelectedId] = useState<AppId | null>(null);

  return (
    <nav
      className="win-desktop-icons"
      aria-label="Accesos directos del escritorio"
    >
      {APP_ORDER.map((appId) => {
        const app = APP_CATALOG[appId];
        const isSelected = selectedId === appId;

        return (
          <button
            key={appId}
            type="button"
            className={`win-desktop-icon w-28${isSelected ? ' win-desktop-icon-selected' : ''}`}
            onClick={() => {
              setSelectedId(appId);
              onLaunchApp(appId);
            }}
            onFocus={() => setSelectedId(appId)}
            aria-label={`Abrir ${app.title}`}
          >
            <AppPixelIcon appId={appId} size={32} />
            <span className="win-desktop-icon-label whitespace-nowrap">{app.title}</span>
          </button>
        );
      })}
    </nav>
  );
};
