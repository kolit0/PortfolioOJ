import React from 'react';
import type { AppId } from '../../types/os';

export interface AppDescriptor {
  id: AppId;
  title: string;
  defaultSize: { width: number; height: number };
  defaultPosition: { x: number; y: number };
}

export const APP_CATALOG: Record<AppId, AppDescriptor> = {
  projects: {
    id: 'projects',
    title: 'Proyectos.exe',
    defaultSize: { width: 900, height: 560 },
    defaultPosition: { x: 128, y: 24 },
  },
  about: {
    id: 'about',
    title: 'Sobre_Mi.exe',
    defaultSize: { width: 640, height: 470 },
    defaultPosition: { x: 156, y: 46 },
  },
  skills: {
    id: 'skills',
    title: 'Habilidades.sys',
    defaultSize: { width: 660, height: 480 },
    defaultPosition: { x: 192, y: 68 },
  },
  contact: {
    id: 'contact',
    title: 'Contacto.exe',
    defaultSize: { width: 540, height: 450 },
    defaultPosition: { x: 228, y: 54 },
  },
  meadow: {
    id: 'meadow',
    title: 'Meadow_FX.cfg',
    defaultSize: { width: 460, height: 430 },
    defaultPosition: { x: 270, y: 78 },
  },
};

export const APP_ORDER: AppId[] = ['projects', 'about', 'skills', 'contact', 'meadow'];

interface PixelIconProps {
  size?: number;
  className?: string;
}

/** Crisp 16x16 grid pixel-art SVG icons matching Win98 aesthetic */
export const AppPixelIcon: React.FC<{ appId: AppId; size?: number }> = ({
  appId,
  size = 32,
}) => {
  switch (appId) {
    case 'projects':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Classic Monitor / Workstation */}
          <rect x="2" y="2" width="12" height="9" fill="#000000" />
          <rect x="3" y="3" width="10" height="7" fill="#c0c0c0" />
          <rect x="4" y="4" width="8" height="5" fill="#008080" />
          <rect x="5" y="5" width="4" height="1" fill="#ffffff" />
          <rect x="5" y="7" width="6" height="1" fill="#ffff00" />
          <rect x="6" y="11" width="4" height="2" fill="#808080" />
          <rect x="4" y="13" width="8" height="1" fill="#404040" />
          <rect x="4" y="12" width="8" height="1" fill="#c0c0c0" />
        </svg>
      );
    case 'about':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Retro User Badge / Document */}
          <rect x="3" y="1" width="10" height="14" fill="#000000" />
          <rect x="4" y="2" width="8" height="12" fill="#ffffff" />
          <rect x="4" y="2" width="8" height="2" fill="#000080" />
          <rect x="7" y="5" width="2" height="2" fill="#ffcc99" />
          <rect x="6" y="7" width="4" height="3" fill="#008080" />
          <rect x="5" y="11" width="6" height="1" fill="#808080" />
          <rect x="5" y="12" width="4" height="1" fill="#808080" />
        </svg>
      );
    case 'skills':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* System Chip / .sys Hardware Icon */}
          <rect x="4" y="4" width="8" height="8" fill="#000000" />
          <rect x="5" y="5" width="6" height="6" fill="#008000" />
          <rect x="6" y="6" width="4" height="4" fill="#c0c0c0" />
          <rect x="7" y="7" width="2" height="2" fill="#000080" />
          {/* Pins */}
          <rect x="5" y="2" width="1" height="2" fill="#ffcc00" />
          <rect x="8" y="2" width="1" height="2" fill="#ffcc00" />
          <rect x="10" y="2" width="1" height="2" fill="#ffcc00" />
          <rect x="5" y="12" width="1" height="2" fill="#ffcc00" />
          <rect x="8" y="12" width="1" height="2" fill="#ffcc00" />
          <rect x="10" y="12" width="1" height="2" fill="#ffcc00" />
          <rect x="2" y="5" width="2" height="1" fill="#ffcc00" />
          <rect x="2" y="8" width="2" height="1" fill="#ffcc00" />
          <rect x="2" y="10" width="2" height="1" fill="#ffcc00" />
          <rect x="12" y="5" width="2" height="1" fill="#ffcc00" />
          <rect x="12" y="8" width="2" height="1" fill="#ffcc00" />
          <rect x="12" y="10" width="2" height="1" fill="#ffcc00" />
        </svg>
      );
    case 'contact':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Classic Envelope */}
          <rect x="1" y="3" width="14" height="10" fill="#000000" />
          <rect x="2" y="4" width="12" height="8" fill="#ffffcc" />
          <rect x="3" y="5" width="2" height="1" fill="#808080" />
          <rect x="11" y="5" width="2" height="1" fill="#808080" />
          <rect x="5" y="6" width="2" height="1" fill="#808080" />
          <rect x="9" y="6" width="2" height="1" fill="#808080" />
          <rect x="7" y="7" width="2" height="1" fill="#808080" />
          <rect x="10" y="9" width="3" height="2" fill="#cc0000" />
        </svg>
      );
    case 'meadow':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 16 16"
          shapeRendering="crispEdges"
          aria-hidden="true"
        >
          {/* Meadow FX Config — Sky, Sun & Flower */}
          <rect x="1" y="1" width="14" height="14" fill="#000000" />
          <rect x="2" y="2" width="12" height="7" fill="#3898ff" />
          <rect x="10" y="3" width="3" height="3" fill="#ffff00" />
          <rect x="2" y="9" width="12" height="5" fill="#2e9e2e" />
          <rect x="4" y="10" width="2" height="2" fill="#ff5577" />
          <rect x="8" y="11" width="2" height="2" fill="#ffffff" />
          <rect x="11" y="10" width="2" height="2" fill="#ffdd33" />
        </svg>
      );
  }
};

export const WindowsFlagIcon: React.FC<PixelIconProps> = ({ size = 16 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="2" width="5" height="5" fill="#e52521" />
    <rect x="9" y="2" width="5" height="5" fill="#43b047" />
    <rect x="2" y="9" width="5" height="5" fill="#049cd8" />
    <rect x="9" y="9" width="5" height="5" fill="#fbd000" />
  </svg>
);

export const SpeakerIcon: React.FC<{ muted: boolean; size?: number }> = ({
  muted,
  size = 14,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    <rect x="2" y="6" width="3" height="4" fill="#000000" />
    <rect x="5" y="4" width="2" height="8" fill="#000000" />
    <rect x="7" y="2" width="2" height="12" fill="#000000" />
    {muted ? (
      <>
        <rect x="11" y="5" width="1" height="1" fill="#cc0000" />
        <rect x="14" y="5" width="1" height="1" fill="#cc0000" />
        <rect x="12" y="6" width="2" height="4" fill="#cc0000" />
        <rect x="11" y="10" width="1" height="1" fill="#cc0000" />
        <rect x="14" y="10" width="1" height="1" fill="#cc0000" />
      </>
    ) : (
      <>
        <rect x="11" y="5" width="1" height="6" fill="#000080" />
        <rect x="13" y="3" width="1" height="10" fill="#000080" />
      </>
    )}
  </svg>
);

export const MotionControlIcon: React.FC<{ paused: boolean; size?: number }> = ({
  paused,
  size = 14,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    shapeRendering="crispEdges"
    aria-hidden="true"
  >
    {paused ? (
      /* Play triangle (resume wind & motion) */
      <>
        <rect x="4" y="3" width="2" height="10" fill="#008000" />
        <rect x="6" y="4" width="2" height="8" fill="#008000" />
        <rect x="8" y="5" width="2" height="6" fill="#008000" />
        <rect x="10" y="6" width="2" height="4" fill="#008000" />
        <rect x="12" y="7" width="1" height="2" fill="#008000" />
      </>
    ) : (
      /* Pause bars (pause wind & motion) */
      <>
        <rect x="4" y="3" width="3" height="10" fill="#000080" />
        <rect x="9" y="3" width="3" height="10" fill="#000080" />
      </>
    )}
  </svg>
);
