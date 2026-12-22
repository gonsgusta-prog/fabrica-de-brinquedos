'use strict';

(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let lastBurst = 0;
  let lastClicked = null;
  let snowLayer = null;

  document.addEventListener('click', function (event) {
    const button = event.target.closest('button');
    if (button) lastClicked = button.closest('li, article, [class*="card"], [class*="item"]');
  }, true);

  function restart(element, name) {
    if (!element || motion.matches) return;
    element.classList.remove(name);
    void element.offsetWidth;
    element.classList.add(name);
    clearTimeout(element['timer' + name]);
    element['timer' + name] = setTimeout(function () { element.classList.remove(name); }, 900);
  }

  function spawn(className, x, y, vars, life, text) {
    const node = document.createElement('span');
    node.className = 'fx ' + className;
    node.setAttribute('aria-hidden', 'true');
    node.style.left = x + 'px';
    node.style.top = y + 'px';
    Object.keys(vars).forEach(function (key) { node.style.setProperty(key, vars[key]); });
    if (text) node.textContent = text;
    document.body.appendChild(node);
    setTimeout(function () { node.remove(); }, life);
  }

  function radial(x, y, count, distance, className, life) {
    const colors = ['var(--gold)', 'var(--mint)', 'var(--text)'];
    for (let i = 0; i < count; i += 1) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
      const reach = distance * (0.7 + Math.random() * 0.5);
      spawn(className, x, y, {
        '--dx': Math.cos(angle) * reach + 'px',
        '--dy': Math.sin(angle) * reach + 'px',
        '--color': colors[i % (distance > 80 ? 3 : 2)]
      }, life);
    }
  }

  TF.fx = {
    wrap: function (button, label) {
      const now = performance.now();
      if (motion.matches || now - lastBurst < 100) return;
      const rect = button.getBoundingClientRect();
      if (!rect.width) return;
      lastBurst = now;
      const x = rect.left + rect.width / 2;
      spawn('fx-number', x + (Math.random() * 60 - 30), rect.top + 12, {}, 700, label);
      radial(x, rect.top + rect.height / 2, 5, 70, 'fx-bit', 550);
    },
    bump: function () { restart(document.getElementById('gift-counter'), 'is-bumping'); },
    bought: function (isPermanent) { restart(lastClicked, isPermanent ? 'just-bought-gold' : 'just-bought'); },
    reveal: function () {
      restart(document.getElementById('chest-dialog'), 'is-shaking');
      restart(document.getElementById('chest-reward-text'), 'is-revealing');
    },
    snow: function (active) {
      if (active && !snowLayer && !motion.matches) {
        snowLayer = document.createElement('div');
        snowLayer.className = 'fx-snow';
        snowLayer.setAttribute('aria-hidden', 'true');
        for (let i = 0; i < 24; i += 1) {
          const flake = document.createElement('span');
          flake.style.left = Math.random() * 100 + '%';
          flake.style.animationDuration = 5 + Math.random() * 5 + 's';
          flake.style.animationDelay = -Math.random() * 10 + 's';
          snowLayer.appendChild(flake);
        }
        document.body.appendChild(snowLayer);
      } else if (!active && snowLayer) {
        const old = snowLayer;
        snowLayer = null;
        old.classList.add('is-leaving');
        setTimeout(function () { old.remove(); }, 1200);
      }
    },
    christmas: function () {
      if (motion.matches) return;
      spawn('fx-flash', 0, 0, {}, 600);
      for (let i = 0; i < 18; i += 1) {
        spawn('fx-star', Math.random() * window.innerWidth, window.innerHeight * (0.6 + Math.random() * 0.4), {
          '--color': 'var(--gold)'
        }, 1400);
      }
    },
    newYear: function () {
      if (motion.matches) return;
      [[0.25, 0.3], [0.72, 0.25], [0.5, 0.5]].forEach(function (point, index) {
        setTimeout(function () {
          radial(window.innerWidth * point[0], window.innerHeight * point[1], 14, 110, 'fx-spark', 900);
        }, index * 220);
      });
    }
  };
})();
