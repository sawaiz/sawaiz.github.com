// Eight locally generated metronome clicks. Sound starts only on request.
(() => {
  const Audio = window.AudioContext || window.webkitAudioContext;
  const panel = document.querySelector('.clicks');
  if (!Audio || !panel) return;
  let context, output, active, end;
  function stop() {
    clearTimeout(end);
    output?.disconnect();
    active?.setAttribute('aria-pressed', 'false');
    active = null;
  }
  for (const button of panel.querySelectorAll('button')) {
    button.addEventListener('click', async () => {
      const wasPlaying = button === active;
      stop();
      if (wasPlaying) return;
      active = button;
      try {
        context ??= new Audio();
        await context.resume();
        if (button !== active) return;
        const period = 60 / Number(button.dataset.bpm);
        output = context.createGain();
        output.connect(context.destination);
        button.setAttribute('aria-pressed', 'true');
        const start = context.currentTime + 0.02;
        for (let i = 0; i < 8; i++) {
          const time = start + i * period;
          const tone = context.createOscillator(), envelope = context.createGain();
          tone.frequency.value = i % 4 === 0 ? 1050 : 740;
          envelope.gain.setValueAtTime(0, time);
          envelope.gain.linearRampToValueAtTime(.14, time + .003);
          envelope.gain.exponentialRampToValueAtTime(.0001, time + .08);
          tone.connect(envelope).connect(output);
          tone.start(time);
          tone.stop(time + .09);
        }
        end = setTimeout(stop, (7 * period + .15) * 1000);
      } catch {
        stop();
        panel.hidden = true;
      }
    });
  }
  window.addEventListener('pagehide', stop);
  panel.hidden = false;
})();

(() => {
  const search = document.querySelector('#find');
  const list = document.querySelector('#results');
  const counter = document.querySelector('#matches');
  const fold = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const entries = Array.from(list.children, row => ({
    row, name: fold(row.firstElementChild.textContent)
  }));
  function filter() {
    const query = fold(search.value);
    let matches = 0;
    for (const entry of entries) {
      entry.row.hidden = !entry.name.includes(query);
      if (!entry.row.hidden) matches++;
    }
    counter.textContent = matches ? matches + (matches === 1 ? ' credit' : ' credits') : 'No matches';
    list.scrollTop = 0;
  }
  search.hidden = false;
  document.querySelector('label[for=find]').hidden = false;
  search.addEventListener('input', filter);
  filter();
})();

document.querySelectorAll('.modes').forEach(toggles => {
  const buttons = toggles.querySelectorAll('button');
  for (const button of buttons) {
    button.addEventListener('click', () => {
      for (const item of buttons) {
        const selected = item === button;
        item.setAttribute('aria-pressed', String(selected));
        document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
      }
    });
  }
  toggles.hidden = false;
  buttons[0].click();
});

(() => {
  const box = document.querySelector('#record-search');
  if (!box) return;
  const list = document.querySelector('#records');
  const count = document.querySelector('#record-count');
  const fold = value => value.normalize('NFD').replace(/[\u0300-\u036f’']/g, '')
    .toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, ' ').trim();
  const records = Array.from(list.children, row => ({
    row, text: fold(Array.from(row.children, cell => cell.textContent).join(' '))
  }));
  box.hidden = false;
  box.labels[0].hidden = false;
  box.addEventListener('input', () => {
    const terms = fold(box.value).split(' ');
    let matches = 0;
    for (const {row, text} of records) {
      row.hidden = !terms.every(term => text.includes(term));
      if (!row.hidden) matches++;
    }
    count.textContent = matches ? matches + (matches === 1 ? ' release' : ' releases') : 'No matches';
    list.scrollTop = 0;
  });
})();
