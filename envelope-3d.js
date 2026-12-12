import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js";

const canvas = document.querySelector("#envelope-3d");
const art = document.querySelector("#art");
const stage = document.querySelector("#stage");
if (!canvas || !art || !stage) throw new Error("3D envelope mount point is missing");

const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 0.88;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.OrthographicCamera(-3, 3, 3, -3, 0.1, 40);
camera.position.set(0, 0, 12);
camera.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xffeee7, 0x3c0716, 2.15));
const key = new THREE.DirectionalLight(0xffe8c5, 2.05);
key.position.set(-3.5, 5, 7);
key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
scene.add(key);
const fill = new THREE.DirectionalLight(0xff4263, 0.78);
fill.position.set(4, 1.5, 5);
scene.add(fill);
const rim = new THREE.PointLight(0xffbd7a, 12, 10, 2);
rim.position.set(0, 2.5, 3.5);
scene.add(rim);

const envelope = new THREE.Group();
scene.add(envelope);
const W = 4.55, H = 2.92;
const gold = new THREE.MeshStandardMaterial({ color: 0xc99a48, metalness: 0.82, roughness: 0.24 });
const laceOnEnvelope = new THREE.TextureLoader().load("images/envelopedwallpaper.jpeg", texture => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.6 / W, 1 / H);
  texture.offset.set(0.5, 0.5);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.needsUpdate = true;
});
const red = new THREE.MeshPhysicalMaterial({ color: 0xffffff, map: laceOnEnvelope, metalness: 0.08, roughness: 0.4, clearcoat: 0.72, clearcoatRoughness: 0.22, sheen: 0.84, sheenColor: new THREE.Color(0xff96a9), specularIntensity: 0.9 });
const redLight = new THREE.MeshPhysicalMaterial({ color: 0xe7d9dc, map: laceOnEnvelope, metalness: 0.05, roughness: 0.43, clearcoat: 0.62, clearcoatRoughness: 0.24, sheen: 0.8, sheenColor: new THREE.Color(0xff9eaf) });
const paper = new THREE.MeshPhysicalMaterial({ color: 0xfffdf8, roughness: 0.9, metalness: 0, clearcoat: 0.08, side: THREE.DoubleSide });

function panel(points, depth, material, z) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) shape.lineTo(points[i][0], points[i][1]);
  shape.closePath();
  const mesh = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.025, bevelThickness: 0.025 }), material);
  mesh.position.z = z;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

const body = panel([[-W / 2, -H / 2], [W / 2, -H / 2], [W / 2, H / 2], [-W / 2, H / 2]], 0.18, red, 0);
envelope.add(body);
const insert = new THREE.Group();
envelope.add(insert);
const card = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.34, 0.065), paper);
card.position.set(0, 0, 0.12);
card.castShadow = true;
card.receiveShadow = true;
insert.add(card);
const envelopeCardTexture = new THREE.TextureLoader().load("images/envelopedwallpaper.jpeg", texture => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.repeat.set(1, 0.74);
  texture.offset.set(0, 0.13);
  texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
  texture.needsUpdate = true;
});
const cardWallpaper = new THREE.Mesh(new THREE.PlaneGeometry(1.76, 2.32), new THREE.MeshPhysicalMaterial({ map: envelopeCardTexture, roughness: 0.46, metalness: 0.04, clearcoat: 0.3, clearcoatRoughness: 0.28, side: THREE.DoubleSide }));
cardWallpaper.position.set(0, 0, 0.155);
insert.add(cardWallpaper);

// Front folds overlap slightly and have beveled edges like folded, padded satin.
envelope.add(panel([[-W / 2, -H / 2], [0, 0.04], [-W / 2, H / 2]], 0.045, redLight, 0.22));
envelope.add(panel([[W / 2, -H / 2], [0, 0.04], [W / 2, H / 2]], 0.045, red, 0.25));
envelope.add(panel([[-W / 2, -H / 2], [0, 0.12], [W / 2, -H / 2]], 0.05, redLight, 0.3));

const flap = new THREE.Group();
flap.position.set(0, H / 2 - 0.005, 0.34);
envelope.add(flap);
flap.add(panel([[-W / 2, 0], [W / 2, 0], [0, -H * 0.74]], 0.07, red, 0));
// Fine gold piping gives the flap a finished couture edge.
const edgeCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(-W / 2 + 0.025, -0.05, 0.095),
  new THREE.Vector3(-W * 0.27, -H * 0.39, 0.095),
  new THREE.Vector3(0, -H * 0.74 + 0.045, 0.095),
  new THREE.Vector3(W * 0.27, -H * 0.39, 0.095),
  new THREE.Vector3(W / 2 - 0.025, -0.05, 0.095)
]);
const piping = new THREE.Mesh(new THREE.TubeGeometry(edgeCurve, 48, 0.012, 8, false), gold);
flap.add(piping);

// A plain layered wax medallion keeps the initials for the separate splash screen.
const seal = new THREE.Group();
seal.position.set(0, -0.07, 0.47);
envelope.add(seal);
const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.35, 0.105, 64, 1), gold);
wax.rotation.x = Math.PI / 2;
wax.castShadow = true;
wax.receiveShadow = true;
seal.add(wax);
const waxInner = new THREE.Mesh(new THREE.CylinderGeometry(0.275, 0.29, 0.04, 64, 1), new THREE.MeshPhysicalMaterial({ color: 0x9c1833, roughness: 0.29, clearcoat: 1, clearcoatRoughness: 0.12 }));
waxInner.rotation.x = Math.PI / 2;
waxInner.position.z = 0.065;
seal.add(waxInner);
const sealRim = new THREE.Mesh(new THREE.TorusGeometry(0.29, 0.018, 12, 64), gold);
sealRim.position.z = 0.093;
seal.add(sealRim);
const sealLogoTexture = new THREE.TextureLoader().load("images/monogram-fc.png", texture => {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
});
const sealLogo = new THREE.Mesh(new THREE.PlaneGeometry(0.39, 0.39), new THREE.MeshBasicMaterial({ map: sealLogoTexture, transparent: true, toneMapped: false, depthWrite: false }));
sealLogo.position.z = 0.099;
seal.add(sealLogo);
// Soft contact shadow makes the envelope visibly lift off the screen.
const shadowCanvas = document.createElement("canvas");
shadowCanvas.width = shadowCanvas.height = 256;
const ctx = shadowCanvas.getContext("2d");
const gradient = ctx.createRadialGradient(128, 128, 20, 128, 128, 126);
gradient.addColorStop(0, "rgba(20,0,5,.40)");
gradient.addColorStop(1, "rgba(20,0,5,0)");
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 256, 256);
const shadowTexture = new THREE.CanvasTexture(shadowCanvas);
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(W * 1.18, H * 1.22), new THREE.MeshBasicMaterial({ map: shadowTexture, transparent: true, depthWrite: false, opacity: 0.75 }));
shadow.position.set(0, -0.12, -0.04);
envelope.add(shadow);

let width = 1, height = 1, opened = false, startAt = 0, raf = 0, pointerX = 0, pointerY = 0, baseScale = 1, introStart = performance.now();
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function resize() {
  const rect = art.getBoundingClientRect();
  width = Math.max(1, rect.width);
  height = Math.max(1, rect.height);
  renderer.setSize(width, height, false);
  const aspect = width / height;
  const viewH = 6.5;
  camera.left = -viewH * aspect / 2;
  camera.right = viewH * aspect / 2;
  camera.top = viewH / 2;
  camera.bottom = -viewH / 2;
  camera.updateProjectionMatrix();
  const viewW = viewH * aspect;
  const s = Math.min(viewW * 0.88 / W, viewH * 0.40 / H);
  baseScale = s;
  envelope.scale.setScalar(s);
  envelope.position.set(0, -0.12, 0);
}
function ease(t) { return 1 - Math.pow(1 - t, 3); }
function popEase(t) { const c = 1.35; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }
function animate(now) {
  raf = requestAnimationFrame(animate);
  const introT = reduced ? 1 : Math.max(0, Math.min(1, (now - introStart) / 1050));
  const entrance = popEase(introT);
  envelope.position.y = -0.12 - 3.6 * (1 - entrance);
  envelope.scale.setScalar(baseScale * (0.96 + 0.04 * entrance));
  if (opened) {
    const t = reduced ? 1 : Math.min(1, (now - startAt) / 1150);
    const e = ease(t);
    flap.rotation.x = Math.PI * 0.86 * e;
    const cardT = reduced ? 1 : Math.max(0, Math.min(1, (now - startAt - 140) / 820));
    const cardPop = popEase(cardT);
    insert.position.y = -0.4 + 0.4 * cardPop;
    insert.scale.setScalar(0.88 + 0.12 * cardPop);
    seal.scale.setScalar(1 - 0.98 * Math.max(0, Math.min(1, (t - 0.08) / 0.34)));
    seal.position.y = -0.07 + 0.1 * e;
  }
  envelope.rotation.y += (pointerX * 0.045 - envelope.rotation.y) * 0.035;
  envelope.rotation.x += (-pointerY * 0.035 - envelope.rotation.x) * 0.035;
  renderer.render(scene, camera);
  if (stage.classList.contains("leave")) {
    cancelAnimationFrame(raf);
    raf = 0;
  }
}
function start() { if (!raf) raf = requestAnimationFrame(animate); }
new ResizeObserver(resize).observe(art);
window.addEventListener("resize", resize, { passive: true });
art.addEventListener("pointermove", event => {
  const r = art.getBoundingClientRect();
  pointerX = (event.clientX - r.left) / r.width * 2 - 1;
  pointerY = (event.clientY - r.top) / r.height * 2 - 1;
}, { passive: true });
art.addEventListener("pointerleave", () => { pointerX = 0; pointerY = 0; }, { passive: true });
let wasGoing = false;
new MutationObserver(() => {
  const going = stage.classList.contains("go");
  if (going === wasGoing) return;
  wasGoing = going;
  if (going) {
    opened = true;
    startAt = performance.now();
    introStart = startAt - 1100;
    insert.position.y = -0.4;
    insert.scale.setScalar(0.88);
    start();
  } else {
    opened = false;
    flap.rotation.x = 0;
    insert.position.y = 0;
    insert.scale.setScalar(1);
    seal.scale.setScalar(1);
    seal.position.y = -0.07;
    start();
  }
}).observe(stage, { attributes: true, attributeFilter: ["class"] });
resize();
art.classList.add("three-ready");
start();
