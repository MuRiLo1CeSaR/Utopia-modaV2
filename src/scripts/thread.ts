const svg = document.getElementById('thread') as SVGSVGElement | null;
const fio = document.getElementById('fio') as SVGPathElement | null;
const halo = document.getElementById('halo') as SVGPathElement | null;
const sewPath = document.getElementById('sewPath') as SVGPathElement | null;
const reduce = matchMedia('(prefers-reduced-motion: reduce)');
let totalLength = 0;

function build() {
  const header = document.querySelector('header');
  const bow = document.getElementById('bow');
  if (!header || !bow || !svg || !fio || !halo || !sewPath) return;

  const H = document.documentElement.scrollHeight;
  const W = document.documentElement.clientWidth;

  svg.setAttribute('height', String(H));
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  svg.style.height = H + 'px';

  const gut = Math.max(9, (W - 1200) / 2);
  const xs = [Math.max(9, gut / 2), W - Math.max(9, gut / 2)];

  const top = header.getBoundingClientRect().bottom + scrollY;

  const sections = [...document.querySelectorAll('main > section.zz')];
  const bounds = sections.map((s) => s.getBoundingClientRect().top + scrollY);

  const b = bow.getBoundingClientRect();
  const bx = b.left + b.width * 0.5;
  const by = b.top + scrollY + b.height * 0.3;

  let side = 0;
  let x = xs[0];
  let d = `M ${x} ${top}`;

  const bend = Math.min(70, W * 0.08);

  bounds.forEach((y, i) => {
    if (i === bounds.length - 1) return;
    const nx = xs[side ^= 1];
    d += ` L ${x} ${y - bend} C ${x} ${y}, ${nx} ${y - 20}, ${nx} ${y + bend}`;
    x = nx;
  });

  const ty = by - Math.min(260, (by - bounds[bounds.length - 1]) * 0.8);
  d += ` L ${x} ${ty} C ${x} ${by}, ${bx - (bx > x ? 120 : -120)} ${by + 30}, ${bx} ${by}`;

  [fio, halo, sewPath].forEach((p) => p?.setAttribute('d', d));
  totalLength = fio.getTotalLength();
  sewPath.style.strokeDasharray = `${totalLength} ${totalLength}`;
  draw();
}

function lengthAtY(y: number) {
  if (!fio) return 0;
  let lo = 0;
  let hi = totalLength;
  for (let i = 0; i < 22; i++) {
    const mid = (lo + hi) / 2;
    if (fio.getPointAtLength(mid).y < y) lo = mid;
    else hi = mid;
  }
  return lo;
}

let ticking = false;
function draw() {
  ticking = false;
  if (!sewPath) return;
  if (reduce.matches) {
    sewPath.style.strokeDashoffset = '0';
    return;
  }
  const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
  const len = atEnd ? totalLength : lengthAtY(scrollY + innerHeight * 0.72);
  sewPath.style.strokeDashoffset = String(totalLength - len);
}

addEventListener('scroll', () => {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(draw);
  }
}, { passive: true });

let resizeTimer: ReturnType<typeof setTimeout>;
addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(build, 120);
});

reduce.addEventListener?.('change', draw);
addEventListener('load', build);
document.fonts?.ready.then(build);
build();
