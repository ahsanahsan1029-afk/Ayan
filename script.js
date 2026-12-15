/* =========================================================
   AYAN KE LIYE MAMA AHSAN KA BIRTHDAY SURPRISE
   (7 Screens — Balloon Game Removed, Sab Kuch Waisa Hi)
   ========================================================= */

const CONFIG = {
  mamaName: "Ahsan",
  bhanjaName: "Ayan",
  totalScreens: 7
};

// ---------- AUDIO ----------
let audioCtx;
let musicOn = true;

function initAudio() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  if (audioCtx.state === "suspended") audioCtx.resume();
}

function playTone(freq, duration = 0.2, type = "sine", volume = 0.2) {
  if (!musicOn) return;
  initAudio();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.value = freq;
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
  osc.stop(audioCtx.currentTime + duration);
}

function playSparkle() {
  for (let i = 0; i < 6; i++) {
    setTimeout(() => playTone(800 + Math.random() * 1000, 0.1, "sine", 0.12), i * 50);
  }
}

function playPop() {
  playTone(400, 0.1, "square", 0.18);
  setTimeout(() => playTone(250, 0.1, "square", 0.1), 60);
}

function playBirthdayTune() {
  if (!musicOn) return;
  initAudio();
  const notes = [
    [392, 0.3], [392, 0.15], [440, 0.45], [392, 0.45],
    [523, 0.45], [493, 0.45],
    [392, 0.3], [392, 0.15], [440, 0.45], [392, 0.45],
    [587, 0.45], [523, 0.6]
  ];
  let time = audioCtx.currentTime;
  notes.forEach(([freq, dur]) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = "triangle";
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.22, time);
    gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(time);
    osc.stop(time + dur);
    time += dur;
  });
}

function toggleMusic() {
  musicOn = !musicOn;
  document.getElementById("musicToggle").innerText = musicOn ? "🔊" : "🔇";
  if (musicOn) playTone(880, 0.15);
}

// ---------- SCREEN MANAGEMENT ----------
function showScreen(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.remove("active"));
  document.getElementById(id).classList.add("active");
  const num = parseInt(id.replace("screen", ""));
  updateProgress(num);
}

function updateProgress(num) {
  // Screen IDs: 1,2,3,5,6,7,9 -> map to 1..7
  const map = {1:1, 2:2, 3:3, 5:4, 6:5, 7:6, 9:7};
  const mapped = map[num] || 1;
  document.getElementById("progressFill").style.width = (mapped / CONFIG.totalScreens) * 100 + "%";
}

// ---------- FX ----------
function spawnHearts(count = 6) {
  const layer = document.getElementById("heartsLayer");
  for (let i = 0; i < count; i++) {
    const h = document.createElement("div");
    h.className = "heart-fx";
    h.innerText = ["💖", "💕", "❤️", "💗"][Math.floor(Math.random() * 4)];
    h.style.left = Math.random() * 90 + "%";
    h.style.bottom = Math.random() * 30 + "%";
    h.style.animationDelay = Math.random() * 0.5 + "s";
    layer.appendChild(h);
    setTimeout(() => h.remove(), 3500);
  }
}

function spawnSparkles(count = 10) {
  const layer = document.getElementById("sparkleLayer");
  for (let i = 0; i < count; i++) {
    const s = document.createElement("div");
    s.className = "sparkle-fx";
    s.innerText = ["✨", "⭐", "🌟"][Math.floor(Math.random() * 3)];
    s.style.left = Math.random() * 100 + "%";
    s.style.top = Math.random() * 100 + "%";
    layer.appendChild(s);
    setTimeout(() => s.remove(), 1300);
  }
}

// ---------- SCREEN 1 ----------
function startSurprise() {
  initAudio();
  playSparkle();
  spawnHearts(5);
  showScreen("screen2");
  setTimeout(playBirthdayTune, 500);
}

// ---------- SCREEN 2: CANDLE ----------
let candleBlown = false;
let micStream = null;
let micAnalyser = null;

function blowCandle() {
  if (candleBlown) return;
  candleBlown = true;

  initAudio();
  const bufSize = audioCtx.sampleRate * 0.6;
  const buffer = audioCtx.createBuffer(1, bufSize, audioCtx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufSize; i++) data[i] = Math.random() * 2 - 1;
  const noise = audioCtx.createBufferSource();
  noise.buffer = buffer;
  const filter = audioCtx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 900;
  const gain = audioCtx.createGain();
  gain.gain.setValueAtTime(0.35, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
  noise.connect(filter); filter.connect(gain); gain.connect(audioCtx.destination);
  noise.start();

  document.getElementById("flame").classList.add("out");
  const smoke = document.getElementById("smoke");
  smoke.classList.add("rise");
  setTimeout(() => smoke.classList.remove("rise"), 2000);

  document.getElementById("blowHint").innerText = "Mashallah Ayan! Candle bujh gayi 🎉";
  document.getElementById("blowBtn").disabled = true;
  playSparkle();
  spawnHearts(4);

  setTimeout(() => showScreen("screen3"), 1300);
}

async function setupMicBlow() {
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const source = audioCtx.createMediaStreamSource(micStream);
    micAnalyser = audioCtx.createAnalyser();
    micAnalyser.fftSize = 256;
    source.connect(micAnalyser);
    const data = new Uint8Array(micAnalyser.frequencyBinCount);

    function detect() {
      micAnalyser.getByteFrequencyData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i++) sum += data[i];
      const avg = sum / data.length;
      if (avg > 55 && !candleBlown && document.getElementById("screen2").classList.contains("active")) {
        blowCandle();
      }
      requestAnimationFrame(detect);
    }
    detect();
  } catch (e) { console.log("Mic unavailable — button works"); }
}

// ---------- SCREEN 3: GIFT ----------
let giftOpened = false;
function openGift() {
  if (giftOpened) return;
  giftOpened = true;
  document.getElementById("giftLid").classList.add("open");
  document.getElementById("giftHint").innerText = "Mama ka tohfa! 🎊";
  playSparkle();
  playTone(660, 0.3, "triangle", 0.25);
  spawnSparkles(15);

  setTimeout(() => {
    showScreen("screen5");
    startTypewriter();
  }, 1100);
}

// ---------- SCREEN 4 (id screen5): TYPEWRITER ----------
function startTypewriter() {
  const el = document.getElementById("typeMsg");
  const message = `Mere pyare bhanje Ayan, tum sirf mera bhanja nahi, mere dil ka tukda ho. Aaj tumhara Yaume paidaish hai aur Mama ki taraf se tumhe dher saari duaayein aur pyaar. Allah tumhe hamesha khush rakhe, sehat aur lambi umar de, aur har dua poori kare. Apne Mama ka naam roshan karo. Happy Birthday bhanja! 💖🎂 — Mama Ahsan`;
  el.innerText = "";
  let i = 0;
  const interval = setInterval(() => {
    el.innerText += message[i];
    if (i % 3 === 0) playTone(1200 + Math.random() * 300, 0.02, "square", 0.04);
    i++;
    if (i >= message.length) {
      clearInterval(interval);
      document.getElementById("nextBtn").style.display = "inline-block";
    }
  }, 35);
}

// ---------- SCREEN 5 (id screen6): SCRAPBOOK ----------
const memories = [
  { emoji: "🤲", text: "Ayan, Allah tumhe hamesha khush rakhe" },
  { emoji: "🌟", text: "Mama ke liye tum sabse special ho" },
  { emoji: "🍰", text: "Cake aur khushiyan bhari ho tumhari" },
  { emoji: "💌", text: "Mama ki duaayein hamesha saath hain" },
  { emoji: "🎈", text: "Allah tumhe kamyabi ata kare" },
  { emoji: "💖", text: "Mama ka pyaar bharpoor mile tumhe" }
];

function goToScrapbook() {
  showScreen("screen6");
  const sb = document.getElementById("scrapbook");
  sb.innerHTML = "";
  memories.forEach((m, idx) => {
    const card = document.createElement("div");
    card.className = "memory-card";
    card.style.animationDelay = (idx * 0.15) + "s";
    card.innerHTML = `<div class="memory-emoji">${m.emoji}</div><div class="memory-text">${m.text}</div>`;
    sb.appendChild(card);
  });
  playSparkle();
}

// ---------- SCREEN 6 (id screen7): LOVE METER ----------
function showLoveMeter() {
  showScreen("screen7");
  document.getElementById("meterFill").style.width = "0%";
  document.getElementById("meterValue").innerText = "0%";
  document.getElementById("meterMsg").innerText = "Checking...";
  document.getElementById("meterNext").style.display = "none";
}

function runLoveMeter() {
  let pct = 0;
  document.getElementById("meterMsg").innerText = "Analyzing...";
  const interval = setInterval(() => {
    pct += 2;
    if (pct > 100) {
      clearInterval(interval);
      finishMeter();
      return;
    }
    document.getElementById("meterFill").style.width = pct + "%";
    document.getElementById("meterValue").innerText = pct + "%";
    if (pct % 10 === 0) playTone(500 + pct * 8, 0.05, "sine", 0.08);
  }, 40);
}

function finishMeter() {
  document.getElementById("meterValue").innerText = "100%";
  document.getElementById("meterMsg").innerText = "Mama Ahsan aur Ayan ka pyaar — Infinite! 💖♾️";
  playSparkle();
  spawnHearts(8);
  document.getElementById("meterNext").style.display = "inline-block";
}

// ---------- SCREEN 7 (id screen9): FIREWORKS ----------
let fireworksRunning = false;
let fwCanvas, fwCtx;
let particles = [];
let fireworkTimer;

function showFireworks() {
  showScreen("screen9");
  spawnHearts(6);
  startFireworks();
  setTimeout(playBirthdayTune, 300);
}

function startFireworks() {
  fwCanvas = document.getElementById("fireworksCanvas");
  fwCtx = fwCanvas.getContext("2d");
  fwCanvas.width = window.innerWidth;
  fwCanvas.height = window.innerHeight;
  fireworksRunning = true;
  particles = [];

  fireworkTimer = setInterval(() => {
    if (!fireworksRunning) return;
    const x = Math.random() * fwCanvas.width * 0.8 + fwCanvas.width * 0.1;
    const y = Math.random() * fwCanvas.height * 0.5 + fwCanvas.height * 0.1;
    createFirework(x, y);
  }, 700);

  function createFirework(x, y) {
    const color = `hsl(${Math.random() * 360}, 100%, 60%)`;
    const count = 40 + Math.floor(Math.random() * 30);
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count;
      const speed = 2 + Math.random() * 4;
      particles.push({
        x, y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color,
        size: 2 + Math.random() * 2,
        alpha: 1,
        decay: 0.015 + Math.random() * 0.01,
        gravity: 0.05
      });
    }
    playTone(200 + Math.random() * 200, 0.15, "sawtooth", 0.08);
    setTimeout(playTone(600 + Math.random() * 800, 0.1, "sine", 0.1), 40);
  }

  function draw() {
    if (!fireworksRunning) return;
    fwCtx.fillStyle = "rgba(13, 13, 43, 0.2)";
    fwCtx.fillRect(0, 0, fwCanvas.width, fwCanvas.height);

    particles.forEach((p, idx) => {
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.985;
      p.alpha -= p.decay;
      if (p.alpha <= 0) { particles.splice(idx, 1); return; }
      fwCtx.globalAlpha = p.alpha;
      fwCtx.fillStyle = p.color;
      fwCtx.beginPath();
      fwCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      fwCtx.fill();
      fwCtx.globalAlpha = 1;
    });

    requestAnimationFrame(draw);
  }
  draw();
}

// ---------- RESTART ----------
function restart() {
  fireworksRunning = false;
  clearInterval(fireworkTimer);
  particles = [];
  if (fwCtx) fwCtx.clearRect(0, 0, fwCanvas.width, fwCanvas.height);

  candleBlown = false;
  giftOpened = false;

  document.getElementById("flame").classList.remove("out");
  document.getElementById("blowHint").innerText = "🎤 Mic par phoonk maaro ya button dabao";
  document.getElementById("blowBtn").disabled = false;
  document.getElementById("giftLid").classList.remove("open");
  document.getElementById("giftHint").innerText = "Tohfe par click karo 👆";
  document.getElementById("nextBtn").style.display = "none";
  document.getElementById("meterNext").style.display = "none";

  showScreen("screen1");
}

// ---------- INIT ----------
window.addEventListener("load", () => {
  updateProgress(1);
  setTimeout(() => { if (navigator.mediaDevices) setupMicBlow(); }, 800);
});

window.addEventListener("resize", () => {
  if (fwCanvas) {
    fwCanvas.width = window.innerWidth;
    fwCanvas.height = window.innerHeight;
  }
});