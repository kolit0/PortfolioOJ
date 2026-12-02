import React, { useMemo, useState } from 'react';
import { Code2, Database, TerminalSquare, Wrench } from 'lucide-react';
import { SKILLS, SkillCategory, SkillItem } from '../../data/portfolioData';
import { SoundController } from '../../types/os';
import {
  SegmentedMeter,
  WIN98_RAISED,
  WIN98_SCANLINE_BG,
  WIN98_SUNKEN,
  Win98GroupBox
} from './retroPrimitives';

export interface SkillsManagerAppProps {
  sound?: SoundController;
}

const SKILL_TABS: { id: SkillCategory; label: string }[] = [
  { id: 'Todos', label: `Todos (${SKILLS.length})` },
  {
    id: 'Frontend',
    label: `Frontend (${SKILLS.filter((s) => s.category === 'Frontend').length})`
  },
  {
    id: 'Backend & Datos',
    label: `Backend & Datos (${SKILLS.filter((s) => s.category === 'Backend & Datos').length})`
  },
  {
    id: 'DevOps & Flujo',
    label: `DevOps & Flujo (${SKILLS.filter((s) => s.category === 'DevOps & Flujo').length})`
  }
];

function getCategoryIcon(category: SkillItem['category'], color: string) {
  const style = { color };
  switch (category) {
    case 'Frontend':
      return <Code2 className="w-4 h-4 shrink-0" style={style} />;
    case 'Backend & Datos':
      return <Database className="w-4 h-4 shrink-0" style={style} />;
    case 'DevOps & Flujo':
      return <TerminalSquare className="w-4 h-4 shrink-0" style={style} />;
  }
}

export const SkillsManagerApp: React.FC<SkillsManagerAppProps> = ({ sound }) => {
  const [activeTab, setActiveTab] = useState<SkillCategory>('Todos');
  const [selectedSkillId, setSelectedSkillId] = useState<string>(SKILLS[0].id);

  const visibleSkills = useMemo(() => {
    if (activeTab === 'Todos') return SKILLS;
    return SKILLS.filter((s) => s.category === activeTab);
  }, [activeTab]);

  const selectedSkill = useMemo(() => {
    return (
      visibleSkills.find((s) => s.id === selectedSkillId) ??
      SKILLS.find((s) => s.id === selectedSkillId) ??
      visibleSkills[0] ??
      SKILLS[0]
    );
  }, [visibleSkills, selectedSkillId]);

  const handleTabChange = (tab: SkillCategory) => {
    sound?.play('tabSwitch');
    setActiveTab(tab);
    const next = tab === 'Todos' ? SKILLS : SKILLS.filter((s) => s.category === tab);
    if (next.length > 0 && !next.some((s) => s.id === selectedSkillId)) {
      setSelectedSkillId(next[0].id);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#c0c0c0] text-[#111] select-none overflow-hidden">
      {/* Header Strip */}
      <div className="px-2.5 pt-2 pb-1 flex items-center justify-between border-b border-[#808080]">
        <div className="flex items-center gap-1.5">
          <Wrench className="w-4 h-4 text-[#000080]" />
          <span className="text-[12px] font-bold text-[#000080]">
            Administrador de Capacidades
          </span>
        </div>
        <span className="text-[10px] font-mono text-[#333]">
          {SKILLS.length} Módulos Instalados
        </span>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap items-end gap-0.5 px-2 pt-1.5 border-b border-[#808080]">
        {SKILL_TABS.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabChange(tab.id)}
              className={`px-2.5 py-1 text-[11px] font-bold cursor-pointer border-t-2 border-l-2 border-r-2 ${
                isActive
                  ? 'bg-[#c8c6c0] border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] -mb-[1px] pb-1.5 z-10 text-[#000080]'
                  : 'bg-[#b4b4b4] border-t-[#dfdfdf] border-l-[#dfdfdf] border-r-[#808080] text-[#333]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Grid + Detail Inspector */}
      <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[1fr_250px] gap-2 p-2 overflow-y-auto md:overflow-hidden">
        {/* Skills Grid */}
        <div
          className={`${WIN98_SUNKEN} p-2 overflow-y-auto overflow-x-hidden min-w-0 min-h-[200px]`}
          style={WIN98_SCANLINE_BG}
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {visibleSkills.map((skill) => {
              const isSelected = selectedSkill.id === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => {
                    sound?.play('iconClick');
                    setSelectedSkillId(skill.id);
                  }}
                  className={`w-full min-w-0 overflow-hidden text-left p-2.5 cursor-pointer transition-none ${WIN98_RAISED} ${
                    isSelected
                      ? 'ring-1 ring-inset ring-[#000080] bg-[#dcdad2]'
                      : 'hover:bg-[#d2d0c8]'
                  }`}
                >
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-7 h-7 bg-[#dfdfdf] border border-t-[#808080] border-l-[#808080] border-r-white border-b-white flex items-center justify-center shrink-0">
                      {getCategoryIcon(skill.category, skill.accentColor)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div
                        className={`text-[11.5px] font-bold truncate ${
                          isSelected ? 'text-[#000080]' : 'text-[#111]'
                        }`}
                      >
                        {skill.name}
                      </div>
                      <div className="text-[10px] text-[#444] truncate">
                        {skill.experience}
                      </div>
                    </div>
                  </div>
                  <div className="mt-2 pt-1.5 border-t border-[#808080]/30 flex items-center justify-between gap-2 min-w-0">
                    <SegmentedMeter
                      value={skill.level}
                      segments={8}
                      fillColor={skill.accentColor}
                    />
                    <span className="text-[10px] font-mono font-bold text-[#222] shrink-0">
                      [{skill.level}%]
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Detail Inspector */}
        <div className="flex flex-col gap-2">
          <Win98GroupBox title="Inspector de Tecnología" className="flex-1 flex flex-col">
            <div className="flex items-center gap-2.5 pb-2 border-b border-[#808080]">
              <div className="w-10 h-10 bg-[#dfdfdf] border-2 border-t-[#808080] border-l-[#808080] border-r-white border-b-white flex items-center justify-center shrink-0">
                {getCategoryIcon(selectedSkill.category, selectedSkill.accentColor)}
              </div>
              <div className="min-w-0">
                <div className="text-[13px] font-bold text-[#000080] truncate">
                  {selectedSkill.name}
                </div>
                <div className="text-[10px] text-[#333]">{selectedSkill.category}</div>
              </div>
            </div>

            <div className="mt-2.5 space-y-2 text-[11px] flex-1">
              <div>
                <div className="text-[10px] font-bold text-[#333] mb-1">
                  Nivel de Dominio ({selectedSkill.level}%)
                </div>
                <SegmentedMeter
                  value={selectedSkill.level}
                  segments={14}
                  fillColor={selectedSkill.accentColor}
                />
              </div>

              <div className="flex items-center justify-between bg-[#d4d0c8] border border-[#808080] px-2 py-1">
                <span className="text-[10px] text-[#444]">Clasificación:</span>
                <span className="font-bold text-[#111]">{selectedSkill.experience}</span>
              </div>

              <div>
                <div className="text-[10px] font-bold text-[#333] mb-1">
                  Aplicación en Producción
                </div>
                <div className={`${WIN98_SUNKEN} p-2 text-[11px] leading-relaxed text-[#1f2937]`}>
                  {selectedSkill.summary}
                </div>
              </div>
            </div>

            <div className="mt-3 pt-2 border-t border-[#808080] text-[10px] font-mono text-[#444] flex justify-between">
              <span>ESTADO: ACTIVO</span>
              <span>VERIFICADO</span>
            </div>
          </Win98GroupBox>
        </div>
      </div>
    </div>
  );
};
