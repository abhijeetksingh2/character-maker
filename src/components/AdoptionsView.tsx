import { FormEvent, useState } from 'react';
import { Calendar, CheckCircle2, Trash2 } from 'lucide-react';
import { KITTENS, KittenProfile } from '../data/kittens';

export interface AdoptionReservation {
  id: string;
  kittenId: string;
  applicantName: string;
  applicantEmail: string;
  visitDate: string;
  homeType: string;
  notes: string;
  createdAt: string;
}

interface AdoptionsViewProps {
  preselectedKittenId: string;
  reservations: AdoptionReservation[];
  onCreateReservation: (reservation: Omit<AdoptionReservation, 'id' | 'createdAt'>) => void;
  onCancelReservation: (id: string) => void;
  onEnterNursery: (kitten: KittenProfile) => void;
}

export function AdoptionsView({
  preselectedKittenId,
  reservations,
  onCreateReservation,
  onCancelReservation,
  onEnterNursery,
}: AdoptionsViewProps) {
  const [kittenId, setKittenId] = useState(preselectedKittenId || KITTENS[0].id);
  const [applicantName, setApplicantName] = useState('');
  const [applicantEmail, setApplicantEmail] = useState('');
  const [visitDate, setVisitDate] = useState('2026-12-12');
  const [homeType, setHomeType] = useState('Quiet Apartment');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState('');

  const selectedKitten = KITTENS.find((k) => k.id === kittenId) ?? KITTENS[0];
  const alreadyReserved = reservations.some((r) => r.kittenId === kittenId);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmittedNotice('');

    if (!applicantName.trim() || !applicantEmail.trim() || !visitDate) {
      setFormError('Please enter your name, email address, and preferred visit date.');
      return;
    }
    if (alreadyReserved) {
      setFormError(`${selectedKitten.name} already has a confirmed visit in your log.`);
      return;
    }

    onCreateReservation({
      kittenId,
      applicantName: applicantName.trim(),
      applicantEmail: applicantEmail.trim(),
      visitDate,
      homeType,
      notes: notes.trim(),
    });

    setSubmittedNotice(
      `Visit reserved for ${selectedKitten.name} on ${visitDate}.`,
    );
    setNotes('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 pb-20 pt-8 sm:px-6 lg:px-8">
      <div className="border-b border-slate-900/[0.08] pb-6">
        <p className="text-xs font-medium text-[#0F766E]">
          Sanctuary Placement & Visit Log
        </p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight text-slate-900">
          Reserve a Kitten Visit
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Schedule a calm 45-minute meet-and-greet at the sanctuary and keep
          track of your reserved companions.
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Reservation Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-slate-900/[0.08] bg-white p-6 sm:p-8 lg:col-span-6"
        >
          <div className="flex items-center gap-4 rounded-xl bg-slate-50 p-4">
            <div
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl p-1"
              style={{ backgroundColor: selectedKitten.studioTint }}
            >
              <img
                src={selectedKitten.image}
                alt={selectedKitten.name}
                referrerPolicy="no-referrer"
                className="h-full w-full object-contain"
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs text-slate-500">
                {selectedKitten.breed} ·{' '}
                <span className="font-mono tabular-nums">
                  ${selectedKitten.adoptionFee}
                </span>
              </div>
              <div className="text-lg font-semibold text-slate-900">
                {selectedKitten.name}
              </div>
              <div className="truncate text-xs text-slate-600">
                {selectedKitten.coatDescription}
              </div>
            </div>
          </div>

          <div>
            <label
              htmlFor="kitten-select"
              className="block text-xs font-medium text-slate-700"
            >
              Choose Kitten
            </label>
            <select
              id="kitten-select"
              value={kittenId}
              onChange={(e) => {
                setKittenId(e.target.value);
                setFormError('');
              }}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
            >
              {KITTENS.map((kitten) => (
                <option key={kitten.id} value={kitten.id}>
                  {kitten.name} — {kitten.breed} (${kitten.adoptionFee})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="applicant-name"
                className="block text-xs font-medium text-slate-700"
              >
                Your Full Name
              </label>
              <input
                id="applicant-name"
                type="text"
                value={applicantName}
                onChange={(e) => setApplicantName(e.target.value)}
                placeholder="Clara Jensen"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="applicant-email"
                className="block text-xs font-medium text-slate-700"
              >
                Email Address
              </label>
              <input
                id="applicant-email"
                type="email"
                value={applicantEmail}
                onChange={(e) => setApplicantEmail(e.target.value)}
                placeholder="clara@example.com"
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="visit-date"
                className="block text-xs font-medium text-slate-700"
              >
                Preferred Visit Date
              </label>
              <input
                id="visit-date"
                type="date"
                value={visitDate}
                onChange={(e) => setVisitDate(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 font-mono text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="home-type"
                className="block text-xs font-medium text-slate-700"
              >
                Home Setting
              </label>
              <select
                id="home-type"
                value={homeType}
                onChange={(e) => setHomeType(e.target.value)}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:border-[#0F766E] focus:outline-none"
              >
                <option value="Quiet Apartment">Quiet Apartment</option>
                <option value="Sunlit Townhouse">Sunlit Townhouse</option>
                <option value="Family Home">Family Home</option>
                <option value="Studio Loft">Studio Loft</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="visit-notes"
              className="block text-xs font-medium text-slate-700"
            >
              Notes for Caregivers (Optional)
            </label>
            <textarea
              id="visit-notes"
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Other pets at home, allergies, or preferred afternoon time..."
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#0F766E] focus:outline-none"
            />
          </div>

          {formError && (
            <p role="alert" className="text-xs font-medium text-rose-700">
              {formError}
            </p>
          )}

          {submittedNotice && (
            <div className="flex items-center gap-2 rounded-xl bg-[#0F766E]/[0.08] px-3.5 py-2.5 text-xs font-medium text-[#0F766E]">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submittedNotice}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={alreadyReserved}
            className={`min-h-[44px] w-full rounded-xl px-5 py-2.5 text-sm font-medium text-white transition-colors ${
              alreadyReserved
                ? 'cursor-not-allowed bg-slate-400'
                : 'bg-[#0F766E] hover:bg-[#115E59]'
            }`}
          >
            {alreadyReserved
              ? `${selectedKitten.name} Already Reserved`
              : `Confirm Visit for ${selectedKitten.name}`}
          </button>
        </form>

        {/* Reservations List */}
        <div className="space-y-4 lg:col-span-6">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-slate-900">
              Your Confirmed Visits
            </h2>
            <span className="font-mono text-xs tabular-nums text-slate-500">
              {reservations.length} active
            </span>
          </div>

          {reservations.length === 0 ? (
            <div className="rounded-2xl border border-slate-900/[0.08] bg-white p-10 text-center">
              <Calendar
                className="mx-auto h-8 w-8 text-slate-400"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-medium text-slate-900">
                No sanctuary visits scheduled yet
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Choose a kitten on the left to reserve a quiet meet-and-greet
                appointment.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reservations.map((res) => {
                const kitten =
                  KITTENS.find((k) => k.id === res.kittenId) ?? KITTENS[0];
                return (
                  <article
                    key={res.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-900/[0.08] bg-white p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div
                        className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl p-1.5"
                        style={{ backgroundColor: kitten.studioTint }}
                      >
                        <img
                          src={kitten.image}
                          alt={kitten.name}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-contain"
                        />
                      </div>

                      <div>
                        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono tabular-nums text-[#0F766E]">
                            {res.id}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono tabular-nums">
                            {res.visitDate}
                          </span>
                        </div>
                        <h3 className="mt-1 text-lg font-semibold text-slate-900">
                          {kitten.name} · {kitten.breed}
                        </h3>
                        <p className="mt-0.5 text-xs text-slate-600">
                          {res.applicantName} · {res.homeType}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                      <button
                        type="button"
                        onClick={() => onEnterNursery(kitten)}
                        className="min-h-[38px] whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                      >
                        Visit in Nursery
                      </button>
                      <button
                        type="button"
                        onClick={() => onCancelReservation(res.id)}
                        aria-label={`Cancel reservation for ${kitten.name}`}
                        className="inline-flex min-h-[38px] items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-500 hover:bg-rose-50 hover:text-rose-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
