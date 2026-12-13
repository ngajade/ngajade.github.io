(() => {
  const reel = document.querySelector('#graphic-design .artwork-reel-viewport');
  if (!reel) return;
  const track = reel.querySelector('.artwork-reel-track');
  const originals = [...track.querySelectorAll('.artwork-card')];
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false, hovering = false, touching = false, open = false;
  let pointerOpened = false, speed = 32;
  let drag, moved = false, timer, frame, previous, period = 0, offset = 0;

  // Bind the lightbox before adding the visual copies used for wrapping.
  const counter = document.createElement('div');
  counter.className = 'artwork-counter';
  counter.setAttribute('aria-live', 'polite');
  const number = n => String(n).padStart(2, '0');
  window.baguetteBox?.run('.tz-gallery', {
    buttons: true,
    captions: false,
    overlayBackgroundColor: '#141310',
    onChange(index, count) {
      const overlay = document.getElementById('baguetteBox-overlay');
      if (!overlay.contains(counter)) overlay.append(counter);
      counter.textContent = number(index + 1) + '  /  ' + number(count);
      overlay.querySelector('#previous-button').disabled = index === 0;
      overlay.querySelector('#next-button').disabled = index === count - 1;
    },
    afterShow() { open = true; sync(); },
    afterHide() {
      open = false;
      if (pointerOpened) rest();
      else sync();
    }
  });
  function appendCopy(link) {
    const copy = link.cloneNode(true);
    copy.removeAttribute('style');
    copy.tabIndex = -1;
    copy.setAttribute('aria-hidden', 'true');
    copy.addEventListener('click', event => {
      if (!window.baguetteBox || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      link.click();
    });
    track.append(copy);
    return copy;
  }
  const copies = originals.map(appendCopy);

  // Animate subpixels on the track. Hand the position back to native scrolling
  // before mouse, touch or keyboard interaction.
  function tick(now) {
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    offset = (offset + elapsed * speed / 1000) % period;
    track.style.transform = 'translate3d(' + -offset + 'px,0,0)';
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    const play = period && visible && !document.hidden && !reduced.matches &&
      !open && !hovering && !touching && !drag && !timer && !reel.matches(':focus-within');
    if (play && !frame) {
      offset = reel.scrollLeft % period;
      reel.scrollLeft = 0;
      track.style.transform = 'translate3d(' + -offset + 'px,0,0)';
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    } else if (!play && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      track.style.transform = '';
      reel.scrollLeft = offset;
    }
  }
  function measure() {
    speed = reel.clientWidth <= 640 ? 18 : 32;
    const next = copies[0].getBoundingClientRect().left - originals[0].getBoundingClientRect().left;
    // Keep a full viewport of artwork beyond the wrap point on wide screens.
    if (next) {
      const needed = Math.ceil((reel.clientWidth + 16) * originals.length / next);
      while (copies.length < needed) copies.push(appendCopy(originals[copies.length % originals.length]));
    }
    if (period && next) {
      if (frame) offset *= next / period;
      else reel.scrollLeft *= next / period;
    }
    period = next;
    sync();
  }
  const resize = new ResizeObserver(measure);
  resize.observe(track);
  resize.observe(reel);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(reel);
  document.addEventListener('visibilitychange', sync);
  reduced.addEventListener('change', sync);
  reel.addEventListener('keydown', () => { pointerOpened = false; });
  reel.addEventListener('focusin', sync);
  reel.addEventListener('focusout', () => queueMicrotask(sync));
  reel.addEventListener('pointerenter', e => {
    if (e.pointerType === 'mouse') { hovering = true; sync(); }
  });
  reel.addEventListener('pointerleave', () => { hovering = false; sync(); });

  function rest() {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timer = 0;
      // A tap can restore focus to the opener. Preserve keyboard focus only.
      if (pointerOpened && !open && reel.contains(document.activeElement)) {
        document.activeElement.blur();
      }
      sync();
    }, 1400);
    sync();
  }
  reel.addEventListener('touchstart', () => {
    pointerOpened = true;
    touching = true;
    moved = false;
    sync();
  }, {passive: true});
  function release() { touching = false; rest(); }
  reel.addEventListener('touchend', release, {passive: true});
  reel.addEventListener('touchcancel', release, {passive: true});
  reel.addEventListener('scroll', () => { if (timer) rest(); }, {passive: true});
  reel.addEventListener('dragstart', e => e.preventDefault());
  reel.addEventListener('pointerdown', e => {
    pointerOpened = true;
    if (e.pointerType !== 'mouse' || e.button !== 0) return;
    e.preventDefault();
    moved = false;
    drag = {x: e.clientX, scroll: reel.scrollLeft};
    sync();
  });
  window.addEventListener('pointermove', e => {
    if (!drag || !period) return;
    const dx = e.clientX - drag.x;
    if (!moved && Math.abs(dx) < 5) return;
    moved = true;
    reel.classList.add('is-dragging');
    reel.scrollLeft = ((drag.scroll - dx) % period + period) % period;
  });
  function finishDrag() {
    if (!drag) return;
    drag = null;
    reel.classList.remove('is-dragging');
    sync();
  }
  window.addEventListener('pointerup', finishDrag);
  window.addEventListener('pointercancel', finishDrag);
  window.addEventListener('blur', finishDrag);
  reel.addEventListener('click', e => {
    if (!moved || !e.detail) return;
    e.preventDefault();
    e.stopImmediatePropagation();
  }, true);
})();
