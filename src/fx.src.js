/* Décors 3D (three.js). Assemblé en fx.bundle.js, puis inséré dans index.html par build.py.
   Trois ambiances : menu (voile de lumières), Chaîne (chaîne de métal brisée), Phares (mer de nuit).
   Sans WebGL, le décor CSS reste en place. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, Points, Sprite, Curve, Vector3, Color, Clock,
  TubeGeometry, SphereGeometry, CylinderGeometry, ConeGeometry, PlaneGeometry, BufferGeometry, BufferAttribute,
  MeshPhysicalMaterial, MeshStandardMaterial, MeshBasicMaterial, ShaderMaterial, SpriteMaterial,
  DirectionalLight, PointLight, HemisphereLight, CanvasTexture, PMREMGenerator,
  AdditiveBlending, DoubleSide, InstancedMesh, Object3D, Shape, ExtrudeGeometry, BoxGeometry, TorusGeometry, ACESFilmicToneMapping, SRGBColorSpace
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { ambiances, vignettes, moments } from './fx.jeux.js';

const still = matchMedia('(prefers-reduced-motion: reduce)');
const small = () => innerWidth < 761;
const stage = document.getElementById('stage');

let renderer;
try {
  renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
} catch (e) { renderer = null; }


  // Maillon : un tube qui suit une forme de stade ; « from/to » permet d'en ouvrir un.
  class Stadium extends Curve {
    constructor(from = 0, to = 1) { super(); this.from = from; this.to = to; }
    getPoint(u, out = new Vector3()) {
      const L = 1.1, R = .62, arc = Math.PI * R, total = 2 * L + 2 * arc;
      let d = (this.from + (this.to - this.from) * u) % 1 * total;
      if (d < L) return out.set(-L / 2 + d, R, 0);
      d -= L;
      if (d < arc) { const a = Math.PI / 2 - d / R; return out.set(L / 2 + Math.cos(a) * R, Math.sin(a) * R, 0); }
      d -= arc;
      if (d < L) return out.set(L / 2 - d, -R, 0);
      d -= L;
      const a = -Math.PI / 2 - d / R;
      return out.set(-L / 2 + Math.cos(a) * R, Math.sin(a) * R, 0);
    }
  }
const LEFT = [.635, 1.045], RIGHT = [.135, .545];
function init() {
  const canvas = renderer.domElement;
  canvas.id = 'fx';
  stage.append(canvas);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.6));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  document.body.classList.add('gl');

  const camera = new PerspectiveCamera(40, 1, .1, 400);
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };

  /* ---------- Pastille de lumière réutilisée partout ---------- */
  const glowMap = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 128;
    const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
    return new CanvasTexture(c);
  })();
  const glow = (color, size, opacity = 1) => {
    const s = new Sprite(new SpriteMaterial({ map: glowMap, color, opacity, transparent: true, depthWrite: false, blending: AdditiveBlending }));
    s.scale.set(size, size, 1);
    return s;
  };

  /* ---------- Poussières / étoiles : points doux qui scintillent ---------- */
  const motes = (count, place, color, size, amp = 0) => {
    const pos = new Float32Array(count * 3), seed = new Float32Array(count);
    for (let i = 0; i < count; i++) { pos.set(place(i), i * 3); seed[i] = Math.random(); }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('seed', new BufferAttribute(seed, 1));
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { t: { value: 0 }, color: { value: new Color(color) }, size: { value: size * renderer.getPixelRatio() }, amp: { value: amp } },
      vertexShader: `attribute float seed; uniform float t, size, amp; varying float a;
        void main(){ vec3 p = position; p.y += sin(t*.25 + seed*40.) * amp; p.x += cos(t*.18 + seed*70.) * amp;
          vec4 mv = modelViewMatrix * vec4(p,1.); gl_Position = projectionMatrix * mv;
          a = .25 + .75 * pow(.5 + .5*sin(t*(.6+seed) + seed*90.), 2.);
          gl_PointSize = size * (.4 + seed) * 20. / -mv.z; }`,
      fragmentShader: `uniform vec3 color; varying float a;
        void main(){ float d = length(gl_PointCoord - .5); gl_FragColor = vec4(color, a * smoothstep(.5, .05, d)); }`
    });
    return new Points(g, m);
  };
  const rnd = (a, b) => a + Math.random() * (b - a);

  /* ================= La Chaîne brisée ================= */
  function chainScene() {
    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
    scene.environmentIntensity = .55;

    const steel = new MeshPhysicalMaterial({ color: 0xd9dbe4, metalness: 1, roughness: .22, clearcoat: 1, clearcoatRoughness: .2 });
    const ruby = new MeshPhysicalMaterial({ color: 0xff2e4d, metalness: .85, roughness: .2, clearcoat: 1, emissive: 0x5a0010, emissiveIntensity: .7 });
    const whole = new TubeGeometry(new Stadium(), 140, .17, 24, true);
    const halfA = new TubeGeometry(new Stadium(...LEFT), 90, .17, 24, false);
    const halfB = new TubeGeometry(new Stadium(...RIGHT), 90, .17, 24, false);
    const cap = new SphereGeometry(.17, 20, 14);
    const open = (geo, from, to) => {
      const g = new Group(), c = new Stadium(from, to);
      g.add(new Mesh(geo, ruby));
      [0, 1].forEach(u => { const s = new Mesh(cap, ruby); c.getPoint(u, s.position); g.add(s); });
      return g;
    };

    const chain = new Group(), links = [], step = 1.75;
    for (let i = -8; i <= 8; i++) {
      if (i === 0) continue;
      const m = new Mesh(whole, steel);
      m.position.set(i * step + Math.sign(i) * .55, 0, 0);
      m.userData.turn = i % 2 ? Math.PI / 2 : 0;
      chain.add(m); links.push(m);
    }
    const left = open(halfA, ...LEFT), right = open(halfB, ...RIGHT);
    chain.add(left, right);
    const ember = glow(0xff4a5f, 2.6, .55);
    const sparks = motes(90, () => [rnd(-.7, .7), rnd(-1.1, 1.1), rnd(-.6, .6)], 0xffb46a, 3, .25);
    chain.add(ember, sparks);
    scene.add(chain);

    const key = new DirectionalLight(0xffffff, 1.6); key.position.set(-3, 5, 6);
    const rim = new DirectionalLight(0xff2e4d, 4); rim.position.set(6, -2, -4);
    const red = new PointLight(0xff3050, 30, 12); red.position.set(0, 0, 1.5);
    scene.add(key, rim, red);

    // Faisceaux de projecteurs, doux sur les bords.
    const beamMat = color => new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
      uniforms: { color: { value: new Color(color) }, k: { value: .2 } },
      vertexShader: `varying float h; varying vec3 n, v;
        void main(){ h = uv.y; vec4 mv = modelViewMatrix * vec4(position,1.); n = normalize(normalMatrix*normal); v = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `uniform vec3 color; uniform float k; varying float h; varying vec3 n, v;
        void main(){ float edge = pow(abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(color, k * edge * smoothstep(0., .9, h)); }`
    });
    const cone = new ConeGeometry(3.2, 16, 40, 1, true);
    cone.translate(0, -8, 0);
    const beams = [[-9, 0xff4060], [-3.5, 0xffd9de], [3.5, 0xff4060], [9, 0xffd9de]].map(([x, c], i) => {
      const b = new Mesh(cone, beamMat(c)); b.position.set(x, 8, -7); b.userData.phase = i * 1.7; scene.add(b); return b;
    });
    const dust = motes(small() ? 160 : 420, () => [rnd(-14, 14), rnd(-8, 8), rnd(-9, 4)], 0xffc9d2, 3.2, .5);
    scene.add(dust);

    return {
      scene,
      update(t, tense) {
        camera.position.set(pointer.sx * .9, -pointer.sy * .6, small() ? 19 : 13);
        camera.lookAt(0, 0, 0);
        chain.position.set(0, small() ? -.4 : -.35, -1.2);
        chain.rotation.set(Math.sin(t * .13) * .12, Math.sin(t * .09) * .28, small() ? .62 : .2 + Math.sin(t * .07) * .05);
        links.forEach((m, i) => { m.rotation.x = m.userData.turn + Math.sin(t * .5 + i * .6) * .16; m.position.y = Math.sin(t * .4 + i * .55) * .12; });
        const gap = .55 + Math.sin(t * .6) * .12;
        left.position.x = -gap; left.rotation.set(Math.sin(t * .5) * .2, 0, .12 + Math.sin(t * .37) * .05);
        right.position.x = gap; right.rotation.set(-Math.sin(t * .45) * .2, 0, .12 - Math.sin(t * .41) * .05);
        const beat = tense ? .5 + .5 * Math.sin(t * 6.3) : 0;
        red.intensity = 22 + Math.sin(t * 1.3) * 6 + beat * 60;
        ember.material.opacity = .4 + .15 * Math.sin(t * 2.1) + beat * .4;
        sparks.material.uniforms.t.value = t * 3;
        dust.material.uniforms.t.value = t;
        beams.forEach(b => { b.rotation.z = Math.sin(t * .17 + b.userData.phase) * .38; b.material.uniforms.k.value = .13 + beat * .16; });
      }
    };
  }

  /* ================= Les Six Phares : la mer ================= */
  function seaScene() {
    const scene = new Scene();
    const moonDir = new Vector3(-.42, .16, -1).normalize();

    const water = new ShaderMaterial({
      uniforms: { t: { value: 0 }, moon: { value: moonDir } },
      vertexShader: `uniform float t; varying vec3 w; varying vec3 n;
        void wave(vec2 p, vec2 d, float len, float amp, float speed, inout float h, inout vec2 g){
          float k = 6.2831/len, ph = dot(normalize(d), p)*k + t*speed;
          h += amp*sin(ph); g += normalize(d)*(amp*k*cos(ph)); }
        void main(){ vec3 p = (modelMatrix*vec4(position,1.)).xyz; float h = 0.; vec2 g = vec2(0.);
          wave(p.xz, vec2(.2,1.), 17., .34, .8, h, g);
          wave(p.xz, vec2(.9,.6), 8.3, .15, 1.1, h, g);
          wave(p.xz, vec2(-.7,.8), 4.7, .075, 1.5, h, g);
          wave(p.xz, vec2(.5,-.3), 2.3, .032, 2.1, h, g);
          p.y += h; w = p; n = normalize(vec3(-g.x, 1., -g.y));
          gl_Position = projectionMatrix*viewMatrix*vec4(p,1.); }`,
      fragmentShader: `uniform vec3 moon; uniform float t; varying vec3 w; varying vec3 n;
        void main(){
          // fines rides ajoutées au relief
          vec3 N = normalize(n + vec3(sin(w.x*2.7 + w.z*1.3 + t*1.7)*.05 + sin(w.x*6.1 - t*2.3)*.025, 0., cos(w.z*3.1 - w.x*.8 + t*1.4)*.06));
          vec3 V = normalize(cameraPosition - w);
          float fres = pow(1. - max(dot(N,V),0.), 4.);
          vec3 deep = vec3(.006,.070,.095), sky = vec3(.075,.300,.340);
          vec3 c = mix(deep, sky, clamp(fres*1.1,0.,1.));
          vec3 R = reflect(-V, N);
          float s = max(dot(R, moon), 0.);
          c += vec3(1.,.86,.55) * (pow(s, 380.)*2.4 + pow(s, 40.)*.16);
          float d = length(w.xz - cameraPosition.xz);
          float fog = smoothstep(30., 130., d);
          c = mix(c, vec3(.040,.190,.225), fog);
          gl_FragColor = vec4(c, 1.);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`
    });
    const plane = new PlaneGeometry(360, 200, small() ? 140 : 260, small() ? 120 : 220);
    plane.rotateX(-Math.PI / 2);
    const sea = new Mesh(plane, water);
    sea.position.z = -86;
    scene.add(sea);

    // Ciel : voile dégradé derrière l'horizon.
    const sky = new Mesh(new PlaneGeometry(600, 120), new ShaderMaterial({
      transparent: true, depthWrite: false,
      vertexShader: `varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying vec2 u; void main(){
        vec3 low = vec3(.175,.470,.500), mid = vec3(.045,.215,.270), high = vec3(.012,.075,.125);
        vec3 c = mix(low, mid, smoothstep(0.,.16,u.y)); c = mix(c, high, smoothstep(.14,.55,u.y));
        gl_FragColor = vec4(c, 1.); }`
    }));
    sky.position.set(0, 60, -185);
    scene.add(sky);

    const moon = new Group();
    const disc = new Mesh(new SphereGeometry(3.4, 40, 30), new MeshBasicMaterial({ color: 0xfff1c4, toneMapped: false }));
    moon.add(glow(0xffe3a0, 46, .38), glow(0xfff0c8, 15, .7), disc);
    moon.position.copy(moonDir).multiplyScalar(170);
    scene.add(moon);

    const stars = motes(small() ? 220 : 520, () => [rnd(-170, 170), rnd(8, 95), rnd(-178, -120)], 0xfff4d6, 17);
    scene.add(stars);

    // Le phare sur son îlot.
    const house = new Group();
    const std = (color, extra = {}) => new MeshStandardMaterial({ color, roughness: .75, ...extra });
    const rock = new Mesh(new SphereGeometry(5.4, 9, 6), std(0x0b2a33, { flatShading: true }));
    rock.scale.set(1, .32, .8);
    house.add(rock);
    for (let i = 0; i < 5; i++) {
      const top = 1.55 - (i + 1) * .13, bottom = 1.55 - i * .13;
      const s = new Mesh(new CylinderGeometry(top, bottom, 1.7, 32), std(i % 2 ? 0xc8452f : 0xf3e9d2));
      s.position.y = 2.2 + i * 1.7;
      house.add(s);
    }
    const lantern = new Mesh(new CylinderGeometry(.75, .75, 1.1, 20), new MeshBasicMaterial({ color: 0xffe7a3, toneMapped: false }));
    lantern.position.y = 10.9;
    const roof = new Mesh(new ConeGeometry(1.15, 1.3, 24), std(0xc8452f));
    roof.position.y = 12.1;
    const halo = glow(0xffd166, 9, .8); halo.position.y = 10.9;
    house.add(lantern, roof, halo);

    const lampMat = new ShaderMaterial({
      transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
      vertexShader: `varying float h; void main(){ h = uv.y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying float h; void main(){ gl_FragColor = vec4(1.,.86,.52, .2*pow(h, 2.2)); }`
    });
    const ray = new ConeGeometry(4.2, 52, 36, 1, true);
    ray.translate(0, -26, 0); ray.rotateZ(Math.PI / 2);
    const lamp = new Group();
    const r1 = new Mesh(ray, lampMat), r2 = new Mesh(ray, lampMat);
    r2.rotation.y = Math.PI;
    lamp.add(r1, r2);
    lamp.position.y = 10.9;
    house.add(lamp);
    scene.add(house);

    const sun = new DirectionalLight(0xffe3b0, 2.2); sun.position.set(-6, 5, 8);
    scene.add(sun, new HemisphereLight(0x8fd8d4, 0x041a22, 1.2));

    return {
      scene,
      update(t) {
        water.uniforms.t.value = t;
        stars.material.uniforms.t.value = t;
        // Le point de vue ondule doucement, comme depuis le pont d'un bateau.
        camera.position.set(pointer.sx * 2.2, 8.5 + Math.sin(t * .55) * .22 - pointer.sy, 18);
        camera.lookAt(pointer.sx * .5, 6.6, -30);
        const wide = Math.min(camera.aspect, 2);
        house.position.set(25 * wide, -.4, -62);
        lamp.rotation.y = t * .42;
        halo.material.opacity = .55 + .45 * Math.pow(Math.abs(Math.sin(t * .42)), 12);
      }
    };
  }

  /* ================= Menu : voile de lumières aux couleurs des deux jeux ================= */
  function menuScene() {
    const scene = new Scene();
    const cols = small() ? 90 : 190, rows = small() ? 46 : 70;
    const pos = new Float32Array(cols * rows * 3);
    for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++)
      pos.set([(i / (cols - 1) - .5) * 46, 0, (j / (rows - 1) - .5) * 22], (i * rows + j) * 3);
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    const veil = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { t: { value: 0 }, size: { value: renderer.getPixelRatio() } },
      vertexShader: `uniform float t, size; varying vec3 c; varying float a;
        void main(){ vec3 p = position;
          float h = sin(p.x*.28 + t*.45) * 1.25 + sin(p.z*.5 - t*.33 + p.x*.11) * .95 + sin((p.x+p.z)*.19 + t*.21)*.8;
          p.y += h; vec4 mv = modelViewMatrix*vec4(p,1.); gl_Position = projectionMatrix*mv;
          float k = smoothstep(-14., 14., position.x);
          c = mix(vec3(1.,.22,.34), vec3(.2,.85,.82), k); c = mix(c, vec3(1.,.82,.4), smoothstep(1.1, 2.7, h));
          a = .18 + .5*smoothstep(-2., 2.5, h);
          gl_PointSize = size * (26. + h*7.) / -mv.z; }`,
      fragmentShader: `varying vec3 c; varying float a;
        void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(c, a*smoothstep(.5,.12,d)); }`
    });
    const points = new Points(g, veil);
    points.position.y = -4.2;
    const dust = motes(small() ? 90 : 220, () => [rnd(-18, 18), rnd(-7, 10), rnd(-8, 5)], 0xfff0d0, 3, .6);
    scene.add(points, dust);
    return {
      scene,
      update(t) {
        veil.uniforms.t.value = t;
        dust.material.uniforms.t.value = t;
        camera.position.set(pointer.sx * 1.6, 2.2 - pointer.sy, 17);
        camera.lookAt(0, -1.2, 0);
      }
    };
  }

  /* ---------- Choix de l'ambiance et boucle ---------- */
  const cine = cinema({ glowMap, glow, rnd });

  const cards = cardArt({ glowMap, glow, rnd });

  const factories = { chain: chainScene, board: seaScene, home: menuScene, ...ambiances({ renderer, camera, pointer, glow, motes, rnd, small, env: () => roomEnv ||= new PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture }) };
  const scenes = {};
  let roomEnv;
  let mode = '', started = false;
  const pick = () => {
    const c = document.body.classList;
    const jeu = [...c].find(x => x.startsWith('jeu-'))?.slice(4);
    const next = factories[jeu] ? jeu : c.contains('archipel') ? 'board' : c.contains('chaine') ? 'chain' : 'home';
    if (next === mode) return false;
    mode = next;
    scenes[mode] ||= factories[mode]();
    if (started && mode !== 'home') cine?.play(mode === 'chain' ? 'enterChain' : mode === 'board' ? 'enterSea' : 'manche');
    started = true;
    canvas.classList.remove('on');
    requestAnimationFrame(() => requestAnimationFrame(() => canvas.classList.add('on')));
    return true;
  };

  const clock = new Clock();
  let time = 8, last = 0;
  function draw(dt) {
    time += dt;
    pointer.sx += (pointer.x - pointer.sx) * Math.min(1, dt * 2.5);
    pointer.sy += (pointer.y - pointer.sy) * Math.min(1, dt * 2.5);
    scenes[mode].update(time, stage.classList.contains('tense'));
    renderer.render(scenes[mode].scene, camera);
    cards?.draw(time);
  }
  function resize() {
    renderer.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    if (mode) draw(0);
  }
  function loop(now) {
    requestAnimationFrame(loop);
    if (document.hidden) return;
    if (still.matches) { cards?.draw(8, true); return; }
    // 40 images/s suffisent à un décor.
    if (now - last < 24) return;
    last = now;
    draw(Math.min(.05, clock.getDelta()));
  }

  addEventListener('resize', resize);
  addEventListener('pointermove', e => { pointer.x = e.clientX / innerWidth * 2 - 1; pointer.y = e.clientY / innerHeight * 2 - 1; tilt(e); }, { passive: true });
  new MutationObserver(() => { if (pick()) draw(0); }).observe(document.body, { attributes: true, attributeFilter: ['class'] });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.body.classList.remove('gl'); });
  canvas.addEventListener('webglcontextrestored', () => document.body.classList.add('gl'));
  pick(); resize(); requestAnimationFrame(loop);

  /* ---------- Relief sous le pointeur : cartes du menu et plateau ---------- */
  let tilted = null;
  function tilt(e) {
    if (still.matches || e.pointerType !== 'mouse') return;
    const el = e.target.closest?.('.games button, .map');
    if (tilted && tilted !== el) { tilted.style.removeProperty('--rx'); tilted.style.removeProperty('--ry'); }
    tilted = el;
    if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
    const max = el.classList.contains('map') ? 4 : 7;
    el.style.setProperty('--rx', (-y * max).toFixed(2) + 'deg');
    el.style.setProperty('--ry', (x * max).toFixed(2) + 'deg');
    el.style.setProperty('--mx', ((x + .5) * 100).toFixed(1) + '%');
    el.style.setProperty('--my', ((y + .5) * 100).toFixed(1) + '%');
  }
}

/* ================= Premier plan : transitions et victoires =================
   Un second calque transparent, au-dessus de l'interface, qui ne capte aucun clic
   et ne dessine que pendant une animation. */
function cinema({ glowMap, glow, rnd }) {
  let gl;
  try { gl = new WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  const canvas = gl.domElement;
  canvas.id = 'cine';
  document.body.append(canvas);
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  gl.outputColorSpace = SRGBColorSpace;
  gl.toneMapping = ACESFilmicToneMapping;

  const scene = new Scene(), camera = new PerspectiveCamera(40, 1, .1, 100);
  camera.position.z = 14;
  scene.environment = new PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
  const key = new DirectionalLight(0xffffff, 1.8); key.position.set(-4, 6, 8);
  scene.add(key);

  const halfH = () => Math.tan(20 * Math.PI / 180) * 14, halfW = () => halfH() * camera.aspect;
  const out = k => 1 - Math.pow(1 - k, 3);
  const back = k => 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  const span = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

  const metal = (color, extra = {}) => new MeshPhysicalMaterial({ color, metalness: 1, roughness: .2, clearcoat: 1, transparent: true, ...extra });
  const steel = () => metal(0xdfe2ea), gold = () => metal(0xffca58, { emissive: 0x3a2400 }), ruby = () => metal(0xff2e4d, { emissive: 0x50000e });
  const whole = () => new TubeGeometry(new Stadium(), 120, .17, 20, true);
  const link = mat => new Mesh(whole(), mat);
  const half = (mat, from, to) => {
    const g = new Group(), c = new Stadium(from, to);
    g.add(new Mesh(new TubeGeometry(c, 70, .17, 20, false), mat));
    [0, 1].forEach(u => { const s = new Mesh(new SphereGeometry(.17, 16, 12), mat); c.getPoint(u, s.position); g.add(s); });
    return g;
  };

  /* Gerbe d'étincelles qui retombe. */
  function sparks(colors, n, speed, size = 1) {
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), vel = [];
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, v = rnd(.25, 1) * speed;
      vel.push([Math.cos(a) * v, Math.sin(a) * v * .8 + 1.2, rnd(-.3, .3) * speed]);
      new Color(colors[i % colors.length]).toArray(col, i * 3);
    }
    const g = new BufferGeometry();
    g.setAttribute('position', new BufferAttribute(pos, 3));
    g.setAttribute('tint', new BufferAttribute(col, 3));
    const m = new ShaderMaterial({
      transparent: true, depthWrite: false, blending: AdditiveBlending,
      uniforms: { fade: { value: 0 }, size: { value: gl.getPixelRatio() * size } },
      vertexShader: `attribute vec3 tint; uniform float size, fade; varying vec3 c;
        void main(){ c = tint; vec4 mv = modelViewMatrix*vec4(position,1.); gl_Position = projectionMatrix*mv; gl_PointSize = size*170.*(.4+.6*fade)/-mv.z; }`,
      fragmentShader: `uniform float fade; varying vec3 c; void main(){ float d = length(gl_PointCoord-.5); gl_FragColor = vec4(c, fade*smoothstep(.5,0.,d)); }`
    });
    const points = new Points(g, m);
    points.frustumCulled = false;
    points.userData.at = age => {
      // Trajectoire calculée depuis l'âge : freinage de l'air puis chute.
      const d = (1 - Math.exp(-age * 1.8)) / 1.8;
      vel.forEach((v, i) => pos.set([v[0] * d, v[1] * d - age * age * .9, v[2] * d], i * 3));
      g.attributes.position.needsUpdate = true;
      m.uniforms.fade.value = age <= 0 ? 0 : Math.max(0, 1 - age / 1.6);
    };
    return points;
  }

  /* Pluie de confettis métallisés qui tournoient. */
  function confetti(colors, n) {
    const mesh = new InstancedMesh(new PlaneGeometry(.13, .24), new MeshStandardMaterial({ metalness: .55, roughness: .3, side: DoubleSide, transparent: true }), n);
    const bits = [], o = new Object3D();
    for (let i = 0; i < n; i++) {
      bits.push({ x: rnd(-1, 1), y: rnd(0, 14), z: rnd(-3, 3), v: rnd(2, 3.6), s: rnd(2, 7), p: rnd(0, 6.3) });
      mesh.setColorAt(i, new Color(colors[i % colors.length]));
    }
    mesh.frustumCulled = false;
    mesh.userData.at = (t, end) => {
      bits.forEach((b, i) => {
        o.position.set(b.x * halfW() + Math.sin(t * 1.7 + b.p) * .5, halfH() + 1 + b.y * .55 - b.v * t, b.z);
        o.rotation.set(t * b.s + b.p, t * b.s * .6, b.p);
        o.updateMatrix(); mesh.setMatrixAt(i, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.material.opacity = 1 - span(t, end - 1.2, end);
    };
    return mesh;
  }

  /* Joyau : un quartier de roue biseauté, aux couleurs d'une famille. */
  function gem(color) {
    const shape = new Shape();
    shape.moveTo(0, 0); shape.absarc(0, 0, 1.5, -Math.PI / 6, Math.PI / 6, false); shape.lineTo(0, 0);
    const g = new ExtrudeGeometry(shape, { depth: .35, bevelEnabled: true, bevelSize: .1, bevelThickness: .12, bevelSegments: 2, curveSegments: 14 });
    g.translate(-.95, 0, -.17);
    const m = new MeshPhysicalMaterial({ color, metalness: .55, roughness: .12, clearcoat: 1, emissive: color, emissiveIntensity: .22, transparent: true, flatShading: true });
    return new Mesh(g, m);
  }
  const fade = (obj, k) => obj.traverse(o => { if (o.material && !o.isPoints) o.material.opacity = k; });

  /* ---------- Dans l'esprit du plateau : cases gravées, chérubins, rosace, dés ---------- */
  // Dessins originaux, tracés à l'encre sur un canevas, gardés en mémoire d'une animation à l'autre.
  const drawn = new Map();
  function texture(key, w, h, paint) {
    if (!drawn.has(key)) {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      const x = c.getContext('2d'); x.lineCap = x.lineJoin = 'round'; paint(x, w, h);
      const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; drawn.set(key, t);
    }
    return drawn.get(key);
  }
  const INK = '#2a1c14';
  const ENGRAVINGS = [
    'M38 86L42 34H58L62 86ZM40 34H60M44 34V24H56V34M42 24L50 15 58 24M41 50H59M40 66H60M26 30L40 28M74 30L60 28M24 86H76',            // phare
    'M22 66H78L68 82H32ZM50 66V16M50 18L76 58H50ZM46 26L26 60H46ZM18 90q8-6 16 0t16 0 16 0 16 0',                                      // voilier
    'M28 16H72M28 84H72M32 16C32 40 50 40 50 50S32 60 32 84M68 16C68 40 50 40 50 50S68 60 68 84M42 76H58M46 32H54',                     // sablier
    'M50 20a30 30 0 1 0 .1 0M20 50H80M50 20C34 34 34 66 50 80M50 20C66 34 66 66 50 80M26 34H74M26 66H74',                              // globe
    'M50 12L57 43 88 50 57 57 50 88 43 57 12 50 43 43ZM50 24a26 26 0 1 0 .1 0M28 28L40 40M72 28L60 40M28 72L40 60M72 72L60 60',          // rose des vents
    'M34 30a14 14 0 1 0 .1 0M44 50L76 82M66 72L74 64M58 64L66 56M34 40a4 4 0 1 0 .1 0',                                                 // clef
    'M50 16a7 7 0 1 0 .1 0M50 30V84M34 42H66M18 60C22 92 78 92 82 60M18 60L14 72M18 60L30 66M82 60L86 72M82 60L70 66',                  // ancre
    'M80 14C50 18 28 42 26 74L20 88M26 74C54 72 72 46 80 14M34 66L62 34M40 70L48 52M52 62L56 42'                                        // plume
  ].map(d => new Path2D(d));
  const frameIt = (x, w, h) => { x.strokeStyle = INK; x.lineWidth = 7; x.strokeRect(8, 8, w - 16, h - 16); x.lineWidth = 2; x.strokeRect(17, 17, w - 34, h - 34); };
  function dieFace(x, cx, cy, s, v, a = 0) {
    x.save(); x.translate(cx, cy); x.rotate(a);
    x.fillStyle = '#fffaec'; x.strokeStyle = INK; x.lineWidth = s * .07;
    x.beginPath(); x.roundRect(-s / 2, -s / 2, s, s, s * .18); x.fill(); x.stroke();
    x.fillStyle = INK;
    ({ 1:[4], 2:[0,8], 3:[0,4,8], 4:[0,2,6,8], 5:[0,2,4,6,8], 6:[0,2,3,5,6,8] })[v].forEach(i => {
      x.beginPath(); x.arc((i % 3 - 1) * s * .27, (Math.floor(i / 3) - 1) * s * .27, s * .085, 0, 7); x.fill();
    });
    x.restore();
  }
  // Une case du plateau : couleur, double filet et gravure ; les « relancez » portent deux dés.
  const tileTexture = (color, i, wind) => texture(`t${color}${wind ? 'w' : i % 8}`, 192, 192, (x, w, h) => {
    x.fillStyle = wind ? '#f4ead0' : color; x.fillRect(0, 0, w, h);
    frameIt(x, w, h);
    if (wind) { dieFace(x, 70, 78, 70, 5, -.3); return dieFace(x, 124, 122, 70, 2, .35); }
    x.save(); x.translate(26, 26); x.scale(1.4, 1.4);
    x.strokeStyle = INK; x.lineWidth = 3.4; x.stroke(ENGRAVINGS[i % 8]);
    // Hachures, comme au burin.
    x.globalAlpha = .28; x.lineWidth = 1;
    for (let y = 70; y < 92; y += 4) { x.beginPath(); x.moveTo(12 + (y - 70), y); x.lineTo(88 - (y - 70), y); x.stroke(); }
    x.restore();
  });
  // Un angelot vu de profil, les bras tendus vers la droite.
  const cherubTexture = () => texture('cherub', 256, 256, x => {
    const skin = '#ffe9c2';
    const shape = (d, fill = skin) => { const p = new Path2D(d); x.fillStyle = fill; x.fill(p); x.strokeStyle = INK; x.lineWidth = 4.5; x.stroke(p); };
    shape('M112 108C86 50 40 30 10 46C30 54 34 62 36 72C24 74 20 80 18 90C34 88 42 94 46 100C36 108 36 114 38 122C60 112 80 124 106 130Z', '#fff6df');
    x.lineWidth = 2.5; x.stroke(new Path2D('M100 106C76 76 56 62 30 54M102 116C80 98 62 90 40 88M104 124C86 116 70 112 52 114'));
    shape('M108 112C96 134 98 166 116 180C136 192 160 180 162 160C166 140 152 116 136 108Z');
    shape('M118 176C104 190 90 196 84 214C82 224 96 228 102 220C106 206 122 200 136 188Z');
    shape('M146 176C150 196 170 204 172 222C176 234 190 228 186 216C182 196 172 186 164 164Z');
    shape('M128 122C150 134 172 130 196 112C206 100 224 108 214 120C192 146 158 160 132 148Z');
    shape('M140 44a34 34 0 1 0 .1 0Z');
    shape('M112 62C100 44 118 26 132 40C134 24 158 24 160 40C176 36 184 56 170 64C166 50 150 52 146 58C138 48 126 50 124 66Z', '#d9a441');
    x.fillStyle = INK; x.beginPath(); x.arc(156, 74, 3.5, 0, 7); x.fill();
    x.lineWidth = 3; x.stroke(new Path2D('M152 92q10 6 16-4'));
    shape('M96 146C116 156 146 150 166 136C170 150 160 164 144 170C124 178 104 170 96 146Z', '#c9546a');
  });
  const flat = (map, w, h = w) => new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ map, transparent: true, depthWrite: false, side: DoubleSide, toneMapped: false }));
  const gilt = () => new MeshStandardMaterial({ color: 0xf1c35b, metalness: 1, roughness: .28, emissive: 0x4a3000, transparent: true });
  const ring = (r, tube = .045) => new Mesh(new TorusGeometry(r, tube, 8, 96), gilt());
  // Camembert frappé d'un triangle, comme au pied des rayons.
  function medallion(color) {
    const g = new Group(), jewel = gem(color);
    jewel.rotation.z = Math.PI / 2;
    g.add(ring(1.3, .07), ring(1.12, .03), jewel);
    return g;
  }

  /* ---------- Les scènes : chacune renvoie sa durée et une fonction du temps ---------- */
  const shows = {
    // Début de partie aux Phares : le plateau se compose case par case autour de sa rosace dorée.
    wheel(root, { tiles }) {
      const board = new Group(), R = Math.min(halfW(), halfH()) * .78;
      const items = tiles.map((c, i) => {
        const m = flat(tileTexture(c.color, i, c.wind), c.spoke ? .12 : .125, c.spoke ? .1 : .16);
        m.userData = { ...c, d: (i % 7) * .03 + (c.spoke ? .45 : 0) + i * .004, z: rnd(.6, 2.4), s: rnd(-5, 5) };
        board.add(m); return m;
      });
      const rose = new Group();
      rose.add(ring(.15, .012), ring(.095, .008));
      for (let k = 0; k < 6; k++) { const s = new Mesh(new CylinderGeometry(.006, .006, .29, 8), gilt()); s.rotation.z = k * Math.PI / 6; rose.add(s); }
      const rims = [ring(1.09, .008), ring(.78, .006)], burst = sparks([0xffd166, 0xfff1c4], 200, 9);
      board.add(rose, ...rims);
      root.add(board, burst);
      board.scale.setScalar(R);
      return { dur: 2.7, at: t => {
        items.forEach(m => {
          const u = m.userData, k = out(span(t, u.d, u.d + .8)), far = 1 + (1 - k) * 1.8;
          m.position.set(u.x * far, u.y * far, (1 - k) * u.z);
          m.rotation.set((1 - k) * u.s, (1 - k) * u.s * .6, u.a);
        });
        rose.scale.setScalar(Math.max(.001, back(span(t, 0, .7))));
        rose.rotation.z = (1 - out(span(t, 0, 1.6))) * 5;
        rims.forEach((r, i) => r.scale.setScalar(Math.max(.001, out(span(t, .2 + i * .15, 1.3 + i * .15)))));
        const tilt = Math.sin(Math.PI * span(t, 1.2, 2.5));
        board.rotation.set(-.55 * tilt, .18 * tilt, -.35 * span(t, 1.3, 2.7));
        board.scale.setScalar(R * (1 + .25 * span(t, 2.1, 2.7)));
        burst.userData.at(t - 1.25);
        fade(board, Math.min(1, t * 4) * (1 - span(t, 2.15, 2.65)));
      } };
    },
    // Case « relancez » : deux dés roulent au travers de l'écran.
    dice(root) {
      const pair = [0, 1].map(i => {
        const g = new Group();
        [[0,0,.5,0,0,5],[0,0,-.5,0,Math.PI,2],[.5,0,0,0,Math.PI/2,3],[-.5,0,0,0,-Math.PI/2,4],[0,.5,0,-Math.PI/2,0,1],[0,-.5,0,Math.PI/2,0,6]].forEach(([px, py, pz, rx, ry, v]) => {
          const f = flat(texture('die' + v, 128, 128, x => { x.fillStyle = '#e9dcc0'; x.fillRect(0, 0, 128, 128); dieFace(x, 64, 64, 122, v); }), 1);
          f.material.depthWrite = true; f.position.set(px, py, pz); f.rotation.set(rx, ry, 0); g.add(f);
        });
        g.userData = { i }; root.add(g); return g;
      });
      return { dur: 1.35, at: t => pair.forEach(g => {
        const i = g.userData.i, k = span(t, i * .1, 1.15 + i * .1);
        g.position.set((-halfW() - 1.5 + out(k) * (halfW() * 1.35 + 1.5)) - i * 1.5, halfH() * .1 - i * .7 + Math.abs(Math.sin(k * 9.4)) * (1 - k) * 2.6, 1);
        g.rotation.set((1 - out(k)) * 11 + .35, (1 - out(k)) * 8 - .5 + i, i * .4);
        fade(g, 1 - span(t, 1.05, 1.35));
      }) };
    },
    // Entrée dans la Chaîne : des maillons traversent l'écran en frôlant l'objectif.
    enterChain(root) {
      const items = [...Array(14)].map((_, i) => {
        const m = link(i === 7 ? ruby() : steel()); root.add(m);
        m.userData = { x: rnd(-1, 1), y: rnd(-1, 1), d: rnd(0, .35), r: rnd(-3, 3) };
        return m;
      });
      return { dur: 1.35, at: t => items.forEach(m => {
        const u = m.userData, k = span(t, u.d, u.d + .95);
        m.position.set(u.x * halfW() * (.3 + k * 1.3), u.y * halfH() * (.3 + k * 1.3), -30 + k * k * 46);
        m.rotation.set(u.r * k, u.r * .7 * k, u.r + k * 2);
        fade(m, k > 0 ? Math.min(1, k * 4) * (1 - span(k, .82, 1)) : 0);
      }) };
    },
    // Entrée dans les Phares : une vague d'embruns lumineux balaie l'écran.
    enterSea(root) {
      const waves = [0, .14, .28].map((d, i) => {
        const p = sparks([0x8ff5ea, 0xfff1c4, 0x58c8dc], 260, 5 + i * 1.5, .8); root.add(p); return { p, d };
      });
      return { dur: 1.6, at: t => waves.forEach(({ p, d }, i) => {
        p.position.set(-halfW() + span(t, d, d + .9) * halfW() * 2, -2 + i * 1.6, 0);
        p.userData.at(t - d);
      }) };
    },
    // Ouverture de manche : deux moitiés de chaîne se rejoignent et le maillon claque.
    round(root) {
      const side = s => { const g = new Group(); [0, 1, 2, 3].forEach(i => { const m = link(steel()); m.position.x = s * (1.75 * i + 1.6); m.rotation.x = i % 2 ? Math.PI / 2 : 0; g.add(m); }); root.add(g); return g; };
      const a = side(-1), b = side(1), mid = link(gold()), light = glow(0xffd27a, 7, 0), burst = sparks([0xffd27a, 0xff6a5a, 0xffffff], 170, 9);
      mid.rotation.x = Math.PI / 2;
      root.add(mid, light, burst);
      root.position.y = halfH() * .45;
      return { dur: 1.9, at: t => {
        const k = out(span(t, 0, .55)), away = span(t, 1.35, 1.9);
        a.position.x = -(1 - k) * 14; b.position.x = (1 - k) * 14;
        mid.scale.setScalar(Math.max(.001, back(span(t, .45, .8))));
        light.material.opacity = span(t, .5, .6) * (1 - span(t, .6, 1.3));
        burst.userData.at(t - .55);
        root.rotation.y = Math.sin(t * 1.3) * .18;
        fade(root, 1 - away); light.material.opacity *= 1 - away;
      } };
    },
    // Élimination : un maillon tremble, casse, et ses moitiés tombent.
    out(root) {
      const mat = ruby(), a = half(mat, ...LEFT), b = half(mat, ...RIGHT), light = glow(0xff3b55, 9, 0), burst = sparks([0xff3b55, 0xffb46a], 220, 10);
      root.add(a, b, light, burst);
      root.position.y = halfH() * .38;
      root.scale.setScalar(Math.min(1.5, halfW() / 2.4));
      return { dur: 2.3, at: t => {
        const shake = t < .6 ? Math.sin(t * 70) * .06 * span(t, .1, .6) : 0, f = Math.max(0, t - .6);
        const grow = back(span(t, 0, .35));
        a.position.set(shake - f * 2.2, f * 1.2 - f * f * 4.2, f * 1.5);
        b.position.set(shake + f * 2.2, f * .8 - f * f * 4.6, -f);
        a.rotation.set(f * 1.4, f * .9, .1 + f * 2.2); b.rotation.set(-f * 1.1, -f * 1.3, .1 - f * 2);
        a.scale.setScalar(Math.max(.001, grow)); b.scale.copy(a.scale);
        light.material.opacity = f > 0 ? Math.max(0, .9 - f * 1.6) : .15 * t;
        burst.userData.at(t - .6);
        fade(root, 1 - span(t, 1.6, 2.2));
      } };
    },
    // Duel : deux maillons se percutent.
    duel(root) {
      const a = link(steel()), b = link(ruby()), light = glow(0xffffff, 8, 0), burst = sparks([0xffffff, 0xff6a7a, 0xffd27a], 240, 11);
      root.add(a, b, light, burst);
      root.position.y = halfH() * .4;
      return { dur: 2, at: t => {
        const k = Math.pow(span(t, 0, .6), 2), rebound = out(span(t, .6, 1.1));
        a.position.x = -halfW() * (1 - k) - .95 - rebound * .8; b.position.x = halfW() * (1 - k) + .95 + rebound * .8;
        a.rotation.set(t * 5 * (1 - k), rebound * .7, .25); b.rotation.set(-t * 5 * (1 - k), -rebound * .7, -.25);
        light.material.opacity = span(t, .55, .62) * (1 - span(t, .62, 1.2));
        burst.userData.at(t - .6);
        fade(root, 1 - span(t, 1.45, 2));
      } };
    },
    // Victoire de la Chaîne : la chaîne d'or se referme en couronne.
    winChain(root) {
      const ring = new Group(), n = 14, R = n * 1.62 / (2 * Math.PI);
      for (let i = 0; i < n; i++) {
        const holder = new Group(), m = link(gold()), a = i / n * Math.PI * 2;
        m.rotation.x = i % 2 ? Math.PI / 2 : 0;
        holder.add(m);
        holder.userData = { a };
        ring.add(holder);
      }
      const rain = confetti([0xffd166, 0xfff1c4, 0xff4a5f, 0xffffff], 420), light = glow(0xffc14d, 16, 0);
      const works = [...Array(6)].map((_, i) => { const p = sparks([0xffd166, 0xffffff, 0xff6a7a], 150, rnd(6, 9)); p.userData.d = 1 + i * .55; root.add(p); return p; });
      works.forEach((p, i) => p.userData.spot = [(i % 2 ? 1 : -1) * rnd(.45, .85), rnd(-.2, .75)]);
      root.add(light, ring, rain);
      return { dur: 6.5, at: t => {
        const fit = Math.min(halfW(), halfH()) / (R + 1.1), grow = out(span(t, 1.7, 2.8));
        ring.children.forEach((h, i) => {
          const k = out(span(t, i * .045, .9 + i * .045)), a = h.userData.a, far = 1 + (1 - k) * 4;
          h.position.set(Math.cos(a) * R * far, Math.sin(a) * R * far, (1 - k) * 9);
          h.rotation.z = a + Math.PI / 2 + (1 - k) * 5;
        });
        // La couronne apparaît au centre puis s'écarte pour encadrer l'écran.
        ring.scale.setScalar(fit * (.85 + grow * .75));
        ring.rotation.set(Math.sin(t * .8) * .35 * (1 - grow), Math.sin(t * .6) * .4 * (1 - grow), t * .35);
        fade(ring, 1 - span(t, 3, 4));
        light.material.opacity = .5 * span(t, .8, 1.2) * (1 - span(t, 1.4, 2.6));
        rain.userData.at(Math.max(0, t - .8), 5.7);
        works.forEach(p => { p.position.set(p.userData.spot[0] * halfW(), p.userData.spot[1] * halfH(), 0); p.userData.at(t - p.userData.d); });
      } };
    },
    // Phare allumé : son joyau jaillit, tournoie, puis rejoint la carte de l'équipage.
    light(root, { color, target }) {
      const jewel = medallion(color), halo = glow(color, 7, 0), burst = sparks([color, 0xffd166, 0xffffff], 200, 8);
      const angels = [-1, 1].map(side => { const m = flat(cherubTexture(), 2.3); m.userData = { side }; return m; });
      root.add(halo, ...angels, jewel, burst);
      const size = Math.min(1, halfW() / 4);
      const to = () => {
        const r = target?.getBoundingClientRect();
        return r ? [(r.left + r.width / 2) / innerWidth * 2 * halfW() - halfW(), halfH() - (r.top + r.height / 2) / innerHeight * 2 * halfH()] : [0, halfH()];
      };
      return { dur: 2.8, at: t => {
        const fly = out(span(t, 1.85, 2.6)), [x, y] = to(), come = out(span(t, 0, .9)), leave = out(span(t, 1.85, 2.6));
        jewel.position.set(x * fly, y * fly + (1 - fly) * .2, .2);
        jewel.scale.setScalar(Math.max(.001, back(span(t, .15, .8)) * 1.15 * size * (1 - fly * .8)));
        jewel.rotation.set(Math.sin(t * 2) * .25, Math.sin(t * 3) * .35, (1 - come) * 6);
        angels.forEach(m => {
          const side = m.userData.side, bob = Math.sin(t * 9 + side) * .14;
          m.position.set(side * (2.45 * size + (1 - come) * halfW() + leave * halfW()), bob - .25 + (1 - come) * 2 + leave * 2.5, 0);
          m.scale.set(-side * size * (1 + Math.sin(t * 18) * .035), size, 1);
          m.rotation.z = side * (.08 + bob * .3);
          m.material.opacity = span(t, 0, .25) * (1 - span(t, 2.1, 2.55));
        });
        halo.position.copy(jewel.position);
        halo.material.opacity = .65 * span(t, .2, .5) * (1 - span(t, 1.4, 2.4));
        burst.userData.at(t - .7);
        fade(jewel, 1 - span(t, 2.55, 2.8));
      } };
    },
    // Victoire aux Phares : les six joyaux forment la roue, puis feu d'artifice.
    winSea(root, { colors }) {
      const wheel = new Group();
      const gems = colors.map((c, i) => { const g = gem(c); g.userData.a = i / 6 * Math.PI * 2; wheel.add(g); return g; });
      const light = glow(0xffe3a0, 14, 0), rain = confetti(colors, 420);
      const works = [...Array(9)].map((_, i) => { const p = sparks([colors[i % 6], 0xffffff], 170, rnd(6, 9.5)); p.userData = { at: p.userData.at, d: 1.5 + i * .42, x: (i % 2 ? 1 : -1) * rnd(.35, .85), y: rnd(-.25, .75) }; root.add(p); return p; });
      root.add(light, wheel, rain);
      return { dur: 6.8, at: t => {
        const leave = out(span(t, 2.3, 3.3));
        gems.forEach((g, i) => {
          const k = out(span(t, i * .12, .8 + i * .12)), a = g.userData.a, r = .98 + (1 - k) * 12 + leave * 9;
          g.position.set(Math.cos(a) * r, Math.sin(a) * r, (1 - k) * 6);
          g.rotation.set((1 - k) * 4, (1 - k) * 6, a);
          fade(g, Math.min(1, k * 3) * (1 - span(t, 2.7, 3.3)));
        });
        wheel.rotation.set(-.3 * span(t, .8, 1.4), Math.sin(t * 2.2) * .5 * span(t, 1, 1.6), t * .5);
        wheel.scale.setScalar(Math.min(1.35, halfW() / 2.6));
        light.material.opacity = .28 * span(t, .8, 1.3) * (1 - span(t, 2.2, 3.2));
        rain.userData.at(Math.max(0, t - 1.4), 5.3);
        works.forEach(p => { p.position.set(p.userData.x * halfW(), p.userData.y * halfH(), 0); p.userData.at(t - p.userData.d); });
      } };
    },
    /* ---------- Transitions d'écran : brèves, et l'interface reste cliquable ---------- */
    // Fin de manche : trois chaînes tirent le rideau.
    sweep(root) {
      const rows = [-1, 0, 1].map(r => {
        const g = new Group(), mat = r ? steel() : ruby();
        for (let i = 0; i < 9; i++) { const m = link(mat); m.position.x = (i - 4) * 1.75; m.rotation.x = i % 2 ? Math.PI / 2 : 0; g.add(m); }
        root.add(g); return g;
      });
      return { dur: 1.15, at: t => rows.forEach((g, i) => {
        const dir = i === 1 ? -1 : 1, k = span(t, i * .07, .95 + i * .07), reach = halfW() + 9;
        g.position.set(dir * (-reach + out(k) * reach * 2), (i - 1) * halfH() * .62, 1.5 - i);
        g.rotation.set(k * 3.1 * dir, Math.sin(k * 3.14) * .25, (i - 1) * .08);
        fade(g, Math.min(1, k * 5) * (1 - span(k, .7, 1)));
      }) };
    },
    // Vote : un tunnel de maillons fonce vers la table.
    vortex(root) {
      const items = [...Array(24)].map((_, i) => { const m = link(i % 4 ? steel() : ruby()); root.add(m); m.userData = { a: i * .8, d: i * .022 }; return m; });
      return { dur: 1.5, at: t => items.forEach(m => {
        const u = m.userData, k = span(t, u.d, u.d + .9), a = u.a + k * 2.4, r = 1.2 + k * k * Math.max(halfW(), halfH()) * 1.1;
        m.position.set(Math.cos(a) * r, Math.sin(a) * r, -22 + k * 30);
        m.rotation.set(k * 2, k * 3, a + Math.PI / 2);
        fade(m, Math.min(1, k * 4) * (1 - span(k, .72, 1)));
      }) };
    },
    // Verdict : les maillons tombent et basculent, comme autant de voix.
    slam(root) {
      const items = [...Array(11)].map((_, i) => { const m = link(i % 3 ? steel() : ruby()); root.add(m); m.userData = { x: (i / 10 - .5) * 1.9, d: rnd(0, .3), r: rnd(-4, 4), z: rnd(-4, 2) }; return m; });
      return { dur: 1.3, at: t => items.forEach(m => {
        const u = m.userData, k = span(t, u.d, u.d + .9);
        m.position.set(u.x * halfW(), halfH() * (1.3 - k * k * 2.7), u.z);
        m.rotation.set(u.r * k, u.r * .6 * k, u.r * .3 + k * 3);
        fade(m, Math.min(1, k * 5) * (1 - span(k, .78, 1)));
      }) };
    },
    // Bilan et palmarès : une spirale d'or monte depuis le bas.
    spiral(root) {
      const items = [...Array(22)].map((_, i) => { const m = link(gold()); root.add(m); m.scale.setScalar(.6); return m; });
      const p = sparks([0xffd166, 0xffffff], 160, 8); root.add(p);
      return { dur: 1.7, at: t => {
        items.forEach((m, i) => {
          const k = span(t, i * .025, 1.05 + i * .025), a = i * .7 + k * 5, r = halfW() * (.25 + .7 * k);
          m.position.set(Math.cos(a) * r, -halfH() - 1 + out(k) * halfH() * 2.4, Math.sin(a) * 3);
          m.rotation.set(k * 4, a, k * 2);
          fade(m, Math.min(1, k * 4) * (1 - span(k, .7, 1)));
        });
        p.userData.at(t - .35);
      } };
    },
    // Six Phares, changement de joueur : les joyaux des six familles passent en bourrasque.
    gust(root, { colors }) {
      const items = [...Array(10)].map((_, i) => {
        const g = i % 5 === 4 ? flat(tileTexture('#f4ead0', 0, true), 1) : flat(tileTexture(colors[i % colors.length], i, false), 1);
        g.userData = { y: (i % 4 - 1.5) * .36 + rnd(-.12, .12), d: i * .045, s: rnd(.6, 1) }; g.scale.setScalar(g.userData.s); root.add(g); return g;
      });
      const p = sparks([0x8ff5ea, 0xfff1c4], 140, 6, .7); root.add(p);
      return { dur: 1.3, at: t => {
        items.forEach(g => {
          const u = g.userData, k = span(t, u.d, u.d + .8);
          g.position.set(-halfW() - 2 + k * (halfW() * 2 + 4), u.y * halfH() + Math.sin(k * 6 + u.d * 30) * .45, 1);
          g.rotation.set(Math.sin(k * 7) * .6, k * 6.28, Math.sin(k * 4 + u.d * 9) * .5);
          g.material.opacity = k > 0 && k < 1 ? 1 : 0;
        });
        p.position.set(-halfW() + span(t, .1, .95) * halfW() * 2, 0, 0);
        p.userData.at(t - .1);
      } };
    },
    // Bonne réponse, erreur, mise en banque : une gerbe brève.
    burst(root, { kind }) {
      const color = { ok: 0x57f2a0, ko: 0xff3b55, bank: 0xffcc55 }[kind] || 0xffffff;
      const p = sparks([color, color, 0xffffff], kind === 'bank' ? 240 : 110, kind === 'bank' ? 10 : 8);
      root.add(p);
      return { dur: 1.6, at: t => p.userData.at(t + .02) };
    }
  };

  Object.assign(shows, moments({ halfW, halfH, sparks, confetti, glow, rnd, fade }));

  let live = [], running = false;
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const view = () => typeof lastView === 'string' ? lastView : '';
  function drop(item) {
    scene.remove(item.root);
    item.root.traverse(o => { o.geometry?.dispose(); if (o.material) o.material.dispose(); });
  }
  function frame() {
    const now = performance.now(); // même horloge que t0
    live = live.filter(item => {
      // Une animation s'efface dès qu'on passe à un autre écran.
      const t = (now - item.t0) / 1000, gone = item.bound && view() !== item.view;
      if (gone || t > item.dur) { drop(item); return false; }
      item.at(Math.max(0, t));
      return true;
    });
    gl.render(scene, camera);
    if (live.length) requestAnimationFrame(frame);
    else { running = false; canvas.style.display = 'none'; }
  }
  function play(name, opts = {}) {
    if (still.matches || document.hidden) return;
    canvas.style.display = 'block';
    gl.setSize(innerWidth, innerHeight, false);
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    const root = new Group();
    scene.add(root);
    const bound = !['burst', 'enterChain', 'enterSea'].includes(name);
    live.push({ root, ...shows[name](root, opts), t0: performance.now(), bound, view: view() });
    if (!running) { running = true; requestAnimationFrame(frame); }
  }
  canvas.style.display = 'none';
  window.cine = play;
  const original = window.flash;
  if (original) window.flash = kind => { original(kind); play('burst', { kind }); };
  return { play };
}

/* ================= Menu : les deux vignettes en volume =================
   Un seul moteur dessine hors écran, puis recopie l'image dans chaque carte.
   Le dessin SVG d'origine reste là si la 3D n'est pas disponible. */
function cardArt({ glow, rnd }) {
  let gl;
  try { gl = new WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return null; }
  gl.outputColorSpace = SRGBColorSpace;
  gl.toneMapping = ACESFilmicToneMapping;
  const env = new PMREMGenerator(gl).fromScene(new RoomEnvironment(), .04).texture;
  const std = (color, extra = {}) => new MeshStandardMaterial({ color, roughness: .6, ...extra });
  const phys = (color, extra = {}) => new MeshPhysicalMaterial({ color, roughness: .18, clearcoat: 1, ...extra });

  // Dégradé vertical commun aux faisceaux : une lumière qui s'éteint sans bord net.
  const beam = (rgb, strength, length, radius) => {
    const g = new ConeGeometry(radius, length, 48, 1, true); g.translate(0, -length / 2, 0);
    return new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
      vertexShader: `varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying float h; varying vec3 n, v; void main(){ float soft = pow(abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(${rgb}, ${strength}*soft*pow(h, 2.2)); }` }));
  };
  const hoop = (r, tube, material) => { const m = new Mesh(new TorusGeometry(r, tube, 10, 180), material); m.rotation.x = Math.PI / 2; return m; };
  const ease = k => 1 - Math.pow(1 - Math.max(0, Math.min(1, k)), 4);

  function chain() {
    const scene = new Scene(), camera = new PerspectiveCamera(28, 2, .1, 60);
    scene.environment = env;
    scene.environmentIntensity = .85;
    const steel = phys(0xdfe3ee, { metalness: 1, roughness: .09 }), ruby = phys(0xb80f2e, { metalness: .9, roughness: .12, emissive: 0x2a0006 });
    const gold = phys(0xd9ac55, { metalness: 1, roughness: .2 });
    const tube = (from, to, closed) => new TubeGeometry(new Stadium(from, to), 180, .125, 36, closed);
    const cap = new SphereGeometry(.125, 32, 20);
    const half = (from, to) => {
      const g = new Group(), c = new Stadium(from, to);
      g.add(new Mesh(tube(from, to), ruby));
      [0, 1].forEach(u => { const m = new Mesh(cap, ruby); c.getPoint(u, m.position); g.add(m); });
      return g;
    };
    const trio = new Group();
    const whole = new Mesh(tube(0, 1, true), steel), a = half(...LEFT), b = half(...RIGHT);
    whole.position.x = -1.1; a.position.x = .62; b.position.x = 1.12;
    a.rotation.x = b.rotation.x = Math.PI / 2 - .55;
    const spark = glow(0xffc9a0, .9, .6); spark.position.set(.87, 0, .2);
    trio.add(whole, a, b, spark);
    trio.position.y = .62;
    scene.add(trio);

    // Un socle de laque noire, cerclé de filets d'or.
    const floor = new Mesh(new CylinderGeometry(3.3, 3.34, .1, 128), phys(0x0b0307, { metalness: .2, roughness: .28, envMap: env, envMapIntensity: .07, clearcoat: .25 }));
    floor.position.y = -1.55;
    const metal = [[3.3, .014], [2.55, .006], [1.5, .004]].map(([r, w]) => { const m = hoop(r, w, gold); m.position.y = -1.49; return m; });
    scene.add(floor, ...metal);
    // Neuf candidats : de fines colonnes, chacune coiffée d'une perle de verre.
    const HUES = [0x8fd8f2, 0x9b95ff, 0xe49af0, 0xf49ab8, 0xf4b584, 0xe6e58c, 0x9fe59a, 0x93e8d0, 0x8fb8f4];
    const column = new CylinderGeometry(.035, .06, .46, 20), pearl = new SphereGeometry(.085, 32, 24);
    const players = HUES.map((color, i) => {
      const g = new Group(), ang = (i - 4) * .27;
      const post = new Mesh(column, gold); post.position.y = .23;
      const head = new Mesh(pearl, phys(color, { metalness: .1, roughness: .05, emissive: color, emissiveIntensity: .45 })); head.position.y = .56;
      const aura = glow(color, .55, .35); aura.position.y = .56;
      g.add(post, head, aura);
      g.position.set(Math.sin(ang) * 2.75, -1.5, Math.cos(ang) * 2.2 - .55);
      g.userData = { head, aura };
      scene.add(g);
      return g;
    });
    const shaft = [-1, 1].map(side => { const m = beam('1.,.62,.68', '.16', 5.4, .75); m.position.set(side * 2.9, 3.2, -1.7); m.userData.side = side; scene.add(m); return m; });
    // Une poussière d'or, presque immobile.
    const motes = [...Array(44)].map(() => { const m = glow(0xffd9a0, rnd(.018, .055), rnd(.2, .7)); m.position.set(rnd(-4.2, 4.2), rnd(-1.2, 2.4), rnd(-2.5, 1.2)); m.userData.p = rnd(0, 6.3); scene.add(m); return m; });
    const key = new DirectionalLight(0xfff1e6, 1.3); key.position.set(-3, 4, 5);
    const rimLight = new DirectionalLight(0xff3a52, 3.2); rimLight.position.set(4, 1.5, -4);
    const warm = new PointLight(0xffb27a, 6, 6); warm.position.set(.9, .7, 1.4);
    scene.add(key, rimLight, warm);
    let born = null;
    return { scene, camera, at(t, px, py) {
      born ??= t;
      const intro = ease((t - born) / 3.2);
      camera.position.set(px * 1.2 + Math.sin(t * .16) * .32, 1.45 - py * .5 + (1 - intro) * 1.1, 8.9 + (1 - intro) * 2.2);
      camera.lookAt(0, -.4, 0);
      trio.rotation.set(Math.sin(t * .31) * .06, Math.sin(t * .23) * .26 + (1 - intro) * 1.1, .02);
      const gap = Math.sin(t * .6) * .045;
      b.position.x = 1.12 + gap; b.rotation.z = -.03 - gap * .6;
      spark.material.opacity = .28 + .3 * Math.pow(Math.sin(t * 1.1), 2);
      shaft.forEach(m => { const d = m.userData.side; m.rotation.z = d * (.5 + Math.sin(t * .28 + d) * .14); });
      // Toutes les six secondes, une perle s'éteint doucement, puis se rallume.
      const turn = Math.floor(t / 6), k = (t % 6) / 6, gone = (turn * 4 + 2) % players.length;
      players.forEach((g, i) => {
        const d = i === gone ? Math.pow(Math.sin(Math.PI * k), 2) : 0, { head, aura } = g.userData;
        head.material.emissiveIntensity = .45 * (1 - d);
        aura.material.opacity = .35 * (1 - d);
        head.position.y = .56 - d * .07;
      });
      motes.forEach(m => { m.position.y += Math.sin(t * .35 + m.userData.p) * .0007; });
    } };
  }

  function lighthouse() {
    const scene = new Scene(), camera = new PerspectiveCamera(28, 2, .1, 80);
    scene.environment = env;
    scene.environmentIntensity = .35;
    const gold = phys(0xd9ac55, { metalness: 1, roughness: .22 });
    const sea = new PlaneGeometry(22, 12, 120, 70);
    sea.rotateX(-Math.PI / 2);
    const water = new Mesh(sea, phys(0x0c4f5e, { metalness: .2, roughness: .22, envMap: env, envMapIntensity: .12, clearcoat: .4, emissive: 0x03171f }));
    water.position.set(0, -1.55, -1.5);
    scene.add(water);
    const base = sea.attributes.position.array.slice();

    const isle = new Group();
    const rock = new Mesh(new SphereGeometry(.95, 11, 8), std(0x1d3049, { flatShading: true, roughness: .95 }));
    rock.scale.set(1.15, .34, .9);
    isle.add(rock);
    // Une tour élancée, d'ivoire et de carmin, baguée d'or.
    const radius = y => .3 - y * .062;
    for (let i = 0; i < 6; i++) {
      const y0 = i * .36, m = new Mesh(new CylinderGeometry(radius(y0 + .36), radius(y0), .36, 64), phys(i % 2 ? 0xf6efdd : 0xb9382f, { roughness: .35, clearcoat: .6 }));
      m.position.y = .24 + y0 + .18; isle.add(m);
      if (i) { const band = hoop(radius(y0) + .004, .007, gold); band.position.y = .24 + y0; isle.add(band); }
    }
    const top = .24 + 6 * .36;
    const deck = new Mesh(new CylinderGeometry(.25, .22, .06, 48), gold); deck.position.y = top + .03;
    const rail = hoop(.25, .006, gold); rail.position.y = top + .17;
    const lantern = new Mesh(new CylinderGeometry(.13, .13, .24, 32), new MeshBasicMaterial({ color: 0xfff1c4, toneMapped: false })); lantern.position.y = top + .18;
    const bars = [...Array(8)].map((_, i) => { const m = new Mesh(new CylinderGeometry(.007, .007, .24, 8), gold), an = i / 8 * Math.PI * 2; m.position.set(Math.cos(an) * .138, top + .18, Math.sin(an) * .138); return m; });
    const dome = new Mesh(new SphereGeometry(.17, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2), phys(0x2c4a66, { metalness: .8, roughness: .25 })); dome.position.y = top + .3;
    const spire = new Mesh(new CylinderGeometry(.004, .012, .22, 12), gold); spire.position.y = top + .56;
    const halo = glow(0xffd891, 1.5, .8); halo.position.y = top + .18;
    const lamp = new Group(), r1 = beam('1.,.9,.64', '.3', 5.5, .46), r2 = beam('1.,.9,.64', '.3', 5.5, .46);
    r1.rotation.z = Math.PI / 2; r2.rotation.z = -Math.PI / 2;
    lamp.add(r1, r2); lamp.position.y = top + .18;
    isle.add(deck, rail, lantern, ...bars, dome, spire, halo, lamp);
    isle.position.set(0, -1.46, 0);
    scene.add(isle);

    // La rose du plateau original, posée sur l'eau : fines cases serties d'or, mêmes couleurs, même ordre.
    const HUES = [0x3f7fc4, 0xc4682f, 0xd9a33a, 0xbf4a7f, 0x3f9a5e, 0x7455b4];
    const rose = new Group(), tiles = [];
    const R = 2.3, slot = Math.PI * 2 / 42;
    const tileGeo = new BoxGeometry(R * slot * .84, .035, .3);
    for (let k = 0; k < 6; k++) [0, 3, -1, 2, 5, -1, 4].forEach((step, i) => {
      const color = step < 0 ? 0xe9dfc4 : HUES[(k + step) % 6];
      const m = new Mesh(tileGeo, phys(color, { metalness: .25, roughness: .2, emissive: color, emissiveIntensity: .16 }));
      const n = k * 7 + i, an = n * slot - Math.PI / 2;
      m.userData = { n, x: Math.cos(an) * R, z: Math.sin(an) * R };
      m.rotation.y = -an - Math.PI / 2;
      if (!i) m.scale.set(1.1, 1.8, 1.25);
      rose.add(m); tiles.push(m);
    });
    rose.add(hoop(R - .2, .007, gold), hoop(R + .2, .011, gold));
    rose.position.set(0, -1.34, 0);
    scene.add(rose);
    // Six camemberts de verre sur un anneau d'or, autour de la lanterne.
    const wedge = new Shape(); wedge.moveTo(0, 0); wedge.absarc(0, 0, .19, -Math.PI / 6, Math.PI / 6, false); wedge.lineTo(0, 0);
    const wedgeGeo = new ExtrudeGeometry(wedge, { depth: .035, bevelEnabled: true, bevelSize: .012, bevelThickness: .016, bevelSegments: 4, curveSegments: 20 });
    wedgeGeo.translate(-.12, 0, -.018);
    const orbit = new Group();
    orbit.add(hoop(.86, .004, gold));
    const wedges = HUES.map((c, i) => { const m = new Mesh(wedgeGeo, phys(c, { metalness: .5, roughness: .08, emissive: c, emissiveIntensity: .45 })); m.userData.a = i / 6 * Math.PI * 2; orbit.add(m); return m; });
    orbit.position.set(0, -1.46 + top + .18, 0);
    scene.add(orbit);

    const moon = new Group();
    moon.add(glow(0xffe7b8, 1.7, .45), new Mesh(new SphereGeometry(.19, 48, 32), new MeshBasicMaterial({ color: 0xfff4d8, toneMapped: false })));
    moon.position.set(3.5, 1.5, -3);
    scene.add(moon);
    const stars = [...Array(60)].map(() => { const m = glow(0xfff4d6, rnd(.025, .09), 1); m.position.set(rnd(-7, 7), rnd(-.1, 3), rnd(-5, -3.6)); m.userData.p = rnd(0, 6.3); scene.add(m); return m; });
    const glints = [...Array(26)].map(() => { const m = glow(0xffe9b0, rnd(.03, .08), 0); m.position.set(rnd(1, 3.6), -1.4, rnd(-3.4, .4)); m.userData.p = rnd(0, 6.3); scene.add(m); return m; });
    const sun = new DirectionalLight(0xffe9c8, 1.9); sun.position.set(3.5, 3, 4);
    const fillLight = new DirectionalLight(0x5fc8e8, 1.1); fillLight.position.set(-5, 2, 1);
    scene.add(sun, fillLight, new HemisphereLight(0x8fd4dc, 0x06222e, .7));
    let born = null;
    return { scene, camera, at(t, px, py) {
      born ??= t;
      const age = t - born, intro = ease(age / 3.2);
      camera.position.set(px * 1.4 + Math.sin(t * .14) * .35, 1.75 - py * .5 + (1 - intro) * 1.6, 8.1 + (1 - intro) * 2.4);
      camera.lookAt(0, -.12, 0);
      const p = sea.attributes.position;
      for (let i = 0; i < p.count; i++) {
        const x = base[i * 3], z = base[i * 3 + 2];
        p.array[i * 3 + 1] = Math.sin(x * 1.7 + t * .8) * .028 + Math.sin(z * 2.6 - t * 1.1 + x * .7) * .024;
      }
      p.needsUpdate = true;
      sea.computeVertexNormals();
      tiles.forEach(m => {
        const { n, x, z } = m.userData, k = ease((age - .3 - n * .03) / 1.1);
        // Une onde lente parcourt la rose.
        const swell = Math.pow(Math.max(0, Math.sin(t * .9 - n * slot)), 6);
        m.position.set(x, (1 - k) * .9 + swell * .07, z);
        m.scale.y = (n % 7 ? 1 : 1.8) * Math.max(.001, k);
        m.visible = k > 0;
        m.material.emissiveIntensity = .16 + swell * .4;
      });
      rose.rotation.y = -t * .045;
      orbit.rotation.set(.16, t * .22, .05);
      wedges.forEach(m => { const an = m.userData.a; m.position.set(Math.cos(an) * .86, 0, Math.sin(an) * .86); m.rotation.set(Math.PI / 2 - .7, 0, -an); });
      lamp.rotation.y = t * .45;
      halo.material.opacity = .55 + .45 * Math.pow(Math.abs(Math.sin(t * .45)), 12);
      stars.forEach(m => { m.material.opacity = .2 + .6 * Math.pow(Math.sin(t * .45 + m.userData.p), 2); });
      glints.forEach(m => { m.material.opacity = Math.pow(Math.max(0, Math.sin(t * 1.3 + m.userData.p * 3)), 8) * .7; });
    } };
  }

  const arts = { 'g-chain': chain, 'g-board': lighthouse, ...vignettes({ env, glow, rnd }) }, made = {};
  function draw(t, once) {
    for (const [name, factory] of Object.entries(arts)) {
      // Sur le menu, les deux vignettes ; sur les réglages d'un jeu, son en-tête.
      const card = document.querySelector('.games .' + name) || document.querySelector('.hero.' + ({ 'g-chain': 'chain', 'g-board': 'phares' }[name] || name));
      if (!card) continue;
      let view = card.querySelector('canvas.art');
      if (view && once) continue;
      if (!view) {
        view = document.createElement('canvas');
        view.className = 'art';
        view.setAttribute('aria-hidden', 'true');
        card.prepend(view);
        card.classList.add('has3d');
      }
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const w = Math.round(view.clientWidth * dpr), h = Math.round(view.clientHeight * dpr);
      if (!w || !h) continue;
      if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
      const art = made[name] ||= factory();
      const px = parseFloat(card.style.getPropertyValue('--mx') || 50) / 100 - .5;
      const py = parseFloat(card.style.getPropertyValue('--my') || 50) / 100 - .5;
      const near = card.matches(':hover') ? 1 : 0;
      // Le point de vue suit la souris en douceur.
      art.px = (art.px || 0) + (px * near - (art.px || 0)) * .09;
      art.py = (art.py || 0) + (py * near - (art.py || 0)) * .09;
      art.camera.aspect = w / h;
      art.camera.updateProjectionMatrix();
      art.at(t, art.px, art.py);
      gl.setSize(w, h, false);
      gl.render(art.scene, art.camera);
      const ctx = view.getContext('2d');
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(gl.domElement, 0, 0, w, h);
    }
  }
  return { draw };
}

if (renderer && stage) init();
