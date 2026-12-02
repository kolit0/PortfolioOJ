import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { AppId, MeadowSettings, SoundController } from '../../types/os';
import { APP_CATALOG, APP_ORDER } from './icons';
import { DesktopIcons } from './DesktopIcons';
import { MinimalLoaderDialog } from './MinimalLoaderDialog';
import { StartMenu } from './StartMenu';
import { Taskbar } from './Taskbar';
import { WindowFrame, type WindowState } from './WindowFrame';

export interface DesktopWorkspaceProps {
  renderApp: (
    appId: AppId,
    actions: { openApp: (id: AppId) => void; toggleZenMode: () => void }
  ) => React.ReactNode;
  sound: SoundController;
  meadowSettings: MeadowSettings;
  onUpdateMeadowSettings: (patch: Partial<MeadowSettings>) => void;
  onRebootBios: () => void;
}

function createInitialWindows(): Record<AppId, WindowState> {
  const result = {} as Record<AppId, WindowState>;
  const vw = typeof window !== 'undefined' ? window.innerWidth : 1280;
  const vh = typeof window !== 'undefined' ? window.innerHeight : 800;

  APP_ORDER.forEach((id, idx) => {
    const meta = APP_CATALOG[id];
    const clampedWidth = Math.min(meta.defaultSize.width, Math.max(280, vw - 16));
    const clampedHeight = Math.min(meta.defaultSize.height, Math.max(200, vh - 50));
    const clampedX = Math.max(8, Math.min(meta.defaultPosition.x, vw - clampedWidth - 8));
    const clampedY = Math.max(8, Math.min(meta.defaultPosition.y, vh - clampedHeight - 42));

    result[id] = {
      id,
      title: meta.title,
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
      zIndex: 10 + idx,
      position: { x: clampedX, y: clampedY },
      size: { width: clampedWidth, height: clampedHeight },
    };
  });
  return result;
}

export const DesktopWorkspace: React.FC<DesktopWorkspaceProps> = ({
  renderApp,
  sound,
  meadowSettings,
  onUpdateMeadowSettings,
  onRebootBios,
}) => {
  const [windows, setWindows] = useState<Record<AppId, WindowState>>(
    createInitialWindows
  );
  const [activeWindowId, setActiveWindowId] = useState<AppId | null>(null);
  const [loadingAppId, setLoadingAppId] = useState<AppId | null>(null);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const [zenMode, setZenMode] = useState(false);

  const zCounterRef = useRef(20);
  const startButtonRef = useRef<HTMLButtonElement | null>(null);
  const soundRef = useRef(sound);
  soundRef.current = sound;

  const focusWindow = useCallback((id: AppId) => {
    zCounterRef.current += 1;
    const nextZ = zCounterRef.current;
    setWindows((prev) => ({
      ...prev,
      [id]: {
        ...prev[id],
        isOpen: true,
        isMinimized: false,
        zIndex: nextZ,
      },
    }));
    setActiveWindowId(id);
  }, []);

  // Open Proyectos.exe automatically after 650ms on first boot
  useEffect(() => {
    const timer = window.setTimeout(() => {
      focusWindow('projects');
      soundRef.current.play('windowOpen');
    }, 650);
    return () => window.clearTimeout(timer);
  }, [focusWindow]);

  const launchApp = useCallback(
    (id: AppId) => {
      setStartMenuOpen(false);
      setZenMode(false);
      soundRef.current.play('iconClick');

      const existing = windows[id];
      if (existing.isOpen) {
        focusWindow(id);
        return;
      }

      setLoadingAppId(id);
    },
    [focusWindow, windows]
  );

  const handleLoaderComplete = useCallback(
    (id: AppId) => {
      setLoadingAppId(null);
      focusWindow(id);
      soundRef.current.play('windowOpen');
    },
    [focusWindow]
  );

  const closeWindow = useCallback((id: AppId) => {
    soundRef.current.play('windowClose');
    setWindows((prev) => {
      const updated = {
        ...prev,
        [id]: { ...prev[id], isOpen: false, isMinimized: false },
      };
      const remaining = APP_ORDER.map((appId) => updated[appId])
        .filter((w) => w.isOpen && !w.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex);
      setActiveWindowId(remaining[0]?.id ?? null);
      return updated;
    });
  }, []);

  const minimizeWindow = useCallback((id: AppId) => {
    soundRef.current.play('windowMinimize');
    setWindows((prev) => {
      const updated = {
        ...prev,
        [id]: { ...prev[id], isMinimized: true },
      };
      const remaining = APP_ORDER.map((appId) => updated[appId])
        .filter((w) => w.isOpen && !w.isMinimized)
        .sort((a, b) => b.zIndex - a.zIndex);
      setActiveWindowId(remaining[0]?.id ?? null);
      return updated;
    });
  }, []);

  const toggleMaximizeWindow = useCallback((id: AppId) => {
    setWindows((prev) => ({
      ...prev,
      [id]: { ...prev[id], isMaximized: !prev[id].isMaximized },
    }));
  }, []);

  const moveWindow = useCallback(
    (id: AppId, position: { x: number; y: number }) => {
      setWindows((prev) => ({
        ...prev,
        [id]: { ...prev[id], position },
      }));
    },
    []
  );

  const handleSelectTaskbarTab = useCallback(
    (id: AppId) => {
      const target = windows[id];
      if (!target.isOpen) return;

      if (!target.isMinimized && activeWindowId === id) {
        minimizeWindow(id);
      } else {
        soundRef.current.play('tabSwitch');
        focusWindow(id);
      }
    },
    [activeWindowId, focusWindow, minimizeWindow, windows]
  );

  const toggleZenMode = useCallback(() => {
    setStartMenuOpen(false);
    setZenMode((prev) => !prev);
  }, []);

  // Escape in Zen Mode restores desktop
  useEffect(() => {
    if (!zenMode) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setZenMode(false);
      }
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [zenMode]);

  const windowList = useMemo(
    () => APP_ORDER.map((id) => windows[id]),
    [windows]
  );

  const appActions = useMemo(
    () => ({
      openApp: launchApp,
      toggleZenMode,
    }),
    [launchApp, toggleZenMode]
  );

  if (zenMode) {
    return (
      <div className="win-desktop-root">
        <button
          type="button"
          className="win-btn win-zen-pill"
          onClick={() => setZenMode(false)}
          aria-label="Restaurar escritorio (Escape)"
        >
          [ Restaurar Escritorio (ESC) ]
        </button>
      </div>
    );
  }

  return (
    <div className="win-desktop-root">
      <div className="win-scanlines" aria-hidden="true" />

      <main className="win-desktop-workspace" aria-label="Escritorio de OtnielOS">
        <DesktopIcons onLaunchApp={launchApp} />

        {windowList.map((win) => (
          <WindowFrame
            key={win.id}
            win={win}
            isActive={activeWindowId === win.id}
            onFocus={focusWindow}
            onClose={closeWindow}
            onMinimize={minimizeWindow}
            onToggleMaximize={toggleMaximizeWindow}
            onMove={moveWindow}
          >
            {win.isOpen ? renderApp(win.id, appActions) : null}
          </WindowFrame>
        ))}
      </main>

      {loadingAppId && (
        <MinimalLoaderDialog
          appId={loadingAppId}
          sound={sound}
          onComplete={handleLoaderComplete}
        />
      )}

      <StartMenu
        isOpen={startMenuOpen}
        startButtonRef={startButtonRef}
        onClose={() => setStartMenuOpen(false)}
        onLaunchApp={launchApp}
        onToggleZenMode={toggleZenMode}
        onRebootBios={onRebootBios}
      />

      <Taskbar
        windows={windowList}
        activeWindowId={activeWindowId}
        startMenuOpen={startMenuOpen}
        startButtonRef={startButtonRef}
        sound={sound}
        meadowSettings={meadowSettings}
        onToggleStartMenu={() => setStartMenuOpen((prev) => !prev)}
        onSelectWindowTab={handleSelectTaskbarTab}
        onToggleMotionPaused={() =>
          onUpdateMeadowSettings({ motionPaused: !meadowSettings.motionPaused })
        }
      />
    </div>
  );
};
