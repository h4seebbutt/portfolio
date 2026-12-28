/* ==========================================================================
   CINEMATIC VS CODE INTRO — COLLISION-FREE POP-IN EDITION
   Goes directly into the portfolio after the glitch scramble.
   ========================================================================== */

const QUOTES = [
  { lang: 'PYTHON',     file: 'ship.py',    code: 'while alive: ship()  # still shipping' },
  { lang: 'RUST',       file: 'build.rs',   code: 'panic!("but we build anyway");' },
  { lang: 'C++',        file: 'grind.cpp',  code: 'if (motivation == 0) { discipline++; }' },
  { lang: 'JAVASCRIPT', file: 'dreams.js',  code: 'await sleep(0); // dreams.compile()' },
  { lang: 'SQL',        file: 'focus.sql',  code: 'DELETE FROM doubts WHERE ambition > 0;' },
  { lang: 'C++',        file: 'loop.cpp',   code: 'if (failure) {\n    retry();\n} else {\n    succeed();\n}' },
];

const TYPING_SPEED     = 30;               // Base ms per char (all cards type together)
const CARD_STAGGER     = 130;              // Pop-in stagger between each card
const HOLD_ALL_VISIBLE = 1500;             // Pause with all 6 snippets visible
const GLITCH_DURATION  = 420;              // RGB-split + shake + scramble duration
const ACCENT_COLOR     = '';               // Leave '' to inherit --accent from style.css
const SESSION_KEY      = 'hb-intro-played';

/* ==========================================================================
   IMPLEMENTATION (no external dependencies)
   ========================================================================== */

(function () {
  'use strict';

  const root = document.documentElement;
  const overlay = document.getElementById('intro-overlay');
  if (!overlay) return;

  // Respect sessionStorage guard — bail out immediately if already played
  let alreadyPlayed = false;
  try {
    alreadyPlayed = sessionStorage.getItem(SESSION_KEY) === '1';
  } catch (e) {}

  if (alreadyPlayed) {
    root.classList.remove('intro-active');
    overlay.remove();
    return;
  }

  root.classList.add('intro-active');

  // Apply ACCENT_COLOR override if set, otherwise inherit --accent from style.css
  const computedAccent = ACCENT_COLOR
    ? ACCENT_COLOR
    : getComputedStyle(root).getPropertyValue('--accent').trim() || '#FF3B2F';
  const introAccent = ACCENT_COLOR || (computedAccent.toUpperCase() === '#C80000' ? '#FF3B2F' : computedAccent);
  overlay.style.setProperty('--intro-accent', introAccent);

  const field   = document.getElementById('intro-field');
  const skipBtn = document.getElementById('intro-skip');

  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const GLITCH_CHARS = '!<>-_\\/[]{}=+*^?#01ABCDEFXYZ';
  let cancelled = false;
  let finished = false;
  const timers = new Set();

  function wait(ms) {
    return new Promise((resolve) => {
      if (cancelled) return resolve();
      const id = setTimeout(() => {
        timers.delete(id);
        resolve();
      }, ms);
      timers.add(id);
    });
  }

  function clearAllTimers() {
    timers.forEach((id) => clearTimeout(id));
    timers.clear();
  }

  function randomChar() {
    return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
  }

  function shuffle(list) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  /* ------------------------------------------------------------------------
     VS CODE DARK+ SYNTAX HIGHLIGHTER (safe escaping)
     ------------------------------------------------------------------------ */
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  const CONTROL_KW = new Set(['while', 'if', 'else', 'for', 'return', 'await', 'async']);
  const DECL_KW    = new Set(['DELETE', 'FROM', 'WHERE', 'SELECT', 'INSERT', 'UPDATE', 'AND', 'OR', 'const', 'let', 'var', 'fn', 'mut', 'pub', 'true', 'false']);

  function highlightCode(text, lang) {
    const pattern = /(\/\/.*$|#.*$|"(?:\\.|[^"])*"|'(?:\\.|[^'])*'|\b\d+\b|\b[A-Za-z_][A-Za-z0-9_]*!?|\+\+|--|==|!=|<=|>=|[(){};:.,>])/gm;
    let result = '';
    let lastIndex = 0;
    let match;

    while ((match = pattern.exec(text)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(text.slice(lastIndex, match.index));
      }

      const token = match[0];
      let cls = '';

      if (token.startsWith('//') || (lang === 'PYTHON' && token.startsWith('#'))) {
        cls = 'tok-com';
      } else if (token.startsWith('"') || token.startsWith("'")) {
        cls = 'tok-str';
      } else if (/^\d+$/.test(token)) {
        cls = 'tok-num';
      } else if (token.endsWith('!')) {
        cls = 'tok-fn';
      } else if (CONTROL_KW.has(token)) {
        cls = 'tok-ctl';
      } else if (DECL_KW.has(token)) {
        cls = 'tok-kw';
      } else if (text[match.index + token.length] === '(') {
        cls = 'tok-fn';
      } else if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(token)) {
        cls = 'tok-id';
      } else if (/^[+\-=!<>(){};:.,]+$/.test(token)) {
        cls = 'tok-op';
      }

      const safe = escapeHtml(token);
      result += cls ? `<span class="${cls}">${safe}</span>` : safe;
      lastIndex = pattern.lastIndex;
    }

    if (lastIndex < text.length) {
      result += escapeHtml(text.slice(lastIndex));
    }

    return result;
  }

  /* ------------------------------------------------------------------------
     BUILD & ANIMATE ALL 6 VS CODE CARDS (ZERO OVERLAP)
     ------------------------------------------------------------------------ */
  function buildCards(quotes) {
    field.innerHTML = '';
    return quotes.map((quote, idx) => {
      const card = document.createElement('div');
      card.className = `vsc-card vsc-slot-${idx % 6}`;
      card.setAttribute('data-lang', quote.lang);

      const lineCount = quote.code.split('\n').length;
      const startLn = lineCount > 1 ? 1 : 1 + Math.floor(Math.random() * 40);
      const lineNumbers = Array.from({ length: lineCount }, (_, i) => startLn + i).join('\n');

      card.innerHTML =
        `<div class="vsc-card__tabbar">` +
          `<span class="vsc-card__file"><span class="vsc-card__dot" aria-hidden="true"></span>${escapeHtml(quote.file || 'index.txt')}</span>` +
          `<span class="vsc-card__lang">${escapeHtml(quote.lang)}</span>` +
        `</div>` +
        `<div class="vsc-card__body">` +
          `<span class="vsc-card__ln" aria-hidden="true">${lineNumbers}</span>` +
          `<code class="vsc-card__code" data-glitch=""><span class="vsc-card__text"></span><span class="intro-cursor" aria-hidden="true"></span></code>` +
        `</div>`;

      field.appendChild(card);

      return {
        quote,
        card,
        codeEl: card.querySelector('.vsc-card__code'),
        textEl: card.querySelector('.vsc-card__text'),
      };
    });
  }

  async function animateCard(item, startDelay) {
    await wait(startDelay);
    if (cancelled) return;
    item.card.classList.add('is-in');

    const text = item.quote.code;
    for (let i = 1; i <= text.length; i++) {
      if (cancelled) return;
      item.textEl.innerHTML = highlightCode(text.slice(0, i), item.quote.lang);
      const jitter = 0.55 + Math.random() * 0.9;
      await wait(Math.round(TYPING_SPEED * jitter));
    }
  }

  async function runSimultaneousGlitch(items) {
    if (cancelled) return;
    field.classList.add('is-glitching');
    const step = 45;
    const frames = Math.ceil(GLITCH_DURATION / step);

    for (let f = 0; f < frames; f++) {
      if (cancelled) return;
      items.forEach((item) => {
        const len = item.quote.code.length;
        let scrambled = '';
        for (let i = 0; i < len; i++) {
          const ch = item.quote.code[i];
          scrambled += (ch === ' ' || ch === '\n') ? ch : randomChar();
        }
        item.codeEl.setAttribute('data-glitch', scrambled);
        item.textEl.textContent = scrambled;
      });
      await wait(step);
    }

    field.classList.remove('is-glitching');
  }

  /* ------------------------------------------------------------------------
     FINISH & REVEAL PORTFOLIO DIRECTLY
     ------------------------------------------------------------------------ */
  function finishIntro(viaFade) {
    if (finished) return;
    finished = true;
    cancelled = true;
    clearAllTimers();
    document.removeEventListener('keydown', onKeyDown);

    try {
      sessionStorage.setItem(SESSION_KEY, '1');
    } catch (e) {}

    overlay.classList.add(viaFade ? 'is-leaving-fade' : 'is-leaving');
    root.classList.remove('intro-active');
    root.classList.add('intro-revealing');

    setTimeout(() => {
      overlay.remove();
    }, viaFade ? 460 : 760);

    setTimeout(() => {
      root.classList.remove('intro-revealing');
    }, 1250);
  }

  function onKeyDown(event) {
    if (event.key === 'Escape') {
      finishIntro(prefersReduced);
    }
  }

  if (skipBtn) {
    skipBtn.addEventListener('click', () => finishIntro(prefersReduced));
  }
  document.addEventListener('keydown', onKeyDown);

  /* ------------------------------------------------------------------------
     MAIN SEQUENCE: 6 VS CODE CARDS -> GLITCH -> PORTFOLIO
     ------------------------------------------------------------------------ */
  async function runSequence() {
    const shuffled = shuffle(QUOTES);
    const items = buildCards(shuffled);

    if (prefersReduced) {
      items.forEach((item) => {
        item.textEl.innerHTML = highlightCode(item.quote.code, item.quote.lang);
        item.card.classList.add('is-in');
      });
      await wait(1200);
      finishIntro(true);
      return;
    }

    await Promise.all(items.map((item, idx) => animateCard(item, idx * CARD_STAGGER)));
    if (cancelled) return;

    await wait(HOLD_ALL_VISIBLE);
    if (cancelled) return;

    await runSimultaneousGlitch(items);
    if (cancelled) return;

    finishIntro(false);
  }

  runSequence();
})();
