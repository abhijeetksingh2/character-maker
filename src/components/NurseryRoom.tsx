import { useState } from 'react';
import {
  Feather,
  Heart,
  Moon,
  Sparkles,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { KITTENS, KittenProfile } from '../data/kittens';
import { KittenPortrait } from './KittenPortrait';

export interface KittenCareState {
  hunger: number;
  energy: number;
  grooming: number;
  bond: number;
  actionsCount: number;
  lastActionLabel: string;
}

interface NurseryRoomProps {
  activeKittenId: string;
  onSelectKitten: (id: string) => void;
  careMap: Record<string, KittenCareState>;
  onPerformAction: (
    kittenId: string,
    action: 'pet' | 'feed' | 'brush' | 'play' | 'nap',
  ) => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onInspectProfile: (kitten: KittenProfile) => void;
}

interface FloatingParticle {
  id: number;
  label: string;
  offsetX: number;
}

function getMeterStatus(value: number, labels: [string, string, string]): string {
  if (value >= 75) return labels[2];
  if (value >= 40) return labels[1];
  return labels[0];
}

export function NurseryRoom({
  activeKittenId,
  onSelectKitten,
  careMap,
  onPerformAction,
  soundEnabled,
  onToggleSound,
  onInspectProfile,
}: NurseryRoomProps) {
  const [bounceTick, setBounceTick] = useState(0);
  const [particles, setParticles] = useState<FloatingParticle[]>([]);

  const activeKitten =
    KITTENS.find((k) => k.id === activeKittenId) ?? KITTENS[0];
  const stats = careMap[activeKitten.id];

  const triggerFeedback = (label: string) => {
    setBounceTick((prev) => prev + 1);
    const id = Date.now() + Math.floor(Math.random() * 1000);
    const offsetX = Math.floor(Math.random() * 64) - 32;
    setParticles((prev) => [...prev.slice(-4), { id, label, offsetX }]);
    window.setTimeout(() => {
      setParticles((prev) => prev.filter((p) => p.id !== id));
    }, 900);
  };

  const handleAction = (
    action: 'pet' | 'feed' | 'brush' | 'play' | 'nap',
    feedbackLabel: string,
  ) => {
    onPerformAction(activeKitten.id, action);
    triggerFeedback(feedbackLabel);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-900/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">
            Interactive Companion Care
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            Daylight Nursery
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Tap {activeKitten.name} to pet and hear a soft purr, or use the care
            rituals below to build a bond.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={soundEnabled}
            className="inline-flex min-h-[40px] items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-slate-400" aria-hidden="true" />
            )}
            <span>Sound: {soundEnabled ? 'On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => onInspectProfile(activeKitten)}
            className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
          >
            Breed Dossier
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Roster Selector Rail */}
        <aside
          aria-label="Nursery kitten selector"
          className="lg:col-span-3"
        >
          <div className="rounded-2xl border border-slate-900/[0.08] bg-white p-3">
            <div className="px-2 pb-2 text-xs font-medium text-slate-500">
              Select Kitten ({KITTENS.length})
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-1">
              {KITTENS.map((kitten) => {
                const isSelected = kitten.id === activeKitten.id;
                const kStats = careMap[kitten.id];
                return (
                  <button
                    key={kitten.id}
                    type="button"
                    onClick={() => onSelectKitten(kitten.id)}
                    aria-pressed={isSelected}
                    className={`flex min-h-[56px] items-center gap-3 rounded-xl px-2.5 py-2 text-left transition-colors ${
                      isSelected
                        ? 'bg-[#0F766E]/[0.08] text-slate-900 ring-1 ring-[#0F766E]/40'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg p-1"
                      style={{ backgroundColor: kitten.studioTint }}
                    >
                      <img
                        src={kitten.image}
                        alt={kitten.name}
                        referrerPolicy="no-referrer"
                        className="h-full w-full object-contain"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-semibold">
                        {kitten.name}
                      </div>
                      <div className="truncate text-xs text-slate-500">
                        Bond{' '}
                        <span className="font-mono tabular-nums">
                          {kStats.bond}
                        </span>
                        %
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Interactive Stage + Care Controls */}
        <div className="space-y-6 lg:col-span-9">
          <div className="overflow-hidden rounded-2xl border border-slate-900/[0.08] bg-white">
            {/* Daylight Studio Stage */}
            <div
              className="relative flex min-h-[360px] flex-col items-center justify-end px-6 pb-8 pt-10 sm:min-h-[420px]"
              style={{
                background: `linear-gradient(180deg, ${activeKitten.studioTint} 0%, #FFFFFF 68%, #EFECE6 68.5%, #E6E0D5 100%)`,
              }}
            >
              {/* Subtle Architectural Window Backdrop */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-8 top-6 hidden h-44 w-32 grid-cols-2 gap-2 rounded-t-xl border border-slate-900/[0.07] bg-white/55 p-2 sm:grid"
              >
                <div className="rounded-tl-md bg-sky-50/70" />
                <div className="rounded-tr-md bg-sky-50/70" />
                <div className="bg-sky-50/50" />
                <div className="bg-sky-50/50" />
              </div>

              {/* Top Stage Metadata */}
              <div className="absolute left-6 top-6 z-20">
                <div className="text-xs text-slate-500">
                  {activeKitten.breed} · {activeKitten.energyProfile}
                </div>
                <h2 className="mt-0.5 text-2xl font-semibold text-slate-900">
                  {activeKitten.name}
                </h2>
                <p className="mt-0.5 text-xs text-slate-600">
                  {stats.lastActionLabel}
                </p>
              </div>

              {/* Floating Particles */}
              <div
                aria-live="polite"
                className="pointer-events-none relative z-20 h-6 w-full max-w-xs"
              >
                {particles.map((particle) => (
                  <span
                    key={particle.id}
                    className="animate-float-heart absolute left-1/2 top-0 inline-flex -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-lg bg-white/95 px-2.5 py-1 text-xs font-medium text-[#0F766E] shadow-sm"
                    style={{ marginLeft: `${particle.offsetX}px` }}
                  >
                    <Heart className="h-3 w-3 fill-[#0F766E]" aria-hidden="true" />
                    {particle.label}
                  </span>
                ))}
              </div>

              {/* Interactive Pettable Kitten */}
              <button
                type="button"
                onClick={() => handleAction('pet', 'Purr +4 Bond')}
                aria-label={`Pet ${activeKitten.name}`}
                className="group relative z-10 flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
              >
                <div
                  key={bounceTick}
                  className={bounceTick > 0 ? 'animate-kitten-happy' : ''}
                >
                  <KittenPortrait
                    src={activeKitten.image}
                    alt={`Pet ${activeKitten.name}`}
                    showPedestal={false}
                    className="h-[230px] w-[230px] sm:h-[270px] sm:w-[270px]"
                    imgClassName="transition-transform duration-200 group-hover:scale-[1.03]"
                  />
                </div>
                <span className="mt-2 rounded-lg bg-white/85 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm backdrop-blur-xs transition-colors group-hover:text-[#0F766E]">
                  Click {activeKitten.name} to pet
                </span>
              </button>
            </div>

            {/* 4 Care Action Buttons */}
            <div className="grid grid-cols-2 gap-3 border-t border-slate-900/[0.08] bg-white p-5 sm:grid-cols-4">
              <button
                type="button"
                onClick={() => handleAction('feed', 'Fed +22 Hunger')}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-[#0F766E]/40 hover:bg-[#0F766E]/[0.06]"
              >
                <Utensils className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>Feed Snack</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('brush', 'Brushed +24 Coat')}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-[#0F766E]/40 hover:bg-[#0F766E]/[0.06]"
              >
                <Sparkles className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>Brush Coat</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('play', 'Play +14 Bond')}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-[#0F766E]/40 hover:bg-[#0F766E]/[0.06]"
              >
                <Feather className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>Feather Wand</span>
              </button>

              <button
                type="button"
                onClick={() => handleAction('nap', 'Rested +28 Energy')}
                className="flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:border-[#0F766E]/40 hover:bg-[#0F766E]/[0.06]"
              >
                <Moon className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>Cozy Nap</span>
              </button>
            </div>
          </div>

          {/* Care Meters + Breed Care Note */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
            <div className="grid grid-cols-2 gap-4 rounded-2xl border border-slate-900/[0.08] bg-white p-6 md:col-span-7">
              {[
                {
                  label: 'Nourishment',
                  value: stats.hunger,
                  status: getMeterStatus(stats.hunger, [
                    'Hungry',
                    'Peckish',
                    'Satisfied',
                  ]),
                },
                {
                  label: 'Energy',
                  value: stats.energy,
                  status: getMeterStatus(stats.energy, [
                    'Sleepy',
                    'Steady',
                    'Lively',
                  ]),
                },
                {
                  label: 'Coat Grooming',
                  value: stats.grooming,
                  status: getMeterStatus(stats.grooming, [
                    'Needs Comb',
                    'Neat',
                    'Silky',
                  ]),
                },
                {
                  label: 'Companion Bond',
                  value: stats.bond,
                  status: getMeterStatus(stats.bond, [
                    'Warming Up',
                    'Friendly',
                    'Devoted',
                  ]),
                },
              ].map((meter) => (
                <div key={meter.label}>
                  <div className="flex items-baseline justify-between text-xs">
                    <span className="font-medium text-slate-700">
                      {meter.label}
                    </span>
                    <span className="font-mono tabular-nums text-slate-600">
                      {meter.value}/100 · {meter.status}
                    </span>
                  </div>
                  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                      style={{ width: `${meter.value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-col justify-between rounded-2xl border border-slate-900/[0.08] bg-white p-6 md:col-span-5">
              <div>
                <div className="text-xs font-medium text-[#0F766E]">
                  {activeKitten.breed} Care Note
                </div>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {activeKitten.careTip}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-slate-900/[0.07] pt-3 text-xs text-slate-500">
                <span>Favorite: {activeKitten.favoriteSnack}</span>
                <span className="font-mono tabular-nums">
                  {stats.actionsCount} interactions
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
