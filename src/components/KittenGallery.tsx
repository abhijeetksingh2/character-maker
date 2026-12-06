import { useMemo, useState } from 'react';
import { ArrowRight, Search, Sparkles } from 'lucide-react';
import { KITTENS, KittenProfile } from '../data/kittens';
import { KittenPortrait } from './KittenPortrait';

interface KittenGalleryProps {
  onSelectKitten: (kitten: KittenProfile) => void;
  onEnterNursery: (kitten: KittenProfile) => void;
  onOpenMatchmaker: () => void;
  adoptedIds: string[];
}

type FilterOption = 'All' | 'Short Coat' | 'Long & Plush' | 'Calm' | 'Playful';

const FILTER_OPTIONS: FilterOption[] = [
  'All',
  'Short Coat',
  'Long & Plush',
  'Calm',
  'Playful',
];

export function KittenGallery({
  onSelectKitten,
  onEnterNursery,
  onOpenMatchmaker,
  adoptedIds,
}: KittenGalleryProps) {
  const [featuredId, setFeaturedId] = useState<string>(KITTENS[0].id);
  const [filter, setFilter] = useState<FilterOption>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const featuredKitten = useMemo(
    () => KITTENS.find((k) => k.id === featuredId) ?? KITTENS[0],
    [featuredId],
  );

  const filteredKittens = useMemo(() => {
    return KITTENS.filter((kitten) => {
      const matchesFilter =
        filter === 'All' ||
        kitten.coatCategory === filter ||
        kitten.energyProfile === filter;
      const q = searchQuery.trim().toLowerCase();
      const matchesQuery =
        !q ||
        kitten.name.toLowerCase().includes(q) ||
        kitten.breed.toLowerCase().includes(q) ||
        kitten.coatDescription.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, searchQuery]);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8 lg:pt-12">
      {/* Hero 2-column balanced showcase split */}
      <section className="grid grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-900/[0.08] bg-white p-7 sm:p-10 lg:col-span-6">
          <div>
            <p className="text-xs font-medium tracking-wide text-[#0F766E]">
              Hand-Raised Sanctuary · 7 Companion Breeds
            </p>
            <h1 className="mt-4 max-w-xl text-balance text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
              Meet seven gentle kittens raised for calm, joyful homes.
            </h1>
            <p className="mt-5 max-w-prose text-base leading-relaxed text-slate-600">
              Explore studio portraits, test coat care and play routines inside the
              daylight nursery, or answer four quick questions to find the breed
              that matches your living space.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onEnterNursery(featuredKitten)}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg bg-[#0F766E] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <span>Care for {featuredKitten.name}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenMatchmaker}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-800 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
              >
                <Sparkles className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
                <span>Find Your Match</span>
              </button>
            </div>
          </div>

          {/* Thumbnail breed selector strip */}
          <div className="mt-10 border-t border-slate-900/[0.07] pt-6">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Select Spotlight Kitten</span>
              <span className="font-mono tabular-nums">
                {KITTENS.findIndex((k) => k.id === featuredKitten.id) + 1} /{' '}
                {KITTENS.length}
              </span>
            </div>
            <div className="mt-3 grid grid-cols-7 gap-2">
              {KITTENS.map((kitten) => {
                const isSelected = kitten.id === featuredKitten.id;
                return (
                  <button
                    key={kitten.id}
                    type="button"
                    onClick={() => setFeaturedId(kitten.id)}
                    aria-label={`Spotlight ${kitten.name} the ${kitten.breed}`}
                    aria-pressed={isSelected}
                    className={`group relative aspect-square overflow-hidden rounded-xl border p-1 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E] ${
                      isSelected
                        ? 'border-[#0F766E] bg-[#0F766E]/[0.06] ring-1 ring-[#0F766E]'
                        : 'border-slate-200 bg-slate-50 hover:border-slate-300'
                    }`}
                  >
                    <img
                      src={kitten.image}
                      alt={kitten.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain transition-transform duration-200 group-hover:scale-105"
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Spotlight Stage */}
        <div className="flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-900/[0.08] bg-white lg:col-span-6">
          <div
            className="relative flex min-h-[340px] flex-1 items-center justify-center p-8 sm:min-h-[400px]"
            style={{
              background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${featuredKitten.studioTint} 78%)`,
            }}
          >
            <KittenPortrait
              src={featuredKitten.image}
              alt={`${featuredKitten.name} — ${featuredKitten.breed}`}
              studioTint={featuredKitten.studioTint}
              pedestalAccent={featuredKitten.pedestalAccent}
              showPedestal={false}
              className="h-[290px] w-full sm:h-[340px]"
              imgClassName="animate-kitten-breathe max-h-[310px] transition-transform duration-300"
            />
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-900/[0.07] bg-white px-7 py-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{featuredKitten.breed}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {featuredKitten.ageWeeks} wks
                </span>
                <span aria-hidden="true">·</span>
                <span>{featuredKitten.eyeColor} eyes</span>
              </div>
              <h2 className="mt-1 text-xl font-semibold text-slate-900">
                {featuredKitten.name}
              </h2>
              <p className="mt-0.5 text-sm text-slate-600">
                {featuredKitten.tagline}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onSelectKitten(featuredKitten)}
              className="min-h-[42px] shrink-0 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              Inspect Dossier
            </button>
          </div>
        </div>
      </section>

      {/* Full-width 4-metric sanctuary strip */}
      <section
        aria-label="Sanctuary overview"
        className="mt-8 grid grid-cols-2 divide-y divide-slate-900/[0.07] rounded-2xl border border-slate-900/[0.08] bg-white sm:grid-cols-4 sm:divide-x sm:divide-y-0"
      >
        <div className="p-6">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            07
          </div>
          <div className="mt-1 text-sm text-slate-600">Studio Kitten Breeds</div>
        </div>
        <div className="p-6">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            9–12 wks
          </div>
          <div className="mt-1 text-sm text-slate-600">Socialization Window</div>
        </div>
        <div className="p-6">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            100%
          </div>
          <div className="mt-1 text-sm text-slate-600">
            Veterinary Health Checked
          </div>
        </div>
        <div className="p-6">
          <div className="font-mono text-2xl font-semibold tabular-nums text-slate-900">
            {adoptedIds.length} / 7
          </div>
          <div className="mt-1 text-sm text-slate-600">
            Reserved in Your Care Log
          </div>
        </div>
      </section>

      {/* Gallery Header + Filter Toolbar */}
      <section className="mt-14" aria-labelledby="gallery-heading">
        <div className="flex flex-col gap-4 border-b border-slate-900/[0.08] pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2
              id="gallery-heading"
              className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl"
            >
              Sanctuary Roster
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Select any kitten to inspect temperament traits, brush their coat,
              or prepare an adoption visit.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div
              role="group"
              aria-label="Filter kittens"
              className="flex flex-wrap items-center gap-1 rounded-xl bg-slate-200/70 p-1"
            >
              {FILTER_OPTIONS.map((option) => {
                const active = filter === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setFilter(option)}
                    className={`min-h-[36px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search name or breed..."
                aria-label="Search kittens by name or breed"
                className="h-[42px] w-full rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none sm:w-56"
              />
            </div>
          </div>
        </div>

        {/* Kitten Cards Grid */}
        {filteredKittens.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-slate-900/[0.08] bg-white p-12 text-center">
            <p className="text-base font-medium text-slate-900">
              No kittens match that filter.
            </p>
            <p className="mt-1 text-sm text-slate-600">
              Clear your search or switch back to all seven sanctuary kittens.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilter('All');
                setSearchQuery('');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white hover:bg-[#115E59]"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredKittens.map((kitten) => {
              const isAdopted = adoptedIds.includes(kitten.id);
              return (
                <article
                  key={kitten.id}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-900/[0.08] bg-white transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-[0_12px_30px_rgba(15,23,42,0.06)]"
                >
                  <button
                    type="button"
                    onClick={() => onSelectKitten(kitten)}
                    className="relative aspect-[4/3] w-full overflow-hidden text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#0F766E]"
                  >
                    <KittenPortrait
                      src={kitten.image}
                      alt={`${kitten.name} the ${kitten.breed}`}
                      studioTint={kitten.studioTint}
                      pedestalAccent={kitten.pedestalAccent}
                      className="h-full w-full p-5"
                      imgClassName="h-full w-full transition-transform duration-300 group-hover:scale-[1.04]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-6">
                    <div>
                      <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          {kitten.breed} · {kitten.energyProfile}
                        </span>
                        <span className="font-mono tabular-nums">
                          {kitten.ageWeeks} wks
                        </span>
                      </div>

                      <div className="mt-2 flex items-baseline justify-between gap-3">
                        <h3 className="text-xl font-semibold text-slate-900">
                          {kitten.name}
                        </h3>
                        <span className="font-mono text-sm font-medium tabular-nums text-slate-700">
                          {isAdopted ? 'Reserved' : `$${kitten.adoptionFee}`}
                        </span>
                      </div>

                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        {kitten.tagline}
                      </p>
                    </div>

                    <div className="mt-6 flex items-center gap-3 border-t border-slate-900/[0.07] pt-4">
                      <button
                        type="button"
                        onClick={() => onSelectKitten(kitten)}
                        className="min-h-[40px] flex-1 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
                      >
                        View Profile
                      </button>
                      <button
                        type="button"
                        onClick={() => onEnterNursery(kitten)}
                        className="min-h-[40px] flex-1 whitespace-nowrap rounded-lg bg-[#0F766E] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#115E59]"
                      >
                        Play in Nursery
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
