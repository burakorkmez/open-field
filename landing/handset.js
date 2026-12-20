// Scroll drives the camera. The preview stays ordinary interactive HTML.
(() => {
  const area = document.querySelector('.showcase');
  const track = area.querySelector('.track');
  const pin = area.querySelector('.pin');
  const body = pin.querySelector('.handset');
  const front = body.querySelector('.device');
  const alternate = body.querySelector('.second-screen');
  const casing = body.querySelector('.casing');
  const scene = area.querySelector('.scenery > div');
  const hero = area.querySelector('.hero');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const narrow = matchMedia('(max-width: 760px)');
  const mouse = matchMedia('(hover: hover) and (pointer: fine)');
  const clamp = (x) => Math.max(0, Math.min(1, x));
  const deg = Math.PI / 180;
  const rim = [];
  const camera = 49;
  let start, distance, frame, introStart;
  let entering = scrollY < 2;
  let aimX = 0,
    aimY = 0,
    x = 0,
    y = 0;
  let enabled = false;

  // A rounded rectangle extruded around the two faces. Local units are em,
  // so the corners and the side buttons scale together with the preview.
  function buildFrame() {
    const hw = 5;
    const hh = 0.105 + (hw - 0.105) / 0.48;
    const r = 1.57;
    const fragment = document.createDocumentFragment();
    function side(cx, cy, normal, length, type = '') {
      const strip = document.createElement('i');
      strip.className = type;
      strip.style.cssText = `height:calc(${length}em + .65px);
        transform:var(--pose) translate3d(${cx}em,${cy}em,0) rotateZ(${normal}rad) rotateY(90deg) translate(-50%,-50%)`;
      const nx = Math.cos(normal);
      const ny = Math.sin(normal);
      rim.push({ strip, nx, ny, offset: cx * nx + cy * ny });
      fragment.append(strip);
    }
    side(hw, 0, 0, 2 * (hh - r), 'edge power');
    side(-hw, 0, Math.PI, 2 * (hh - r), 'edge volume');
    side(0, hh, Math.PI / 2, 2 * (hw - r), 'port');
    side(0, -hh, -Math.PI / 2, 2 * (hw - r));
    const step = Math.PI / 20;
    for (let k = 0; k < 40; k++) {
      const a = (k + 0.5) * step;
      const dx = Math.cos(a);
      const dy = Math.sin(a);
      side(
        Math.sign(dx) * (hw - r) + dx * r,
        Math.sign(dy) * (hh - r) + dy * r,
        a,
        2 * r * Math.tan(step / 2),
      );
    }
    casing.replaceChildren(fragment);
  }

  // Explicit face culling also works in WebKit when nested 3D layers flatten.
  // Project the camera into phone coordinates and test each outward normal.
  function showFaces(yaw, pitch, roll, shift, lift, zoom) {
    const dx = -shift * Math.cos(roll) - lift * Math.sin(roll);
    const dy = shift * Math.sin(roll) - lift * Math.cos(roll);
    const z = camera * Math.cos(pitch) - dy * Math.sin(pitch);
    const eyeX = dx * Math.cos(yaw) - z * Math.sin(yaw);
    const eyeY = dy * Math.cos(pitch) + camera * Math.sin(pitch);
    const eyeZ = dx * Math.sin(yaw) + z * Math.cos(yaw);
    body.classList.toggle('rear', eyeZ < 0);
    for (const face of rim) {
      const visible = eyeX * face.nx + eyeY * face.ny > face.offset * zoom;
      if (face.visible !== visible) {
        face.strip.style.visibility = visible ? 'visible' : 'hidden';
        face.visible = visible;
      }
    }
  }

  function measure() {
    // On small screens the intro scrolls away before the phone pins.
    const height = pin.offsetHeight;
    const mobile = narrow.matches;
    enabled = !reduce.matches && innerHeight > height + 46;
    area.classList.toggle('spinning', enabled);
    if (!enabled) {
      entering = false;
      body.style.removeProperty('--pose');
      front.inert = false;
      alternate.inert = true;
      return;
    }
    const travel = mobile ? Math.round(height * 1.12) : 0;
    area.style.setProperty('--height', `${height}px`);
    area.style.setProperty('--travel', `${travel}px`);
    const view = hero.offsetHeight - travel;
    const rest = mobile
      ? Math.max(16, (innerHeight - height) * 0.44)
      : (view - height) * 0.5 + 14;
    area.style.setProperty('--view', `${view}px`);
    area.style.setProperty('--rest', `${rest}px`);
    start = track.getBoundingClientRect().top + scrollY - (mobile ? rest : 0);
    distance = mobile ? travel : view;
    schedule();
  }

  function schedule() {
    if (enabled && !frame) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    if (!enabled) return;
    const progress = clamp((scrollY - start) / distance);
    const u = clamp((progress - 0.035) / 0.9);
    const turn = u * u * (3 - 2 * u);
    const arc = Math.sin(turn * Math.PI);
    if (introStart === undefined) introStart = now;
    if (progress > 0.02 || now - introStart > 900) entering = false;
    const intro = entering ? (1 - (now - introStart) / 900) ** 3 : 0;
    x += (aimX - x) * 0.12;
    y += (aimY - y) * 0.12;
    const drift = clamp(1 - progress * 3);
    const yaw = -19 - 335 * turn - 34 * intro + x * 5 * drift;
    const pitch = 5 - 7 * turn + 8 * arc - 10 * intro - y * 4 * drift;
    const roll = 7 - 9 * turn - 12 * arc + 4 * intro;
    const zoom = 1 - 0.09 * arc - 0.05 * intro;
    const shift = intro - arc * 0.55;
    const lift = intro - arc * 0.56 - turn * 0.34;
    showFaces(yaw * deg, pitch * deg, roll * deg, shift, lift, zoom);
    body.style.setProperty(
      '--pose',
      `perspective(${camera}em) translate3d(${shift}em,${lift}em,0)
      rotateZ(${roll}deg) rotateX(${pitch}deg) rotateY(${yaw}deg) scale3d(${zoom},${zoom},${zoom})`,
    );
    body.style.setProperty('--shine', `${50 + Math.sin(yaw * deg) * 67}%`);
    body.style.setProperty(
      '--titanium',
      `hsl(233 7% ${58 + 25 * Math.cos(yaw * deg * 4)}%)`,
    );
    pin.style.setProperty('--shadow', 1 - 0.36 * arc);
    // Swap while the back is facing us. Never tab into the hidden surface.
    body.classList.toggle('show-create', turn > 0.5);
    front.inert = yaw < -83;
    alternate.inert = yaw > -278;
    scene.style.transform = `scale(${1 + progress * 0.105})`;
    scene.style.opacity = 1 - 0.86 * progress;
    if (intro || Math.abs(x - aimX) + Math.abs(y - aimY) > 0.005) schedule();
  }
  buildFrame();
  measure();
  new ResizeObserver(measure).observe(hero);
  window.addEventListener('resize', measure);
  reduce.addEventListener('change', measure);
  window.addEventListener('scroll', schedule, { passive: true });
  area.addEventListener('pointermove', (e) => {
    if (!enabled || !mouse.matches || e.pointerType !== 'mouse') return;
    if (pin.contains(e.target)) {
      aimX = x;
      aimY = y;
    } else {
      aimX = (e.clientX / innerWidth) * 2 - 1;
      aimY = (e.clientY / innerHeight) * 2 - 1;
      schedule();
    }
  });
  area.addEventListener('pointerleave', () => {
    aimX = aimY = 0;
    schedule();
  });
})();
