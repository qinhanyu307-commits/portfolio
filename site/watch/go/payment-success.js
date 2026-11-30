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
    let startTimer;
    const update = () => {
      if (!visible || document.hidden || reducedMotion.matches) {
        clearTimeout(startTimer);
        startTimer = undefined;
        stage.classList.remove('is-playing');
        return;
      }
      if (startTimer !== undefined || stage.classList.contains('is-playing')) return;
      startTimer = setTimeout(() => {
        startTimer = undefined;
        stage.classList.add('is-playing');
      }, 10000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .35;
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
