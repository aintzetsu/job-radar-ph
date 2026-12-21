export function bindMapFullscreen(root, chartFrame, summary, open) {
  const dialog = document.createElement('dialog');
  dialog.className = 'world-radar-fullscreen';
  dialog.setAttribute('aria-label', 'World Radar fullscreen');
  const bar = document.createElement('header');
  bar.className = 'world-radar-theater-bar';
  const title = document.createElement('strong');
  title.textContent = 'World Radar';
  const close = document.createElement('button');
  close.type = 'button';
  close.textContent = 'Close map';
  bar.append(title, close);
  const layout = document.createElement('div');
  layout.className = 'world-radar-theater-layout';
  const drawer = document.createElement('section');
  drawer.className = 'world-radar-theater-drawer';
  drawer.setAttribute('aria-label', 'Selected location jobs');
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'world-radar-theater-drawer-toggle';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.textContent = 'Show selected jobs';
  drawer.append(toggle);
  layout.append(drawer);
  dialog.append(bar, layout);
  root.append(dialog);

  function setDrawer(expanded) {
    drawer.dataset.expanded = String(expanded);
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.textContent = expanded ? 'Collapse jobs' : 'Show selected jobs';
  }

  function restore(restoreFocus) {
    if (!chartFrame.parentElement?.closest('.world-radar-fullscreen')) return;
    root.prepend(chartFrame, summary);
    root.style.minHeight = '';
    open.hidden = false;
    if (restoreFocus) open.focus({ preventScroll: true });
  }

  function exit(restoreFocus = true) {
    if (!dialog.open) return;
    dialog.close();
    restore(restoreFocus);
  }

  open.addEventListener('click', () => {
    if (dialog.open) return;
    root.style.minHeight = `${root.getBoundingClientRect().height}px`;
    layout.prepend(chartFrame);
    drawer.append(summary);
    open.hidden = true;
    setDrawer(false);
    dialog.showModal();
    close.focus();
  });
  close.addEventListener('click', () => exit());
  dialog.addEventListener('close', () => { if (!dialog.open) restore(true); });
  toggle.addEventListener('click', () => setDrawer(drawer.dataset.expanded !== 'true'));
  return { exit, revealJobs() { if (dialog.open) setDrawer(true); } };
}
