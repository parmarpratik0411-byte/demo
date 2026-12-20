import * as THREE from 'three';
import { MAX_FLOOR, MIN_FLOOR, TOWER_FLOORS } from '../data/towerData';
import type { ProceduralTextureSet } from './textures';

export const FLOOR_HEIGHT = 1.68;
export const PODIUM_HEIGHT = 5.4;

export interface FloorGroupRecord {
  floor: number;
  group: THREE.Group;
  baseY: number;
  coreGlassMat: THREE.MeshStandardMaterial;
  edgeStripMat: THREE.MeshStandardMaterial;
  proxyMesh: THREE.Mesh;
}

export interface TowerSceneParts {
  root: THREE.Group;
  towerGroup: THREE.Group;
  podiumGroup: THREE.Group;
  crownGroup: THREE.Group;
  skylineGroup: THREE.Group;
  waterMesh: THREE.Mesh;
  waterMat: THREE.MeshStandardMaterial;
  skyDomeMat: THREE.ShaderMaterial;
  floorRecords: FloorGroupRecord[];
  hitProxies: THREE.Mesh[];
  activeMarker: THREE.Group;
  lobbyLights: THREE.PointLight[];
  poolWaterMat: THREE.MeshPhysicalMaterial;
  dispose: () => void;
}

export function buildTowerEnvironment(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): TowerSceneParts {
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    materials.push(m);
    return m;
  };

  const root = new THREE.Group();
  const towerGroup = new THREE.Group();
  root.add(towerGroup);

  // Shared materials
  const travertineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xd8cfc0,
      map: textures.travertineColor,
      bumpMap: textures.travertineBump,
      bumpScale: 0.04,
      roughness: 0.82,
      metalness: 0.04,
      envMapIntensity: 0.45,
    }),
  );

  const darkBronzeMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x1d1b1a,
      roughness: 0.36,
      metalness: 0.8,
      envMapIntensity: 0.7,
    }),
  );

  const champagneMetalMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      roughness: 0.24,
      metalness: 0.92,
      clearcoat: 0.4,
      envMapIntensity: 0.95,
    }),
  );

  const balconyGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x89b3dd,
      transparent: true,
      opacity: 0.28,
      roughness: 0.08,
      metalness: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide,
      envMapIntensity: 0.55,
    }),
  );

  const warmLobbyMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffe9be,
      emissive: 0xf4bc62,
      emissiveIntensity: 2.1,
      roughness: 0.18,
    }),
  );

  const darkStoneMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x101521,
      roughness: 0.72,
      metalness: 0.14,
      envMapIntensity: 0.35,
    }),
  );

  // --- 1. SKY DOME (rich blue-hour twilight gradient) ---
  const skyDomeMat = trackMat(
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      uniforms: {
        uTopColor: { value: new THREE.Color('#071128') },
        uMidColor: { value: new THREE.Color('#162f5a') },
        uHorizonColor: { value: new THREE.Color('#344e78') },
        uGlowColor: { value: new THREE.Color('#d99a5e') },
        uGlowStrength: { value: 0.34 },
      },
      vertexShader: `
        varying vec3 vWorldPosition;
        void main() {
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPosition = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uTopColor;
        uniform vec3 uMidColor;
        uniform vec3 uHorizonColor;
        uniform vec3 uGlowColor;
        uniform float uGlowStrength;
        varying vec3 vWorldPosition;
        void main() {
          vec3 dir = normalize(vWorldPosition);
          float h = clamp(dir.y, 0.0, 1.0);
          vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.22, h));
          col = mix(col, uTopColor, smoothstep(0.18, 0.62, h));
          // Subtle warm coastal glow behind the bay horizon
          float sunSide = max(0.0, dot(normalize(vec3(dir.x, max(dir.y, 0.0), dir.z)), normalize(vec3(0.32, 0.14, -0.94))));
          float glow = pow(sunSide, 3.2) * (1.0 - smoothstep(0.0, 0.48, h)) * uGlowStrength;
          col += uGlowColor * glow;
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  const skyDome = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(290, 28, 18)), skyDomeMat);
  root.add(skyDome);

  // --- 2. WATERFRONT PLANE & QUAY PROMENADE ---
  const waterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x07172f,
      roughness: 0.2,
      metalness: 0.62,
      bumpMap: textures.waterBump,
      bumpScale: 0.14,
      envMapIntensity: 0.24,
    }),
  );
  const waterMesh = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(460, 460, 1, 1)), waterMat);
  waterMesh.rotation.x = -Math.PI / 2;
  waterMesh.position.y = -0.35;
  waterMesh.receiveShadow = true;
  root.add(waterMesh);

  // Warm golden reflection shimmer strip on the dark blue bay below the tower
  const shimmerMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf5c77a,
      transparent: true,
      opacity: 0.12,
      depthWrite: false,
    }),
  );
  const shimmer = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(20, 88)), shimmerMat);
  shimmer.rotation.x = -Math.PI / 2;
  shimmer.position.set(0, -0.3, 52);
  root.add(shimmer);

  // Waterfront promenade peninsula / quay directly beneath tower
  const quayGroup = new THREE.Group();
  const quayDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36, 0.75, 28)), darkStoneMat);
  quayDeck.position.set(0, -0.05, 0);
  quayDeck.receiveShadow = true;
  quayGroup.add(quayDeck);

  // Chamfered travertine promenade apron & sea-wall edge trim
  const apron = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(28, 0.25, 20)), travertineMat);
  apron.position.set(0, 0.42, 0);
  apron.receiveShadow = true;
  quayGroup.add(apron);

  const seaWallTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(36.3, 0.12, 28.3)), champagneMetalMat);
  seaWallTrim.position.set(0, 0.34, 0);
  quayGroup.add(seaWallTrim);

  // Decorative reflecting pool flanking the entrance plaza
  const entryPool = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(10.5, 0.08, 4.2)),
    trackMat(
      new THREE.MeshStandardMaterial({
        color: 0x0c2440,
        roughness: 0.08,
        metalness: 0.88,
      }),
    ),
  );
  entryPool.position.set(-6.5, 0.57, 7.6);
  quayGroup.add(entryPool);

  const entryPoolR = entryPool.clone();
  entryPoolR.position.set(6.5, 0.57, 7.6);
  quayGroup.add(entryPoolR);

  // Waterfront promenade warm bollard lights (InstancedMesh)
  const bollardGeo = trackGeo(new THREE.CylinderGeometry(0.11, 0.14, 0.82, 8));
  const bollardCapGeo = trackGeo(new THREE.CylinderGeometry(0.12, 0.12, 0.16, 8));
  const bollardPositions: [number, number][] = [];
  for (let x = -15; x <= 15; x += 5) {
    bollardPositions.push([x, 12.6]);
    bollardPositions.push([x, -12.6]);
  }
  const bollardBodies = new THREE.InstancedMesh(bollardGeo, darkBronzeMat, bollardPositions.length);
  const bollardCaps = new THREE.InstancedMesh(bollardCapGeo, warmLobbyMat, bollardPositions.length);
  const tmpM = new THREE.Matrix4();
  bollardPositions.forEach(([bx, bz], idx) => {
    tmpM.makeTranslation(bx, 0.72, bz);
    bollardBodies.setMatrixAt(idx, tmpM);
    tmpM.makeTranslation(bx, 1.18, bz);
    bollardCaps.setMatrixAt(idx, tmpM);
  });
  bollardBodies.computeBoundingSphere();
  bollardCaps.computeBoundingSphere();
  quayGroup.add(bollardBodies, bollardCaps);

  // Sculptural coastal planter trees (multi-part groups)
  const trunkMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x4b3b2c, roughness: 0.9 }));
  const foliageMat = trackMat(new THREE.MeshStandardMaterial({ color: 0x243b2c, roughness: 0.78 }));
  const treeCoords: [number, number, number][] = [
    [-13.5, 0.35, 8.5],
    [-14.2, 0.35, 2.2],
    [13.5, 0.35, 8.5],
    [14.2, 0.35, 2.2],
    [-13.5, 0.35, -7.8],
    [13.5, 0.35, -7.8],
  ];
  for (const [tx, ty, tz] of treeCoords) {
    const tGroup = new THREE.Group();
    const planter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.2, 0.55, 2.2)), travertineMat);
    planter.position.y = 0.275;
    tGroup.add(planter);
    const trunk = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 2.2, 7)), trunkMat);
    trunk.position.y = 1.45;
    tGroup.add(trunk);
    const canopy1 = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(1.15, 1)), foliageMat);
    canopy1.position.set(0, 2.85, 0);
    canopy1.scale.set(1.15, 0.78, 1.05);
    tGroup.add(canopy1);
    const canopy2 = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.75, 1)), foliageMat);
    canopy2.position.set(0.65, 2.45, 0.35);
    tGroup.add(canopy2);
    tGroup.position.set(tx, ty, tz);
    quayGroup.add(tGroup);
  }
  root.add(quayGroup);

  // --- 3. PODIUM & DOUBLE-HEIGHT WARM-GOLD ENTRANCE LOBBY ---
  const podiumGroup = new THREE.Group();
  podiumGroup.position.y = 0.54;

  // Main podium stone core
  const podiumCore = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(19.2, PODIUM_HEIGHT, 13.6)),
    darkStoneMat,
  );
  podiumCore.position.y = PODIUM_HEIGHT / 2;
  podiumCore.castShadow = !isSoftwareGl;
  podiumCore.receiveShadow = true;
  podiumGroup.add(podiumCore);

  // Double-height glowing warm-gold entrance lobby atrium (clearly proud of stone core)
  const lobbyGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(17.8, 3.85, 14.0)),
    warmLobbyMat,
  );
  lobbyGlass.position.y = 2.08;
  podiumGroup.add(lobbyGlass);

  // Vertical sculptural colonnade ribs across the lobby front & rear
  const colGeo = trackGeo(new THREE.BoxGeometry(0.55, 4.4, 0.72));
  for (let cx = -8.4; cx <= 8.4; cx += 2.8) {
    const colFront = new THREE.Mesh(colGeo, travertineMat);
    colFront.position.set(cx, 2.2, 7.12);
    podiumGroup.add(colFront);
    const colBack = new THREE.Mesh(colGeo, travertineMat);
    colBack.position.set(cx, 2.2, -7.12);
    podiumGroup.add(colBack);
  }

  // Cantilevered porte-cochère entrance canopy with champagne soffit glow
  const canopy = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.6, 0.42, 4.2)), darkBronzeMat);
  canopy.position.set(0, 3.7, 9.0);
  canopy.castShadow = !isSoftwareGl;
  podiumGroup.add(canopy);
  const canopyGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.8, 0.08, 3.4)), warmLobbyMat);
  canopyGlow.position.set(0, 3.48, 9.0);
  podiumGroup.add(canopyGlow);
  const canopyTrim = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(11.8, 0.08, 4.35)), champagneMetalMat);
  canopyTrim.position.set(0, 3.92, 9.0);
  podiumGroup.add(canopyTrim);

  // Podium amenity terrace cornice (Level 3 transition band)
  const podiumCornice = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(20.6, 0.65, 14.8)),
    travertineMat,
  );
  podiumCornice.position.y = PODIUM_HEIGHT - 0.12;
  podiumCornice.castShadow = !isSoftwareGl;
  podiumCornice.receiveShadow = true;
  podiumGroup.add(podiumCornice);

  // Subtle brass strip along podium cornice
  const podiumStrip = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(20.75, 0.1, 14.95)),
    champagneMetalMat,
  );
  podiumStrip.position.y = PODIUM_HEIGHT + 0.16;
  podiumGroup.add(podiumStrip);

  const lobbyLights: THREE.PointLight[] = [];
  const lobbyPt = new THREE.PointLight(0xffcb78, 18, 22, 1.8);
  lobbyPt.position.set(0, 2.8, 10.5);
  podiumGroup.add(lobbyPt);
  lobbyLights.push(lobbyPt);

  towerGroup.add(podiumGroup);

  // --- 4. 21 RESIDENTIAL FLOORS (FLOORS 4 TO 24) ---
  const floorRecords: FloorGroupRecord[] = [];
  const hitProxies: THREE.Mesh[] = [];

  const slabGeoStandard = trackGeo(new THREE.BoxGeometry(16.6, 0.34, 11.4));
  const slabGeoPenthouse = trackGeo(new THREE.BoxGeometry(15.2, 0.38, 10.6));
  const railFrontGeoStd = trackGeo(new THREE.BoxGeometry(16.4, 0.48, 0.08));
  const railSideGeoStd = trackGeo(new THREE.BoxGeometry(0.08, 0.48, 11.2));
  const railFrontGeoPH = trackGeo(new THREE.BoxGeometry(15.0, 0.52, 0.08));
  const railSideGeoPH = trackGeo(new THREE.BoxGeometry(0.08, 0.52, 10.4));
  const coreGeoStd = trackGeo(new THREE.BoxGeometry(13.8, FLOOR_HEIGHT - 0.34, 9.0));
  const coreGeoPH = trackGeo(new THREE.BoxGeometry(12.2, FLOOR_HEIGHT - 0.38, 8.2));
  const finGeo = trackGeo(new THREE.BoxGeometry(0.32, FLOOR_HEIGHT, 0.85));
  const proxyGeo = trackGeo(new THREE.BoxGeometry(18.0, FLOOR_HEIGHT, 12.8));

  const hiddenProxyMat = trackMat(
    new THREE.MeshBasicMaterial({
      visible: false,
    }),
  );

  for (const floorData of TOWER_FLOORS) {
    const f = floorData.floor;
    const isPenthouse = f >= 22;
    const floorIdx = f - MIN_FLOOR;
    const baseY = 0.54 + PODIUM_HEIGHT + 0.25 + floorIdx * FLOOR_HEIGHT;

    const fGroup = new THREE.Group();
    fGroup.position.y = baseY;

    // Sculptural stepped cantilevered travertine slab with subtle architectural wave offset
    const offsetZ = Math.sin(floorIdx * 0.45) * 0.42;
    const slab = new THREE.Mesh(
      isPenthouse ? slabGeoPenthouse : slabGeoStandard,
      travertineMat,
    );
    slab.position.set(0, 0.17, offsetZ);
    slab.castShadow = !isSoftwareGl;
    slab.receiveShadow = true;
    fGroup.add(slab);

    // Individual material per floor for smooth champagne-gold hover illumination
    const coreGlassMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: textures.facadeGlassColor,
        emissiveMap: textures.facadeGlassEmissive,
        emissive: new THREE.Color(f >= 22 ? 0xf5c77a : 0xeab96d),
        emissiveIntensity: floorData.status === 'sold' ? 0.3 : 0.62,
        roughness: 0.16,
        metalness: 0.72,
      }),
    );

    const core = new THREE.Mesh(isPenthouse ? coreGeoPH : coreGeoStd, coreGlassMat);
    core.position.set(0, 0.34 + (FLOOR_HEIGHT - 0.34) / 2, offsetZ * 0.35);
    fGroup.add(core);

    // Recessed corner bronze fins (architectural vertical articulation)
    const finX = isPenthouse ? 6.15 : 6.95;
    const finZ = isPenthouse ? 4.15 : 4.55;
    const finOffsets: [number, number][] = [
      [-finX, finZ + offsetZ * 0.35],
      [finX, finZ + offsetZ * 0.35],
      [-finX, -finZ + offsetZ * 0.35],
      [finX, -finZ + offsetZ * 0.35],
      [0, finZ + offsetZ * 0.35],
    ];
    for (const [fx, fz] of finOffsets) {
      const fin = new THREE.Mesh(finGeo, darkBronzeMat);
      fin.position.set(fx, FLOOR_HEIGHT / 2, fz);
      fGroup.add(fin);
    }

    // Wrap-around frameless balcony glass railings
    const rFront = new THREE.Mesh(isPenthouse ? railFrontGeoPH : railFrontGeoStd, balconyGlassMat);
    rFront.position.set(0, 0.56, offsetZ + (isPenthouse ? 5.22 : 5.62));
    fGroup.add(rFront);

    const rBack = new THREE.Mesh(isPenthouse ? railFrontGeoPH : railFrontGeoStd, balconyGlassMat);
    rBack.position.set(0, 0.56, offsetZ - (isPenthouse ? 5.22 : 5.62));
    fGroup.add(rBack);

    const rLeft = new THREE.Mesh(isPenthouse ? railSideGeoPH : railSideGeoStd, balconyGlassMat);
    rLeft.position.set(isPenthouse ? -7.52 : -8.32, 0.56, offsetZ);
    fGroup.add(rLeft);

    const rRight = new THREE.Mesh(isPenthouse ? railSideGeoPH : railSideGeoStd, balconyGlassMat);
    rRight.position.set(isPenthouse ? 7.52 : 8.32, 0.56, offsetZ);
    fGroup.add(rRight);

    // Subtle champagne-gold edge highlight strip (lights up intensely on hover / active selection)
    const edgeStripMat = trackMat(
      new THREE.MeshStandardMaterial({
        color: 0xf5c77a,
        emissive: 0xf5c77a,
        emissiveIntensity: 0.08,
        roughness: 0.3,
        metalness: 0.85,
      }),
    );
    const edgeStrip = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(isPenthouse ? 15.32 : 16.72, 0.08, isPenthouse ? 10.72 : 11.52)),
      edgeStripMat,
    );
    edgeStrip.position.set(0, 0.28, offsetZ);
    fGroup.add(edgeStrip);

    // Raycast hit proxy mesh (keeps raycasting fast & clean)
    const proxy = new THREE.Mesh(proxyGeo, hiddenProxyMat);
    proxy.position.set(0, FLOOR_HEIGHT / 2, offsetZ * 0.5);
    proxy.userData.floor = f;
    fGroup.add(proxy);
    hitProxies.push(proxy);

    towerGroup.add(fGroup);
    floorRecords.push({
      floor: f,
      group: fGroup,
      baseY,
      coreGlassMat,
      edgeStripMat,
      proxyMesh: proxy,
    });
  }

  // --- 5. ROOFTOP CROWN & INFINITY POOL DECK (LEVEL 25) ---
  const crownBaseY = 0.54 + PODIUM_HEIGHT + 0.25 + (MAX_FLOOR - MIN_FLOOR + 1) * FLOOR_HEIGHT;
  const crownGroup = new THREE.Group();
  crownGroup.position.y = crownBaseY;

  const crownDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.2, 0.65, 11.4)), travertineMat);
  crownDeck.position.y = 0.32;
  crownDeck.castShadow = !isSoftwareGl;
  crownGroup.add(crownDeck);

  // Crown perimeter glass wind screen
  const crownRailF = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.0, 0.82, 0.1)), balconyGlassMat);
  crownRailF.position.set(0, 1.05, 5.62);
  crownGroup.add(crownRailF);
  const crownRailB = crownRailF.clone();
  crownRailB.position.z = -5.62;
  crownGroup.add(crownRailB);

  // Glowing infinity pool water basin
  const poolWaterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0x197ea6,
      emissive: 0x0b4c6b,
      emissiveIntensity: 0.65,
      roughness: 0.08,
      metalness: 0.25,
      clearcoat: 1.0,
    }),
  );
  const poolBasin = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(10.6, 0.24, 4.4)), poolWaterMat);
  poolBasin.position.set(-1.5, 0.72, 2.2);
  crownGroup.add(poolBasin);

  // Teak poolside deck & loungers
  const teakMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.teakDeckColor,
      roughness: 0.72,
    }),
  );
  const poolDeck = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.2, 0.14, 4.8)), teakMat);
  poolDeck.position.set(0, 0.68, -2.6);
  crownGroup.add(poolDeck);

  for (let lx = -4.2; lx <= 2.4; lx += 2.2) {
    const lounger = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.95, 0.24, 2.0)),
      trackMat(new THREE.MeshStandardMaterial({ color: 0xe6dfd2, roughness: 0.85 })),
    );
    lounger.position.set(lx, 0.86, -2.4);
    crownGroup.add(lounger);
  }

  // Sculptural pergola & illuminated champagne crown halo
  const pergolaCore = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.6, 3.1, 4.2)), darkBronzeMat);
  pergolaCore.position.set(3.8, 2.2, -2.2);
  crownGroup.add(pergolaCore);
  const pergolaGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(5.2, 1.8, 4.3)), warmLobbyMat);
  pergolaGlow.position.set(3.8, 1.9, -2.2);
  crownGroup.add(pergolaGlow);

  // Architectural roof blade halo with warm gold crest
  const crownBlade = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(16.6, 0.3, 0.6)), champagneMetalMat);
  crownBlade.position.set(0, 3.85, -2.2);
  crownGroup.add(crownBlade);
  const crownColL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 3.4, 0.6)), travertineMat);
  crownColL.position.set(-7.6, 2.1, -2.2);
  crownGroup.add(crownColL);
  const crownColR = crownColL.clone();
  crownColR.position.x = 7.6;
  crownGroup.add(crownColR);

  // Beacon spire
  const spire = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.16, 4.4, 8)), champagneMetalMat);
  spire.position.set(3.8, 5.8, -2.2);
  crownGroup.add(spire);
  const beaconTip = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.18, 10, 10)), warmLobbyMat);
  beaconTip.position.set(3.8, 8.05, -2.2);
  crownGroup.add(beaconTip);

  towerGroup.add(crownGroup);

  // --- 6. ACTIVE FLOOR 3D GOLD MARKER (STAGE 2 ELEVATION PICKER) ---
  const activeMarker = new THREE.Group();
  const markerRingMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: 0xf5c77a,
      side: THREE.DoubleSide,
    }),
  );
  const markerDot = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.32, 14, 14)), markerRingMat);
  const markerHalo = new THREE.Mesh(trackGeo(new THREE.RingGeometry(0.52, 0.66, 24)), markerRingMat);
  const markerLine = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.8, 0.06, 0.06)), markerRingMat);
  markerLine.position.x = -1.1;
  activeMarker.add(markerDot, markerHalo, markerLine);
  activeMarker.position.set(10.6, 20, 4.8);
  activeMarker.visible = false;
  towerGroup.add(activeMarker);

  // --- 7. SURROUNDING DARK CITY SKYLINE SILHOUETTES ---
  const skylineGroup = new THREE.Group();
  const skylineMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x070d1c,
      map: textures.skylineWindowColor,
      emissiveMap: textures.skylineWindowColor,
      emissive: new THREE.Color(0x88acd4),
      emissiveIntensity: 0.34,
      roughness: 0.65,
      metalness: 0.32,
      envMapIntensity: 0.25,
    }),
  );

  const cityBlocks: [number, number, number, number, number][] = [
    // [x, z, width, height, depth]
    [-58, -42, 13, 30, 10],
    [-76, -24, 15, 22, 12],
    [-42, -62, 11, 42, 10],
    [-92, -46, 16, 26, 14],
    [54, -44, 14, 34, 11],
    [72, -26, 12, 24, 10],
    [42, -66, 15, 38, 12],
    [88, -50, 17, 25, 12],
    [-20, -82, 16, 26, 11],
    [14, -88, 19, 32, 12],
    [-64, -76, 14, 19, 11],
    [68, -74, 14, 21, 12],
  ];

  for (const [bx, bz, bw, bh, bd] of cityBlocks) {
    const bGeo = trackGeo(new THREE.BoxGeometry(bw, bh, bd));
    const mesh = new THREE.Mesh(bGeo, skylineMat);
    mesh.position.set(bx, bh / 2 - 0.5, bz);
    skylineGroup.add(mesh);

    // Subtle rooftop accent silhouette
    const cap = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(bw * 0.72, 1.4, bd * 0.72)), darkStoneMat);
    cap.position.set(bx, bh + 0.2, bz);
    skylineGroup.add(cap);
  }
  root.add(skylineGroup);

  return {
    root,
    towerGroup,
    podiumGroup,
    crownGroup,
    skylineGroup,
    waterMesh,
    waterMat,
    skyDomeMat,
    floorRecords,
    hitProxies,
    activeMarker,
    lobbyLights,
    poolWaterMat,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
