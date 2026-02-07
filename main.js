// Elements
const loginModal = document.getElementById("loginModal");
const gameContainer = document.getElementById("gameContainer");
const usernameInput = document.getElementById("usernameInput");
const startGameBtn = document.getElementById("startGameBtn");
const playerNameDisplay = document.getElementById("playerNameDisplay");
const plantHeightDisplay = document.getElementById("plantHeightDisplay");
const moodDisplay = document.getElementById("moodDisplay");
const waterBtn = document.getElementById("waterBtn");
const waterTooltip = document.getElementById("waterTooltip");

// Plant Visual Elements
const stem = document.querySelector(".stem");
const plant = document.getElementById("plant");
const flowerHead = document.querySelector(".flower-head");
const leaves = document.querySelectorAll(".leaf");
const pot = document.querySelector(".flower-pot");
const mouth = document.querySelector(".mouth");

// State
let state = {
  username: null,
  height: 0,
  lastWatered: Date.now(),
  leavesCount: 0,
  isBloomed: false,
};

const MAX_HEIGHT = 200;
const GROWTH_PER_WATER = 15;
const MOOD_THRESHOLDS = {
  HAPPY: 1000 * 60 * 60 * 2, // 2 hours
  NEUTRAL: 1000 * 60 * 60 * 24, // 24 hours
  SAD: 1000 * 60 * 60 * 48, // 48 hours
};

// Initialize
function init() {
  loadState();
  if (state.username) {
    showGame();
  } else {
    showLogin();
  }
  gameLoop();
}

function loadState() {
  const saved = localStorage.getItem("flowerPotState");
  if (saved) {
    state = JSON.parse(saved);
    // Reset lastWatered if invalid or update logic if needed
    if (!state.lastWatered) state.lastWatered = Date.now();
  }
}

function saveState() {
  localStorage.setItem("flowerPotState", JSON.stringify(state));
}

function showLogin() {
  loginModal.classList.remove("hidden");
  gameContainer.classList.add("hidden");
}

function showGame() {
  loginModal.classList.add("hidden");
  gameContainer.classList.remove("hidden");
  playerNameDisplay.textContent = state.username;
  renderPlant();
}

// Logic
function waterPlant() {
  const now = Date.now();
  state.lastWatered = now;

  // Growth Logic
  if (state.height < MAX_HEIGHT) {
    state.height += GROWTH_PER_WATER;
    if (state.height > MAX_HEIGHT) state.height = MAX_HEIGHT;

    // Add leaves every 50 height
    if (state.height > 50 && state.leavesCount < 2) state.leavesCount = 2;
    if (state.height > 100 && state.leavesCount < 4) state.leavesCount = 4;

    // Bloom at max height
    if (state.height >= MAX_HEIGHT && !state.isBloomed) {
      state.isBloomed = true;
      celebrateBloom();
    }
  }

  saveState();
  renderPlant();
  animateWatering();
  updateMood(); // Immediate update
}

function celebrateBloom() {
  // Simple confetti or effect could go here
  moodDisplay.textContent = "Mood: Ecstatic!";
}

// Rendering
function renderPlant() {
  // Stem Height
  stem.style.height = `${state.height}px`;
  plantHeightDisplay.textContent = `Height: ${state.height}cm`;

  // Leaves
  // Simplified: we just show them if height is enough
  if (state.height > 50) {
    document.querySelector(".leaf.left").style.opacity = "1";
    document.querySelector(".leaf.left").style.transform = "scale(1)";
  }
  if (state.height > 100) {
    document.querySelector(".leaf.right").style.opacity = "1";
    document.querySelector(".leaf.right").style.transform = "scale(1)";
  }

  // Flower
  if (state.isBloomed) {
    flowerHead.classList.add("bloomed");
    flowerHead.style.bottom = `${state.height}px`; // Move with stem
  } else {
    flowerHead.style.bottom = `${state.height}px`;
  }

  updateMood();
}

function updateMood() {
  const now = Date.now();
  const timeSinceWater = now - state.lastWatered;

  // Remove all classes
  pot.classList.remove("happy", "sad", "neutral");

  if (timeSinceWater < MOOD_THRESHOLDS.HAPPY) {
    pot.classList.add("happy");
    moodDisplay.textContent = "Mood: Happy";
  } else if (timeSinceWater < MOOD_THRESHOLDS.NEUTRAL) {
    pot.classList.add("neutral");
    moodDisplay.textContent = "Mood: Okay";
  } else {
    pot.classList.add("sad");
    moodDisplay.textContent = "Mood: Thirsty";
  }
}

function animateWatering() {
  // Glow effect
  pot.classList.add("glowing");
  setTimeout(() => pot.classList.remove("glowing"), 1000);

  // Tooltip
  waterTooltip.classList.add("show");
  setTimeout(() => waterTooltip.classList.remove("show"), 1500);

  // Bounce
  pot.style.transform = "scale(1.05)";
  setTimeout(() => (pot.style.transform = "scale(1)"), 200);
}

// Event Listeners
startGameBtn.addEventListener("click", () => {
  const name = usernameInput.value.trim();
  if (name) {
    state.username = name;
    state.lastWatered = Date.now(); // Start fresh
    saveState();
    showGame();
  }
});

waterBtn.addEventListener("click", waterPlant);

// Loop for mood updates
function gameLoop() {
  updateMood();
  requestAnimationFrame(gameLoop);
  // Note: In real app, check less frequently like setInterval
}

// Start
init();
