(() => {
  const key = 'job-radar-ph-theme';
  const root = document.documentElement;
  let savedTheme;
  try { savedTheme = localStorage.getItem(key); } catch {}
  root.dataset.theme = savedTheme === 'light' ? 'light' : 'dark';

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.getElementById('theme-toggle');

    function applyTheme(theme) {
      root.dataset.theme = theme;
      const dark = theme === 'dark';
      const dm = window.__gateworkDomainMeta || {
        darkWord: 'ARISE',
        lightWord: 'RULER',
        darkDomain: 'Shadow Monarch Domain',
        lightDomain: "Ruler's Radiance",
      };
      const starsEl = toggle.querySelector('.theme-stars');
      const cloudsEl = toggle.querySelector('.theme-clouds');
      if (starsEl) starsEl.textContent = dm.darkWord || 'ARISE';
      if (cloudsEl) cloudsEl.textContent = dm.lightWord || 'RULER';
      toggle.setAttribute('aria-pressed', String(dark));
      toggle.setAttribute('aria-label', dark ? `${dm.darkWord} · ${dm.darkDomain} (Dark mode)` : `${dm.lightWord} · ${dm.lightDomain} (Light mode)`);
      toggle.title = dark
        ? `⚡ ${dm.darkWord} — ${dm.darkDomain} active (click for ${dm.lightDomain} Light mode)`
        : `✦ ${dm.lightWord} — ${dm.lightDomain} active (click for ${dm.darkDomain} Dark mode)`;
    }
    window.__refreshGateworkThemeToggle = () => applyTheme(root.dataset.theme || 'dark');

    function setTheme(theme, { silent = false } = {}) {
      const next = theme === 'light' ? 'light' : 'dark';
      root.classList.add('theme-animated');
      applyTheme(next);
      try { localStorage.setItem(key, next); } catch {}
      if (!silent) {
        window.dispatchEvent(new CustomEvent('job-radar-theme-change', { detail: { theme: next } }));
      }
    }

    window.setJobRadarTheme = setTheme;

    applyTheme(root.dataset.theme);
    toggle.disabled = false;
    toggle.addEventListener('click', () => {
      setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark');
    });

    window.addEventListener('storage', event => {
      if (event.key !== key && event.key !== null) return;
      root.classList.add('theme-animated');
      applyTheme(event.newValue === 'light' ? 'light' : 'dark');
    });
  }, { once: true });
})();
