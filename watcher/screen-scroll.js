// Inspired by Jan Kohlbach's Codrops Shader on Scroll demo (MIT).
// See assets/ShaderOnScroll-LICENSE.txt.
const vertex = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = position * .5 + .5;
  gl_Position = vec4(position, 0., 1.);
}`;

const fragment = `
precision mediump float;
varying vec2 uv;
uniform sampler2D image;
uniform vec2 padding;
uniform vec2 pointer;
uniform float aspect;
uniform float bend;
uniform float hover;
float grain(vec2 xy) {
  vec3 p = fract(vec3(xy.xyx) * .1031);
  p += dot(p, p.yzx + 33.33);
  return fract((p.x + p.y) * p.z) - .5;
}
void main() {
  vec2 p = vec2(uv.x, 1. - uv.y) * (1. + 2. * padding) - padding;
  p.y -= sin(clamp(p.x, 0., 1.) * 3.14159) * bend;
  if (p.x < 0. || p.x > 1. || p.y < 0. || p.y > 1.) discard;
  float lens = 1. - smoothstep(0., .17, length((p - pointer) * vec2(aspect, 1.)));
  float noise = grain(gl_FragCoord.xy);
  float strength = abs(bend) * .1 + lens * hover * .012;
  vec4 color = texture2D(image, vec2(p.x, clamp(p.y + noise * strength, 0., 1.)));
  color.rgb += noise * strength * 1.7;
  gl_FragColor = color;
}`;

function createRenderer(canvas) {
  const gl = canvas.getContext('webgl', {alpha:true, premultipliedAlpha:false});
  if (!gl) return null;
  const program = gl.createProgram();
  for (const [kind, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(kind);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 3,-1, -1,3]), gl.STATIC_DRAW);
  const attribute = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(attribute);
  gl.vertexAttribPointer(attribute, 2, gl.FLOAT, false, 0, 0);
  const uniforms = Object.fromEntries(
    ['padding', 'pointer', 'aspect', 'bend', 'hover'].map(name => [name, gl.getUniformLocation(program, name)])
  );
  return {gl, uniforms};
}

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const canvas = document.createElement('canvas');
canvas.className = 'screen-effects';
canvas.setAttribute('aria-hidden', 'true');
document.body.append(canvas);
const visible = new Set();
const shaded = new Set();
const cards = [...document.querySelectorAll('.gallery-grid .screen-card')];
const states = new Map(cards.map(card => [card, {
  media:card.querySelector('.screen-media'), x:.5, y:.5, hover:0, target:0
}]));
let renderer;
let ticking = 0;
let lastY = scrollY;
let velocity = 0;

function requestFrame() {
  if (!ticking && renderer && !reduced.matches) ticking = requestAnimationFrame(draw);
}

function upload(gl, state) {
  if (!state.image) {
    state.image = new Image();
    state.image.addEventListener('load', requestFrame, {once:true});
    const number = String(state.index + 1).padStart(2, '0');
    state.image.src = `assets/screen-textures/texture-${number}.png`;
  }
  if (!state.image.naturalWidth) return null;
  if (state.texture) return state.texture;
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  try {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, state.image);
  } catch {
    gl.deleteTexture(texture);
    return null;
  }
  state.texture = texture;
  return texture;
}

function reset() {
  for (const card of shaded) card.classList.remove('is-shaded');
  shaded.clear();
}

function draw() {
  ticking = 0;
  const {gl, uniforms} = renderer;
  const canvasRect = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio, 1.5);
  const width = Math.round(canvasRect.width * ratio);
  const height = Math.round(canvasRect.height * ratio);
  if (!width || !height) return;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const scaleX = width / canvasRect.width;
  const scaleY = height / canvasRect.height;
  const delta = scrollY - lastY;
  lastY = scrollY;
  velocity = Math.max(-65, Math.min(65, velocity * .83 + delta * .45));
  const bend = velocity * (innerWidth <= 850 ? .00065 : .0009);
  gl.clearColor(0, 0, 0, 0);
  gl.clear(gl.COLOR_BUFFER_BIT);
  const drawn = new Set();
  let hovering = false;
  for (const card of visible) {
    const state = states.get(card);
    state.hover += (state.target - state.hover) * .16;
    const rect = state.media.getBoundingClientRect();
    if (rect.bottom < 0 || rect.top > innerHeight) continue;
    const texture = upload(gl, state);
    hovering ||= Math.abs(state.hover - state.target) > .01;
    if (!texture || (Math.abs(bend) < .001 && state.hover < .01)) continue;
    const pad = 22;
    gl.viewport(
      Math.round((rect.left - canvasRect.left - pad) * scaleX),
      Math.round((canvasRect.bottom - rect.bottom - pad) * scaleY),
      Math.round((rect.width + 2 * pad) * scaleX),
      Math.round((rect.height + 2 * pad) * scaleY)
    );
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.uniform2f(uniforms.padding, pad / rect.width, pad / rect.height);
    gl.uniform2f(uniforms.pointer, state.x, state.y);
    gl.uniform1f(uniforms.aspect, rect.width / rect.height);
    gl.uniform1f(uniforms.bend, bend);
    gl.uniform1f(uniforms.hover, state.hover);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    drawn.add(card);
    if (!shaded.has(card)) card.classList.add('is-shaded');
  }
  for (const card of shaded) {
    if (!drawn.has(card)) card.classList.remove('is-shaded');
  }
  shaded.clear();
  drawn.forEach(card => shaded.add(card));
  if ((visible.size && Math.abs(bend) >= .001) || hovering) requestFrame();
}

function enable() {
  canvas.hidden = reduced.matches;
  if (reduced.matches) {
    cancelAnimationFrame(ticking);
    ticking = 0;
    reset();
    return;
  }
  try {
    renderer ??= createRenderer(canvas);
  } catch {
    canvas.hidden = true;
  }
  lastY = scrollY;
  velocity = 0;
  requestFrame();
}

const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.isIntersecting) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  requestFrame();
}, {rootMargin:'260px 0px'});
cards.forEach((card, index) => {
  const state = states.get(card);
  state.index = index;
  observer.observe(card);
  state.media.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse') return;
    const rect = state.media.getBoundingClientRect();
    state.target = 1;
    state.x = (event.clientX - rect.left) / rect.width;
    state.y = (event.clientY - rect.top) / rect.height;
    requestFrame();
  });
  state.media.addEventListener('pointerleave', () => {
    state.target = 0;
    requestFrame();
  });
});
canvas.addEventListener('webglcontextlost', event => {
  event.preventDefault();
  cancelAnimationFrame(ticking);
  ticking = 0;
  renderer = null;
  reset();
});
canvas.addEventListener('webglcontextrestored', () => {
  states.forEach(state => { state.texture = null; });
  enable();
});
window.addEventListener('scroll', requestFrame, {passive:true});
window.addEventListener('resize', requestFrame);
enable();
