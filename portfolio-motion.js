(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger);
  const intro = document.querySelector('#sec7 .editorial-heading');
  const lines = '.motion-mask > span';
  const media = gsap.matchMedia();

  media.add('(prefers-reduced-motion: no-preference)', () => {
    const reset = 'transform,opacity';

    function reveal(target, start, motion, trigger = target) {
      gsap.from(target, {
        ease: 'power3.out', clearProps: reset, ...motion,
        scrollTrigger: {trigger, start: 'clamp(top ' + start + ')', once: true}
      });
    }

    const rise = {opacity: 0, y: 20, duration: .8};
    reveal(intro.querySelector('.editorial-eyebrow'), '90%', {opacity: 0, y: 16, duration: .6});
    document.querySelectorAll('#sec7 .editorial-heading h2').forEach(title => {
      reveal(title.querySelectorAll(lines), '85%', {
        yPercent: 105, opacity: 0, duration: .9, stagger: .1, ease: 'power4.out'
      }, title);
    });
    reveal(intro.lastElementChild, '90%', rise);

    document.querySelectorAll('#sec7 .editorial-project').forEach(card => {
      const zoom = card.querySelector('.project-zoom');
      if (zoom) reveal(zoom, '90%', {scale: 1.15, duration: 1.4}, zoom.parentElement);
      reveal(card.querySelector('.editorial-caption'), '90%', rise);
    });

    const graphic = document.querySelector('#graphic-design');
    const reel = graphic.querySelector('.artwork-reel-viewport');
    reveal(graphic.querySelector('.graphic-design-title'), '88%',
      {y: 24, opacity: 0, duration: .85, ease: 'power4.out'}, graphic.querySelector('.artwork-reel-heading'));
    reveal(graphic.querySelector('.dec'), '88%', {opacity: 0, duration: .55});
    // Animate cards vertically, leaving the track and image free to move independently.
    reveal(reel.querySelectorAll('.artwork-card'), '92%', {
      y: 32, opacity: 0, duration: .85, stagger: {each: .075, from: 'start'},
      ease: 'power3.out'
    }, reel);
    reveal(document.querySelectorAll('#footer .ft-col, #footer .ft-b'), '95%',
      {...rise, stagger: .08}, document.querySelector('#footer'));
  });
  document.fonts.ready.then(() => ScrollTrigger.refresh());
  window.addEventListener('pageshow', e => { if (e.persisted) ScrollTrigger.refresh(); });
})();
