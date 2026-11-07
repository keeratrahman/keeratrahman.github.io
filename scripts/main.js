/* ==========================================================================
   Keerat Rahman — personal site interactivity
   Vanilla JS, no dependencies, no build step.
   ========================================================================== */
(function () {
  'use strict';

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  const escapeHTML = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- Theme ---------- */
  const themeListeners = [];
  function setTheme(theme) {
    root.setAttribute('data-theme', theme);
    try { localStorage.setItem('theme', theme); } catch (e) { /* storage blocked */ }
    themeListeners.forEach((fn) => fn(theme));
  }
  $('#theme-toggle').addEventListener('click', () => {
    setTheme(root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
  });

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('is-on'), 2200);
  }

  /* ---------- Nav: scrolled state, progress bar, scroll-spy, mobile menu ---------- */
  const nav = $('.nav');
  const progress = $('.scroll-progress');
  const navLinks = $$('.nav__links a[href^="#"]');
  const burger = $('#nav-burger');
  const menu = $('#nav-links');

  function onScroll() {
    const y = window.scrollY;
    nav.classList.toggle('is-scrolled', y > 10);
    const max = document.documentElement.scrollHeight - window.innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const spy = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = entry.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      });
    },
    { rootMargin: '-45% 0px -50% 0px' }
  );
  ['hero', 'about', 'experience', 'projects', 'skills', 'terminal', 'contact'].forEach((id) => {
    const el = document.getElementById(id);
    if (el) spy.observe(el);
  });

  function closeMenu() {
    menu.classList.remove('is-open');
    burger.setAttribute('aria-expanded', 'false');
  }
  burger.addEventListener('click', () => {
    const open = !menu.classList.contains('is-open');
    menu.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  navLinks.forEach((a) => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- Reveal on scroll (with sibling stagger) ---------- */
  const revealEls = $$('.reveal');
  revealEls.forEach((el) => {
    const siblings = Array.from(el.parentElement.children).filter((c) => c.classList.contains('reveal'));
    const i = siblings.indexOf(el);
    if (i > 0) el.style.setProperty('--d', `${Math.min(i * 0.08, 0.4)}s`);
  });
  if ('IntersectionObserver' in window && !reduceMotion) {
    const revealer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            revealer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => revealer.observe(el));
  } else {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  }

  /* ---------- Animated counters ---------- */
  function animateCount(el) {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const suffix = el.dataset.suffix || '';
    const format = (v) => v.toFixed(decimals) + suffix;
    if (reduceMotion) { el.textContent = format(target); return; }
    const duration = 1600;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format(target * eased);
      if (t < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const counterObs = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          counterObs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.6 }
  );
  $$('[data-count]').forEach((el) => counterObs.observe(el));

  /* ---------- Typing effect ---------- */
  (function typing() {
    const el = $('#typed');
    if (!el) return;
    const phrases = [
      'secure systems.',
      'identity & access management.',
      'ML-powered threat detection.',
      'detection engineering.',
      'full-stack engineering tools.',
    ];
    if (reduceMotion) { el.textContent = phrases[0]; return; }
    let p = 0, i = phrases[0].length, deleting = true;
    el.textContent = phrases[0];
    function tick() {
      const word = phrases[p];
      if (deleting) {
        i--;
        el.textContent = word.slice(0, i);
        if (i === 0) { deleting = false; p = (p + 1) % phrases.length; }
        setTimeout(tick, 32);
      } else {
        const next = phrases[p];
        i++;
        el.textContent = next.slice(0, i);
        if (i === next.length) { deleting = true; setTimeout(tick, 2000); }
        else setTimeout(tick, 55 + Math.random() * 45);
      }
    }
    setTimeout(tick, 2200);
  })();

  /* ---------- Cursor glow + card spotlight ---------- */
  if (finePointer) {
    const glow = $('.cursor-glow');
    let gx = 0, gy = 0, raf = null;
    window.addEventListener('pointermove', (e) => {
      gx = e.clientX; gy = e.clientY;
      glow.classList.add('is-on');
      if (!raf) raf = requestAnimationFrame(() => {
        glow.style.transform = `translate(${gx - 260}px, ${gy - 260}px)`;
        raf = null;
      });
    }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('is-on'));

    document.addEventListener('pointermove', (e) => {
      const card = e.target.closest && e.target.closest('.spotlight');
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty('--mx', `${e.clientX - r.left}px`);
      card.style.setProperty('--my', `${e.clientY - r.top}px`);
    }, { passive: true });
  }

  /* ---------- 3D tilt ---------- */
  if (finePointer && !reduceMotion) {
    $$('.tilt').forEach((el) => {
      const max = el.classList.contains('portrait') ? 8 : 4;
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transition = 'transform 0.08s linear';
        el.style.transform = `perspective(900px) rotateX(${(-y * max).toFixed(2)}deg) rotateY(${(x * max).toFixed(2)}deg) translateY(-3px)`;
      });
      el.addEventListener('pointerleave', () => {
        el.style.transition = 'transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)';
        el.style.transform = '';
      });
    });
  }

  /* ---------- Hero particle network ---------- */
  (function particles() {
    const canvas = $('#hero-canvas');
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    const hero = $('#hero');
    let w, h, dpr, pts = [], running = true, rgb = '34, 211, 238';
    const mouse = { x: -9999, y: -9999 };
    const LINK = 130;

    function readColor() {
      rgb = getComputedStyle(root).getPropertyValue('--particle').trim() || rgb;
    }
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = hero.clientWidth; h = hero.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(110, Math.floor((w * h) / 14000));
      pts = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6,
      }));
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (!reduceMotion) {
          // gentle repulsion from cursor
          const mdx = p.x - mouse.x, mdy = p.y - mouse.y;
          const md = Math.hypot(mdx, mdy);
          if (md < 120 && md > 0) { p.x += (mdx / md) * 0.8; p.y += (mdy / md) * 0.8; }
          p.x += p.vx; p.y += p.vy;
          if (p.x < 0 || p.x > w) p.vx *= -1;
          if (p.y < 0 || p.y > h) p.vy *= -1;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${rgb}, 0.7)`;
        ctx.fill();
        for (let j = i + 1; j < pts.length; j++) {
          const q = pts[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < LINK) {
            ctx.strokeStyle = `rgba(${rgb}, ${0.18 * (1 - d / LINK)})`;
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        const dm = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        if (dm < 180) {
          ctx.strokeStyle = `rgba(${rgb}, ${0.45 * (1 - dm / 180)})`;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }
    }
    function loop() {
      if (!running) return;
      draw();
      requestAnimationFrame(loop);
    }

    readColor();
    resize();
    themeListeners.push(() => { readColor(); if (reduceMotion) draw(); });
    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => { resize(); if (reduceMotion) draw(); }, 150);
    });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

    if (reduceMotion) { draw(); return; }
    // Pause when the hero is off-screen or the tab is hidden, to save battery.
    let visible = true;
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      const shouldRun = visible && !document.hidden;
      if (shouldRun && !running) { running = true; loop(); } else if (!shouldRun) running = false;
    }).observe(hero);
    document.addEventListener('visibilitychange', () => {
      const shouldRun = visible && !document.hidden;
      if (shouldRun && !running) { running = true; loop(); } else if (!shouldRun) running = false;
    });
    loop();
  })();

  /* ---------- Projects: filters, skill links, modal ---------- */
  const projects = $$('.project');
  const tagsOf = (el) => $$('.tags li', el).map((li) => li.textContent.trim().toLowerCase());
  const projectTags = new Map(projects.map((p) => [p, tagsOf(p)]));
  const catsOf = (el) => (el.dataset.category || '').split(/\s+/);
  let activeCategory = 'all';
  let activeSkill = null; // { label, keys: [] }

  function matches(p) {
    const catOk = activeCategory === 'all' || catsOf(p).includes(activeCategory);
    const skillOk = !activeSkill || activeSkill.keys.some((k) => projectTags.get(p).includes(k));
    return catOk && skillOk;
  }

  function applyFilters() {
    let shown = 0;
    projects.forEach((p) => {
      const show = matches(p);
      const wasHidden = p.classList.contains('is-hidden');
      p.classList.toggle('is-hidden', !show);
      if (show) {
        shown++;
        if (wasHidden && !reduceMotion) {
          p.classList.remove('is-entering');
          void p.offsetWidth; // restart animation
          p.classList.add('is-entering');
        }
      }
    });
    $('#projects-empty').hidden = shown > 0;
    $$('.filter').forEach((b) => {
      const isActive = b.dataset.filter === activeCategory;
      b.classList.toggle('is-active', isActive);
      b.setAttribute('aria-pressed', String(isActive));
    });
    const note = $('#skill-filter-note');
    note.hidden = !activeSkill;
    if (activeSkill) $('#skill-filter-name').textContent = activeSkill.label;
  }

  // category counts
  $$('.filter').forEach((btn) => {
    const f = btn.dataset.filter;
    const n = f === 'all' ? projects.length : projects.filter((p) => catsOf(p).includes(f)).length;
    $('.filter__count', btn).textContent = n;
    btn.addEventListener('click', () => { activeCategory = f; applyFilters(); });
  });

  // skill chips → filter projects
  $$('.chip').forEach((chip) => {
    const keys = (chip.dataset.skill || '').split('|').map((k) => k.trim().toLowerCase()).filter(Boolean);
    const count = keys.length ? projects.filter((p) => keys.some((k) => projectTags.get(p).includes(k))).length : 0;
    if (count > 0) {
      chip.classList.add('is-linked');
      chip.dataset.count = count;
      chip.title = `See ${count} project${count > 1 ? 's' : ''} using ${chip.textContent.trim()}`;
      chip.addEventListener('click', () => {
        activeSkill = { label: chip.textContent.trim(), keys };
        activeCategory = 'all';
        applyFilters();
        $('#projects').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    } else {
      chip.classList.add('is-static');
      chip.setAttribute('tabindex', '-1');
      chip.setAttribute('aria-disabled', 'true');
    }
  });
  $('#skill-filter-clear').addEventListener('click', () => { activeSkill = null; applyFilters(); });
  applyFilters();

  // modal
  const modal = $('#project-modal');
  let lastFocus = null;
  function openProject(p) {
    lastFocus = p;
    $('#modal-title').textContent = $('.project__title', p).textContent;
    $('#modal-date').textContent = $('.project__date', p).textContent;
    $('#modal-tags').innerHTML = '';
    $('#modal-tags').appendChild($('.tags', p).cloneNode(true));
    const body = $('#modal-body');
    body.innerHTML = '';
    const details = $('.project__details', p).cloneNode(true);
    details.hidden = false;
    body.appendChild(details);
    if (typeof modal.showModal === 'function') modal.showModal();
    else modal.setAttribute('open', '');
  }
  function closeModal() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }
  modal.addEventListener('close', () => { if (lastFocus) lastFocus.focus({ preventScroll: true }); });
  $('#modal-close').addEventListener('click', closeModal);
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); }); // backdrop click

  projects.forEach((p) => {
    p.addEventListener('click', (e) => { if (!e.target.closest('a')) openProject(p); });
    p.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openProject(p); }
    });
  });

  /* ---------- Copy email ---------- */
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (e) {
      const ta = document.createElement('textarea');
      ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      let ok = false;
      try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
      ta.remove();
      return ok;
    }
  }
  const copyBtn = $('#copy-email');
  copyBtn.addEventListener('click', async () => {
    const ok = await copyText(copyBtn.dataset.email);
    toast(ok ? '✓ Email copied to clipboard' : copyBtn.dataset.email);
    if (ok) {
      const label = $('span', copyBtn);
      label.textContent = 'Copied!';
      setTimeout(() => { label.textContent = 'Copy email'; }, 1800);
    }
  });

  /* ---------- Interactive terminal ---------- */
  (function terminal() {
    const body = $('#term-body');
    const out = $('#term-output');
    const form = $('#term-form');
    const input = $('#term-input');
    if (!form) return;

    const history = [];
    let hIndex = 0;

    const print = (html = '\u00a0') => {
      const div = document.createElement('div');
      div.innerHTML = html;
      out.appendChild(div);
      body.scrollTop = body.scrollHeight;
    };

    // Pull content from the page so the terminal never drifts out of sync with it.
    const experience = () => $$('.xp').map((x) => ({
      role: $('.xp__role', x).textContent.trim(),
      org: $('.xp__org', x).childNodes[0].textContent.trim(),
      date: $('.xp__date', x).textContent.trim(),
    }));
    const projectList = (cat) => projects
      .filter((p) => !cat || catsOf(p).includes(cat))
      .map((p) => ({ title: $('.project__title', p).textContent.trim(), date: $('.project__date', p).textContent.trim() }));
    const skillGroups = () => $$('.skill-group').map((g) => ({
      name: Array.from($('h3', g).childNodes).filter((n) => n.nodeType === 3).map((n) => n.textContent).join('').trim(),
      items: $$('.chip', g).map((c) => c.textContent.trim()),
    }));

    const files = {
      'about.txt': () => commands.about(),
      'contact.txt': () => commands.contact(),
      'skills.json': () => {
        const obj = {};
        skillGroups().forEach((g) => { obj[g.name] = g.items; });
        print(`<span class="t-yellow">${escapeHTML(JSON.stringify(obj, null, 2))}</span>`);
      },
      'secret.txt': () => print('<span class="t-red">cat: secret.txt: Permission denied</span> <span class="t-dim">(nice try, least privilege in action 😉)</span>'),
    };

    const commands = {
      help() {
        const rows = [
          ['whoami', 'who is Keerat?'],
          ['about', 'short bio'],
          ['education', 'school, GPA, coursework'],
          ['experience', 'work history'],
          ['projects [security|ml|software]', 'list projects'],
          ['skills', 'technical toolbox'],
          ['contact', 'how to reach me'],
          ['open <github|linkedin|email>', 'open a link'],
          ['ls / cat <file>', 'browse files'],
          ['theme [light|dark]', 'switch theme'],
          ['history · clear', 'shell utilities'],
        ];
        print('<span class="t-bold">Available commands</span>');
        rows.forEach(([c, d]) => print(`  <span class="t-cyan">${escapeHTML(c.padEnd(34))}</span><span class="t-dim">${d}</span>`));
        print('<span class="t-dim">Tip: use ↑/↓ for history and Tab to autocomplete.</span>');
      },
      whoami() {
        print('<span class="t-bold">Keerat Rahman</span>');
        print('Security-focused software engineer · Georgia Tech BS/MS CS (2027)');
        print('<span class="t-dim">Currently:</span> Graduate TA, Human Dimensions of Cybersecurity (Georgia Tech SCP)');
        print('<span class="t-dim">Previously:</span> Deloitte (Cyber) · Keysight Technologies (SWE ×2)');
        print('<span class="t-dim">Interests:</span> IAM, detection engineering, ML for security, reverse engineering');
      },
      about() {
        print("I'm a CS student at Georgia Tech (BS + MS) concentrating in Cybersecurity & Privacy and AI.");
        print('Most recently a Cybersecurity Intern at Deloitte designing least-privilege access models and');
        print('RBAC structures in Oracle Cloud. I love building at the intersection of identity, security, and software.');
      },
      education() {
        print('<span class="t-bold">Georgia Institute of Technology</span> · Atlanta, GA');
        print('BS Computer Science + MS Machine Learning · 2022 – 2027 · <span class="t-green">GPA 3.9</span>');
        print('<span class="t-dim">Concentrations:</span> Cybersecurity & Privacy, Artificial Intelligence');
        print('<span class="t-dim">Coursework:</span> Information Security, Reverse Malware Engineering, Enterprise Cyber Management, DSA');
      },
      experience() {
        experience().forEach((x) => {
          print(`<span class="t-green">▹</span> <span class="t-bold">${escapeHTML(x.role)}</span> @ <span class="t-cyan">${escapeHTML(x.org)}</span> <span class="t-dim">(${escapeHTML(x.date)})</span>`);
        });
        print('<span class="t-dim">Scroll up to the Experience section for details.</span>');
      },
      projects(arg) {
        const valid = ['security', 'ml', 'software'];
        if (arg && !valid.includes(arg)) { print(`<span class="t-red">unknown category "${escapeHTML(arg)}"</span>. Try: ${valid.join(', ')}`); return; }
        const list = projectList(arg);
        list.forEach((p) => print(`<span class="t-violet">◆</span> ${escapeHTML(p.title)} <span class="t-dim">· ${escapeHTML(p.date)}</span>`));
        print(`<span class="t-dim">${list.length} project(s). Click any card in the Projects section for details.</span>`);
      },
      skills() {
        skillGroups().forEach((g) => print(`<span class="t-cyan">${escapeHTML(g.name.padEnd(14))}</span> ${escapeHTML(g.items.join(' · '))}`));
      },
      contact() {
        print('<span class="t-dim">email   </span> <a href="mailto:keeratrahman@gmail.com">keeratrahman@gmail.com</a>');
        print('<span class="t-dim">linkedin</span> <a href="https://linkedin.com/in/keerat-rahman" target="_blank" rel="noopener">linkedin.com/in/keerat-rahman</a>');
        print('<span class="t-dim">github  </span> <a href="https://github.com/keeratrahman" target="_blank" rel="noopener">github.com/keeratrahman</a>');
        print('<span class="t-dim">phone   </span> <a href="tel:+14702186520">470-218-6520</a>');
      },
      open(arg) {
        const links = {
          github: 'https://github.com/keeratrahman',
          linkedin: 'https://linkedin.com/in/keerat-rahman',
          email: 'mailto:keeratrahman@gmail.com',
        };
        if (!links[arg]) { print('usage: open <github|linkedin|email>'); return; }
        print(`Opening ${arg}…`);
        window.open(links[arg], arg === 'email' ? '_self' : '_blank', 'noopener');
      },
      ls() {
        print(Object.keys(files).map((f) => `<span class="${f.endsWith('.json') ? 't-yellow' : 't-blue'}">${f}</span>`).join('   '));
      },
      cat(arg) {
        if (!arg) { print('usage: cat <file>'); return; }
        if (files[arg]) files[arg]();
        else print(`<span class="t-red">cat: ${escapeHTML(arg)}: No such file or directory</span>`);
      },
      theme(arg) {
        const next = arg === 'light' || arg === 'dark' ? arg : (root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
        setTheme(next);
        print(`Theme set to <span class="t-cyan">${next}</span>.`);
      },
      echo(...args) { print(escapeHTML(args.join(' '))); },
      date() { print(new Date().toString()); },
      history() { history.forEach((h, i) => print(`<span class="t-dim">${String(i + 1).padStart(3)}</span>  ${escapeHTML(h)}`)); },
      clear() { out.innerHTML = ''; },
      sudo(...args) {
        const cmd = args.join(' ');
        if (/^hire\b/.test(cmd)) {
          print('<span class="t-dim">[sudo] password for guest: ********</span>');
          print('<span class="t-green">✔ Access granted.</span> Great choice. Let\'s talk:');
          print('  → <a href="mailto:keeratrahman@gmail.com?subject=Let\'s%20talk">keeratrahman@gmail.com</a>');
        } else {
          print('<span class="t-red">guest is not in the sudoers file. This incident will be reported.</span>');
          print('<span class="t-dim">(Separation of duties: I take it seriously. Try "sudo hire keerat".)</span>');
        }
      },
      rm(...args) {
        if (args.join(' ').includes('-rf')) print('<span class="t-red">Nice try. 🙂</span> This shell runs with least privilege.');
        else print('rm: permission denied');
      },
      exit() { print('There is no escape. 🙂 But you can scroll down to <a href="#contact">contact</a>.'); },
    };
    const aliases = { '?': 'help', man: 'help', cls: 'clear', resume: 'experience', work: 'experience', email: 'contact', dir: 'ls', type: 'cat' };

    function run(raw) {
      const line = raw.trim();
      print(`<span class="t-green">guest@keerat</span>:<span class="t-blue">~</span>$ ${escapeHTML(line)}`);
      if (!line) return;
      history.push(line);
      hIndex = history.length;
      const [nameRaw, ...args] = line.split(/\s+/);
      const name = aliases[nameRaw.toLowerCase()] || nameRaw.toLowerCase();
      const fn = Object.prototype.hasOwnProperty.call(commands, name) ? commands[name] : null;
      if (fn) fn(...args.map((a, i) => (i === 0 && name !== 'echo' && name !== 'cat' ? a.toLowerCase() : a)));
      else print(`<span class="t-red">command not found: ${escapeHTML(nameRaw)}</span>. Type <span class="t-cyan">help</span> to see what's available.`);
      print();
    }

    form.addEventListener('submit', (e) => {
      e.preventDefault();
      run(input.value);
      input.value = '';
    });

    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (hIndex > 0) { hIndex--; input.value = history[hIndex]; }
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (hIndex < history.length - 1) { hIndex++; input.value = history[hIndex]; }
        else { hIndex = history.length; input.value = ''; }
      } else if (e.key === 'Tab') {
        e.preventDefault();
        const parts = input.value.split(' ');
        if (parts.length === 1) {
          const hits = Object.keys(commands).filter((c) => c.startsWith(parts[0].toLowerCase()));
          if (hits.length === 1) input.value = hits[0] + ' ';
          else if (hits.length > 1) { print(`<span class="t-dim">${hits.join('  ')}</span>`); }
        } else if (parts[0] === 'cat') {
          const hits = Object.keys(files).filter((f) => f.startsWith(parts[1]));
          if (hits.length === 1) input.value = `cat ${hits[0]}`;
        }
      } else if (e.key === 'l' && e.ctrlKey) {
        e.preventDefault();
        commands.clear();
      }
    });

    // Click anywhere in the terminal to focus the prompt (but don't steal link clicks or text selection).
    body.addEventListener('click', (e) => {
      if (e.target.closest('a') || String(window.getSelection())) return;
      input.focus({ preventScroll: true });
    });
    $$('#term-suggest button').forEach((b) => b.addEventListener('click', () => {
      run(b.dataset.cmd);
      input.focus({ preventScroll: true });
    }));

    // Boot message
    print('<span class="t-dim">Last login: ' + new Date().toDateString() + ' on ttys001</span>');
    print('<span class="t-cyan t-bold">Welcome to keerat-rahman.sh</span> 👋');
    print('Type <span class="t-cyan">help</span> to see available commands, or try <span class="t-cyan">whoami</span>.');
    print();
  })();

  /* ---------- Misc ---------- */
  $('#year').textContent = new Date().getFullYear();

  // Keyboard shortcut: press "/" anywhere to jump to the terminal
  document.addEventListener('keydown', (e) => {
    if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (/INPUT|TEXTAREA|SELECT/.test(tag) || modal.open) return;
    e.preventDefault();
    $('#terminal').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(() => $('#term-input').focus({ preventScroll: true }), reduceMotion ? 0 : 500);
  });
})();
