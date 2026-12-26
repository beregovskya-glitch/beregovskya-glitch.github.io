/* Учебные варианты отложенной загрузки изображений для карточек услуг. */
document.addEventListener('DOMContentLoaded', () => {
  const mode = document.body.dataset.lazyMode;
  const images = Array.from(document.querySelectorAll('.demo-service-card img[data-src]'));
  const reveal = image => {
    if (image.dataset.loaded === 'true') return;
    image.dataset.loaded = 'true';
    image.src = image.dataset.src;
    const finish = () => {
      image.classList.add('loaded');
      image.closest('.demo-service-card__image')?.classList.add('loaded');
    };
    image.addEventListener('load', finish, { once: true });
    image.addEventListener('error', finish, { once: true });
    if (image.complete) finish();
  };

  if (mode === 'native') {
    images.forEach(image => {
      image.loading = 'lazy';
      reveal(image);
    });
    return;
  }

  if (!('IntersectionObserver' in window)) {
    images.forEach(reveal);
    return;
  }

  const rootMargin = mode === 'skeleton' ? '200px 0px' : '150px 0px';
  const observer = new IntersectionObserver((entries, activeObserver) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      reveal(entry.target);
      activeObserver.unobserve(entry.target);
    });
  }, { rootMargin, threshold: 0.01 });
  images.forEach(image => observer.observe(image));
});
