import * as THREE from 'three';

const quad = fragmentShader => new THREE.ShaderMaterial({
  vertexShader: 'varying vec2 at; void main() { at = uv; gl_Position = vec4(position.xy, 0., 1.); }',
  fragmentShader, depthTest: false, depthWrite: false, transparent: true, toneMapped: false,
});
// Film-like curve: keeps the colors as they are and only rolls off the brightest part.
const SHOW = `
  varying vec2 at; uniform sampler2D quick, sum; uniform float count, total, blend, exposure;
  void main() {
    vec4 c = texture2D(quick, at);
    if (count > 0.) c = mix(c, texture2D(sum, at) / total, blend);
    if (c.a < .002) discard;
    vec3 v = c.rgb / c.a * exposure, k = vec3(.72);
    v = mix(v, k + (1. - k) * (1. - exp(-(v - k) / (1. - k))), step(k, v));
    v = mix(12.92 * v, 1.055 * pow(max(v, 0.), vec3(1. / 2.4)) - .055, step(.0031308, v));
    gl_FragColor = vec4(v * c.a, c.a);
  }`;

/**
 * Daylight in two steps. While something moves, one sun with a plain fill. Once the view is still, it adds up many
 * renders, each lit from a different point of the sun or the sky, which gives soft shadows and darker corners.
 * sky: { sun, fill, scene, center: Vector3, distance }, updated by the scene.
 */
export function daylight(renderer, scene, camera, sky, redraw) {
  const gl = renderer.getContext(), small = matchMedia('(pointer: coarse)').matches;
  const exact = gl.getExtension('EXT_color_buffer_float') && gl.getExtension('EXT_float_blend');
  const patient = new URLSearchParams(location.search).has('fine');   // waits for the full light, however slow the computer is
  const SAMPLES = small || !exact ? 48 : 96, type = THREE.HalfFloatType;
  const quick = new THREE.WebGLRenderTarget(4, 4, { type, samples: 4 }), one = new THREE.WebGLRenderTarget(4, 4, { type });
  const sum = new THREE.WebGLRenderTarget(4, 4, { type: exact ? THREE.FloatType : type, depthBuffer: false, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter });
  const show = quad(SHOW), add = quad('varying vec2 at; uniform sampler2D map; void main() { gl_FragColor = texture2D(map, at); }');
  show.uniforms = { quick: { value: quick.texture }, sum: { value: sum.texture }, count: { value: 0 }, total: { value: 1 }, blend: { value: 0 }, exposure: { value: 1 } };
  show.blending = THREE.NoBlending;
  add.uniforms = { map: { value: one.texture } };
  Object.assign(add, { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneFactor });
  // Without 32-bit blending, keep a running average instead of a sum, which 16 bits can hold.
  if (!exact) Object.assign(add, { blendSrc: THREE.ConstantAlphaFactor, blendDst: THREE.OneMinusConstantAlphaFactor, blendSrcAlpha: THREE.ConstantAlphaFactor, blendDstAlpha: THREE.OneMinusConstantAlphaFactor });
  const face = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), show), stage = new THREE.Scene(), flat = new THREE.Camera();
  face.frustumCulled = false; stage.add(face);
  const draw = (material, target) => { face.material = material; renderer.setRenderTarget(target); renderer.render(stage, flat); renderer.setRenderTarget(null); };
  const dir = new THREE.Vector3(), rand = () => Math.random() - 0.5;
  let count = 0, last = 0, slow = 0, raf = 0, wait = 0, size = [4, 4];

  const aim = d => { sky.sun.position.copy(sky.center).addScaledVector(d, sky.distance); };
  function plain() {
    const { sun, fill, look } = sky;
    aim(look.dir); sun.color.set(look.warm); sun.intensity = look.sun; fill.intensity = look.sky + look.bounce; sun.shadow.radius = 3;
  }
  function sample(i) {
    const { sun, fill, look } = sky;
    sun.shadow.radius = 1; fill.intensity = look.bounce;
    if (i % 3 === 0) {                               // a third of the light samples go to the sun
      aim(dir.copy(look.dir).add(new THREE.Vector3(rand(), rand(), rand()).multiplyScalar(look.soft)).normalize());
      sun.color.set(look.warm); sun.intensity = look.sun * 3;
    } else {                                         // the others are spread evenly over the sky
      const turn = 2 * Math.PI * ((i * 0.618034) % 1), up = Math.sqrt(0.05 + 0.95 * ((i * 0.754878) % 1)), out = Math.sqrt(1 - up * up);
      aim(dir.set(out * Math.cos(turn), up, out * Math.sin(turn)));
      sun.color.set(look.cool); sun.intensity = look.sky * 1.5 * look.fillScale;
    }
  }
  function step(now) {
    raf = 0;
    const took = now - last; last = now;
    if (count > 1 && took > 220 && !patient && ++slow > 3) { count = 0; show.uniforms.count.value = 0; draw(show, null); return; }   // a slow computer keeps the plain light
    const view = { ...camera.view }, had = camera.view?.enabled;
    camera.setViewOffset(had ? view.fullWidth : size[0], had ? view.fullHeight : size[1], (had ? view.offsetX : 0) + rand() * (had ? view.width / size[0] : 1), (had ? view.offsetY : 0) + rand() * (had ? view.height / size[1] : 1), had ? view.width : size[0], had ? view.height : size[1]);
    sample(count);
    renderer.setRenderTarget(one); renderer.clear(); renderer.render(scene, camera); renderer.setRenderTarget(null);
    if (had) camera.setViewOffset(view.fullWidth, view.fullHeight, view.offsetX, view.offsetY, view.width, view.height); else camera.clearViewOffset();
    if (!exact) add.blendAlpha = 1 / (count + 1);
    renderer.autoClear = false; draw(add, sum); renderer.autoClear = true;
    count++;
    const k = Math.min(1, count / 36);
    show.uniforms.count.value = count; show.uniforms.total.value = exact ? count : 1; show.uniforms.blend.value = count < 9 ? 0 : k * k * (3 - 2 * k);
    draw(show, null);
    if (count === 36) renderer.domElement.dataset.light = 'soft';
    if (count < SAMPLES) raf = requestAnimationFrame(step); else plain();
  }
  return {
    exposure: v => { show.uniforms.exposure.value = v; },
    stop() { cancelAnimationFrame(raf); clearTimeout(wait); raf = 0; },
    /** Draws once. still: whether to go on and refine it. */
    render(still) {
      this.stop(); renderer.domElement.dataset.light = 'plain';
      const [w, h] = [renderer.domElement.width, renderer.domElement.height];
      if (w !== size[0] || h !== size[1]) { size = [w, h]; for (const t of [quick, one, sum]) t.setSize(w, h); }
      plain(); show.uniforms.count.value = 0;
      renderer.setRenderTarget(quick); renderer.clear(); renderer.render(scene, camera); draw(show, null);
      if (!still) return;
      wait = setTimeout(() => {
        renderer.setRenderTarget(sum); renderer.clear(); renderer.setRenderTarget(null);
        count = 0; slow = 0; last = performance.now(); raf = requestAnimationFrame(step);
      }, 120);
    },
  };
}
