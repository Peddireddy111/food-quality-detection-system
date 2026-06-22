const MODEL_URL = "./model/model.json";
const METADATA_URL = "./model/metadata.json";

const dropzone = document.getElementById("dropzone");
const dropzoneInner = document.getElementById("dropzoneInner");
const fileInput = document.getElementById("fileInput");
const scanArea = document.getElementById("scanArea");
const previewImg = document.getElementById("previewImg");
const scanLine = document.getElementById("scanLine");
const resultSection = document.getElementById("result");
const gaugeFill = document.getElementById("gaugeFill");
const confidenceValue = document.getElementById("confidenceValue");
const resultLabel = document.getElementById("resultLabel");
const resultEyebrow = document.getElementById("resultEyebrow");
const resultNote = document.getElementById("resultNote");
const resetBtn = document.getElementById("resetBtn");
const statusEl = document.getElementById("status");

const GAUGE_CIRCUMFERENCE = 157; // matches the path length in the SVG arc

let model = null;
let modelReady = false;

// ---------- Model loading ----------

async function loadModel() {
  try {
    model = await tmImage.load(MODEL_URL, METADATA_URL);
    modelReady = true;
    statusEl.textContent = "Model ready — drop a photo to check it.";
    statusEl.classList.remove("is-error");
    setTimeout(() => statusEl.classList.add("is-hidden"), 2200);
  } catch (err) {
    modelReady = false;
    statusEl.textContent =
      "No trained model found yet. See the setup guide to train one with Teachable Machine, then place model.json, metadata.json and weights.bin inside the /model folder.";
    statusEl.classList.add("is-error");
    console.error(err);
  }
}

loadModel();

// ---------- Upload handling ----------

dropzone.addEventListener("click", () => {
  if (resultSection.hidden === false) return; // ignore clicks once a result is showing
  fileInput.click();
});

fileInput.addEventListener("change", (e) => {
  const file = e.target.files[0];
  if (file) handleFile(file);
});

["dragover", "dragenter"].forEach((evt) =>
  dropzone.addEventListener(evt, (e) => {
    e.preventDefault();
    dropzone.classList.add("dragover");
  })
);

["dragleave", "dragend"].forEach((evt) =>
  dropzone.addEventListener(evt, () => dropzone.classList.remove("dragover"))
);

dropzone.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (file) handleFile(file);
});

function handleFile(file) {
  if (!file.type.startsWith("image/")) return;

  const reader = new FileReader();
  reader.onload = (e) => {
    previewImg.src = e.target.result;
    dropzoneInner.hidden = true;
    scanArea.hidden = false;

    previewImg.onload = () => runPrediction(previewImg);
  };
  reader.readAsDataURL(file);
}

// ---------- Prediction ----------

async function runPrediction(imageEl) {
  if (!modelReady) {
    statusEl.classList.remove("is-hidden");
    statusEl.textContent =
      "Model isn't loaded yet — add your trained model files to /model and refresh.";
    statusEl.classList.add("is-error");
    return;
  }

  // Let the scan animation play for a beat so the analysis feels deliberate
  const MIN_SCAN_TIME = 1400;
  const start = performance.now();

  const predictions = await model.predict(imageEl);
  predictions.sort((a, b) => b.probability - a.probability);
  const top = predictions[0];

  const elapsed = performance.now() - start;
  const wait = Math.max(0, MIN_SCAN_TIME - elapsed);

  setTimeout(() => showResult(top), wait);
}

function showResult(top) {
  scanLine.style.animation = "none";
  const pct = Math.round(top.probability * 100);
  const isFresh = /fresh/i.test(top.className) && !/not.?fresh|rotten|spoiled/i.test(top.className);

  // Gauge
  const offset = GAUGE_CIRCUMFERENCE - (GAUGE_CIRCUMFERENCE * pct) / 100;
  gaugeFill.style.stroke = isFresh ? "var(--accent-fresh)" : "var(--accent-spoiled)";
  requestAnimationFrame(() => {
    gaugeFill.style.strokeDashoffset = offset;
  });

  confidenceValue.textContent = `${pct}%`;
  resultEyebrow.textContent = "Verdict";
  resultLabel.textContent = top.className;
  resultLabel.style.color = isFresh ? "var(--accent-fresh)" : "var(--accent-spoiled)";

  resultNote.textContent = isFresh
    ? "Looks good to eat. Visual signs of spoilage are minimal."
    : "Signs of spoilage detected. Inspect closely before consuming.";

  resultSection.hidden = false;
}

// ---------- Reset ----------

resetBtn.addEventListener("click", () => {
  resultSection.hidden = true;
  scanArea.hidden = true;
  dropzoneInner.hidden = false;
  fileInput.value = "";
  gaugeFill.style.strokeDashoffset = GAUGE_CIRCUMFERENCE;
  scanLine.style.animation = "";
});
