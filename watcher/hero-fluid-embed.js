const cover = document.querySelector('.cover');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let frame;
let target;
let brushDown = false;
let point;
let expiry;

function send(type) {
  if (!target || !point) return;
  target.dispatchEvent(new frame.contentWindow.MouseEvent(type, {
    clientX:point.x, clientY:point.y, button:0, bubbles:true
  }));
}

function moveBrush() {
  if (!target) return;
  send('mousemove');
  if (!brushDown) {
    send('mousedown');
    brushDown = true;
  }
}

function mount() {
  frame = document.createElement('iframe');
  frame.className = 'cover-fluid';
  frame.title = 'GPU Fluid Experiments';
  frame.tabIndex = -1;
  frame.setAttribute('aria-hidden', 'true');
  frame.src = 'vendor/gpu-fluid/index.html?q=low';
  frame.addEventListener('load', () => {
    target = frame?.contentDocument?.querySelector('#content canvas')?.parentElement;
    if (target) moveBrush();
  }, {once:true});
  cover.querySelector('.cover-shade').before(frame);
}

function fade() {
  if (brushDown) send('mouseup');
  brushDown = false;
  frame?.classList.remove('is-active');
  clearTimeout(expiry);
  expiry = setTimeout(() => {
    frame?.remove();
    frame = target = point = undefined;
  }, 500);
}

cover.addEventListener('pointermove', event => {
  if (reduced.matches || event.pointerType !== 'mouse') return;
  const rect = cover.getBoundingClientRect();
  point = {x:event.clientX - rect.left, y:event.clientY - rect.top};
  if (!frame) mount();
  frame.classList.add('is-active');
  moveBrush();
  clearTimeout(expiry);
  expiry = setTimeout(fade, 1600);
});
cover.addEventListener('pointerleave', fade);
reduced.addEventListener('change', () => {
  if (reduced.matches) fade();
});
