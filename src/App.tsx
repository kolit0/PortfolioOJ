import React, { useCallback, useEffect, useState } from 'react';
import { useSoundEngine } from './audio/soundEngine';
import {
  AboutSystemApp,
  ContactMailApp,
  MeadowConfigApp,
  ProjectsStoreApp,
  SkillsManagerApp,
} from './components/apps';
import { BlissMeadowCanvas } from './components/background/BlissMeadowCanvas';
import { BiosBootScreen } from './components/bios/BiosBootScreen';
import { DesktopWorkspace } from './components/desktop/DesktopWorkspace';
import type { AppId, MeadowSettings } from './types/os';

const LIGHTING_CYCLE_MS = 5 * 60 * 1000;

function getInitialMotionPaused(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const App: React.FC = () => {
  const sound = useSoundEngine();
  const [booted, setBooted] = useState(false);
  const [meadowSettings, setMeadowSettings] = useState<MeadowSettings>(() => ({
    windStrength: 2.2,
    flowerGlow: 1.0,
    cloudSpeed: 0.65,
    timeOfDay: 'bliss',
    motionPaused: getInitialMotionPaused(),
  }));

  useEffect(() => {
    if (!booted) return;
    const unlockAudio = () => {
      if (!sound.muted) {
        sound.startAmbientWind();
      }
    };
    window.addEventListener('pointerdown', unlockAudio, { once: true, passive: true });
    window.addEventListener('keydown', unlockAudio, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, [booted, sound]);

  useEffect(() => {
    return () => {
      sound.stopAmbientWind();
    };
  }, [sound]);

  // Alterna automáticamente la iluminación (Windows Bliss <-> Atardecer) cada 5 minutos
  useEffect(() => {
    if (meadowSettings.motionPaused) return;
    const timerId = window.setInterval(() => {
      setMeadowSettings((prev) => ({
        ...prev,
        timeOfDay: prev.timeOfDay === 'bliss' ? 'golden' : 'bliss',
      }));
    }, LIGHTING_CYCLE_MS);
    return () => window.clearInterval(timerId);
  }, [meadowSettings.timeOfDay, meadowSettings.motionPaused]);

  const handleUpdateMeadowSettings = useCallback(
    (patch: Partial<MeadowSettings>) => {
      setMeadowSettings((prev) => ({ ...prev, ...patch }));
    },
    []
  );

  const handleBoot = useCallback(
    (withSound: boolean) => {
      sound.setMuted(!withSound);
      if (withSound) {
        sound.play('bootChime');
        sound.startAmbientWind();
      }
      setBooted(true);
    },
    [sound]
  );

  const handleRebootBios = useCallback(() => {
    sound.stopAmbientWind();
    setBooted(false);
  }, [sound]);

  const handleWindSample = useCallback(
    (gustLevel: number, mouseSpeed: number) => {
      if (!booted) return;
      sound.updateWindIntensity(gustLevel, mouseSpeed);
    },
    [booted, sound]
  );

  const renderApp = useCallback(
    (
      appId: AppId,
      actions: { openApp: (id: AppId) => void; toggleZenMode: () => void }
    ) => {
      switch (appId) {
        case 'projects':
          return <ProjectsStoreApp sound={sound} onOpenApp={actions.openApp} />;
        case 'about':
          return <AboutSystemApp sound={sound} onOpenApp={actions.openApp} />;
        case 'skills':
          return <SkillsManagerApp sound={sound} />;
        case 'contact':
          return <ContactMailApp sound={sound} />;
        case 'meadow':
          return (
            <MeadowConfigApp
              settings={meadowSettings}
              onUpdateSettings={handleUpdateMeadowSettings}
              onActivateZen={actions.toggleZenMode}
              sound={sound}
            />
          );
      }
    },
    [handleUpdateMeadowSettings, meadowSettings, sound]
  );

  return (
    <div className="relative w-screen h-screen overflow-hidden select-none">
      {/* Keep WebGL Meadow & Interactive Clouds mounted behind BIOS for instant boot */}
      <BlissMeadowCanvas
        settings={meadowSettings}
        onWindSample={handleWindSample}
      />

      {booted ? (
        <DesktopWorkspace
          renderApp={renderApp}
          sound={sound}
          meadowSettings={meadowSettings}
          onUpdateMeadowSettings={handleUpdateMeadowSettings}
          onRebootBios={handleRebootBios}
        />
      ) : (
        <BiosBootScreen onBoot={handleBoot} />
      )}
    </div>
  );
};

export default App;
