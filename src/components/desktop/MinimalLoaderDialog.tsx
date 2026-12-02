import React, { useEffect, useRef, useState } from 'react';
import type { AppId, SoundController } from '../../types/os';
import { APP_CATALOG, AppPixelIcon } from './icons';

interface MinimalLoaderDialogProps {
  appId: AppId;
  sound: SoundController;
  onComplete: (appId: AppId) => void;
}

const TOTAL_BLOCKS = 12;
const STEP_MS = 34; // 12 * 34ms = ~408ms

export const MinimalLoaderDialog: React.FC<MinimalLoaderDialogProps> = ({
  appId,
  sound,
  onComplete,
}) => {
  const [filledBlocks, setFilledBlocks] = useState(1);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const soundRef = useRef(sound);
  soundRef.current = sound;

  useEffect(() => {
    setFilledBlocks(1);
    let current = 1;

    const interval = window.setInterval(() => {
      current += 1;
      if (current <= TOTAL_BLOCKS) {
        setFilledBlocks(current);
        if (current % 4 === 0) {
          soundRef.current.play('loaderTick');
        }
      }
      if (current >= TOTAL_BLOCKS) {
        window.clearInterval(interval);
        window.setTimeout(() => {
          onCompleteRef.current(appId);
        }, 40);
      }
    }, STEP_MS);

    return () => {
      window.clearInterval(interval);
    };
  }, [appId]);

  const app = APP_CATALOG[appId];

  return (
    <div className="win-loader-backdrop" aria-live="polite">
      <div
        className="win-panel win-loader-dialog win-loader-enter"
        role="status"
        aria-label={`Ejecutando ${app.title}`}
      >
        <div className="win-titlebar" style={{ cursor: 'default' }}>
          <span className="flex items-center gap-1.5 truncate">
            <AppPixelIcon appId={appId} size={14} />
            <span className="truncate">Ejecutando {app.title}...</span>
          </span>
        </div>

        <div className="p-3 flex flex-col gap-2.5">
          <div className="flex items-center gap-2.5">
            <AppPixelIcon appId={appId} size={28} />
            <div className="text-xs leading-snug">
              <div className="font-bold">Cargando módulo del sistema</div>
              <div className="text-[#404040]">
                Inicializando {app.title} en memoria...
              </div>
            </div>
          </div>

          <div
            className="win-inset win-loader-track"
            aria-hidden="true"
          >
            {Array.from({ length: TOTAL_BLOCKS }).map((_, index) => (
              <div
                key={index}
                className={`win-loader-block${
                  index < filledBlocks ? ' win-loader-block-filled' : ''
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
