(() => {
  const links = [...document.querySelectorAll('a[data-view], .gallery a')];
  if (!links.length || !window.HTMLDialogElement) return;
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label', 'Photograph viewer');
  dialog.innerHTML = '<form method="dialog"><span class="count"></span><button aria-label="Close viewer" autofocus>Close ×</button></form><img alt=""><div class="bottom"><button aria-label="Previous photograph">←</button><span class="label" aria-live="polite"></span><button aria-label="Next photograph">→</button></div>';
  document.body.append(dialog);
  const image = dialog.querySelector('img');
  let active = 0;
  let origin;
  function show(n) {
    active = (n + links.length) % links.length;
    const link = links[active];
    image.alt = link.querySelector('img').alt;
    image.src = link.href;
    dialog.querySelector('.label').textContent = link.nextElementSibling?.textContent || image.alt;
    dialog.querySelector('.count').textContent = (active + 1) + ' / ' + links.length;
  }
  links.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    origin = link;
    show(index);
    dialog.showModal();
  }));
  const [prev, next] = dialog.querySelectorAll('.bottom button');
  prev.onclick = () => show(active - 1);
  next.onclick = () => show(active + 1);
  prev.hidden = next.hidden = links.length < 2;
  dialog.onkeydown = event => {
    if (event.key === 'ArrowRight') next.click();
    if (event.key === 'ArrowLeft') prev.click();
  };
  let touch;
  image.ontouchstart = event => { touch = event.touches.length === 1 ? event.touches[0] : null; };
  image.ontouchend = event => {
    if (!touch || event.touches.length || window.visualViewport?.scale > 1) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy) * 2)) show(active + (dx < 0 ? 1 : -1));
  };
  dialog.onclose = () => { image.removeAttribute('src'); origin?.focus({preventScroll:true}); };
})();
