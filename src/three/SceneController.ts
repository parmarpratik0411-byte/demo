import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getFloorData, getRoomHotspot, ROOM_HOTSPOTS } from '../data/towerData';
import type {
  HoverFloorInfo,
  LightingMood,
  ProjectedHotspot,
  RoomId,
  Stage,
} from '../types/residence';
import { buildApartmentDollhouse, type ApartmentSceneParts } from './apartmentBuilder';
import { createProceduralTextures, type ProceduralTextureSet } from './textures';
import { buildTowerEnvironment, FLOOR_HEIGHT, type TowerSceneParts } from './towerBuilder';

export interface SceneCallbacks {
  onHoverFloor: (info: HoverFloorInfo | null) => void;
  onSelectFloor: (floor: number) => void;
  onStageClickTower: () => void;
  onHotspotsProjected: (hotspots: ProjectedHotspot[]) => void;
  onContextLost: (lost: boolean) => void;
}

const MOOD_PRESETS: Record<
  LightingMood,
  {
    bg: string;
    fogColor: string;
    fogDensity: number;
    skyTop: string;
    skyMid: string;
    skyHorizon: string;
    skyGlow: string;
    glowStrength: number;
    waterColor: string;
    keyColor: string;
    keyIntensity: number;
    keyPos: [number, number, number];
    hemiSky: string;
    hemiGround: string;
    hemiIntensity: number;
    interiorIntensity: number;
    emissiveBoost: number;
    exposure: number;
  }
> = {
  twilight: {
    bg: '#081329',
    fogColor: '#132649',
    fogDensity: 0.0044,
    skyTop: '#071128',
    skyMid: '#162f5a',
    skyHorizon: '#344e78',
    skyGlow: '#d99a5e',
    glowStrength: 0.36,
    waterColor: '#07172f',
    keyColor: '#b7ceef',
    keyIntensity: 1.5,
    keyPos: [34, 42, 40],
    hemiSky: '#3b64a6',
    hemiGround: '#191410',
    hemiIntensity: 0.85,
    interiorIntensity: 1.25,
    emissiveBoost: 1.85,
    exposure: 1.14,
  },
  sunset: {
    bg: '#1c1827',
    fogColor: '#2d2334',
    fogDensity: 0.0055,
    skyTop: '#161b3a',
    skyMid: '#683c54',
    skyHorizon: '#d98856',
    skyGlow: '#ffc47a',
    glowStrength: 0.55,
    waterColor: '#1f263c',
    keyColor: '#ffb774',
    keyIntensity: 2.35,
    keyPos: [42, 16, 20],
    hemiSky: '#d48d6f',
    hemiGround: '#241a18',
    hemiIntensity: 0.95,
    interiorIntensity: 0.95,
    emissiveBoost: 1.35,
    exposure: 1.12,
  },
  morning: {
    bg: '#6a96c2',
    fogColor: '#9ebcd9',
    fogDensity: 0.0042,
    skyTop: '#3e78b5',
    skyMid: '#7cb0db',
    skyHorizon: '#e4ecf2',
    skyGlow: '#fff4da',
    glowStrength: 0.42,
    waterColor: '#1d4c73',
    keyColor: '#fff5e0',
    keyIntensity: 2.6,
    keyPos: [36, 48, 30],
    hemiSky: '#cfe4f7',
    hemiGround: '#595044',
    hemiIntensity: 1.2,
    interiorIntensity: 0.35,
    emissiveBoost: 0.42,
    exposure: 1.06,
  },
};

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

function detectSoftwareGl(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    const lose = gl.getExtension('WEBGL_lose_context');
    if (lose) lose.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

// Reusable scratch vectors (zero GC allocations inside render loop)
const _projVec = new THREE.Vector3();
const _mouseNdc = new THREE.Vector2();
const _camLerpPos = new THREE.Vector3();
const _camLerpTarget = new THREE.Vector3();
const _fogColorTarget = new THREE.Color();

export class SceneController {
  private mount: HTMLElement;
  private callbacks: SceneCallbacks;
  private renderer: THREE.WebGLRenderer;
  private scene: THREE.Scene;
  private camera: THREE.PerspectiveCamera;
  private controls: OrbitControls;
  private textures: ProceduralTextureSet;
  private tower: TowerSceneParts;
  private apartment: ApartmentSceneParts;
  private isSoftwareGl: boolean;

  private keyLight: THREE.DirectionalLight;
  private rimLight: THREE.DirectionalLight;
  private hemiLight: THREE.HemisphereLight;
  private fog: THREE.FogExp2;

  private raycaster = new THREE.Raycaster();
  private resizeObserver: ResizeObserver;
  private frameId = 0;
  private disposed = false;
  private lastTickMs = performance.now();
  private elapsed = 0;

  // Render state
  private stage: Stage = 1;
  private selectedFloor = 16;
  private hoveredFloor: number | null = null;
  private activeRoom: RoomId = 'living';
  private mood: LightingMood = 'twilight';
  private explodeFactor = 0; // 0 = tower, 1 = dollhouse
  private targetExplodeFactor = 0;
  private explodeStart = 0;
  private explodeFrom = 0;
  private explodeDuration = 0.85;

  // Smooth camera transition (driven by real wall-clock elapsed time)
  private transitionActive = false;
  private transitionStartMs = 0;
  private transitionDurationMs = 1000;
  private fromPos = new THREE.Vector3();
  private fromTarget = new THREE.Vector3();
  private toPos = new THREE.Vector3();
  private toTarget = new THREE.Vector3();
  private userIsDragging = false;
  private pointerDownPos = { x: 0, y: 0 };
  private lastRaycastMs = 0;
  private lastHotspotPushMs = 0;

  // Stage 4 interior look-around angles
  private lookYaw = 0;
  private lookPitch = 0;
  private interiorDragging = false;
  private lastPointer = { x: 0, y: 0 };

  // Software-WebGL on-demand loop helpers
  private renderBusy = false;
  private renderDirty = false;
  private needsContinuous = true;
  private sceneStartTime = performance.now();

  constructor(mount: HTMLElement, callbacks: SceneCallbacks) {
    this.mount = mount;
    this.callbacks = callbacks;
    this.isSoftwareGl = detectSoftwareGl();

    const width = Math.max(mount.clientWidth, 1);
    const height = Math.max(mount.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: !this.isSoftwareGl,
      powerPreference: 'high-performance',
      alpha: false,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = MOOD_PRESETS.twilight.exposure;
    this.renderer.setPixelRatio(this.isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = !this.isSoftwareGl;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.setSize(width, height);
    this.renderer.domElement.style.display = 'block';
    this.renderer.domElement.style.width = '100%';
    this.renderer.domElement.style.height = '100%';
    mount.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(MOOD_PRESETS.twilight.bg);
    this.fog = new THREE.FogExp2(MOOD_PRESETS.twilight.fogColor, MOOD_PRESETS.twilight.fogDensity);
    this.scene.fog = this.fog;

    // Procedural Studio Environment Reflections (PMREM + RoomEnvironment)
    const pmrem = new THREE.PMREMGenerator(this.renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    this.scene.environment = envRT.texture;
    this.scene.environmentIntensity = 0.58;
    pmrem.dispose();

    this.camera = new THREE.PerspectiveCamera(40, width / height, 0.25, 560);
    this.camera.position.set(48, 28, 86);

    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = !this.isSoftwareGl;
    this.controls.dampingFactor = 0.06;
    this.controls.maxPolarAngle = Math.PI * 0.49;
    this.controls.minDistance = 8;
    this.controls.maxDistance = 140;
    this.controls.target.set(-3.5, 23.5, 0);
    this.controls.update();

    // Warm/Cool 3-point architectural lighting rig
    this.hemiLight = new THREE.HemisphereLight(
      MOOD_PRESETS.twilight.hemiSky,
      MOOD_PRESETS.twilight.hemiGround,
      MOOD_PRESETS.twilight.hemiIntensity,
    );
    this.scene.add(this.hemiLight);

    this.keyLight = new THREE.DirectionalLight(
      MOOD_PRESETS.twilight.keyColor,
      MOOD_PRESETS.twilight.keyIntensity,
    );
    this.keyLight.position.set(...MOOD_PRESETS.twilight.keyPos);
    this.keyLight.castShadow = !this.isSoftwareGl;
    this.keyLight.shadow.mapSize.set(1024, 1024);
    this.keyLight.shadow.camera.near = 5;
    this.keyLight.shadow.camera.far = 120;
    this.keyLight.shadow.camera.left = -28;
    this.keyLight.shadow.camera.right = 28;
    this.keyLight.shadow.camera.top = 56;
    this.keyLight.shadow.camera.bottom = -12;
    this.keyLight.shadow.bias = -0.0005;
    this.keyLight.shadow.normalBias = 0.025;
    this.scene.add(this.keyLight);

    this.rimLight = new THREE.DirectionalLight(0xf5c77a, 0.72);
    this.rimLight.position.set(-28, 22, -32);
    this.scene.add(this.rimLight);

    // Procedural Textures & Composite 3D Models
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.textures = createProceduralTextures(maxAniso);

    this.tower = buildTowerEnvironment(this.textures, this.isSoftwareGl);
    this.scene.add(this.tower.root);

    this.apartment = buildApartmentDollhouse(this.textures, this.isSoftwareGl);
    // Positioned floating in a clean studio pocket aligned vertically at tower center
    this.apartment.root.position.set(0, 26, 0);
    this.apartment.root.visible = false;
    this.scene.add(this.apartment.root);

    // Pre-compile shaders on hardware GPUs
    if (!this.isSoftwareGl) {
      this.renderer.compile(this.scene, this.camera);
    }

    this.applyLightingMood(this.mood);

    // Event bindings
    this.resizeObserver = new ResizeObserver(() => this.handleResize());
    this.resizeObserver.observe(mount);

    const dom = this.renderer.domElement;
    dom.addEventListener('pointermove', this.onPointerMove);
    dom.addEventListener('pointerdown', this.onPointerDown);
    dom.addEventListener('pointerup', this.onPointerUp);
    dom.addEventListener('pointerleave', this.onPointerLeave);
    dom.addEventListener('webglcontextlost', this.onContextLost, false);
    dom.addEventListener('webglcontextrestored', this.onContextRestored, false);

    this.controls.addEventListener('start', this.onControlsStart);
    this.controls.addEventListener('change', this.onControlsChange);

    // Initial render
    this.scheduleNextFrame();
  }

  public setStage(nextStage: Stage, floor?: number, room?: RoomId) {
    if (floor !== undefined) {
      this.selectedFloor = floor;
      this.applyTierAccentForFloor(floor);
    }
    if (room !== undefined) {
      this.activeRoom = room;
    }

    const prevStage = this.stage;
    this.stage = nextStage;
    this.hoveredFloor = null;
    this.callbacks.onHoverFloor(null);

    if (nextStage === 1) {
      this.setTargetExplode(0, 0.85);
      this.tower.activeMarker.visible = false;
      this.apartment.backdropHorizon.visible = false;
      this.controls.enabled = true;
      this.controls.minDistance = 24;
      this.controls.maxDistance = 135;
      this.controls.maxPolarAngle = Math.PI * 0.49;
      this.fog.density = MOOD_PRESETS[this.mood].fogDensity;
      this.startTransition([48, 28, 86], [-3.5, 23.5, 0], prevStage >= 3 ? 1.0 : 0.85);
    } else if (nextStage === 2) {
      this.setTargetExplode(0, 0.75);
      this.tower.activeMarker.visible = true;
      this.apartment.backdropHorizon.visible = false;
      this.updateActiveMarkerY(this.selectedFloor);
      this.controls.enabled = true;
      this.controls.minDistance = 20;
      this.controls.maxDistance = 115;
      this.controls.maxPolarAngle = Math.PI * 0.52;
      this.fog.density = MOOD_PRESETS[this.mood].fogDensity;
      // Full-height elevation framing offset cleanly right of the left floor selector rail
      this.startTransition([-8.5, 27.5, 78], [-8.5, 25.0, 0], 0.9);
    } else if (nextStage === 3) {
      this.setTargetExplode(1, 0.55);
      this.tower.activeMarker.visible = false;
      this.apartment.backdropHorizon.visible = false;
      this.controls.enabled = true;
      this.controls.minDistance = 7;
      this.controls.maxDistance = 36;
      this.controls.maxPolarAngle = Math.PI * 0.47;
      this.fog.density = 0.0018;
      // Clean isometric cutaway framed left of the right spec panel showing all 5 zones clearly
      this.startTransition([-12.5, 40.5, -17.5], [1.2, 26.2, -0.1], 0.6);
      this.lastHotspotPushMs = 0;
    } else if (nextStage === 4) {
      this.explodeFactor = 1;
      this.targetExplodeFactor = 1;
      this.tower.root.visible = false;
      this.apartment.root.visible = true;
      this.apartment.root.scale.setScalar(1);
      this.apartment.root.position.y = 26.0;
      this.tower.activeMarker.visible = false;
      this.apartment.backdropHorizon.visible = true;
      this.controls.enabled = false;
      this.fog.density = 0.001;
      const hotspot = getRoomHotspot(this.activeRoom);
      const aptY = 26.0;
      const targetPos: [number, number, number] = [
        hotspot.cameraPos[0],
        hotspot.cameraPos[1] + aptY,
        hotspot.cameraPos[2],
      ];
      const targetLook: [number, number, number] = [
        hotspot.cameraTarget[0],
        hotspot.cameraTarget[1] + aptY,
        hotspot.cameraTarget[2],
      ];
      const dx = targetLook[0] - targetPos[0];
      const dy = targetLook[1] - targetPos[1];
      const dz = targetLook[2] - targetPos[2];
      const horiz = Math.hypot(dx, dz);
      this.lookYaw = Math.atan2(dx, dz);
      this.lookPitch = Math.atan2(dy, horiz);
      this.startTransition(targetPos, targetLook, 0.75);
    }

    this.ensureAnimating();
  }

  private setTargetExplode(target: number, duration: number) {
    this.explodeFrom = this.explodeFactor;
    this.targetExplodeFactor = target;
    this.explodeStart = performance.now();
    this.explodeDuration = duration * 1000;
  }

  public setHoveredFloorFromUI(floor: number | null) {
    this.hoveredFloor = floor;
    if (floor !== null && this.stage === 2) {
      this.updateActiveMarkerY(floor);
    }
    this.requestSoftwareFrame();
  }

  public setSelectedFloor(floor: number) {
    this.selectedFloor = floor;
    this.applyTierAccentForFloor(floor);
    if (this.stage === 2) {
      this.updateActiveMarkerY(floor);
    }
    this.requestSoftwareFrame();
  }

  public setLightingMood(mood: LightingMood) {
    this.mood = mood;
    this.applyLightingMood(mood);
    this.requestSoftwareFrame();
  }

  public setActiveRoom(roomId: RoomId) {
    this.activeRoom = roomId;
    if (this.stage === 4) {
      const hotspot = getRoomHotspot(roomId);
      const aptY = this.apartment.root.position.y;
      const targetPos: [number, number, number] = [
        hotspot.cameraPos[0],
        hotspot.cameraPos[1] + aptY,
        hotspot.cameraPos[2],
      ];
      const targetLook: [number, number, number] = [
        hotspot.cameraTarget[0],
        hotspot.cameraTarget[1] + aptY,
        hotspot.cameraTarget[2],
      ];
      const dx = targetLook[0] - targetPos[0];
      const dy = targetLook[1] - targetPos[1];
      const dz = targetLook[2] - targetPos[2];
      this.lookYaw = Math.atan2(dx, dz);
      this.lookPitch = Math.atan2(dy, Math.hypot(dx, dz));
      this.startTransition(targetPos, targetLook, 0.9);
      this.ensureAnimating();
    }
  }

  private applyTierAccentForFloor(floor: number) {
    const f = getFloorData(floor);
    const tint =
      f.tier === 'Penthouse'
        ? 0x9c7b38
        : f.tier === '4 BHK'
          ? 0x3f546d
          : 0x5c6873;
    for (const mat of this.apartment.tierAccentMats) {
      mat.color.setHex(tint);
    }
  }

  private applyLightingMood(mood: LightingMood) {
    const p = MOOD_PRESETS[mood];
    _fogColorTarget.set(p.fogColor);
    this.fog.color.copy(_fogColorTarget);
    this.fog.density = this.stage >= 3 ? 0.0018 : p.fogDensity;
    this.scene.background = new THREE.Color(this.stage >= 3 ? (mood === 'morning' ? '#86adc9' : mood === 'sunset' ? '#241c2b' : '#090f1d') : p.bg);
    this.renderer.toneMappingExposure = p.exposure;

    this.tower.skyDomeMat.uniforms.uTopColor.value.set(p.skyTop);
    this.tower.skyDomeMat.uniforms.uMidColor.value.set(p.skyMid);
    this.tower.skyDomeMat.uniforms.uHorizonColor.value.set(p.skyHorizon);
    this.tower.skyDomeMat.uniforms.uGlowColor.value.set(p.skyGlow);
    this.tower.skyDomeMat.uniforms.uGlowStrength.value = p.glowStrength;
    this.tower.waterMat.color.set(p.waterColor);

    this.apartment.backdropSkyMat.uniforms.uTop.value.set(p.skyTop);
    this.apartment.backdropSkyMat.uniforms.uMid.value.set(p.skyMid);
    this.apartment.backdropSkyMat.uniforms.uHorizon.value.set(p.skyHorizon);
    this.apartment.backdropWaterMat.color.set(p.waterColor);

    this.keyLight.color.set(p.keyColor);
    this.keyLight.intensity = p.keyIntensity;
    this.keyLight.position.set(...p.keyPos);

    this.hemiLight.color.set(p.hemiSky);
    this.hemiLight.groundColor.set(p.hemiGround);
    this.hemiLight.intensity = p.hemiIntensity;

    for (const light of this.apartment.interiorLights) {
      light.intensity = 6.0 * p.interiorIntensity;
    }
    for (const mat of this.apartment.lampEmissiveMats) {
      mat.emissiveIntensity = p.emissiveBoost;
    }
    for (const mat of this.apartment.coveLightMats) {
      mat.emissiveIntensity = p.emissiveBoost * 0.85;
    }
    for (const light of this.tower.lobbyLights) {
      light.intensity = 18 * Math.max(0.35, p.interiorIntensity);
    }
  }

  private updateActiveMarkerY(floor: number) {
    const rec = this.tower.floorRecords.find((r) => r.floor === floor);
    if (rec) {
      this.tower.activeMarker.position.y = rec.baseY + FLOOR_HEIGHT * 0.5;
    }
  }

  private startTransition(
    pos: [number, number, number],
    target: [number, number, number],
    duration: number,
  ) {
    this.fromPos.copy(this.camera.position);
    this.fromTarget.copy(this.controls.target);
    this.toPos.set(...pos);
    this.toTarget.set(...target);
    this.transitionStartMs = performance.now();
    this.transitionDurationMs = duration * 1000;
    this.transitionActive = true;
  }

  private handleResize() {
    if (this.disposed) return;
    const width = Math.max(this.mount.clientWidth, 1);
    const height = Math.max(this.mount.clientHeight, 1);
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
    this.requestSoftwareFrame();
  }

  private onControlsStart = () => {
    this.userIsDragging = true;
    this.transitionActive = false;
  };

  private onControlsChange = () => {
    if (this.isSoftwareGl) {
      this.requestSoftwareFrame();
    }
  };

  private onPointerDown = (e: PointerEvent) => {
    this.pointerDownPos.x = e.clientX;
    this.pointerDownPos.y = e.clientY;
    if (this.stage === 4) {
      this.interiorDragging = true;
      this.transitionActive = false;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
    }
  };

  private onPointerMove = (e: PointerEvent) => {
    // Stage 4 smooth first-person click-and-drag 360 look-around
    if (this.stage === 4 && this.interiorDragging) {
      const dx = e.clientX - this.lastPointer.x;
      const dy = e.clientY - this.lastPointer.y;
      this.lastPointer.x = e.clientX;
      this.lastPointer.y = e.clientY;
      this.lookYaw -= dx * 0.0055;
      this.lookPitch = THREE.MathUtils.clamp(this.lookPitch - dy * 0.0045, -0.58, 0.52);
      this.updateInteriorCameraLook();
      this.requestSoftwareFrame();
      return;
    }

    // Raycast floor hover only in Stage 1 and Stage 2
    if (this.stage !== 1 && this.stage !== 2) return;
    const now = performance.now();
    if (now - this.lastRaycastMs < 40) return;
    this.lastRaycastMs = now;

    const rect = this.renderer.domElement.getBoundingClientRect();
    _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(_mouseNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.tower.hitProxies, false);

    if (hits.length > 0) {
      const floor = hits[0].object.userData.floor as number;
      this.hoveredFloor = floor;
      this.renderer.domElement.style.cursor = 'pointer';
      if (this.stage === 2) {
        this.updateActiveMarkerY(floor);
      }
      this.callbacks.onHoverFloor({
        floor,
        x: e.clientX,
        y: e.clientY,
      });
    } else {
      if (this.hoveredFloor !== null) {
        this.hoveredFloor = null;
        this.renderer.domElement.style.cursor = 'grab';
        this.callbacks.onHoverFloor(null);
      }
    }
    if (this.isSoftwareGl) {
      this.requestSoftwareFrame();
    }
  };

  private onPointerUp = (e: PointerEvent) => {
    this.userIsDragging = false;
    this.interiorDragging = false;

    const dist = Math.hypot(e.clientX - this.pointerDownPos.x, e.clientY - this.pointerDownPos.y);
    if (dist > 6) return; // Ignore drags

    if (this.stage === 1 || this.stage === 2) {
      const rect = this.renderer.domElement.getBoundingClientRect();
      _mouseNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      _mouseNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      this.raycaster.setFromCamera(_mouseNdc, this.camera);
      const hits = this.raycaster.intersectObjects(this.tower.hitProxies, false);
      if (hits.length > 0) {
        const floor = hits[0].object.userData.floor as number;
        this.callbacks.onSelectFloor(floor);
      }
    }
  };

  private onPointerLeave = () => {
    this.interiorDragging = false;
    if (this.hoveredFloor !== null) {
      this.hoveredFloor = null;
      this.callbacks.onHoverFloor(null);
    }
  };

  private onContextLost = (e: Event) => {
    e.preventDefault();
    this.callbacks.onContextLost(true);
  };

  private onContextRestored = () => {
    this.callbacks.onContextLost(false);
    this.ensureAnimating();
  };

  private updateInteriorCameraLook() {
    const dirX = Math.sin(this.lookYaw) * Math.cos(this.lookPitch);
    const dirY = Math.sin(this.lookPitch);
    const dirZ = Math.cos(this.lookYaw) * Math.cos(this.lookPitch);
    _camLerpTarget.set(
      this.camera.position.x + dirX * 10,
      this.camera.position.y + dirY * 10,
      this.camera.position.z + dirZ * 10,
    );
    this.camera.lookAt(_camLerpTarget);
  }

  private updateScene(dt: number) {
    this.elapsed += dt;

    // Gentle animated water ripples
    this.textures.waterBump.offset.x = (this.elapsed * 0.015) % 1;
    this.textures.waterBump.offset.y = (this.elapsed * 0.008) % 1;

    // Subtle idle camera breathing sway on Stage 1 when user isn't dragging or transitioning
    if (this.stage === 1 && !this.transitionActive && !this.userIsDragging && !this.isSoftwareGl) {
      const swayX = Math.sin(this.elapsed * 0.2) * 2.4;
      const swayY = Math.cos(this.elapsed * 0.16) * 0.7;
      this.camera.position.x = 48 + swayX;
      this.camera.position.y = 28 + swayY;
      this.camera.lookAt(-3.5, 23.5, 0);
    }

    // Cubic ease-in-out camera transitions driven by real wall-clock time
    const nowMs = performance.now();
    if (this.transitionActive) {
      const t = Math.min(1, (nowMs - this.transitionStartMs) / Math.max(1, this.transitionDurationMs));
      const e = easeInOutCubic(t);
      _camLerpPos.lerpVectors(this.fromPos, this.toPos, e);
      _camLerpTarget.lerpVectors(this.fromTarget, this.toTarget, e);
      this.camera.position.copy(_camLerpPos);
      this.controls.target.copy(_camLerpTarget);
      if (this.stage === 4) {
        this.camera.lookAt(_camLerpTarget);
      }
      if (t >= 1) {
        this.transitionActive = false;
      }
    }

    // Smooth exploded-floor → dollhouse cutaway interpolation driven by wall-clock time
    if (Math.abs(this.explodeFactor - this.targetExplodeFactor) > 0.002) {
      const et = Math.min(1, (nowMs - this.explodeStart) / Math.max(1, this.explodeDuration));
      this.explodeFactor = THREE.MathUtils.lerp(
        this.explodeFrom,
        this.targetExplodeFactor,
        easeInOutCubic(et),
      );
      if (et >= 1) {
        this.explodeFactor = this.targetExplodeFactor;
      }
    } else {
      this.explodeFactor = this.targetExplodeFactor;
    }

    const ef = this.explodeFactor;
    // Animate tower parting / receding cleanly into backdrop
    this.tower.root.visible = ef < 0.96;
    if (this.tower.root.visible) {
      this.tower.podiumGroup.position.y = 0.54 - ef * 18;
      this.tower.crownGroup.position.y =
        0.54 + 5.4 + 0.25 + 21 * FLOOR_HEIGHT + ef * 28;
      for (const rec of this.tower.floorRecords) {
        if (rec.floor > this.selectedFloor) {
          rec.group.position.y = rec.baseY + ef * 24;
        } else if (rec.floor < this.selectedFloor) {
          rec.group.position.y = rec.baseY - ef * 18;
        } else {
          rec.group.position.y = rec.baseY + ef * 2.5;
        }
        const isHighlighted =
          this.hoveredFloor === rec.floor ||
          (this.stage === 2 && this.hoveredFloor === null && this.selectedFloor === rec.floor);
        const targetStrip = isHighlighted ? 2.1 : 0.08;
        const targetCoreEmissive = isHighlighted ? 1.55 : rec.floor >= 22 ? 0.85 : 0.56;
        rec.edgeStripMat.emissiveIntensity = THREE.MathUtils.damp(
          rec.edgeStripMat.emissiveIntensity,
          targetStrip,
          10,
          dt,
        );
        rec.coreGlassMat.emissiveIntensity = THREE.MathUtils.damp(
          rec.coreGlassMat.emissiveIntensity,
          targetCoreEmissive,
          10,
          dt,
        );
      }
      this.tower.skylineGroup.position.y = -ef * 26;
      this.tower.waterMesh.position.y = -0.35 - ef * 22;
    }

    // Show & gracefully scale up the 3D dollhouse apartment
    this.apartment.root.visible = ef > 0.08;
    if (this.apartment.root.visible) {
      const s = THREE.MathUtils.clamp((ef - 0.08) / 0.85, 0.01, 1);
      this.apartment.root.scale.setScalar(0.84 + s * 0.16);
      this.apartment.root.position.y = 24.5 + s * 1.5;
      // Keep north bay glass open-feel in Stage 3 dollhouse & crisp full view in Stage 4
      this.apartment.cutawayWallFront.visible = true;
    }

    // Background adapts seamlessly between exterior twilight bay and studio charcoal dollhouse
    const moodP = MOOD_PRESETS[this.mood];
    if (ef > 0.2 && this.stage === 3) {
      this.scene.background = new THREE.Color(
        this.mood === 'morning' ? '#6c8dab' : this.mood === 'sunset' ? '#201929' : '#090f1d',
      );
      this.fog.density = 0.0022;
    } else if (this.stage !== 4) {
      this.scene.background = new THREE.Color(moodP.bg);
      this.fog.density = moodP.fogDensity;
    }

    if (this.controls.enabled && !this.transitionActive) {
      this.controls.update();
    }

    // Subtle gentle ambient glow pulse on apartment media screen
    this.apartment.screenMat.emissiveIntensity = 0.52 + Math.sin(this.elapsed * 0.8) * 0.1;

    // Project 3D room hotspot pins onto screen in Stage 3
    if (this.stage === 3) {
      const now = performance.now();
      if (now - this.lastHotspotPushMs > 32) {
        this.lastHotspotPushMs = now;
        const w = this.mount.clientWidth;
        const h = this.mount.clientHeight;
        const aptY = this.apartment.root.position.y;
        const scale = this.apartment.root.scale.x;
        const projected: ProjectedHotspot[] = ROOM_HOTSPOTS.map((hs) => {
          _projVec.set(hs.anchor[0] * scale, aptY + hs.anchor[1] * scale, hs.anchor[2] * scale);
          _projVec.project(this.camera);
          const visible = _projVec.z >= -1 && _projVec.z <= 1;
          return {
            id: hs.id,
            label: hs.label,
            shortLabel: hs.shortLabel,
            x: (_projVec.x * 0.5 + 0.5) * w,
            y: (-_projVec.y * 0.5 + 0.5) * h,
            visible,
          };
        });
        this.callbacks.onHotspotsProjected(projected);
      }
    }
  }

  private renderOnce() {
    const now = performance.now();
    const dt = Math.min(0.05, Math.max(0.001, (now - this.lastTickMs) / 1000));
    this.lastTickMs = now;
    this.updateScene(dt);
    this.renderer.render(this.scene, this.camera);
  }

  private afterDraw(cb: () => void) {
    const gl = this.renderer.getContext() as WebGL2RenderingContext;
    if (gl && typeof gl.fenceSync === 'function') {
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (this.disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          this.frameId = window.setTimeout(poll, 8);
        } else {
          if (sync) gl.deleteSync(sync);
          this.frameId = window.setTimeout(cb, 85);
        }
      };
      this.frameId = window.setTimeout(poll, 8);
    } else {
      this.frameId = window.setTimeout(cb, 120);
    }
  }

  private ensureAnimating() {
    this.needsContinuous = true;
    if (this.isSoftwareGl) {
      this.requestSoftwareFrame();
    }
  }

  private requestSoftwareFrame() {
    if (!this.isSoftwareGl || this.disposed) return;
    if (this.renderBusy) {
      this.renderDirty = true;
      return;
    }
    this.renderBusy = true;
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderDirty = false;
      this.renderOnce();
      const stillTransitioning =
        this.transitionActive || Math.abs(this.explodeFactor - this.targetExplodeFactor) > 0.005;
      const done = () => {
        this.renderBusy = false;
        if (this.renderDirty || stillTransitioning) {
          this.requestSoftwareFrame();
        }
      };
      this.afterDraw(done);
    });
  }

  private scheduleNextFrame() {
    if (this.disposed) return;
    if (this.isSoftwareGl) {
      // Software WebGL renders cleanly on demand so headless browser & screenshot tools stay crisp and snappy
      this.requestSoftwareFrame();
      return;
    }
    this.frameId = requestAnimationFrame(() => {
      if (this.disposed) return;
      this.renderOnce();
      if (this.needsContinuous || performance.now() - this.sceneStartTime < 500) {
        this.scheduleNextFrame();
      }
    });
  }

  public getDiagnostics() {
    return {
      stage: this.stage,
      selectedFloor: this.selectedFloor,
      activeRoom: this.activeRoom,
      mood: this.mood,
      isSoftwareGl: this.isSoftwareGl,
      explodeFactor: Number(this.explodeFactor.toFixed(2)),
    };
  }

  public dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.frameId);
    clearTimeout(this.frameId);
    this.resizeObserver.disconnect();

    const dom = this.renderer.domElement;
    dom.removeEventListener('pointermove', this.onPointerMove);
    dom.removeEventListener('pointerdown', this.onPointerDown);
    dom.removeEventListener('pointerup', this.onPointerUp);
    dom.removeEventListener('pointerleave', this.onPointerLeave);
    dom.removeEventListener('webglcontextlost', this.onContextLost);
    dom.removeEventListener('webglcontextrestored', this.onContextRestored);

    this.controls.removeEventListener('start', this.onControlsStart);
    this.controls.removeEventListener('change', this.onControlsChange);
    this.controls.dispose();

    this.tower.dispose();
    this.apartment.dispose();
    this.textures.dispose();
    this.renderer.dispose();
    if (dom.parentElement === this.mount) {
      this.mount.removeChild(dom);
    }
  }
}
