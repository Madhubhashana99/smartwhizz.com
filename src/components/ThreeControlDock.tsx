import { useEffect } from 'react';
import {
  Box,
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Grid,
  Move3d,
} from 'lucide-react';
import type { SceneControlState, SceneFormation } from '../types/site';

interface ThreeControlDockProps {
  state: SceneControlState;
  collapsed: boolean;
  onToggleCollapse: () => void;
  onUpdate: (patch: Partial<SceneControlState>) => void;
}

const FORMATIONS: Array<{ id: SceneFormation; label: string }> = [
  { id: 'core', label: 'Core' },
  { id: 'layers', label: 'Layers' },
  { id: 'network', label: 'Network' },
];

export function ThreeControlDock({
  state,
  collapsed,
  onToggleCollapse,
  onUpdate,
}: ThreeControlDockProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT');
      if (inInput) return;

      if (e.key === 'h' || e.key === 'H') {
        onToggleCollapse();
      } else if (e.key === 'Escape' && state.exploreMode) {
        onUpdate({ exploreMode: false });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onToggleCollapse, onUpdate, state.exploreMode]);

  return (
    <div
      className="fixed bottom-3 sm:bottom-4 left-1/2 z-50 -translate-x-1/2 flex flex-col items-center pointer-events-none w-[calc(100vw-1.5rem)] max-w-[920px]"
      role="region"
      aria-label="3D scene controls"
    >
      {/* Compact collapse/expand tab attached directly above the dock */}
      <button
        type="button"
        onClick={onToggleCollapse}
        aria-expanded={!collapsed}
        className="pointer-events-auto inline-flex min-h-[36px] items-center gap-1.5 rounded-t-md border border-b-0 border-[#E4E4E7] bg-white px-3.5 py-1.5 text-xs font-medium text-[#0B0B0D] shadow-sm transition-colors hover:bg-[#F5F5F7] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#DC2626]"
      >
        <Box className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
        <span>{collapsed ? 'Show 3D Controls' : 'Hide 3D Controls'}</span>
        {collapsed ? (
          <ChevronUp className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-3.5 w-3.5 text-[#52525B]" aria-hidden="true" />
        )}
      </button>

      {/* Main horizontal dock bar (no backdrop-filter over WebGL) */}
      <div
        className={`pointer-events-auto w-full sm:w-auto overflow-hidden rounded-lg border border-[#E4E4E7] bg-white shadow-[0_10px_30px_rgba(11,11,13,0.1)] transition-all duration-200 ${
          collapsed
            ? 'max-h-0 opacity-0 border-transparent pointer-events-none'
            : 'max-h-72 sm:max-h-40 opacity-100 px-3 py-2.5 sm:py-2'
        }`}
      >
        <div className="flex flex-wrap items-center justify-center gap-x-2.5 gap-y-2.5 sm:gap-x-3 sm:gap-y-2">
          {/* 3D Master Toggle */}
          <button
            type="button"
            onClick={() =>
              onUpdate({
                enabled3D: !state.enabled3D,
                exploreMode: state.enabled3D ? false : state.exploreMode,
              })
            }
            aria-pressed={state.enabled3D}
            className={`inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              state.enabled3D
                ? 'bg-[#0B0B0D] text-white hover:bg-[#27272A]'
                : 'bg-[#F5F5F7] text-[#52525B] hover:text-[#0B0B0D]'
            }`}
          >
            {state.enabled3D ? (
              <Eye className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />
            ) : (
              <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{state.enabled3D ? '3D On' : '3D Off'}</span>
          </button>

          <span className="hidden sm:block h-5 w-px bg-[#E4E4E7]" aria-hidden="true" />

          {/* Interactive 360 Explore Toggle */}
          <button
            type="button"
            disabled={!state.enabled3D}
            onClick={() => onUpdate({ exploreMode: !state.exploreMode })}
            aria-pressed={state.exploreMode}
            className={`inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-md px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
              state.exploreMode
                ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                : 'bg-[#F5F5F7] text-[#0B0B0D] hover:bg-[#E4E4E7]'
            }`}
          >
            <Move3d className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{state.exploreMode ? 'Exit 3D Orbit' : 'Explore 3D'}</span>
          </button>

          <span className="hidden sm:block h-5 w-px bg-[#E4E4E7]" aria-hidden="true" />

          {/* Formation Selector */}
          <div
            className="flex items-center gap-0.5 rounded-md bg-[#F5F5F7] p-0.5"
            role="group"
            aria-label="3D model formation"
          >
            {FORMATIONS.map((f) => {
              const active = state.formation === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  disabled={!state.enabled3D}
                  onClick={() => onUpdate({ formation: f.id })}
                  className={`h-9 sm:h-8 rounded px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
                    active
                      ? 'bg-white text-[#0B0B0D] shadow-xs'
                      : 'text-[#52525B] hover:text-[#0B0B0D]'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>

          <span className="hidden md:block h-5 w-px bg-[#E4E4E7]" aria-hidden="true" />

          {/* Explode Slider */}
          <label className="flex w-full sm:w-auto items-center justify-center gap-2 text-xs font-medium text-[#52525B] whitespace-nowrap shrink-0 py-0.5">
            <span>Explode</span>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(state.explode * 100)}
              disabled={!state.enabled3D}
              onChange={(e) => onUpdate({ explode: Number(e.target.value) / 100 })}
              className="kardon-slider flex-1 max-w-[160px] sm:flex-none sm:w-20 disabled:opacity-40"
              aria-label="Exploded view separation"
            />
            <span className="font-mono tabular-nums w-8 text-right text-[#0B0B0D]">
              {Math.round(state.explode * 100)}%
            </span>
          </label>

          {/* Wireframe Blueprint Toggle */}
          <button
            type="button"
            disabled={!state.enabled3D}
            onClick={() => onUpdate({ wireframe: !state.wireframe })}
            aria-pressed={state.wireframe}
            className={`inline-flex h-10 sm:h-9 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-40 ${
              state.wireframe
                ? 'border-[#DC2626] bg-[#FEF2F2] text-[#DC2626]'
                : 'border-[#E4E4E7] bg-white text-[#0B0B0D] hover:border-[#0B0B0D]'
            }`}
          >
            <Grid className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Wireframe</span>
          </button>
        </div>
      </div>
    </div>
  );
}
