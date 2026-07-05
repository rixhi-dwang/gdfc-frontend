// ================================
// 🌐 API CONFIG
// ================================
const API_BASE_URL = 'https://gdfc-backend-1.onrender.com'; // Connecting to local backend
const FEATURES_URL = `${API_BASE_URL}/features`;
const PREDICT_URL = `${API_BASE_URL}/predict`;

// ================================
// 🚀 BOOT LOADER
// ================================
const BOOT_STEPS = [
    { pct: 10, msg: 'INITIALIZING SYSTEM ARCHITECTURE...' },
    { pct: 25, msg: 'CALIBRATING DEBRIS SCANNER...' },
    { pct: 42, msg: 'LOADING FLIGHT DYNAMICS ENGINE...' },
    { pct: 60, msg: 'ESTABLISHING BACKEND LINK...' },
    { pct: 78, msg: 'FETCHING MODEL SCHEMA...' },
    { pct: 90, msg: 'VALIDATING FEATURE CONTRACT...' },
    { pct: 100, msg: 'SYSTEMS NOMINAL. LAUNCH READY.' },
];

function dismissBootLoader() {
    const loader = document.getElementById('boot-loader');
    if (!loader) return;
    loader.classList.add('fade-out');
    // Remove from DOM after transition ends so it doesn't block clicks
    loader.addEventListener('transitionend', () => loader.remove(), { once: true });
}

function runBootLoader() {
    const bar = document.getElementById('loader-progress-bar');
    const statusEl = document.getElementById('loader-status');
    const pctEl = document.getElementById('loader-percentage');

    return new Promise(resolve => {
        let stepIndex = 0;

        function nextStep() {
            if (stepIndex >= BOOT_STEPS.length) {
                // Small pause at 100% before resolving
                setTimeout(resolve, 400);
                return;
            }

            const step = BOOT_STEPS[stepIndex++];

            if (bar) bar.style.width = step.pct + '%';
            if (statusEl) statusEl.textContent = step.msg;
            if (pctEl) pctEl.textContent = String(step.pct).padStart(2, '0') + '%';

            // Vary the delay to feel more realistic
            const delay = stepIndex < BOOT_STEPS.length ? 300 + Math.random() * 200 : 400;
            setTimeout(nextStep, delay);
        }

        nextStep();
    });
}

// ================================
// 🔁 GLOBAL STATE
// ================================
const state = {
    isWarping: false,
    chart: null,
    featureNames: [],
    schemaReady: false
};

// ================================
// 📦 DOM ELEMENTS
// ================================
const dom = {
    form: document.getElementById('diagnostics-form'),
    inputsGrid: document.getElementById('inputs-grid'),
    btnSubmit: document.getElementById('btn-submit'),
    btnFillSample: document.getElementById('btn-fill-sample'),
    predictionResult: document.getElementById('prediction-result'),
    terminalLog: document.getElementById('terminal-log')
};

// ================================
// 🧠 UTILS
// ================================
function log(msg, type = 'text-cyan') {
    console.log(msg);
    if (dom.terminalLog) {
        const time = new Date().toTimeString().split(' ')[0];
        const line = document.createElement("div");
        line.className = `log-line ${type}`;
        line.textContent = `[${time}] ${msg}`;
        dom.terminalLog.appendChild(line);
        dom.terminalLog.scrollTop = dom.terminalLog.scrollHeight;
    }
}

function setResult(msg, type = 'idle') {
    dom.predictionResult.innerHTML = msg;
    dom.predictionResult.dataset.status = type;
}

function setFormEnabled(enabled) {
    dom.btnSubmit.disabled = !enabled;
    dom.btnFillSample.disabled = !enabled;
}

// ================================
// 🔄 LOAD FEATURES (AUTO + RETRY)
// ================================
async function loadFeatureSchema(retries = 3) {
    setFormEnabled(false);
    setResult("Loading model schema...");

    try {
        const res = await fetch(FEATURES_URL);

        if (!res.ok) throw new Error("Backend waking up...");

        const data = await res.json();

        if (!data.features || !Array.isArray(data.features)) {
            throw new Error("Invalid feature schema");
        }

        state.featureNames = data.features;
        state.schemaReady = true;

        renderInputs(data.features);

        setFormEnabled(true);
        setResult(`Loaded ${data.features.length} features`, "ready");

        log("✅ Schema loaded");

    } catch (err) {
        if (retries > 0) {
            log("Retrying...");
            await new Promise(r => setTimeout(r, 2000));
            return loadFeatureSchema(retries - 1);
        }

        setResult(err.message, "error");
        log("❌ Failed to load schema");
    }
}

// ================================
// 🧩 RENDER INPUTS
// ================================
function renderInputs(features) {
    dom.inputsGrid.innerHTML = "";

    features.forEach((f, i) => {
        const card = document.createElement("div");
        card.className = "input-card";

        const label = document.createElement("label");
        label.textContent = f;

        const hex = document.createElement("span");
        hex.className = "hex-tag";
        hex.textContent = `0x${i.toString(16).padStart(2, '0').toUpperCase()}`;
        label.appendChild(hex);

        const input = document.createElement("input");
        input.type = "number";
        input.step = "any";
        input.name = f;
        input.placeholder = "0.00";
        input.required = true;

        const glow = document.createElement("div");
        glow.className = "input-glow";

        card.appendChild(label);
        card.appendChild(input);
        card.appendChild(glow);

        dom.inputsGrid.appendChild(card);
    });
}

// ================================
// 🎲 SAMPLE DATA
// ================================
function fillSampleData() {
    const inputs = dom.form.querySelectorAll("input");

    // Real, exact rows from your dataset for each of the 5 classes.
    // Random uniform data destroys correlation and forces the model to predict 0.
    const realSamples = [
        {"DesRoll": 0.0, "Roll": 0.02, "DesPitch": 0.0, "Pitch": 0.0, "DesYaw": 3.51, "Yaw": 3.51, "ErrRP": 0.0, "ErrYaw": 0.0, "MagX": 232.0, "MagY": 52.0, "MagZ": 52.0, "abGyrX": 0.0001, "abGyrY": 0.0001, "abGyrZ": 0.0002, "abAccX": -0.0005, "abAccY": -0.0013, "abAccZ": -9.8171}, // Class 0
        {"DesRoll": -0.14, "Roll": 1.81, "DesPitch": -1.05, "Pitch": -0.36, "DesYaw": 329.53, "Yaw": 329.28, "ErrRP": 0.04, "ErrYaw": 0.04, "MagX": 181.0, "MagY": 163.0, "MagZ": 163.0, "abGyrX": 2.161, "abGyrY": -1.7553, "abGyrZ": 0.0477, "abAccX": -0.6522, "abAccY": 0.0013, "abAccZ": -10.3597}, // Class 1
        {"DesRoll": -27.2, "Roll": -28.575, "DesPitch": 12.725, "Pitch": 10.99, "DesYaw": 88.2, "Yaw": 84.825, "ErrRP": 0.38, "ErrYaw": 0.38, "MagX": 169.5, "MagY": 38.0, "MagZ": 38.0, "abGyrX": 0.1381, "abGyrY": -3.0779, "abGyrZ": 0.2084, "abAccX": 1.0, "abAccY": 1.0, "abAccZ": 1.0}, // Class 2
        {"DesRoll": 0.155, "Roll": 10.44, "DesPitch": 3.14, "Pitch": -3.775, "DesYaw": 145.8, "Yaw": 141.505, "ErrRP": 0.0, "ErrYaw": 0.0, "MagX": -152.5, "MagY": -218.0, "MagZ": -218.0, "abGyrX": 2.2654, "abGyrY": -0.5561, "abGyrZ": 0.0412, "abAccX": -0.8906, "abAccY": 0.0224, "abAccZ": -9.7745}, // Class 3
        {"DesRoll": -0.4, "Roll": -1.0, "DesPitch": -0.46, "Pitch": 0.96, "DesYaw": 194.58, "Yaw": 194.72, "ErrRP": 0.0, "ErrYaw": 0.0, "MagX": -246.0, "MagY": 10.0, "MagZ": 10.0, "abGyrX": 1.3486, "abGyrY": 1.8971, "abGyrZ": 0.026, "abAccX": 0.0036, "abAccY": 0.027, "abAccZ": -9.7649} // Class 4
    ];

    // Pick a random sample from the 5 classes
    const randomSample = realSamples[Math.floor(Math.random() * realSamples.length)];

    inputs.forEach(input => {
        const name = input.name;
        if (randomSample[name] !== undefined) {
            input.value = randomSample[name];
        } else {
            input.value = 0; // Fallback
        }
    });
}

// ================================
// 📈 CHART & DIAGNOSTICS
// ================================
function updateChart(payload) {
    const ctx = document.getElementById('telemetry-chart').getContext('2d');
    const labels = Object.keys(payload);
    const data = Object.values(payload);

    if (state.chart) {
        state.chart.data.labels = labels;
        state.chart.data.datasets[0].data = data;
        state.chart.update();
    } else {
        state.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: 'Telemetry Sweep',
                    data: data,
                    borderColor: '#00e5ff',
                    backgroundColor: 'rgba(0, 229, 255, 0.15)',
                    borderWidth: 2,
                    pointBackgroundColor: '#ff3300',
                    pointBorderColor: '#000',
                    pointRadius: 4,
                    fill: true,
                    tension: 0.3
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    x: { ticks: { color: '#7d9fb3', font: { family: 'Share Tech Mono' } }, grid: { color: 'rgba(0, 229, 255, 0.1)' } },
                    y: { ticks: { color: '#7d9fb3', font: { family: 'Share Tech Mono' } }, grid: { color: 'rgba(0, 229, 255, 0.1)' } }
                },
                plugins: { legend: { display: false } },
                animation: { duration: 800, easing: 'easeOutQuart' }
            }
        });
    }
}

function generateAnomalyReason(payload) {
    let maxFeature = "";
    let maxVal = -Infinity;
    for (const [key, value] of Object.entries(payload)) {
        if (Math.abs(value) > maxVal) {
            maxVal = Math.abs(value);
            maxFeature = key;
        }
    }
    return `Destabilization in [${maxFeature}] at ${maxVal.toFixed(2)}. Sensor readings exceed safety thresholds.`;
}

// ================================
// 📡 REQUEST PREDICTION
// ================================
async function requestPrediction(payload) {
    const res = await fetch(PREDICT_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
    });

    let data = {};
    try {
        data = await res.json();
    } catch {
        throw new Error("Invalid JSON from backend");
    }

    if (!res.ok) {
        throw new Error(data.message || "Prediction failed");
    }

    return data;
}

// ================================
// 🚀 SUBMIT HANDLER
// ================================
async function handleSubmit(e) {
    e.preventDefault();

    if (!state.schemaReady) {
        setResult("Schema not loaded", "error");
        return;
    }

    const inputs = dom.form.querySelectorAll("input");

    const payload = {};

    for (let input of inputs) {
        if (input.value === "") {
            setResult(`${input.name} required`, "error");
            return;
        }
        payload[input.name] = Number(input.value);
    }

    setResult("Processing...", "pending");
    log("Initiating flight path calculation...", "text-cyan");
    updateChart(payload);

    try {
        const res = await requestPrediction(payload);

        if (res && res.prediction !== undefined) {
            const isAnomaly = res.prediction === 1;

            // Toggle visual anomaly alerts
            const overlay = document.getElementById('anomaly-alert-overlay');
            const sysStatus = document.querySelector('.system-status');
            
            if (isAnomaly) {
                overlay.classList.add('active');
                sysStatus.classList.add('anomaly');
                sysStatus.innerHTML = '<span class="pulse-dot"></span>SYS STATUS: ANOMALY';
                
                const reason = generateAnomalyReason(payload);
                log(`ANOMALY DETECTED: ${reason}`, "text-orange");
                setResult(`⚠️ ANOMALY: PREDICTION 1<br><span style="font-size:10px; opacity:0.8">${reason}</span>`, "anomaly");
            } else {
                overlay.classList.remove('active');
                sysStatus.classList.remove('anomaly');
                sysStatus.innerHTML = '<span class="pulse-dot"></span>SYS STATUS: ACTIVE';
                log(`Path calculated successfully. Systems nominal.`, "text-green");
                setResult(`✅ NORMAL: PREDICTION 0`, "normal");
            }
        }

    } catch (err) {
        setResult(err.message, "error");
        log(`CRITICAL ERROR: ${err.message}`, "text-orange");
    }
}

// ================================
// 🎯 INIT
// ================================
document.addEventListener("DOMContentLoaded", async () => {

    // Run boot animation and schema fetch concurrently.
    // Dismiss the loader only after BOTH are done.
    await Promise.all([
        runBootLoader(),
        loadFeatureSchema()
    ]);

    dismissBootLoader();

    dom.form.addEventListener("submit", handleSubmit);
    dom.btnFillSample.addEventListener("click", fillSampleData);

});