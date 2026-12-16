(() => {
	const layer = document.querySelector('.hero-image-trail');
	const gsap = window.gsap;
	if (!layer || !gsap) return;

	const hero = layer.parentElement;
	const motion = window.matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
	const projects = [...document.querySelectorAll('.editorial-project .editorial-image img')];
	const graphics = [...document.querySelectorAll('#graphic-design .artwork-card img')];
	const sources = Array.from({ length: Math.max(projects.length, graphics.length) }, (_, index) =>
		[projects[index], graphics[index]]
	).flat().filter(Boolean).map(image => image.currentSrc || image.src);
	if (!sources.length) return;

	let index = 0;
	let previous;
	let distance = 0;

	function preload(source) {
		const image = new Image();
		image.src = source;
	}

	async function dropImage(x, y, drift, floor) {
		const image = document.createElement('img');
		image.alt = '';
		image.src = sources[index];
		index = (index + 1) % sources.length;
		preload(sources[index]);
		try {
			await image.decode();
		} catch {
			return;
		}
		if (!motion.matches || layer.childElementCount >= 8) return;
		layer.append(image);

		const halfHeight = image.offsetHeight / 2;
		const rotation = gsap.utils.random(-14, 14);
		const landing = Math.max(y, floor - halfHeight);
		const bounce = Math.min(85, (landing - y) * .35);
		const remove = () => image.remove();

		// Follow the reference's pop, fall and bounce inside the hero boundary.
		gsap.timeline({ onComplete: remove, onInterrupt: remove })
			.set(image, { x, y, xPercent: -50, yPercent: -50, scale: 1.25, rotation })
			.to(image, { scale: 1, duration: .4, ease: 'elastic.out(1.4, .55)' })
			.to(image, { x: x + drift, y: landing, rotation: 0, duration: .42, ease: 'power2.in' }, '<')
			.to(image, { y: landing - bounce, rotation: rotation * .6, duration: .18, ease: 'power2.out' })
			.to(image, { x: x + drift * 1.5, y: floor + halfHeight, opacity: 0, duration: .28, ease: 'power2.in' });
	}

	hero.addEventListener('pointermove', event => {
		if (!motion.matches || event.pointerType !== 'mouse' || event.target.closest('.hero-scroll')) return;
		const bounds = hero.getBoundingClientRect();
		const x = event.clientX - bounds.left;
		const y = event.clientY - bounds.top;
		const step = gsap.utils.clamp(54, 145, bounds.width / 10);
		const deltaX = previous ? x - previous.x : 0;
		distance += previous ? Math.hypot(deltaX, y - previous.y) : step;
		previous = { x, y };
		if (distance < step || y > bounds.height - 40 || layer.childElementCount >= 8) return;

		distance = 0;
		dropImage(x, y, gsap.utils.clamp(-95, 95, deltaX * 2.5), bounds.height);
	}, { passive: true });

	hero.addEventListener('pointerleave', () => {
		previous = undefined;
		distance = 0;
	});

	motion.addEventListener('change', () => {
		if (motion.matches) {
			preload(sources[index]);
			return;
		}
		gsap.killTweensOf(layer.children);
		layer.replaceChildren();
	});
	if (motion.matches) preload(sources[0]);
})();
