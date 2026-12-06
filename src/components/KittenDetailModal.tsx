import { useEffect } from 'react';
import { Volume2, X } from 'lucide-react';
import { KittenProfile } from '../data/kittens';
import { KittenPortrait } from './KittenPortrait';

interface KittenDetailModalProps {
  kitten: KittenProfile | null;
  onClose: () => void;
  onEnterNursery: (kitten: KittenProfile) => void;
  onReserveAdoption: (kitten: KittenProfile) => void;
  onPlayChirp: () => void;
  isAdopted: boolean;
}

const TRAIT_ROWS: { key: keyof KittenProfile['traits']; label: string }[] = [
  { key: 'affection', label: 'Affection' },
  { key: 'playfulness', label: 'Playfulness' },
  { key: 'adaptability', label: 'Adaptability' },
  { key: 'groomingNeed', label: 'Grooming Need' },
  { key: 'vocalness', label: 'Vocal Expression' },
];

export function KittenDetailModal({
  kitten,
  onClose,
  onEnterNursery,
  onReserveAdoption,
  onPlayChirp,
  isAdopted,
}: KittenDetailModalProps) {
  useEffect(() => {
    if (!kitten) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [kitten, onClose]);

  if (!kitten) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/55 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kitten-modal-title"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-2xl border border-slate-900/[0.1] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close kitten dossier"
          className="absolute right-4 top-4 z-20 flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white/90 text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Left Studio Portrait Column */}
          <div
            className="flex flex-col items-center justify-between p-8 md:col-span-5"
            style={{
              background: `radial-gradient(circle at 50% 42%, #FFFFFF 0%, ${kitten.studioTint} 78%)`,
            }}
          >
            <div className="w-full text-xs font-medium text-slate-500">
              {kitten.origin} · {kitten.coatCategory}
            </div>

            <KittenPortrait
              src={kitten.image}
              alt={`${kitten.name} the ${kitten.breed}`}
              studioTint={kitten.studioTint}
              pedestalAccent={kitten.pedestalAccent}
              showPedestal={false}
              className="my-6 h-64 w-full sm:h-72"
              imgClassName="max-h-full max-w-full"
            />

            <button
              type="button"
              onClick={onPlayChirp}
              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-300 bg-white/90 px-4 py-2 text-xs font-medium text-slate-800 transition-colors hover:bg-white"
            >
              <Volume2 className="h-4 w-4 text-[#0F766E]" aria-hidden="true" />
              <span>Hear {kitten.name} Chirp</span>
            </button>
          </div>

          {/* Right Dossier Column */}
          <div className="flex flex-col justify-between p-7 sm:p-8 md:col-span-7">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span>{kitten.breed}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {kitten.ageWeeks} weeks old
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {kitten.weightGrams} g
                </span>
              </div>

              <h2
                id="kitten-modal-title"
                className="mt-2 text-3xl font-semibold text-slate-900"
              >
                {kitten.name}
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                {kitten.biography}
              </p>

              {/* Coat & Favorites */}
              <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-slate-900/[0.08] py-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-slate-500">Coat & Eyes</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {kitten.coatDescription} · {kitten.eyeColor}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-500">Favorite Rituals</dt>
                  <dd className="mt-0.5 font-medium text-slate-900">
                    {kitten.favoriteToy} · {kitten.favoriteSnack}
                  </dd>
                </div>
              </dl>

              {/* Temperament Breakdown */}
              <div className="mt-6">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Temperament Profile
                </h3>
                <div className="mt-3 space-y-2.5">
                  {TRAIT_ROWS.map((trait) => {
                    const value = kitten.traits[trait.key];
                    return (
                      <div key={trait.key} className="grid grid-cols-12 items-center gap-3">
                        <span className="col-span-5 text-xs font-medium text-slate-700">
                          {trait.label}
                        </span>
                        <div className="col-span-5 h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-[#0F766E] transition-all duration-300"
                            style={{ width: `${value}%` }}
                          />
                        </div>
                        <span className="col-span-2 text-right font-mono text-xs tabular-nums text-slate-600">
                          {value}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <p className="mt-5 rounded-xl bg-slate-50 p-3.5 text-xs leading-relaxed text-slate-600">
                <strong className="font-semibold text-slate-900">
                  Care Guidance:
                </strong>{' '}
                {kitten.careTip}
              </p>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-slate-900/[0.08] pt-5">
              <div>
                <div className="text-xs text-slate-500">Adoption Fee</div>
                <div className="font-mono text-lg font-semibold tabular-nums text-slate-900">
                  {isAdopted ? 'Reserved' : `$${kitten.adoptionFee}`}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onEnterNursery(kitten);
                  }}
                  className="min-h-[42px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-800 hover:bg-slate-50"
                >
                  Open in Nursery
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onReserveAdoption(kitten);
                  }}
                  disabled={isAdopted}
                  className={`min-h-[42px] whitespace-nowrap rounded-lg px-5 py-2 text-sm font-medium text-white transition-colors ${
                    isAdopted
                      ? 'cursor-not-allowed bg-slate-400'
                      : 'bg-[#0F766E] hover:bg-[#115E59]'
                  }`}
                >
                  {isAdopted ? 'Already Reserved' : 'Reserve Adoption'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
