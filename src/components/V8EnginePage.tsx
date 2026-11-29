import {
  ChevronDown,
  ChevronUp,
  Eye,
  EyeOff,
  Gauge,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { buildV8Engine, type EnginePartInfo } from '../engine/v8Builder';
import { createV8Materials } from '../engine/v8Materials';
import { V8EngineSound } from '../engine/v8Sound';

interface V8EnginePageProps {
  isNightTheme: boolean;
}

type CameraPresetId = 'threeQuarter' | 'topIntake' | 'frontTiming' | 'sideCrank';

const CAMERA_PRESETS: Record<
  CameraPresetId,
  { label: string; pos: [number, number, number]; target: [number, number, number] }
> = {
  threeQuarter: { label: '斜侧总览', pos: [5.2, 3.65, 5.5], target: [0, 1.9, 0] },
  topIntake: { label: '顶置进气', pos: [0.1, 6.2, 2.5], target: [0, 1.9, 0] },
  frontTiming: { label: '正时前端', pos: [0.2, 2.35, 6.1], target: [0, 1.85, 0.2] },
  sideCrank: { label: '曲轴侧面', pos: [6.2, 2.05, 0.1], target: [0, 1.85, 0] },
};

function detectSoftwareWebGL(): boolean {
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
    return true;
  }
}

export function V8EnginePage({ isNightTheme }: V8EnginePageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);

  const [isRunning, setIsRunning] = useState(true);
  const [rpm, setRpm] = useState(1400);
  const [explodePercent, setExplodePercent] = useState(0);
  const [cutaway, setCutaway] = useState(true);
  const [slowMo, setSlowMo] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [selectedPart, setSelectedPart] = useState<EnginePartInfo | null>(null);

  // Mutable refs for zero-teardown 3D render loop
  const engineStateRef = useRef({
    isRunning: true,
    rpm: 1400,
    explode: 0,
    cutaway: true,
    slowMo: false,
    isNightTheme,
  });

  const cameraTransitionRef = useRef<{
    active: boolean;
    pos: THREE.Vector3;
    target: THREE.Vector3;
  }>({
    active: false,
    pos: new THREE.Vector3(5.2, 3.65, 5.5),
    target: new THREE.Vector3(0, 1.9, 0),
  });

  const soundRef = useRef<V8EngineSound | null>(null);
  const sceneThemeFnRef = useRef<((dark: boolean) => void) | null>(null);

  useEffect(() => {
    engineStateRef.current.isRunning = isRunning;
    engineStateRef.current.rpm = rpm;
    engineStateRef.current.explode = explodePercent / 100;
    engineStateRef.current.cutaway = cutaway;
    engineStateRef.current.slowMo = slowMo;
    soundRef.current?.updateRpm(slowMo ? rpm * 0.25 : rpm, isRunning);
  }, [isRunning, rpm, explodePercent, cutaway, slowMo]);

  useEffect(() => {
    engineStateRef.current.isNightTheme = isNightTheme;
    sceneThemeFnRef.current?.(isNightTheme);
  }, [isNightTheme]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const sound = new V8EngineSound();
    soundRef.current = sound;

    const scene = new THREE.Scene();
    const lightBgColor = new THREE.Color(0xeef1f5);
    const darkBgColor = new THREE.Color(0x13141a);
    const initialBg = engineStateRef.current.isNightTheme ? darkBgColor : lightBgColor;
    scene.background = initialBg.clone();
    scene.fog = new THREE.Fog(initialBg.clone(), 12, 30);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight - 64;

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(5.2, 3.65, 5.5);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envTarget.texture;
    envScene.dispose();
    pmremGenerator.dispose();

    // 3-Point Warm/Cool Studio Rig
    const hemiLight = new THREE.HemisphereLight(0xdce7f5, 0x3b3530, 0.72);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1de, 2.15);
    keyLight.position.set(5.5, 8.5, 6.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.left = -4.5;
      keyLight.shadow.camera.right = 4.5;
      keyLight.shadow.camera.top = 4.5;
      keyLight.shadow.camera.bottom = -4.5;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 20;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xa8c4eb, 1.05);
    rimLight.position.set(-5.5, 4.2, -5.0);
    scene.add(rimLight);

    // Workshop Ground Plane & Contact Shadow Disc
    const floorGeo = new THREE.PlaneGeometry(40, 40);
    floorGeo.rotateX(-Math.PI / 2);
    const floorMat = new THREE.MeshStandardMaterial({
      color: engineStateRef.current.isNightTheme ? 0x181a22 : 0xe4e8ee,
      roughness: 0.85,
      metalness: 0.1,
    });
    const floorMesh = new THREE.Mesh(floorGeo, floorMat);
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const gridHelper = new THREE.GridHelper(24, 24, 0x707988, 0x9aa3b2);
    gridHelper.position.y = 0.015;
    (gridHelper.material as THREE.Material).transparent = true;
    (gridHelper.material as THREE.Material).opacity = engineStateRef.current.isNightTheme ? 0.25 : 0.35;
    scene.add(gridHelper);

    // Soft radial contact shadow under engine stand
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d')!;
    const grad = sCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
    grad.addColorStop(0, 'rgba(0,0,0,0.52)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    sCtx.fillStyle = grad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    shadowTex.colorSpace = THREE.SRGBColorSpace;
    const contactDisc = new THREE.Mesh(
      new THREE.PlaneGeometry(4.2, 5.2).rotateX(-Math.PI / 2),
      new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
    );
    contactDisc.position.y = 0.025;
    scene.add(contactDisc);

    sceneThemeFnRef.current = (dark: boolean) => {
      const targetBg = dark ? darkBgColor : lightBgColor;
      scene.background = targetBg.clone();
      if (scene.fog instanceof THREE.Fog) {
        scene.fog.color.copy(targetBg);
      }
      floorMat.color.setHex(dark ? 0x181a22 : 0xe4e8ee);
      (gridHelper.material as THREE.Material).opacity = dark ? 0.25 : 0.35;
    };

    // Build V8 Engine
    const materials = createV8Materials(renderer.capabilities.getMaxAnisotropy(), isSoftwareGl);
    const v8 = buildV8Engine(materials);
    scene.add(v8.root);

    // OrbitControls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.9, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2.4;
    controls.maxDistance = 14.0;
    controls.maxPolarAngle = Math.PI * 0.49;
    controls.update();

    const cancelPresetTransition = () => {
      cameraTransitionRef.current.active = false;
    };
    controls.addEventListener('start', cancelPresetTransition);

    // Raycaster for part inspection on click
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let pointerDownPos = { x: 0, y: 0 };

    const onPointerDown = (e: PointerEvent) => {
      pointerDownPos = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e: PointerEvent) => {
      const moveDist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
      if (moveDist > 6) return; // Was an orbit drag, not a click

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(v8.interactables, true);
      if (hits.length > 0) {
        const info = v8.getPartInfo(hits[0].object);
        if (info) {
          setSelectedPart(info);
          return;
        }
      }
      setSelectedPart(null);
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight - 64;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation loop with software-WebGL afterDraw pacing
    let frameId = 0;
    let disposed = false;
    let lastTimeMs = performance.now();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    const tick = () => {
      if (disposed) return;
      const nowMs = performance.now();
      const rawDelta = Math.min(0.05, Math.max(0.001, (nowMs - lastTimeMs) / 1000));
      lastTimeMs = nowMs;

      const st = engineStateRef.current;
      const effectiveRpm = st.slowMo ? st.rpm * 0.14 : st.rpm;
      v8.update(rawDelta, effectiveRpm, st.isRunning, st.explode, st.cutaway);

      // Smooth damped camera preset glide
      if (cameraTransitionRef.current.active) {
        const t = cameraTransitionRef.current;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, t.pos.x, 6.5, rawDelta);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, t.pos.y, 6.5, rawDelta);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, t.pos.z, 6.5, rawDelta);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, t.target.x, 6.5, rawDelta);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, t.target.y, 6.5, rawDelta);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, t.target.z, 6.5, rawDelta);
        if (
          camera.position.distanceTo(t.pos) < 0.02 &&
          controls.target.distanceTo(t.target) < 0.02
        ) {
          t.active = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      controls.removeEventListener('start', cancelPresetTransition);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      v8.dispose();
      materials.dispose();
      floorGeo.dispose();
      floorMat.dispose();
      contactDisc.geometry.dispose();
      (contactDisc.material as THREE.Material).dispose();
      shadowTex.dispose();
      envTarget.dispose();
      sound.destroy();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  const handleToggleSound = async () => {
    const next = !soundOn;
    setSoundOn(next);
    if (soundRef.current) {
      await soundRef.current.setActive(next, slowMo ? rpm * 0.25 : rpm);
    }
  };

  const handlePresetCamera = (id: CameraPresetId) => {
    const preset = CAMERA_PRESETS[id];
    cameraTransitionRef.current.pos.set(...preset.pos);
    cameraTransitionRef.current.target.set(...preset.target);
    cameraTransitionRef.current.active = true;
  };

  const dockSurface = isNightTheme
    ? 'bg-[#1B1D26]/95 border-[#313545] text-[#E6E8EE]'
    : 'bg-white/95 border-[#D5DAE2] text-[#181A1F]';

  const mutedText = isNightTheme ? 'text-[#9BA2B4]' : 'text-[#5A6270]';
  const btnBorder = isNightTheme ? 'border-[#333848]' : 'border-[#D5DAE2]';

  return (
    <main
      className={`relative h-[calc(100vh-4rem)] w-full overflow-hidden ${
        isNightTheme ? 'bg-[#13141A] text-[#E6E8EE]' : 'bg-[#EEF1F5] text-[#181A1F]'
      }`}
    >
      {/* Isolated WebGL Mount Container */}
      <div
        ref={mountRef}
        data-testid="v8-canvas-container"
        aria-label="90度十字曲轴 V8 发动机三维交互视口"
        className="h-full w-full cursor-grab active:cursor-grabbing"
      />

      {/* Top-Left Non-Overlapping Spec Header + Part Inspector Stack */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex max-w-[min(22rem,calc(100vw-1.5rem))] flex-col gap-2 sm:top-4 sm:left-4">
        <div className={`rounded-lg border px-4 py-3 shadow-xs ${dockSurface}`}>
          <p className={`text-[11px] tracking-wider ${mutedText}`}>
            90° 夹角 · 十字曲轴 · DOHC 32 气门
          </p>
          <h1 className="mt-0.5 font-editorial text-base font-semibold sm:text-lg">
            4.0L V8 自然吸气发动机总成
          </h1>
          <p className={`mt-1 font-code text-xs tabular-nums ${mutedText}`}>
            点火顺序 1-8-4-3-6-5-7-2 · {isRunning ? `${rpm} RPM` : '已停机'} · 爆炸度 {explodePercent}%
          </p>
        </div>

        {selectedPart && (
          <aside
            aria-label="部件工程参数"
            className={`pointer-events-auto rounded-lg border p-3.5 shadow-sm sm:p-4 ${dockSurface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className={`text-[11px] font-medium ${mutedText}`}>{selectedPart.nameEn}</p>
                <h2 className="mt-0.5 text-sm font-semibold">{selectedPart.nameZh}</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedPart(null)}
                aria-label="关闭部件说明"
                className="rounded p-1 cursor-pointer hover:bg-current/10"
              >
                <X className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
            <p className="mt-2 text-xs font-medium text-[#2B4C7E] dark:text-[#8FB0E0]">
              {selectedPart.materialNote}
            </p>
            <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>{selectedPart.description}</p>
          </aside>
        )}
      </div>

      {/* Collapsible Unified Bottom Control Dock */}
      <div className="pointer-events-none absolute bottom-3 left-1/2 z-20 flex w-[min(860px,94vw)] -translate-x-1/2 flex-col items-center sm:bottom-4">
        <button
          type="button"
          onClick={() => setDockCollapsed((v) => !v)}
          className={`pointer-events-auto mb-1.5 inline-flex items-center gap-1.5 rounded-md border px-3 py-1 text-xs font-medium shadow-xs cursor-pointer transition-colors ${dockSurface}`}
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
              <span>展开控制台</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
              <span>收起控制台</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <section
            aria-label="发动机控制面板"
            className={`pointer-events-auto w-full rounded-xl border p-3.5 shadow-md sm:p-4 ${dockSurface}`}
          >
            <div className="space-y-3">
              {/* Row 1: Action Toggles + Camera Presets */}
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsRunning((r) => !r)}
                    className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${
                      isRunning
                        ? 'bg-[#2B4C7E] text-white hover:bg-[#223D66]'
                        : 'bg-[#9F2321] text-white hover:bg-[#821B1A]'
                    }`}
                  >
                    {isRunning ? (
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{isRunning ? '运行中' : '已暂停'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setCutaway((c) => !c)}
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${btnBorder} ${
                      cutaway ? 'bg-current/10' : ''
                    }`}
                  >
                    {cutaway ? (
                      <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{cutaway ? '透视缸体' : '实体缸体'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSlowMo((s) => !s)}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${btnBorder} ${
                      slowMo ? 'bg-current/10' : ''
                    }`}
                  >
                    <span>{slowMo ? '0.15x 慢放' : '1.0x 常速'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleToggleSound()}
                    aria-label={soundOn ? '关闭发动机声浪' : '开启发动机声浪'}
                    className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer whitespace-nowrap ${btnBorder} ${
                      soundOn ? 'bg-current/10' : ''
                    }`}
                  >
                    {soundOn ? (
                      <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>声浪</span>
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(Object.keys(CAMERA_PRESETS) as CameraPresetId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handlePresetCamera(id)}
                      className={`rounded-md border px-2.5 py-1.5 text-xs font-medium cursor-pointer hover:bg-current/5 whitespace-nowrap ${btnBorder}`}
                    >
                      {CAMERA_PRESETS[id].label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      setExplodePercent(0);
                      setRpm(1400);
                      setSlowMo(false);
                      setCutaway(true);
                      setIsRunning(true);
                      handlePresetCamera('threeQuarter');
                    }}
                    aria-label="重置视角与参数"
                    className={`rounded-md border p-1.5 cursor-pointer hover:bg-current/5 ${btnBorder}`}
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Row 2: Wide Exploded View + RPM Sliders (never wraps labels!) */}
              <div className="grid grid-cols-1 gap-3 border-t border-current/10 pt-2.5 sm:grid-cols-2 sm:gap-6">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="v8-explode-slider"
                      className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap"
                    >
                      <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>运行中爆炸图</span>
                    </label>
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => setExplodePercent(0)}
                        className={`px-1.5 py-0.5 rounded text-[11px] cursor-pointer whitespace-nowrap ${
                          explodePercent === 0 ? 'bg-current/15 font-medium' : mutedText
                        }`}
                      >
                        合拢
                      </button>
                      <button
                        type="button"
                        onClick={() => setExplodePercent(55)}
                        className={`px-1.5 py-0.5 rounded text-[11px] cursor-pointer whitespace-nowrap ${
                          explodePercent === 55 ? 'bg-current/15 font-medium' : mutedText
                        }`}
                      >
                        半拆
                      </button>
                      <button
                        type="button"
                        onClick={() => setExplodePercent(100)}
                        className={`px-1.5 py-0.5 rounded text-[11px] cursor-pointer whitespace-nowrap ${
                          explodePercent === 100 ? 'bg-current/15 font-medium' : mutedText
                        }`}
                      >
                        全爆
                      </button>
                      <span className="w-9 text-right font-code tabular-nums whitespace-nowrap">
                        {explodePercent}%
                      </span>
                    </div>
                  </div>
                  <input
                    id="v8-explode-slider"
                    type="range"
                    min={0}
                    max={100}
                    step={1}
                    value={explodePercent}
                    onChange={(e) => setExplodePercent(parseInt(e.target.value, 10))}
                    className="h-1.5 w-full cursor-pointer accent-[#9F2321]"
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <label
                      htmlFor="v8-rpm-slider"
                      className="inline-flex items-center gap-1.5 font-medium whitespace-nowrap"
                    >
                      <Gauge className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>转速调节</span>
                    </label>
                    <span className="font-code tabular-nums whitespace-nowrap">{rpm} RPM</span>
                  </div>
                  <input
                    id="v8-rpm-slider"
                    type="range"
                    min={600}
                    max={7500}
                    step={100}
                    value={rpm}
                    onChange={(e) => setRpm(parseInt(e.target.value, 10))}
                    className="h-1.5 w-full cursor-pointer accent-[#2B4C7E]"
                  />
                </div>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
