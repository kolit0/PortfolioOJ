import React from 'react';
import { Briefcase, Cpu, ExternalLink, FolderGit2, GraduationCap, Mail, MapPin, Server, Terminal } from 'lucide-react';
import { OWNER_PROFILE, PROJECTS, SKILLS } from '../../data/portfolioData';
import { AppId, SoundController } from '../../types/os';
import {
  SegmentedMeter,
  WIN98_RAISED,
  WIN98_SUNKEN,
  Win98Button,
  Win98GroupBox
} from './retroPrimitives';

export interface AboutSystemAppProps {
  sound?: SoundController;
  onOpenApp?: (appId: AppId) => void;
}

export const AboutSystemApp: React.FC<AboutSystemAppProps> = ({ sound, onOpenApp }) => {
  const handleOpen = (appId: AppId) => {
    sound?.play('windowOpen');
    onOpenApp?.(appId);
  };

  return (
    <div className="h-full bg-[#c0c0c0] text-[#111] p-2.5 overflow-y-auto select-none">
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_240px] gap-2.5 h-full">
        {/* LEFT: Perfil Profesional */}
        <div className="flex flex-col gap-2.5 min-w-0">
          <Win98GroupBox title="Perfil Profesional">
            <div className="flex flex-col sm:flex-row gap-3 items-start">
              {/* Retro Beveled Portrait Frame */}
              <div className={`${WIN98_RAISED} p-1.5 shrink-0 mx-auto sm:mx-0`}>
                <div className={`${WIN98_SUNKEN} w-28 h-28 sm:w-32 sm:h-32 overflow-hidden bg-[#1e293b]`}>
                  <img
                    src={OWNER_PROFILE.photo}
                    alt={OWNER_PROFILE.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>
                <div className="mt-1 flex items-center justify-between px-0.5 text-[9px] font-mono text-[#333]">
                  <span>ID: OTNIEL-OS</span>
                  <span className="text-[#15803d] font-bold">● ON</span>
                </div>
              </div>

              {/* Bio & Role */}
              <div className="min-w-0 flex-1 space-y-2">
                <div>
                  <h2 className="text-[15px] font-bold text-[#000080] leading-tight">
                    {OWNER_PROFILE.name}
                  </h2>
                  <p className="text-[11px] font-bold text-[#222] mt-0.5 leading-snug">
                    {OWNER_PROFILE.role}
                  </p>
                </div>

                <div className={`${WIN98_SUNKEN} p-2 text-[11px] leading-relaxed text-[#1f2937]`}>
                  {OWNER_PROFILE.bio}
                </div>

                {/* Quick App Launchers */}
                <div className="flex flex-wrap gap-2 pt-0.5">
                  <Win98Button
                    onClick={() => handleOpen('projects')}
                    className="flex items-center gap-1.5 text-[#000080]"
                  >
                    <FolderGit2 className="w-3.5 h-3.5" />
                    <span>Abrir Proyectos.exe</span>
                  </Win98Button>
                  <Win98Button
                    onClick={() => handleOpen('contact')}
                    className="flex items-center gap-1.5"
                  >
                    <Mail className="w-3.5 h-3.5 text-[#008080]" />
                    <span>Abrir Contacto.exe</span>
                  </Win98Button>
                  <a
                    href={OWNER_PROFILE.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => sound?.play('windowOpen')}
                    className={`px-2.5 py-1 text-[11px] font-bold text-[#111] no-underline flex items-center gap-1.5 ${WIN98_RAISED} hover:bg-[#d8d6ce]`}
                  >
                    <span>GitHub</span>
                    <ExternalLink className="w-3 h-3 text-[#000080]" />
                  </a>
                </div>
              </div>
            </div>
          </Win98GroupBox>

          {/* Core Engineering Pillars */}
          <Win98GroupBox title="Pilares de Ingeniería">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {OWNER_PROFILE.pillars.map((pillar, index) => (
                <div
                  key={pillar.title}
                  className={`${WIN98_RAISED} p-2 flex flex-col justify-between gap-1.5`}
                >
                  <div>
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className="w-4 h-4 bg-[#000080] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {index + 1}
                      </span>
                      <span className="text-[11px] font-bold text-[#000080] leading-tight">
                        {pillar.title}
                      </span>
                    </div>
                    <p className="text-[10.5px] text-[#222] leading-snug">{pillar.detail}</p>
                  </div>
                  <div className="pt-1 border-t border-[#808080]/40">
                    <SegmentedMeter value={94 - index * 3} segments={8} fillColor="#008080" />
                  </div>
                </div>
              ))}
            </div>
          </Win98GroupBox>

          {/* Trayectoria, Investigación & Formación */}
          <Win98GroupBox title="Trayectoria, Investigación & Formación" className="flex-1">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10.5px]">
              <div className={`${WIN98_SUNKEN} p-2 space-y-2`}>
                <div className="flex items-center gap-1.5 font-bold text-[#000080] border-b border-[#808080]/50 pb-1">
                  <Briefcase className="w-3.5 h-3.5 shrink-0" />
                  <span>Experiencia Profesional</span>
                </div>
                {OWNER_PROFILE.background.experience.map((item) => (
                  <div key={item.title} className="space-y-0.5">
                    <div className="flex items-center justify-between gap-1 font-bold text-[#111]">
                      <span className="truncate">{item.title}</span>
                      <span className="text-[9.5px] font-mono text-[#000080] shrink-0">
                        {item.period}
                      </span>
                    </div>
                    <div className="text-[10px] font-bold text-[#008080]">{item.org}</div>
                    <p className="text-[#333] leading-snug">{item.detail}</p>
                  </div>
                ))}
              </div>

              <div className={`${WIN98_SUNKEN} p-2 space-y-2`}>
                <div className="flex items-center gap-1.5 font-bold text-[#000080] border-b border-[#808080]/50 pb-1">
                  <GraduationCap className="w-3.5 h-3.5 shrink-0" />
                  <span>Formación &amp; Investigación</span>
                </div>
                {OWNER_PROFILE.background.education.map((edu) => (
                  <div key={edu.title} className="space-y-0.5">
                    <div className="font-bold text-[#111]">{edu.title}</div>
                    <div className="text-[10px] font-bold text-[#008080]">{edu.period}</div>
                    <p className="text-[#333] leading-snug">{edu.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          </Win98GroupBox>
        </div>

        {/* RIGHT: Statistics Panel (Direct homage to Reference Image 3) */}
        <div className={`${WIN98_RAISED} flex flex-col h-fit lg:h-full`}>
          {/* Classic Win98 Navy Title Bar */}
          <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between text-[11px] font-bold">
            <span>Statistics</span>
            <span className="text-[9px] font-mono bg-[#c0c0c0] text-[#111] px-1 border border-t-white border-l-white border-r-[#404040] border-b-[#404040]">
              SYS
            </span>
          </div>

          <div className="p-2.5 space-y-3 text-[11px] flex-1">
            {/* Section 1: AVAILABILITY */}
            <div className="space-y-1">
              <div className="flex items-center justify-between border-b border-[#808080] pb-0.5 font-bold text-[#222] tracking-wide text-[10px]">
                <span>DISPONIBILIDAD</span>
                <Briefcase className="w-3.5 h-3.5 text-[#000080]" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">STATUS:</span>
                <span className="font-bold text-[#15803d] flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-[#16a34a] inline-block" />
                  {OWNER_PROFILE.status}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">MODALIDAD:</span>
                <span className="font-mono text-[#111]">Remoto / Híbrido</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">IDIOMAS:</span>
                <span className="font-bold text-[#111]">{OWNER_PROFILE.languagesLabel}</span>
              </div>
            </div>

            {/* Section 2: LOCATION & PROD */}
            <div className="space-y-1">
              <div className="flex items-center justify-between border-b border-[#808080] pb-0.5 font-bold text-[#222] tracking-wide text-[10px]">
                <span>ENTORNO</span>
                <MapPin className="w-3.5 h-3.5 text-[#008080]" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">UBICACIÓN:</span>
                <span className="font-bold text-[#111]">{OWNER_PROFILE.shortLocation}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">PROYECTOS:</span>
                <span className="font-mono font-bold text-[#000080]">{PROJECTS.length} activos</span>
              </div>
            </div>

            {/* Section 3: CORE ARCHITECTURE */}
            <div className="space-y-1">
              <div className="flex items-center justify-between border-b border-[#808080] pb-0.5 font-bold text-[#222] tracking-wide text-[10px]">
                <span>ARQUITECTURA</span>
                <Cpu className="w-3.5 h-3.5 text-[#000080]" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">PERFIL:</span>
                <span className="font-bold text-[#111]">{OWNER_PROFILE.experienceLabel}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#444]">STACK:</span>
                <span className="font-bold text-[#111]">{OWNER_PROFILE.primaryStack}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#444] shrink-0">DATOS:</span>
                <span className="font-mono text-[#111] text-right">PostgreSQL / MySQL / SQLite</span>
              </div>
            </div>

            {/* Mini Terminal Diagnostic Box */}
            <div className={`${WIN98_SUNKEN} bg-[#0f172a] text-[#4ade80] p-2 font-mono text-[10px] space-y-0.5`}>
              <div className="flex items-center gap-1 text-[#93c5fd] font-bold">
                <Terminal className="w-3 h-3" />
                <span>OTNIEL_OS v98.2</span>
              </div>
              <div>&gt; Perfil: Ing. en Sistemas</div>
              <div>&gt; {PROJECTS.length} proyectos verificados</div>
              <div>&gt; {SKILLS.length} módulos de stack</div>
              <div className="flex items-center gap-1">
                <Server className="w-3 h-3 text-[#facc15]" />
                <span>Listo para nuevos retos</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
