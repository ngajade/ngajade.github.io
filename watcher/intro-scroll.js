// Title rotation adapted from Codrops OnScrollTypographyAnimations Set 2, effect 19.
// See vendor/OnScrollTypographyAnimations-LICENSE.txt.
async function initIntroScroll() {
  await document.fonts.ready;
  if (!window.gsap || !window.SplitText || !window.ScrollTrigger) return;
  gsap.registerPlugin(SplitText, ScrollTrigger);
  gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
    const cover = document.querySelector('.cover');
    gsap.fromTo(cover.querySelector('img'), {yPercent:0}, {
      yPercent:() => matchMedia('(max-width: 760px)').matches ? 14 : 23,
      ease:'none',
      scrollTrigger:{
        trigger:cover, start:'top top', end:'bottom top',
        scrub:true, invalidateOnRefresh:true
      }
    });

    const title = document.querySelector('.project-header h1');
    const description = document.querySelector('.project-description');
    const characters = SplitText.create(title, {type:'chars'});
    gsap.fromTo(characters.chars, {
      opacity:0, rotationX:-82, z:-110, transformOrigin:'50% 0%'
    }, {
      opacity:1, rotationX:0, z:0, stagger:.07, ease:'power1.out',
      scrollTrigger:{trigger:title, start:'top 94%', end:'center 58%', scrub:.35}
    });

    const lines = SplitText.create(description, {
      type:'lines',
      mask:'lines',
      autoSplit:true,
      onSplit(split) {
        return gsap.fromTo(split.lines, {yPercent:64, opacity:.06}, {
          yPercent:0, opacity:1, stagger:{amount:.65}, ease:'power1.out',
          scrollTrigger:{trigger:description, start:'top 94%', end:'center 57%', scrub:.35}
        });
      }
    });
    const summary = document.querySelector('.project-summary');
    gsap.fromTo(summary.children, {y:14, opacity:0}, {
      y:0, opacity:1, stagger:.12, ease:'power1.out',
      scrollTrigger:{trigger:summary, start:'top 94%', end:'center 65%', scrub:.35}
    });

    for (const card of document.querySelectorAll('.gallery-grid .screen-card')) {
      const media = card.querySelector('.screen-media');
      const image = media.querySelector('img');
      const caption = card.querySelector('figcaption');
      if (image) {
        gsap.from(image, {
          scale:1.15, duration:1.4, ease:'power3.out', clearProps:'transform',
          scrollTrigger:{trigger:media, start:'clamp(top 90%)', once:true}
        });
      }
      if (caption) {
        gsap.from(caption, {
          opacity:0, y:20, duration:.8, ease:'power3.out', clearProps:'transform,opacity',
          scrollTrigger:{trigger:caption, start:'clamp(top 90%)', once:true}
        });
      }
    }

    return () => {
      characters.revert();
      lines.revert();
    };
  });
}

initIntroScroll();
