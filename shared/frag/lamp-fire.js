  // ===== LAMP_FIRE_481 BEGIN - THE LAMPS' FIRE ALIVE, AS THE ALTAR'S (shared/frag/lamp-fire.js; the user, 2.12.2026 15:06: "כדאי לעשות
  // את האש של המנורות יותר חיה, כמו במזבח"). Until now each lamp's flame was a small cone of one flat colour (0xFFC85E), only stretched
  // and tilted by its house's frame loop. Now the altar's fire (40-altar.js, 1.2.8 "REALISTIC FIRE") in small: each flame a quad facing
  // the eye, drawn by a noise shader - a drop-shaped tongue, its tip swaying and eaten by scrolling fractal noise; orange at the edge,
  // yellow, a pale core, a hint of blue at its foot, and a faint glow round it; additive. One material for all the lamps of a house (one
  // uniform of time), and each flame its own seed (from its place), so no two flicker alike.
  // The instances' matrices are read as before (the houses' frame loops go on writing them): the flame's foot at the instance's place
  // (as the cone's foot was - its geometry was raised by half its height), its height by the instance's y scale and its width by its x
  // scale (a lamp put out - scale 0 - draws nothing: בית שני's lampK, the morning's service), its lean by the instance's own up (the
  // loops' small sway) as it falls on the screen - looked at from above, the flame is shorter (seen along its height).
  // tm_lampFire(animated) -> { geo, mat }: the geometry and the house's one material (its time put forward once a frame from that
  // list). The meshes made with them are no surface: tm_lampFireMesh(im) takes them out of every ray test (the measuring, the labels).
  // MODEL CHOICES: the size (0.3 x 0.46 amot for the quad; the flame in it about 0.17 x 0.38 - the cone was 0.16 x 0.3), the colours,
  // the speed.
  var tm_lampFireK = null;
  function tm_lampFire(animated) {
    if (tm_lampFireK) return tm_lampFireK;
    const geo = new PlaneGeometry(1, 1);
    const vs = [
      "uniform vec2 uSize; varying vec2 vUv; varying float vSeed;",
      "void main(){",
      "  vUv = uv;",
      "#ifdef USE_INSTANCING",
      "  mat4 im = instanceMatrix;",
      "#else",
      "  mat4 im = mat4(1.0);",
      "#endif",
      "  float sx = length(im[0].xyz), sy = length(im[1].xyz);",
      "  if (sy < 1e-5 || sx < 1e-5) { gl_Position = vec4(2.0, 2.0, 2.0, 1.0); vSeed = 0.0; return; }",
      "  vec4 base = modelViewMatrix * im * vec4(0.0, 0.0, 0.0, 1.0);",
      "  vec3 ax = normalize(mat3(modelViewMatrix) * (im[1].xyz / sy));",
      "  float L = length(ax.xy);",
      "  vec2 up = L > 1e-3 ? ax.xy / L : vec2(0.0, 1.0), rt = vec2(up.y, -up.x);",
      "  float f = max(0.4, L);",
      "  vec3 wp = (modelMatrix * im * vec4(0.0, 0.0, 0.0, 1.0)).xyz;",
      "  vSeed = fract(sin(dot(wp.xz, vec2(12.9898, 78.233))) * 43758.5453) * 17.0;",
      "  float w = uSize.x * sx, h = uSize.y * sy * f;",
      "  base.xy += rt * (position.x * w) + up * ((position.y + 0.5) * h - 0.04 * sy * f);",
      "  gl_Position = projectionMatrix * base;",
      "}"
    ].join("\n");
    const fs = [
      "varying vec2 vUv; varying float vSeed; uniform float uTime; uniform float uOp;",
      "float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }",
      "float noise(vec2 p){ vec2 i = floor(p); vec2 f = fract(p); f = f*f*(3.0-2.0*f);",
      "  return mix(mix(hash(i), hash(i+vec2(1.0,0.0)), f.x), mix(hash(i+vec2(0.0,1.0)), hash(i+vec2(1.0,1.0)), f.x), f.y); }",
      "float fbm(vec2 p){ return noise(p)*0.5 + noise(p*2.03)*0.25 + noise(p*4.1)*0.125 + noise(p*8.3)*0.0625; }",
      "void main(){",
      "  float t = uTime + vSeed;",
      "  vec2 q = vec2(vUv.x - 0.5, vUv.y);",
      "  float br = 0.95 + 0.035 * sin(t * 7.3) + 0.025 * sin(t * 13.1 + 1.7);",
      "  float y = q.y / br;",
      "  float n1 = fbm(vec2(q.x * 3.0 + vSeed, y * 2.2 - t * 1.6));",
      "  float n2 = fbm(vec2(q.x * 7.0 + 2.3 + vSeed, y * 4.5 - t * 3.1));",
      "  float yy = clamp((y - 0.06) / 0.86, 0.0, 1.0);",
      "  float x = q.x + (n1 - 0.5) * 0.36 * yy * yy;",
      "  float hw = 0.3 * pow(yy, 0.42) * pow(1.0 - yy, 0.85) * 2.1 * (0.86 + 0.28 * n2);",
      "  float body = (1.0 - smoothstep(hw * 0.55, hw + 0.002, abs(x))) * step(0.001, yy) * step(yy, 0.999);",
      "  float core = (1.0 - smoothstep(0.0, hw * 0.6 + 0.002, abs(x))) * (1.0 - smoothstep(0.12, 0.62, yy));",
      "  float heat = body * (1.0 - 0.55 * yy) + core * 0.42;",
      "  vec3 col = mix(vec3(1.0, 0.42, 0.05), vec3(1.0, 0.78, 0.28), smoothstep(0.12, 0.6, heat));",
      "  col = mix(col, vec3(1.0, 0.97, 0.86), smoothstep(0.7, 1.15, heat));",
      "  col = mix(col, vec3(0.45, 0.55, 1.0), (1.0 - smoothstep(0.0, 0.13, yy)) * 0.45);",
      "  float a = body * (0.86 + 0.14 * n2);",
      "  float d = length(vec2(q.x * 0.3, (q.y - 0.3) * 0.46)) / 0.12;",
      "  float win = (1.0 - smoothstep(0.34, 0.5, abs(q.x))) * (1.0 - smoothstep(0.82, 1.0, q.y)) * smoothstep(0.0, 0.1, q.y);",
      "  float halo = exp(-d * d * 2.2) * 0.15 * (0.9 + 0.1 * sin(t * 9.0)) * win;",
      "  vec3 c = col * a + vec3(1.0, 0.72, 0.32) * halo;",
      "  gl_FragColor = vec4(c * uOp, 1.0);",
      "}"
    ].join("\n");
    const mat = new ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uOp: { value: 0.9 }, uSize: { value: new Vector2(0.3, 0.46) } },
      vertexShader: vs, fragmentShader: fs, transparent: true, depthWrite: false, blending: AdditiveBlending, fog: false
    });
    mat.name = "tm-lamp-fire";
    tm_lampFireK = { geo, mat };
    if (animated && typeof animated.push === "function") animated.push((t) => { mat.uniforms.uTime.value = (t || 0) * 1e-3; });
    return tm_lampFireK;
  }
  function tm_lampFireMesh(im) {   // the flames are no surface: out of every ray test; drawn after the solid parts
    if (!im) return im;
    im.raycast = function() {};
    im.userData.noPick = true;
    im.renderOrder = 2;
    im.castShadow = im.receiveShadow = false;
    return im;
  }
  // ===== LAMP_FIRE_481 END
