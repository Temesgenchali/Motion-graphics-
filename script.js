const canvas = document.getElementById("stage");
const ctx = canvas.getContext("2d");

const textInput = document.getElementById("textInput");
const animStyle = document.getElementById("animStyle");
const accentColor = document.getElementById("accentColor");
const durationInput = document.getElementById("durationInput");
const playBtn = document.getElementById("playBtn");
const exportBtn = document.getElementById("exportBtn");

let startTime = null;
let isPlaying = false;

// Smooth deceleration easing
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

// Elastic bounce easing
function easeOutBack(t) {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}

function drawFrame(progress) {
  const w = canvas.width;
  const h = canvas.height;
  const text = textInput.value || "MOTION";
  const color = accentColor.value;
  const style = animStyle.value;

  // Background
  ctx.fillStyle = "#020617";
  ctx.fillRect(0, 0, w, h);

  // Animated accent bar
  const barWidth = 420 * easeOutCubic(Math.min(progress * 1.4, 1));
  ctx.fillStyle = color;
  ctx.fillRect(w / 2 - barWidth / 2, h / 2 + 55, barWidth, 8);

  // Typography setup
  ctx.save();
  ctx.font = "bold 76px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";

  if (style === "slideUp") {
    const eased = easeOutCubic(progress);
    ctx.globalAlpha = eased;
    const offsetY = (1 - eased) * 80;
    ctx.fillText(text, w / 2, h / 2 + offsetY);
  } else if (style === "zoomPop") {
    const scale = Math.max(0.01, easeOutBack(progress));
    ctx.translate(w / 2, h / 2);
    ctx.scale(scale, scale);
    ctx.fillText(text, 0, 0);
  } else if (style === "typewriter") {
    const visibleChars = Math.floor(text.length * progress);
    ctx.fillText(text.slice(0, visibleChars), w / 2, h / 2);
  }

  ctx.restore();
}

function animate(timestamp) {
  if (!startTime) startTime = timestamp;
  const durationMs = parseFloat(durationInput.value) * 1000;
  const elapsed = timestamp - startTime;
  const progress = Math.min(elapsed / durationMs, 1);

  drawFrame(progress);

  if (progress < 1 && isPlaying) {
    requestAnimationFrame(animate);
  } else {
    isPlaying = false;
  }
}

function playAnimation(onComplete = null) {
  startTime = null;
  isPlaying = true;
  requestAnimationFrame(function step(ts) {
    if (!startTime) startTime = ts;
    const durationMs = parseFloat(durationInput.value) * 1000;
    const progress = Math.min((ts - startTime) / durationMs, 1);

    drawFrame(progress);

    if (progress < 1 && isPlaying) {
      requestAnimationFrame(step);
    } else {
      isPlaying = false;
      if (onComplete) onComplete();
    }
  });
}

// Export canvas to downloadable video
exportBtn.addEventListener("click", () => {
  exportBtn.disabled = true;
  exportBtn.textContent = "Recording...";

  const stream = canvas.captureStream(60);
  const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
  const chunks = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "motion-graphic.webm";
    a.click();
    URL.revokeObjectURL(url);

    exportBtn.disabled = false;
    exportBtn.textContent = "⬇ Export Video";
  };

  recorder.start();
  playAnimation(() => {
    setTimeout(() => recorder.stop(), 300);
  });
});

playBtn.addEventListener("click", () => playAnimation());
[textInput, animStyle, accentColor].forEach((el) =>
  el.addEventListener("input", () => drawFrame(1))
);

// Initial preview
drawFrame(1);
// Video Export
exportBtn.onclick = () => {
  exportBtn.disabled = true;
  exportBtn.textContent = "Recording...";

  const stream = canvas.captureStream(60);
  const recorder = new MediaRecorder(stream, { mimeType: "video/webm" });
  const chunks = [];

  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };

  recorder.onstop = () => {
    const blob = new Blob(chunks, { type: "video/webm" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `motion-${isVertical ? "9x16" : "16x9"}.webm`;
    a.click();
    URL.revokeObjectURL(url);

    exportBtn.disabled = false;
    exportBtn.textContent = "⬇ Export";
  };

  recorder.start();
  playSequence(() => setTimeout(() => recorder.stop(), 200));
};

// Initialize
syncInspector();
updateUI();
renderScene(currentTime);
