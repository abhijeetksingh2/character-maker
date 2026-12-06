import { useCallback, useEffect, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Columns2,
  Download,
  LayoutGrid,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  SlidersHorizontal,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  ALL_CHARACTERS,
  AnimationName,
  CharacterCategory,
  CharacterEntry,
  CharacterId,
  DOG_ANIMATION_LIST,
  DOG_CHARACTERS,
  DogCharacterId,
  FLOOFIE_ANIMATION_LIST,
  FLOOFIE_CHARACTERS,
  FloofieCharacterId,
  KITTEN_ANIMATION_LIST,
  KITTEN_CHARACTERS,
  KittenCharacterId,
} from '../three/registry';
import { downloadCharacterGLBBuffer } from '../three/glb/buildCharacterGLB';
import {
  CameraPreset,
  CameraRequest,
  LightingMood,
  Viewer3DCanvas,
} from './Viewer3DCanvas';

const CAMERA_BUTTONS: { id: CameraPreset; label: string }[] = [
  { id: 'hero', label: '3/4' },
  { id: 'front', label: 'Front' },
  { id: 'back', label: 'Back' },
  { id: 'left', label: 'Left' },
  { id: 'right', label: 'Right' },
];

const SPEED_OPTIONS = [0.5, 1, 1.5];

const LIGHTING_OPTIONS: { id: LightingMood; label: string }[] = [
  { id: 'studio', label: 'Studio' },
  { id: 'bright', label: 'Bright' },
  { id: 'warm', label: 'Warm' },
];

interface IndividualCharacterSettings {
  animation: AnimationName;
  playbackSpeed: number;
  autoRotate: boolean;
  lightingMood: LightingMood;
}

const DEFAULT_CHAR_SETTINGS: IndividualCharacterSettings = {
  animation: 'Idle',
  playbackSpeed: 1,
  autoRotate: false,
  lightingMood: 'studio',
};

function getShortLabel(char: CharacterEntry): string {
  if (char.category === 'kittens') {
    return char.name.replace(' Kitten', '');
  }
  if (char.category === 'floofies') {
    return char.name.replace(' Floofie', '');
  }
  if (char.id === 'cavalier') {
    return 'Cavalier';
  }
  return char.name;
}

export function CharacterStudio() {
  const [activeCategory, setActiveCategory] =
    useState<CharacterCategory>('kittens');
  const [selectedKittenId, setSelectedKittenId] =
    useState<KittenCharacterId>('orange-tabby');
  const [selectedFloofieId, setSelectedFloofieId] =
    useState<FloofieCharacterId>('pink-floofie');
  const [selectedDogId, setSelectedDogId] =
    useState<DogCharacterId>('pomeranian');

  const [settingsByChar, setSettingsByChar] = useState<
    Partial<Record<CharacterId, IndividualCharacterSettings>>
  >({});

  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [showReference, setShowReference] = useState<boolean>(true);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [showSelectionScreen, setShowSelectionScreen] = useState<boolean>(false);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [glbCache, setGlbCache] = useState<Partial<Record<CharacterId, ArrayBuffer>>>(
    {},
  );
  const [cameraRequest, setCameraRequest] = useState<CameraRequest>({
    preset: 'hero',
    nonce: 0,
  });

  const selectedId: CharacterId =
    activeCategory === 'kittens'
      ? selectedKittenId
      : activeCategory === 'floofies'
        ? selectedFloofieId
        : selectedDogId;

  const categoryCharacters =
    activeCategory === 'kittens'
      ? KITTEN_CHARACTERS
      : activeCategory === 'floofies'
        ? FLOOFIE_CHARACTERS
        : DOG_CHARACTERS;

  const activeCharacter: CharacterEntry =
    ALL_CHARACTERS.find((c) => c.id === selectedId) ?? KITTEN_CHARACTERS[0];

  const charSettings: IndividualCharacterSettings =
    settingsByChar[selectedId] ?? DEFAULT_CHAR_SETTINGS;

  const animationList =
    activeCategory === 'kittens'
      ? KITTEN_ANIMATION_LIST
      : activeCategory === 'floofies'
        ? FLOOFIE_ANIMATION_LIST
        : DOG_ANIMATION_LIST;

  const activeAnimation: AnimationName = animationList.some(
    (a) => a.id === charSettings.animation,
  )
    ? charSettings.animation
    : 'Idle';

  const updateActiveCharSettings = useCallback(
    (patch: Partial<IndividualCharacterSettings>) => {
      setSettingsByChar((prev) => ({
        ...prev,
        [selectedId]: {
          ...(prev[selectedId] ?? DEFAULT_CHAR_SETTINGS),
          ...patch,
        },
      }));
    },
    [selectedId],
  );

  const handleSelectCharacter = (char: CharacterEntry) => {
    setActiveCategory(char.category);
    if (char.category === 'kittens') {
      setSelectedKittenId(char.id as KittenCharacterId);
    } else if (char.category === 'floofies') {
      setSelectedFloofieId(char.id as FloofieCharacterId);
    } else {
      setSelectedDogId(char.id as DogCharacterId);
    }
    setShowSelectionScreen(false);
    setIsPlaying(true);
  };

  const handleSelectCategory = (category: CharacterCategory) => {
    setActiveCategory(category);
    setIsPlaying(true);
  };

  const handleGLBReady = useCallback(
    (charId: CharacterId, buffer: ArrayBuffer) => {
      setGlbCache((prev) => ({ ...prev, [charId]: buffer }));
    },
    [],
  );

  const triggerPreset = (preset: CameraPreset) => {
    setCameraRequest((prev) => ({ preset, nonce: prev.nonce + 1 }));
  };

  const triggerZoom = (zoomDelta: number) => {
    setCameraRequest((prev) => ({
      preset: prev.preset,
      zoomDelta,
      nonce: prev.nonce + 1,
    }));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape' && showSelectionScreen) {
        setShowSelectionScreen(false);
      } else if (e.key === ' ' && !showSelectionScreen) {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showSelectionScreen]);

  const activeGlbBuffer = glbCache[activeCharacter.id];
  const categoryTotal = categoryCharacters.length;

  const categoryTitle =
    activeCategory === 'kittens'
      ? 'Kittens'
      : activeCategory === 'floofies'
        ? 'Floofies'
        : 'Dogs';

  return (
    <div className="flex h-screen w-screen flex-col overflow-hidden bg-[#F5F1EB] text-slate-900">
      {/* Top 3-Zone Header Bar */}
      <header className="z-20 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-slate-900/[0.08] bg-white px-4 sm:px-5">
        <div className="flex shrink-0 items-center gap-3">
          <span className="font-display whitespace-nowrap text-base font-bold tracking-tight text-slate-900 sm:text-lg">
            Whisker Studio 3D
          </span>

          {/* Three Category Tabs: Kittens (7), Floofies (8), Dogs (7) */}
          <div
            role="tablist"
            aria-label="Character categories"
            className="flex items-center rounded-lg bg-slate-100 p-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'kittens'}
              onClick={() => handleSelectCategory('kittens')}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeCategory === 'kittens'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Kittens (7)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'floofies'}
              onClick={() => handleSelectCategory('floofies')}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeCategory === 'floofies'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Floofies (8)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeCategory === 'dogs'}
              onClick={() => handleSelectCategory('dogs')}
              className={`whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                activeCategory === 'dogs'
                  ? 'bg-white text-[#0F766E] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Dogs (7)
            </button>
          </div>
        </div>

        {/* Active Category Character Selector */}
        <nav
          aria-label={`${categoryTitle} character selector`}
          className="flex min-w-0 items-center gap-1.5 overflow-x-auto py-1"
        >
          {categoryCharacters.map((char) => {
            const isSelected = char.id === selectedId;
            return (
              <button
                key={char.id}
                type="button"
                onClick={() => handleSelectCharacter(char)}
                title={char.name}
                aria-pressed={isSelected}
                className={`flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg border px-2 text-xs font-medium transition-colors ${
                  isSelected
                    ? 'border-[#0F766E] bg-[#0F766E]/[0.08] text-[#0F766E]'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <img
                  src={char.referenceImage}
                  alt={char.name}
                  referrerPolicy="no-referrer"
                  className="h-6 w-6 object-contain"
                />
                <span className="hidden xl:inline">{getShortLabel(char)}</span>
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Collection Screen, Compare Reference & Export GLB */}
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSelectionScreen((prev) => !prev)}
            aria-expanded={showSelectionScreen}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-2.5 text-xs font-medium transition-colors ${
              showSelectionScreen
                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden md:inline">All (22)</span>
          </button>

          <button
            type="button"
            onClick={() => setShowReference((prev) => !prev)}
            aria-pressed={showReference}
            className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 text-xs font-medium transition-colors ${
              showReference
                ? 'border-[#0F766E] bg-[#0F766E] text-white'
                : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Columns2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Compare</span>
          </button>

          {activeGlbBuffer && (
            <button
              type="button"
              onClick={() =>
                downloadCharacterGLBBuffer(
                  activeGlbBuffer,
                  activeCategory === 'kittens'
                    ? `${activeCharacter.id}-kitten.glb`
                    : `${activeCharacter.id}.glb`,
                )
              }
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 transition-colors hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5 text-[#0F766E]" aria-hidden="true" />
              <span className="hidden md:inline">Export .glb</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Viewport Area */}
      <div className="relative flex flex-1 overflow-hidden">
        {/* Full 22-Character Selection Screen Overlay (Solid surface, no backdrop-blur) */}
        {showSelectionScreen && (
          <section
            aria-label="Character selection screen"
            className="absolute inset-0 z-30 overflow-y-auto bg-[#F5F1EB] p-6 sm:p-8"
          >
            <div className="mx-auto max-w-6xl space-y-8">
              <div className="flex items-center justify-between border-b border-slate-900/[0.08] pb-4">
                <div>
                  <h1 className="font-display text-2xl font-bold text-slate-900">
                    Character Collection · 22 Unique 3D Models
                  </h1>
                  <p className="mt-1 text-sm text-slate-600">
                    Select any Kitten, Floofie, or Dog to inspect its 3D model and
                    animations.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSelectionScreen(false)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-xs font-medium text-slate-800 hover:bg-slate-50"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Return to Viewer</span>
                </button>
              </div>

              {(
                [
                  {
                    title: 'Category 1 · Kittens',
                    count: '7 Characters · 7 Animations',
                    items: KITTEN_CHARACTERS,
                  },
                  {
                    title: 'Category 2 · Floofies',
                    count: '8 Characters · 8 Animations',
                    items: FLOOFIE_CHARACTERS,
                  },
                  {
                    title: 'Category 3 · Dogs',
                    count: '7 Characters · 9 Animations',
                    items: DOG_CHARACTERS,
                  },
                ] as const
              ).map((group) => (
                <div key={group.title} className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <h2 className="text-base font-semibold text-slate-900">
                      {group.title}
                    </h2>
                    <span className="text-xs text-slate-500">{group.count}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7">
                    {group.items.map((char) => {
                      const active = char.id === selectedId;
                      return (
                        <button
                          key={char.id}
                          type="button"
                          onClick={() => handleSelectCharacter(char)}
                          className={`flex flex-col items-center rounded-xl border bg-white p-3 text-center transition-colors ${
                            active
                              ? 'border-[#0F766E] ring-2 ring-[#0F766E]/20'
                              : 'border-slate-900/[0.08] hover:border-slate-300'
                          }`}
                        >
                          <div
                            className="flex aspect-square w-full items-center justify-center rounded-lg p-2"
                            style={{ backgroundColor: char.stageColor }}
                          >
                            <img
                              src={char.referenceImage}
                              alt={char.name}
                              referrerPolicy="no-referrer"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <span className="mt-2 line-clamp-2 text-xs font-medium text-slate-900">
                            {char.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Side-by-Side Reference Comparison Panel */}
        {showReference && (
          <aside
            aria-label="Original reference comparison"
            className="z-10 flex w-64 shrink-0 flex-col justify-between border-r border-slate-900/[0.08] bg-white p-5 sm:w-72 lg:w-80"
          >
            <div>
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>{categoryTitle} · Reference</span>
                <span className="font-mono tabular-nums">
                  0{activeCharacter.order} / 0{categoryTotal}
                </span>
              </div>
              <h2 className="mt-1 text-lg font-semibold text-slate-900">
                {activeCharacter.name}
              </h2>

              <div
                className="mt-4 flex aspect-square items-center justify-center rounded-2xl border border-slate-900/[0.07] p-4"
                style={{ backgroundColor: activeCharacter.stageColor }}
              >
                <img
                  src={activeCharacter.referenceImage}
                  alt={`${activeCharacter.name} reference artwork`}
                  referrerPolicy="no-referrer"
                  className="max-h-full max-w-full object-contain drop-shadow-[0_12px_18px_rgba(15,23,42,0.10)]"
                />
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-600">
                {activeCharacter.notes}
              </p>
            </div>

            <div className="border-t border-slate-900/[0.07] pt-4 text-xs text-slate-500">
              <div className="font-medium text-[#0F766E]">
                3D GLB + {animationList.length} Animations Active
              </div>
              <div className="mt-1">
                Drag to rotate 360°, scroll to zoom, or switch breeds, angles,
                and animations below.
              </div>
            </div>
          </aside>
        )}

        {/* Primary 3D Canvas */}
        <main className="relative flex-1 overflow-hidden">
          <Viewer3DCanvas
            characterId={activeCharacter.id}
            category={activeCharacter.category}
            characterName={activeCharacter.name}
            stageColor={activeCharacter.stageColor}
            activeAnimation={activeAnimation}
            isPlaying={isPlaying}
            playbackSpeed={charSettings.playbackSpeed}
            autoRotate={charSettings.autoRotate}
            lightingMood={charSettings.lightingMood}
            cameraRequest={cameraRequest}
            onGLBReady={handleGLBReady}
            fallbackImage={activeCharacter.referenceImage}
          />

          {/* Collapsible Bottom Control Dock (Solid surface, zero backdrop-blur over WebGL) */}
          <div
            className="pointer-events-none fixed inset-x-0 bottom-4 z-20 flex flex-col items-center px-3"
            style={
              showReference
                ? { paddingLeft: 'calc(min(20rem, 25vw) + 12px)' }
                : undefined
            }
          >
            {/* Individual Character Settings Panel (Solid surface popover above dock) */}
            {showSettings && !dockCollapsed && (
              <div className="pointer-events-auto mb-2 flex w-full max-w-4xl flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-900/[0.1] bg-white px-4 py-2.5 shadow-[0_10px_28px_rgba(15,23,42,0.10)]">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <span>{activeCharacter.name} Settings</span>
                </div>

                <div className="flex flex-wrap items-center gap-4">
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveCharSettings({
                        autoRotate: !charSettings.autoRotate,
                      })
                    }
                    aria-pressed={charSettings.autoRotate}
                    className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                      charSettings.autoRotate
                        ? 'border-[#0F766E] bg-[#0F766E]/[0.08] text-[#0F766E]'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>360° Turntable: {charSettings.autoRotate ? 'On' : 'Off'}</span>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-500">
                      Lighting
                    </span>
                    <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
                      {LIGHTING_OPTIONS.map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updateActiveCharSettings({ lightingMood: opt.id })
                          }
                          className={`min-h-[28px] rounded-md px-2.5 text-[11px] font-medium transition-colors ${
                            charSettings.lightingMood === opt.id
                              ? 'bg-white text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setDockCollapsed((prev) => !prev)}
              className="pointer-events-auto mb-1.5 inline-flex h-7 items-center gap-1.5 rounded-t-lg border border-b-0 border-slate-900/[0.1] bg-white/95 px-3 text-[11px] font-medium text-slate-700 shadow-sm hover:text-slate-900"
            >
              {dockCollapsed ? (
                <>
                  <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Show Controls (H)</span>
                </>
              ) : (
                <>
                  <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hide Controls (H)</span>
                </>
              )}
            </button>

            {!dockCollapsed && (
              <div className="pointer-events-auto flex w-full max-w-4xl flex-col gap-2.5 rounded-2xl border border-slate-900/[0.1] bg-white/95 p-3 shadow-[0_12px_32px_rgba(15,23,42,0.10)]">
                {/* Row 1: Category-Specific Animations (7 Kittens, 8 Floofies, 9 Dogs) */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div
                    role="group"
                    aria-label="Character animations"
                    className="flex flex-wrap items-center gap-1"
                  >
                    {animationList.map((anim) => {
                      const active = activeAnimation === anim.id;
                      return (
                        <button
                          key={anim.id}
                          type="button"
                          onClick={() => {
                            updateActiveCharSettings({ animation: anim.id });
                            setIsPlaying(true);
                          }}
                          title={anim.description}
                          className={`min-h-[34px] shrink-0 whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                            active
                              ? 'bg-[#0F766E] text-white'
                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                          }`}
                        >
                          {anim.label}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setIsPlaying((prev) => !prev)}
                      aria-label={isPlaying ? 'Pause animation' : 'Play animation'}
                      className="inline-flex min-h-[34px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Play</span>
                        </>
                      )}
                    </button>

                    <div className="flex items-center rounded-lg bg-slate-100 p-0.5">
                      {SPEED_OPTIONS.map((spd) => (
                        <button
                          key={spd}
                          type="button"
                          onClick={() =>
                            updateActiveCharSettings({ playbackSpeed: spd })
                          }
                          className={`min-h-[30px] rounded-md px-2 font-mono text-[11px] tabular-nums transition-colors ${
                            charSettings.playbackSpeed === spd
                              ? 'bg-white font-semibold text-slate-900 shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {spd}×
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Row 2: Camera Angles, Zoom Controls & Individual Character Settings */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-900/[0.06] pt-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="mr-1 text-[11px] font-medium text-slate-500">
                      Camera
                    </span>
                    {CAMERA_BUTTONS.map((cam) => (
                      <button
                        key={cam.id}
                        type="button"
                        onClick={() => triggerPreset(cam.id)}
                        className={`min-h-[32px] whitespace-nowrap rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          cameraRequest.preset === cam.id &&
                          !cameraRequest.zoomDelta
                            ? 'border-[#0F766E] bg-[#0F766E]/[0.08] text-[#0F766E]'
                            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        {cam.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setShowSettings((prev) => !prev)}
                      aria-expanded={showSettings}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors ${
                        showSettings
                          ? 'border-[#0F766E] bg-[#0F766E]/[0.08] text-[#0F766E]'
                          : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Settings</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerZoom(-0.45)}
                      aria-label="Zoom in"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerZoom(0.45)}
                      aria-label="Zoom out"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    >
                      <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => triggerPreset('hero')}
                      aria-label="Reset 3/4 camera view"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      <RotateCcw className="h-3 w-3" aria-hidden="true" />
                      <span>Reset</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
