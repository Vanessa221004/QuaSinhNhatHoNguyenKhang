{
const $ = s => document.querySelector(s);
const box = $('#box'), thiep = $('#thiep'), modal = $('#modal'), dlg = $('#dlg');
const story = $('#truyen');
const COLORS = ['#F08208','#B49CDB','#472549','#B9A00F','#fbf4ea'];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Chọn chương, đọc riêng, rồi trở về đúng vị trí trong danh sách. */
const chapterIndex = $('#chapter-index'), chapterReader = $('#chapter-reader');
let listScroll = null, lastChapter = null;
function showChapterRoute() {
  if (!story.classList.contains('show')) return;
  const match = location.hash.match(/^#chuong-(\d+)$/);
  const chapter = match && document.getElementById(`chapter-${Number(match[1])}`);
  if (chapter) {
    if (!chapterIndex.hidden) listScroll = scrollY;
    const number = Number(match[1]);
    lastChapter = number;
    $('#reader-number').textContent = chapter.dataset.label || `Chương ${number}`;
    $('#reader-title').textContent = chapter.dataset.title;
    $('#reader-body').replaceChildren(chapter.content.cloneNode(true));
    for (const [selector, target] of [['#previous-chapter', number - 1], ['#next-chapter', number + 1]]) {
      const link = $(selector);
      link.hidden = !document.getElementById(`chapter-${target}`);
      if (!link.hidden) link.href = `#chuong-${target}`;
    }
    chapterIndex.hidden = true;
    chapterReader.hidden = false;
    $('#reader-title').focus({preventScroll: true});
    chapterReader.scrollIntoView({behavior: 'instant', block: 'start'});
  } else {
    const wasReading = !chapterReader.hidden;
    chapterReader.hidden = true;
    chapterIndex.hidden = false;
    if (wasReading && location.hash === '#truyen') {
      document.querySelector(`[data-chapter="${lastChapter}"]`)?.focus({preventScroll: true});
      if (listScroll !== null) scrollTo({top: listScroll, behavior: 'instant'});
      else story.scrollIntoView({behavior: 'instant'});
    }
  }
}
addEventListener('hashchange', showChapterRoute);

/* confetti nét bút sáp */
const cv = $('#confetti'), ctx = cv.getContext('2d');
let bits = [], raf = null;
const size = () => { cv.width = innerWidth * devicePixelRatio; cv.height = innerHeight * devicePixelRatio; };
const ro = () => size(); addEventListener('resize', ro); size();
function burst(x, y, n = 140) {
  if (reduce) return;
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    bits.push({x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6.28, vr: (Math.random() - .5) * .3,
      w: 6 + Math.random() * 10, h: 3 + Math.random() * 5, c: COLORS[i % COLORS.length], life: 1, shape: Math.random() < .3});
  }
  if (!raf) tick();
}
function tick() {
  const d = devicePixelRatio;
  ctx.clearRect(0, 0, cv.width, cv.height);
  bits = bits.filter(b => b.life > 0 && b.y < innerHeight + 40);
  for (const b of bits) {
    b.vy += .28; b.vx *= .985; b.x += b.vx; b.y += b.vy; b.r += b.vr; b.life -= .006;
    ctx.save(); ctx.translate(b.x * d, b.y * d); ctx.rotate(b.r); ctx.globalAlpha = Math.min(1, b.life * 2);
    ctx.fillStyle = b.c;
    if (b.shape) { ctx.beginPath(); ctx.arc(0, 0, b.h * d, 0, 6.28); ctx.fill(); }
    else { ctx.beginPath(); ctx.moveTo(-b.w*d/2, -b.h*d/2); ctx.lineTo(b.w*d/2, -b.h*d/2 + d); ctx.lineTo(b.w*d/2 - d, b.h*d/2); ctx.lineTo(-b.w*d/2, b.h*d/2 - d); ctx.fill(); }
    ctx.restore();
  }
  raf = bits.length ? requestAnimationFrame(tick) : (ctx.clearRect(0,0,cv.width,cv.height), null);
}

/* mở hộp quà */
box.addEventListener('click', () => {
  if (box.classList.contains('open')) return;
  box.classList.add('open');
  box.setAttribute('aria-label', 'Hộp quà đã mở');
  $('#hint').textContent = 'Mở rồi! Lướt xuống xem nha';
  const r = box.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height * .35);
  setTimeout(() => { thiep.classList.add('show'); thiep.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}); }, 900);
});

/* 3 lần xác nhận */
const STEPS = [
  {t: 'Khoan đã!', m: 'Đây chỉ là fic hư cấu thôi nha, không có ý gì khác đâu.'},
  {t: 'Nhắc lại lần nữa', m: 'Toàn bộ nhân vật trong truyện đều là hư cấu. Mọi sự trùng hợp chỉ là ngẫu nhiên.'},
  {t: 'Lần cuối cùng nè', m: 'Đọc xong không được tự ái, không được assume bất cứ điều gì hết. Hứa đi!'}
];
const NOPE = ['Không chịu cũng phải chịu nha.', 'Nút này để trang trí thôi á.', 'Bấm nữa là giận đó.', 'Thôi mà, bấm bên kia đi.'];
let step = 0, nopeI = 0;
const dots = [...document.querySelectorAll('.dots i')];
function render() {
  const s = STEPS[step];
  $('#mStep').textContent = `Xác nhận ${step + 1}/3`;
  $('#mTitle').textContent = s.t; $('#mMsg').textContent = s.m; $('#sass').textContent = '';
  $('#yes').textContent = step < 2 ? 'Mình hiểu rồi' : 'Hứa, mở truyện đi';
  dots.forEach((d, i) => d.classList.toggle('on', i < step));
  dlg.style.animation = 'none'; dlg.offsetHeight; dlg.style.animation = '';
}
$('#accept').addEventListener('click', () => { step = 0; render(); modal.classList.add('show'); $('#yes').focus(); });
$('#yes').addEventListener('click', () => {
  step++;
  if (step < 3) { render(); return; }
  dots.forEach(d => d.classList.add('on'));
  modal.classList.remove('show');
  story.classList.add('show');
  showChapterRoute();
  $('#accept').textContent = 'Đã nhận ♡';
  burst(innerWidth / 2, innerHeight / 2, 200);
  setTimeout(() => story.scrollIntoView({behavior: reduce ? 'auto' : 'smooth'}), 300);
});
$('#no').addEventListener('click', () => {
  $('#sass').textContent = NOPE[nopeI++ % NOPE.length];
  dlg.classList.remove('nope'); dlg.offsetHeight; dlg.classList.add('nope');
});
addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('show')) $('#no').click(); });
}
