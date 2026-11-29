// Зергер зертханасы — 3D зертхана (three.js r160)
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

/* ---------------- деректер (6-сынып оқулығы, §12–14 негізінде) ---------------- */
const SRC6 = '6-сынып оқулығы, §12, 34–39-беттер';
const METALS = {
  kumis: { name: 'Күміс', color: 0xe9ebee, melt: '962 °C', dens: '10,5 г/см³', hard: '2,5–3', anneal: [560, 680],
    note: 'Қазақ зергерлері әшекейді көбінесе күмістен жасаған. Берік әрі нығыз болуы үшін аздап мыс, қалайы қосқан. Халық танымында күміс тіл-көзден сақтайды деп сенген.', src: '6-сынып, §12, 38-бет' },
  altyn: { name: 'Алтын', color: 0xf3c55e, melt: '1064 °C', dens: '19,3 г/см³', hard: '2,5–3', anneal: [600, 720],
    note: 'Зергерлер алтынды сирек қолданған, оны көбіне ауқатты тапсырыс берушілер үшін ғана пайдаланған.', src: '6-сынып, §12, 38-бет' },
  mys: { name: 'Мыс', color: 0xdb8a5f, melt: '1085 °C', dens: '8,96 г/см³', hard: '3', anneal: [450, 650],
    note: 'Қолжетімді, оңай иілетін металл. Мектеп шеберханасында әшекейді мыс сымнан жасауға болады.', src: '6-сынып, §13, 41-бет' },
  jez: { name: 'Жез', color: 0xd6b663, melt: '900–940 °C', dens: '8,4–8,7 г/см³', hard: '3–4', anneal: [430, 600],
    note: 'Мыс пен мырыштың қорытпасы. Түсі алтынға ұқсайды, бірақ әлдеқайда арзан.', src: 'қосымша мәлімет' },
};
const STONES = {
  none: { name: 'Тассыз' },
  aqyq: { name: 'Ақық', color: 0xc4471f, kind: 'cab', trans: 0.3, mohs: '6,5–7', note: 'Зергерлікте ақық көп қолданылған. «Ол құт-береке әкеледі» деп сенген.' },
  marjan: { name: 'Маржан', color: 0xec6553, kind: 'cab', mohs: '3–4', note: 'Халық сенімі бойынша маржан теріс дуалардан сақтайды.' },
  piruza: { name: 'Көгілдір тас', color: 0x3fc3bb, kind: 'cab', mohs: '5–6', note: 'Көгілдір ақық иесіне құт дарытады, иесі ауырса, тас қарайып кетеді деген аңыз бар.' },
  lagyl: { name: 'Лағыл', color: 0xc0123f, kind: 'facet', trans: 0.75, mohs: '9', note: 'Қызыл түсті, өте қатты асыл тас. Қазақ әшекейлерінде де пайдаланылған.' },
  topaz: { name: 'Топаз', color: 0xf0ad3c, kind: 'facet', trans: 0.7, mohs: '8', note: 'Әшекей үшін пайдаланылған асыл тастардың бірі.' },
  inju: { name: 'Інжу', color: 0xf5efe3, kind: 'pearl', mohs: '2,5–4,5', note: 'Теңіз ұлуларының ішінде пайда болатын табиғи «тас». Нәзік, оңай сызылады.' },
};
const ORN = {
  qoshqar: { name: 'Қошқар мүйіз', mean: 'Ең көп тараған өрнек. Халық түсінігінде молшылық пен берекенің белгісі.' },
  synyq: { name: 'Сынық мүйіз', mean: 'Мүйіз өрнегінің қырлы, сынық сызықпен салынған түрі.' },
  tuye: { name: 'Түйе табан', mean: 'Түйенің ізіне ұқсас өрнек. Төзімділік пен ұзақ сапардың белгісі ретінде түсіндіріледі.' },
  qus: { name: 'Құс тұмсық', mean: 'Құстың иілген тұмсығына ұқсас ілмекті өрнек. Еркіндік пен биікке ұмтылыс.' },
  itquyryq: { name: 'Ит құйрық', mean: 'Толқындай ширатылған жиек өрнегі. Бұйымның шетін жиектеуге жиі қолданылады.' },
  romb: { name: 'Төрт тарап', mean: 'Ромб пен нүктелерден құралған геометриялық өрнек. Төрт тарапты бейнелейді.' },
  custom: { name: 'Менің өрнегім', mean: 'Сен өзің салған өрнек.' },
};
const ITEMS = {
  saqina: { name: 'Жүзік, сақина', short: 'Сақина', where: 'Саусаққа тағылады', text: 'Жүзік, сақиналар мереке кезінде де, күнделікті әшекей ретінде де тағылады. Оларды жартылай асыл тас, эмаль не шыны қондырмалармен сәндейді.', src: '6-сынып, §12, 35-бет',
    q: { t: 'Жүзік пен сақинаны немен сәндейді?', a: ['Жартылай асыл тас, эмаль, шыны қондырма', 'Тек қана қауырсын', 'Ағаш қабығы'], ok: 0 } },
  bilezik: { name: 'Білезік', short: 'Білезік', where: 'Білекке тағылады', text: 'Білезік металды суықтай, ыстықтай өңдеу арқылы дайындалады. Бірқатар білезіктер күміс тілікшелерден құрастырылады не күміс сымдардан өріледі. Өрнек салынып, асыл тастармен безендіріледі.', src: '6-сынып, §12, 35-бет',
    q: { t: 'Білезік металды қалай өңдеу арқылы жасалады?', a: ['Тек жіппен тігу арқылы', 'Суықтай және ыстықтай өңдеу арқылы', 'Желіммен жапсыру арқылы'], ok: 1 } },
  syrga: { name: 'Айсырға', short: 'Сырға', where: 'Құлаққа тағылады', text: 'Әйелдердің дәстүрлі әшекейлерінің бірі — сырға. Кең таралған пішіндерінің бірі — айсырға. Аспалы сырғалар салпыншақ, сабақ, шашақ пішінді болған.', src: '6-сынып, §12, 36-бет',
    q: { t: 'Сырғаның кең таралған пішіндерінің бірі қалай аталады?', a: ['Айсырға', 'Шашбау', 'Өңіржиек'], ok: 0 } },
  sholpy: { name: 'Шолпы', short: 'Шолпы', where: 'Бұрымға тағылады', text: 'Бұрымға арналған әшекейлер — шолпы мен шашбау. Шолпы үлкен күміс медальонға бекітілетін шынжырлардан тұрады. Айылбастардың орнына күміс теңге қолданылса, шаштеңге деп аталады.', src: '6-сынып, §12, 36-бет',
    q: { t: 'Шолпы қайда тағылады?', a: ['Білекке', 'Бұрымға', 'Белге'], ok: 1 } },
  alqa: { name: 'Алқа', short: 'Алқа', where: 'Мойынға, кеудеге тағылады', text: 'Алқаға тағылатын әшекейлердің бойтұмар сияқты түрлері белгілі. Кеудеге тағылатын әшекейдің бірі — өңіржиек: бірнеше күміс тілікше шығыршық арқылы байланысады.', src: '6-сынып, §12, 37-бет',
    q: { t: 'Өңіржиектің тілікшелері немен байланысқан?', a: ['Шығыршықпен', 'Жіппен', 'Шегемен'], ok: 0 } },
  tumar: { name: 'Тұмар', short: 'Тұмар', where: 'Алқаға, киімге тағылады', text: 'Үшбұрыштысы — тұмар, төртбұрыштысы — қолтықша, түтік тәріздісі — бойтұмар. Үшбұрышты тұмарша әлемнің үш деңгейін, төртбұрыштысы төрт тарапты бейнелейді.', src: '6-сынып, §12, 37-бет',
    q: { t: 'Үшбұрышты тұмарша нені бейнелейді?', a: ['Жыл мезгілдерін', 'Әлемнің үш деңгейін', 'Аптаның күндерін'], ok: 1 } },
};
const TECH = [
  ['Құю', 'Балқытылған металды арнайы қалыпқа құю арқылы дайын әшекей пішінін алу.'],
  ['Соғу', 'Пішіні мен өлшемін келтіру үшін металды соққылап өңдеу.'],
  ['Шекімелеу', 'Металл тілікшеге бедерлі бейне, жазу, сурет нақышын түсіру.'],
  ['Бүршіктеу', 'Күміс сымның қиындыларын қызған көмірде балқытып, ұсақ домалақ түйіршік алу және онымен безендіру.'],
  ['Филигрань', 'Жіңішке күміс сымнан өрнек жасап, металл негізге дәнекерлеу.'],
];
const TOOLS = [
  { k: 'tisteuik', n: 'Тістеуік', d: 'Сымды қию үшін қолданылады.' },
  { k: 'zhalpaq', n: 'Жалпақ қысқаш', d: 'Сымды иіп, бүгу және мықтап ұстау үшін.' },
  { k: 'dongelek', n: 'Дөңгелек қысқаш', d: 'Сымнан шығыршық, ілмек, бұйра жасау үшін.' },
  { k: 'balga', n: 'Балға', d: 'Металды соққылап, пішін беру (соғу) үшін.' },
  { k: 'tos', n: 'Төс', d: 'Металды үстіне қойып соғатын темір тұғыр.' },
  { k: 'egeu', n: 'Егеу', d: 'Металдың бұдырын тегістеп, жиегін түзету үшін.' },
  { k: 'ara', n: 'Зергер арасы', d: 'Жұқа металл тілікшені нобай бойынша кесу үшін.' },
  { k: 'zhalyn', n: 'Дәнекерлегіш шам', d: 'Металды қыздырып күйдіру және бөлшектерді дәнекерлеу үшін.' },
  { k: 'tugyr', n: 'Сақина тұғыры', d: 'Сақинаға дөңгелек пішін беріп, өлшемін анықтау үшін.' },
  { k: 'kozildirik', n: 'Қорғаныс көзілдірігі', d: 'Сым ұштарынан, ұшқыннан көзді қорғау үшін.' },
];
const SAFETY = [
  ['Сымды тікбұрыштап қию керек.', true], ['Сабы зақымданған құралмен жұмыс істеуге болады.', false],
  ['Жұмыс орнында бөгде заттар болмауы керек.', true], ['Сымның өткір ұштары денеге тимеуі керек.', true],
  ['Құралды сабынан босаң ұстаған дұрыс.', false], ['Жұмыс аяқталған соң құралдарды орнына қою керек.', true],
  ['Сыммен жұмыста қорғаныс көзілдірігі мен қолғап қажет емес.', false], ['Асықпай, өзіңе ыңғайлы түрде жұмыс істеу керек.', true],
];
const QUESTS = [
  { id: 'q1', who: 'Әженің тапсырысы', text: 'Күміс білезік, қошқар мүйіз өрнегі, ақық тас', need: { item: 'bilezik', metal: 'kumis', orn: 'qoshqar', stone: 'aqyq' }, xp: 60 },
  { id: 'q2', who: 'Апайдың тапсырысы', text: 'Алтын айсырға, маржан тас', need: { item: 'syrga', metal: 'altyn', stone: 'marjan' }, xp: 50 },
  { id: 'q3', who: 'Ағаның тапсырысы', text: 'Мыс сақина, төрт тарап өрнегі, тассыз', need: { item: 'saqina', metal: 'mys', orn: 'romb', stone: 'none' }, xp: 50 },
  { id: 'q4', who: 'Қыз ұзату тойына', text: 'Күміс шолпы, інжу', need: { item: 'sholpy', metal: 'kumis', stone: 'inju' }, xp: 60 },
  { id: 'q5', who: 'Мұражайдың тапсырысы', text: 'Күміс тұмар, ит құйрық өрнегі, көгілдір тас', need: { item: 'tumar', metal: 'kumis', orn: 'itquyryq', stone: 'piruza' }, xp: 70 },
  { id: 'q6', who: 'Шеберлік байқауына', text: 'Өз өрнегің салынған кез келген бұйым', need: { orn: 'custom' }, xp: 80 },
];
const LEVELS = [[0, 'Шәкірт'], [120, 'Көмекші шебер'], [300, 'Шебер'], [550, 'Зергер'], [900, 'Ұста-зергер']];
const BADGES = {
  museum: 'Қазына зерттеушісі', material: 'Материалтанушы', tools: 'Құрал білгірі', safety: 'Қауіпсіздік сақшысы',
  ring: 'Алғашқы жүзік', wire: 'Сым шебері', ornament: 'Өрнекші', quest: 'Тапсырыс орындаушы', gallery: 'Көрмеге қатысушы',
};

/* ---------------- сақтау ---------------- */
const store = {
  get(k, d) { try { const v = localStorage.getItem('zl_' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('zl_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
};
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

/* ---------------- дыбыс ---------------- */
let actx = null;
function audio() { if (!actx) { try { actx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { } } if (actx && actx.state === 'suspended') actx.resume(); return actx; }
function clink(pitch = 1) {
  const a = audio(); if (!a) return; const t = a.currentTime;
  [1, 2.76, 5.4, 8.9].forEach((m, i) => {
    const o = a.createOscillator(), g = a.createGain(); o.type = 'sine'; o.frequency.value = 820 * pitch * m;
    g.gain.setValueAtTime(0.16 / (i + 1), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5 / (i * 0.6 + 1));
    o.connect(g).connect(a.destination); o.start(t); o.stop(t + 0.6);
  });
}
function chime() { const a = audio(); if (!a) return; const t = a.currentTime; [0, 0.09, 0.18].forEach((d, i) => { const o = a.createOscillator(), g = a.createGain(); o.type = 'triangle'; o.frequency.value = [880, 1175, 1568][i]; g.gain.setValueAtTime(0.12, t + d); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.5); o.connect(g).connect(a.destination); o.start(t + d); o.stop(t + d + 0.55); }); }
let roarNode = null;
function roar(on) {
  const a = audio(); if (!a) return;
  if (on && !roarNode) {
    const b = a.createBuffer(1, a.sampleRate, a.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const s = a.createBufferSource(); s.buffer = b; s.loop = true; const f = a.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 700; const g = a.createGain(); g.gain.value = 0.07;
    s.connect(f).connect(g).connect(a.destination); s.start(); roarNode = { s, g };
  } else if (!on && roarNode) { roarNode.s.stop(); roarNode = null; }
}

/* ---------------- текстуралар ---------------- */
function woodTexture() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#3a2417'; x.fillRect(0, 0, 1024, 512);
  for (let i = 0; i < 220; i++) {
    const y = Math.random() * 512, h = 1 + Math.random() * 3; x.strokeStyle = `rgba(${20 + Math.random() * 40},${10 + Math.random() * 20},5,${0.25 + Math.random() * 0.35})`; x.lineWidth = h;
    x.beginPath(); x.moveTo(0, y); for (let px = 0; px <= 1024; px += 32) x.lineTo(px, y + Math.sin(px / 90 + i) * 6 + Math.sin(px / 23) * 1.5); x.stroke();
  }
  for (let k = 0; k < 6; k++) { const cx = Math.random() * 1024, cy = Math.random() * 512; for (let r = 4; r < 30; r += 4) { x.strokeStyle = 'rgba(20,10,4,.25)'; x.lineWidth = 1.5; x.beginPath(); x.ellipse(cx, cy, r * 2.2, r * 0.7, 0, 0, Math.PI * 2); x.stroke(); } }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(2, 1); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// Өрнек тайлы: ақ фонда қара сызық (қаралау) — color және bump картасына
function drawMotif(x, key, s, ox, oy) {
  x.save(); x.translate(ox, oy); x.lineCap = 'round'; x.lineJoin = 'round'; x.strokeStyle = '#000'; x.fillStyle = '#000'; x.lineWidth = s * 0.075;
  const spiral = (cx, cy, r0, a0, turns, dir) => { x.beginPath(); for (let i = 0; i <= 60; i++) { const t = i / 60, a = a0 + dir * t * turns * Math.PI * 2, r = r0 * (1 - 0.78 * t); const px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; i ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); };
  const c = s / 2;
  if (key === 'qoshqar') {
    x.beginPath(); x.moveTo(c, s * 0.92); x.lineTo(c, s * 0.42); x.stroke();
    spiral(c - s * 0.2, s * 0.36, s * 0.2, 0, 1.15, -1); spiral(c + s * 0.2, s * 0.36, s * 0.2, Math.PI, 1.15, 1);
    spiral(c - s * 0.17, s * 0.8, s * 0.12, 0, 0.95, 1); spiral(c + s * 0.17, s * 0.8, s * 0.12, Math.PI, 0.95, -1);
  } else if (key === 'synyq') {
    const hook = sx => { x.beginPath(); x.moveTo(c, s * 0.9); x.lineTo(c, s * 0.5); x.lineTo(c + sx * s * 0.34, s * 0.5); x.lineTo(c + sx * s * 0.34, s * 0.16); x.lineTo(c + sx * s * 0.12, s * 0.16); x.lineTo(c + sx * s * 0.12, s * 0.34); x.stroke(); };
    hook(1); hook(-1);
  } else if (key === 'tuye') {
    x.beginPath(); x.arc(c, c, s * 0.1, 0, Math.PI * 2); x.fill();
    for (let k = 0; k < 4; k++) { const a = Math.PI / 4 + k * Math.PI / 2; x.beginPath(); x.ellipse(c + Math.cos(a) * s * 0.26, c + Math.sin(a) * s * 0.26, s * 0.13, s * 0.08, a, 0, Math.PI * 2); x.stroke(); }
  } else if (key === 'qus') {
    for (let k = 0; k < 2; k++) { const yy = s * (0.3 + k * 0.42); x.beginPath(); x.moveTo(s * 0.08, yy); x.quadraticCurveTo(c, yy - s * 0.22, s * 0.8, yy); x.quadraticCurveTo(s * 0.9, yy + s * 0.08, s * 0.72, yy + s * 0.12); x.stroke(); }
  } else if (key === 'itquyryq') {
    x.beginPath(); x.moveTo(0, s * 0.82); x.lineTo(s, s * 0.82); x.stroke();
    x.beginPath(); x.moveTo(0, s * 0.82); x.bezierCurveTo(s * 0.25, s * 0.82, s * 0.55, s * 0.72, s * 0.55, s * 0.45); x.stroke();
    spiral(s * 0.4, s * 0.45, s * 0.15, 0, 0.9, -1);
  } else if (key === 'romb') {
    x.beginPath(); x.moveTo(c, s * 0.1); x.lineTo(s * 0.9, c); x.lineTo(c, s * 0.9); x.lineTo(s * 0.1, c); x.closePath(); x.stroke();
    x.beginPath(); x.moveTo(c, s * 0.3); x.lineTo(s * 0.7, c); x.lineTo(c, s * 0.7); x.lineTo(s * 0.3, c); x.closePath(); x.stroke();
    x.beginPath(); x.arc(c, c, s * 0.05, 0, Math.PI * 2); x.fill();
    [[0, 0], [s, 0], [0, s], [s, s]].forEach(([a, b]) => { x.beginPath(); x.arc(a, b, s * 0.07, 0, Math.PI * 2); x.fill(); });
  }
  x.restore();
}
let customCanvas = null; // оқушы салған өрнек (квадрат)
function ornamentCanvas(key) {
  const s = 256, c = document.createElement('canvas'); c.width = s * 4; c.height = s; const x = c.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, s);
  if (key && key !== 'none') for (let i = 0; i < 4; i++) {
    if (key === 'custom' && customCanvas) x.drawImage(customCanvas, i * s + s * 0.08, s * 0.08, s * 0.84, s * 0.84);
    else drawMotif(x, key, s * 0.84, i * s + s * 0.08, s * 0.08);
  }
  x.fillStyle = '#000'; x.fillRect(0, 0, c.width, 7); x.fillRect(0, s - 7, c.width, 7);
  return c;
}
const texCache = {};
function ornamentTex(key) {
  if (key !== 'custom' && texCache[key]) return texCache[key];
  const cv = ornamentCanvas(key);
  const col = document.createElement('canvas'); col.width = cv.width; col.height = cv.height; const x = col.getContext('2d');
  x.drawImage(cv, 0, 0); const d = x.getImageData(0, 0, col.width, col.height); for (let i = 0; i < d.data.length; i += 4) { const v = d.data[i]; const k = 0.32 + 0.68 * v / 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * k; } x.putImageData(d, 0, 0);
  const map = new THREE.CanvasTexture(col); map.colorSpace = THREE.SRGBColorSpace;
  const bump = new THREE.CanvasTexture(cv);
  [map, bump].forEach(t => { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; });
  const r = { map, bump }; if (key !== 'custom') texCache[key] = r; return r;
}

/* ---------------- материалдар ---------------- */
function metalMat(key, opt = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: METALS[key].color, metalness: 1, roughness: opt.rough ?? 0.2, clearcoat: 0.2, clearcoatRoughness: 0.3, envMapIntensity: 1.35 });
  if (opt.orn && opt.orn !== 'none') { const t = ornamentTex(opt.orn); m.map = t.map.clone(); m.bumpMap = t.bump.clone(); m.map.needsUpdate = m.bumpMap.needsUpdate = true; m.bumpScale = opt.bump ?? 3; if (opt.repeat) { m.map.repeat.set(opt.repeat, 1); m.bumpMap.repeat.set(opt.repeat, 1); } }
  return m;
}
function stoneMat(key) {
  const s = STONES[key];
  if (s.kind === 'pearl') return new THREE.MeshPhysicalMaterial({ color: s.color, roughness: 0.25, metalness: 0, sheen: 1, sheenColor: 0xffe8f0, iridescence: 0.6, clearcoat: 1 });
  if (s.kind === 'facet') return new THREE.MeshPhysicalMaterial({ color: s.color, roughness: 0.04, metalness: 0, transmission: s.trans, ior: 1.7, thickness: 0.3, clearcoat: 1, flatShading: true, emissive: s.color, emissiveIntensity: 0.08 });
  return new THREE.MeshPhysicalMaterial({ color: s.color, roughness: 0.22, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.08, transmission: s.trans || 0, thickness: 0.2 });
}
function stoneMesh(key, r = 0.2) {
  const s = STONES[key]; let g;
  if (s.kind === 'facet') g = new THREE.LatheGeometry([new THREE.Vector2(0, -r * 0.75), new THREE.Vector2(r, 0), new THREE.Vector2(r * 0.86, r * 0.28), new THREE.Vector2(r * 0.5, r * 0.42), new THREE.Vector2(0, r * 0.42)], 10);
  else if (s.kind === 'pearl') g = new THREE.SphereGeometry(r * 0.9, 32, 24);
  else { g = new THREE.SphereGeometry(r, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, 0.62, 1); }
  const m = new THREE.Mesh(g, stoneMat(key)); m.castShadow = true; return m;
}

/* ---------------- геометрия: иілетін тілікше ---------------- */
// L ұзындық, bend 0..1 (1 = тұйық сақина), w ені, t қалыңдығы. Ұзына бойы X, ені Z, дөңгелек ортасы (0,R+t)
function bandGeometry(L, bend, w, t, segs = 180) {
  const th = Math.max(bend * Math.PI * 2, 1e-4), R = L / th;
  const pos = [], nor = [], uv = [], idx = [];
  const P = s => { const f = s / R; return [R * Math.sin(f), R * (1 - Math.cos(f)) + t, -Math.sin(f), Math.cos(f)]; };
  const face = (fn) => {
    const base = pos.length / 3; for (let i = 0; i <= segs; i++) { const s = -L / 2 + L * i / segs; for (let j = 0; j < 2; j++) { const r = fn(s, j, i / segs); pos.push(...r.p); nor.push(...r.n); uv.push(...r.uv); } }
    // үшбұрыш бағыты берілген нормальға сай болсын
    const v = k => new THREE.Vector3(pos[(base + k) * 3], pos[(base + k) * 3 + 1], pos[(base + k) * 3 + 2]);
    const m = Math.floor(segs / 2) * 2; const tn = new THREE.Vector3().subVectors(v(m + 1), v(m)).cross(new THREE.Vector3().subVectors(v(m + 2), v(m)));
    const flip = tn.dot(new THREE.Vector3(nor[(base + m) * 3], nor[(base + m) * 3 + 1], nor[(base + m) * 3 + 2])) < 0;
    for (let i = 0; i < segs; i++) { const a = base + i * 2; flip ? idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3) : idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
  };
  // сыртқы бет
  face((s, j, u) => { const [x, y, nx, ny] = P(s); return { p: [x - nx * t, y - ny * t, (j ? 1 : -1) * w / 2], n: [-nx, -ny, 0], uv: [u, j] }; });
  // ішкі бет
  face((s, j, u) => { const [x, y, nx, ny] = P(s); return { p: [x, y, (j ? -1 : 1) * w / 2], n: [nx, ny, 0], uv: [u, j] }; });
  // бүйір беттер
  [1, -1].forEach(z => face((s, j, u) => { const [x, y, nx, ny] = P(s); const o = j ? t : 0; return { p: [x - nx * o, y - ny * o, z * w / 2], n: [0, 0, z], uv: [u, j * 0.1] }; }));
  // ұштары
  [-L / 2, L / 2].forEach((s, e) => { const [x, y, nx, ny] = P(s); const f = s / R, tx = Math.cos(f) * (e ? 1 : -1), ty = Math.sin(f) * (e ? 1 : -1); const b = pos.length / 3; [[0, -1], [0, 1], [t, -1], [t, 1]].forEach(([o, z]) => { pos.push(x - nx * o, y - ny * o, z * w / 2); nor.push(tx, ty, 0); uv.push(0, 0); });
    const P0 = new THREE.Vector3(pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]), P1 = new THREE.Vector3(pos[b * 3 + 3], pos[b * 3 + 4], pos[b * 3 + 5]), P2 = new THREE.Vector3(pos[b * 3 + 6], pos[b * 3 + 7], pos[b * 3 + 8]);
    const fl = new THREE.Vector3().subVectors(P1, P0).cross(new THREE.Vector3().subVectors(P2, P0)).dot(new THREE.Vector3(tx, ty, 0)) < 0;
    fl ? idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3) : idx.push(b, b + 1, b + 2, b + 1, b + 3, b + 2); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.userData = { R, top: 2 * R + t };
  return g;
}
// Сым: доға + ұштарындағы бұйралар
function wireGeometry(L, bend, curl, r = 0.028) {
  const th = Math.max(bend * Math.PI * 2, 1e-4), R = L / th, pts = [];
  const arc = s => { const f = s / R; return new THREE.Vector3(R * Math.sin(f), R * (1 - Math.cos(f)) + r, 0); };
  const N = 80;
  const curlPts = (end) => { // end: +1 оң ұш, -1 сол ұш
    const s = end * L / 2, f = s / R; const p = arc(s); const tan = new THREE.Vector3(Math.cos(f) * end, Math.sin(f) * end, 0);
    const out = []; if (curl <= 0.01) return out; const rr = 0.11; const nrm = new THREE.Vector3(-Math.sin(f), Math.cos(f), 0); // ішке
    const side = new THREE.Vector3(0, 0, 1); const cen = p.clone().add(side.clone().multiplyScalar(rr * end));
    for (let i = 1; i <= 40; i++) { const a = i / 40 * curl * Math.PI * 2.2, rad = rr * (1 - 0.6 * i / 40); const v = cen.clone().add(side.clone().multiplyScalar(-Math.cos(a) * rad * end)).add(tan.clone().multiplyScalar(Math.sin(a) * rad)); v.add(nrm.clone().multiplyScalar(-0.0)); out.push(v); }
    return out;
  };
  const left = curlPts(-1).reverse(); pts.push(...left);
  for (let i = 0; i <= N; i++) pts.push(arc(-L / 2 + L * i / N));
  pts.push(...curlPts(1));
  const curve = new THREE.CatmullRomCurve3(pts); const g = new THREE.TubeGeometry(curve, 320, r, 10, false); g.userData = { R, top: 2 * R + r * 2 }; return g;
}

/* ---------------- бұйымдар ---------------- */
function link(r, tube, mat) { return new THREE.Mesh(new THREE.TorusGeometry(r, tube, 8, 20), mat); }
function chain(n, mat, step = 0.07) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const l = link(step * 0.55, 0.011, mat); l.position.y = -i * step; l.rotation.y = i % 2 ? Math.PI / 2 : 0; g.add(l); } return g; }
function chainAlong(curve, n, mat, r = 0.03) { const g = new THREE.Group(); for (let i = 0; i <= n; i++) { const p = curve.getPointAt(i / n), tg = curve.getTangentAt(i / n); const l = link(r, r * 0.3, mat); l.position.copy(p); l.lookAt(p.clone().add(tg)); l.rotateY(Math.PI / 2); if (i % 2) l.rotateX(Math.PI / 2); g.add(l); } return g; }
function drop(stone, mat, n) { const g = new THREE.Group(); const c = chain(n, mat); g.add(c); const b = new THREE.Mesh(new THREE.SphereGeometry(0.035, 16, 12), mat); b.position.y = -n * 0.07 - 0.02; g.add(b); if (stone !== 'none') { const s = stoneMesh(stone, 0.06); s.rotation.x = Math.PI; s.position.y = -n * 0.07 - 0.08; g.add(s); } return g; }
function plate(shape, depth, mat) { const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 3, curveSegments: 40 }); g.center(); const m = new THREE.Mesh(g, mat); m.castShadow = true; return m; }
function planarUV(g, k = 1) { g.computeBoundingBox(); const b = g.boundingBox, p = g.attributes.position, uv = []; for (let i = 0; i < p.count; i++) uv.push((p.getX(i) - b.min.x) / (b.max.x - b.min.x) * k, (p.getY(i) - b.min.y) / (b.max.y - b.min.y)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); }

function buildItem(d) {
  const { item, metal, stone, orn } = d; const size = d.size ?? 1;
  const g = new THREE.Group(); const sway = [];
  const plain = metalMat(metal, { rough: d.rough });
  if (item === 'saqina') {
    const R = 0.42, w = 0.3 * size + 0.12, L = Math.PI * 2 * R;
    const band = new THREE.Mesh(bandGeometry(L, 1, w, 0.07), metalMat(metal, { orn, repeat: Math.max(3, Math.round(L / w / 1.2)), rough: d.rough }));
    band.castShadow = true; g.add(band);
    const top = band.geometry.userData.top;
    const bez = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.09, 40), plain); bez.position.y = top + 0.03; g.add(bez);
    for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const b = new THREE.Mesh(new THREE.SphereGeometry(0.022, 10, 8), plain); b.position.set(Math.cos(a) * 0.205, top + 0.08, Math.sin(a) * 0.205); g.add(b); }
    if (stone !== 'none') { const s = stoneMesh(stone, 0.17); s.position.y = top + 0.08; g.add(s); }
    else { const c = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.02, 40), metalMat(metal, { orn: orn === 'none' ? 'none' : orn, rough: d.rough })); c.position.y = top + 0.085; g.add(c); }
  } else if (item === 'bilezik') {
    const L = 4.2, w = 0.45 + 0.3 * size;
    const band = new THREE.Mesh(bandGeometry(L, 0.86, w, 0.06), metalMat(metal, { orn, repeat: Math.round(L / w), rough: d.rough }));
    band.castShadow = true; band.rotation.z = Math.PI; band.position.y = band.geometry.userData.top; g.add(band);
    if (stone !== 'none') { const R = band.geometry.userData.R, rr = R + 0.07, Y = new THREE.Vector3(0, 1, 0); [-0.6, 0, 0.6].forEach(a => { const s = stoneMesh(stone, a ? 0.075 : 0.1); const n = new THREE.Vector3(Math.sin(a), Math.cos(a), 0); s.position.set(n.x * rr, R + n.y * rr, 0); s.quaternion.setFromUnitVectors(Y, n); g.add(s); const bz = new THREE.Mesh(new THREE.CylinderGeometry(a ? 0.09 : 0.115, a ? 0.08 : 0.1, 0.04, 32), plain); bz.position.set(n.x * (rr - 0.02), R + n.y * (rr - 0.02), 0); bz.quaternion.copy(s.quaternion); g.add(bz); }); }
  } else if (item === 'syrga') {
    [-0.42, 0.42].forEach((x0, k) => {
      const e = new THREE.Group(); e.position.set(x0, 1.45, 0);
      const hook = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, 0.16, 0.02), new THREE.Vector3(-0.08, 0.26, 0), new THREE.Vector3(-0.16, 0.16, -0.02), new THREE.Vector3(-0.15, 0.05, 0)]), 40, 0.012, 8), plain); e.add(hook);
      const sh = new THREE.Shape(); sh.absarc(0, 0, 0.34, 0, Math.PI * 2, false); const hole = new THREE.Path(); hole.absarc(0, 0.12, 0.27, 0, Math.PI * 2, true); sh.holes.push(hole);
      const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: 60 }); geo.translate(0, 0, -0.02); planarUV(geo, 1);
      const moon = new THREE.Mesh(geo, metalMat(metal, { orn, repeat: 1, rough: d.rough, bump: 2 })); moon.position.y = -0.3; moon.castShadow = true; e.add(moon);
      if (stone !== 'none') { const s = stoneMesh(stone, 0.07); s.rotation.x = Math.PI / 2; s.position.set(0, -0.53, 0.04); e.add(s); }
      for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.42; const dr = drop(stone, plain, 3 + (i === 2 ? 2 : 0)); dr.position.set(Math.cos(a) * 0.34, -0.3 + Math.sin(a) * 0.34, 0); e.add(dr); sway.push({ o: dr, ph: i + k * 3, amp: 0.12 }); }
      sway.push({ o: e, ph: k * 2, amp: 0.04 }); g.add(e);
    }); g.userData.flat = true;
  } else if (item === 'sholpy') {
    const e = new THREE.Group(); e.position.y = 1.55;
    const ring = link(0.1, 0.02, plain); e.add(ring);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.05, 48), [metalMat(metal, { rough: d.rough }), metalMat(metal, { orn, repeat: 1, rough: d.rough, bump: 2 }), plain]); disc.rotation.x = Math.PI / 2; disc.position.y = -0.42; e.add(disc);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.025, 10, 64), plain); rim.position.y = -0.42; e.add(rim);
    const c1 = chain(2, plain); c1.position.y = -0.08; e.add(c1);
    if (stone !== 'none') { const s = stoneMesh(stone, 0.11); s.rotation.x = Math.PI / 2; s.position.set(0, -0.42, 0.05); e.add(s); }
    for (let i = 0; i < 7; i++) { const x0 = (i - 3) * 0.085; const dr = drop(stone === 'none' ? 'none' : stone, plain, 4 + (3 - Math.abs(i - 3))); dr.position.set(x0, -0.74 + Math.abs(i - 3) * 0.02, 0); const bell = new THREE.Mesh(new THREE.SphereGeometry(0.04, 16, 12), plain); bell.position.y = -(4 + (3 - Math.abs(i - 3))) * 0.07 - 0.02; e.add(dr); sway.push({ o: dr, ph: i * 0.7, amp: 0.1 }); }
    sway.push({ o: e, ph: 0, amp: 0.035 }); g.add(e); g.userData.flat = true;
  } else if (item === 'alqa') {
    const pts = []; for (let i = 0; i <= 48; i++) { const a = -Math.PI * 0.92 + i / 48 * Math.PI * 1.84; pts.push(new THREE.Vector3(0.62 * Math.sin(a), 1.02 + 0.9 * (1 - Math.cos(a)) / 2, -0.35 * (1 - Math.cos(a)) / 2)); }
    const curve = new THREE.CatmullRomCurve3(pts); g.add(chainAlong(curve, 96, plain, 0.026));
    const bottom = curve.getPointAt(0.5);
    const sh = new THREE.Shape(); sh.moveTo(-0.3, 0); sh.lineTo(0.3, 0); sh.lineTo(0, -0.42); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.02, bevelSegments: 3 }); geo.translate(0, 0, -0.025); planarUV(geo);
    const t = new THREE.Mesh(geo, metalMat(metal, { orn, repeat: 1, rough: d.rough, bump: 2 })); t.position.copy(bottom).add(new THREE.Vector3(0, -0.06, 0.03)); t.castShadow = true; g.add(t);
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.66, 20), plain); bar.rotation.z = Math.PI / 2; bar.position.copy(t.position); g.add(bar);
    if (stone !== 'none') { const s = stoneMesh(stone, 0.08); s.rotation.x = Math.PI / 2; s.position.copy(t.position).add(new THREE.Vector3(0, -0.15, 0.05)); g.add(s); }
    [-0.2, -0.1, 0, 0.1, 0.2].forEach((x0, i) => { const dr = drop(stone, plain, i === 2 ? 3 : 2); dr.position.copy(t.position).add(new THREE.Vector3(x0, -0.42 * (1 - Math.abs(x0) / 0.3), 0.02)); g.add(dr); sway.push({ o: dr, ph: i, amp: 0.1 }); });
    g.userData.flat = true;
  } else if (item === 'tumar') {
    const e = new THREE.Group(); e.position.y = 1.4;
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.9, 32), [metalMat(metal, { orn, repeat: 2, rough: d.rough, bump: 2 }), plain, plain]); tube.rotation.z = Math.PI / 2; e.add(tube);
    [-0.47, 0.47].forEach(x0 => { const cap = new THREE.Mesh(new THREE.SphereGeometry(0.1, 20, 14), plain); cap.position.x = x0; e.add(cap); });
    { const pts = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * i / 30; pts.push(new THREE.Vector3(-0.5 * Math.cos(a), 0.05 + 0.55 * Math.sin(a), 0)); } e.add(chainAlong(new THREE.CatmullRomCurve3(pts), 44, plain, 0.024)); }
    const sh = new THREE.Shape(); sh.moveTo(-0.45, 0); sh.lineTo(0.45, 0); sh.lineTo(0, -0.62); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.02, bevelSize: 0.025, bevelSegments: 3 }); geo.translate(0, 0, -0.03); planarUV(geo);
    const tri = new THREE.Mesh(geo, metalMat(metal, { orn, repeat: 1, rough: d.rough, bump: 2 })); tri.position.y = -0.1; tri.castShadow = true; e.add(tri);
    if (stone !== 'none') { const s = stoneMesh(stone, 0.11); s.rotation.x = Math.PI / 2; s.position.set(0, -0.3, 0.06); e.add(s); }
    for (let i = 0; i < 5; i++) { const x0 = (i - 2) * 0.17; const dr = drop(stone, plain, 3 + (i === 2 ? 2 : 0)); dr.position.set(x0 * (1 - 0.0), -0.12 - (0.62 - Math.abs(x0) * 1.38) * 0 - 0.02, 0); if (Math.abs(x0) < 0.45) dr.position.y = -0.1 - 0.62 * (1 - Math.abs(x0) / 0.45); e.add(dr); sway.push({ o: dr, ph: i, amp: 0.1 }); }
    sway.push({ o: e, ph: 0, amp: 0.03 }); g.add(e); g.userData.flat = true;
  }
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  g.userData.sway = sway; return g;
}

/* ---------------- құрал суреттері (SVG) ---------------- */
const TOOL_SVG = {
  tisteuik: '<path d="M14 54 L30 30 M50 54 L34 30" stroke-width="7"/><path d="M30 30 L26 10 Q32 6 32 18 M34 30 L38 10 Q32 6 32 18" stroke-width="4"/><circle cx="32" cy="30" r="3.5"/>',
  zhalpaq: '<path d="M16 56 L29 32 M48 56 L35 32" stroke-width="7"/><rect x="27" y="6" width="10" height="26" rx="2"/>',
  dongelek: '<path d="M16 56 L29 32 M48 56 L35 32" stroke-width="7"/><path d="M29 32 L30 8 M35 32 L34 8" stroke-width="5"/>',
  balga: '<rect x="12" y="10" width="40" height="13" rx="3"/><path d="M32 23 L32 58" stroke-width="7"/>',
  tos: '<path d="M8 20 H52 Q58 20 58 26 L44 28 V42 H50 V52 H14 V42 H20 V28 Q8 28 8 20Z"/>',
  egeu: '<path d="M32 4 L32 40" stroke-width="9"/><path d="M27 12 H37 M27 18 H37 M27 24 H37 M27 30 H37" stroke-width="1.5" class="ln"/><path d="M32 40 L32 60" stroke-width="5"/>',
  ara: '<path d="M14 12 H50 V48" stroke-width="4" fill="none"/><path d="M14 12 V50" stroke-width="1.5"/><path d="M50 48 L50 60" stroke-width="7"/>',
  zhalyn: '<rect x="8" y="34" width="34" height="14" rx="5"/><path d="M42 41 H52" stroke-width="5"/><path d="M53 41 Q62 34 58 26 Q60 34 55 36 Q58 30 55 28" class="fl"/>',
  tugyr: '<path d="M22 8 L42 8 L36 56 L28 56Z"/><path d="M24 20 H40 M25 30 H39 M26 40 H38" stroke-width="1.5" class="ln"/>',
  kozildirik: '<circle cx="19" cy="34" r="11" fill="none" stroke-width="5"/><circle cx="45" cy="34" r="11" fill="none" stroke-width="5"/><path d="M30 33 H34 M8 30 L2 24 M56 30 L62 24" stroke-width="4"/>',
};
const toolIcon = k => `<svg viewBox="0 0 64 64" class="ti" aria-hidden="true">${TOOL_SVG[k]}</svg>`;

/* ---- зергерлік фотостудия жарығы (шағылысу үшін) ---- */
function studioEnv() {
  const env = new THREE.Scene();
  const c = document.createElement('canvas'); c.width = 64; c.height = 256; const x = c.getContext('2d');
  const gr = x.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#fff6e6'); gr.addColorStop(0.35, '#c4c0b9'); gr.addColorStop(0.55, '#6f655d'); gr.addColorStop(0.75, '#3b2a1d'); gr.addColorStop(1, '#17100b'); x.fillStyle = gr; x.fillRect(0, 0, 64, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  env.add(new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide })));
  const box = (w, h, pos, col, k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(...pos); m.lookAt(0, 0, 0); env.add(m); };
  box(10, 6, [0, 12, 4], 0xffffff, 3.2); box(6, 10, [-12, 3, 3], 0xfff0dc, 2.2); box(6, 10, [12, 3, 3], 0xe8fffb, 2.0); box(14, 4, [0, 4, -13], 0xffffff, 1.6); box(4, 8, [6, 2, 12], 0xffe0b0, 1.4); box(4, 8, [-7, 1, 12], 0xc8fff6, 1.2);
  return env;
}

/* ================= ЗЕРТХАНА ================= */
export function createLab(root, hooks = {}) {
  const ui = {};
  root.innerHTML = `
  <div class="lab-stage"><canvas class="lab-canvas"></canvas>
    <div class="lab-hint" id="labHint"></div>
    <div class="lab-toast" id="labToast" role="status"></div>
    <div class="lab-fx" id="labFx"></div>
  </div>
  <aside class="lab-panel" id="labPanel"></aside>`;
  const canvas = root.querySelector('canvas'), panel = root.querySelector('#labPanel'), hint = root.querySelector('#labHint'), toast = root.querySelector('#labToast');

  /* ---- прогресс ---- */
  let prog = store.get('progress', { xp: 0, badges: [], quests: [], name: '' });
  function level() { let L = LEVELS[0], next = null; for (let i = 0; i < LEVELS.length; i++) { if (prog.xp >= LEVELS[i][0]) { L = LEVELS[i]; next = LEVELS[i + 1] || null; } } return { name: L[1], from: L[0], next }; }
  function addXP(n, why) { const before = level().name; prog.xp += n; store.set('progress', prog); const lv = level(); showToast(`+${n} ұпай · ${why}` + (lv.name !== before ? ` — жаңа деңгей: ${lv.name}!` : '')); if (lv.name !== before) burst(); hooks.onProgress && hooks.onProgress(prog, lv); }
  function badge(k) { if (prog.badges.includes(k)) return; prog.badges.push(k); store.set('progress', prog); setTimeout(() => showToast('Жаңа төсбелгі: ' + BADGES[k]), 1400); hooks.onProgress && hooks.onProgress(prog, level()); }
  let tt; function showToast(s) { toast.textContent = s; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2600); }
  function burst() { const fx = root.querySelector('#labFx'); fx.innerHTML = Array.from({ length: 26 }, (_, i) => `<i style="--a:${i * 360 / 26}deg;--d:${(i % 5) * 40}ms"></i>`).join(''); fx.classList.remove('go'); void fx.offsetWidth; fx.classList.add('go'); chime(); }

  /* ---- сахна ---- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(); scene.background = new THREE.Color(0x120b07); scene.fog = new THREE.Fog(0x120b07, 7, 16);
  const pmrem = new THREE.PMREMGenerator(renderer); scene.environment = pmrem.fromScene(studioEnv(), 0.02).texture;
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 60); camera.position.set(0, 1.7, 4.6);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.target.set(0, 0.9, 0); controls.minDistance = 1.2; controls.maxDistance = 8; controls.maxPolarAngle = Math.PI * 0.52; controls.enablePan = false;

  scene.add(new THREE.HemisphereLight(0xe6c9a0, 0x1a0e08, 0.35));
  const spot = new THREE.SpotLight(0xffe3b8, 60, 14, 0.55, 0.6, 1.6); spot.position.set(2.2, 5.2, 2.4); spot.castShadow = true; spot.shadow.mapSize.set(1024, 1024); spot.shadow.bias = -0.0004; scene.add(spot); spot.target.position.set(0, 0.6, 0); scene.add(spot.target);
  const rim = new THREE.DirectionalLight(0xd9a45b, 1.2); rim.position.set(-4, 3, -4); scene.add(rim);
  const forge = new THREE.PointLight(0xff6a1a, 0, 4, 2); forge.position.set(0, 1, 0.6); scene.add(forge);

  // үстел
  const bench = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 7), new THREE.MeshStandardMaterial({ map: woodTexture(), roughness: 0.75 })); bench.position.y = -0.2; bench.receiveShadow = true; scene.add(bench);
  // барқыт тұғыр
  const velvet = new THREE.MeshPhysicalMaterial({ color: 0x2b1710, roughness: 1, sheen: 0.8, sheenRoughness: 0.6, sheenColor: 0x8a5a33, envMapIntensity: 0.25 });
  const ped = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.35, 0.34, 64), velvet); ped.position.y = 0.17; ped.receiveShadow = true; ped.castShadow = true; scene.add(ped);
  const pedRim = new THREE.Mesh(new THREE.TorusGeometry(1.3, 0.025, 10, 80), metalMat('altyn', { rough: 0.25 })); pedRim.rotation.x = Math.PI / 2; pedRim.position.y = 0.34; scene.add(pedRim);
  // артқы қабырға: ою-өрнекті панно
  const wallC = document.createElement('canvas'); wallC.width = 1024; wallC.height = 512; { const x = wallC.getContext('2d'); const gr = x.createRadialGradient(512, 300, 50, 512, 300, 620); gr.addColorStop(0, '#312114'); gr.addColorStop(1, '#100b07'); x.fillStyle = gr; x.fillRect(0, 0, 1024, 512); x.globalAlpha = 0.12; x.strokeStyle = '#000'; for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) { x.save(); x.filter = 'none'; x.globalAlpha = 0.05; x.translate(0, 0); const tmp = document.createElement('canvas'); tmp.width = tmp.height = 128; const tx = tmp.getContext('2d'); drawMotif(tx, 'qoshqar', 120, 4, 4); x.drawImage(tmp, i * 128, j * 128); x.restore(); } }
  const wallT = new THREE.CanvasTexture(wallC); wallT.colorSpace = THREE.SRGBColorSpace;
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(22, 11), new THREE.MeshBasicMaterial({ map: wallT, fog: true })); wall.position.set(0, 4, -3.4); scene.add(wall);

  // реквизит: төс, балға, шам
  const iron = new THREE.MeshStandardMaterial({ color: 0x3b4246, metalness: 0.9, roughness: 0.45 });
  const anvil = new THREE.Group(); { const top = new THREE.Mesh(new RoundedBoxGeometry(1.1, 0.22, 0.42, 3, 0.04), iron); top.position.y = 0.55; const horn = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.6, 24), iron); horn.rotation.z = Math.PI / 2; horn.position.set(-0.8, 0.56, 0); const waist = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.3, 0.3), iron); waist.position.y = 0.3; const foot = new THREE.Mesh(new RoundedBoxGeometry(0.8, 0.16, 0.5, 2, 0.03), iron); foot.position.y = 0.08; anvil.add(top, horn, waist, foot); }
  anvil.position.set(-3.1, 0, 0.3); anvil.rotation.y = 0.4; anvil.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); scene.add(anvil);
  const woodH = new THREE.MeshStandardMaterial({ color: 0x8a5a33, roughness: 0.6 });
  function makeHammer() { const h = new THREE.Group(); const head = new THREE.Mesh(new RoundedBoxGeometry(0.42, 0.14, 0.14, 2, 0.03), iron); head.position.y = 0.72; const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.045, 0.8, 16), woodH); handle.position.y = 0.33; h.add(head, handle); h.traverse(o => o.castShadow = true); return h; }
  const restHammer = makeHammer(); restHammer.rotation.z = Math.PI / 2; restHammer.position.set(2.6, 0.08, 1.2); restHammer.rotation.y = -0.6; scene.add(restHammer);
  const lamp = new THREE.Group(); { const brass = metalMat('jez', { rough: 0.35 }); const base = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.08, 32), brass); base.position.y = 0.04; const a1 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 2.6, 12), brass); a1.position.set(0, 1.3, 0); const a2 = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 12), brass); a2.rotation.z = Math.PI / 2.6; a2.position.set(-0.66, 2.85, 0); const shade = new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.42, 32, 1, true), new THREE.MeshStandardMaterial({ color: 0x7a4a22, metalness: 0.6, roughness: 0.35, side: THREE.DoubleSide })); shade.position.set(-1.32, 3.05, 0); shade.rotation.z = 0.5; const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffe9c2 })); bulb.position.set(-1.26, 2.88, 0); lamp.add(base, a1, a2, shade, bulb); }
  lamp.position.set(3.4, 0, -1.4); lamp.traverse(o => { if (o.isMesh) o.castShadow = true; }); scene.add(lamp);

  // шаң бөлшектері жарық шоғында
  const dustN = 260, dustG = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3); for (let i = 0; i < dustN; i++) { dp[i * 3] = (Math.random() - 0.5) * 5; dp[i * 3 + 1] = Math.random() * 4; dp[i * 3 + 2] = (Math.random() - 0.5) * 4; } dustG.setAttribute('position', new THREE.BufferAttribute(dp, 3));
  const dust = new THREE.Points(dustG, new THREE.PointsMaterial({ color: 0xffe7c0, size: 0.018, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(dust);

  // ұшқындар
  const SP = 400, spG = new THREE.BufferGeometry(), spP = new Float32Array(SP * 3), spV = new Float32Array(SP * 3), spL = new Float32Array(SP); spG.setAttribute('position', new THREE.BufferAttribute(spP, 3)); spP.fill(-99);
  const sparks = new THREE.Points(spG, new THREE.PointsMaterial({ color: 0xffb35c, size: 0.045, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); scene.add(sparks); let spI = 0;
  function emit(pos, n = 30, speed = 2.2, color) { if (color) sparks.material.color.set(color); for (let k = 0; k < n; k++) { const i = spI++ % SP; spP[i * 3] = pos.x; spP[i * 3 + 1] = pos.y; spP[i * 3 + 2] = pos.z; const a = Math.random() * Math.PI * 2, u = Math.random(); spV[i * 3] = Math.cos(a) * speed * u; spV[i * 3 + 1] = (0.6 + Math.random()) * speed * 0.8; spV[i * 3 + 2] = Math.sin(a) * speed * u; spL[i] = 0.5 + Math.random() * 0.6; } }
  // жалын
  const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.5, 16, 1, true), new THREE.MeshBasicMaterial({ color: 0x66b8ff, transparent: true, opacity: 0.85, blending: THREE.AdditiveBlending, depthWrite: false })); flame.visible = false; scene.add(flame);
  const flameCore = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.28, 12, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false })); flame.add(flameCore); flameCore.position.y = -0.08;

  const composer = new EffectComposer(renderer); composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), 0.22, 0.45, 0.93); composer.addPass(bloom); composer.addPass(new OutputPass());

  function resize() { const r = canvas.parentElement.getBoundingClientRect(); const w = Math.max(1, r.width), h = Math.max(1, r.height); renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.fov = w < 600 ? 46 : 38; camera.updateProjectionMatrix(); }
  const ro = new ResizeObserver(resize); ro.observe(canvas.parentElement);

  /* ---- камера ауысуы ---- */
  let camTo = null;
  function fly(pos, tgt) { camTo = { p: new THREE.Vector3(...pos), t: new THREE.Vector3(...tgt), k: 0 }; }

  /* ---- дисплейдегі бұйым ---- */
  let display = null, design = store.get('design', { item: 'saqina', metal: 'kumis', stone: 'aqyq', orn: 'qoshqar', size: 1, name: '' });
  const holder = new THREE.Group(); holder.position.y = 0.34; scene.add(holder);
  function showItem(d, spin = true) {
    if (display) { holder.remove(display); disposeTree(display); }
    display = buildItem(d); holder.add(display);
    // ортаға қою
    const box = new THREE.Box3().setFromObject(display); const c = box.getCenter(new THREE.Vector3()); display.position.x -= c.x; display.position.z -= c.z; display.position.y -= box.min.y - 0.34 - 0.0;
    holder.userData.spin = spin;
  }
  function disposeTree(o) { o.traverse(m => { if (m.isMesh) { m.geometry.dispose(); (Array.isArray(m.material) ? m.material : [m.material]).forEach(x => x.dispose()); } }); }

  /* ---- материалдар залы: құймалар мен тастар ---- */
  const matGroup = new THREE.Group(); matGroup.visible = false; scene.add(matGroup); const pickables = [];
  Object.keys(METALS).forEach((k, i) => { const m = new THREE.Mesh(new RoundedBoxGeometry(0.62, 0.22, 0.32, 4, 0.06), metalMat(k, { rough: 0.18 })); m.position.set(-1.35 + i * 0.9, 0.11, 1.1); m.rotation.y = 0.15 * (i - 1.5); m.castShadow = true; m.userData.pick = { kind: 'metal', key: k }; matGroup.add(m); pickables.push(m); });
  Object.keys(STONES).filter(k => k !== 'none').forEach((k, i) => { const s = stoneMesh(k, 0.17); s.position.set(-1.5 + i * 0.6, STONES[k].kind === 'facet' ? 0.13 : 0.02, 2.0); s.userData.pick = { kind: 'stone', key: k }; matGroup.add(s); pickables.push(s); });
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2();
  canvas.addEventListener('click', e => {
    if (zone !== 'material') return; const r = canvas.getBoundingClientRect(); mouse.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(mouse, camera);
    const hit = ray.intersectObjects(pickables, true)[0]; if (!hit) return; let o = hit.object; while (o && !o.userData.pick) o = o.parent; if (o) selectMaterial(o.userData.pick);
  });

  /* ================= АЙМАҚТАР ================= */
  let zone = null, ctx = null;
  const ZONES = {
    museum: { t: 'Қазына', cam: [[0, 1.65, 4.0], [0, 0.95, 0]] },
    material: { t: 'Материалдар', cam: [[0, 2.9, 5.6], [0, 0.2, 1.4]] },
    tools: { t: 'Құралдар', cam: [[-1.6, 1.8, 3.6], [-2.4, 0.5, 0.3]] },
    workshop: { t: 'Шеберхана', cam: [[0, 1.9, 3.3], [0, 0.6, 0]] },
    ornament: { t: 'Өрнек', cam: [[0, 1.7, 4.6], [0, 0.95, 0]] },
    studio: { t: 'Студия', cam: [[0, 1.7, 4.3], [0, 0.95, 0]] },
    gallery: { t: 'Көрме', cam: [[0, 1.7, 4.3], [0, 0.95, 0]] },
  };
  function open(z, c) {
    if (c !== undefined) ctx = c;
    if (zone === 'workshop' && z !== 'workshop') ws.cleanup();
    zone = z; root.dataset.zone = z; const Z = ZONES[z]; fly(...Z.cam);
    matGroup.visible = z === 'material'; holder.visible = z !== 'material'; anvil.visible = true;
    hint.textContent = ''; hint.classList.remove('on');
    ({ museum: renderMuseum, material: renderMaterial, tools: renderTools, workshop: renderWorkshop, ornament: renderOrnament, studio: renderStudio, gallery: renderGallery })[z]();
    hooks.onZone && hooks.onZone(z);
  }
  const ctxLine = () => ctx ? `<p class="ctx">Сабақ тақырыбы: <b>${esc(ctx.title)}</b> · ${esc(ctx.grade)}-сынып</p>` : '';
  function setHint(s) { hint.textContent = s; hint.classList.toggle('on', !!s); }

  /* ---- Қазына (мұражай) ---- */
  let museumKey = 'saqina';
  function renderMuseum() {
    const it = ITEMS[museumKey]; const seen = store.get('seen', []);
    showItem({ item: museumKey, metal: 'kumis', stone: museumKey === 'syrga' ? 'marjan' : museumKey === 'sholpy' ? 'inju' : 'aqyq', orn: museumKey === 'tumar' ? 'itquyryq' : 'qoshqar', size: 1 });
    panel.innerHTML = `${ctxLine()}<h2>Зергер қазынасы</h2><p class="lead">Әшекейді таңда, айналдырып қара. Сұраққа жауап берсең, ұпай аласың.</p>
      <div class="chips" role="tablist">${Object.entries(ITEMS).map(([k, v]) => `<button class="chip ${k === museumKey ? 'on' : ''} ${seen.includes(k) ? 'done' : ''}" data-it="${k}">${v.short}</button>`).join('')}</div>
      <article class="card"><h3>${it.name}</h3><p class="meta">${it.where}</p><p>${it.text}</p><p class="src">Дереккөз: ${it.src}</p></article>
      <div class="quiz"><p class="qt">${it.q.t}</p>${it.q.a.map((a, i) => `<button class="opt" data-a="${i}">${a}</button>`).join('')}</div>
      <details class="card"><summary>Зергерлік әдістер</summary><dl class="dl">${TECH.map(([a, b]) => `<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl><p class="src">Дереккөз: 6-сынып, §12, 39-бет</p></details>`;
    panel.querySelectorAll('[data-it]').forEach(b => b.onclick = () => { museumKey = b.dataset.it; renderMuseum(); });
    panel.querySelectorAll('[data-a]').forEach(b => b.onclick = () => {
      const ok = +b.dataset.a === it.q.ok; b.classList.add(ok ? 'right' : 'wrong'); if (!ok) { clink(0.6); return; }
      panel.querySelectorAll('[data-a]').forEach(x => x.disabled = true);
      if (!seen.includes(museumKey)) { seen.push(museumKey); store.set('seen', seen); addXP(15, 'әшекейді таныдың'); if (seen.length >= 6) badge('museum'); } else chime();
    });
  }

  /* ---- Материалдар ---- */
  let matSel = { kind: 'metal', key: 'kumis' };
  function selectMaterial(p) { matSel = p; renderMaterial(); clink(p.kind === 'metal' ? 1 : 1.6); const seen = store.get('matSeen', []); const id = p.kind + p.key; if (!seen.includes(id)) { seen.push(id); store.set('matSeen', seen); if (seen.length === 10) { addXP(40, 'барлық материалды зерттедің'); badge('material'); } } }
  function renderMaterial() {
    const isM = matSel.kind === 'metal', d = isM ? METALS[matSel.key] : STONES[matSel.key];
    pickables.forEach(o => { const on = o.userData.pick.kind === matSel.kind && o.userData.pick.key === matSel.key; o.scale.setScalar(on ? 1.18 : 1); });
    setHint('Үстелдегі металға немесе тасқа бас');
    panel.innerHTML = `${ctxLine()}<h2>Материалтану</h2><p class="lead">Құймалар мен тастарды басып, қасиеттерін салыстыр.</p>
      <div class="seg"><button class="${isM ? 'on' : ''}" data-k="metal">Металдар</button><button class="${!isM ? 'on' : ''}" data-k="stone">Тастар</button></div>
      <div class="chips">${(isM ? Object.keys(METALS) : Object.keys(STONES).filter(k => k !== 'none')).map(k => `<button class="chip ${k === matSel.key ? 'on' : ''}" data-m="${k}">${(isM ? METALS : STONES)[k].name}</button>`).join('')}</div>
      <article class="card"><h3>${d.name}</h3>
      ${isM ? `<table class="props"><tr><th>Балқу температурасы</th><td>${d.melt}</td></tr><tr><th>Тығыздығы</th><td>${d.dens}</td></tr><tr><th>Қаттылығы (Моос)</th><td>${d.hard}</td></tr></table>`
        : `<table class="props"><tr><th>Қаттылығы (Моос)</th><td>${d.mohs}</td></tr><tr><th>Өңделуі</th><td>${d.kind === 'facet' ? 'қырлап өңделеді' : d.kind === 'pearl' ? 'табиғи күйінде' : 'дөңес (кабошон)'}</td></tr></table>`}
      <p>${d.note}</p><p class="src">Дереккөз: ${isM ? d.src : SRC6 + '; қаттылығы — қосымша мәлімет'}</p></article>
      <p class="small">Моос шкаласы: 1 — ең жұмсақ (тальк), 10 — ең қатты (алмас).</p>`;
    panel.querySelectorAll('[data-k]').forEach(b => b.onclick = () => selectMaterial({ kind: b.dataset.k, key: b.dataset.k === 'metal' ? 'kumis' : 'aqyq' }));
    panel.querySelectorAll('[data-m]').forEach(b => b.onclick = () => selectMaterial({ kind: matSel.kind, key: b.dataset.m }));
  }

  /* ---- Құралдар (ойын) ---- */
  let tg = null;
  function renderTools() {
    showItem(design, true);
    if (!tg || tg.done) tg = { mode: tg?.mode || 'tools', order: TOOLS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 8), i: 0, score: 0, done: false, s: SAFETY.map((_, i) => i).sort(() => Math.random() - 0.5) };
    const isT = tg.mode === 'tools';
    let body;
    if (isT) {
      if (tg.i >= tg.order.length) { body = `<div class="card done"><h3>Нәтиже: ${tg.score} / ${tg.order.length}</h3><p>${tg.score >= 7 ? 'Керемет! Сен нағыз құрал білгірісің.' : 'Жақсы! Тағы бір рет ойнап көр.'}</p><button class="btn" id="again">Қайта ойнау</button></div>`; if (!tg.done) { tg.done = true; addXP(tg.score * 5, 'құралдар ойыны'); if (tg.score >= 7) badge('tools'); } }
      else { const T = TOOLS[tg.order[tg.i]]; body = `<p class="qt">${tg.i + 1}/${tg.order.length}. ${T.d}</p><div class="tools">${TOOLS.map((x, i) => `<button class="tool" data-t="${i}">${toolIcon(x.k)}<span>${x.n}</span></button>`).join('')}</div>`; }
    } else {
      const n = tg.s.length; const k = tg.si || 0;
      if (k >= n) { body = `<div class="card done"><h3>Нәтиже: ${tg.ss || 0} / ${n}</h3><button class="btn" id="again">Қайта ойнау</button></div>`; if (!tg.sdone) { tg.sdone = true; addXP((tg.ss || 0) * 5, 'қауіпсіздік ережелері'); if ((tg.ss || 0) >= 7) badge('safety'); } }
      else { const S = SAFETY[tg.s[k]]; body = `<p class="qt">${k + 1}/${n}. «${S[0]}»</p><div class="tf"><button class="btn ok" data-tf="1">Дұрыс</button><button class="btn no" data-tf="0">Дұрыс емес</button></div><p class="src">Дереккөз: 6-сынып, §14, 45-бет</p>`; }
    }
    panel.innerHTML = `${ctxLine()}<h2>Зергердің құралдары</h2><div class="seg"><button class="${isT ? 'on' : ''}" data-md="tools">Құралды тап</button><button class="${!isT ? 'on' : ''}" data-md="safety">Қауіпсіздік</button></div>${body}
      <details class="card"><summary>Барлық құралдар</summary><ul class="tl">${TOOLS.map(x => `<li>${toolIcon(x.k)}<div><b>${x.n}</b><span>${x.d}</span></div></li>`).join('')}</ul></details>`;
    panel.querySelectorAll('[data-md]').forEach(b => b.onclick = () => { tg.mode = b.dataset.md; renderTools(); });
    const ag = panel.querySelector('#again'); if (ag) ag.onclick = () => { if (tg.mode === 'tools') { tg = { ...tg, done: false, i: 0, score: 0, order: TOOLS.map((_, i) => i).sort(() => Math.random() - 0.5).slice(0, 8) }; } else { tg.si = 0; tg.ss = 0; tg.sdone = false; tg.s.sort(() => Math.random() - 0.5); } renderTools(); };
    panel.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { const ok = +b.dataset.t === tg.order[tg.i]; b.classList.add(ok ? 'right' : 'wrong'); if (ok) { clink(1.3); tg.score += (b.dataset.miss ? 0 : 1); setTimeout(() => { tg.i++; renderTools(); }, 450); } else { clink(0.5); panel.querySelectorAll('[data-t]').forEach(x => x.dataset.miss = 1); } });
    panel.querySelectorAll('[data-tf]').forEach(b => b.onclick = () => { const S = SAFETY[tg.s[tg.si || 0]]; const ok = (+b.dataset.tf === 1) === S[1]; b.classList.add(ok ? 'right' : 'wrong'); ok ? clink(1.3) : clink(0.5); if (ok) tg.ss = (tg.ss || 0) + 1; setTimeout(() => { tg.si = (tg.si || 0) + 1; renderTools(); }, 600); });
  }

  /* ---- Шеберхана ---- */
  const ws = (() => {
    let st = null, piece = null, hammer = null, saw = null, pliers = null, stoneM = null, bez = null, holdTimer = 0, hold = false, rub = 0, lastX = null, raf = 0;
    const ROUTES = {
      wire: { t: 'Сымнан сақина (оқулық бойынша)', src: '6-сынып, §14, 42-бет', steps: ['metal', 'cut', 'curl', 'shape', 'join', 'decor', 'polish'] },
      sheet: { t: 'Зергер жолы: тілікшеден жүзік', src: '6-сынып, §12 (соғу, дәнекерлеу әдістері)', steps: ['metal', 'cut', 'anneal', 'forge', 'solder', 'file', 'engrave', 'stone', 'polish'] },
    };
    const S = {
      metal: ['Металды таңда', 'Қай металдан жасайсың? Әр металдың қасиеті әртүрлі.'],
      cut: ['Өлшеп, қи', 'Батырманы басып тұр — тістеуік/ара металды нобайдағы өлшем бойынша қияды.'],
      curl: ['Негізгі элементтерді жаса', 'Дөңгелек қысқашпен сымның ұштарын бұйралап шират. Батырманы бас.'],
      shape: ['Жүзікке пішін бер', 'Сымды сақина тұғырына орап, дөңгелет. Әр басқан сайын иіледі.'],
      join: ['Элементтерді қосып, бекіт', 'Бұйраларды бір-біріне жалғап, жалпақ қысқашпен қысып бекіт.'],
      decor: ['Сәнде', 'Моншақ немесе тас таңдап, бұйымды безендір.'],
      anneal: ['Күйдір', 'Басып тұр — металл қызады. Түсі өзгергенде, жасыл аймақта жібер. Күйдірілген металл жұмсарып, оңай иіледі.'],
      forge: ['Соқ', 'Балғамен соқ! Әр соққы тілікшені иеді (батырма немесе «бос орын» пернесі).'],
      solder: ['Дәнекерле', 'Басып тұр — жалын ұштарын біріктіреді.'],
      file: ['Егеумен тегістe', 'Тінтуірді/саусақты бұйымның үстінен оңға-солға жүргіз.'],
      engrave: ['Өрнек сал (шекімелеу)', 'Өрнекті таңда — ол металдың бетіне бедерленеді.'],
      stone: ['Тас орнат', 'Көзге (тас ұясына) қай тасты орнатасың?'],
      polish: ['Жылтырат', 'Тінтуірді/саусақты бұйымның үстінен ысқылап жүргіз — металл жарқырайды.'],
    };
    function start(route) {
      cleanup(); holder.visible = false;
      st = { route, i: 0, metal: 'kumis', bend: 0, bendTo: 0, cut: 0, heat: 20, curl: 0, joined: 0, rough: 0.5, orn: 'none', stone: 'none', stars: [], bead: 'none', bump: 0 };
      rebuild(); renderWorkshop();
    }
    function cur() { return st && ROUTES[st.route].steps[st.i]; }
    function rebuild() {
      if (piece) { scene.remove(piece); disposeTree(piece); }
      piece = new THREE.Group(); piece.position.set(0, 0.34, 0);
      const mat = metalMat(st.metal, { rough: st.rough, orn: st.orn, repeat: 4 }); if (st.orn !== 'none') mat.bumpScale = 3 * st.bump;
      mat.emissive = new THREE.Color(0x000000); mat.envMapIntensity = 1.0 + (0.5 - st.rough) * 1.2;
      const heatK = THREE.MathUtils.clamp((st.heat - 380) / 520, 0, 1); if (heatK > 0) { mat.emissive.setHSL(0.03 + heatK * 0.06, 1, 0.2 + heatK * 0.25); mat.emissiveIntensity = heatK * 1.6; }
      const L = 2.1;
      let mesh;
      if (st.route === 'wire') mesh = new THREE.Mesh(wireGeometry(L * (st.cut < 1 ? 1.3 : 1), Math.min(st.bend, 0.985), st.curl), mat);
      else mesh = new THREE.Mesh(bandGeometry(L * (st.cut < 1 ? 1.3 : 1), Math.min(st.bend, 0.995), 0.36, 0.07), mat);
      mesh.castShadow = true; piece.add(mesh); piece.userData.mat = mat; piece.userData.top = mesh.geometry.userData.top;
      if (st.route === 'wire' && st.joined > 0) { const T = mesh.geometry.userData.top; for (let k = 0; k < 3; k++) { const coil = new THREE.Mesh(new THREE.TorusGeometry(0.05, 0.02, 8, 20), mat); coil.position.set(0, T - 0.03, -0.06 + k * 0.06); coil.rotation.y = Math.PI / 2; coil.scale.setScalar(st.joined); piece.add(coil); } }
      if ((st.route === 'sheet' && st.stone !== 'none') || (st.route === 'wire' && st.bead !== 'none')) { const T = mesh.geometry.userData.top; const key = st.route === 'wire' ? st.bead : st.stone; if (st.route === 'sheet') { bez = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.15, 0.08, 40), mat); bez.position.y = T + 0.02; piece.add(bez); } stoneM = stoneMesh(key, st.route === 'wire' ? 0.09 : 0.14); stoneM.position.y = T + (st.route === 'wire' ? 0.07 : 0.07); stoneM.userData.dropFrom = stoneM.position.y + 1.2; stoneM.userData.drop = 0; piece.add(stoneM); }
      scene.add(piece);
    }
    function setRough(r) { st.rough = r; if (piece) { piece.userData.mat.roughness = r; piece.traverse(o => { if (o.isMesh && o.material && 'roughness' in o.material && !(STONES[st.stone] && o === stoneM)) o.material.roughness = o === stoneM ? o.material.roughness : r; }); } }
    function clearStep() { [hammer, saw].forEach(o => o && scene.remove(o)); hammer = saw = null; holdTick = null; hold = false; if (keyOff) keyOff(); keyOff = null; if (rubHandler) canvas.removeEventListener('pointermove', rubHandler); rubHandler = null; lastX = null; controls.enableRotate = true; flame.visible = false; roar(false); setHint(''); }
    function next(stars) {
      clearStep(); st.stars.push(stars); st.i++;
      if (st.i >= ROUTES[st.route].steps.length) return finish();
      chime(); renderWorkshop();
    }
    function finish() {
      const total = st.stars.reduce((a, b) => a + b, 0), max = st.stars.length * 3; st.finished = true;
      addXP(Math.round(30 + total * 5), 'бұйым дайын!'); badge(st.route === 'wire' ? 'wire' : 'ring'); burst();
      emit(new THREE.Vector3(0, 1.2, 0), 120, 2.5, 0xfff1c4);
      panel.innerHTML = `${ctxLine()}<h2>Бұйым дайын!</h2><p class="stars">${'★'.repeat(Math.round(total / max * 5))}${'☆'.repeat(5 - Math.round(total / max * 5))}</p><p>Жұмыс сапасы: ${total} / ${max}</p>
        <label class="fld">Бұйымның атауы<input id="wsName" maxlength="40" placeholder="Мысалы: Әжеме арналған жүзік"></label>
        <div class="row"><button class="btn" id="wsSave">Көрмеге қою</button><button class="btn ghost" id="wsAgain">Қайта жасау</button></div>
        <div class="card"><h3>Рефлексия</h3><ol class="small"><li>Қай кезең қиын болды?</li><li>Жұмысыңды қалай жақсартар едің?</li><li>Тағы қандай әшекей жасағың келеді?</li></ol><p class="src">Дереккөз: 6-сынып, §14, 45-бет</p></div>`;
      panel.querySelector('#wsSave').onclick = () => { saveShot(panel.querySelector('#wsName').value || (st.route === 'wire' ? 'Сым жүзік' : 'Күміс жүзік'), { item: 'saqina', metal: st.metal, stone: st.stone, orn: st.orn }); };
      panel.querySelector('#wsAgain').onclick = () => start(st.route);
    }
    function heatColorName(h) { return h < 400 ? 'қара' : h < 550 ? 'күңгірт қызыл' : h < 700 ? 'шие қызыл' : h < 850 ? 'ашық қызыл' : 'сарғыш-ақ'; }
    function render() {
      if (!st) { panel.innerHTML = `${ctxLine()}<h2>Шеберхана</h2><p class="lead">Жолды таңда. Әр кезеңді дұрыс орындасаң, жұлдыз жинайсың.</p>
        ${Object.entries(ROUTES).map(([k, r]) => `<button class="route" data-r="${k}"><b>${r.t}</b><span>${r.steps.map(s => S[s][0]).join(' → ')}</span><small>${r.src}</small></button>`).join('')}`;
        panel.querySelectorAll('[data-r]').forEach(b => b.onclick = () => start(b.dataset.r)); showItem(design); holder.visible = true; return; }
      if (st.finished) return;
      const steps = ROUTES[st.route].steps, s = cur();
      const prog = `<ol class="steps">${steps.map((x, i) => `<li class="${i < st.i ? 'ok' : i === st.i ? 'now' : ''}">${S[x][0]}</li>`).join('')}</ol>`;
      let ctl = '';
      if (s === 'metal') ctl = `<div class="chips">${Object.entries(METALS).map(([k, v]) => `<button class="chip ${k === st.metal ? 'on' : ''}" data-mt="${k}">${v.name}</button>`).join('')}</div><p class="small">${METALS[st.metal].note}</p><button class="btn" id="go">Таңдадым</button>`;
      else if (['cut', 'curl', 'solder', 'join', 'anneal'].includes(s)) ctl = `${s === 'anneal' ? `<div class="therm"><div class="zone" style="left:${(METALS[st.metal].anneal[0] - 20) / 10}%;width:${(METALS[st.metal].anneal[1] - METALS[st.metal].anneal[0]) / 10}%"></div><div class="fill" id="thf"></div></div><p class="temp" id="tmp">20 °C · қара</p>` : `<div class="meter"><div class="fill" id="mf"></div></div>`}<button class="btn big hold" id="hold">${s === 'anneal' ? 'Қыздыру (басып тұр)' : s === 'cut' ? (st.route === 'wire' ? 'Тістеуікпен қию' : 'Арамен кесу') : s === 'curl' ? 'Бұйралау' : s === 'join' ? 'Қысып бекіту' : 'Дәнекерлеу'}</button>`;
      else if (s === 'forge' || s === 'shape') ctl = `<div class="meter"><div class="fill" id="mf" style="width:${st.bend / 1 * 100}%"></div></div><button class="btn big" id="hit">${s === 'forge' ? 'Балғамен соғу' : 'Тұғырға орап ию'}</button><p class="small">Пернетақтада: бос орын (Space)</p>`;
      else if (s === 'file' || s === 'polish') ctl = `<div class="meter"><div class="fill" id="mf"></div></div><p class="small">Бұйымның үстінен ысқылап жүргіз.</p>`;
      else if (s === 'engrave') ctl = `<div class="orns">${Object.keys(ORN).filter(k => k !== 'custom' || customCanvas).map(k => `<button class="orn" data-o="${k}"><canvas width="96" height="96" data-oc="${k}"></canvas><span>${ORN[k].name}</span></button>`).join('')}</div>`;
      else if (s === 'stone' || s === 'decor') ctl = `<div class="chips">${Object.entries(STONES).filter(([k]) => k !== 'none').map(([k, v]) => `<button class="chip" data-st="${k}">${v.name}</button>`).join('')}</div>`;
      panel.innerHTML = `${ctxLine()}<p class="eyebrow">${ROUTES[st.route].t}</p><h2>${st.i + 1}. ${S[s][0]}</h2><p class="lead">${S[s][1]}</p>${ctl}${prog}<p class="src">Дереккөз: ${ROUTES[st.route].src}</p><button class="btn ghost sm" id="wsExit">Жолды ауыстыру</button>`;
      panel.querySelector('#wsExit').onclick = () => { cleanup(); st = null; render(); };
      panel.querySelectorAll('[data-oc]').forEach(c => { const x = c.getContext('2d'); x.fillStyle = '#e9ebee'; x.fillRect(0, 0, 96, 96); if (c.dataset.oc === 'custom') x.drawImage(customCanvas, 6, 6, 84, 84); else drawMotif(x, c.dataset.oc, 84, 6, 6); });
      bind(s);
    }
    function bind(s) {
      const q = id => panel.querySelector(id);
      if (s === 'metal') { panel.querySelectorAll('[data-mt]').forEach(b => b.onclick = () => { st.metal = b.dataset.mt; clink(); rebuild(); render(); }); q('#go').onclick = () => next(3); setHint(''); }
      if (['cut', 'curl', 'solder', 'join', 'anneal'].includes(s)) {
        const btn = q('#hold'); let t0 = 0; const dur = s === 'cut' ? 1.4 : s === 'anneal' ? 99 : 1.6; let p = 0;
        const down = e => { e.preventDefault(); audio(); hold = true; t0 = performance.now(); if (s === 'anneal' || s === 'solder') roar(true); btn.classList.add('on'); };
        const up = () => { if (!hold) return; hold = false; btn.classList.remove('on'); roar(false); flame.visible = false;
          if (s === 'anneal') { const [a, b] = METALS[st.metal].anneal; const h = st.heat; if (h < a) { setHint('Әлі суық — металл жұмсармады. Тағы қыздыр!'); } else if (h > b + 120) { setHint('Тым қызып кетті! Металл балқып кетуі мүмкін. Суыт та, қайта көр.'); cool(); } else { setHint(''); next(h <= b ? 3 : 2); cool(); } } };
        btn.addEventListener('pointerdown', down); btn.addEventListener('pointerup', up); btn.addEventListener('pointerleave', up);
        holdTick = dt => { if (!hold) return; if (s === 'anneal') { st.heat = Math.min(1100, st.heat + dt * 330); updHeat(); flameAt(0.45); return; }
          p = Math.min(1, p + dt / dur); const mf = q('#mf'); if (mf) mf.style.width = p * 100 + '%';
          if (s === 'cut') { st.cut = p; if (Math.random() < 0.5) emit(new THREE.Vector3(1.05, 0.42, 0), 2, 0.8, 0xdddddd); if (saw) saw.position.z = Math.sin(performance.now() / 40) * 0.15; }
          if (s === 'curl') { st.curl = p; rebuild(); }
          if (s === 'join') { st.joined = p; rebuild(); }
          if (s === 'solder') { flameAt(piece.userData.top + 0.1); st.heat = 500 + p * 300; updHeat(); }
          if (p >= 1) { hold = false; roar(false); flame.visible = false; if (s === 'cut') { st.cut = 1; rebuild(); clink(1.4); } if (s === 'solder') { st.bend = st.bendTo = 1; rebuild(); emit(new THREE.Vector3(0, piece.userData.top, 0), 40, 1.6); cool(); } next(3); } };
        if (s === 'cut') { saw = makeSaw(); scene.add(saw); }
      }
      if (s === 'forge' || s === 'shape') {
        hammer = makeHammer(); hammer.scale.setScalar(0.9); scene.add(hammer); hammer.position.set(0.9, 0.34, 0.5); hammer.rotation.z = 0.6; let hits = 0, lastHit = 0;
        const hit = () => { const now = performance.now(); audio(); hits++; const fast = now - lastHit < 250; lastHit = now; st.bendTo = Math.min(st.route === 'sheet' ? 0.93 : 0.97, st.bendTo + (s === 'forge' ? 0.085 : 0.1)); hammerAnim = 1; clink(st.route === 'sheet' ? 1 : 1.25); emit(new THREE.Vector3(0, 0.5 + st.bend * 0.5, 0.1), s === 'forge' ? 26 : 8, 2.4, 0xffb35c); shake = 0.05;
          const mf = q('#mf'); if (mf) mf.style.width = st.bendTo / 0.93 * 100 + '%';
          if (st.bendTo >= (st.route === 'sheet' ? 0.93 : 0.97)) { window.removeEventListener('keydown', key); setTimeout(() => { if (st.route === 'wire') { st.bendTo = 0.985; } next(hits <= 14 ? 3 : 2); }, 500); } };
        const key = e => { if (e.code === 'Space' && zone === 'workshop') { e.preventDefault(); hit(); } }; window.addEventListener('keydown', key); keyOff = () => window.removeEventListener('keydown', key);
        q('#hit').onclick = hit;
      }
      if (s === 'file' || s === 'polish') {
        rub = 0; setHint(s === 'file' ? 'Бұйымның үстінен оңға-солға жүргіз' : 'Ысқылап жылтырат');
        rubHandler = e => { if (zone !== 'workshop') return; const x = e.clientX ?? (e.touches && e.touches[0].clientX); if (lastX == null) { lastX = x; return; } const dx = Math.abs(x - lastX); lastX = x; if (dx > 60) return; rub = Math.min(1, rub + dx / 2600);
          const mf = q('#mf'); if (mf) mf.style.width = rub * 100 + '%';
          if (s === 'file') { setRough(0.5 - rub * 0.17); if (Math.random() < 0.3) emit(new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.7, 0.3), 2, 0.6, 0xcfcfcf); }
          else { setRough(0.33 - rub * 0.2); if (Math.random() < 0.25) emit(new THREE.Vector3((Math.random() - 0.5) * 0.8, 0.5 + Math.random() * 0.6, 0.35), 1, 0.3, 0xffffff); }
          if (rub >= 1) { canvas.removeEventListener('pointermove', rubHandler); rubHandler = null; lastX = null; setHint(''); next(3); } };
        canvas.addEventListener('pointermove', rubHandler); controls.enableRotate = false;
      }
      if (s === 'engrave') panel.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { st.orn = b.dataset.o; st.bump = 0; rebuild(); engraveAnim = 0.0001; clink(1.6); panel.querySelectorAll('[data-o]').forEach(x => x.disabled = true); if (st.orn === 'custom') badge('ornament'); setTimeout(() => next(3), 1300); });
      if (s === 'stone' || s === 'decor') panel.querySelectorAll('[data-st]').forEach(b => b.onclick = () => { if (s === 'stone') st.stone = b.dataset.st; else st.bead = b.dataset.st; rebuild(); if (stoneM) { stoneM.userData.drop = 0.0001; } panel.querySelectorAll('[data-st]').forEach(x => x.disabled = true); setTimeout(() => { clink(1.8); emit(new THREE.Vector3(0, piece.userData.top + 0.1, 0), 30, 1.2, 0xfff3d0); }, 600); setTimeout(() => next(3), 1300); });
    }
    let holdTick = null, rubHandler = null, keyOff = null, hammerAnim = 0, engraveAnim = 0, shake = 0;
    function flameAt(y) { flame.visible = true; flame.position.set(0.45, y + 0.25, 0.25); flame.rotation.z = 2.3; flame.scale.setScalar(0.9 + Math.random() * 0.3); forge.intensity = 3 + Math.random(); }
    function updHeat() { rebuild(); const el = panel.querySelector('#thf'), tm = panel.querySelector('#tmp'); if (el) el.style.width = (st.heat - 20) / 10 + '%'; if (tm) tm.textContent = Math.round(st.heat) + ' °C · ' + heatColorName(st.heat); forge.intensity = Math.max(forge.intensity, (st.heat - 300) / 200); }
    function cool() { const t0 = st.heat; let k = 0; const f = () => { if (!st) return; k += 0.05; st.heat = 20 + (t0 - 20) * (1 - k); rebuild(); forge.intensity *= 0.8; if (k < 1) requestAnimationFrame(f); else forge.intensity = 0; }; f(); }
    function makeSaw() { const g = new THREE.Group(); const frame = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.015, 6, 30, Math.PI), iron); const blade = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.01, 0.01), iron); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.3, 12), woodH); h.position.set(0.28, -0.15, 0); g.add(frame, blade, h); g.rotation.set(0, Math.PI / 2, Math.PI); g.position.set(1.05, 0.7, 0); return g; }
    function tick(dt, t) {
      if (!st) return; if (holdTick) holdTick(dt);
      if (Math.abs(st.bend - st.bendTo) > 0.001) { st.bend += (st.bendTo - st.bend) * Math.min(1, dt * 10); rebuild(); }
      if (hammer) { if (hammerAnim > 0) { hammerAnim = Math.max(0, hammerAnim - dt * 6); } const a = hammerAnim > 0.5 ? (1 - hammerAnim) * 2 : hammerAnim * 2; hammer.rotation.z = 0.2 + a * 1.1; hammer.position.set(0.95, 0.4 + st.bend * 0.5, 0.45); }
      if (engraveAnim > 0) { engraveAnim = Math.min(1, engraveAnim + dt * 0.9); st.bump = engraveAnim; const m = piece.userData.mat; if (m.bumpMap) m.bumpScale = 3 * engraveAnim; if (m.map) { m.map.offset.x = 0; } if (engraveAnim >= 1) engraveAnim = 0; }
      if (stoneM && stoneM.userData.drop > 0) { const d = stoneM.userData; d.drop = Math.min(1, d.drop + dt * 1.6); const e = 1 - Math.pow(1 - d.drop, 3); const T = piece.userData.top + 0.07; stoneM.position.y = T + (1 - e) * 1.2 + Math.sin(d.drop * Math.PI * 3) * 0.02 * (1 - d.drop); if (d.drop >= 1) d.drop = 0; }
      if (piece && st.i >= ROUTES[st.route].steps.indexOf(st.route === 'wire' ? 'join' : 'solder') + 1) piece.rotation.y += dt * 0.5;
      if (shake > 0) { camera.position.y += (Math.random() - 0.5) * shake; shake *= 0.8; if (shake < 0.002) shake = 0; }
    }
    function cleanup() { if (piece) { scene.remove(piece); disposeTree(piece); piece = null; } [hammer, saw].forEach(o => o && scene.remove(o)); hammer = saw = null; if (rubHandler) canvas.removeEventListener('pointermove', rubHandler); rubHandler = null; lastX = null; if (keyOff) keyOff(); keyOff = null; holdTick = null; roar(false); flame.visible = false; forge.intensity = 0; controls.enableRotate = true; holder.visible = true; stoneM = null; }
    return { render, tick, cleanup, get active() { return !!st; }, get state() { return st; } };
  })();
  function renderWorkshop() { ws.render(); }

  /* ---- Өрнек ---- */
  function renderOrnament() {
    const d = { ...design, item: 'bilezik' }; showItem(d);
    panel.innerHTML = `${ctxLine()}<h2>Ою-өрнек шеберханасы</h2><p class="lead">Дайын өрнекті таңда немесе өзің сал. Өрнек бірден білезікке түседі.</p>
      <div class="orns">${Object.keys(ORN).filter(k => k !== 'custom').map(k => `<button class="orn ${design.orn === k ? 'on' : ''}" data-o="${k}"><canvas width="96" height="96" data-oc="${k}"></canvas><span>${ORN[k].name}</span></button>`).join('')}</div>
      <p class="small" id="ornMean">${ORN[design.orn]?.mean || ''}</p>
      <h3>Өз өрнегіңді сал</h3><p class="small">Бір сызық салсаң, ол төрт жаққа айнадай қайталанады — қазақ өрнегіндей симметриялы болады.</p>
      <div class="pad"><canvas id="pad" width="320" height="320" aria-label="Өрнек салатын алаң"></canvas></div>
      <div class="row"><button class="btn" id="apply">Білезікке түсіру</button><button class="btn ghost" id="clr">Тазалау</button><label class="sw"><input type="checkbox" id="mir" checked> Симметрия</label></div>`;
    panel.querySelectorAll('[data-oc]').forEach(c => { const x = c.getContext('2d'); x.fillStyle = '#e9ebee'; x.fillRect(0, 0, 96, 96); drawMotif(x, c.dataset.oc, 84, 6, 6); });
    panel.querySelectorAll('[data-o]').forEach(b => b.onclick = () => { design.orn = b.dataset.o; store.set('design', design); renderOrnament(); clink(1.5); });
    const pad = panel.querySelector('#pad'), px = pad.getContext('2d');
    const prev = customCanvas; px.fillStyle = '#fff'; px.fillRect(0, 0, 320, 320); if (prev) px.drawImage(prev, 0, 0, 320, 320); else guides();
    function guides() { px.save(); px.strokeStyle = '#e4e0d8'; px.lineWidth = 1; px.setLineDash([4, 6]); px.beginPath(); px.moveTo(160, 0); px.lineTo(160, 320); px.moveTo(0, 160); px.lineTo(320, 160); px.stroke(); px.restore(); }
    let drawing = false, last = null; const mir = () => panel.querySelector('#mir').checked;
    const pt = e => { const r = pad.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 320, (e.clientY - r.top) / r.height * 320]; };
    const seg = (a, b) => { px.strokeStyle = '#111'; px.lineWidth = 13; px.lineCap = 'round'; const pts = mir() ? [[1, 1], [-1, 1], [1, -1], [-1, -1]] : [[1, 1]]; pts.forEach(([sx, sy]) => { px.beginPath(); px.moveTo(160 + (a[0] - 160) * sx, 160 + (a[1] - 160) * sy); px.lineTo(160 + (b[0] - 160) * sx, 160 + (b[1] - 160) * sy); px.stroke(); }); };
    pad.onpointerdown = e => { drawing = true; last = pt(e); pad.setPointerCapture(e.pointerId); seg(last, last); };
    pad.onpointermove = e => { if (!drawing) return; const p = pt(e); seg(last, p); last = p; };
    pad.onpointerup = pad.onpointercancel = () => { drawing = false; };
    panel.querySelector('#clr').onclick = () => { px.fillStyle = '#fff'; px.fillRect(0, 0, 320, 320); guides(); };
    panel.querySelector('#apply').onclick = () => {
      const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.drawImage(pad, 0, 0, 256, 256);
      const d2 = x.getImageData(0, 0, 256, 256); for (let i = 0; i < d2.data.length; i += 4) { const v = d2.data[i] < 120 ? 0 : 255; d2.data[i] = d2.data[i + 1] = d2.data[i + 2] = v; d2.data[i + 3] = v ? 0 : 255; } x.putImageData(d2, 0, 0);
      customCanvas = c; try { localStorage.setItem('zl_custom', c.toDataURL()); } catch (e) { }
      design.orn = 'custom'; store.set('design', design); showItem({ ...design, item: 'bilezik' }); badge('ornament'); addXP(20, 'өз өрнегіңді салдың'); panel.querySelector('#ornMean').textContent = ORN.custom.mean;
    };
  }

  /* ---- Студия ---- */
  function renderStudio() {
    showItem(design);
    const sel = (k, obj, cur, filter) => `<div class="chips" data-g="${k}">${Object.entries(obj).filter(([kk]) => !filter || filter(kk)).map(([kk, v]) => `<button class="chip ${kk === cur ? 'on' : ''}" data-v="${kk}">${v.short || v.name}</button>`).join('')}</div>`;
    panel.innerHTML = `${ctxLine()}<h2>Дизайн студиясы</h2><p class="lead">Өз әшекейіңді құрастыр. Тапсырыс орындасаң, ұпай аласың.</p>
      <h3>Бұйым</h3>${sel('item', ITEMS, design.item)}
      <h3>Металл</h3>${sel('metal', METALS, design.metal)}
      <h3>Тас</h3>${sel('stone', STONES, design.stone)}
      <h3>Өрнек</h3>${sel('orn', { none: { name: 'Өрнексіз' }, ...ORN }, design.orn, k => k !== 'custom' || customCanvas)}
      <label class="fld">Өлшемі<input type="range" id="sz" min="0.4" max="1.6" step="0.1" value="${design.size}"></label>
      <h3>Тапсырыстар</h3><ul class="quests">${QUESTS.map(q => `<li class="${prog.quests.includes(q.id) ? 'done' : ''}"><b>${q.who}</b><span>${q.text}</span><em>+${q.xp}</em></li>`).join('')}</ul>
      <label class="fld">Бұйымның атауы<input id="nm" maxlength="40" value="${esc(design.name)}" placeholder="Мысалы: Анама арналған алқа"></label>
      <div class="row"><button class="btn" id="check">Тапсырысты тексеру</button><button class="btn ghost" id="shot">Көрмеге қою</button></div>`;
    panel.querySelectorAll('[data-g]').forEach(g => g.querySelectorAll('[data-v]').forEach(b => b.onclick = () => { design[g.dataset.g] = b.dataset.v; store.set('design', design); clink(1.2); renderStudio(); }));
    panel.querySelector('#sz').oninput = e => { design.size = +e.target.value; store.set('design', design); showItem(design); };
    panel.querySelector('#nm').oninput = e => { design.name = e.target.value; store.set('design', design); };
    panel.querySelector('#check').onclick = () => {
      const q = QUESTS.find(q => !prog.quests.includes(q.id) && Object.entries(q.need).every(([k, v]) => design[k] === v));
      if (q) { prog.quests.push(q.id); store.set('progress', prog); addXP(q.xp, q.who + ' орындалды'); burst(); badge('quest'); renderStudio(); }
      else { const open = QUESTS.filter(q => !prog.quests.includes(q.id)); showToast(open.length ? 'Әзірге ешбір тапсырысқа сай емес. Шарттарды қайта оқы.' : 'Барлық тапсырыс орындалды!'); clink(0.6); }
    };
    panel.querySelector('#shot').onclick = () => saveShot(design.name || ITEMS[design.item].short, { ...design });
  }

  /* ---- Көрме ---- */
  function saveShot(name, d) {
    if (d && zone !== 'workshop') showItem(d);
    composer.render(); const src = renderer.domElement; const w = 480, h = Math.round(src.height / src.width * w); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(src, 0, 0, w, h);
    const g = store.get('gallery', []); g.unshift({ id: Date.now(), name: name.slice(0, 40), author: prog.name || '', img: c.toDataURL('image/jpeg', 0.8), d, at: new Date().toLocaleDateString('kk-KZ') });
    while (g.length > 30) g.pop();
    if (!store.set('gallery', g)) { g.splice(10); store.set('gallery', g); }
    addXP(10, 'жұмысың көрмеде'); badge('gallery'); open('gallery');
  }
  function renderGallery() {
    const g = store.get('gallery', []);
    if (!ws.active) showItem(design);
    panel.innerHTML = `${ctxLine()}<h2>Сынып көрмесі</h2><p class="lead">${g.length ? 'Оқушылардың жұмыстары. Суретті бассаң, бұйым 3D түрде ашылады.' : 'Әзірге бос. Шеберханада немесе студияда бұйым жасап, «Көрмеге қою» батырмасын бас.'}</p>
      <div class="gal">${g.map(x => `<figure data-id="${x.id}"><img src="${x.img.startsWith('data:image/') ? x.img : ''}" alt=""><figcaption><b>${esc(x.name)}</b><span>${esc(x.author)} ${esc(x.at)}</span></figcaption><button class="x" data-del="${x.id}" aria-label="Өшіру">×</button></figure>`).join('')}</div>`;
    panel.querySelectorAll('figure').forEach(f => f.onclick = e => { if (e.target.dataset.del) return; const it = g.find(x => x.id == f.dataset.id); if (it && it.d) { showItem(it.d); clink(1.4); } });
    panel.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { const left = g.filter(x => x.id != b.dataset.del); store.set('gallery', left); renderGallery(); });
  }

  /* ---- цикл ---- */
  const clock = new THREE.Clock(); let running = true, lastNow = performance.now();
  function loop() {
    if (!running) return; requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime; const now = performance.now(), rdt = Math.min((now - lastNow) / 1000, 0.25); lastNow = now;
    if (camTo) { camTo.k = Math.min(1, camTo.k + dt * 1.4); const e = 1 - Math.pow(1 - camTo.k, 3); camera.position.lerp(camTo.p, e * 0.25 + 0.02); controls.target.lerp(camTo.t, e * 0.25 + 0.02); if (camTo.k >= 1 && camera.position.distanceTo(camTo.p) < 0.01) camTo = null; }
    if (holder.userData.spin && zone !== 'workshop') { if (display && display.userData.flat) holder.rotation.y = Math.sin(t * 0.45) * 0.55; else holder.rotation.y += dt * 0.35; }
    if (display) display.userData.sway.forEach(s => { s.o.rotation.z = Math.sin(t * 1.8 + s.ph) * s.amp; });
    const p = dustG.attributes.position; for (let i = 0; i < dustN; i++) { let y = p.getY(i) + dt * 0.05; if (y > 4) y = 0; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(t * 0.3 + i) * 0.0008); } p.needsUpdate = true;
    for (let i = 0; i < SP; i++) { if (spL[i] <= 0) continue; spL[i] -= dt; spV[i * 3 + 1] -= 6 * dt; spP[i * 3] += spV[i * 3] * dt; spP[i * 3 + 1] += spV[i * 3 + 1] * dt; spP[i * 3 + 2] += spV[i * 3 + 2] * dt; if (spP[i * 3 + 1] < 0.35) { spP[i * 3 + 1] = 0.35; spV[i * 3 + 1] *= -0.3; } if (spL[i] <= 0) spP[i * 3 + 1] = -99; } spG.attributes.position.needsUpdate = true;
    if (zone === 'material') matGroup.children.forEach((o, i) => { if (o.userData.pick.kind === 'stone') o.rotation.y += dt * 0.6; });
    ws.tick(rdt, t);
    controls.update(); composer.render();
  }

  // сақталған өрнекті жүктеу
  try { const s = localStorage.getItem('zl_custom'); if (s) { const im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = c.height = 256; c.getContext('2d').drawImage(im, 0, 0); customCanvas = c; }; im.src = s; } } catch (e) { }
  if (design.orn === 'custom') design.orn = 'qoshqar';

  resize(); loop();
  return {
    open, ZONES,
    setContext(c) { ctx = c; if (zone) open(zone); },
    setName(n) { prog.name = n; store.set('progress', prog); },
    progress: () => ({ ...prog, level: level() }),
    resetProgress() { prog = { xp: 0, badges: [], quests: [], name: prog.name }; store.set('progress', prog); store.set('seen', []); store.set('matSeen', []); hooks.onProgress && hooks.onProgress(prog, level()); if (zone) open(zone); },
    pause(b) { const was = running; running = !b; if (!b && !was) { clock.getDelta(); lastNow = performance.now(); loop(); } },
    badges: BADGES, levels: LEVELS,
  };
}
