import { useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { KITTENS, KittenProfile } from '../data/kittens';
import { KittenPortrait } from './KittenPortrait';

interface MatchmakerViewProps {
  onEnterNursery: (kitten: KittenProfile) => void;
  onReserveAdoption: (kitten: KittenProfile) => void;
  onInspectProfile: (kitten: KittenProfile) => void;
}

interface MatchAnswers {
  space: 'apartment' | 'house';
  activity: 'quiet' | 'moderate' | 'lively';
  grooming: 'low' | 'medium' | 'high';
  vibe: 'lap' | 'curious' | 'social';
}

const DEFAULT_ANSWERS: MatchAnswers = {
  space: 'apartment',
  activity: 'moderate',
  grooming: 'low',
  vibe: 'lap',
};

function scoreKittenMatch(kitten: KittenProfile, answers: MatchAnswers) {
  let score = 40;
  const reasons: string[] = [];

  if (kitten.idealHome.space === 'any' || kitten.idealHome.space === answers.space) {
    score += 15;
    reasons.push(
      answers.space === 'apartment'
        ? 'Comfortable in compact apartment spaces'
        : 'Enjoys room to explore a larger home',
    );
  }

  if (kitten.idealHome.activity === answers.activity) {
    score += 20;
    reasons.push(`Matches your ${answers.activity} daily household pace`);
  } else if (
    kitten.idealHome.activity === 'moderate' ||
    answers.activity === 'moderate'
  ) {
    score += 10;
  }

  if (kitten.idealHome.grooming === answers.grooming) {
    score += 15;
    reasons.push(
      answers.grooming === 'high'
        ? 'Rewards dedicated daily brushing rituals'
        : 'Low-maintenance coat routine',
    );
  } else if (
    answers.grooming === 'high' &&
    kitten.idealHome.grooming !== 'high'
  ) {
    score += 8;
  }

  if (kitten.idealHome.vibe === answers.vibe) {
    score += 10;
    reasons.push(
      answers.vibe === 'lap'
        ? 'Loves calm lap companionship'
        : answers.vibe === 'curious'
          ? 'Curious observer and puzzle solver'
          : 'Social, expressive daily companion',
    );
  }

  return {
    kitten,
    score: Math.min(99, score),
    reasons: reasons.slice(0, 3),
  };
}

export function MatchmakerView({
  onEnterNursery,
  onReserveAdoption,
  onInspectProfile,
}: MatchmakerViewProps) {
  const [answers, setAnswers] = useState<MatchAnswers>(DEFAULT_ANSWERS);

  const rankedMatches = useMemo(() => {
    return KITTENS.map((kitten) => scoreKittenMatch(kitten, answers)).sort(
      (a, b) => b.score - a.score,
    );
  }, [answers]);

  const topMatch = rankedMatches[0];
  const runnersUp = rankedMatches.slice(1, 4);

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 border-b border-slate-900/[0.08] pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-medium text-[#0F766E]">
            Live Compatibility Engine
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
            Kitten Matchmaker
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Adjust your home preferences on the left to rank our seven breeds
            by temperament, grooming needs, and energy fit.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setAnswers(DEFAULT_ANSWERS)}
          className="inline-flex min-h-[40px] shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Reset Preferences</span>
        </button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: 4 Interactive Preference Groups */}
        <div className="space-y-6 rounded-2xl border border-slate-900/[0.08] bg-white p-6 sm:p-7 lg:col-span-5">
          {/* 1. Living Space */}
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              1. Home Environment
            </h2>
            <div className="mt-2.5 grid grid-cols-2 gap-2.5">
              {[
                { id: 'apartment' as const, label: 'Apartment or Loft' },
                { id: 'house' as const, label: 'Multi-Room House' },
              ].map((opt) => {
                const active = answers.space === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, space: opt.id }))}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/[0.07] text-[#0F766E]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Household Pace */}
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              2. Daily Household Energy
            </h2>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[
                { id: 'quiet' as const, label: 'Calm & Quiet' },
                { id: 'moderate' as const, label: 'Balanced' },
                { id: 'lively' as const, label: 'Lively & Active' },
              ].map((opt) => {
                const active = answers.activity === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers((a) => ({ ...a, activity: opt.id }))
                    }
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-center text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/[0.07] text-[#0F766E]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Grooming Routine */}
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              3. Brushing & Coat Care Time
            </h2>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              {[
                { id: 'low' as const, label: 'Quick Weekly' },
                { id: 'medium' as const, label: 'Twice Weekly' },
                { id: 'high' as const, label: 'Daily Ritual' },
              ].map((opt) => {
                const active = answers.grooming === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setAnswers((a) => ({ ...a, grooming: opt.id }))
                    }
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-center text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/[0.07] text-[#0F766E]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Ideal Companion Vibe */}
          <div>
            <h2 className="text-sm font-semibold text-slate-900">
              4. Companion Personality
            </h2>
            <div className="mt-2.5 grid grid-cols-1 gap-2">
              {[
                {
                  id: 'lap' as const,
                  label: 'Gentle Lap Companion — quiet purrs & desk naps',
                },
                {
                  id: 'curious' as const,
                  label: 'Curious Explorer — puzzle toys & window watching',
                },
                {
                  id: 'social' as const,
                  label: 'Chatty Socialite — greets guests & follows along',
                },
              ].map((opt) => {
                const active = answers.vibe === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, vibe: opt.id }))}
                    aria-pressed={active}
                    className={`min-h-[44px] rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-[#0F766E] bg-[#0F766E]/[0.07] text-[#0F766E]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Top Match Spotlight + Runner-Ups */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-900/[0.08] bg-white">
            <div className="grid grid-cols-1 items-center sm:grid-cols-12">
              <div
                className="flex h-64 items-center justify-center p-6 sm:col-span-5 sm:h-full"
                style={{
                  background: `radial-gradient(circle at 50% 45%, #FFFFFF 0%, ${topMatch.kitten.studioTint} 78%)`,
                }}
              >
                <KittenPortrait
                  src={topMatch.kitten.image}
                  alt={topMatch.kitten.name}
                  showPedestal={false}
                  className="h-52 w-full"
                />
              </div>

              <div className="p-6 sm:col-span-7 sm:p-7">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#0F766E]">
                    Best Sanctuary Match
                  </span>
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    {topMatch.score}% fit
                  </span>
                </div>

                <h2 className="mt-2 text-2xl font-semibold text-slate-900">
                  {topMatch.kitten.name} · {topMatch.kitten.breed}
                </h2>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                  {topMatch.kitten.biography}
                </p>

                <ul className="mt-4 space-y-1.5 border-t border-slate-900/[0.07] pt-4">
                  {topMatch.reasons.map((reason) => (
                    <li
                      key={reason}
                      className="flex items-center gap-2 text-xs text-slate-700"
                    >
                      <Check
                        className="h-3.5 w-3.5 shrink-0 text-[#0F766E]"
                        aria-hidden="true"
                      />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onEnterNursery(topMatch.kitten)}
                    className="min-h-[40px] whitespace-nowrap rounded-lg bg-[#0F766E] px-4 py-2 text-xs font-medium text-white hover:bg-[#115E59]"
                  >
                    Visit in Nursery
                  </button>
                  <button
                    type="button"
                    onClick={() => onReserveAdoption(topMatch.kitten)}
                    className="min-h-[40px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50"
                  >
                    Reserve Visit
                  </button>
                  <button
                    type="button"
                    onClick={() => onInspectProfile(topMatch.kitten)}
                    className="min-h-[40px] whitespace-nowrap px-2 py-2 text-xs font-medium text-slate-600 hover:text-slate-900"
                  >
                    Full Dossier
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Close Contenders */}
          <div className="rounded-2xl border border-slate-900/[0.08] bg-white p-6">
            <h3 className="text-sm font-semibold text-slate-900">
              Also Great Fits
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {runnersUp.map(({ kitten, score }) => (
                <button
                  key={kitten.id}
                  type="button"
                  onClick={() => onInspectProfile(kitten)}
                  className="flex items-center gap-3 rounded-xl border border-slate-200 p-3 text-left transition-colors hover:border-slate-300 hover:bg-slate-50"
                >
                  <div
                    className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg p-1"
                    style={{ backgroundColor: kitten.studioTint }}
                  >
                    <img
                      src={kitten.image}
                      alt={kitten.name}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-contain"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-sm font-semibold text-slate-900">
                      {kitten.name}
                    </div>
                    <div className="truncate text-xs text-slate-500">
                      {kitten.breed}
                    </div>
                    <div className="mt-0.5 font-mono text-xs font-medium tabular-nums text-[#0F766E]">
                      {score}% fit
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
