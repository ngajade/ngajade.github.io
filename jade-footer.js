(() => {
  const footer = document.querySelector('.jade-footer');
  if (!footer || !window.IntersectionObserver) return;
  const observer = new IntersectionObserver(([entry]) => {
    document.body.classList.toggle('footer-visible', entry.isIntersecting);
    if (entry.isIntersecting) footer.classList.add('jf-enter');
  });
  observer.observe(footer);
})();
