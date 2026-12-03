import React, { useCallback, useEffect, useRef } from 'react';
import type { AppId } from '../../types/os';
import { AppPixelIcon } from './icons';

export interface WindowState {
  id: AppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  zIndex: number;
  position: { x: number; y: number };
  size: { width: number; height: number };
}

interface WindowFrameProps {
  win: WindowState;
  isActive: boolean;
  onFocus: (id: AppId) => void;
  onClose: (id: AppId) => void;
  onMinimize: (id: AppId) => void;
  onToggleMaximize: (id: AppId) => void;
  onMove: (id: AppId, position: { x: number; y: number }) => void;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<WindowFrameProps> = ({
  win,
  isActive,
  onFocus,
  onClose,
  onMinimize,
  onToggleMaximize,
  onMove,
  children,
}) => {
  const windowRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  } | null>(null);

  // Focus dialog element when it becomes active for keyboard accessibility
  useEffect(() => {
    if (isActive && !win.isMinimized && windowRef.current) {
      const activeEl = document.activeElement;
      if (!activeEl || !windowRef.current.contains(activeEl)) {
        windowRef.current.focus({ preventScroll: true });
      }
    }
  }, [isActive, win.isMinimized]);

  const handleTitlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0) return;
      onFocus(win.id);

      // Disable drag when maximized or on mobile docked viewports
      if (win.isMaximized || window.innerWidth < 768) return;

      e.currentTarget.setPointerCapture(e.pointerId);
      dragRef.current = {
        pointerId: e.pointerId,
        startX: e.clientX,
        startY: e.clientY,
        originX: win.position.x,
        originY: win.position.y,
      };
    },
    [onFocus, win.id, win.isMaximized, win.position.x, win.position.y]
  );

  const handleTitlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || drag.pointerId !== e.pointerId) return;

      const dx = e.clientX - drag.startX;
      const dy = e.clientY - drag.startY;
      const maxX = Math.max(0, window.innerWidth - 160);
      const maxY = Math.max(0, window.innerHeight - 80);

      const nextX = Math.max(-80, Math.min(maxX, drag.originX + dx));
      const nextY = Math.max(0, Math.min(maxY, drag.originY + dy));

      onMove(win.id, { x: nextX, y: nextY });
    },
    [onMove, win.id]
  );

  const handleTitlePointerUp = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (dragRef.current?.pointerId === e.pointerId) {
        dragRef.current = null;
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
          e.currentTarget.releasePointerCapture(e.pointerId);
        }
      }
    },
    []
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape' && isActive) {
        e.stopPropagation();
        onClose(win.id);
      }
    },
    [isActive, onClose, win.id]
  );

  if (!win.isOpen || win.isMinimized) {
    return null;
  }

  return (
    <div
      ref={windowRef}
      role="dialog"
      aria-label={win.title}
      aria-modal="false"
      tabIndex={-1}
      onPointerDown={() => onFocus(win.id)}
      onKeyDown={handleKeyDown}
      className={`win-panel win-window win-window-enter${
        win.isMaximized ? ' win-window-maximized' : ''
      }`}
      style={{
        left: `${win.position.x}px`,
        top: `${win.position.y}px`,
        width: `${win.size.width}px`,
        height: `${win.size.height}px`,
        zIndex: win.zIndex,
        outline: 'none',
      }}
    >
      {/* Classic Win98 Titlebar */}
      <div
        className={`win-titlebar${isActive ? '' : ' win-titlebar-inactive'}`}
        onPointerDown={handleTitlePointerDown}
        onPointerMove={handleTitlePointerMove}
        onPointerUp={handleTitlePointerUp}
        onPointerCancel={handleTitlePointerUp}
        onDoubleClick={() => onToggleMaximize(win.id)}
      >
        <span className="flex items-center gap-1.5 min-w-0">
          <AppPixelIcon appId={win.id} size={14} />
          <span className="truncate">{win.title}</span>
        </span>

        <div
          className="flex items-center gap-0.5 shrink-0"
          onPointerDown={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            className="win-btn win-title-btn"
            onClick={() => onMinimize(win.id)}
            aria-label={`Minimizar ${win.title}`}
            title="Minimizar"
          >
            <span
              aria-hidden="true"
              className="block w-[6px] h-[2px] bg-current"
              style={{ transform: 'translateY(2px)' }}
            />
          </button>
          <button
            type="button"
            className="win-btn win-title-btn"
            onClick={() => onToggleMaximize(win.id)}
            aria-label={
              win.isMaximized
                ? `Restaurar ${win.title}`
                : `Maximizar ${win.title}`
            }
            title={win.isMaximized ? 'Restaurar' : 'Maximizar'}
          >
            <span aria-hidden="true">□</span>
          </button>
          <button
            type="button"
            className="win-btn win-title-btn"
            onClick={() => onClose(win.id)}
            aria-label={`Cerrar ${win.title}`}
            title="Cerrar"
            style={{ marginLeft: '2px' }}
          >
            <span aria-hidden="true">×</span>
          </button>
        </div>
      </div>

      {/* Scrollable Window Body */}
      <div className="win-window-body win-scrollbar">{children}</div>
    </div>
  );
};
