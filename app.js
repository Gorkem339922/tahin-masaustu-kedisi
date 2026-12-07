"use strict";
const release = "https://github.com/Gorkem339922/tahin-masaustu-kedisi/releases/download/v8.0/Tahin_Setup.exe";
if (release) {
  const url = new URL(release);
  if (url.protocol === "https:") {
    const placeholder = document.querySelector("#download-button");
    const link = document.createElement("a");
    link.href = url.href;
    link.className = placeholder.className;
    link.textContent = placeholder.textContent;
    placeholder.replaceWith(link);
    document.querySelector("#download-note").remove();
  }
}
const stage = document.querySelector("#stage");
const start = document.querySelector("#roll");
const pet = document.querySelector("#pet");
const note = document.querySelector("#demo-note");
const cat = document.querySelector("#cat");
const target = document.querySelector("#olive-target");
const timeLabel = document.querySelector("#time-left");
const scoreLabel = document.querySelector("#score");
const bestLabel = document.querySelector("#best");
const idle = "sprites/idle.png";
const play = new Image();
play.src = "sprites/play.png";
const storageKey = "tahin-zeytin-rekor";
const roundMs = 15000;
const positions = [17, 34, 51, 68, 85];
let best = 0;
try {
  const saved = Number(localStorage.getItem(storageKey));
  if (Number.isSafeInteger(saved) && saved > 0) best = saved;
} catch {}
bestLabel.textContent = String(best);
let active = false;
let score = 0;
let end = 0;
let interval = 0;
let heartTimer = 0;
let slot = 4;
const reactions = ["Mrrp! Tahin kuyruğunu dikti.", "Tahin mırıldamaya başladı.", "Tahin bir pati uzattı."];
let petCount = 0;

function updateTime() {
  const seconds = Math.max(0, Math.ceil((end - performance.now()) / 1000));
  timeLabel.textContent = seconds + " sn";
  if (seconds === 0) finish();
}
function finish(manual = false) {
  if (!active) return;
  active = false;
  clearInterval(interval);
  const restoreFocus = document.activeElement === target;
  target.hidden = true;
  stage.classList.remove("hunt");
  cat.src = idle;
  pet.disabled = false;
  start.textContent = "Yeniden oyna";
  if (restoreFocus) start.focus({preventScroll:true});
  const record = score > best;
  if (record) {
    best = score;
    bestLabel.textContent = String(best);
    try { localStorage.setItem(storageKey, String(best)); } catch {}
  }
  const lead = record ? "Yeni rekor!" : manual ? "Tur bitti." : "Süre doldu!";
  note.textContent = lead + " " + score + " zeytin yakaladın.";
}
start.addEventListener("click", () => {
  if (active) return finish(true);
  clearTimeout(heartTimer);
  stage.classList.remove("petted");
  stage.classList.add("hunt");
  stage.style.setProperty("--cat-x", "13%");
  cat.src = idle;
  slot = 4;
  target.style.setProperty("--olive-x", positions[slot] + "%");
  score = 0;
  scoreLabel.textContent = "0";
  timeLabel.textContent = "15 sn";
  active = true;
  end = performance.now() + roundMs;
  target.hidden = false;
  pet.disabled = true;
  start.textContent = "Turu bitir";
  note.textContent = "Başladı! Parlayan zeytini yakala.";
  target.focus({preventScroll:true});
  interval = setInterval(updateTime, 100);
});
target.addEventListener("click", () => {
  if (!active) return;
  if (performance.now() >= end) { updateTime(); return; }
  ++score;
  scoreLabel.textContent = String(score);
  stage.style.setProperty("--cat-x", Math.max(-6, positions[slot] - 34) + "%");
  cat.src = play.src;
  const step = 1 + Math.floor(Math.random() * (positions.length - 1));
  slot = (slot + step) % positions.length;
  target.style.setProperty("--olive-x", positions[slot] + "%");
  note.textContent = score + " zeytin! Sıradakini yakala.";
});
pet.addEventListener("click", () => {
  if (active) return;
  clearTimeout(heartTimer);
  stage.classList.remove("petted");
  void stage.offsetWidth;
  stage.classList.add("petted");
  note.textContent = reactions[petCount++ % reactions.length];
  heartTimer = setTimeout(() => stage.classList.remove("petted"), 1050);
});
