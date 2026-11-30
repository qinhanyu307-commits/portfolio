(() => {
  const part = document.getElementById('part-4');
  const template = document.getElementById('payment-success-art');
  const art = part?.querySelector('img');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  if (!art || !template) return;

  async function mount() {
    await art.decode();
    const stage = template.content.firstElementChild.cloneNode(true);
    const canvas = document.createElement('canvas');
    canvas.width = 460;
    canvas.height = 113;
    const context = canvas.getContext('2d');
    if (!context) return;
    context.drawImage(art, 388, 10498, 460, 113, 0, 0, 460, 113);

    const mascot = stage.querySelector('image');
    mascot.setAttribute('href', canvas.toDataURL());
    part.append(stage);

    let visible = false;
    const update = () => {
      stage.classList.toggle('is-playing', visible && !document.hidden && !reducedMotion.matches);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    }, {threshold: .35});
    observer.observe(stage);
    document.addEventListener('visibilitychange', update);
    reducedMotion.addEventListener('change', update);
  }

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) return;
    observer.disconnect();
    mount().catch(() => {});
  }, {rootMargin: '800px'});
  observer.observe(part);
})();
