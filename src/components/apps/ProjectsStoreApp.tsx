import React, { useMemo, useState } from 'react';
import { ExternalLink, FolderOpen, Monitor, ZoomIn, X, ChevronLeft, ChevronRight, Layers } from 'lucide-react';
import { PROJECTS, ProjectCategory, ProjectItem } from '../../data/portfolioData';
import { AppId, SoundController } from '../../types/os';
import {
  PixelMonitorIcon,
  SegmentedMeter,
  WIN98_RAISED,
  WIN98_SCANLINE_BG,
  WIN98_SUNKEN,
  Win98Button,
  Win98GroupBox
} from './retroPrimitives';

export interface ProjectsStoreAppProps {
  sound?: SoundController;
  onOpenApp?: (appId: AppId) => void;
}

type StoreTab = 'catalog' | 'matrix';

const CATEGORY_LABELS: ProjectCategory[] = [
  'Todos',
  'Full-Stack & Plataformas',
  'Web Corporativa & UI',
  'Desktop & Automatización',
];

const CATEGORIES: { label: ProjectCategory; count: number; shortLabel: string }[] = CATEGORY_LABELS.map(
  (label) => {
    const count =
      label === 'Todos'
        ? PROJECTS.length
        : PROJECTS.filter((p) => p.category === label).length;
    return {
      label,
      count,
      shortLabel: `${label} [${count}]`,
    };
  }
);

const CORNER_TRIANGLE_COLORS: Record<ProjectItem['statusColor'], string> = {
  green: '#16a34a',
  gold: '#eab308',
  cyan: '#0284c7'
};

export const ProjectsStoreApp: React.FC<ProjectsStoreAppProps> = ({ sound, onOpenApp }) => {
  const [activeTab, setActiveTab] = useState<StoreTab>('catalog');
  const [selectedCategory, setSelectedCategory] = useState<ProjectCategory>('Todos');
  const [selectedId, setSelectedId] = useState<string>(PROJECTS[0].id);
  const [slideIndex, setSlideIndex] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'Todos') return PROJECTS;
    return PROJECTS.filter((p) => p.category === selectedCategory);
  }, [selectedCategory]);

  const selectedProject = useMemo(() => {
    return (
      filteredProjects.find((p) => p.id === selectedId) ??
      PROJECTS.find((p) => p.id === selectedId) ??
      filteredProjects[0] ??
      PROJECTS[0]
    );
  }, [filteredProjects, selectedId]);

  const handleSelectCategory = (cat: ProjectCategory) => {
    sound?.play('tabSwitch');
    setSelectedCategory(cat);
    const nextList = cat === 'Todos' ? PROJECTS : PROJECTS.filter((p) => p.category === cat);
    if (nextList.length > 0 && !nextList.some((p) => p.id === selectedId)) {
      setSelectedId(nextList[0].id);
      setSlideIndex(0);
    }
  };

  const handleSelectProject = (project: ProjectItem) => {
    sound?.play('iconClick');
    setSelectedId(project.id);
    setSlideIndex(0);
  };

  const handlePrevSlide = () => {
    sound?.play('iconClick');
    setSlideIndex((prev) =>
      prev === 0 ? selectedProject.images.length - 1 : prev - 1
    );
  };

  const handleNextSlide = () => {
    sound?.play('iconClick');
    setSlideIndex((prev) =>
      prev === selectedProject.images.length - 1 ? 0 : prev + 1
    );
  };

  const currentImage = selectedProject.images[slideIndex] ?? selectedProject.images[0];

  return (
    <div className="relative flex flex-col h-full bg-[#c0c0c0] text-[#111] select-none overflow-hidden">
      {/* Top Win98 Tabs */}
      <div className="flex items-end justify-between px-2 pt-1.5 border-b border-[#808080] bg-[#c0c0c0]">
        <div className="flex items-end gap-0.5">
          <button
            type="button"
            onClick={() => {
              sound?.play('tabSwitch');
              setActiveTab('catalog');
            }}
            className={`px-3 py-1 text-[11px] font-bold cursor-pointer border-t-2 border-l-2 border-r-2 ${
              activeTab === 'catalog'
                ? 'bg-[#c8c6c0] border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] -mb-[1px] pb-1.5 z-10'
                : 'bg-[#b4b4b4] border-t-[#dfdfdf] border-l-[#dfdfdf] border-r-[#808080] text-[#333]'
            }`}
          >
            Catálogo de Sistemas
          </button>
          <button
            type="button"
            onClick={() => {
              sound?.play('tabSwitch');
              setActiveTab('matrix');
            }}
            className={`px-3 py-1 text-[11px] font-bold cursor-pointer border-t-2 border-l-2 border-r-2 ${
              activeTab === 'matrix'
                ? 'bg-[#c8c6c0] border-t-[#ffffff] border-l-[#ffffff] border-r-[#404040] -mb-[1px] pb-1.5 z-10'
                : 'bg-[#b4b4b4] border-t-[#dfdfdf] border-l-[#dfdfdf] border-r-[#808080] text-[#333]'
            }`}
          >
            Arquitectura &amp; Comparativa
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-2 pb-1 text-[10px] text-[#333]">
          <span>CATÁLOGO: {PROJECTS.length} PROYECTOS</span>
          {onOpenApp && (
            <button
              type="button"
              onClick={() => {
                sound?.play('windowOpen');
                onOpenApp('contact');
              }}
              className="underline text-[#000080] hover:text-[#0000cc] cursor-pointer font-bold"
            >
              Solicitar Proyecto →
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      {activeTab === 'catalog' ? (
        <div className="flex-1 min-h-0 grid grid-cols-1 md:grid-cols-[200px_1fr] lg:grid-cols-[205px_1fr_310px] gap-2 p-2 overflow-y-auto md:overflow-hidden">
          {/* LEFT COLUMN: Categorías Tree-View */}
          <div className="flex flex-col min-h-0 min-w-0">
            <Win98GroupBox title="Categorías" className="flex-1 flex flex-col min-h-0">
              <div className={`${WIN98_SUNKEN} flex-1 p-1.5 overflow-y-auto overflow-x-hidden text-[11px]`}>
                <div className="flex items-center gap-1.5 font-bold text-[#111] mb-1.5">
                  <FolderOpen className="w-3.5 h-3.5 text-[#c89b2b] shrink-0" />
                  <span>Portafolio [{PROJECTS.length}]</span>
                </div>

                <div className="ml-1 pl-1.5 border-l border-dotted border-[#808080] space-y-1">
                  {CATEGORIES.map((cat) => {
                    const isActive = selectedCategory === cat.label;
                    return (
                      <button
                        key={cat.label}
                        type="button"
                        onClick={() => handleSelectCategory(cat.label)}
                        title={cat.shortLabel}
                        className={`w-full flex items-center justify-between gap-1 px-1 py-1 text-left cursor-pointer transition-none ${
                          isActive
                            ? 'bg-[#000080] text-[#ffffff] font-bold'
                            : 'text-[#111] hover:bg-[#e5e7eb]'
                        }`}
                      >
                        <span className="flex items-center gap-1 min-w-0">
                          <Monitor
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActive ? 'text-[#93c5fd]' : 'text-[#008080]'
                            }`}
                          />
                          <span className="truncate leading-tight">{cat.label}</span>
                        </span>
                        <span className="shrink-0 text-[10px]">[{cat.count}]</span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 pt-2 border-t border-dotted border-[#808080] text-[10px] text-[#444] space-y-1">
                  <div className="font-bold text-[#111]">Leyenda de Estado</div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 inline-block bg-[#16a34a]" />
                    <span>Producción Activa</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 inline-block bg-[#eab308]" />
                    <span>Interno / Desktop</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 inline-block bg-[#0284c7]" />
                    <span>Portal Corporativo</span>
                  </div>
                </div>
              </div>
            </Win98GroupBox>
          </div>

          {/* CENTER COLUMN: Beveled Project Cards Grid */}
          <div
            className={`${WIN98_SUNKEN} p-2.5 overflow-y-auto overflow-x-hidden min-w-0 min-h-[220px]`}
            style={WIN98_SCANLINE_BG}
          >
            <div className="grid grid-cols-1 gap-2.5 content-start">
              {filteredProjects.map((project) => {
                const isSelected = selectedProject.id === project.id;
                return (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => handleSelectProject(project)}
                    className={`relative w-full min-w-0 overflow-hidden text-left p-2.5 pr-4 cursor-pointer transition-none ${WIN98_RAISED} ${
                      isSelected
                        ? 'ring-1 ring-inset ring-[#000080] bg-[#dcdad2]'
                        : 'hover:bg-[#d2d0c8]'
                    }`}
                  >
                    {/* Tiny top-left hardware LED indicator like Image 3 */}
                    <span
                      className="absolute top-1.5 left-1.5 w-2 h-2 rounded-full border border-[#404040]"
                      style={{
                        backgroundColor: isSelected ? '#22c55e' : '#86efac'
                      }}
                    />

                    <div className="flex items-start gap-2.5 pl-2">
                      <PixelMonitorIcon accent={project.statusColor} size={36} />
                      <div className="min-w-0 flex-1">
                        <div
                          className={`text-[12px] font-bold truncate leading-tight ${
                            isSelected ? 'text-[#000080]' : 'text-[#111]'
                          }`}
                        >
                          {project.shortName}
                        </div>

                        <div className="mt-1">
                          <SegmentedMeter
                            value={project.complexity}
                            segments={9}
                            label={`${project.stack.length}T`}
                            fillColor="#000080"
                          />
                        </div>

                        <div className="mt-1.5 flex items-center justify-between text-[10px] text-[#333] font-mono">
                          <span className="truncate">{project.domain}</span>
                          <span className="shrink-0 ml-1">{project.year}</span>
                        </div>
                      </div>
                    </div>

                    {/* Corner Status Triangle (Signature PC Store detail) */}
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 w-0 h-0"
                      style={{
                        borderStyle: 'solid',
                        borderWidth: '0 0 13px 13px',
                        borderColor: `transparent transparent ${CORNER_TRIANGLE_COLORS[project.statusColor]} transparent`
                      }}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* RIGHT COLUMN: Selected Inspector Panel */}
          <div className="md:col-span-2 lg:col-span-1 flex flex-col gap-2 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden pr-1">
            {/* Selected Header Box */}
            <Win98GroupBox title="Selected">
              <div className="flex items-center justify-between gap-2 min-w-0">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <PixelMonitorIcon accent={selectedProject.statusColor} size={26} />
                  <div className="min-w-0">
                    <div className="text-[12px] font-bold text-[#000080] truncate">
                      {selectedProject.name}
                    </div>
                    <div className="text-[10px] text-[#444] truncate">
                      {selectedProject.role}
                    </div>
                  </div>
                </div>
                <span
                  className={`px-1.5 py-0.5 text-[9px] font-bold text-white border shrink-0 ${
                    selectedProject.statusLabel === 'DESKTOP'
                      ? 'bg-[#b45309] border-[#78350f]'
                      : selectedProject.statusLabel === 'GITHUB'
                        ? 'bg-[#000080] border-[#000040]'
                        : 'bg-[#16a34a] border-[#14532d]'
                  }`}
                >
                  {selectedProject.statusLabel ?? 'LIVE'}
                </span>
              </div>
            </Win98GroupBox>

            {/* Interactive Screenshot Carousel */}
            <Win98GroupBox title="Vista Previa">
              <div className={`${WIN98_SUNKEN} bg-[#111827] p-1 relative group`}>
                <button
                  type="button"
                  onClick={() => {
                    sound?.play('iconClick');
                    setLightboxOpen(true);
                  }}
                  className="w-full block relative cursor-zoom-in overflow-hidden aspect-[16/10] bg-[#0f172a]"
                  title="Ampliar captura"
                >
                  <img
                    src={currentImage}
                    alt={`${selectedProject.name} - Captura ${slideIndex + 1}`}
                    className={`w-full h-full ${
                      selectedProject.isLive === false
                        ? 'object-contain'
                        : 'object-cover object-top'
                    }`}
                  />
                  <span className="absolute bottom-1.5 right-1.5 bg-[#000080]/90 text-white text-[10px] px-1.5 py-0.5 flex items-center gap-1 border border-white/50">
                    <ZoomIn className="w-3 h-3" />
                    Zoom
                  </span>
                </button>
              </div>

              {/* Carousel Controls (homage to Image 3's < Switch... > bar) */}
              <div className="mt-1.5 flex items-center justify-between gap-1.5">
                <Win98Button
                  onClick={handlePrevSlide}
                  aria-label="Captura anterior"
                  className="px-2 py-0.5"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Win98Button>

                <div className="flex items-center gap-1.5">
                  {selectedProject.images.map((img, idx) => (
                    <button
                      key={img}
                      type="button"
                      onClick={() => {
                        sound?.play('iconClick');
                        setSlideIndex(idx);
                      }}
                      aria-label={`Ver captura ${idx + 1}`}
                      className={`w-2.5 h-2.5 border border-[#404040] cursor-pointer ${
                        idx === slideIndex ? 'bg-[#000080]' : 'bg-[#dfdfdf]'
                      }`}
                    />
                  ))}
                  <span className="text-[10px] font-mono text-[#333] ml-1">
                    {slideIndex + 1}/{selectedProject.images.length}
                  </span>
                </div>

                <Win98Button
                  onClick={handleNextSlide}
                  aria-label="Siguiente captura"
                  className="px-2 py-0.5"
                >
                  <ChevronRight className="w-3.5 h-3.5" />
                </Win98Button>
              </div>
            </Win98GroupBox>

            {/* Architecture Summary */}
            <Win98GroupBox title="Arquitectura & Caso">
              <p className="text-[11px] leading-snug text-[#1a1a1a] mb-1.5">
                {selectedProject.summary}
              </p>
              <div className="text-[10px] bg-[#d4d0c8] border border-[#808080] p-1.5 text-[#222] leading-snug">
                <span className="font-bold text-[#000080]">Diseño técnico: </span>
                {selectedProject.architecture}
              </div>
            </Win98GroupBox>

            {/* Tech Stack Badges */}
            <Win98GroupBox title="Stack Tecnológico">
              <div className="flex flex-wrap gap-1">
                {selectedProject.stack.map((tech) => (
                  <span
                    key={tech}
                    className="px-1.5 py-0.5 text-[10px] font-bold bg-[#dfdfdf] border border-t-[#ffffff] border-l-[#ffffff] border-r-[#808080] border-b-[#808080] text-[#111]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </Win98GroupBox>

            {/* Visit Live / GitHub Repo Buttons */}
            <div className="flex flex-col gap-1.5">
              <a
                href={selectedProject.url}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => sound?.play('windowOpen')}
                className={`w-full py-1.5 px-3 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#000080] no-underline ${WIN98_RAISED} hover:bg-[#d8d6ce] active:border-t-[#404040] active:border-l-[#404040] active:border-r-[#ffffff] active:border-b-[#ffffff]`}
              >
                <span>
                  {selectedProject.isLive === false
                    ? 'Ver Repositorio en GitHub'
                    : 'Visitar Sitio en Vivo'}
                </span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>

              {selectedProject.repoUrl && selectedProject.repoUrl !== selectedProject.url && (
                <a
                  href={selectedProject.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => sound?.play('windowOpen')}
                  className={`w-full py-1 px-3 flex items-center justify-center gap-1.5 text-[11px] font-bold text-[#111] no-underline ${WIN98_RAISED} hover:bg-[#d8d6ce] active:border-t-[#404040] active:border-l-[#404040] active:border-r-[#ffffff] active:border-b-[#ffffff]`}
                >
                  <span>Código Fuente (GitHub)</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* TAB 2: Arquitectura & Comparativa */
        <div className="flex-1 min-h-0 p-2.5 overflow-y-auto" style={WIN98_SCANLINE_BG}>
          <div className={`${WIN98_SUNKEN} p-2`}>
            <div className="flex items-center gap-2 mb-2 pb-1.5 border-b border-[#808080]">
              <Layers className="w-4 h-4 text-[#000080]" />
              <span className="text-[12px] font-bold text-[#000080]">
                Matriz Técnica de Sistemas en Producción
              </span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[11px]">
                <thead>
                  <tr className="bg-[#c0c0c0] border-b-2 border-[#808080]">
                    <th className="p-1.5 font-bold">Sistema</th>
                    <th className="p-1.5 font-bold">Categoría</th>
                    <th className="p-1.5 font-bold">Stack Principal</th>
                    <th className="p-1.5 font-bold">Complejidad</th>
                    <th className="p-1.5 font-bold text-right">Enlace</th>
                  </tr>
                </thead>
                <tbody>
                  {PROJECTS.map((proj) => (
                    <tr
                      key={proj.id}
                      onClick={() => {
                        handleSelectProject(proj);
                        setActiveTab('catalog');
                      }}
                      className="border-b border-[#e5e7eb] hover:bg-[#000080] hover:text-white cursor-pointer group"
                    >
                      <td className="p-1.5 font-bold">{proj.name}</td>
                      <td className="p-1.5">{proj.category}</td>
                      <td className="p-1.5">{proj.stack.slice(0, 4).join(', ')}</td>
                      <td className="p-1.5 font-mono">{proj.complexity}%</td>
                      <td className="p-1.5 text-right">
                        <a
                          href={proj.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => e.stopPropagation()}
                          className="underline font-bold group-hover:text-white text-[#000080]"
                        >
                          Abrir ↗
                        </a>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox Modal inside Window */}
      {lightboxOpen && (
        <div
          className="absolute inset-0 z-50 bg-black/80 flex items-center justify-center p-3"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            className={`${WIN98_RAISED} max-w-2xl w-full p-1.5`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#000080] text-white px-2 py-1 flex items-center justify-between text-[11px] font-bold mb-1.5">
              <span className="truncate">
                {selectedProject.name} — Captura {slideIndex + 1} de{' '}
                {selectedProject.images.length}
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="bg-[#c0c0c0] text-[#111] w-4 h-4 flex items-center justify-center border border-t-white border-l-white border-r-[#404040] border-b-[#404040] cursor-pointer"
                aria-label="Cerrar vista ampliada"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
            <div className={`${WIN98_SUNKEN} bg-[#0f172a] p-1`}>
              <img
                src={currentImage}
                alt={`${selectedProject.name} ampliado`}
                className="w-full max-h-[60vh] object-contain mx-auto"
              />
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <Win98Button onClick={handlePrevSlide}>◀ Anterior</Win98Button>
              <span className="text-[11px] font-mono text-[#111]">
                {selectedProject.domain}
              </span>
              <Win98Button onClick={handleNextSlide}>Siguiente ▶</Win98Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
