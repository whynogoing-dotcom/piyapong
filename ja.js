const STORAGE_AVATAR_KEY = 'piyaphong_space_avatar_v1';
const AVATAR_CANDIDATES = [
  '9c8b2783-7318-49b7-bf2a-7765f47f77f7.jfif',
  'avatar.jpg',
  'avatar.jpeg',
  'avatar.png',
  'avatar.webp'
];

const projects = [
  {
    title: 'Monochrome Space Profile',
    category: 'web',
    summary: 'เว็บพอร์ตโฟลิโอโทนขาว-ดำอวกาศ พร้อมระบบสลับหน้า SPA, พารัลแลกซ์ และพื้นหลังดวงดาว',
    tech: 'HTML5 · CSS3 · Canvas API'
  },
  {
    title: 'C/C++ & Arduino Lab',
    category: 'code',
    summary: 'ชุดโปรแกรมฝึกตรรกะ คำนวณ และทดลองวงจรไมโครคอนโทรลเลอร์แบบเป็นขั้นเป็นตอน',
    tech: 'C · C++ · Arduino'
  },
  {
    title: 'Blockbench 3D & Avatar',
    category: 'design',
    summary: 'ออกแบบโมเดล 3D และจัด UV Texture สำหรับงาน Modding และตัวละครเฉพาะตัว',
    tech: 'Blockbench · Texture Atlas'
  },
  {
    title: 'Obsidian HUD System',
    category: 'design',
    summary: 'ชุดการ์ดกระจกใส เส้นกริด และปุ่มควบคุมสไตล์สถานีอวกาศขาว-ดำ',
    tech: 'CSS Grid · Backdrop Filter'
  }
];

function readStorage(key) {
  try { return window.localStorage.getItem(key); } catch { return null; }
}

function writeStorage(key, value) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {}
}

/* Navigation */
const navLinks = document.querySelectorAll('.nav-link');
const pages = document.querySelectorAll('.page');
const navMenu = document.getElementById('navLinks');
const menuToggle = document.getElementById('menuToggle');

function switchPage(pageId) {
  const clean = (pageId || 'home').replace(/^#/, '');
  const target = document.getElementById(`page-${clean}`) ? clean : 'home';

  pages.forEach(p => p.classList.toggle('active', p.id === `page-${target}`));
  navLinks.forEach(a => a.classList.toggle('active', a.dataset.page === target));
  navMenu?.classList.remove('open');

  try {
    if (location.hash !== `#${target}`) history.replaceState(null, '', `#${target}`);
  } catch {}

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

document.addEventListener('click', (e) => {
  const trigger = e.target.closest('[data-page]');
  if (!trigger) return;
  e.preventDefault();
  switchPage(trigger.dataset.page);
});

window.addEventListener('hashchange', () => switchPage(location.hash || 'home'));
menuToggle?.addEventListener('click', () => navMenu?.classList.toggle('open'));
switchPage(location.hash || 'home');

/* Toast */
const toast = document.getElementById('toast');
function showToast(msg) {
  if (!toast) return;
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toast.classList.remove('show'), 2600);
}

/* Avatar Sync (หน้าหลัก + หน้าประวัติ) */
const avatarFileInput = document.getElementById('avatarFileInput');
const avatarUrlInput = document.getElementById('avatarUrlInput');
const applyAvatarUrl = document.getElementById('applyAvatarUrl');
const clearAvatarBtn = document.getElementById('clearAvatarBtn');
const clearAvatarBtnAbout = document.getElementById('clearAvatarBtnAbout');

const homeFrame = document.getElementById('homeAvatarFrame');
const aboutFrame = document.getElementById('aboutPhotoFrame');
const homeImg = document.getElementById('homeAvatarImg');
const aboutImg = document.getElementById('aboutAvatarImg');

function clearAvatarFrames() {
  if (homeImg) { homeImg.removeAttribute('src'); homeImg.style.display = 'none'; }
  if (aboutImg) { aboutImg.removeAttribute('src'); aboutImg.style.display = 'none'; }
  homeFrame?.classList.remove('has-image');
  aboutFrame?.classList.remove('has-image');
}

function setFramesImage(src) {
  [
    [homeImg, homeFrame],
    [aboutImg, aboutFrame]
  ].forEach(([img, frame]) => {
    if (!img || !frame) return;
    img.onload = () => {
      img.style.display = 'block';
      frame.classList.add('has-image');
    };
    img.onerror = () => {
      img.style.display = 'none';
      frame.classList.remove('has-image');
    };
    img.src = src;
    if (img.complete && img.naturalWidth > 0) {
      img.style.display = 'block';
      frame.classList.add('has-image');
    }
  });
}

function tryLoadCandidates(candidates, index = 0) {
  if (index >= candidates.length) {
    clearAvatarFrames();
    return;
  }
  const src = candidates[index];
  const probe = new Image();
  probe.onload = () => setFramesImage(src);
  probe.onerror = () => tryLoadCandidates(candidates, index + 1);
  probe.src = src;
}

function applyAvatar(src, { save = true, useCandidatesOnError = false } = {}) {
  const clean = (src || '').trim();
  if (!clean) {
    clearAvatarFrames();
    if (save) writeStorage(STORAGE_AVATAR_KEY, '');
    return;
  }

  const probe = new Image();
  probe.onload = () => {
    setFramesImage(clean);
    if (save) writeStorage(STORAGE_AVATAR_KEY, clean);
  };
  probe.onerror = () => {
    if (useCandidatesOnError) {
      tryLoadCandidates(AVATAR_CANDIDATES, 0);
    } else {
      clearAvatarFrames();
      showToast('โหลดรูปไม่สำเร็จ ตรวจชื่อไฟล์หรือลิงก์อีกครั้ง');
    }
  };
  probe.src = clean;
}

avatarFileInput?.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    applyAvatar(reader.result, { save: true });
    showToast('อัปโหลดรูปโปรไฟล์เรียบร้อยแล้ว');
  };
  reader.readAsDataURL(file);
  e.target.value = '';
});

applyAvatarUrl?.addEventListener('click', () => {
  const url = avatarUrlInput?.value.trim() || '';
  if (!url) return showToast('กรุณาวางลิงก์รูปภาพก่อนครับ');
  applyAvatar(url, { save: true });
  showToast('อัปเดตรูปจากลิงก์แล้ว');
});

[clearAvatarBtn, clearAvatarBtnAbout].forEach(btn => {
  btn?.addEventListener('click', () => {
    if (avatarUrlInput) avatarUrlInput.value = '';
    applyAvatar('', { save: true });
    showToast('ลบรูปโปรไฟล์แล้ว');
  });
});

const initialHtmlSrc = homeImg?.getAttribute('src') || aboutImg?.getAttribute('src') || '';
const savedAvatar = readStorage(STORAGE_AVATAR_KEY);

if (savedAvatar) {
  applyAvatar(savedAvatar, { save: false, useCandidatesOnError: true });
} else if (initialHtmlSrc) {
  applyAvatar(initialHtmlSrc, { save: false, useCandidatesOnError: true });
} else {
  tryLoadCandidates(AVATAR_CANDIDATES, 0);
}

/* Projects + Filter + Modal */
const projectGrid = document.getElementById('projectGrid');
const filterBtns = document.querySelectorAll('.filter-btn');

function renderProjects(filter = 'all') {
  if (!projectGrid) return;
  const list = filter === 'all' ? projects : projects.filter(p => p.category === filter);
  projectGrid.innerHTML = list.map(p => `
    <article class="panel project-card" data-title="${p.title}" data-tag="${p.category}" data-desc="${p.summary}" data-tech="${p.tech}">
      <span class="tag">${p.category.toUpperCase()}</span>
      <h3>${p.title}</h3>
      <p>${p.summary}</p>
      <div class="project-foot">
        <span>${p.tech}</span>
        <span>เปิดดู →</span>
      </div>
    </article>
  `).join('');

  projectGrid.querySelectorAll('.project-card').forEach(card => {
    card.addEventListener('click', () => openModal(card.dataset));
  });
}

filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    renderProjects(btn.dataset.filter);
  });
});
renderProjects();

const modal = document.getElementById('projectModal');
const modalClose = document.getElementById('modalClose');

function openModal(data) {
  if (!modal) return;
  document.getElementById('modalTag').textContent = (data.tag || '').toUpperCase();
  document.getElementById('modalTitle').textContent = data.title || '';
  document.getElementById('modalDesc').textContent = data.desc || '';
  document.getElementById('modalTech').textContent = `Stack: ${data.tech || ''}`;
  modal.classList.add('open');
}
modalClose?.addEventListener('click', () => modal?.classList.remove('open'));
modal?.addEventListener('click', (e) => { if (e.target === modal) modal.classList.remove('open'); });

/* Copy & Contact Form */
document.querySelectorAll('.mini-btn[data-copy]').forEach(btn => {
  btn.addEventListener('click', async () => {
    const val = btn.dataset.copy;
    try {
      await navigator.clipboard.writeText(val);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = val;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    showToast(`คัดลอก ${val} แล้ว`);
  });
});

document.getElementById('contactForm')?.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = document.getElementById('senderName')?.value.trim();
  const ch = document.getElementById('replyChannel')?.value || 'Email';
  showToast(`ส่งสัญญาณจาก ${name || 'คุณ'} แล้ว (${ch})`);
  e.target.reset();
});

/* Starfield + Shooting Stars + Parallax */
const canvas = document.getElementById('starfield');
const ctx = canvas?.getContext('2d');
const motionToggle = document.getElementById('motionToggle');
const stage = document.querySelector('.orbital-stage');

let motionEnabled = true;
let stars = [];
let meteors = [];
let pointer = { x: 0, y: 0 };

function initSpace() {
  if (!canvas) return;
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  stars = Array.from({ length: 190 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    r: Math.random() * 1.5 + 0.25,
    v: Math.random() * 0.28 + 0.05,
    a: Math.random() * 0.75 + 0.2,
    tw: Math.random() * 0.02 + 0.005
  }));
}

function spawnMeteor() {
  if (!canvas || !motionEnabled || meteors.length > 1) return;
  meteors.push({
    x: Math.random() * canvas.width * 0.8,
    y: Math.random() * canvas.height * 0.35,
    vx: 6.5,
    vy: 2.6,
    life: 1
  });
}

function loop() {
  if (canvas && ctx) {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for (const s of stars) {
      if (motionEnabled) {
        s.y += s.v;
        s.a += (Math.random() - 0.5) * s.tw;
        s.a = Math.max(0.15, Math.min(0.95, s.a));
        if (s.y > canvas.height) { s.y = 0; s.x = Math.random() * canvas.width; }
      }
      const px = pointer.x * s.r * 7;
      const py = pointer.y * s.r * 7;
      ctx.fillStyle = `rgba(255,255,255,${s.a})`;
      ctx.beginPath();
      ctx.arc(s.x + px, s.y + py, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    for (let i = meteors.length - 1; i >= 0; i--) {
      const m = meteors[i];
      ctx.strokeStyle = `rgba(255,255,255,${m.life * 0.7})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(m.x - m.vx * 9, m.y - m.vy * 9);
      ctx.stroke();
      m.x += m.vx;
      m.y += m.vy;
      m.life -= 0.025;
      if (m.life <= 0) meteors.splice(i, 1);
    }
  }

  if (stage && motionEnabled) {
    stage.style.transform = `translate3d(${pointer.x * -10}px, ${pointer.y * -10}px, 0)`;
  }

  requestAnimationFrame(loop);
}

window.addEventListener('mousemove', (e) => {
  pointer.x = (e.clientX / window.innerWidth - 0.5) * 2;
  pointer.y = (e.clientY / window.innerHeight - 0.5) * 2;
});

motionToggle?.addEventListener('click', () => {
  motionEnabled = !motionEnabled;
  document.body.classList.toggle('no-motion', !motionEnabled);
  motionToggle.textContent = motionEnabled ? 'MOTION: ON' : 'MOTION: OFF';
});

setInterval(spawnMeteor, 4500);
window.addEventListener('resize', initSpace);
initSpace();
loop();