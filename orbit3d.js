import * as THREE from './assets/vendor/three.module.min.js';
import { bakeNebulaSkyTexture, createPostPipeline } from './orbit-postfx.js?v=20261212-obs4';

export const ORBIT_STEPS = [
  {
    key: 'lyric',
    index: '01',
    code: '01 · ORIGIN',
    coords: 'EPOCH J2000 · ACOUSTIC ORIGIN',
    label: 'Lyric',
    sub: '抒情诗',
    step: '01 / 08 · ORIGIN',
    title: 'Lyric · 抒情诗',
    desc: '一切始于声音、诗句与轻微的情绪韵律，整圈星轨走完之后，也回到这里。',
    prev: 'しおん（詩音）',
    next: 'Lyra（里拉琴）',
    color: 0xffd7b8,
    rimColor: 0xe89c78,
    scale: 1.0,
  },
  {
    key: 'lyra-inst',
    index: '02',
    code: '02 · CHORD',
    coords: 'HARMONIC V · FIVE STRINGS',
    label: 'Lyra',
    sub: '里拉琴',
    step: '02 / 08 · INSTRUMENT',
    title: 'Lyra · 里拉琴',
    desc: '古希腊吟唱抒情诗的拨弦乐器，为看不见的文字赋予了可被听见的形状。',
    prev: 'Lyric（抒情诗）',
    next: 'Lyra（天琴座）',
    color: 0xffdfad,
    rimColor: 0xd99b52,
    scale: 1.02,
  },
  {
    key: 'lyra-const',
    index: '03',
    code: '03 · LYR',
    coords: 'RA 18h 51m · DEC +36° 41′',
    label: 'Lyra',
    sub: '天琴座',
    step: '03 / 08 · CONSTELLATION',
    title: 'Lyra · 天琴座',
    desc: '神话里的琴声升入夏夜北天，化作一片小巧、清晰而坚定的星座。',
    prev: 'Lyra（里拉琴）',
    next: 'Vega（织女星）',
    color: 0xe2dbff,
    rimColor: 0x9b82f0,
    scale: 1.04,
  },
  {
    key: 'vega',
    index: '04',
    code: '04 · α LYR',
    coords: 'RA 18h 36m · A0V · 25.04 LY',
    label: 'Vega',
    sub: '织女星',
    step: '04 / 08 · α LYRAE',
    title: 'Vega · 织女星',
    desc: '天琴座最亮的恒星，夏夜北天最醒目的星之一。',
    prev: 'Lyra（天琴座）',
    next: 'Aster（星辰）',
    color: 0xdcf0ff,
    rimColor: 0x7cb8ff,
    scale: 1.34,
  },
  {
    key: 'aster-star',
    index: '05',
    code: '05 · ἀστήρ',
    coords: 'ETYMOLOGY · CELESTIAL BODY',
    label: 'Aster',
    sub: '星辰',
    step: '05 / 08 · GREEK ROOT',
    title: 'Aster · 星辰',
    desc: '回到希腊语词根 ἀστήρ —— 星辰本身，构成了 Lyraster 的后半个名字。',
    prev: 'Vega（织女星）',
    next: 'Aster（紫菀）',
    color: 0xf4f6ff,
    rimColor: 0xaab8ff,
    scale: 1.05,
  },
  {
    key: 'aster-flower',
    index: '06',
    code: '06 · FLORA',
    coords: 'ASTERACEAE · 12-RAY PETALS',
    label: 'Aster',
    sub: '紫菀',
    step: '06 / 08 · BOTANICAL',
    title: 'Aster · 紫菀',
    desc: '因花瓣如星芒放射而得名的植物，也为 Lyraster 定下了标志性的淡紫底色。',
    prev: 'Aster（星辰）',
    next: 'しおん（紫苑）',
    color: 0xebd9ff,
    rimColor: 0xa378f2,
    scale: 1.04,
  },
  {
    key: 'shion-flower',
    index: '07',
    code: '07 · 紫苑',
    coords: 'TWILIGHT SHION · #867BA9',
    label: 'しおん',
    sub: '紫苑',
    step: '07 / 08 · JAPANESE',
    title: 'しおん · 紫苑',
    desc: '紫菀在日语里的和名（しおん），也是一种安静、柔和、带着暮色气息的紫菀色。',
    prev: 'Aster（紫菀）',
    next: 'しおん（詩音）',
    color: 0xe6d4ff,
    rimColor: 0xc28be8,
    scale: 1.02,
  },
  {
    key: 'shion-sound',
    index: '08',
    code: '08 · 詩音',
    coords: 'HOMOPHONE · RESONANT RETURN',
    label: 'しおん',
    sub: '詩音',
    step: '08 / 08 · RETURN',
    title: 'しおん · 詩音',
    desc: '同音转译为「诗与音」，兜过一整个夜空与花期，最终轻轻回到 Lyric。',
    prev: 'しおん（紫苑）',
    next: 'Lyric（抒情诗）',
    color: 0xf8e2ff,
    rimColor: 0xe0a589,
    scale: 1.02,
  },
];

/**
 * Precision anti-aliased graduated astrolabe ring (replaces jagged 1px gl.LINES)
 */
function createAstrolabeRing({ innerR, outerR, colorHex, opacity, majorTicks = 12, minorTicks = 72, tilt = [0, 0, 0] }) {
  const geo = new THREE.RingGeometry(innerR, outerR, 180, 1);
  geo.rotateX(-Math.PI / 2);

  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
      uInner: { value: innerR },
      uOuter: { value: outerR },
      uMajor: { value: majorTicks },
      uMinor: { value: minorTicks },
    },
    vertexShader: `
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uInner;
      uniform float uOuter;
      uniform float uMajor;
      uniform float uMinor;
      varying vec3 vLocalPos;
      varying vec3 vWorldPos;

      void main() {
        float r = length(vLocalPos.xz);
        float rn = clamp((r - uInner) / max(0.0001, uOuter - uInner), 0.0, 1.0);
        float ang = atan(vLocalPos.z, vLocalPos.x); // -PI..PI

        // Crisp anti-aliased inner and outer hairlines
        float outerLine = smoothstep(0.08, 0.0, abs(rn - 0.94));
        float innerLine = smoothstep(0.08, 0.0, abs(rn - 0.06)) * 0.45;

        // Radial degree graduations
        float minorPhase = abs(fract((ang / 6.2831853 + 0.5) * uMinor + 0.5) - 0.5);
        float majorPhase = abs(fract((ang / 6.2831853 + 0.5) * uMajor + 0.5) - 0.5);

        float minorTick = smoothstep(0.055, 0.01, minorPhase) * smoothstep(0.50, 0.58, rn) * smoothstep(0.95, 0.88, rn) * 0.42;
        float majorTick = smoothstep(0.025, 0.005, majorPhase) * smoothstep(0.08, 0.16, rn) * smoothstep(0.95, 0.88, rn) * 0.95;

        float mask = max(max(outerLine, innerLine), max(minorTick, majorTick));
        if (mask < 0.01) discard;

        // Gentle atmospheric depth modulation
        float camDist = length(cameraPosition - vWorldPos);
        float depthFade = smoothstep(26.0, 7.0, camDist);

        gl_FragColor = vec4(uColor * (1.0 + majorTick * 0.45), mask * uOpacity * (0.45 + 0.55 * depthFade));
      }
    `,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.set(tilt[0], tilt[1], tilt[2]);
  return mesh;
}

/**
 * Analytical optical diffraction cross shader (infinitely crisp at any zoom,
 * replaces blurry 256px canvas flare sprites).
 */
function createDiffractionFlare(colorHex, sixPoint = false) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uIntensity: { value: 1.0 },
      uSixPoint: { value: sixPoint ? 1.0 : 0.0 },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        // Screen-aligned billboard preserving mesh scale
        vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
        float sx = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
        float sy = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
        mvCenter.xy += position.xy * vec2(sx, sy);
        gl_Position = projectionMatrix * mvCenter;
      }
    `,
    fragmentShader: `
      uniform vec3 uColor;
      uniform float uIntensity;
      uniform float uSixPoint;
      varying vec2 vUv;

      float spike(vec2 p, float angle, float len, float sharp) {
        float c = cos(angle), s = sin(angle);
        vec2 q = vec2(p.x * c - p.y * s, p.x * s + p.y * c);
        float along = exp(-abs(q.x) * len);
        float across = exp(-abs(q.y) * sharp);
        return along * across;
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float r = length(p);
        if (r > 1.0) discard;

        // Soft optical airy-disc corona
        float corona = exp(-r * 5.2) * 0.62 + exp(-r * 13.0) * 0.78;

        // Crisp 4-point (or 6-point for Vega) telescope spider diffraction needles
        float sp = spike(p, 0.0, 2.35, 72.0) * 0.85
                 + spike(p, 1.5707963, 2.55, 76.0) * 0.78;

        if (uSixPoint > 0.5) {
          sp += spike(p, 0.5235987, 3.1, 84.0) * 0.52
              + spike(p, -0.5235987, 3.1, 84.0) * 0.52;
        } else {
          sp += spike(p, 0.785398, 5.4, 90.0) * 0.20
              + spike(p, -0.785398, 5.4, 90.0) * 0.20;
        }

        float fadeEdge = smoothstep(1.0, 0.65, r);
        float lum = (corona + sp) * fadeEdge * uIntensity;
        vec3 col = mix(uColor, vec3(1.0, 0.99, 1.0), smoothstep(0.45, 1.35, lum));
        gl_FragColor = vec4(col * lum, clamp(lum, 0.0, 1.0));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  return new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
}

/**
 * Custom HDR Stellar Photosphere Shader (opaque so it refracts through the
 * central amethyst crystal, with realistic limb darkening and fine granulation).
 */
function createPhotosphereMaterial(coreHex, rimHex) {
  return new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uCoreColor: { value: new THREE.Color(coreHex) },
      uRimColor: { value: new THREE.Color(rimHex) },
      uBoost: { value: 1.0 },
    },
    vertexShader: `
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = normalize(position);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform vec3 uCoreColor;
      uniform vec3 uRimColor;
      uniform float uBoost;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      varying vec3 vLocalPos;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise3(vec3 x) {
        vec3 i = floor(x);
        vec3 f = fract(x);
        f = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(mix(hash(i + vec3(0,0,0)), hash(i + vec3(1,0,0)), f.x),
              mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
          mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
              mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y),
          f.z
        );
      }

      void main() {
        float ndotv = clamp(dot(normalize(vNormal), normalize(vViewDir)), 0.0, 1.0);
        // Animated fine photosphere convection granulation
        float g1 = noise3(vLocalPos * 7.5 + vec3(uTime * 0.35, -uTime * 0.22, uTime * 0.18));
        float g2 = noise3(vLocalPos * 15.0 - vec3(uTime * 0.45, uTime * 0.3, -uTime * 0.25));
        float gran = 0.86 + (g1 * 0.65 + g2 * 0.35) * 0.28;

        // Astrophysical limb darkening + subtle chromatic corona rim
        float limb = pow(ndotv, 0.62);
        float coronaRim = pow(1.0 - ndotv, 2.8);
        vec3 col = mix(uRimColor * 1.15, uCoreColor * 2.15, limb) * gran;
        col += uRimColor * coronaRim * 0.95;
        gl_FragColor = vec4(col * uBoost, 1.0);
      }
    `,
  });
}

/**
 * Bespoke micro-architectural emblem per etymology node (visible on zoom-in).
 */
function createNodeEmblem(idx, accentHex) {
  const group = new THREE.Group();
  const baseColor = new THREE.Color(accentHex);

  const makeLineMat = (opacity = 0.52, color = baseColor) =>
    new THREE.LineBasicMaterial({
      color,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });

  const updaters = [];
  const accentMaterials = [];

  if (idx === 0) {
    // 01 Lyric: 3 concentric acoustic verse ripples
    for (let r = 0; r < 3; r++) {
      const mat = makeLineMat(0.45 - r * 0.1);
      accentMaterials.push(mat);
      const pts = [];
      for (let i = 0; i <= 72; i++) {
        const a = (i / 72) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a), 0, Math.sin(a)));
      }
      const ring = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
      ring.rotation.set(Math.PI / 2.4, 0, r * 0.2);
      group.add(ring);
      updaters.push((t, active) => {
        const phase = (t * 0.32 + r / 3) % 1;
        const radius = 0.16 + phase * (active ? 0.34 : 0.24);
        ring.scale.setScalar(radius);
        mat.opacity = Math.sin(phase * Math.PI) * (active ? 0.85 : 0.42);
      });
    }
  } else if (idx === 1) {
    // 02 Lyra (Instrument): delicate lyre frame arc + 5 golden plucked strings
    const frameMat = makeLineMat(0.58);
    accentMaterials.push(frameMat);
    const arcPts = [];
    for (let i = 0; i <= 40; i++) {
      const a = -Math.PI * 0.78 + (i / 40) * Math.PI * 1.56;
      arcPts.push(new THREE.Vector3(Math.cos(a) * 0.26, Math.sin(a) * 0.28, 0));
    }
    group.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPts), frameMat));

    const stringMat = makeLineMat(0.48, new THREE.Color(0xffdfa6));
    accentMaterials.push(stringMat);
    for (let s = -2; s <= 2; s++) {
      const x = s * 0.044;
      const halfY = Math.sqrt(Math.max(0.01, 0.24 * 0.24 - x * x));
      const pts = [new THREE.Vector3(x, -halfY, 0), new THREE.Vector3(x, 0, 0), new THREE.Vector3(x, halfY, 0)];
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), stringMat);
      group.add(line);
      updaters.push((t, active) => {
        const posAttr = line.geometry.attributes.position;
        const amp = (active ? 0.018 : 0.008) * Math.sin(t * (5.2 + s * 0.9) + s);
        posAttr.setZ(1, amp);
        posAttr.needsUpdate = true;
      });
    }
    group.rotation.set(0.35, 0.4, 0.18);
  } else if (idx === 2) {
    // 03 Lyra (Constellation): authentic miniature Lyra asterism geometry
    const stars = [
      new THREE.Vector3(0.0, 0.23, 0.02),    // Vega (top)
      new THREE.Vector3(0.11, 0.16, -0.02),  // Epsilon
      new THREE.Vector3(0.03, 0.08, 0.01),   // Zeta
      new THREE.Vector3(-0.08, -0.02, 0.03), // Delta
      new THREE.Vector3(-0.15, -0.17, -0.02),// Gamma (Sulafat)
      new THREE.Vector3(-0.02, -0.22, 0.01), // Beta (Sheliak)
    ];
    const edges = [
      [0, 1], [0, 2], [1, 2], [2, 3], [3, 4], [4, 5], [5, 2],
    ];
    const linePts = [];
    edges.forEach(([a, b]) => linePts.push(stars[a], stars[b]));
    const constMat = makeLineMat(0.62);
    accentMaterials.push(constMat);
    group.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(linePts), constMat));

    const beadGeo = new THREE.SphereGeometry(0.017, 10, 10);
    const beadMat = new THREE.MeshBasicMaterial({ color: 0xe6e0ff });
    stars.forEach((p, si) => {
      const m = new THREE.Mesh(beadGeo, beadMat);
      m.position.copy(p);
      if (si === 0) m.scale.setScalar(1.55);
      group.add(m);
    });
    updaters.push((t) => {
      group.rotation.y = t * 0.25;
      group.rotation.x = Math.sin(t * 0.4) * 0.14;
    });
  } else if (idx === 3) {
    // 04 Vega (Hero primary star): dual orthogonal graduated gimbal rings
    const r1 = createAstrolabeRing({
      innerR: 0.29,
      outerR: 0.36,
      colorHex: 0xaad4ff,
      opacity: 0.72,
      majorTicks: 8,
      minorTicks: 32,
      tilt: [Math.PI / 2.4, 0, 0.18],
    });
    const r2 = createAstrolabeRing({
      innerR: 0.38,
      outerR: 0.43,
      colorHex: 0xffd596,
      opacity: 0.48,
      majorTicks: 4,
      minorTicks: 24,
      tilt: [-Math.PI / 3.1, 0.4, -0.35],
    });
    group.add(r1, r2);
    updaters.push((t, active) => {
      r1.rotation.y = t * (active ? 0.55 : 0.22);
      r2.rotation.y = -t * (active ? 0.42 : 0.18);
      r1.material.uniforms.uOpacity.value = active ? 0.95 : 0.65;
      r2.material.uniforms.uOpacity.value = active ? 0.78 : 0.42;
    });
  } else if (idx === 4) {
    // 05 Aster (Star root): classical 8-pointed compass rose star filigree
    const mat = makeLineMat(0.55);
    accentMaterials.push(mat);
    const pts = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const len = i % 2 === 0 ? 0.34 : 0.22;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12));
      pts.push(new THREE.Vector3(Math.cos(a) * len, 0, Math.sin(a) * len));
    }
    const rays = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(pts), mat);
    const dial = createAstrolabeRing({
      innerR: 0.22,
      outerR: 0.25,
      colorHex: 0xd8e2ff,
      opacity: 0.52,
      majorTicks: 8,
      minorTicks: 16,
    });
    group.add(rays, dial);
    group.rotation.set(Math.PI / 2.5, 0, 0);
    updaters.push((t, active) => {
      rays.rotation.y = t * (active ? 0.45 : 0.16);
      dial.rotation.y = -t * 0.12;
    });
  } else if (idx === 5) {
    // 06 Aster (Botanical flower): 12-petal polar rose mathematical filament
    const matOuter = makeLineMat(0.62);
    const matInner = makeLineMat(0.45, new THREE.Color(0xffd6a5));
    accentMaterials.push(matOuter, matInner);

    const buildPetalLoop = (petals, baseR, amp) => {
      const pts = [];
      const steps = 160;
      for (let i = 0; i <= steps; i++) {
        const a = (i / steps) * Math.PI * 2;
        const r = baseR * (1 + amp * Math.cos(petals * a));
        pts.push(new THREE.Vector3(Math.cos(a) * r, Math.sin(petals * a) * 0.015, Math.sin(a) * r));
      }
      return new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), matOuter);
    };

    const outerBloom = buildPetalLoop(12, 0.27, 0.18);
    const innerBloom = new THREE.Line(
      (() => {
        const pts = [];
        for (let i = 0; i <= 120; i++) {
          const a = (i / 120) * Math.PI * 2;
          const r = 0.17 * (1 + 0.15 * Math.cos(6 * a));
          pts.push(new THREE.Vector3(Math.cos(a) * r, 0, Math.sin(a) * r));
        }
        return new THREE.BufferGeometry().setFromPoints(pts);
      })(),
      matInner
    );
    group.add(outerBloom, innerBloom);
    group.rotation.set(Math.PI / 2.6, 0, 0.2);
    updaters.push((t, active) => {
      outerBloom.rotation.y = t * (active ? 0.35 : 0.14);
      innerBloom.rotation.y = -t * 0.22;
    });
  } else if (idx === 6) {
    // 07 しおん (Shion dusk): tilted miniature twilight dust ring
    const COUNT = 160;
    const pos = new Float32Array(COUNT * 3);
    const col = new Float32Array(COUNT * 3);
    const c1 = new THREE.Color(0xd2baff);
    const c2 = new THREE.Color(0xffcb94);
    for (let i = 0; i < COUNT; i++) {
      const a = (i / COUNT) * Math.PI * 2 + Math.random() * 0.1;
      const r = 0.20 + Math.random() * 0.14;
      pos[i * 3] = Math.cos(a) * r;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 0.025;
      pos[i * 3 + 2] = Math.sin(a) * r;
      const c = i % 4 === 0 ? c2 : c1;
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const dustMat = new THREE.PointsMaterial({
      size: 0.022,
      vertexColors: true,
      transparent: true,
      opacity: 0.78,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const dustRing = new THREE.Points(geo, dustMat);
    const hairline = createAstrolabeRing({
      innerR: 0.26,
      outerR: 0.28,
      colorHex: 0xd0b3ff,
      opacity: 0.42,
      majorTicks: 6,
      minorTicks: 24,
    });
    group.add(dustRing, hairline);
    group.rotation.set(0.42, 0, -0.35);
    updaters.push((t, active) => {
      dustRing.rotation.y = t * (active ? 0.5 : 0.2);
      hairline.rotation.y = -t * 0.12;
    });
  } else if (idx === 7) {
    // 08 しおん (詩音): 3D standing harmonic sound-wave ring closing back to Lyric
    const mat = makeLineMat(0.62);
    accentMaterials.push(mat);
    const SEGS = 120;
    const pts = [];
    for (let i = 0; i <= SEGS; i++) {
      const a = (i / SEGS) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * 0.27, 0, Math.sin(a) * 0.27));
    }
    const waveLine = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), mat);
    group.add(waveLine);
    group.rotation.set(Math.PI / 2.7, 0, -0.2);
    updaters.push((t, active) => {
      const attr = waveLine.geometry.attributes.position;
      const amp = active ? 0.052 : 0.032;
      for (let i = 0; i <= SEGS; i++) {
        const a = (i / SEGS) * Math.PI * 2;
        attr.setY(i, Math.sin(a * 5.0 - t * 3.4) * amp);
      }
      attr.needsUpdate = true;
    });
  }

  return { group, updaters, accentMaterials };
}

export function initOrbit3D({ container, labelsLayer, drawerEl = null, localizedSteps = null, onSelect, onOverview, onHoverChange }) {
  if (!container) return null;

  let activeLocalizedSteps = localizedSteps;
  const getStepData = (idx) => {
    const base = ORBIT_STEPS[idx];
    const over = activeLocalizedSteps && activeLocalizedSteps[idx];
    return over ? { ...base, ...over } : base;
  };

  const isMobile = window.innerWidth < 768;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
  } catch {
    return null;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(container.clientWidth, Math.max(1, container.clientHeight));
  // Post-processing pipeline owns tone mapping & sRGB encoding in HDR composite pass
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  container.appendChild(renderer.domElement);

  const post = createPostPipeline(
    renderer,
    container.clientWidth,
    Math.max(1, container.clientHeight),
    isMobile
  );

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(
    40,
    container.clientWidth / Math.max(1, container.clientHeight),
    0.1,
    180
  );

  // =========================================================================
  // 1. PRE-BAKED DEEP-SPACE NEBULA DOME
  // =========================================================================
  const skyRT = bakeNebulaSkyTexture(renderer);
  const skyDome = new THREE.Mesh(
    new THREE.SphereGeometry(96, 36, 24),
    new THREE.MeshBasicMaterial({
      map: skyRT.texture,
      side: THREE.BackSide,
      depthWrite: false,
    })
  );
  scene.add(skyDome);

  // =========================================================================
  // 2. PLANCK-PALETTE DEEP STARFIELD (4,200 stars on full-bleed desktop, bright ones trigger HDR bloom)
  // =========================================================================
  const STAR_COUNT = isMobile ? 1800 : 4200;
  const starPositions = new Float32Array(STAR_COUNT * 3);
  const starColors = new Float32Array(STAR_COUNT * 3);
  const starSizes = new Float32Array(STAR_COUNT);
  const starPhases = new Float32Array(STAR_COUNT);

  const starPalette = [
    new THREE.Color(0xeef6ff), // O/B blue-white
    new THREE.Color(0xffffff), // A0V Vega pure white
    new THREE.Color(0xdccaff), // Shion tint
    new THREE.Color(0xa6c8ff), // Sapphire
    new THREE.Color(0xffe0b8), // K-type warm amber
  ];

  for (let i = 0; i < STAR_COUNT; i++) {
    const isBand = i < STAR_COUNT * 0.58;
    const r = 20 + Math.random() * 64;
    const theta = Math.random() * Math.PI * 2;
    const u = isBand ? (Math.random() - 0.5) * 0.36 : Math.random() * 2 - 1;
    const phi = Math.acos(Math.max(-1, Math.min(1, u)));

    starPositions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    starPositions[i * 3 + 1] = r * Math.cos(phi);
    starPositions[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

    const c = starPalette[i % starPalette.length];
    const power = Math.pow(Math.random(), 4.2);
    // Only top ~4% magnitude stars exceed HDR 1.0 to bloom gently
    const hdrIntensity = 0.26 + Math.random() * 0.38 + power * 1.45;
    starColors[i * 3] = c.r * hdrIntensity;
    starColors[i * 3 + 1] = c.g * hdrIntensity;
    starColors[i * 3 + 2] = c.b * hdrIntensity;

    starSizes[i] = (isBand ? 0.85 : 1.0) + power * 4.4;
    starPhases[i] = Math.random() * Math.PI * 2;
  }

  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  starGeo.setAttribute('aSize', new THREE.BufferAttribute(starSizes, 1));
  starGeo.setAttribute('aPhase', new THREE.BufferAttribute(starPhases, 1));

  const sharedUniforms = {
    uTime: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, 2) },
  };

  const starField = new THREE.Points(
    starGeo,
    new THREE.ShaderMaterial({
      uniforms: sharedUniforms,
      vertexShader: `
        attribute float aSize;
        attribute float aPhase;
        varying vec3 vColor;
        varying float vTwinkle;
        uniform float uTime;
        uniform float uPixelRatio;
        void main() {
          vColor = color;
          vTwinkle = 0.68 + 0.32 * sin(uTime * (1.1 + mod(aPhase, 2.0)) + aPhase * 6.0);
          vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
          gl_PointSize = aSize * uPixelRatio * (18.0 / max(1.0, -mvPosition.z));
          gl_Position = projectionMatrix * mvPosition;
        }
      `,
      fragmentShader: `
        varying vec3 vColor;
        varying float vTwinkle;
        void main() {
          vec2 uv = gl_PointCoord - vec2(0.5);
          float d = length(uv);
          if (d > 0.5) discard;
          float core = exp(-d * 11.5);
          float halo = exp(-d * 4.6) * 0.28;
          gl_FragColor = vec4(vColor * (core + halo) * vTwinkle, 1.0);
        }
      `,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexColors: true,
    })
  );
  starField.rotation.set(0.32, 0, -0.22);
  scene.add(starField);

  // =========================================================================
  // 3. TILTED 3D CELESTIAL OBSERVATORY SYSTEM
  // =========================================================================
  const systemGroup = new THREE.Group();
  systemGroup.rotation.set(0.24, 0, -0.14);
  scene.add(systemGroup);

  // 3A. Airy Centerpiece: Minimal Luminous Diamond Core (◆) + 3 Armillary Rings + Lyric Resonance Ripples
  const centerGroup = new THREE.Group();
  systemGroup.add(centerGroup);

  // Subtle elongated 3D diamond core echoing the ◆ inside the new Open A1 Lyraster mark
  const diamondGeo = new THREE.OctahedronGeometry(0.21, 0);
  diamondGeo.scale(0.84, 1.26, 0.84);
  const diamondMat = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uResonance: { value: 0 },
      uAccent: { value: new THREE.Color(0xdccaff) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uResonance;
      uniform vec3 uAccent;
      varying vec3 vWorldPos;
      varying vec3 vLocalPos;
      void main() {
        vec3 N = normalize(cross(dFdx(vWorldPos), dFdy(vWorldPos)));
        vec3 V = normalize(cameraPosition - vWorldPos);
        float ndotv = clamp(abs(dot(N, V)), 0.0, 1.0);
        float fresnel = pow(1.0 - ndotv, 2.0);
        float facetSheen = pow(max(0.0, dot(N, normalize(vec3(0.4, 0.85, 0.5)))), 3.0) * 0.28;
        float breath = 0.90 + 0.10 * sin(uTime * 1.6);

        // Translucent violet-glass heart with luminous Fresnel rim (never clips to flat white)
        vec3 body = mix(vec3(0.36, 0.28, 0.68), vec3(0.66, 0.60, 0.94), ndotv * 0.6 + facetSheen);
        vec3 rim = mix(vec3(0.92, 0.78, 0.58), uAccent, 0.6);
        vec3 col = (body * 0.55 + rim * (fresnel * 1.15 + facetSheen)) * breath * (1.0 + uResonance * 0.45);
        float alpha = clamp(0.18 + fresnel * 0.56 + facetSheen * 0.35 + uResonance * 0.16, 0.0, 0.84);
        gl_FragColor = vec4(col, alpha);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const diamondCore = new THREE.Mesh(diamondGeo, diamondMat);
  centerGroup.add(diamondCore);

  // Jewelry-fine faceted wireframe edges so the suspended ◆ reads with crisp 3D depth
  const diamondEdges = new THREE.LineSegments(
    new THREE.EdgesGeometry(diamondGeo),
    new THREE.LineBasicMaterial({
      color: 0xe6dbff,
      transparent: true,
      opacity: 0.64,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  centerGroup.add(diamondEdges);

  // Delicate razor-fine optical diffraction glint around the diamond heart
  const centerFlare = createDiffractionFlare(0xdfd2ff, false);
  centerFlare.scale.set(0.62, 0.62, 1);
  centerFlare.material.uniforms.uIntensity.value = 0.50;
  centerGroup.add(centerFlare);

  // 3 airy, counter-precessing graduated armillary rings (90% open negative space)
  const armillaryInner = createAstrolabeRing({
    innerR: 0.72,
    outerR: 0.78,
    colorHex: 0xdfb882,
    opacity: 0.42,
    majorTicks: 8,
    minorTicks: 32,
    tilt: [0.38, 0.14, -0.22],
  });
  const armillaryMid = createAstrolabeRing({
    innerR: 1.12,
    outerR: 1.18,
    colorHex: 0xc2b0f6,
    opacity: 0.30,
    majorTicks: 12,
    minorTicks: 48,
    tilt: [-0.56, 0.24, 0.32],
  });
  const armillaryOuter = createAstrolabeRing({
    innerR: 1.54,
    outerR: 1.59,
    colorHex: 0x98c2ff,
    opacity: 0.22,
    majorTicks: 8,
    minorTicks: 48,
    tilt: [0.20, -0.18, -0.44],
  });
  systemGroup.add(armillaryInner, armillaryMid, armillaryOuter);

  // Ambient 3D lyric standing-wave rings gently breathing in the center
  const WAVE_SEGS = 128;
  const makeStandingWaveRing = (radius, harmonics, amp, colorHex, opacity, tilt) => {
    const pts = [];
    for (let i = 0; i <= WAVE_SEGS; i++) {
      const a = (i / WAVE_SEGS) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: colorHex,
      transparent: true,
      opacity,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const line = new THREE.Line(geo, mat);
    line.rotation.set(tilt[0], tilt[1], tilt[2]);
    systemGroup.add(line);
    return { line, geo, mat, radius, harmonics, amp, baseOpacity: opacity };
  };

  const lyricWaves = [
    makeStandingWaveRing(0.46, 3, 0.022, 0xe8dcff, 0.32, [0.16, 0, -0.10]),
    makeStandingWaveRing(0.94, 5, 0.032, 0xc9b4ff, 0.22, [-0.14, 0.3, 0.12]),
  ];

  // Interactive selection acoustic resonance ripples (gossamer double-overtone hairline wave on node focus)
  const RIPPLE_POOL = 3;
  const ripplePool = [];
  for (let i = 0; i < RIPPLE_POOL; i++) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uColor: { value: new THREE.Color(0xffd496) },
        uOpacity: { value: 0.0 },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform float uOpacity;
        varying vec2 vUv;
        void main() {
          // Razor-fine primary harmonic ring + subtle trailing overtone echo
          float r = length(vUv - 0.5) * 2.0;
          float band1 = smoothstep(0.962, 0.984, r) * smoothstep(1.0, 0.989, r);
          float wake1 = smoothstep(0.86, 0.984, r) * smoothstep(0.994, 0.978, r) * 0.13;
          float band2 = smoothstep(0.872, 0.892, r) * smoothstep(0.908, 0.896, r) * 0.38;
          float a = (band1 + wake1 + band2) * uOpacity;
          if (a < 0.004) discard;
          gl_FragColor = vec4(uColor * (0.78 + band1 * 0.28), a);
        }
      `,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
    mesh.rotation.x = -Math.PI / 2;
    mesh.visible = false;
    systemGroup.add(mesh);
    ripplePool.push({ mesh, mat, active: false, progress: 0 });
  }

  let resonanceEnergy = 0;
  let rippleCursor = 0;
  function triggerResonance(hexColor) {
    resonanceEnergy = 1.0;
    diamondMat.uniforms.uAccent.value.setHex(hexColor);
    const slot = ripplePool[rippleCursor % RIPPLE_POOL];
    rippleCursor++;
    slot.active = true;
    slot.progress = 0;
    slot.mat.uniforms.uColor.value.setHex(hexColor);
    slot.mat.uniforms.uOpacity.value = 0.52;
    slot.mesh.scale.setScalar(0.24);
    slot.mesh.visible = true;
  }

  // 3B. Main Closed Etymology Orbit & Continuous GPU Light-Flow Ribbon
  const RX = 4.15;
  const RZ = 3.36;
  const WAVE_Y = 0.28;
  const curvePts = [];
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    curvePts.push(new THREE.Vector3(Math.cos(a) * RX, Math.sin(a * 2) * WAVE_Y, Math.sin(a) * RZ));
  }
  const orbitCurve = new THREE.CatmullRomCurve3(curvePts, true);

  // Opaque HDR inner filament with 3 seamless flowing comet-light pulses (refracts through crystal!)
  const orbitPulseUniforms = {
    uTime: { value: 0 },
    uActiveU: { value: -1.0 },
    uHoverU: { value: -1.0 },
  };

  const innerTubeGeo = new THREE.TubeGeometry(orbitCurve, 280, 0.011, 8, true);
  const innerTubeMat = new THREE.ShaderMaterial({
    uniforms: orbitPulseUniforms,
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uTime;
      uniform float uActiveU;
      uniform float uHoverU;
      varying vec2 vUv;

      float pulseWave(float u, float head) {
        // Distance behind the moving pulse head along closed [0, 1) loop
        float d = fract(head - u);
        float headSharp = exp(-d * 42.0) * 1.65;
        float tail = exp(-d * 10.5) * 0.72;
        return (headSharp + tail) * smoothstep(0.0, 0.008, d);
      }

      void main() {
        float u = vUv.x;
        float p1 = pulseWave(u, fract(uTime * 0.055));
        float p2 = pulseWave(u, fract(uTime * 0.055 + 0.3333));
        float p3 = pulseWave(u, fract(uTime * 0.055 + 0.6666));

        // Base delicate silver-lilac luminous wire
        vec3 col = vec3(0.42, 0.34, 0.72) * 0.85;
        col += vec3(1.45, 1.02, 0.62) * p1; // Warm dusk gold flow
        col += vec3(0.75, 1.05, 1.55) * p2; // Vega sapphire flow
        col += vec3(1.12, 0.82, 1.50) * p3; // Shion lilac flow

        // Subtle highlight arc around currently focused node
        if (uActiveU >= 0.0) {
          float dNode = min(abs(u - uActiveU), 1.0 - abs(u - uActiveU));
          col += vec3(1.1, 0.78, 0.42) * exp(-dNode * 22.0) * 0.9;
        }

        // Tactile micro-highlight arc around hovered star node
        if (uHoverU >= 0.0) {
          float dHover = min(abs(u - uHoverU), 1.0 - abs(u - uHoverU));
          col += vec3(0.95, 0.84, 1.35) * exp(-dHover * 26.0) * 0.78;
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  systemGroup.add(new THREE.Mesh(innerTubeGeo, innerTubeMat));

  // Soft volumetric starlight veil hugging the main filament
  const veilTubeGeo = new THREE.TubeGeometry(orbitCurve, 240, 0.036, 8, true);
  const veilTubeMat = new THREE.ShaderMaterial({
    uniforms: orbitPulseUniforms,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;
      void main() {
        vUv = uv;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vNormal = normalize(mat3(modelMatrix) * normal);
        vViewDir = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform float uTime;
      varying vec2 vUv;
      varying vec3 vNormal;
      varying vec3 vViewDir;

      float pulseWave(float u, float head) {
        float d = fract(head - u);
        return exp(-d * 11.0) * smoothstep(0.0, 0.012, d);
      }

      void main() {
        float edge = pow(abs(dot(normalize(vNormal), normalize(vViewDir))), 1.6);
        float p1 = pulseWave(vUv.x, fract(uTime * 0.055));
        float p2 = pulseWave(vUv.x, fract(uTime * 0.055 + 0.3333));
        float p3 = pulseWave(vUv.x, fract(uTime * 0.055 + 0.6666));
        float energy = 0.16 + (p1 + p2 + p3) * 0.85;
        vec3 col = mix(vec3(0.58, 0.46, 0.96), vec3(1.0, 0.82, 0.62), clamp(p1, 0.0, 1.0));
        col = mix(col, vec3(0.68, 0.88, 1.0), clamp(p2, 0.0, 1.0));
        gl_FragColor = vec4(col * energy, edge * energy * 0.38);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  systemGroup.add(new THREE.Mesh(veilTubeGeo, veilTubeMat));

  // Fine star-dust stream whispering along the orbit
  const RIBBON_COUNT = isMobile ? 750 : 1350;
  const ribPos = new Float32Array(RIBBON_COUNT * 3);
  const ribCol = new Float32Array(RIBBON_COUNT * 3);
  const ribSize = new Float32Array(RIBBON_COUNT);
  const ribPhase = new Float32Array(RIBBON_COUNT);
  const cLilac = new THREE.Color(0xcab7ff);
  const cBlue = new THREE.Color(0xa6ccff);
  const cGold = new THREE.Color(0xffcf8e);

  for (let i = 0; i < RIBBON_COUNT; i++) {
    const u = Math.random();
    const base = orbitCurve.getPointAt(u);
    const spread = Math.pow(Math.random(), 2.4) * 0.46;
    const ang = Math.random() * Math.PI * 2;
    ribPos[i * 3] = base.x + Math.cos(ang) * spread;
    ribPos[i * 3 + 1] = base.y + (Math.random() - 0.5) * spread * 0.55;
    ribPos[i * 3 + 2] = base.z + Math.sin(ang) * spread;

    const c = i % 8 === 0 ? cGold : i % 3 === 0 ? cBlue : cLilac;
    const dim = 0.28 + Math.random() * 0.48;
    ribCol[i * 3] = c.r * dim;
    ribCol[i * 3 + 1] = c.g * dim;
    ribCol[i * 3 + 2] = c.b * dim;
    ribSize[i] = 0.85 + Math.pow(Math.random(), 2.8) * 2.8;
    ribPhase[i] = u * Math.PI * 2;
  }

  const ribGeo = new THREE.BufferGeometry();
  ribGeo.setAttribute('position', new THREE.BufferAttribute(ribPos, 3));
  ribGeo.setAttribute('color', new THREE.BufferAttribute(ribCol, 3));
  ribGeo.setAttribute('aSize', new THREE.BufferAttribute(ribSize, 1));
  ribGeo.setAttribute('aPhase', new THREE.BufferAttribute(ribPhase, 1));

  systemGroup.add(
    new THREE.Points(
      ribGeo,
      new THREE.ShaderMaterial({
        uniforms: sharedUniforms,
        vertexShader: `
          attribute float aSize;
          attribute float aPhase;
          varying vec3 vColor;
          varying float vGlow;
          uniform float uTime;
          uniform float uPixelRatio;
          void main() {
            vColor = color;
            vGlow = 0.52 + 0.48 * sin(uTime * 1.5 - aPhase * 3.0);
            vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
            gl_PointSize = aSize * uPixelRatio * (14.0 / max(1.0, -mvPosition.z));
            gl_Position = projectionMatrix * mvPosition;
          }
        `,
        fragmentShader: `
          varying vec3 vColor;
          varying float vGlow;
          void main() {
            vec2 uv = gl_PointCoord - vec2(0.5);
            float d = length(uv);
            if (d > 0.5) discard;
            float a = exp(-d * 7.6) * vGlow * 0.82;
            gl_FragColor = vec4(vColor * a, a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexColors: true,
      })
    )
  );

  // Precision graduated outer & inclined astrolabe meridian dials (whisper-fine)
  const dialOuter = createAstrolabeRing({
    innerR: 4.66,
    outerR: 4.78,
    colorHex: 0x9e8ce0,
    opacity: 0.21,
    majorTicks: 12,
    minorTicks: 72,
    tilt: [0.46, 0.22, 0.14],
  });
  const dialMeridian = createAstrolabeRing({
    innerR: 3.76,
    outerR: 3.85,
    colorHex: 0x8aaae8,
    opacity: 0.15,
    majorTicks: 8,
    minorTicks: 48,
    tilt: [-0.62, -0.30, 0.22],
  });
  systemGroup.add(dialOuter, dialMeridian);

  // =========================================================================
  // 4. 8 DIFFERENTIATED STELLAR NODES + BESPOKE ETYMOLOGY EMBLEMS
  // =========================================================================
  const nodeObjects = [];
  const pickTargets = [];
  let vegaBeaconMat = null;
  let vegaBeaconMesh = null;

  ORBIT_STEPS.forEach((step, idx) => {
    const u = idx / ORBIT_STEPS.length;
    const pos = orbitCurve.getPointAt(u);

    const group = new THREE.Group();
    group.position.copy(pos);
    systemGroup.add(group);

    // Opaque HDR photosphere core
    const coreMat = createPhotosphereMaterial(step.color, step.rimColor);
    const baseRadius = 0.088 * step.scale;
    const coreMesh = new THREE.Mesh(new THREE.SphereGeometry(baseRadius, 28, 28), coreMat);
    group.add(coreMesh);

    // Analytical optical diffraction flare (6-point for Vega, 4-point for others)
    const flareMesh = createDiffractionFlare(step.color, idx === 3);
    const baseFlareScale = 0.86 * step.scale;
    flareMesh.scale.set(baseFlareScale, baseFlareScale, 1);
    group.add(flareMesh);

    // Bespoke etymology micro-architecture
    const emblem = createNodeEmblem(idx, step.rimColor);
    group.add(emblem.group);

    // Wordless overview-only low-frequency optical beacon pulse around focal star Vega (04)
    if (idx === 3) {
      vegaBeaconMat = new THREE.ShaderMaterial({
        uniforms: {
          uPhase: { value: 0.0 },
          uAlpha: { value: 1.0 },
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            vec4 mvCenter = modelViewMatrix * vec4(0.0, 0.0, 0.0, 1.0);
            float sx = length(vec3(modelMatrix[0][0], modelMatrix[0][1], modelMatrix[0][2]));
            float sy = length(vec3(modelMatrix[1][0], modelMatrix[1][1], modelMatrix[1][2]));
            mvCenter.xy += position.xy * vec2(sx, sy);
            gl_Position = projectionMatrix * mvCenter;
          }
        `,
        fragmentShader: `
          uniform float uPhase;
          uniform float uAlpha;
          varying vec2 vUv;
          void main() {
            float r = length((vUv - 0.5) * 2.0);
            if (r > 1.0) discard;
            float ringR = mix(0.28, 0.96, uPhase);
            float ring = smoothstep(0.045, 0.0, abs(r - ringR));
            float env = sin(uPhase * 3.14159265) * (1.0 - uPhase * 0.45);
            float a = ring * env * 0.42 * uAlpha;
            if (a < 0.005) discard;
            gl_FragColor = vec4(vec3(0.76, 0.89, 1.0), a);
          }
        `,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      });
      vegaBeaconMesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), vegaBeaconMat);
      vegaBeaconMesh.scale.set(1.38, 1.38, 1);
      group.add(vegaBeaconMesh);
    }

    // Generous invisible hit sphere for effortless pointer picking
    const hitMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 12, 12),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hitMesh.userData.nodeIndex = idx;
    group.add(hitMesh);
    pickTargets.push(hitMesh);

    // Star-Atlas Leader-Line HUD Label (No pill borders)
    let labelEl = null;
    if (labelsLayer) {
      const locStep = getStepData(idx);
      labelEl = document.createElement('button');
      labelEl.type = 'button';
      labelEl.className = idx === 3 ? 'orbit-3d-label is-vega' : 'orbit-3d-label';
      labelEl.innerHTML =
        `<span class="l-stem" aria-hidden="true"></span>` +
        `<span class="l-text">` +
          `<span class="l-code">${step.code}</span>` +
          `<span class="l-row"><span class="l-main">${step.label}</span><span class="l-sub">${locStep.sub}</span></span>` +
        `</span>`;
      labelEl.addEventListener('click', (e) => {
        e.stopPropagation();
        focusNode(idx);
      });
      labelsLayer.appendChild(labelEl);
    }

    nodeObjects.push({
      idx,
      u,
      step,
      group,
      coreMesh,
      coreMat,
      flareMesh,
      baseFlareScale,
      emblem,
      labelEl,
      baseColor: new THREE.Color(step.color),
      baseRim: new THREE.Color(step.rimColor),
    });
  });

  // =========================================================================
  // 5. CAMERA ORBIT CONTROLLER + NON-OCCLUDING VIEW OFFSET
  // =========================================================================
  const getOverviewRadius = () => {
    const w = container.clientWidth || 1000;
    const h = Math.max(1, container.clientHeight || 640);
    const aspect = w / h;
    if (w < 520) return Math.max(13.2, Math.min(15.2, 11.8 / Math.max(0.75, aspect)));
    if (w < 880) return 11.8;
    if (w >= 1360 && aspect >= 1.75) return 10.4;
    if (aspect < 1.55) return 11.0;
    return 10.6;
  };
  const getOverviewLookAtY = () => ((container.clientWidth || 1000) > 880 ? -0.34 : 0);
  const getFocusRadius = () => {
    const w = container.clientWidth || 1000;
    return w < 640 ? 4.3 : 3.45;
  };
  const MIN_RADIUS = 2.5;
  const getMaxRadius = () => Math.max(16.5, getOverviewRadius() + 4.5);

  const INIT_THETA = 0.56;
  const INIT_PHI = 1.12;
  let curTheta = INIT_THETA;
  let tgtTheta = INIT_THETA;
  let curPhi = INIT_PHI;
  let tgtPhi = INIT_PHI;
  let curRadius = getOverviewRadius();
  let tgtRadius = curRadius;
  const curLookAt = new THREE.Vector3(0, getOverviewLookAtY(), 0);
  const tgtLookAt = new THREE.Vector3(0, getOverviewLookAtY(), 0);

  // Horizontal camera view-offset (shifts optical center left when right dossier opens)
  let curOffsetX = 0;
  let tgtOffsetX = 0;
  let cachedDrawerLeft = 0;
  let cachedDrawerWidth = 356;

  let selectedIndex = -1;
  let hoveredIndex = -1;

  const syncDrawerMetrics = () => {
    const w = container.clientWidth || 1000;
    if (w > 880 && drawerEl && drawerEl.offsetWidth > 0) {
      cachedDrawerWidth = drawerEl.offsetWidth;
      cachedDrawerLeft = drawerEl.offsetLeft;
    } else {
      cachedDrawerWidth = 356;
      const pad = Math.min(56, Math.max(20, w * 0.042));
      const railInset = Math.max(pad, (w - 1380) / 2 + pad);
      cachedDrawerLeft = w - railInset - cachedDrawerWidth;
    }
  };

  const updateViewOffsetTarget = () => {
    const w = container.clientWidth || 1000;
    syncDrawerMetrics();
    if (selectedIndex >= 0 && w > 880) {
      // Shift optical center left by half the rail-aligned dossier width so focus stays centered in open rail sky
      tgtOffsetX = Math.min(200, Math.round(cachedDrawerWidth * 0.5));
    } else {
      tgtOffsetX = 0;
    }
  };
  syncDrawerMetrics();

  function focusNode(index) {
    const safeIdx = ((index % ORBIT_STEPS.length) + ORBIT_STEPS.length) % ORBIT_STEPS.length;
    selectedIndex = safeIdx;
    const node = nodeObjects[safeIdx];
    orbitPulseUniforms.uActiveU.value = node.u;

    const worldPos = new THREE.Vector3();
    node.group.getWorldPosition(worldPos);
    // Frame slightly toward center so both the node's bespoke emblem & refracting amethyst remain in shot
    tgtLookAt.copy(worldPos).multiplyScalar(0.86);

    const desiredTheta = Math.atan2(worldPos.x, worldPos.z) + 0.30;
    let dTheta = (desiredTheta - tgtTheta) % (Math.PI * 2);
    if (dTheta > Math.PI) dTheta -= Math.PI * 2;
    if (dTheta < -Math.PI) dTheta += Math.PI * 2;
    tgtTheta += dTheta;
    tgtPhi = 1.18;
    tgtRadius = getFocusRadius();
    updateViewOffsetTarget();
    triggerResonance(ORBIT_STEPS[safeIdx].color);

    if (onSelect) onSelect(safeIdx, getStepData(safeIdx));
  }

  function setLocalizedSteps(nextSteps) {
    activeLocalizedSteps = nextSteps;
    nodeObjects.forEach((n) => {
      if (!n.labelEl) return;
      const subEl = n.labelEl.querySelector('.l-sub');
      if (subEl) subEl.textContent = getStepData(n.idx).sub;
    });
    if (selectedIndex >= 0 && onSelect) {
      onSelect(selectedIndex, getStepData(selectedIndex));
    }
  }

  function resetOverview() {
    selectedIndex = -1;
    orbitPulseUniforms.uActiveU.value = -1.0;
    tgtLookAt.set(0, getOverviewLookAtY(), 0);
    tgtPhi = INIT_PHI;
    tgtRadius = getOverviewRadius();
    updateViewOffsetTarget();
    if (onOverview) onOverview();
  }

  function zoomBy(delta) {
    tgtRadius = Math.max(MIN_RADIUS, Math.min(getMaxRadius(), tgtRadius + delta));
  }

  // =========================================================================
  // 6. POINTER DRAG, RAYCASTING & PINCH ZOOM
  // =========================================================================
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2();
  const dom = renderer.domElement;

  let isDragging = false;
  let dragMoved = false;
  let downX = 0;
  let downY = 0;
  let lastX = 0;
  let lastY = 0;
  let pinchStartDist = 0;
  let pinchStartRadius = tgtRadius;

  const pickAtClient = (clientX, clientY) => {
    const rect = dom.getBoundingClientRect();
    pointerNDC.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointerNDC.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointerNDC, camera);
    const hits = raycaster.intersectObjects(pickTargets, false);
    return hits.length > 0 ? hits[0].object.userData.nodeIndex : -1;
  };

  dom.style.cursor = 'grab';

  dom.addEventListener('pointerdown', (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    isDragging = true;
    dragMoved = false;
    downX = lastX = e.clientX;
    downY = lastY = e.clientY;
    dom.style.cursor = 'grabbing';
    dom.setPointerCapture?.(e.pointerId);
  });

  dom.addEventListener('pointermove', (e) => {
    if (isDragging) {
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) > 5) {
        dragMoved = true;
      }
      tgtTheta -= dx * 0.0068;
      tgtPhi = Math.max(0.32, Math.min(Math.PI - 0.34, tgtPhi - dy * 0.0056));
      return;
    }
    if (e.pointerType === 'mouse') {
      const hit = pickAtClient(e.clientX, e.clientY);
      if (hit !== hoveredIndex) {
        hoveredIndex = hit;
        orbitPulseUniforms.uHoverU.value = hit >= 0 ? nodeObjects[hit].u : -1.0;
        if (onHoverChange) onHoverChange(hit);
      }
      dom.style.cursor = hit >= 0 ? 'pointer' : 'grab';
    }
  });

  dom.addEventListener('pointerleave', () => {
    if (hoveredIndex !== -1) {
      hoveredIndex = -1;
      orbitPulseUniforms.uHoverU.value = -1.0;
      if (onHoverChange) onHoverChange(-1);
    }
  });

  const endDrag = (e) => {
    if (!isDragging) return;
    isDragging = false;
    dom.style.cursor = 'grab';
    if (!dragMoved) {
      const hit = pickAtClient(e.clientX, e.clientY);
      if (hit >= 0) {
        focusNode(hit);
      } else if (selectedIndex >= 0) {
        resetOverview();
      }
    }
  };
  dom.addEventListener('pointerup', endDrag);
  dom.addEventListener('pointercancel', () => {
    isDragging = false;
    dom.style.cursor = 'grab';
  });

  dom.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        zoomBy(e.deltaY * 0.012);
      }
    },
    { passive: false }
  );

  dom.addEventListener(
    'touchstart',
    (e) => {
      if (e.touches.length === 2) {
        isDragging = false;
        pinchStartDist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        pinchStartRadius = tgtRadius;
      }
    },
    { passive: true }
  );
  dom.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches.length === 2 && pinchStartDist > 0) {
        e.preventDefault();
        const dist = Math.hypot(
          e.touches[0].clientX - e.touches[1].clientX,
          e.touches[0].clientY - e.touches[1].clientY
        );
        const ratio = pinchStartDist / Math.max(20, dist);
        tgtRadius = Math.max(MIN_RADIUS, Math.min(getMaxRadius(), pinchStartRadius * ratio));
      }
    },
    { passive: false }
  );

  // Resize & Off-screen pause
  const onResize = () => {
    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    post.resize(w, h);
    if (selectedIndex === -1) {
      tgtRadius = getOverviewRadius();
      tgtLookAt.set(0, getOverviewLookAtY(), 0);
    }
    updateViewOffsetTarget();
  };
  new ResizeObserver(onResize).observe(container);

  let isVisible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(
      (entries) => { isVisible = entries[0].isIntersecting; },
      { threshold: 0.02 }
    ).observe(container);
  }

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clock = new THREE.Clock();
  const projVec = new THREE.Vector3();
  const worldVec = new THREE.Vector3();
  const warmAmber = new THREE.Color(0xffd08f);
  const warmWhite = new THREE.Color(0xfff5e4);

  function animate() {
    requestAnimationFrame(animate);
    if (!isVisible) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;
    sharedUniforms.uTime.value = elapsed;
    orbitPulseUniforms.uTime.value = elapsed;
    diamondMat.uniforms.uTime.value = elapsed;

    // Smooth decay of interactive acoustic resonance energy
    resonanceEnergy *= Math.exp(-2.1 * dt);
    diamondMat.uniforms.uResonance.value = resonanceEnergy;

    if (!reducedMotion && !isDragging && selectedIndex === -1) {
      tgtTheta += dt * 0.095;
    }

    const damp = 1 - Math.exp(-5.8 * dt);
    curTheta += (tgtTheta - curTheta) * damp;
    curPhi += (tgtPhi - curPhi) * damp;
    curRadius += (tgtRadius - curRadius) * damp;
    curLookAt.lerp(tgtLookAt, damp);
    curOffsetX += (tgtOffsetX - curOffsetX) * damp;

    const w = container.clientWidth;
    const h = Math.max(1, container.clientHeight);
    if (Math.abs(curOffsetX) > 0.25) {
      camera.setViewOffset(w, h, curOffsetX, 0, w, h);
    } else if (camera.view && camera.view.enabled) {
      camera.clearViewOffset();
    }

    camera.position.set(
      curLookAt.x + curRadius * Math.sin(curPhi) * Math.sin(curTheta),
      curLookAt.y + curRadius * Math.cos(curPhi),
      curLookAt.z + curRadius * Math.sin(curPhi) * Math.cos(curTheta)
    );
    camera.lookAt(curLookAt);

    // Subtle organic motion for star dome, airy diamond core, armillary dials & lyric waves
    if (!reducedMotion) {
      starField.rotation.y = elapsed * 0.008;
      centerGroup.rotation.y = elapsed * 0.34;
      centerGroup.position.y = Math.sin(elapsed * 1.1) * 0.045;
      const flareScale = 0.62 + Math.sin(elapsed * 2.0) * 0.05 + resonanceEnergy * 0.28;
      centerFlare.scale.set(flareScale, flareScale, 1);
      centerFlare.material.uniforms.uIntensity.value = 0.48 + resonanceEnergy * 0.34;

      armillaryInner.rotation.y = 0.14 - elapsed * 0.14;
      armillaryMid.rotation.y = 0.24 + elapsed * 0.09;
      armillaryOuter.rotation.y = -0.18 - elapsed * 0.055;
      dialOuter.rotation.y = 0.22 + elapsed * 0.025;
      dialMeridian.rotation.y = -0.30 - elapsed * 0.02;

      // Living acoustic standing waves breathing subtly in the center
      for (let wi = 0; wi < lyricWaves.length; wi++) {
        const lw = lyricWaves[wi];
        const attr = lw.geo.attributes.position;
        const amp = lw.amp * (1.0 + resonanceEnergy * 1.35);
        const speed = wi === 0 ? 2.4 : -1.8;
        for (let i = 0; i <= WAVE_SEGS; i++) {
          const a = (i / WAVE_SEGS) * Math.PI * 2;
          attr.setY(i, Math.sin(a * lw.harmonics + elapsed * speed) * amp);
        }
        attr.needsUpdate = true;
        lw.mat.opacity = lw.baseOpacity + resonanceEnergy * 0.24;
      }

      // Update expanding selection resonance ripples
      for (let ri = 0; ri < ripplePool.length; ri++) {
        const rp = ripplePool[ri];
        if (!rp.active) continue;
        rp.progress += dt * 0.62;
        if (rp.progress >= 1.0) {
          rp.active = false;
          rp.mesh.visible = false;
          continue;
        }
        const easeOut = 1.0 - Math.pow(1.0 - rp.progress, 2.5);
        rp.mesh.scale.setScalar(0.24 + easeOut * 2.55);
        rp.mat.uniforms.uOpacity.value = Math.pow(1.0 - rp.progress, 1.5) * 0.56;
      }
    }

    if (vegaBeaconMat && vegaBeaconMesh) {
      const wantBeacon = !reducedMotion && selectedIndex === -1 ? 1.0 : 0.0;
      vegaBeaconMat.uniforms.uAlpha.value += (wantBeacon - vegaBeaconMat.uniforms.uAlpha.value) * damp;
      vegaBeaconMat.uniforms.uPhase.value = (elapsed * 0.34) % 1.0;
      vegaBeaconMesh.visible = vegaBeaconMat.uniforms.uAlpha.value > 0.01;
    }

    // Update 8 differentiated star nodes & project star-atlas leader-line labels
    const isNarrow = w < 720;
    const drawerOpenDesktop = selectedIndex >= 0 && w > 880;
    const labelPlacements = [];

    nodeObjects.forEach((n) => {
      const isActive = n.idx === selectedIndex;
      const isHover = n.idx === hoveredIndex;

      n.coreMat.uniforms.uTime.value = elapsed + n.idx * 2.1;
      const targetScale = isActive ? 1.48 : isHover ? 1.24 : 1.0;
      const s = n.coreMesh.scale.x + (targetScale - n.coreMesh.scale.x) * damp;
      n.coreMesh.scale.setScalar(s);

      // Photosphere & diffraction intensity boost on selection/hover
      const targetBoost = isActive ? 1.55 : isHover ? 1.25 : (n.idx === 3 ? 1.22 : 1.0);
      n.coreMat.uniforms.uBoost.value += (targetBoost - n.coreMat.uniforms.uBoost.value) * damp;
      n.coreMat.uniforms.uCoreColor.value.lerp(isActive ? warmWhite : n.baseColor, damp);
      n.coreMat.uniforms.uRimColor.value.lerp(isActive ? warmAmber : n.baseRim, damp);

      const targetFlare = n.baseFlareScale * (isActive ? 1.75 + Math.sin(elapsed * 2.4) * 0.08 : isHover ? 1.32 : 1.0);
      const fs = n.flareMesh.scale.x + (targetFlare - n.flareMesh.scale.x) * damp;
      n.flareMesh.scale.set(fs, fs, 1);
      n.flareMesh.material.uniforms.uIntensity.value = isActive ? 1.35 : isHover ? 1.12 : (n.idx === 3 ? 1.08 : 0.86);
      n.flareMesh.material.uniforms.uColor.value.lerp(isActive ? warmAmber : n.baseColor, damp);

      // Bespoke emblem scale & animation
      const emblemScaleTarget = isActive ? 1.32 : isHover ? 1.12 : 0.92;
      const es = n.emblem.group.scale.x + (emblemScaleTarget - n.emblem.group.scale.x) * damp;
      n.emblem.group.scale.setScalar(es);
      n.emblem.accentMaterials.forEach((m) => {
        m.color.lerp(isActive ? warmAmber : n.baseRim, damp);
      });
      if (!reducedMotion) {
        for (const fn of n.emblem.updaters) fn(elapsed, isActive);
      }

      if (n.labelEl) {
        n.group.getWorldPosition(worldVec);
        const distToCam = camera.position.distanceTo(worldVec);
        projVec.copy(worldVec).project(camera);
        labelPlacements.push({
          n,
          isActive,
          isHover,
          distToCam,
          sx: (projVec.x * 0.5 + 0.5) * w,
          sy: (-projVec.y * 0.5 + 0.5) * h,
          behind: projVec.z > 1,
        });
      }
    });

    // Priority: active -> hovered -> Vega -> closest to camera
    labelPlacements.sort((a, b) => {
      if (a.isActive !== b.isActive) return a.isActive ? -1 : 1;
      if (a.isHover !== b.isHover) return a.isHover ? -1 : 1;
      return a.distToCam - b.distToCam;
    });

    const placedBoxes = [];
    const labelW = isNarrow ? 92 : 116;
    const labelH = isNarrow ? 34 : 40;
    const leftSafe = isNarrow ? 14 : 28;
    const rightSafe = drawerOpenDesktop
      ? Math.max(leftSafe + 160, cachedDrawerLeft - 18)
      : (isNarrow ? w - 14 : w - 28);
    const topSafe = isNarrow ? 48 : 76;
    const botSafe = isNarrow ? h - 56 : h - 94;

    for (const p of labelPlacements) {
      const { n, isActive, isHover, distToCam, sx, sy, behind } = p;
      // Hide focused node's 3D floating label so bright glowing halo & emblem remain unobstructed (dossier shows title)
      if (isActive) {
        n.labelEl.style.opacity = '0';
        n.labelEl.style.pointerEvents = 'none';
        n.labelEl.classList.add('is-active');
        continue;
      }
      const depthNorm = Math.max(0, Math.min(1, (curRadius + 4.8 - distToCam) / 9.0));
      const tooFarOnMobile = isNarrow && !isHover && depthNorm < 0.44;

      // Flip leader-line to the left side if near right edge or open narrative panel
      const flipLeft = sx + labelW + 22 > rightSafe;
      const boxLeft = flipLeft ? sx - labelW - 18 : sx + 18;
      const boxRight = boxLeft + labelW;
      const boxTop = sy - labelH - 12;
      const boxBot = sy - 12;

      const outOfBounds =
        behind ||
        sx < leftSafe ||
        sx > rightSafe ||
        boxLeft < leftSafe ||
        boxRight > rightSafe ||
        boxTop < topSafe ||
        boxBot > botSafe;

      let collides = false;
      for (const b of placedBoxes) {
        if (!(boxRight < b.left || boxLeft > b.right || boxBot < b.top || boxTop > b.bot)) {
          collides = true;
          break;
        }
      }

      if (outOfBounds || tooFarOnMobile || collides) {
        n.labelEl.style.opacity = '0';
        n.labelEl.style.pointerEvents = 'none';
        n.labelEl.classList.remove('is-active');
        continue;
      }

      placedBoxes.push({ left: boxLeft, right: boxRight, top: boxTop, bot: boxBot });
      const opacity = isHover ? 0.98 : 0.46 + depthNorm * 0.50;
      n.labelEl.classList.toggle('is-left', flipLeft);
      n.labelEl.classList.remove('is-active');
      n.labelEl.style.transform = `translate3d(${sx.toFixed(1)}px, ${sy.toFixed(1)}px, 0)`;
      n.labelEl.style.opacity = opacity.toFixed(3);
      n.labelEl.style.zIndex = String(Math.round(depthNorm * 20));
      n.labelEl.style.pointerEvents = 'auto';
    }

    post.render(scene, camera, elapsed);
  }

  animate();

  return {
    focusNode,
    resetOverview,
    setLocalizedSteps,
    zoomIn: () => zoomBy(-1.45),
    zoomOut: () => zoomBy(1.45),
    nextNode: () => focusNode(selectedIndex < 0 ? 0 : selectedIndex + 1),
    prevNode: () => focusNode(selectedIndex < 0 ? ORBIT_STEPS.length - 1 : selectedIndex - 1),
  };
}
