import * as THREE from './assets/vendor/three.module.min.js';

/**
 * Procedural Twilight Observatory Environment Map (PMREM)
 * Creates high-contrast HDR light arcs (Vega blue-white zenith, warm dusk amber
 * desk-lamp reflection, and Shion lilac rim) so the central physical amethyst
 * crystal catches crisp jewel-like reflections and chromatic dispersion.
 */
export function createObservatoryEnvMap(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();

  // Deep nocturnal twilight dome with balanced lilac/sapphire fill so no crystal facet goes pitch black
  const domeGeo = new THREE.SphereGeometry(20, 32, 24);
  const domeMat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    vertexShader: `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec3 vDir;
      void main() {
        float y = vDir.y;
        vec3 zenith = vec3(0.24, 0.18, 0.52);
        vec3 horizon = vec3(0.42, 0.28, 0.78);
        vec3 nadir = vec3(0.14, 0.09, 0.30);
        vec3 col = y >= 0.0 ? mix(horizon, zenith, pow(y, 0.65)) : mix(horizon, nadir, pow(-y, 0.65));

        // Soft all-around twilight shimmer + warm dusk accent
        float dusk = exp(-pow(y + 0.08, 2.0) * 10.0) * smoothstep(-0.4, 0.9, -vDir.x);
        col += vec3(0.75, 0.44, 0.32) * dusk * 0.55;
        float vegaGlow = exp(-pow(y - 0.35, 2.0) * 8.0) * smoothstep(-0.3, 0.9, vDir.z);
        col += vec3(0.32, 0.52, 0.95) * vegaGlow * 0.45;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  envScene.add(new THREE.Mesh(domeGeo, domeMat));

  // Distributed soft HDR light ribbons around the azimuth for crisp multi-facet amethyst sparkle
  const addLightPanel = (colorHex, intensity, pos, scale, lookAt = [0, 0, 0]) => {
    const col = new THREE.Color(colorHex).multiplyScalar(intensity);
    const mat = new THREE.MeshBasicMaterial({ color: col, side: THREE.DoubleSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(scale[0], scale[1]), mat);
    mesh.position.set(pos[0], pos[1], pos[2]);
    mesh.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    envScene.add(mesh);
  };

  // Front-top lilac-white studio key (lights front crown facets gracefully)
  addLightPanel(0xece4ff, 3.2, [2.5, 6.2, 8.5], [7.5, 2.4]);
  // Upper-right Vega sapphire-white specular ribbon
  addLightPanel(0xd4ecff, 4.0, [8.2, 5.2, 3.6], [5.2, 1.6]);
  // Upper-left Shion amethyst rim ribbon
  addLightPanel(0xc8a4ff, 3.6, [-7.8, 5.0, 4.2], [5.8, 1.8]);
  // Lower-left gentle warm dusk amber bounce (balanced, no harsh blown-out bar)
  addLightPanel(0xffc994, 2.2, [-7.2, -3.4, 3.8], [5.0, 1.8]);
  // Back cyan-violet kicker for crisp silhouette edge refraction
  addLightPanel(0xa6c8ff, 3.4, [0.5, 3.6, -9.2], [8.0, 1.5]);
  // Soft amethyst floor bounce so lower facets glow softly
  addLightPanel(0x9a7be8, 1.8, [0, -8.5, 2.5], [10.0, 10.0]);

  const rt = pmrem.fromScene(envScene, 0.028);
  domeGeo.dispose();
  domeMat.dispose();
  pmrem.dispose();
  return rt;
}

const FULLSCREEN_VERT = `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

/**
 * Bake the 4-octave 3D FBM deep-space twilight nebula ONCE at startup into a
 * 1024x512 HalfFloat equirectangular texture. Kept velvety-deep so stars,
 * luminous amethyst crystal, and continuous light-flow ribbon pop cleanly.
 */
export function bakeNebulaSkyTexture(renderer) {
  const isWebGL2 = renderer.capabilities.isWebGL2;
  const supportsHalfFloat =
    isWebGL2 ||
    Boolean(renderer.extensions.get('OES_texture_half_float') && renderer.extensions.get('EXT_color_buffer_half_float'));
  const rt = new THREE.WebGLRenderTarget(1024, 512, {
    type: supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    wrapS: THREE.RepeatWrapping,
    wrapT: THREE.ClampToEdgeWrapping,
    generateMipmaps: false,
    depthBuffer: false,
    stencilBuffer: false,
  });

  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const geo = new THREE.PlaneGeometry(2, 2);
  const mat = new THREE.ShaderMaterial({
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `
      varying vec2 vUv;

      float hash(vec3 p) {
        p = fract(p * 0.3183099 + 0.1);
        p *= 17.0;
        return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
      }

      float noise(vec3 x) {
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

      float fbm(vec3 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p = p * 2.04 + vec3(13.1, -7.4, 5.2);
          a *= 0.5;
        }
        return v;
      }

      void main() {
        // Match Three.js SphereGeometry equirectangular UVs
        float phi = vUv.x * 6.2831853;
        float theta = (1.0 - vUv.y) * 3.14159265;
        vec3 d = normalize(vec3(
          -cos(phi) * sin(theta),
          cos(theta),
          sin(phi) * sin(theta)
        ));

        // Velvety deep-obsidian night sky for high star & crystal contrast
        vec3 base = mix(vec3(0.003, 0.0025, 0.009), vec3(0.011, 0.007, 0.028), smoothstep(-0.55, 0.7, d.y));

        // Subtle, refined oblique Milky Way dust lane
        float beltCoord = d.y * 0.76 + d.x * 0.45 - d.z * 0.25;
        float belt = exp(-beltCoord * beltCoord * 8.5);
        float n1 = fbm(d * 3.6 + vec3(1.2, 0.4, -0.8));
        float n2 = fbm(d * 7.2 - vec3(2.1, 1.5, 0.9));
        float dustRift = smoothstep(0.42, 0.76, n2);

        vec3 shionCloud = vec3(0.042, 0.022, 0.105) * belt * smoothstep(0.28, 0.85, n1) * (1.0 - dustRift * 0.52);
        vec3 vegaMist = vec3(0.018, 0.036, 0.088) * belt * smoothstep(0.48, 0.88, n2) * 0.55;
        vec3 duskGlow = vec3(0.048, 0.020, 0.018) * exp(-pow(d.y + 0.22, 2.0) * 7.5) * smoothstep(0.0, 0.95, -d.x) * n1 * 0.45;

        gl_FragColor = vec4(base + shionCloud + vegaMist + duskGlow, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  scene.add(new THREE.Mesh(geo, mat));
  const prevTarget = renderer.getRenderTarget();
  renderer.setRenderTarget(rt);
  renderer.render(scene, cam);
  renderer.setRenderTarget(prevTarget);
  geo.dispose();
  mat.dispose();
  return rt;
}

/**
 * Lightweight 16-bit HalfFloat HDR Post-Processing Pipeline (Zero external addons)
 * - 2x MSAA HalfFloat scene target (desktop)
 * - Soft-knee HDR bright-pass extraction
 * - 4-level Mipmap downsample + 9-tap tent upsample optical bloom
 * - ACES Filmic tone mapping + subtle optical vignette + triangular film dithering
 */
export function createPostPipeline(renderer, width, height, isMobile) {
  const isWebGL2 = renderer.capabilities.isWebGL2;
  const supportsHalfFloat =
    isWebGL2 ||
    Boolean(renderer.extensions.get('OES_texture_half_float') && renderer.extensions.get('EXT_color_buffer_half_float'));
  const rtType = supportsHalfFloat ? THREE.HalfFloatType : THREE.UnsignedByteType;

  const makeTarget = (w, h, samples = 0) =>
    new THREE.WebGLRenderTarget(Math.max(1, Math.floor(w)), Math.max(1, Math.floor(h)), {
      type: rtType,
      format: THREE.RGBAFormat,
      minFilter: THREE.LinearFilter,
      magFilter: THREE.LinearFilter,
      generateMipmaps: false,
      depthBuffer: samples > 0,
      stencilBuffer: false,
      samples: isWebGL2 ? samples : 0,
    });

  const dpr = renderer.getPixelRatio();
  const rw = Math.max(1, Math.floor(width * dpr));
  const rh = Math.max(1, Math.floor(height * dpr));

  const sceneTarget = new THREE.WebGLRenderTarget(rw, rh, {
    type: rtType,
    format: THREE.RGBAFormat,
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    generateMipmaps: false,
    depthBuffer: true,
    stencilBuffer: false,
    samples: isWebGL2 && !isMobile ? 2 : 0,
  });

  const MIP_LEVELS = isMobile ? 3 : 4;
  const mipTargets = [];
  const upTargets = [];
  let mw = Math.max(2, Math.floor(rw / 2));
  let mh = Math.max(2, Math.floor(rh / 2));
  for (let i = 0; i < MIP_LEVELS; i++) {
    mipTargets.push(makeTarget(mw, mh, 0));
    upTargets.push(makeTarget(mw, mh, 0));
    mw = Math.max(2, Math.floor(mw / 2));
    mh = Math.max(2, Math.floor(mh / 2));
  }

  const quadScene = new THREE.Scene();
  const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quadGeo = new THREE.PlaneGeometry(2, 2);

  // 1. Soft-knee HDR threshold extract
  const brightMat = new THREE.ShaderMaterial({
    uniforms: {
      tInput: { value: null },
      uThreshold: { value: 0.82 },
      uKnee: { value: 0.42 },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `
      uniform sampler2D tInput;
      uniform float uThreshold;
      uniform float uKnee;
      varying vec2 vUv;
      void main() {
        vec3 col = texture2D(tInput, vUv).rgb;
        col = min(col, vec3(12.0)); // firefly guard
        float lum = max(col.r, max(col.g, col.b));
        float soft = lum - uThreshold + uKnee;
        soft = clamp(soft, 0.0, 2.0 * uKnee);
        soft = (soft * soft) / (4.0 * uKnee + 0.00001);
        float contrib = max(soft, lum - uThreshold) / max(lum, 0.0001);
        gl_FragColor = vec4(col * max(contrib, 0.0), 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 2. Smooth 9-tap downsample
  const downMat = new THREE.ShaderMaterial({
    uniforms: {
      tInput: { value: null },
      uTexel: { value: new THREE.Vector2(1 / rw, 1 / rh) },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `
      uniform sampler2D tInput;
      uniform vec2 uTexel;
      varying vec2 vUv;
      void main() {
        vec2 o = uTexel;
        vec3 c = texture2D(tInput, vUv).rgb * 0.25;
        c += texture2D(tInput, vUv + vec2(-o.x, -o.y)).rgb * 0.125;
        c += texture2D(tInput, vUv + vec2( o.x, -o.y)).rgb * 0.125;
        c += texture2D(tInput, vUv + vec2(-o.x,  o.y)).rgb * 0.125;
        c += texture2D(tInput, vUv + vec2( o.x,  o.y)).rgb * 0.125;
        c += texture2D(tInput, vUv + vec2(-2.0 * o.x, 0.0)).rgb * 0.0625;
        c += texture2D(tInput, vUv + vec2( 2.0 * o.x, 0.0)).rgb * 0.0625;
        c += texture2D(tInput, vUv + vec2(0.0, -2.0 * o.y)).rgb * 0.0625;
        c += texture2D(tInput, vUv + vec2(0.0,  2.0 * o.y)).rgb * 0.0625;
        gl_FragColor = vec4(c, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 3. Tent-filter upsample + additive accumulation
  const upMat = new THREE.ShaderMaterial({
    uniforms: {
      tLow: { value: null },
      tHigh: { value: null },
      uTexel: { value: new THREE.Vector2(1 / rw, 1 / rh) },
      uWeight: { value: 0.78 },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `
      uniform sampler2D tLow;
      uniform sampler2D tHigh;
      uniform vec2 uTexel;
      uniform float uWeight;
      varying vec2 vUv;
      void main() {
        vec2 o = uTexel * 1.35;
        vec3 s = texture2D(tLow, vUv).rgb * 4.0;
        s += texture2D(tLow, vUv + vec2(-o.x, 0.0)).rgb * 2.0;
        s += texture2D(tLow, vUv + vec2( o.x, 0.0)).rgb * 2.0;
        s += texture2D(tLow, vUv + vec2(0.0, -o.y)).rgb * 2.0;
        s += texture2D(tLow, vUv + vec2(0.0,  o.y)).rgb * 2.0;
        s += texture2D(tLow, vUv + vec2(-o.x, -o.y)).rgb;
        s += texture2D(tLow, vUv + vec2( o.x, -o.y)).rgb;
        s += texture2D(tLow, vUv + vec2(-o.x,  o.y)).rgb;
        s += texture2D(tLow, vUv + vec2( o.x,  o.y)).rgb;
        vec3 high = texture2D(tHigh, vUv).rgb;
        gl_FragColor = vec4(high + (s / 16.0) * uWeight, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  // 4. Final ACES Filmic composite + subtle optical vignette + triangular film dithering
  const compositeMat = new THREE.ShaderMaterial({
    uniforms: {
      tScene: { value: sceneTarget.texture },
      tBloom: { value: upTargets[0].texture },
      uBloomStrength: { value: 0.56 },
      uExposure: { value: 1.08 },
      uTime: { value: 0 },
    },
    vertexShader: FULLSCREEN_VERT,
    fragmentShader: `
      uniform sampler2D tScene;
      uniform sampler2D tBloom;
      uniform float uBloomStrength;
      uniform float uExposure;
      uniform float uTime;
      varying vec2 vUv;

      vec3 acesFilm(vec3 x) {
        return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0);
      }

      float hash12(vec2 p) {
        vec3 p3 = fract(vec3(p.xyx) * 0.1031);
        p3 += dot(p3, p3.yzx + 33.33);
        return fract((p3.x + p3.y) * p3.z);
      }

      void main() {
        vec3 base = texture2D(tScene, vUv).rgb;
        vec3 bloom = texture2D(tBloom, vUv).rgb;
        vec3 hdr = base + bloom * uBloomStrength;

        // Subtle observatory lens vignette (gentle horizontal falloff for full-bleed sky)
        vec2 dv = (vUv - 0.5) * vec2(0.82, 1.0);
        float vig = mix(1.0, 0.80, smoothstep(0.34, 0.90, length(dv)));
        hdr *= vig;

        // ACES Filmic Tone Mapping & sRGB encoding
        vec3 ldr = acesFilm(hdr * uExposure);
        ldr = pow(ldr, vec3(1.0 / 2.2));

        // Sub-pixel triangular dither removes 8-bit dark violet banding
        float r1 = hash12(gl_FragCoord.xy + fract(uTime * 1.7) * 100.0);
        float r2 = hash12(gl_FragCoord.xy + 19.37 + fract(uTime * 2.3) * 100.0);
        ldr += (r1 - r2) * (0.85 / 255.0);

        gl_FragColor = vec4(clamp(ldr, 0.0, 1.0), 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  const quadMesh = new THREE.Mesh(quadGeo, brightMat);
  quadScene.add(quadMesh);

  function resize(w, h) {
    const curDpr = renderer.getPixelRatio();
    const nw = Math.max(1, Math.floor(w * curDpr));
    const nh = Math.max(1, Math.floor(h * curDpr));
    sceneTarget.setSize(nw, nh);

    let cw = Math.max(2, Math.floor(nw / 2));
    let ch = Math.max(2, Math.floor(nh / 2));
    for (let i = 0; i < MIP_LEVELS; i++) {
      mipTargets[i].setSize(cw, ch);
      upTargets[i].setSize(cw, ch);
      cw = Math.max(2, Math.floor(cw / 2));
      ch = Math.max(2, Math.floor(ch / 2));
    }
  }

  function render(scene, camera, elapsed) {
    // Pass 1: Render 3D scene into HDR MSAA target
    renderer.setRenderTarget(sceneTarget);
    renderer.clear();
    renderer.render(scene, camera);

    // Pass 2: Extract HDR highlights into mip 0
    quadMesh.material = brightMat;
    brightMat.uniforms.tInput.value = sceneTarget.texture;
    renderer.setRenderTarget(mipTargets[0]);
    renderer.render(quadScene, quadCam);

    // Pass 3: Downsample mip chain
    quadMesh.material = downMat;
    for (let i = 1; i < MIP_LEVELS; i++) {
      const prev = mipTargets[i - 1];
      downMat.uniforms.tInput.value = prev.texture;
      downMat.uniforms.uTexel.value.set(1 / prev.width, 1 / prev.height);
      renderer.setRenderTarget(mipTargets[i]);
      renderer.render(quadScene, quadCam);
    }

    // Pass 4: Upsample & combine from coarsest to finest
    quadMesh.material = upMat;
    let currentLow = mipTargets[MIP_LEVELS - 1];
    for (let i = MIP_LEVELS - 2; i >= 0; i--) {
      const high = mipTargets[i];
      upMat.uniforms.tLow.value = currentLow.texture;
      upMat.uniforms.tHigh.value = high.texture;
      upMat.uniforms.uTexel.value.set(1 / currentLow.width, 1 / currentLow.height);
      upMat.uniforms.uWeight.value = i === 0 ? 0.72 : 0.82;
      renderer.setRenderTarget(upTargets[i]);
      renderer.render(quadScene, quadCam);
      currentLow = upTargets[i];
    }

    // Pass 5: Composite to screen
    quadMesh.material = compositeMat;
    compositeMat.uniforms.tScene.value = sceneTarget.texture;
    compositeMat.uniforms.tBloom.value = upTargets[0].texture;
    compositeMat.uniforms.uTime.value = elapsed;
    renderer.setRenderTarget(null);
    renderer.render(quadScene, quadCam);
  }

  return { render, resize };
}
