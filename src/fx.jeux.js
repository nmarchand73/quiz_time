/* Décors et transitions 3D des quatre autres jeux : un objet emblématique par jeu (vignette et décor),
   une ambiance propre, et les grands moments joués au premier plan. */
import {
  Scene, PerspectiveCamera, Group, Mesh, Vector3, Color, Shape, ExtrudeGeometry, BoxGeometry, SphereGeometry, CylinderGeometry,
  ConeGeometry, TorusGeometry, PlaneGeometry, MeshPhysicalMaterial, MeshBasicMaterial, ShaderMaterial, DirectionalLight, PointLight,
  AdditiveBlending, DoubleSide
} from 'three';

const TEINTES = [0x38e1a8, 0xffb547, 0x41e2ff, 0xff6b81, 0xb58bff];
const phys = (color, extra = {}) => new MeshPhysicalMaterial({ color, roughness: .22, metalness: .5, clearcoat: 1, transparent: true, ...extra });
const gold = () => phys(0xffca58, { metalness: 1, emissive: 0x3a2400 });
const vif = (color, k = .35) => phys(color, { emissive: color, emissiveIntensity: k });
const clamp = k => Math.max(0, Math.min(1, k));
const out = k => 1 - Math.pow(1 - clamp(k), 3);
const back = k => { k = clamp(k); return 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2); };
const span = (t, a, b) => clamp((t - a) / (b - a));

/* ---------- Formes ---------- */
function extrude(shape, depth, bevel = .04) {
  const g = new ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 10 });
  g.translate(0, 0, -depth / 2);
  return g;
}
function arrondi(w, h, r) {
  const s = new Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
function etoile(R, r = R * .45) {
  const s = new Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, d = i % 2 ? r : R; s[i ? 'lineTo' : 'moveTo'](Math.cos(a) * d, Math.sin(a) * d); }
  return s;
}
const dalleGeo = (w, e = .18) => { const g = extrude(arrondi(w, w, w * .16), e, w * .05); g.rotateX(-Math.PI / 2); return g; };
function faisceau(color, force = .18, longueur = 9, rayon = 1.5) {
  const g = new ConeGeometry(rayon, longueur, 36, 1, true); g.translate(0, -longueur / 2, 0);
  return new Mesh(g, new ShaderMaterial({ transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending,
    uniforms: { color: { value: new Color(color) }, k: { value: force } },
    vertexShader: `varying float h; varying vec3 n, v; void main(){ h = uv.y; vec4 mv = modelViewMatrix*vec4(position,1.); n = normalize(normalMatrix*normal); v = -mv.xyz; gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform vec3 color; uniform float k; varying float h; varying vec3 n, v; void main(){ float soft = pow(abs(dot(normalize(n), normalize(v))), 2.2); gl_FragColor = vec4(color, k*soft*pow(h, 1.6)); }` }));
}
function cloche(mat) {
  const g = new Group();
  const corps = new Mesh(new SphereGeometry(.34, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), mat);
  const jupe = new Mesh(new CylinderGeometry(.34, .5, .36, 24, 1, true), mat); jupe.position.y = -.18; jupe.material.side = DoubleSide;
  const levre = new Mesh(new TorusGeometry(.5, .05, 8, 32), mat); levre.rotation.x = Math.PI / 2; levre.position.y = -.36;
  const battant = new Mesh(new SphereGeometry(.11, 14, 10), mat); battant.position.y = -.44;
  const anse = new Mesh(new TorusGeometry(.1, .035, 8, 20), mat); anse.position.y = .42;
  g.add(corps, jupe, levre, battant, anse);
  return g;
}
function couronne() {
  const g = new Group(), or = gold();
  const bande = new Mesh(new CylinderGeometry(1, .92, .55, 48, 1, true), or); or.side = DoubleSide;
  g.add(bande);
  [-.27, .27].forEach(y => { const r = new Mesh(new TorusGeometry(y > 0 ? 1 : .93, .06, 10, 64), or); r.rotation.x = Math.PI / 2; r.position.y = y; g.add(r); });
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * Math.PI * 2, pic = new Mesh(new ConeGeometry(.22, .75, 4), or);
    pic.position.set(Math.cos(a), .62, Math.sin(a)); pic.rotation.y = -a;
    const perle = new Mesh(new SphereGeometry(.1, 16, 12), or); perle.position.set(Math.cos(a), 1.04, Math.sin(a));
    const joyau = new Mesh(new SphereGeometry(.13, 8, 6), vif([0xff3b55, 0x41e2ff, 0x38e1a8][i % 3], .5));
    joyau.position.set(Math.cos(a + .45) * .97, 0, Math.sin(a + .45) * .97);
    g.add(pic, perle, joyau);
  }
  return g;
}

/* ================= Les quatre objets ================= */
function objets({ glow, rnd }) {
  const socle = (color, r = 2.6) => {
    const g = new Group();
    const disque = new Mesh(new CylinderGeometry(r, r * 1.04, .14, 72), phys(0x0c0a18, { metalness: .3, roughness: .35, clearcoat: .3, envMapIntensity: .15 }));
    const filet = new Mesh(new TorusGeometry(r, .018, 8, 120), vif(color, .9)); filet.rotation.x = Math.PI / 2; filet.position.y = .08;
    g.add(disque, filet);
    return g;
  };
  return {
    damier() {
      const g = new Group(), geo = dalleGeo(.66), cases = [];
      for (let x = 0; x < 5; x++) for (let z = 0; z < 5; z++) {
        const c = TEINTES[(x * 2 + z * 3) % 5], m = new Mesh(geo, vif(c, .16));
        m.position.set((x - 2) * .76, 0, (z - 2) * .76);
        m.userData = { x: x - 2, z: z - 2 };
        g.add(m); cases.push(m);
      }
      const astre = new Mesh(extrude(etoile(.62), .2, .06), gold()), halo = glow(0xffe27a, 2.6, .55);
      astre.position.y = halo.position.y = 1.5;
      g.add(astre, halo);
      return { group: g, at(t) {
        // Une vague de conquête part du centre.
        cases.forEach(m => {
          const d = Math.hypot(m.userData.x, m.userData.z), v = Math.pow(Math.max(0, Math.sin(t * 2 - d * 1.5)), 4);
          m.position.y = v * .32;
          m.material.emissiveIntensity = .12 + v * .7;
        });
        astre.rotation.y = t * 1.1;
        astre.position.y = halo.position.y = 1.55 + Math.sin(t * 1.6) * .14;
      } };
    },
    buzzer() {
      const g = new Group(), pupitres = [];
      g.add(socle(0xffd166));
      [0xff6b81, 0x41e2ff, 0xffd166, 0x35d68a].forEach((c, i) => {
        const p = new Group(), a = (i - 1.5) * .48;
        const fut = new Mesh(new CylinderGeometry(.34, .44, .9, 6), phys(0x222e68)); fut.position.y = .52;
        const col = new Mesh(new CylinderGeometry(.42, .42, .1, 32), gold()); col.position.y = 1.02;
        const dome = new Mesh(new SphereGeometry(.3, 32, 18, 0, Math.PI * 2, 0, Math.PI / 2), vif(c, .3)); dome.position.y = 1.07;
        const onde = new Mesh(new TorusGeometry(.4, .02, 8, 48), new MeshBasicMaterial({ color: c, transparent: true, depthWrite: false, blending: AdditiveBlending })); onde.rotation.x = Math.PI / 2; onde.position.y = 1.1;
        const lueur = glow(c, 1.4, 0); lueur.position.y = 1.3;
        p.add(fut, col, dome, onde, lueur);
        p.position.set(Math.sin(a) * 2.4, 0, Math.cos(a) * 2.4 - 1.7);
        g.add(p); pupitres.push({ dome, onde, lueur });
      });
      const rampe = [...Array(21)].map((_, i) => { const a = Math.PI * (i / 20), m = glow(0xffe9ad, .32, .8); m.position.set(-Math.cos(a) * 2.7, .2 + Math.sin(a) * 2.5, -1.4); g.add(m); return m; });
      return { group: g, at(t) {
        const tour = Math.floor(t / 1.4) % 4, k = (t % 1.4) / 1.4;
        pupitres.forEach((p, i) => {
          const actif = i === tour, presse = actif && k < .18 ? 1 : 0;
          p.dome.scale.y = 1 - presse * .45;
          p.dome.material.emissiveIntensity = actif ? 1 - k * .7 : .25;
          p.onde.scale.setScalar(1 + (actif ? k * 1.8 : 0));
          p.onde.material.opacity = actif ? 1 - k : 0;
          p.lueur.material.opacity = actif ? (1 - k) * .9 : 0;
        });
        rampe.forEach((m, i) => { m.material.opacity = .25 + .75 * Math.pow(Math.max(0, Math.sin(t * 4 - i * .7)), 3); });
      } };
    },
    midi() {
      const g = new Group(), cadran = new Group();
      const fond = new Mesh(new CylinderGeometry(1.55, 1.55, .16, 72), phys(0x3a1c0a, { metalness: .3 })); fond.rotation.x = Math.PI / 2;
      const jante = new Mesh(new TorusGeometry(1.6, .11, 16, 90), gold());
      cadran.add(fond, jante);
      const heure = new Mesh(extrude(arrondi(.12, .75, .05), .05, .02), gold()), minute = new Mesh(extrude(arrondi(.08, 1.15, .04), .05, .02), gold());
      const aiguille = (m, l) => { const p = new Group(); m.position.y = l / 2 - .08; p.add(m); p.position.z = .18; cadran.add(p); return p; };
      const a = aiguille(heure, .75), b = aiguille(minute, 1.15);
      const axe = new Mesh(new SphereGeometry(.14, 20, 14), gold()); axe.position.z = .22; cadran.add(axe);
      const coups = [...Array(12)].map((_, i) => {
        const an = Math.PI / 2 - i * Math.PI / 6, c = [0x35d68a, 0xff9f43, 0xff5a67][i % 3];
        const m = new Mesh(new SphereGeometry(.16, 24, 18), vif(c, .3)), h = glow(c, .9, 0);
        m.position.set(Math.cos(an) * 2.15, Math.sin(an) * 2.15, 0); h.position.copy(m.position);
        cadran.add(m, h);
        return { m, h };
      });
      cadran.position.y = 1.35;
      const sonne = cloche(gold()); sonne.position.set(0, 3.75, .1); sonne.scale.setScalar(.8);
      g.add(cadran, sonne);
      return { group: g, at(t) {
        const n = Math.floor(t * 2) % 12, k = (t * 2) % 1;
        coups.forEach((c, i) => {
          const actif = i === n;
          c.m.scale.setScalar(actif ? 1 + (1 - k) * .55 : 1);
          c.m.material.emissiveIntensity = actif ? 1.1 - k * .7 : .25;
          c.h.material.opacity = actif ? (1 - k) * .9 : 0;
        });
        b.rotation.z = -(t * 2) * Math.PI / 6; a.rotation.z = -t * .09 - .7;
        sonne.rotation.z = Math.sin(t * 6) * .18 * (n === 0 ? 1.8 : .5);
        cadran.rotation.y = Math.sin(t * .5) * .35;
      } };
    },
    million() {
      const g = new Group(), marches = [];
      g.add(socle(0x7f9cff, 2.5));
      for (let i = 0; i < 5; i++) {
        const w = 3.2 - i * .56, m = new Mesh(extrude(arrondi(w, w, .14), .3, .05), vif(0xffc94a, .12));
        m.rotation.x = -Math.PI / 2; m.position.y = .3 + i * .42;
        g.add(m); marches.push(m);
      }
      const diamant = new Mesh(new SphereGeometry(.44, 6, 2), phys(0xbfe4ff, { metalness: .9, roughness: .05, emissive: 0x2a5aa8, flatShading: true }));
      diamant.scale.y = 1.35;
      const halo = glow(0x9fc4ff, 2.6, .7);
      const anneaux = [1.9, 2.3].map(r => { const m = new Mesh(new TorusGeometry(r, .022, 8, 120), vif(0x7f9cff, 1)); m.position.y = 1.4; g.add(m); return m; });
      g.add(diamant, halo);
      return { group: g, at(t) {
        // La lumière gravit la pyramide, marche après marche.
        const n = Math.floor(t * 2.2) % 7;
        marches.forEach((m, i) => { m.material.emissiveIntensity = i === n ? .95 : i < n ? .38 : .1; });
        diamant.position.y = halo.position.y = 3 + Math.sin(t * 1.5) * .14;
        diamant.rotation.y = t * 1.2;
        halo.material.opacity = n >= 5 ? .95 : .5;
        anneaux.forEach((a, i) => a.rotation.set(Math.PI / 2 + Math.sin(t * .6 + i * 2) * .45, Math.cos(t * .5 + i * 2) * .45, 0));
      } };
    },
    fauteuil() {
      const g = new Group(), velours = phys(0x8a3fd6, { metalness: .15, roughness: .55, clearcoat: .5 }), or = gold();
      const piece = (w, h, d, r, x, y, z, m = velours) => { const o = new Mesh(extrude(arrondi(w, h, r), d, .08), m); o.position.set(x, y, z); g.add(o); return o; };
      g.add(socle(0xc792ff, 2.3));
      piece(1.45, 2.05, .3, .6, 0, 1.75, -.48);              // dossier
      piece(1.75, .42, 1.15, .18, 0, .78, .02);              // assise
      [-1, 1].forEach(s => { piece(.36, .9, 1.15, .17, s * 1, 1.02, .02); const boule = new Mesh(new SphereGeometry(.17, 20, 14), or); boule.position.set(s * 1, 1.56, .55); g.add(boule); });
      [[-1, -.45], [1, -.45], [-1, .5], [1, .5]].forEach(([x, z]) => { const pied = new Mesh(new CylinderGeometry(.11, .06, .5, 14), or); pied.position.set(x * .85, .33, z); g.add(pied); });
      for (let i = 0; i < 6; i++) { const clou = new Mesh(new SphereGeometry(.055, 12, 8), or); clou.position.set((i % 3 - 1) * .34, 1.55 + Math.floor(i / 3) * .55, -.22); g.add(clou); }
      const astre = new Mesh(extrude(etoile(.34), .12, .04), gold()), halo = glow(0xffe27a, 2, .6);
      astre.position.y = halo.position.y = 3.3;
      g.add(astre, halo);
      const eclats = [...Array(36)].map(() => { const m = glow(Math.random() < .5 ? 0xffd166 : 0xd9b3ff, rnd(.06, .16), 0); m.userData = { a: rnd(0, 6.3), r: rnd(1.3, 2.3), v: rnd(.15, .4), p: rnd(0, 1) }; g.add(m); return m; });
      return { group: g, at(t) {
        astre.rotation.y = t * 1.3;
        astre.position.y = halo.position.y = 3.3 + Math.sin(t * 1.5) * .12;
        eclats.forEach(m => {
          const u = m.userData, k = (t * u.v + u.p) % 1;
          m.position.set(Math.cos(u.a + t * .3) * u.r, k * 3.6, Math.sin(u.a + t * .3) * u.r * .6);
          m.material.opacity = Math.sin(Math.PI * k) * .9;
        });
      } };
    }
  };
}

/* ================= Vignettes (menu et écrans de préparation) ================= */
export function vignettes({ env, glow, rnd }) {
  const faits = objets({ glow, rnd });
  const cadrage = { damier: [6.4, 8, .4], buzzer: [3.6, 10.6, 1.15], midi: [.3, 11.4, 1.75], fauteuil: [2.8, 9.6, 1.65], million: [3.2, 10.6, 1.6] };
  return Object.fromEntries(Object.keys(cadrage).map(id => ['g-' + id, () => {
    const scene = new Scene(), camera = new PerspectiveCamera(30, 2, .1, 60), objet = faits[id]();
    scene.environment = env;
    scene.environmentIntensity = .6;
    const cle = new DirectionalLight(0xffffff, 1.5); cle.position.set(-3, 5, 6);
    const contre = new DirectionalLight({ damier: 0x38e1a8, buzzer: 0x6a7bff, midi: 0xff7a2a, fauteuil: 0xc792ff, million: 0x7f9cff }[id], 2.6); contre.position.set(5, 2, -4);
    scene.add(objet.group, cle, contre);
    const [haut, loin, vise] = cadrage[id];
    return { scene, camera, at(t, px, py) {
      objet.at(t);
      if (id === 'damier') objet.group.rotation.y = .78 + Math.sin(t * .25) * .35;
      else if (id !== 'midi') objet.group.rotation.y = Math.sin(t * .35) * .3;
      camera.position.set(px * 2, haut - py, loin);
      camera.lookAt(0, vise, 0);
    } };
  }]));
}

/* ================= Décors de fond ================= */
export function ambiances({ camera, pointer, glow, motes, rnd, small, env }) {
  const faits = objets({ glow, rnd });
  const base = (couleur, poussiere) => {
    const scene = new Scene();
    scene.environment = env();
    scene.environmentIntensity = .55;
    const cle = new DirectionalLight(0xffffff, 1.4); cle.position.set(-4, 6, 6);
    const contre = new DirectionalLight(couleur, 3); contre.position.set(6, 1, -4);
    const coeur = new PointLight(couleur, 16, 20); coeur.position.set(0, -1, 3);
    const poudre = motes(small() ? 130 : 300, () => [rnd(-16, 16), rnd(-9, 10), rnd(-12, 3)], poussiere, 3.4, .7);
    scene.add(cle, contre, coeur, poudre);
    return { scene, poudre };
  };
  // Demi-hauteur et demi-largeur visibles à la profondeur z.
  const demiH = z => Math.tan(20 * Math.PI / 180) * (17 - z);
  const demiW = z => demiH(z) * camera.aspect;
  const vise = () => { camera.position.set(pointer.sx * 1.1, 1.2 - pointer.sy * .7, 17); camera.lookAt(0, 0, 0); };
  // L'emblème du jeu, en scène sous l'interface.
  const vedette = (scene, id, taille, tourne = .3) => {
    const o = faits[id](); scene.add(o.group);
    return (t, bas, z = -2) => {
      o.at(t);
      const k = taille * Math.min(1, Math.max(.55, camera.aspect));
      o.group.scale.setScalar(k);
      o.group.position.set(0, -demiH(z) + bas * k, z);
      o.group.rotation.y = Math.sin(t * .3) * tourne;
    };
  };
  const trait = (color, opacity) => new MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, blending: AdditiveBlending, side: DoubleSide });

  return {
    // Un sol de dalles où la conquête se propage, sous deux poursuites.
    damier() {
      const { scene, poudre } = base(0x38e1a8, 0xb9ffe6), geo = dalleGeo(1.55, .26), sol = [];
      const nx = small() ? 9 : 21, nz = 12;
      for (let x = 0; x < nx; x++) for (let z = 0; z < nz; z++) {
        const m = new Mesh(geo, vif(TEINTES[(x * 3 + z * 2) % 5], .1));
        m.userData = { x, z, p: rnd(0, 6.3) };
        scene.add(m); sol.push(m);
      }
      const projo = [-1, 1].map(s => { const b = faisceau(0x7fffd4, .2, 17, 2.8); scene.add(b); return { b, s }; });
      const astres = [-1, 1].map(s => { const m = new Mesh(extrude(etoile(.85), .3, .09), gold()), h = glow(0xffe27a, 3.4, .45); scene.add(m, h); return { m, h, s }; });
      return { scene, update(t) {
        vise();
        poudre.material.uniforms.t.value = t;
        const y = -demiH(0) - .2;
        sol.forEach(m => {
          const u = m.userData, d = Math.hypot(u.x - (nx - 1) / 2, u.z - 3), v = Math.pow(Math.max(0, Math.sin(t * 1.5 - d * .7)), 6);
          m.position.set((u.x - (nx - 1) / 2) * 1.8, y + v * .9, 5.5 - u.z * 1.8);
          m.material.emissiveIntensity = .1 + v * .9 + .1 * Math.max(0, Math.sin(t * .8 + u.p));
        });
        projo.forEach(o => { o.b.position.set(o.s * demiW(-6) * .8, demiH(-6) + 1, -6); o.b.rotation.z = o.s * (.35 + Math.sin(t * .33 + o.s) * .25); });
        astres.forEach(o => { o.m.position.set(o.s * demiW(-4) * .84, demiH(-4) * .12 + Math.sin(t * .7 + o.s) * .35, -4); o.h.position.copy(o.m.position); o.m.rotation.y = Math.sin(t * .7) * .6 * o.s; o.m.rotation.z = t * .25 * o.s; });
      } };
    },
    // Un plateau de télévision : les quatre pupitres en scène, la rampe d'ampoules en arche.
    buzzer() {
      const { scene, poudre } = base(0x6a7bff, 0xffe9ad);
      const arches = [0, 1].map(r => [...Array(41)].map((_, i) => { const m = glow(r ? 0x6a7bff : 0xffd166, r ? .65 : .8, .6); scene.add(m); return { m, i, r }; }));
      const ecran = [-1, 1].flatMap(s => [...Array(5)].map((_, i) => { const m = new Mesh(new PlaneGeometry(.55, 7), trait(i % 2 ? 0xffd166 : 0x4f63ff, .12)); scene.add(m); return { m, s, i }; }));
      const projo = [-8, -3, 3, 8].map((x, i) => { const b = faisceau(i % 2 ? 0xffd166 : 0x6a7bff, .2, 18, 2.2); b.position.set(x, 9, -7); scene.add(b); return b; });
      const scene4 = vedette(scene, 'buzzer', 1.75, .14);
      return { scene, update(t) {
        vise();
        poudre.material.uniforms.t.value = t;
        arches.forEach(a => a.forEach(({ m, i, r }) => {
          const an = Math.PI * i / 40, R = r ? 1.14 : 1;
          m.position.set(-Math.cos(an) * demiW(-7) * .92 * R, -demiH(-7) * .75 + Math.sin(an) * demiH(-7) * 1.5 * R, -7 - r);
          m.material.opacity = .12 + .85 * Math.pow(Math.max(0, Math.sin(t * 3 - i * (r ? -.5 : .5))), 4);
        }));
        ecran.forEach(({ m, s, i }) => { m.position.set(s * (demiW(-8) * .72 + i * .85), -1, -8); m.scale.y = .35 + .65 * Math.abs(Math.sin(t * 1.3 + i * .9 + s)); });
        projo.forEach((b, i) => { b.rotation.z = Math.sin(t * .45 + i * 1.7) * .5; });
        scene4(t, .25);
      } };
    },
    // L'horloge de midi, immense : ses douze coups sonnent derrière le plateau.
    midi() {
      const { scene, poudre } = base(0xff7a2a, 0xffd9a0), soleil = new Group(), cadran = new Group();
      for (let i = 0; i < 24; i++) {
        const rayon = new Mesh(new PlaneGeometry(.5 + (i % 2) * .6, 15), trait(0xff9f43, .075));
        rayon.geometry.translate(0, 10, 0); rayon.rotation.z = i * Math.PI / 12; soleil.add(rayon);
      }
      const R = 6.2;
      cadran.add(new Mesh(new TorusGeometry(R, .14, 16, 160), gold()), new Mesh(new TorusGeometry(R * .86, .05, 10, 140), gold()));
      const coups = [...Array(12)].map((_, i) => {
        const an = Math.PI / 2 - i * Math.PI / 6, c = [0x35d68a, 0xff9f43, 0xff5a67][i % 3];
        const m = new Mesh(new SphereGeometry(.36, 28, 20), vif(c, .35)), h = glow(c, 2.4, 0), tiret = new Mesh(new BoxGeometry(.1, .6, .1), gold());
        m.position.set(Math.cos(an) * R, Math.sin(an) * R, .15); h.position.copy(m.position);
        tiret.position.set(Math.cos(an) * R * .93, Math.sin(an) * R * .93, 0); tiret.rotation.z = an - Math.PI / 2;
        cadran.add(m, h, tiret);
        return { m, h };
      });
      const aiguille = (l, w) => { const p = new Group(), m = new Mesh(extrude(arrondi(w, l, w / 2), .1, .03), gold()); m.position.y = l / 2 - .3; p.add(m); cadran.add(p); return p; };
      const heures = aiguille(3.4, .26), minutes = aiguille(5.2, .16);
      scene.add(soleil, cadran);
      const sonnailles = [-1, 1].map(s => { const g = new Group(), c = cloche(gold()); c.position.y = -1.2; c.scale.setScalar(1.25); const fil = new Mesh(new CylinderGeometry(.025, .025, 1.2, 8), gold()); fil.position.y = -.4; g.add(fil, c); scene.add(g); return { g, s }; });
      return { scene, update(t) {
        vise();
        poudre.material.uniforms.t.value = t;
        const n = Math.floor(t * 1.5) % 12, k = (t * 1.5) % 1, y = -demiH(-6) * .42;
        soleil.position.set(0, y, -9); soleil.rotation.z = t * .05;
        cadran.position.set(0, y, -6); cadran.scale.setScalar(Math.min(1.15, demiW(-6) / (R + .8)));
        coups.forEach((c, i) => { const actif = i === n; c.m.scale.setScalar(actif ? 1 + (1 - k) * .6 : 1); c.m.material.emissiveIntensity = actif ? 1.3 - k * .8 : .3; c.h.material.opacity = actif ? 1 - k : 0; });
        minutes.rotation.z = -t * 1.5 * Math.PI / 6; heures.rotation.z = -t * .07 - .8;
        sonnailles.forEach(o => { o.g.position.set(o.s * demiW(-2) * .88, demiH(-2) * .22, -2); o.g.rotation.z = Math.sin(t * 3 + o.s) * .28; });
      } };
    },
    // Un théâtre : rideaux de velours, et le fauteuil seul dans la lumière.
    fauteuil() {
      const { scene, poudre } = base(0xc792ff, 0xf0d9ff);
      const velours = [phys(0x4a1478, { metalness: .1, roughness: .7, clearcoat: .2 }), phys(0x34095a, { metalness: .1, roughness: .7, clearcoat: .2 })];
      const plis = [-1, 1].flatMap(s => [...Array(8)].map((_, i) => { const m = new Mesh(new CylinderGeometry(.52, .7, 22, 20, 1, true), velours[i % 2]); m.material.side = DoubleSide; scene.add(m); return { m, s, i }; }));
      const frange = [...Array(31)].map((_, i) => { const m = new Mesh(new SphereGeometry(.55, 20, 14, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), velours[0]); m.scale.y = 1.7; const p = glow(0xffd166, .3, .8); scene.add(m, p); return { m, p, i }; });
      const projo = [-1, 1].map(s => { const b = faisceau(0xf0d9ff, .26, 18, 2.6); scene.add(b); return { b, s }; });
      const pluie = [...Array(small() ? 8 : 18)].map(() => { const m = new Mesh(extrude(etoile(.2), .06, .02), gold()); m.userData = { x: rnd(-.6, .6), y: rnd(-8, 8), z: rnd(-7, -4), v: rnd(.3, .7), p: rnd(0, 6.3) }; scene.add(m); return m; });
      const trone = vedette(scene, 'fauteuil', 1.45, .35);
      return { scene, update(t) {
        vise();
        poudre.material.uniforms.t.value = t;
        plis.forEach(({ m, s, i }) => m.position.set(s * (demiW(-6) * (camera.aspect < 1 ? 1.02 : .93) - i * .72) + Math.sin(t * .5 + i) * .06, 0, -6 - (i % 2) * .5));
        frange.forEach(({ m, p, i }) => { const x = (i / 30 - .5) * demiW(-5) * 2, y = demiH(-5) + .5 + Math.abs(Math.sin(i * Math.PI / 5)) * .35; m.position.set(x, y, -5); p.position.set(x, y - 1, -4.6); p.material.opacity = .25 + .55 * Math.pow(Math.sin(t * 1.4 + i * .8), 2); });
        projo.forEach(o => { o.b.position.set(o.s * demiW(-3) * .55, demiH(-3) + 1.5, -3); o.b.rotation.z = o.s * (.42 + Math.sin(t * .28 + o.s) * .08); });
        pluie.forEach(m => { const u = m.userData; m.position.set(u.x * demiW(u.z), 8 - ((u.y + 8 + t * u.v) % 16), u.z); m.rotation.set(Math.sin(t + u.p) * .4, Math.sin(t * .8 + u.p) * .7, t * u.v + u.p); });
        trone(t, .3);
      } };
    },
    // La pyramide au centre d'une voûte d'anneaux et de projecteurs croisés.
    million() {
      const { scene, poudre } = base(0x7f9cff, 0xffe29a);
      const anneaux = [0, 1, 2, 3, 4].map(i => { const m = new Mesh(new TorusGeometry(4 + i * 1.9, .05, 8, 180), trait(i % 2 ? 0xffd45c : 0x5f7cff, .3)); m.position.z = -7 - i * 1.3; scene.add(m); return m; });
      const sol = [3, 4.6, 6.4].map(r => { const m = new Mesh(new TorusGeometry(r, .03, 8, 160), trait(0x7f9cff, .5)); m.rotation.x = Math.PI / 2; scene.add(m); return m; });
      const projo = [-10, -5, 5, 10].map((x, i) => { const b = faisceau(i % 2 ? 0x7f9cff : 0xc8d6ff, .24, 20, 1.9); b.position.set(x, 9.5, -6); scene.add(b); return b; });
      const colonnes = [-1, 1].flatMap(s => [...Array(4)].map((_, i) => { const m = new Mesh(new CylinderGeometry(.13, .13, 1, 12), vif(0x5f7cff, .8)); scene.add(m); return { m, s, i }; }));
      const mont = vedette(scene, 'million', 1.5, .5);
      return { scene, update(t) {
        vise();
        poudre.material.uniforms.t.value = t;
        const bas = -demiH(-2);
        anneaux.forEach((a, i) => { a.rotation.set(Math.sin(t * .23 + i) * .4, Math.cos(t * .19 + i * 1.7) * .4, 0); a.material.opacity = .14 + .28 * Math.pow(Math.sin(t * .9 - i * .8), 2); });
        sol.forEach((m, i) => { m.position.set(0, bas + .25, -2); m.material.opacity = .2 + .5 * Math.pow(Math.max(0, Math.sin(t * 2 - i * 1.3)), 3); });
        projo.forEach((b, i) => { b.rotation.z = Math.sin(t * .37 + i * 1.5) * .55; });
        colonnes.forEach(({ m, s, i }) => { const h = 1.2 + i * .9 + Math.sin(t * 1.2 - i) * .4; m.scale.y = h; m.position.set(s * (demiW(-4) * .93 - i * .8), -demiH(-4) + h / 2, -4); });
        mont(t, .2);
      } };
    }
  };
}

/* ================= Les grands moments ================= */
export function moments({ halfW, halfH, sparks, confetti, glow, rnd, fade }) {
  return {
    // Deux dalles se percutent : un duel commence.
    duelCases(root) {
      const geo = extrude(arrondi(2.1, 2.1, .4), .4, .1);
      const a = new Mesh(geo, vif(0x38e1a8, .3)), b = new Mesh(geo, vif(0xffb547, .3));
      const eclair = glow(0xffffff, 9, 0), gerbe = sparks([0xffffff, 0x38e1a8, 0xffb547], 240, 11);
      root.add(a, b, eclair, gerbe);
      root.position.y = halfH() * .35;
      return { dur: 1.8, at: t => {
        const k = Math.pow(span(t, 0, .55), 2), recul = out(span(t, .55, 1.1));
        a.position.x = -halfW() * (1 - k) - 1.15 - recul * 1.1; b.position.x = halfW() * (1 - k) + 1.15 + recul * 1.1;
        a.rotation.set(recul * .25, (1 - k) * 5 + recul * .8, .12 * recul); b.rotation.set(recul * .25, -(1 - k) * 5 - recul * .8, -.12 * recul);
        eclair.material.opacity = span(t, .5, .57) * (1 - span(t, .57, 1.1));
        gerbe.userData.at(t - .55);
        fade(root, 1 - span(t, 1.3, 1.8));
      } };
    },
    // Le terrain change de mains : une vague de dalles se retourne.
    conquete(root) {
      const nx = 7, nz = 5, pas = Math.max(halfW() * 2 / nx, halfH() * 2 / nz), geo = extrude(arrondi(pas * .9, pas * .9, pas * .14), .14, .03);
      const items = [...Array(nx * nz)].map((_, i) => { const m = new Mesh(geo, vif(TEINTES[0], .25)); m.position.set((i % nx - (nx - 1) / 2) * pas, (Math.floor(i / nx) - (nz - 1) / 2) * pas, -.5); m.userData.d = (i % nx + Math.floor(i / nx)) * .06; root.add(m); return m; });
      return { dur: 1.5, at: t => items.forEach(m => {
        const k = span(t, m.userData.d, m.userData.d + .7);
        m.rotation.y = k * Math.PI;
        m.material.opacity = Math.sin(Math.PI * k) * .75;
        m.scale.setScalar(.4 + Math.sin(Math.PI * k) * .6);
      }) };
    },
    // Quelqu'un a buzzé.
    onde(root) {
      const anneaux = [0, .1, .2].map(d => { const m = new Mesh(new TorusGeometry(1, .06, 10, 90), new MeshBasicMaterial({ color: 0xffd166, transparent: true, depthWrite: false, blending: AdditiveBlending })); root.add(m); return { m, d }; });
      const gerbe = sparks([0xffd166, 0xff9d00, 0xffffff], 90, 7, .7);
      root.add(gerbe);
      root.position.y = halfH() * .35;
      return { dur: .95, at: t => {
        anneaux.forEach(({ m, d }) => { const k = out(span(t, d, d + .7)); m.scale.setScalar(.2 + k * halfW() * .85); m.material.opacity = (1 - k) * .8; });
        gerbe.userData.at(t);
      } };
    },
    // Nouvelle manche : la rampe de lumières s'ouvre et passe devant nous.
    manche(root) {
      const teinte = { buzzer: 0xffd166, midi: 0xff9f43, fauteuil: 0xc792ff, damier: 0x38e1a8, million: 0x7f9cff }[document.body.className.match(/jeu-(\w+)/)?.[1]] || 0xffd166;
      const n = 30, lampes = [...Array(n)].map((_, i) => { const g = new Group(); g.add(new Mesh(new SphereGeometry(.16, 16, 12), vif(teinte, 1)), glow(teinte, 1.3, .8)); root.add(g); return { g, a: i / n * Math.PI * 2 }; });
      const astres = [...Array(10)].map((_, i) => { const m = new Mesh(extrude(etoile(.45), .12, .04), gold()); root.add(m); return { m, a: i / 10 * Math.PI * 2 }; });
      const gerbe = sparks([teinte, 0xffffff], 180, 8);
      root.add(gerbe);
      return { dur: 1.8, at: t => {
        const k = out(span(t, 0, .8)), fuite = Math.pow(span(t, .9, 1.8), 2), R = Math.min(halfW(), halfH()) * .72;
        lampes.forEach(({ g, a }) => { const r = R * (.15 + k * .85) + fuite * 9; g.position.set(Math.cos(a + t * 1.6) * r, Math.sin(a + t * 1.6) * r, fuite * 6); fade(g, Math.min(1, t * 5) * (1 - span(t, 1.35, 1.8))); });
        astres.forEach(({ m, a }) => { const r = R * .55 * k + fuite * 11; m.position.set(Math.cos(a - t * 2.2) * r, Math.sin(a - t * 2.2) * r, -1 + fuite * 7); m.rotation.y = t * 7 + a; m.material.opacity = 1 - span(t, 1.3, 1.8); });
        gerbe.userData.at(t - .75);
      } };
    },
    // Les douze coups : une volée de cloches.
    cloches(root) {
      const items = [...Array(12)].map((_, i) => { const g = new Group(), c = cloche(gold()); c.position.y = -.9; g.add(c); g.userData = { x: (i / 11 - .5) * 1.85, d: i * .05, h: .55 + (i % 3) * .28 }; root.add(g); return g; });
      const gerbe = sparks([0xffd27a, 0xff9f43, 0xffffff], 160, 8);
      gerbe.position.y = halfH() * .3;
      root.add(gerbe);
      return { dur: 2.1, at: t => {
        items.forEach(g => {
          const u = g.userData, k = back(span(t, u.d, u.d + .55));
          g.position.set(u.x * halfW(), halfH() * (1.45 - k * (1.45 - u.h)) + span(t, 1.5, 2.1) * halfH(), 0);
          g.rotation.z = Math.sin((t - u.d) * 9) * .55 * Math.max(0, 1 - (t - u.d) / 1.7);
          g.scale.setScalar(Math.min(1, halfW() / 5.5));
          fade(g, 1 - span(t, 1.55, 2.1));
        });
        gerbe.userData.at(t - .7);
      } };
    },
    // Élimination : un écusson se brise en éclats.
    chute(root) {
      const eclats = [...Array(34)].map((_, i) => {
        const m = new Mesh(new BoxGeometry(rnd(.2, .55), rnd(.2, .55), .12), i % 3 ? vif(0xff3b55, .3) : phys(0x2b1622));
        m.userData = { a: rnd(0, 6.3), r: rnd(0, 1.1), v: rnd(1.5, 5), s: rnd(-6, 6) };
        root.add(m); return m;
      });
      const eclair = glow(0xff3b55, 8, 0), gerbe = sparks([0xff3b55, 0xffb46a], 160, 9);
      root.add(eclair, gerbe);
      root.position.y = halfH() * .35;
      return { dur: 1.9, at: t => {
        const casse = Math.max(0, t - .45), tremble = t < .45 ? Math.sin(t * 80) * .08 * span(t, .1, .45) : 0;
        eclats.forEach(m => {
          const u = m.userData, k = back(span(t, 0, .3));
          m.position.set(Math.cos(u.a) * (u.r + casse * u.v) + tremble, Math.sin(u.a) * (u.r + casse * u.v * .5) - casse * casse * 4.5, Math.sin(u.s) * casse);
          m.rotation.set(casse * u.s, casse * u.s * .7, u.a + casse * u.s * .4);
          m.scale.setScalar(Math.max(.001, k));
          m.material.opacity = 1 - span(t, 1.3, 1.9);
        });
        eclair.material.opacity = span(t, .4, .47) * (1 - span(t, .47, 1));
        gerbe.userData.at(t - .45);
      } };
    },
    // Victoire : la couronne descend sous les confettis.
    couronne(root) {
      const tiare = couronne(), halo = glow(0xffd27a, 9, 0), pluie = confetti([0xffca58, 0xfff1c4, 0x38e1a8, 0xff6b81, 0x41e2ff, 0xc792ff], small() ? 260 : 520);
      const astres = [...Array(8)].map((_, i) => { const m = new Mesh(extrude(etoile(.3), .1, .03), gold()); root.add(m); return { m, a: i / 8 * Math.PI * 2 }; });
      const salves = [[-.6, .45, .9], [.6, .5, 1.5], [0, .7, 2.2]].map(([x, y, d]) => { const p = sparks([0xffd166, 0xffffff, 0xff6b81], 160, 8); root.add(p); return { p, x, y, d }; });
      root.add(halo, tiare, pluie);
      return { dur: 5.5, at: t => {
        const k = back(span(t, 0, 1.1)), fin = span(t, 4.6, 5.5), y = halfH() * (1.5 - k * .95), echelle = Math.min(1.25, halfW() / 3.4);
        tiare.position.set(0, y, 0); tiare.rotation.set(.25, t * 1.5, Math.sin(t * 2) * .08); tiare.scale.setScalar(echelle);
        fade(tiare, 1 - fin);
        halo.position.set(0, y, -1); halo.material.opacity = .6 * span(t, .6, 1.2) * (1 - fin);
        astres.forEach(({ m, a }) => { const r = 2.3 * echelle * out(span(t, .7, 1.6)); m.position.set(Math.cos(a + t) * r, y + Math.sin(a + t) * r * .45, Math.sin(a + t) * .8); m.rotation.y = t * 3; m.material.opacity = span(t, .7, 1) * (1 - fin); });
        salves.forEach(s => { s.p.position.set(s.x * halfW(), s.y * halfH(), 0); s.p.userData.at(t - s.d); });
        pluie.userData.at(Math.max(0, t - .5), 5);
      } };
    }
  };
  function small() { return innerWidth < 761; }
}
