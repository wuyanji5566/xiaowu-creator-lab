/* =============================================================================
   伍老师 · LAB 引擎 v3.0
   零依赖。全部为渐进增强：脚本不执行时页面完整可读。
   ========================================================================== */

(() => {
  'use strict';

  const root = document.documentElement;
  const main = document.querySelector('#main');
  if (!main) return;

  const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
  const fine = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? false;
  const raf = window.requestAnimationFrame.bind(window);
  const lerp = (a, b, n) => a + (b - a) * n;

  const ptr = { x: innerWidth / 2, y: innerHeight / 2, nx: 0.5, ny: 0.5 };

  addEventListener('pointermove', (e) => {
    ptr.x = e.clientX;
    ptr.y = e.clientY;
    ptr.nx = e.clientX / innerWidth;
    ptr.ny = 1 - e.clientY / innerHeight;
  }, { passive: true });

  /* ---------------------------------------------------------------------------
     颗粒
     ------------------------------------------------------------------------ */
  const grain = document.createElement('div');
  grain.className = 'lab-grain';
  grain.setAttribute('aria-hidden', 'true');
  document.body.append(grain);

  /* ---------------------------------------------------------------------------
     字符拆分
     ------------------------------------------------------------------------ */
  const splitCache = new Map();

  const splitChars = (el) => {
    if (!el || el.dataset.labSplit === 'done') return splitCache.get(el) ?? [];
    const text = el.textContent ?? '';
    if (!text.trim()) return [];

    const frag = document.createDocumentFragment();
    const chars = [];

    Array.from(text).forEach((ch) => {
      if (ch === ' ') {
        frag.append(document.createTextNode(' '));
        return;
      }
      const span = document.createElement('span');
      span.className = 'lab-split__char';
      span.textContent = ch;
      span.style.setProperty('--c', String(chars.length));
      frag.append(span);
      chars.push(span);
    });

    el.textContent = '';
    el.append(frag);
    el.dataset.labSplit = 'done';
    splitCache.set(el, chars);
    return chars;
  };

  const splitTargets = [...main.querySelectorAll('[data-lab-split]')];
  splitTargets.forEach((el) => {
    el.classList.add('lab-split');
    splitChars(el);
  });

  /* ---------------------------------------------------------------------------
     首屏入场
     ------------------------------------------------------------------------ */
  const hero = main.querySelector('.lab-hero');
  if (hero) {
    main.querySelectorAll('.lab-hero__title .ln').forEach((ln, i) => {
      ln.style.setProperty('--i', String(i));
    });
    raf(() => raf(() => hero.classList.add('is-in')));
  }

  /* ---------------------------------------------------------------------------
     揭示
     ------------------------------------------------------------------------ */
  const revealNodes = [...main.querySelectorAll('[data-lab-reveal], [data-lab-mask]')];

  revealNodes.forEach((node) => {
    if (node.style.getPropertyValue('--i')) return;
    const peers = node.parentElement
      ? [...node.parentElement.children].filter((c) => c.matches('[data-lab-reveal], [data-lab-mask]'))
      : [];
    node.style.setProperty('--i', String(Math.min(Math.max(0, peers.indexOf(node)), 6)));
  });

  const observer = 'IntersectionObserver' in window
    ? new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        });
      }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' })
    : null;

  if (observer && !reduced) {
    revealNodes.forEach((n) => observer.observe(n));
    splitTargets.forEach((n) => observer.observe(n));
  }

  /* ---------------------------------------------------------------------------
     宣言逐字点亮
     ------------------------------------------------------------------------ */
  const manifesto = main.querySelector('.lab-manifesto');
  const manifestoChars = manifesto
    ? [...manifesto.querySelectorAll('.lab-split__char')]
    : [];

  /* ---------------------------------------------------------------------------
     滚动帧
     ------------------------------------------------------------------------ */
  const header = document.querySelector('.site-header');
  let queued = false;

  const onFrame = () => {
    queued = false;
    const y = scrollY;
    const vh = innerHeight;

    if (header) {
      header.classList.toggle('is-scrolled', y > 40);
      const last = Number(header.dataset.lastY ?? 0);
      header.classList.toggle('is-hidden', y > 260 && y > last);
      header.dataset.lastY = String(y);
    }

    if (manifestoChars.length && !reduced) {
      const r = manifesto.getBoundingClientRect();
      const start = vh * 0.84;
      const span = start - vh * 0.22 + r.height * 0.4;
      const p = (start - r.top) / (span || 1);
      const lit = Math.round(Math.min(1, Math.max(0, p)) * manifestoChars.length);
      manifestoChars.forEach((c, i) => c.classList.toggle('is-lit', i < lit));
    }
  };

  addEventListener('scroll', () => {
    if (queued) return;
    queued = true;
    raf(onFrame);
  }, { passive: true });

  raf(onFrame);

  /* ---------------------------------------------------------------------------
     光标
     ------------------------------------------------------------------------ */
  if (fine && !reduced) {
    const ring = document.createElement('div');
    ring.className = 'lab-cursor';
    ring.setAttribute('aria-hidden', 'true');
    ring.innerHTML = '<span></span>';

    const dot = document.createElement('div');
    dot.className = 'lab-cursor__dot';
    dot.setAttribute('aria-hidden', 'true');

    document.body.append(ring, dot);

    let rx = ptr.x;
    let ry = ptr.y;
    let live = false;
    let cursorFrame = 0;

    const moveCursor = () => {
      cursorFrame = 0;
      rx = lerp(rx, ptr.x, 0.18);
      ry = lerp(ry, ptr.y, 0.18);
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      dot.style.transform = `translate3d(${ptr.x}px, ${ptr.y}px, 0) translate(-50%, -50%)`;
      if (!live) {
        live = true;
        ring.classList.add('is-live');
        dot.classList.add('is-live');
      }
      if (Math.abs(rx - ptr.x) > 0.2 || Math.abs(ry - ptr.y) > 0.2) cursorFrame = raf(moveCursor);
    };

    addEventListener('pointermove', () => {
      if (!cursorFrame) cursorFrame = raf(moveCursor);
    }, { passive: true });
    moveCursor();

    const label = ring.firstElementChild;

    document.addEventListener('pointerover', (e) => {
      const hit = e.target.closest?.('a, button, .lab-card, .lab-svc a');
      ring.classList.toggle('is-link', Boolean(hit));
      if (!label) return;
      if (hit?.matches('.lab-card')) label.textContent = 'VIEW';
      else if (hit?.matches('.lab-svc a')) label.textContent = 'OPEN';
      else label.textContent = '';
    }, { passive: true });
  }

  /* ---------------------------------------------------------------------------
     作品轨道
     ------------------------------------------------------------------------ */
  main.querySelectorAll('.lab-rail').forEach((rail) => {
    const track = rail.querySelector('.lab-rail__track');
    if (!track) return;

    const prev = rail.querySelector('[data-rail="prev"]');
    const next = rail.querySelector('[data-rail="next"]');
    const bar = rail.querySelector('.lab-rail__prog i');

    const stepSize = () => {
      const first = track.querySelector('.lab-card');
      const gap = parseFloat(getComputedStyle(track).columnGap) || 24;
      return first ? first.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    };

    const sync = () => {
      const max = track.scrollWidth - track.clientWidth;
      const ratio = max > 0 ? track.scrollLeft / max : 0;
      if (bar) bar.style.width = `${Math.max(14, ratio * 100)}%`;
      if (prev) prev.disabled = track.scrollLeft <= 2;
      if (next) next.disabled = track.scrollLeft >= max - 2;
    };

    prev?.addEventListener('click', () => track.scrollBy({ left: -stepSize(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: stepSize(), behavior: 'smooth' }));
    track.addEventListener('scroll', sync, { passive: true });
    addEventListener('resize', sync, { passive: true });
    sync();

    let dragging = false;
    let startX = 0;
    let startLeft = 0;

    track.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || e.target.closest('a')) return;
      dragging = true;
      startX = e.clientX;
      startLeft = track.scrollLeft;
      track.classList.add('is-dragging');
    });

    addEventListener('pointermove', (e) => {
      if (!dragging) return;
      track.scrollLeft = startLeft - (e.clientX - startX);
    }, { passive: true });

    const end = () => {
      if (!dragging) return;
      dragging = false;
      track.classList.remove('is-dragging');
      sync();
    };
    addEventListener('pointerup', end);
    addEventListener('pointercancel', end);
  });

  /* ---------------------------------------------------------------------------
     方法行跟随预览
     ------------------------------------------------------------------------ */
  if (fine && !reduced) {
    const steps = [...main.querySelectorAll('.lab-step')];
    const covers = steps.map((s) => s.dataset.peek).filter(Boolean);

    if (covers.length) {
      const peek = document.createElement('div');
      peek.className = 'lab-peek';
      peek.setAttribute('aria-hidden', 'true');
      peek.innerHTML = '<img alt="">';
      document.body.append(peek);

      const img = peek.firstElementChild;
      let px = ptr.x;
      let py = ptr.y;
      let tx = ptr.x;
      let ty = ptr.y;
      let active = false;

      const loop = () => {
        px = lerp(px, tx, 0.14);
        py = lerp(py, ty, 0.14);
        peek.style.left = `${px}px`;
        peek.style.top = `${py}px`;
        if (active) raf(loop);
      };

      steps.forEach((row) => {
        const src = row.dataset.peek;
        if (!src) return;
        row.addEventListener('pointerenter', () => {
          img.src = src;
          tx = ptr.x;
          ty = ptr.y;
          px = ptr.x;
          py = ptr.y;
          active = true;
          peek.classList.add('is-on');
          raf(loop);
        });
        row.addEventListener('pointerleave', () => {
          active = false;
          peek.classList.remove('is-on');
        });
      });

      addEventListener('pointermove', (e) => {
        if (!active) return;
        tx = e.clientX;
        ty = e.clientY;
      }, { passive: true });
    }
  }

  /* ---------------------------------------------------------------------------
     右侧章节轨
     ------------------------------------------------------------------------ */
  const railNav = document.querySelector('.lab-rail-nav');
  if (railNav) {
    const links = [...railNav.querySelectorAll('span')];
    const sections = links
      .map((s) => ({ el: s, target: document.getElementById(s.dataset.goto) }))
      .filter((x) => x.target);

    addEventListener('scroll', () => {
      let active = 0;
      sections.forEach((s, i) => {
        if (s.target.getBoundingClientRect().top < innerHeight * 0.5) active = i;
      });
      sections.forEach((s, i) => s.el.classList.toggle('is-on', i === active));
    }, { passive: true });
  }

  /* ---------------------------------------------------------------------------
     WebGL 首屏
     ------------------------------------------------------------------------ */
  const canvas = main.querySelector('.lab-hero__media canvas');
  if (canvas && !reduced && fine) {
    const gl = canvas.getContext('webgl', { antialias: false, alpha: false });

    if (!gl) {
      canvas.remove();
    } else {
      const VS = 'attribute vec2 p;varying vec2 vUv;void main(){vUv=p*.5+.5;gl_Position=vec4(p,0.,1.);}';

      const FS = [
        'precision highp float;',
        'varying vec2 vUv;',
        'uniform sampler2D uTex;',
        'uniform vec2 uM;',
        'uniform vec2 uRes;',
        'uniform vec2 uImg;',
        'uniform float uCropY;',
        'uniform float uT;',
        'uniform float uS;',
        'void main(){',
        '  float s=max(uRes.x/uImg.x,uRes.y/uImg.y);',
        '  vec2 shown=uImg*s;',
        '  vec2 uv=(vUv*uRes+(shown-uRes)*.5)/shown;',
        '  uv*=0.94;uv+=0.03;',
        '  uv.y+=uCropY;',
        '  float pull=smoothstep(.46,0.,distance(uv,uM));',
        '  vec2 dir=normalize(uv-uM+vec2(.0001));',
        '  uv+=dir*pull*.011;',
        '  uv.x+=sin(uv.y*13.+uT*.7)*.0022*(.35+uS);',
        '  uv.y+=cos(uv.x*10.+uT*.55)*.0022*(.35+uS);',
        '  float r=texture2D(uTex,uv+vec2(.0007*pull,0.)).r;',
        '  float g=texture2D(uTex,uv).g;',
        '  float b=texture2D(uTex,uv-vec2(.0007*pull,0.)).b;',
        '  vec3 col=vec3(r,g,b);',
        '  float v=smoothstep(1.18,.34,distance(vUv,vec2(.52,.46)));',
        '  col*=mix(.55,1.,v);',
        '  gl_FragColor=vec4(col,1.);',
        '}'
      ].join('\n');

      const compile = (type, src) => {
        const sh = gl.createShader(type);
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.warn('[lab] shader', gl.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };

      const vs = compile(gl.VERTEX_SHADER, VS);
      const fs = compile(gl.FRAGMENT_SHADER, FS);

      if (!vs || !fs) {
        canvas.remove();
      } else {
        const prog = gl.createProgram();
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        gl.useProgram(prog);

        const buf = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buf);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

        const loc = gl.getAttribLocation(prog, 'p');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

        const uTex = gl.getUniformLocation(prog, 'uTex');
        const uM = gl.getUniformLocation(prog, 'uM');
        const uRes = gl.getUniformLocation(prog, 'uRes');
        const uImg = gl.getUniformLocation(prog, 'uImg');
        const uCropY = gl.getUniformLocation(prog, 'uCropY');
        const uT = gl.getUniformLocation(prog, 'uT');
        const uS = gl.getUniformLocation(prog, 'uS');

        const tex = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

        let iw = 1;
        let ih = 1;
        let loaded = false;
        let inView = false;
        let frameId = 0;
        let lastFrame = 0;
        let mx = 0.5;
        let my = 0.5;
        const t0 = performance.now();
        const frameInterval = 1000 / 30;

        const stop = () => {
          if (frameId) cancelAnimationFrame(frameId);
          frameId = 0;
        };

        const draw = (now) => {
          frameId = 0;
          if (!loaded || !inView || document.visibilityState !== 'visible') return;
          if (now - lastFrame < frameInterval) {
            frameId = raf(draw);
            return;
          }
          lastFrame = now;
          mx = lerp(mx, ptr.nx, 0.08);
          my = lerp(my, ptr.ny, 0.08);
          gl.uniform1i(uTex, 0);
          gl.uniform2f(uM, mx, my);
          gl.uniform2f(uRes, canvas.width, canvas.height);
          gl.uniform2f(uImg, iw, ih);
          const positionY = parseFloat(getComputedStyle(canvas.parentElement.querySelector('img')).objectPosition.split(' ')[1]) / 100;
          const coverScale = Math.max(canvas.width / iw, canvas.height / ih);
          const shownHeight = ih * coverScale;
          gl.uniform1f(uCropY, shownHeight > canvas.height ? ((shownHeight - canvas.height) / shownHeight) * (0.5 - positionY) : 0);
          gl.uniform1f(uT, (now - t0) / 1000);
          gl.uniform1f(uS, Math.min(1, scrollY / innerHeight));
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
          frameId = raf(draw);
        };

        const start = () => {
          if (loaded && inView && document.visibilityState === 'visible' && !frameId) frameId = raf(draw);
          else if (!inView || document.visibilityState !== 'visible') stop();
        };

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          iw = img.naturalWidth || 1;
          ih = img.naturalHeight || 1;
          gl.bindTexture(gl.TEXTURE_2D, tex);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
          loaded = true;
          canvas.classList.add('is-live');
          start();
        };
        img.onerror = () => canvas.remove();
        img.src = canvas.dataset.src || '';

        const resize = () => {
          const dpr = Math.min(devicePixelRatio || 1, 2);
          canvas.width = Math.max(1, Math.round(canvas.clientWidth * dpr));
          canvas.height = Math.max(1, Math.round(canvas.clientHeight * dpr));
          gl.viewport(0, 0, canvas.width, canvas.height);
        };
        addEventListener('resize', resize, { passive: true });
        resize();

        if ('IntersectionObserver' in window) {
          const visibility = new IntersectionObserver(([entry]) => {
            inView = entry.isIntersecting;
            start();
          }, { threshold: 0.01 });
          visibility.observe(canvas);
        } else {
          inView = true;
        }
        document.addEventListener('visibilitychange', start);
        start();
      }
    }
  }

  /* ---------------------------------------------------------------------------
     终态兜底
     ------------------------------------------------------------------------ */
  if (reduced || !observer) {
    revealNodes.forEach((n) => n.classList.add('is-in'));
    splitTargets.forEach((n) => n.classList.add('is-in'));
    manifestoChars.forEach((c) => c.classList.add('is-lit'));
    hero?.classList.add('is-in');
    return;
  }

  root.classList.add('lab-ready');
})();

