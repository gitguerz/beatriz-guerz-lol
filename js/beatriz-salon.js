// Beatriz Unisex Salon — Interactive Hair Goal Matcher, Tabbed Services, EN/ES & Verified Google Hours
(() => {
  const GOALS = {
    blowout: {
      en: {
        title: 'Wash & Silky Dominican Blowout',
        desc: 'Starts with a relaxing, tangle-free wash at the basin, followed by a smooth, bouncy blowout that holds even in Hudson Valley humidity.',
        tip: 'Tip: Mention your hair length & preferred heat level when you call 845-561-5611.'
      },
      es: {
        title: 'Lavado y Blowout Sedoso',
        desc: 'Comienza con un lavado suave sin jalones, seguido de un secado brillante y con movimiento que dura incluso con humedad.',
        tip: 'Consejo: Menciona el largo de tu cabello y nivel de calor al llamar al 845-561-5611.'
      },
      palette: [[0.85, 0.59, 1.00], [0.94, 0.79, 0.53], [0.98, 0.96, 0.99]]
    },
    curls: {
      en: {
        title: 'Natural Curls & Precision Trim',
        desc: 'Texture-friendly washes, deep moisture, and careful shaping with zero relaxer needed—we only trim what you ask for.',
        tip: 'Tip: Natural hair welcome every day we are open; ask about deep conditioning.'
      },
      es: {
        title: 'Rizos Naturales y Corte de Puntas',
        desc: 'Lavado delicado, hidratación profunda y forma natural sin necesidad de alisado—solo cortamos lo que pides.',
        tip: 'Consejo: Cabello natural bienvenido siempre; pregunta por tratamiento hidratante.'
      },
      palette: [[0.94, 0.79, 0.53], [0.76, 0.44, 0.92], [1.00, 0.95, 0.90]]
    },
    color: {
      en: {
        title: 'Color, Gloss & Hair-Health Treatments',
        desc: 'Rich color and restorative treatments focused on leaving your strands softer and stronger, never brittle.',
        tip: 'Tip: Share your recent color history before your wash so we pick the gentlest formula.'
      },
      es: {
        title: 'Color, Brillo y Tratamientos',
        desc: 'Coloración y tratamientos restauradores enfocados en dejar tu cabello más fuerte, suave y brillante.',
        tip: 'Consejo: Cuéntanos tu historial de color antes del lavado para elegir la fórmula ideal.'
      },
      palette: [[0.92, 0.42, 0.76], [0.94, 0.79, 0.53], [0.88, 0.72, 1.00]]
    },
    family: {
      en: {
        title: 'Unisex, Kids & Whole-Family Visits',
        desc: 'Patient, clean cuts and styling for women, men, and kids—generations of Newburgh regulars come through Suite 105.',
        tip: 'Tip: Saturday mornings open at 9:30 AM—call ahead to reserve your spot.'
      },
      es: {
        title: 'Cortes Unisex, Niños y Familia',
        desc: 'Cortes cuidados y peinados para mujeres, hombres y niños—familias enteras de Newburgh confían en Beatriz.',
        tip: 'Consejo: Los sábados abrimos a las 9:30 AM—llama con anticipación.'
      },
      palette: [[0.68, 0.54, 0.98], [0.95, 0.82, 0.56], [0.98, 0.96, 1.00]]
    }
  };

  let lang = 'en';
  let activeGoal = 'blowout';

  const goalButtons = [...document.querySelectorAll('[data-goal]')];
  const resTitle = document.getElementById('goal-res-title');
  const resDesc = document.getElementById('goal-res-desc');
  const resTip = document.getElementById('goal-res-tip');
  const langButtons = [...document.querySelectorAll('[data-lang-toggle]')];

  function renderGoal(goalKey, emitBurst) {
    activeGoal = goalKey;
    const item = GOALS[goalKey];
    if (!item) return;
    goalButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.goal === goalKey));
    });
    if (resTitle) resTitle.textContent = item[lang].title;
    if (resDesc) resDesc.textContent = item[lang].desc;
    if (resTip) resTip.textContent = item[lang].tip;
    if (emitBurst) {
      window.dispatchEvent(new CustomEvent('beatriz:burst', { detail: { palette: item.palette } }));
    }
  }

  goalButtons.forEach((btn) => {
    btn.addEventListener('click', () => renderGoal(btn.dataset.goal, true));
  });

  // WAI-ARIA Service Tabs
  const tabs = [...document.querySelectorAll('[role="tab"][data-wing]')];
  const panels = [...document.querySelectorAll('[role="tabpanel"][data-wing-panel]')];

  function activateWing(wingKey, focusTab) {
    tabs.forEach((tab) => {
      const active = tab.dataset.wing === wingKey;
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      if (active && focusTab) tab.focus();
    });
    panels.forEach((panel) => {
      panel.hidden = panel.dataset.wingPanel !== wingKey;
    });
    const palette = wingKey === 'care'
      ? [[0.94, 0.79, 0.53], [0.85, 0.45, 0.88], [0.99, 0.95, 0.98]]
      : [[0.85, 0.59, 1.00], [0.94, 0.79, 0.53], [0.98, 0.96, 1.00]];
    window.dispatchEvent(new CustomEvent('beatriz:burst', { detail: { palette } }));
  }

  tabs.forEach((tab, idx) => {
    tab.addEventListener('click', () => activateWing(tab.dataset.wing, false));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        e.preventDefault();
        const next = e.key === 'ArrowRight'
          ? (idx + 1) % tabs.length
          : (idx - 1 + tabs.length) % tabs.length;
        activateWing(tabs[next].dataset.wing, true);
      }
    });
  });

  // Live Newburgh, NY Hours Pill (Verified Google Maps: Mon-Wed 10-5:45, Thu 10-3, Fri Closed, Sat 9:30-5:45, Sun Closed)
  function updateHours() {
    const now = new Intl.DateTimeFormat('en-US', {
      timeZone: 'America/New_York',
      weekday: 'short',
      hour: 'numeric',
      minute: 'numeric',
      hourCycle: 'h23'
    }).formatToParts(new Date());
    const part = (t) => now.find((p) => p.type === t).value;
    const mins = +part('hour') * 60 + +part('minute');
    const day = part('weekday');
    const schedule = {
      Mon: [600, 1065],
      Tue: [600, 1065],
      Wed: [600, 1065],
      Thu: [600, 900],
      Sat: [570, 1065]
    };
    const hours = schedule[day];
    const isOpen = Boolean(hours && mins >= hours[0] && mins < hours[1]);

    const pill = document.getElementById('status-pill');
    const pillText = document.getElementById('status-text');
    if (pill && pillText) {
      pill.dataset.state = isOpen ? 'open' : 'closed';
      if (lang === 'es') {
        pillText.textContent = isOpen ? 'Abierto ahora' : 'Cerrado ahora';
      } else {
        pillText.textContent = isOpen ? 'Open now' : 'Closed now';
      }
    }
  }

  // One-Tap EN / ES Switcher
  function applyLang(nextLang) {
    lang = nextLang;
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-en][data-es]').forEach((el) => {
      el.textContent = el.dataset[lang];
    });
    langButtons.forEach((btn) => {
      btn.setAttribute('aria-pressed', String(lang === 'es'));
      btn.textContent = lang === 'es' ? 'English' : 'Español';
    });
    renderGoal(activeGoal, false);
    updateHours();
    window.dispatchEvent(new CustomEvent('beatriz:lang', { detail: { lang } }));
  }

  langButtons.forEach((btn) => {
    btn.addEventListener('click', () => applyLang(lang === 'en' ? 'es' : 'en'));
  });

  renderGoal(activeGoal, false);
  updateHours();
})();
