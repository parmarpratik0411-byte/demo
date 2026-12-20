import * as THREE from 'three';
import type { ProceduralTextureSet } from './textures';

export interface ApartmentSceneParts {
  root: THREE.Group;
  coveLightMats: THREE.MeshStandardMaterial[];
  interiorLights: THREE.PointLight[];
  lampEmissiveMats: THREE.MeshStandardMaterial[];
  screenMat: THREE.MeshStandardMaterial;
  cutawayWallFront: THREE.Group;
  backdropHorizon: THREE.Group;
  backdropSkyMat: THREE.ShaderMaterial;
  backdropWaterMat: THREE.MeshStandardMaterial;
  tierAccentMats: THREE.MeshStandardMaterial[];
  dispose: () => void;
}

/**
 * Builds an architecturally proportioned 14m × 9.6m × 3.2m luxury sky residence cutaway.
 * - Zone 1 (Living & Dining): X [-6.6 .. 1.8], Z [-3.0 .. 3.4]
 * - Zone 2 (Open Designer Kitchen): X [-2.4 .. 1.8], Z [0.8 .. 3.3]
 * - Zone 3 (Master Suite & En-suite Bath): X [2.0 .. 6.6], Z [-3.0 .. 3.4]
 * - Zone 4 (Guest / Second Bedroom): X [-6.6 .. -2.6], Z [1.0 .. 3.4] (tucked left-back wing)
 * - Zone 5 (Panoramic Sky Deck Balcony): X [-6.8 .. 6.8], Z [-5.1 .. -3.1]
 */
export function buildApartmentDollhouse(
  textures: ProceduralTextureSet,
  isSoftwareGl: boolean,
): ApartmentSceneParts {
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
  const coveLightMats: THREE.MeshStandardMaterial[] = [];
  const interiorLights: THREE.PointLight[] = [];
  const lampEmissiveMats: THREE.MeshStandardMaterial[] = [];
  const tierAccentMats: THREE.MeshStandardMaterial[] = [];

  // Shared PBR Materials (all using procedural CanvasTextures + varied roughness)
  const oakFloorMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.oakColor,
      bumpMap: textures.oakBump,
      bumpScale: 0.025,
      roughness: 0.56,
      metalness: 0.04,
    }),
  );

  const marbleMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.marbleColor,
      roughnessMap: textures.marbleRoughness,
      roughness: 0.24,
      metalness: 0.06,
    }),
  );

  const rugMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.rugColor,
      bumpMap: textures.rugBump,
      bumpScale: 0.04,
      roughness: 0.94,
      metalness: 0.0,
    }),
  );

  const teakMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.teakDeckColor,
      roughness: 0.68,
      metalness: 0.05,
    }),
  );

  const plasterWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xcfc6b8,
      roughness: 0.9,
      metalness: 0.0,
    }),
  );

  const exteriorSlabMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x202634,
      roughness: 0.7,
      metalness: 0.18,
    }),
  );

  const travertineWallMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: textures.travertineColor,
      bumpMap: textures.travertineBump,
      bumpScale: 0.03,
      roughness: 0.8,
    }),
  );

  const walnutMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x4b3526,
      roughness: 0.62,
      metalness: 0.05,
    }),
  );

  const matteCharcoalMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x20242d,
      roughness: 0.58,
      metalness: 0.22,
    }),
  );

  const creamFabricMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xede6da,
      roughness: 0.92,
      metalness: 0.0,
    }),
  );

  const taupeFabricMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b8e7f,
      roughness: 0.88,
      metalness: 0.0,
    }),
  );

  const cognacLeatherMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x7b4c2d,
      roughness: 0.48,
      metalness: 0.05,
    }),
  );

  const linenBedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f1ea,
      roughness: 0.9,
    }),
  );

  const throwBlanketMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x48566a,
      roughness: 0.92,
    }),
  );
  tierAccentMats.push(throwBlanketMat);

  const brassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      roughness: 0.22,
      metalness: 0.92,
      clearcoat: 0.35,
    }),
  );

  const ceramicWhiteMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xf8f6f2,
      roughness: 0.18,
      metalness: 0.05,
    }),
  );

  const glassRailingMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: 0xaad0f0,
      transparent: true,
      opacity: 0.26,
      roughness: 0.06,
      metalness: 0.1,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  const leafMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f5339,
      roughness: 0.72,
    }),
  );

  const coveLedMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff0d4,
      emissive: 0xf5c77a,
      emissiveIntensity: 1.75,
      roughness: 0.2,
    }),
  );
  coveLightMats.push(coveLedMat);

  const lampMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0xfff4de,
      emissive: 0xf5c77a,
      emissiveIntensity: 1.9,
      roughness: 0.25,
    }),
  );
  lampEmissiveMats.push(lampMat);

  const shadowMat = trackMat(
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
    }),
  );

  // Helper to place grounded contact shadows under major furniture
  const addShadowDisc = (x: number, z: number, sx: number, sz: number, y = 0.025) => {
    const disc = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(sx, sz)), shadowMat);
    disc.rotation.x = -Math.PI / 2;
    disc.position.set(x, y, z);
    root.add(disc);
  };

  // --- STRUCTURAL BASE SLAB & FLOORING ---
  const baseSlab = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(14.4, 0.46, 9.6)),
    exteriorSlabMat,
  );
  baseSlab.position.set(0, -0.23, -0.6);
  baseSlab.receiveShadow = true;
  root.add(baseSlab);

  // Subtle champagne brass plinth reveal around cutaway floorplate
  const brassPlinth = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(14.5, 0.06, 9.7)),
    brassMat,
  );
  brassPlinth.position.set(0, -0.02, -0.6);
  root.add(brassPlinth);

  // Main interior oak floor (Y = 0.01)
  const mainFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(13.6, 0.04, 6.9)),
    oakFloorMat,
  );
  mainFloor.position.set(0, 0.0, 0.45);
  mainFloor.receiveShadow = true;
  root.add(mainFloor);

  // Marble wet-area floor in En-suite Bath (X: 4.55..6.65, Z: 1.0..3.75)
  const bathFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(2.3, 0.045, 2.75)),
    marbleMat,
  );
  bathFloor.position.set(5.55, 0.015, 2.38);
  bathFloor.receiveShadow = true;
  root.add(bathFloor);

  // Marble floor strip under Kitchen zone
  const kitchenFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(4.4, 0.044, 2.65)),
    marbleMat,
  );
  kitchenFloor.position.set(-0.35, 0.014, 2.42);
  kitchenFloor.receiveShadow = true;
  root.add(kitchenFloor);

  // Sky Deck teak balcony floor (Z: -5.2 .. -3.0)
  const deckFloor = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(13.6, 0.05, 2.2)),
    teakMat,
  );
  deckFloor.position.set(0, 0.005, -4.1);
  deckFloor.receiveShadow = true;
  root.add(deckFloor);

  // --- WALLS (CLEAN ARCHITECTURAL CUTAWAY HEIGHTS) ---
  const wallH = 2.65;
  const addWall = (
    w: number,
    h: number,
    d: number,
    x: number,
    z: number,
    mat: THREE.Material = plasterWallMat,
    parent: THREE.Group = root,
  ) => {
    const m = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(w, h, d)), mat);
    m.position.set(x, h / 2, z);
    m.castShadow = !isSoftwareGl;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Back south wall (behind kitchen, guest room, and master bath — solid cutaway height)
  addWall(14.0, wallH, 0.24, 0, 3.88, travertineWallMat);

  // Left west exterior cutaway wall
  addWall(0.24, wallH, 7.0, -6.88, 0.45, plasterWallMat);

  // Right east exterior cutaway wall
  addWall(0.24, wallH, 7.0, 6.88, 0.45, plasterWallMat);

  // Recessed perimeter warm LED cove strips along walls
  const backCove = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.4, 0.06, 0.08)), coveLedMat);
  backCove.position.set(0, 2.52, 3.72);
  root.add(backCove);
  const leftCove = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.06, 6.4)), coveLedMat);
  leftCove.position.set(-6.72, 2.52, 0.45);
  root.add(leftCove);
  const rightCove = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.06, 6.4)), coveLedMat);
  rightCove.position.set(6.72, 2.52, 0.45);
  root.add(rightCove);

  // Interior partition: Master Suite vs. Living/Kitchen (X = 1.95, open gallery passage near front)
  addWall(0.18, 2.5, 4.9, 1.95, 1.32, plasterWallMat);
  // Slatted walnut architectural screen framing entry to master
  for (let s = 0; s < 5; s++) {
    const slat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 2.5, 0.08)), walnutMat);
    slat.position.set(1.95, 1.25, -1.25 - s * 0.22);
    root.add(slat);
  }

  // Interior partition: Guest Bedroom vs. Living/Kitchen (X = -2.65, Z = 1.0..3.8)
  addWall(0.16, 2.45, 2.8, -2.65, 2.4, plasterWallMat);
  addWall(2.6, 2.45, 0.16, -5.45, 1.05, plasterWallMat); // Partial front wall leaving doorway

  // Interior partition: Master En-suite Bath privacy wall (Z = 1.05, X = 4.4..6.8)
  addWall(2.4, 2.35, 0.16, 5.6, 1.05, marbleMat);
  // Frameless glass shower screen separating tub zone
  const bathGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.06, 2.15, 1.5)),
    glassRailingMat,
  );
  bathGlass.position.set(4.42, 1.08, 1.8);
  root.add(bathGlass);

  // Panoramic north bay window wall facing the Sky Deck (Z = -3.0, tall mullions with clear glass)
  const cutawayWallFront = new THREE.Group();
  const windowGlass = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(13.5, 2.6, 0.06)),
    glassRailingMat,
  );
  windowGlass.position.set(0, 1.32, -3.0);
  cutawayWallFront.add(windowGlass);

  const mullionX = [-6.8, -4.4, -1.8, 0.4, 2.0, 4.4, 6.8];
  for (const mx of mullionX) {
    const mullion = new THREE.Mesh(
      trackGeo(new THREE.BoxGeometry(0.12, 2.68, 0.18)),
      matteCharcoalMat,
    );
    mullion.position.set(mx, 1.34, -3.0);
    cutawayWallFront.add(mullion);
  }
  const topHeader = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(14.0, 0.16, 0.24)),
    matteCharcoalMat,
  );
  topHeader.position.set(0, 2.65, -3.0);
  cutawayWallFront.add(topHeader);
  root.add(cutawayWallFront);

  // =========================================================
  // ZONE 1: LIVING & DINING (X: -6.4 .. 1.6, Z: -2.6 .. 1.2)
  // =========================================================
  // Woven textured area rug under living seating
  const livingRug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(4.2, 0.035, 2.9)), rugMat);
  livingRug.position.set(-0.35, 0.038, -0.9);
  livingRug.receiveShadow = true;
  root.add(livingRug);

  // Curved cream L-shaped sectional sofa (composite multi-part group)
  const sofaGroup = new THREE.Group();
  sofaGroup.position.set(-0.4, 0.05, -0.35);
  // Walnut base plinth
  const sofaPlinth = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.14, 0.96)), walnutMat);
  sofaPlinth.position.set(0, 0.07, 0);
  sofaGroup.add(sofaPlinth);
  // Main 3-seater cushions
  for (let i = -1; i <= 1; i++) {
    const seat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.28, 0.88)), creamFabricMat);
    seat.position.set(i * 1.03, 0.28, 0.02);
    seat.castShadow = !isSoftwareGl;
    sofaGroup.add(seat);
    const back = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.98, 0.44, 0.22)), creamFabricMat);
    back.position.set(i * 1.03, 0.56, 0.38);
    sofaGroup.add(back);
  }
  // Chaise L-extension pointing toward bay window
  const chaiseBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.02, 0.14, 1.35)), walnutMat);
  chaiseBase.position.set(1.08, 0.07, -1.05);
  sofaGroup.add(chaiseBase);
  const chaiseSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.0, 0.28, 1.38)), creamFabricMat);
  chaiseSeat.position.set(1.08, 0.28, -1.05);
  sofaGroup.add(chaiseSeat);
  // Sculpted sofa armrests + accent pillows
  const armL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.52, 0.94)), creamFabricMat);
  armL.position.set(-1.58, 0.4, 0.0);
  sofaGroup.add(armL);
  const armR = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.22, 0.52, 0.94)), creamFabricMat);
  armR.position.set(1.58, 0.4, 0.0);
  sofaGroup.add(armR);
  const pillow1 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.32, 0.12)), throwBlanketMat);
  pillow1.position.set(-1.12, 0.58, 0.16);
  pillow1.rotation.set(-0.22, 0.35, 0.12);
  sofaGroup.add(pillow1);
  const pillow2 = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.36, 0.32, 0.12)), cognacLeatherMat);
  pillow2.position.set(1.12, 0.58, 0.16);
  pillow2.rotation.set(-0.22, -0.35, -0.1);
  sofaGroup.add(pillow2);
  root.add(sofaGroup);
  addShadowDisc(-0.4, -0.5, 4.0, 2.6);

  // Accent lounge chair angled toward coffee table
  const loungeChair = new THREE.Group();
  loungeChair.position.set(-1.85, 0.05, -1.65);
  loungeChair.rotation.y = Math.PI * 0.28;
  const lcBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.38, 0.42, 0.18, 16)), brassMat);
  lcBase.position.y = 0.09;
  loungeChair.add(lcBase);
  const lcSeat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.45, 0.4, 0.22, 16)), cognacLeatherMat);
  lcSeat.position.y = 0.29;
  loungeChair.add(lcSeat);
  const lcBack = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.45, 0.42, 0.38, 16, 1, true, Math.PI * 0.75, Math.PI * 1.5)),
    cognacLeatherMat,
  );
  lcBack.position.y = 0.54;
  loungeChair.add(lcBack);
  root.add(loungeChair);

  // Veined Calacatta marble coffee table with brass base
  const coffeeTable = new THREE.Group();
  coffeeTable.position.set(-0.45, 0.05, -1.35);
  const ctBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.42, 0.5, 0.3, 18)), brassMat);
  ctBase.position.y = 0.15;
  coffeeTable.add(ctBase);
  const ctTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.55, 0.08, 0.88)), marbleMat);
  ctTop.position.y = 0.34;
  ctTop.castShadow = !isSoftwareGl;
  coffeeTable.add(ctTop);
  // Decorative art tray & brass candle vessel
  const ctTray = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.03, 0.28)), matteCharcoalMat);
  ctTray.position.set(-0.24, 0.395, 0.05);
  coffeeTable.add(ctTray);
  const ctVase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.06, 0.09, 0.2, 12)), ceramicWhiteMat);
  ctVase.position.set(0.32, 0.48, -0.05);
  coffeeTable.add(ctVase);
  root.add(coffeeTable);

  // Floating fluted media wall on Master partition (facing sofa at X = 1.84)
  const mediaGroup = new THREE.Group();
  mediaGroup.position.set(1.76, 0.05, -1.1);
  const credenza = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.42, 0.42, 2.5)), walnutMat);
  credenza.position.set(-0.14, 0.42, 0);
  mediaGroup.add(credenza);
  const credenzaTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.44, 0.04, 2.52)), marbleMat);
  credenzaTop.position.set(-0.14, 0.65, 0);
  mediaGroup.add(credenzaTop);
  const tvFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.07, 1.05, 1.88)), matteCharcoalMat);
  tvFrame.position.set(0.02, 1.38, 0);
  mediaGroup.add(tvFrame);
  const screenMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x10203a,
      emissive: 0x3b6594,
      emissiveIntensity: 0.65,
      roughness: 0.14,
      metalness: 0.35,
    }),
  );
  const tvScreen = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.02, 0.96, 1.78)), screenMat);
  tvScreen.position.set(-0.02, 1.38, 0);
  mediaGroup.add(tvScreen);
  root.add(mediaGroup);

  // 6-seater sculpted Dining Table & upholstered chairs (X: -4.6, Z: -1.45)
  const diningGroup = new THREE.Group();
  diningGroup.position.set(-4.6, 0.02, -1.45);
  const dTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.55, 0.09, 1.15)), marbleMat);
  dTop.position.y = 0.74;
  dTop.castShadow = !isSoftwareGl;
  diningGroup.add(dTop);
  const dLegL = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.14, 0.22, 0.72, 12)), walnutMat);
  dLegL.position.set(-0.82, 0.36, 0);
  diningGroup.add(dLegL);
  const dLegR = dLegL.clone();
  dLegR.position.x = 0.82;
  diningGroup.add(dLegR);

  // 6 chairs arranged around table
  const chairPositions: [number, number, number][] = [
    [-0.78, -0.82, 0],
    [0, -0.82, 0],
    [0.78, -0.82, 0],
    [-0.78, 0.82, Math.PI],
    [0, 0.82, Math.PI],
    [0.78, 0.82, Math.PI],
  ];
  for (const [cx, cz, rot] of chairPositions) {
    const ch = new THREE.Group();
    const chSeat = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.48, 0.08, 0.46)), taupeFabricMat);
    chSeat.position.y = 0.44;
    ch.add(chSeat);
    const chBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.46, 0.36, 0.08)), taupeFabricMat);
    chBack.position.set(0, 0.68, -0.19);
    ch.add(chBack);
    const legGeo = trackGeo(new THREE.CylinderGeometry(0.022, 0.018, 0.43, 6));
    for (const [lx, lz] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) {
      const leg = new THREE.Mesh(legGeo, matteCharcoalMat);
      leg.position.set(lx, 0.215, lz);
      ch.add(leg);
    }
    ch.position.set(cx, 0, cz);
    ch.rotation.y = rot;
    diningGroup.add(ch);
  }

  // Linear brass chandelier floating over dining table
  const linearPendant = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.7, 0.07, 0.12)), brassMat);
  linearPendant.position.set(0, 1.98, 0);
  diningGroup.add(linearPendant);
  const linearGlow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.6, 0.04, 0.08)), lampMat);
  linearGlow.position.set(0, 1.93, 0);
  diningGroup.add(linearGlow);
  root.add(diningGroup);
  addShadowDisc(-4.6, -1.45, 3.2, 2.2);

  // =========================================================
  // ZONE 2: OPEN DESIGNER KITCHEN (X: -2.4 .. 1.8, Z: 1.2 .. 3.7)
  // =========================================================
  const kitchenGroup = new THREE.Group();
  kitchenGroup.position.set(-0.35, 0.03, 2.45);

  // Rear floor-to-ceiling matte charcoal & oak cabinetry
  const backCab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.88, 0.64)), matteCharcoalMat);
  backCab.position.set(0, 0.44, 0.92);
  kitchenGroup.add(backCab);
  const backCounter = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.88, 0.06, 0.68)), marbleMat);
  backCounter.position.set(0, 0.91, 0.92);
  kitchenGroup.add(backCounter);
  const backSplash = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.88, 0.72, 0.08)), marbleMat);
  backSplash.position.set(0, 1.3, 1.2);
  kitchenGroup.add(backSplash);
  const upperCab = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.85, 0.78, 0.42)), walnutMat);
  upperCab.position.set(0, 2.02, 1.03);
  kitchenGroup.add(upperCab);

  // Veined marble waterfall island counter
  const islandBody = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.8, 0.88, 0.96)), matteCharcoalMat);
  islandBody.position.set(0, 0.44, -0.58);
  islandBody.castShadow = !isSoftwareGl;
  kitchenGroup.add(islandBody);
  const islandTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.92, 0.08, 1.06)), marbleMat);
  islandTop.position.set(0, 0.91, -0.58);
  kitchenGroup.add(islandTop);
  const waterfallL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 0.92, 1.06)), marbleMat);
  waterfallL.position.set(-1.42, 0.46, -0.58);
  kitchenGroup.add(waterfallL);
  const waterfallR = waterfallL.clone();
  waterfallR.position.x = 1.42;
  kitchenGroup.add(waterfallR);

  // Brass faucet fixture on island
  const sink = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.62, 0.03, 0.42)), matteCharcoalMat);
  sink.position.set(0.55, 0.955, -0.58);
  kitchenGroup.add(sink);
  const faucetStem = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8)), brassMat);
  faucetStem.position.set(0.55, 1.1, -0.4);
  kitchenGroup.add(faucetStem);

  // 3 sculpted leather & brass bar stools
  for (const sx of [-0.82, 0, 0.82]) {
    const stool = new THREE.Group();
    const sPost = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.04, 0.62, 8)), brassMat);
    sPost.position.y = 0.31;
    stool.add(sPost);
    const sFoot = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.2, 0.22, 0.04, 12)), brassMat);
    sFoot.position.y = 0.02;
    stool.add(sFoot);
    const sSeat = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.22, 0.2, 0.1, 14)), cognacLeatherMat);
    sSeat.position.y = 0.65;
    stool.add(sSeat);
    const sBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.32, 0.14, 0.07)), cognacLeatherMat);
    sBack.position.set(0, 0.76, -0.17);
    stool.add(sBack);
    stool.position.set(sx, 0, -1.25);
    kitchenGroup.add(stool);
  }

  // Hanging warm glass pendant lights over island
  for (const px of [-0.75, 0, 0.75]) {
    const cord = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.01, 0.01, 0.75, 6)), brassMat);
    cord.position.set(px, 2.25, -0.58);
    kitchenGroup.add(cord);
    const bulb = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.11, 12, 12)), lampMat);
    bulb.position.set(px, 1.84, -0.58);
    kitchenGroup.add(bulb);
  }
  root.add(kitchenGroup);

  // =========================================================
  // ZONE 3: MASTER SUITE & EN-SUITE BATH (X: 2.1 .. 6.6)
  // =========================================================
  const masterGroup = new THREE.Group();
  masterGroup.position.set(4.3, 0.03, -0.95);

  // Bedroom soft woven rug
  const masterRug = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(3.2, 0.03, 2.8)), rugMat);
  masterRug.position.set(0.2, 0.02, -0.1);
  masterGroup.add(masterRug);

  // Low-profile upholstered King Bed
  const bedFrame = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(2.08, 0.28, 2.18)), taupeFabricMat);
  bedFrame.position.set(0.6, 0.14, -0.05);
  bedFrame.castShadow = !isSoftwareGl;
  masterGroup.add(bedFrame);

  const headboard = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.18, 1.18, 2.45)), walnutMat);
  headboard.position.set(1.68, 0.59, -0.05);
  masterGroup.add(headboard);

  const mattress = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.94, 0.26, 2.02)), linenBedMat);
  mattress.position.set(0.56, 0.39, -0.05);
  masterGroup.add(mattress);

  // Folded luxury throw blanket across foot of bed
  const throwBlanket = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.75, 0.06, 2.06)), throwBlanketMat);
  throwBlanket.position.set(-0.04, 0.53, -0.05);
  masterGroup.add(throwBlanket);

  // Layered pillows
  for (const pz of [-0.52, 0.42]) {
    const p = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.45, 0.18, 0.72)), creamFabricMat);
    p.position.set(1.3, 0.6, pz);
    p.rotation.z = 0.22;
    masterGroup.add(p);
  }

  // Dual nightstands with glowing warm brass lamps
  for (const nz of [-1.45, 1.35]) {
    const ns = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.52, 0.44, 0.52)), walnutMat);
    ns.position.set(1.42, 0.22, nz);
    masterGroup.add(ns);
    const lBase = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.08, 0.1, 0.2, 10)), brassMat);
    lBase.position.set(1.42, 0.54, nz);
    masterGroup.add(lBase);
    const lShade = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.12, 0.16, 0.2, 12)), lampMat);
    lShade.position.set(1.42, 0.72, nz);
    masterGroup.add(lShade);
  }
  root.add(masterGroup);
  addShadowDisc(4.9, -1.0, 3.0, 2.8);

  // Walk-in Wardrobe cabinet along master partition (X: 2.38, Z: 1.4 .. 3.4)
  const wardrobe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.65, 2.2, 2.2)), walnutMat);
  wardrobe.position.set(2.42, 1.12, 2.45);
  root.add(wardrobe);
  // Warm vertical wardrobe accent trim
  const wardrobeLed = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.04, 2.0, 0.04)), coveLedMat);
  wardrobeLed.position.set(2.76, 1.1, 2.45);
  root.add(wardrobeLed);

  // En-suite Marble Bathroom (X: 4.5 .. 6.65, Z: 1.2 .. 3.6)
  // Freestanding sculpted soaking tub (Lathe-like oval assembly)
  const tubGroup = new THREE.Group();
  tubGroup.position.set(5.8, 0.04, 1.95);
  const tubOuter = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.46, 0.36, 0.58, 22)),
    ceramicWhiteMat,
  );
  tubOuter.scale.set(1.45, 1.0, 0.92);
  tubOuter.position.y = 0.29;
  tubGroup.add(tubOuter);
  const tubWater = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.39, 0.39, 0.06, 20)),
    trackMat(new THREE.MeshStandardMaterial({ color: 0x3f8da8, roughness: 0.12, metalness: 0.2 })),
  );
  tubWater.scale.set(1.42, 1.0, 0.88);
  tubWater.position.y = 0.56;
  tubGroup.add(tubWater);
  root.add(tubGroup);

  // Double vanity & brass backlit mirror on back wall
  const vanity = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.75, 0.72, 0.55)), walnutMat);
  vanity.position.set(5.65, 0.38, 3.38);
  root.add(vanity);
  const vanityTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.78, 0.06, 0.58)), marbleMat);
  vanityTop.position.set(5.65, 0.76, 3.38);
  root.add(vanityTop);
  for (const vx of [5.25, 6.05]) {
    const basin = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.18, 0.16, 0.11, 14)), ceramicWhiteMat);
    basin.position.set(vx, 0.84, 3.38);
    root.add(basin);
  }
  const mirror = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.5, 0.9, 0.04)), brassMat);
  mirror.position.set(5.65, 1.48, 3.68);
  root.add(mirror);

  // =========================================================
  // ZONE 4: GUEST / SECOND BEDROOM (X: -6.6 .. -2.8, Z: 1.2 .. 3.6)
  // =========================================================
  const guestGroup = new THREE.Group();
  guestGroup.position.set(-4.65, 0.03, 2.45);
  // Queen bed
  const gBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.62, 0.24, 1.92)), walnutMat);
  gBase.position.set(-0.95, 0.12, 0.28);
  guestGroup.add(gBase);
  const gMattress = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.52, 0.24, 1.82)), linenBedMat);
  gMattress.position.set(-0.95, 0.34, 0.28);
  guestGroup.add(gMattress);
  const gThrow = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.54, 0.06, 0.55)), taupeFabricMat);
  gThrow.position.set(-0.95, 0.48, -0.35);
  guestGroup.add(gThrow);
  for (const px of [-1.28, -0.62]) {
    const gp = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.55, 0.16, 0.38)), creamFabricMat);
    gp.position.set(px, 0.52, 0.95);
    guestGroup.add(gp);
  }
  // Study desk & ergonomic chair
  const deskTop = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.28, 0.06, 0.58)), walnutMat);
  deskTop.position.set(1.02, 0.74, 0.78);
  guestGroup.add(deskTop);
  const deskLegL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.06, 0.72, 0.54)), matteCharcoalMat);
  deskLegL.position.set(0.45, 0.36, 0.78);
  guestGroup.add(deskLegL);
  const deskLegR = deskLegL.clone();
  deskLegR.position.x = 1.58;
  guestGroup.add(deskLegR);
  const deskLamp = new THREE.Mesh(trackGeo(new THREE.SphereGeometry(0.09, 10, 10)), lampMat);
  deskLamp.position.set(1.38, 0.94, 0.85);
  guestGroup.add(deskLamp);
  const deskChair = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.24, 0.22, 0.08, 12)), cognacLeatherMat);
  deskChair.position.set(1.02, 0.46, 0.15);
  guestGroup.add(deskChair);
  const deskChairLeg = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.18, 0.44, 8)), matteCharcoalMat);
  deskChairLeg.position.set(1.02, 0.22, 0.15);
  guestGroup.add(deskChairLeg);
  // Built-in wardrobe
  const gWardrobe = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.6, 2.15, 1.55)), taupeFabricMat);
  gWardrobe.position.set(1.62, 1.08, -0.45);
  guestGroup.add(gWardrobe);
  root.add(guestGroup);

  // =========================================================
  // ZONE 5: PANORAMIC SKY DECK BALCONY (Z: -5.2 .. -3.1)
  // =========================================================
  // Frameless glass railing with brushed brass stanchions
  const skyRail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.6, 1.05, 0.08)), glassRailingMat);
  skyRail.position.set(0, 0.56, -5.15);
  root.add(skyRail);
  const skyRailL = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.08, 1.05, 2.15)), glassRailingMat);
  skyRailL.position.set(-6.78, 0.56, -4.1);
  root.add(skyRailL);
  const skyRailR = skyRailL.clone();
  skyRailR.position.x = 6.78;
  root.add(skyRailR);
  const topHandrail = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(13.66, 0.05, 0.09)), brassMat);
  topHandrail.position.set(0, 1.09, -5.15);
  root.add(topHandrail);

  // Outdoor lounge chairs & side table on deck
  for (const ox of [-2.4, -0.6]) {
    const oChair = new THREE.Group();
    const oBase = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.76, 0.24, 0.8)), teakMat);
    oBase.position.y = 0.12;
    oChair.add(oBase);
    const oCushion = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.14, 0.72)), creamFabricMat);
    oCushion.position.y = 0.31;
    oChair.add(oCushion);
    const oBack = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(0.68, 0.4, 0.14)), creamFabricMat);
    oBack.position.set(0, 0.5, 0.3);
    oBack.rotation.x = -0.18;
    oChair.add(oBack);
    oChair.position.set(ox, 0.03, -4.15);
    oChair.rotation.y = ox < -1 ? 0.2 : -0.2;
    root.add(oChair);
  }
  const oTable = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.28, 0.24, 0.42, 14)), marbleMat);
  oTable.position.set(-1.5, 0.24, -4.25);
  root.add(oTable);

  // Planter greenery along balcony edges
  for (const px of [-5.8, 1.8, 5.8]) {
    const pBox = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(1.15, 0.48, 0.62)), travertineWallMat);
    pBox.position.set(px, 0.26, -4.65);
    root.add(pBox);
    const stem1 = new THREE.Mesh(trackGeo(new THREE.CylinderGeometry(0.04, 0.06, 0.9, 6)), walnutMat);
    stem1.position.set(px - 0.18, 0.8, -4.65);
    root.add(stem1);
    const bush1 = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.38, 1)), leafMat);
    bush1.position.set(px - 0.18, 1.25, -4.65);
    bush1.scale.set(1.1, 0.88, 0.95);
    root.add(bush1);
    const bush2 = new THREE.Mesh(trackGeo(new THREE.IcosahedronGeometry(0.3, 1)), leafMat);
    bush2.position.set(px + 0.26, 0.92, -4.62);
    root.add(bush2);
  }

  // --- INTERIOR WARM POINT LIGHTS (≤ 4 active for crisp look & performance) ---
  const lLiving = new THREE.PointLight(0xffd28d, 16, 14, 1.6);
  lLiving.position.set(-0.5, 2.35, -0.8);
  root.add(lLiving);
  interiorLights.push(lLiving);

  const lDining = new THREE.PointLight(0xffcc80, 12, 10, 1.6);
  lDining.position.set(-4.6, 2.1, -1.45);
  root.add(lDining);
  interiorLights.push(lDining);

  const lMaster = new THREE.PointLight(0xffd89c, 13, 11, 1.6);
  lMaster.position.set(4.5, 2.3, -0.8);
  root.add(lMaster);
  interiorLights.push(lMaster);

  const lKitchen = new THREE.PointLight(0xffe0b2, 10, 9, 1.7);
  lKitchen.position.set(-0.35, 2.2, 1.9);
  root.add(lKitchen);
  interiorLights.push(lKitchen);

  // --- STAGE 4 HORIZON BACKDROP (Seen out through panoramic bay windows during dive-in) ---
  const backdropHorizon = new THREE.Group();
  const backdropSkyMat = trackMat(
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: {
        uTop: { value: new THREE.Color('#071226') },
        uMid: { value: new THREE.Color('#19335c') },
        uHorizon: { value: new THREE.Color('#d2935a') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uTop;
        uniform vec3 uMid;
        uniform vec3 uHorizon;
        varying vec2 vUv;
        void main() {
          float y = clamp(vUv.y, 0.0, 1.0);
          vec3 col = mix(uHorizon, uMid, smoothstep(0.0, 0.35, y));
          col = mix(col, uTop, smoothstep(0.32, 0.95, y));
          gl_FragColor = vec4(col, 1.0);
        }
      `,
    }),
  );
  const skyPanel = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(140, 48)), backdropSkyMat);
  skyPanel.position.set(0, 18, -56);
  backdropHorizon.add(skyPanel);

  const backdropWaterMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0f2744,
      roughness: 0.14,
      metalness: 0.85,
      bumpMap: textures.waterBump,
      bumpScale: 0.06,
    }),
  );
  const bayWater = new THREE.Mesh(trackGeo(new THREE.PlaneGeometry(150, 56)), backdropWaterMat);
  bayWater.rotation.x = -Math.PI / 2;
  bayWater.position.set(0, -6.5, -34);
  backdropHorizon.add(bayWater);

  // Subtle distant skyline strip across the bay
  const distCityMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: 0x0a1324,
      map: textures.skylineWindowColor,
      emissiveMap: textures.skylineWindowColor,
      emissive: new THREE.Color(0xf5c77a),
      emissiveIntensity: 0.38,
      roughness: 0.7,
    }),
  );
  const citySpecs: [number, number, number][] = [
    [-34, 8, 9],
    [-22, 14, 8],
    [-11, 10, 7],
    [14, 16, 9],
    [26, 9, 8],
    [38, 13, 10],
  ];
  for (const [cx, ch, cw] of citySpecs) {
    const b = new THREE.Mesh(trackGeo(new THREE.BoxGeometry(cw, ch, 4)), distCityMat);
    b.position.set(cx, ch / 2 - 6.5, -48);
    backdropHorizon.add(b);
  }
  backdropHorizon.visible = false;
  root.add(backdropHorizon);

  return {
    root,
    coveLightMats,
    interiorLights,
    lampEmissiveMats,
    screenMat,
    cutawayWallFront,
    backdropHorizon,
    backdropSkyMat,
    backdropWaterMat,
    tierAccentMats,
    dispose: () => {
      for (const g of geometries) g.dispose();
      for (const m of materials) m.dispose();
    },
  };
}
