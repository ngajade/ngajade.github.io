(() => {
  const footer = document.querySelector('.jade-footer');
  if (!footer || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('footer-visible', entry.isIntersecting);
    if (entry.isIntersecting) footer.classList.add('jf-enter');
  });
  observer.observe(footer);

  const title = footer.querySelector('.jf-cta a');
  const motion = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
  if (!title) return;

  let filter, map, frame;
  let x = 0, y = 0, targetX = 0, targetY = 0;
  let strength = 0, targetStrength = 0;

  function setupBulge() {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const context = canvas.getContext('2d');
    if (!context) return false;
    const pixels = context.createImageData(128, 128);

    // A local displacement map samples toward the pointer to magnify nearby letters.
    for (let row = 0; row < 128; row++) {
      for (let col = 0; col < 128; col++) {
        const dx = (col - 63.5) / 63.5;
        const dy = (row - 63.5) / 63.5;
        const falloff = Math.max(0, 1 - dx * dx - dy * dy) ** 2;
        const offset = (row * 128 + col) * 4;
        pixels.data[offset] = 128 - dx * falloff * 127;
        pixels.data[offset + 1] = 128 - dy * falloff * 127;
        pixels.data[offset + 3] = 255;
      }
    }
    context.putImageData(pixels, 0, 0);

    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('width', '0');
    svg.setAttribute('height', '0');
    svg.style.position = 'absolute';
    svg.innerHTML = `<defs>
      <filter id="jf-title-bulge" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB"
        x="-48" y="-48">
        <feFlood flood-color="#808080" result="neutral"/>
        <feImage result="lens"/>
        <feComposite in="lens" in2="neutral" operator="over" result="field"/>
        <feDisplacementMap in="SourceGraphic" in2="field" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
    </defs>`;
    filter = svg.querySelector('filter');
    map = svg.querySelector('feImage');
    map.setAttribute('href', canvas.toDataURL());
    footer.append(svg);
    return true;
  }

  function animate() {
    frame = undefined;
    strength += (targetStrength - strength) * .16;
    x += (targetX - x) * .22;
    y += (targetY - y) * .22;
    const radius = Math.min(124, Math.max(62, title.clientHeight * .56));
    map.setAttribute('x', x - radius);
    map.setAttribute('y', y - radius);
    map.setAttribute('width', radius * 2);
    map.setAttribute('height', radius * 2);
    filter.querySelector('feDisplacementMap').setAttribute('scale', strength * radius * .92);
    if (!targetStrength && strength < .012) {
      strength = 0;
      title.style.removeProperty('filter');
      return;
    }
    if (Math.abs(targetStrength - strength) > .006 || Math.hypot(targetX - x, targetY - y) > .3) schedule();
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(animate);
  }

  function trackPointer(event) {
    if (!motion.matches || event.pointerType === 'touch') return;
    if (!filter && !setupBulge()) return;
    const bounds = title.getBoundingClientRect();
    targetX = event.clientX - bounds.left;
    targetY = event.clientY - bounds.top;
    if (!targetStrength) {
      x = targetX;
      y = targetY;
      filter.setAttribute('width', bounds.width + 96);
      filter.setAttribute('height', bounds.height + 96);
      title.style.filter = 'url(#jf-title-bulge)';
    }
    targetStrength = 1;
    schedule();
  }

  function release() {
    targetStrength = 0;
    if (filter && strength) schedule();
    else title.style.removeProperty('filter');
  }

  title.addEventListener('pointerenter', trackPointer);
  title.addEventListener('pointermove', trackPointer);
  title.addEventListener('pointerleave', release);
  title.addEventListener('pointercancel', release);
  motion.addEventListener('change', () => {
    if (motion.matches) return;
    cancelAnimationFrame(frame);
    frame = undefined;
    targetStrength = strength = 0;
    title.style.removeProperty('filter');
  });
})();
