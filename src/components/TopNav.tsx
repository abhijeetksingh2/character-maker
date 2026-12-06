export type AppScreen = 'gallery' | 'nursery' | 'matchmaker' | 'adoptions';

interface TopNavProps {
  activeScreen: AppScreen;
  onNavigate: (screen: AppScreen) => void;
  adoptedCount: number;
  onOpenQuickReserve: () => void;
}

const NAV_ITEMS: { id: AppScreen; label: string }[] = [
  { id: 'gallery', label: 'Kittens' },
  { id: 'nursery', label: 'Nursery' },
  { id: 'matchmaker', label: 'Matchmaker' },
  { id: 'adoptions', label: 'Adoptions' },
];

export function TopNav({
  activeScreen,
  onNavigate,
  adoptedCount,
  onOpenQuickReserve,
}: TopNavProps) {
  return (
    <>
      <header className="sticky top-0 z-30 border-b border-slate-900/[0.08] bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => onNavigate('gallery')}
            className="font-display shrink-0 whitespace-nowrap text-xl font-bold tracking-tight text-slate-900 transition-opacity hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E]"
          >
            Whisker Studio
          </button>

          {/* Zone 2: 4 single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {NAV_ITEMS.map((item) => {
              const isActive = activeScreen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onNavigate(item.id)}
                  className={`relative shrink-0 whitespace-nowrap py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0F766E] ${
                    isActive
                      ? 'text-[#0F766E]'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>
                    {item.label}
                    {item.id === 'adoptions' && adoptedCount > 0 ? (
                      <span className="ml-1.5 font-mono text-xs tabular-nums text-slate-500">
                        ({adoptedCount})
                      </span>
                    ) : null}
                  </span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 bottom-0 h-0.5 bg-[#0F766E]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={onOpenQuickReserve}
              className="inline-flex min-h-[40px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#0F766E] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#115E59] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F766E]"
            >
              Reserve Visit
            </button>
          </div>
        </div>
      </header>

      {/* Mobile bottom tab bar keeping aggregate sticky height compact */}
      <nav
        aria-label="Mobile navigation"
        className="fixed inset-x-0 bottom-0 z-30 grid h-14 grid-cols-4 border-t border-slate-900/[0.08] bg-white/95 backdrop-blur-md md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const isActive = activeScreen === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`flex min-h-[44px] items-center justify-center whitespace-nowrap px-2 text-xs font-medium transition-colors ${
                isActive ? 'text-[#0F766E]' : 'text-slate-600'
              }`}
            >
              {item.label}
              {item.id === 'adoptions' && adoptedCount > 0
                ? ` (${adoptedCount})`
                : ''}
            </button>
          );
        })}
      </nav>
    </>
  );
}
