import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { AnimationName, CharacterCategory, CharacterId } from '../three/registry';
import {
  buildAndLoadCharacterGLB,
  LoadedCharacterGLB,
} from '../three/glb/buildCharacterGLB';

export type CameraPreset = 'hero' | 'front' | 'back' | 'left' | 'right';
export type LightingMood = 'studio' | 'bright' | 'warm';

export interface CameraRequest {
  preset: CameraPreset;
  zoomDelta?: number;
  nonce: number;
}

interface Viewer3DCanvasProps {
  characterId: CharacterId;
  category: CharacterCategory;
  characterName: string;
  stageColor: string;
  activeAnimation: AnimationName;
  isPlaying: boolean;
  playbackSpeed: number;
  autoRotate: boolean;
  lightingMood: LightingMood;
  cameraRequest: CameraRequest;
  onGLBReady: (characterId: CharacterId, buffer: ArrayBuffer) => void;
  fallbackImage: string;
}

const CAMERA_PRESETS: Record<CameraPreset, [number, number, number]> = {
  hero: [1.15, 0.92, 2.25],
  front: [0, 0.72, 2.45],
  back: [0, 0.8, -2.45],
  left: [-2.45, 0.76, 0.05],
  right: [2.45, 0.76, 0.05],
};

const TARGET_CENTER = new THREE.Vector3(0, 0.56, 0);

function detectSoftwareWebGL(): boolean {
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param));
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

function StudioEnvironment() {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;

    return () => {
      scene.environment = null;
      envTarget.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

interface CharacterActorProps {
  loaded: LoadedCharacterGLB;
  activeAnimation: AnimationName;
  isPlaying: boolean;
  playbackSpeed: number;
}

function CharacterActor({
  loaded,
  activeAnimation,
  isPlaying,
  playbackSpeed,
}: CharacterActorProps) {
  const mixer = useMemo(
    () => new THREE.AnimationMixer(loaded.gltf.scene),
    [loaded],
  );
  const currentActionRef = useRef<THREE.AnimationAction | null>(null);

  useEffect(() => {
    currentActionRef.current = null;
    return () => {
      mixer.stopAllAction();
    };
  }, [mixer]);

  useEffect(() => {
    const clip =
      THREE.AnimationClip.findByName(loaded.gltf.animations, activeAnimation) ||
      loaded.gltf.animations[0];
    if (!clip) return;

    const nextAction = mixer.clipAction(clip);
    nextAction.enabled = true;
    nextAction.setLoop(THREE.LoopRepeat, Infinity);
    nextAction.timeScale = playbackSpeed;

    const prevAction = currentActionRef.current;
    if (prevAction && prevAction !== nextAction) {
      nextAction.reset();
      nextAction.play();
      prevAction.crossFadeTo(nextAction, 0.3, true);
    } else {
      nextAction.reset().play();
    }

    nextAction.paused = !isPlaying;
    currentActionRef.current = nextAction;
  }, [loaded, mixer, activeAnimation, playbackSpeed, isPlaying]);

  useEffect(() => {
    if (currentActionRef.current) {
      currentActionRef.current.paused = !isPlaying;
      currentActionRef.current.timeScale = playbackSpeed;
    }
  }, [isPlaying, playbackSpeed]);

  useFrame((_, delta) => {
    const clampedDelta = Math.min(delta, 0.05);
    mixer.update(clampedDelta);
  });

  return <primitive object={loaded.gltf.scene} />;
}

interface CameraControllerProps {
  cameraRequest: CameraRequest;
  autoRotate: boolean;
  isSoftwareGl: boolean;
}

const _desiredPos = new THREE.Vector3();
const _offsetVec = new THREE.Vector3();

function CameraController({
  cameraRequest,
  autoRotate,
  isSoftwareGl,
}: CameraControllerProps) {
  const controlsRef = useRef<OrbitControlsImpl | null>(null);
  const { camera } = useThree();
  const isTransitioningRef = useRef(false);
  const lastNonceRef = useRef(-1);

  useEffect(() => {
    if (cameraRequest.nonce === lastNonceRef.current) return;
    lastNonceRef.current = cameraRequest.nonce;

    if (cameraRequest.zoomDelta) {
      _offsetVec.copy(camera.position).sub(TARGET_CENTER);
      const currentDist = _offsetVec.length();
      const nextDist = THREE.MathUtils.clamp(
        currentDist + cameraRequest.zoomDelta,
        1.25,
        4.8,
      );
      _offsetVec.normalize().multiplyScalar(nextDist);
      _desiredPos.copy(TARGET_CENTER).add(_offsetVec);
    } else {
      const coords = CAMERA_PRESETS[cameraRequest.preset];
      _desiredPos.set(coords[0], coords[1], coords[2]);
    }

    isTransitioningRef.current = true;
  }, [cameraRequest, camera]);

  useFrame((_, delta) => {
    if (!isTransitioningRef.current) return;
    const dampSpeed = 7.5;
    camera.position.x = THREE.MathUtils.damp(
      camera.position.x,
      _desiredPos.x,
      dampSpeed,
      delta,
    );
    camera.position.y = THREE.MathUtils.damp(
      camera.position.y,
      _desiredPos.y,
      dampSpeed,
      delta,
    );
    camera.position.z = THREE.MathUtils.damp(
      camera.position.z,
      _desiredPos.z,
      dampSpeed,
      delta,
    );

    controlsRef.current?.update();

    if (camera.position.distanceTo(_desiredPos) < 0.015) {
      camera.position.copy(_desiredPos);
      isTransitioningRef.current = false;
      controlsRef.current?.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      target={[TARGET_CENTER.x, TARGET_CENTER.y, TARGET_CENTER.z]}
      enableDamping={!isSoftwareGl}
      dampingFactor={0.07}
      autoRotate={autoRotate && !isSoftwareGl}
      autoRotateSpeed={1.65}
      enablePan={false}
      minDistance={1.25}
      maxDistance={4.8}
      minPolarAngle={0.2}
      maxPolarAngle={Math.PI * 0.485}
      onStart={() => {
        isTransitioningRef.current = false;
      }}
    />
  );
}

export function Viewer3DCanvas({
  characterId,
  category,
  characterName,
  stageColor,
  activeAnimation,
  isPlaying,
  playbackSpeed,
  autoRotate,
  lightingMood,
  cameraRequest,
  onGLBReady,
  fallbackImage,
}: Viewer3DCanvasProps) {
  const isSoftwareGl = useMemo(() => detectSoftwareWebGL(), []);
  const [loadedGLB, setLoadedGLB] = useState<LoadedCharacterGLB | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const onGLBReadyRef = useRef(onGLBReady);
  onGLBReadyRef.current = onGLBReady;

  useEffect(() => {
    let active = true;
    let builtRef: LoadedCharacterGLB | null = null;
    setIsLoading(true);
    setLoadError(null);

    buildAndLoadCharacterGLB(characterId)
      .then((res) => {
        if (!active) {
          res.dispose();
          return;
        }
        builtRef = res;
        setLoadedGLB(res);
        setIsLoading(false);
        onGLBReadyRef.current(characterId, res.glbBuffer);
      })
      .catch((err) => {
        if (active) {
          setIsLoading(false);
          setLoadError(
            err instanceof Error ? err.message : 'Unable to construct 3D GLB model.',
          );
        }
      });

    return () => {
      active = false;
      builtRef?.dispose();
    };
  }, [characterId]);

  const lightSetup = useMemo(() => {
    const floofieRimBoost = category === 'floofies' ? 0.16 : 0;
    if (lightingMood === 'bright') {
      return {
        hemi: 1.05,
        key: 1.85,
        keyColor: '#FFFFFF',
        fill: 1.15,
        rim: 0.85 + floofieRimBoost,
      };
    }
    if (lightingMood === 'warm') {
      return {
        hemi: 0.85,
        key: 1.65,
        keyColor: '#FFE8CE',
        fill: 1.0,
        rim: 0.72 + floofieRimBoost,
      };
    }
    return {
      hemi: 0.88,
      key: 1.55,
      keyColor: '#FFF7ED',
      fill: 0.95,
      rim: 0.68 + floofieRimBoost,
    };
  }, [lightingMood, category]);

  if (loadError || contextLost) {
    return (
      <div
        className="flex h-full w-full flex-col items-center justify-center p-8 text-center"
        style={{ backgroundColor: stageColor }}
      >
        <img
          src={fallbackImage}
          alt={characterName}
          referrerPolicy="no-referrer"
          className="h-56 w-56 object-contain"
        />
        <p className="mt-4 text-sm font-medium text-slate-800">
          {contextLost ? '3D WebGL context was interrupted.' : loadError}
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      {isLoading && (
        <div
          className="absolute inset-0 z-10 flex items-center justify-center"
          style={{ backgroundColor: stageColor }}
        >
          <div className="text-center">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-[#0F766E]" />
            <p className="mt-3 text-xs font-medium text-slate-600">
              Loading {characterName} 3D GLB...
            </p>
          </div>
        </div>
      )}

      <Canvas
        dpr={isSoftwareGl ? 1 : [1, 2]}
        shadows={!isSoftwareGl}
        camera={{
          position: CAMERA_PRESETS.hero,
          fov: 36,
          near: 0.1,
          far: 40,
        }}
        gl={{
          antialias: !isSoftwareGl,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.04,
          outputColorSpace: THREE.SRGBColorSpace,
        }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          const handleLost = (e: Event) => {
            e.preventDefault();
            setContextLost(true);
          };
          const handleRestored = () => {
            setContextLost(false);
          };
          canvas.addEventListener('webglcontextlost', handleLost);
          canvas.addEventListener('webglcontextrestored', handleRestored);
        }}
      >
        <color attach="background" args={[stageColor]} />
        <fog attach="fog" args={[stageColor, 7.5, 16]} />

        <StudioEnvironment />

        <hemisphereLight args={['#F3F7FF', '#DDD0C0', lightSetup.hemi]} />

        <directionalLight
          position={[3.2, 4.8, 3.6]}
          intensity={lightSetup.key}
          color={lightSetup.keyColor}
          castShadow={!isSoftwareGl}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-near={0.5}
          shadow-camera-far={15}
          shadow-camera-left={-2}
          shadow-camera-right={2}
          shadow-camera-top={2}
          shadow-camera-bottom={-2}
          shadow-bias={-0.0005}
          shadow-normalBias={0.02}
        />

        <directionalLight
          position={[-3.4, 2.5, -2.6]}
          intensity={lightSetup.fill}
          color="#FFE8D1"
        />

        <directionalLight
          position={[0, 1.8, -3.5]}
          intensity={lightSetup.rim}
          color="#E2ECFF"
        />

        <mesh
          rotation={[-Math.PI / 2, 0, 0]}
          position={[0, -0.015, 0]}
          receiveShadow
        >
          <circleGeometry args={[1.35, 64]} />
          <meshStandardMaterial
            color="#E8E2D8"
            roughness={0.92}
            metalness={0.0}
          />
        </mesh>

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.03, 0]}>
          <planeGeometry args={[24, 24]} />
          <meshStandardMaterial color={stageColor} roughness={1} />
        </mesh>

        {!isSoftwareGl && (
          <ContactShadows
            position={[0, -0.005, 0]}
            opacity={0.36}
            scale={3.6}
            blur={2.1}
            far={1.8}
            color="#473321"
          />
        )}

        {loadedGLB && (
          <CharacterActor
            loaded={loadedGLB}
            activeAnimation={activeAnimation}
            isPlaying={isPlaying}
            playbackSpeed={playbackSpeed}
          />
        )}

        <CameraController
          cameraRequest={cameraRequest}
          autoRotate={autoRotate}
          isSoftwareGl={isSoftwareGl}
        />
      </Canvas>
    </div>
  );
}
