/**
 * GIT QUEST: Build the Project
 * Juego educativo para aprender comandos Git.
 * Los estudiantes escriben comandos en una terminal simulada y GitBot evoluciona.
 */

// ========== CONFIGURACIÓN DEL JUEGO ==========

const XP_PER_LEVEL = 100;
const XP_REWARD = 25;

/** Niveles del juego: misión, comando esperado y explicación */
const LEVELS = [
  {
    level: 1,
    mission: 'Inicializa el repositorio del proyecto.',
    expectedCommand: 'git init',
    explanation: 'git init crea un nuevo repositorio para rastrear los cambios de tu proyecto.',
    mascotCaption: 'GitBot aparece por primera vez con su laptop.'
  },
  {
    level: 2,
    mission: 'Revisa el estado de los cambios del proyecto.',
    expectedCommand: 'git status',
    explanation: 'git status muestra qué archivos han cambiado y cuáles están listos para commit.',
    mascotCaption: 'Archivos flotan alrededor de GitBot.'
  },
  {
    level: 3,
    mission: 'Prepara (stagea) todos los archivos para el commit.',
    expectedCommand: 'git add .',
    explanation: 'git add . añade todos los archivos modificados al área de preparación (staging).',
    mascotCaption: 'GitBot organiza los archivos en una caja repositorio.'
  },
  {
    level: 4,
    mission: 'Haz un commit con el mensaje "first commit".',
    expectedCommand: 'git commit -m "first commit"',
    explanation: 'git commit guarda los cambios preparados con un mensaje descriptivo.',
    mascotCaption: 'GitBot recibe un kit de desarrollador.'
  },
  {
    level: 5,
    mission: 'Crea una rama llamada feature-login.',
    expectedCommand: 'git branch feature-login',
    explanation: 'git branch crea una nueva rama para trabajar en una funcionalidad sin afectar main.',
    mascotCaption: 'Un árbol con ramas aparece detrás de GitBot.'
  },
  {
    level: 6,
    mission: 'Cambia a la rama feature-login.',
    expectedCommand: 'git checkout feature-login',
    explanation: 'git checkout te permite cambiar entre ramas para trabajar en ellas.',
    mascotCaption: 'GitBot salta a otra plataforma.'
  },
  {
    level: 7,
    mission: 'Fusiona la rama feature-login con la actual.',
    expectedCommand: 'git merge feature-login',
    explanation: 'git merge combina los cambios de una rama con la rama actual.',
    mascotCaption: 'Dos ramas se combinan visualmente.'
  },
  {
    level: 8,
    mission: 'Sube el código a GitHub (rama main).',
    expectedCommand: 'git push origin main',
    explanation: 'git push envía tus commits locales al repositorio remoto (por ejemplo, GitHub).',
    mascotCaption: 'GitBot se conecta a la nube brillante de GitHub.'
  }
];

// ========== ESTADO DEL JUEGO ==========

let currentLevel = 1;
let totalXP = 0;
let currentLevelXP = 0;

// ========== ELEMENTOS DEL DOM ==========

const levelDisplay = document.getElementById('level-display');
const xpBar = document.getElementById('xp-bar');
const xpText = document.getElementById('xp-text');
const missionText = document.getElementById('mission-text');
const explanationBox = document.getElementById('explanation-box');
const explanationText = document.getElementById('explanation-text');
const terminalInput = document.getElementById('terminal-input');
const terminalLines = document.getElementById('terminal-lines');
const mascotContainer = document.getElementById('gitbot-stage');
const mascotCaption = document.getElementById('mascot-caption');
const hintBtn = document.getElementById('hint-btn');
const restartBtn = document.getElementById('restart-btn');
const levelCompleteOverlay = document.getElementById('level-complete-overlay');
const levelCompleteMessage = document.getElementById('level-complete-message');
const xpEarnedSpan = document.getElementById('xp-earned');
const nextLevelBtn = document.getElementById('next-level-btn');
const gameCompleteOverlay = document.getElementById('game-complete-overlay');
const playAgainBtn = document.getElementById('play-again-btn');

// ========== NORMALIZACIÓN DE COMANDOS ==========

/**
 * Normaliza el texto del comando para comparar (quita espacios extra, minúsculas).
 * Acepta variantes como "git commit -m 'first commit'" además de comillas dobles.
 */
function normalizeCommand(input) {
  if (!input || typeof input !== 'string') return '';
  let s = input.trim().toLowerCase();
  // Reemplazar comillas simples por dobles para mensajes de commit
  s = s.replace(/'([^']*)'/g, '"$1"');
  // Colapsar espacios múltiples
  s = s.replace(/\s+/g, ' ');
  return s;
}

/**
 * Comprueba si el comando del usuario coincide con el esperado del nivel.
 */
function isCommandCorrect(input) {
  const level = LEVELS[currentLevel - 1];
  if (!level) return false;
  const expected = normalizeCommand(level.expectedCommand);
  const user = normalizeCommand(input);
  return user === expected;
}

// ========== TERMINAL ==========

/** Añade una línea al historial de la terminal */
function addTerminalLine(text, type = 'output') {
  const line = document.createElement('div');
  line.className = `terminal-line ${type}`;
  line.textContent = text;
  terminalLines.appendChild(line);
  terminalLines.parentElement.scrollTop = terminalLines.parentElement.scrollHeight;
}

/** Muestra el prompt del usuario y la respuesta (éxito o error) */
function handleCommand(input) {
  if (!input.trim()) return;

  addTerminalLine(`git-quest $ ${input}`, 'user');

  if (isCommandCorrect(input)) {
    addTerminalLine('¡Correcto! Comando ejecutado.', 'success');
    onLevelComplete();
  } else {
    addTerminalLine('Comando no reconocido o incorrecto. Intenta con la sintaxis exacta.', 'error');
  }
}

// ========== ACTUALIZACIÓN DE UI ==========

function updateProgressUI() {
  levelDisplay.textContent = currentLevel;
  const xpInLevel = currentLevelXP % XP_PER_LEVEL;
  const percent = Math.min(100, (xpInLevel / XP_PER_LEVEL) * 100);
  xpBar.style.width = `${percent}%`;
  xpText.textContent = `${xpInLevel} / ${XP_PER_LEVEL}`;
}

function loadLevel(levelIndex) {
  const level = LEVELS[levelIndex];
  if (!level) return;

  currentLevel = levelIndex + 1;
  missionText.textContent = level.mission;
  mascotCaption.textContent = level.mascotCaption;
  explanationBox.classList.add('hidden');
  explanationText.textContent = '';

  renderGitBot(levelIndex + 1);
  updateProgressUI();
  terminalInput.value = '';
  terminalInput.focus();
}

// ========== GITBOT (MASCOTA) - 5 ETAPAS EN SVG ==========

/** Devuelve el SVG de GitBot según la etapa (1-5) */
function getGitBotSVG(stage) {
  const stages = {
    1: gitbotStage1, // Robot básico
    2: gitbotStage2, // Robot con laptop
    3: gitbotStage3, // Robot desarrollador
    4: gitbotStage4, // Robot avanzado
    5: gitbotStage5  // Ingeniero maestro
  };
  const fn = stages[Math.min(stage, 5)] || stages[1];
  return fn();
}

function renderGitBot(stage) {
  mascotContainer.innerHTML = getGitBotSVG(stage);
}

// SVG inline para cada etapa del GitBot (diseño simple y reconocible)
function gitbotStage1() {
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="35" y="45" width="30" height="40" rx="4" fill="#39d353" opacity="0.9"/>
      <circle cx="50" cy="35" r="18" fill="#21262d" stroke="#39d353" stroke-width="2"/>
      <circle cx="45" cy="33" r="3" fill="#39d353"/>
      <circle cx="55" cy="33" r="3" fill="#39d353"/>
      <rect x="42" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="50" y="58" width="8" height="12" rx="2" fill="#21262d"/>
    </svg>`;
}

function gitbotStage2() {
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="35" y="45" width="30" height="40" rx="4" fill="#39d353" opacity="0.9"/>
      <circle cx="50" cy="35" r="18" fill="#21262d" stroke="#39d353" stroke-width="2"/>
      <circle cx="45" cy="33" r="3" fill="#39d353"/>
      <circle cx="55" cy="33" r="3" fill="#39d353"/>
      <rect x="42" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="50" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="20" y="55" width="22" height="14" rx="2" fill="#161b22" stroke="#39d353" stroke-width="1"/>
      <line x1="38" y1="62" x2="42" y2="62" stroke="#39d353" stroke-width="0.5"/>
      <line x1="24" y1="66" x2="36" y2="66" stroke="#8b949e" stroke-width="0.5"/>
    </svg>`;
}

function gitbotStage3() {
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="35" y="45" width="30" height="40" rx="4" fill="#39d353" opacity="0.9"/>
      <circle cx="50" cy="35" r="18" fill="#21262d" stroke="#39d353" stroke-width="2"/>
      <circle cx="45" cy="33" r="3" fill="#39d353"/>
      <circle cx="55" cy="33" r="3" fill="#39d353"/>
      <rect x="42" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="50" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="20" y="52" width="22" height="16" rx="2" fill="#161b22" stroke="#39d353" stroke-width="1"/>
      <line x1="24" y1="58" x2="38" y2="58" stroke="#39d353" stroke-width="0.5"/>
      <line x1="24" y1="63" x2="36" y2="63" stroke="#8b949e" stroke-width="0.5"/>
      <rect x="58" y="50" width="20" height="10" rx="1" fill="#238636" opacity="0.8"/>
      <text x="64" y="57" font-size="5" fill="#0d1117">{}}</text>
    </svg>`;
}

function gitbotStage4() {
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="35" y="45" width="30" height="40" rx="4" fill="#39d353" opacity="0.9"/>
      <circle cx="50" cy="35" r="18" fill="#21262d" stroke="#39d353" stroke-width="2"/>
      <circle cx="45" cy="33" r="3" fill="#39d353"/>
      <circle cx="55" cy="33" r="3" fill="#39d353"/>
      <rect x="42" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="50" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="18" y="50" width="24" height="18" rx="2" fill="#161b22" stroke="#39d353" stroke-width="1"/>
      <rect x="58" y="48" width="22" height="14" rx="2" fill="#161b22" stroke="#58a6ff" stroke-width="1"/>
      <path d="M65 54 L70 58 L65 62" stroke="#58a6ff" fill="none" stroke-width="1"/>
      <rect x="22" y="54" width="6" height="4" rx="0.5" fill="#238636"/>
      <rect x="22" y="60" width="6" height="4" rx="0.5" fill="#d29922"/>
    </svg>`;
}

function gitbotStage5() {
  return `
    <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <rect x="35" y="45" width="30" height="40" rx="4" fill="#39d353" opacity="0.9"/>
      <circle cx="50" cy="35" r="18" fill="#21262d" stroke="#39d353" stroke-width="2"/>
      <circle cx="45" cy="33" r="3" fill="#39d353"/>
      <circle cx="55" cy="33" r="3" fill="#39d353"/>
      <rect x="42" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="50" y="58" width="8" height="12" rx="2" fill="#21262d"/>
      <rect x="16" y="48" width="26" height="20" rx="2" fill="#161b22" stroke="#39d353" stroke-width="1"/>
      <rect x="58" y="46" width="26" height="18" rx="2" fill="#161b22" stroke="#a371f7" stroke-width="1"/>
      <circle cx="71" cy="55" r="6" fill="none" stroke="#a371f7" stroke-width="1"/>
      <path d="M71 49 L71 61 M65 55 L77 55" stroke="#a371f7" stroke-width="0.8"/>
      <rect x="20" y="52" width="8" height="5" rx="0.5" fill="#238636"/>
      <rect x="20" y="59" width="8" height="5" rx="0.5" fill="#58a6ff"/>
      <path d="M50 18 L50 12 M50 12 L47 15 M50 12 L53 15" stroke="#d29922" fill="none" stroke-width="1"/>
    </svg>`;
}

/** Calcula la etapa del GitBot: al completar misiones va mejorando (nivel 1→etapa 1, 2→2, ..., 5→5, 6-8→5). */
function getMascotStageForLevel(levelNum) {
  return Math.min(levelNum, 5);
}

// ========== COMPLETAR NIVEL Y EXPLICACIÓN ==========

function onLevelComplete() {
  const level = LEVELS[currentLevel - 1];
  currentLevelXP += XP_REWARD;
  totalXP += XP_REWARD;
  updateProgressUI();

  // Mostrar explicación educativa
  explanationText.textContent = level.explanation;
  explanationBox.classList.remove('hidden');

  // Animación de éxito en la mascota
  const container = document.getElementById('gitbot-stage');
  if (container) container.classList.add('success-glow');
  setTimeout(() => container && container.classList.remove('success-glow'), 600);

  // Deshabilitar input hasta que avance
  terminalInput.disabled = true;

  levelCompleteMessage.textContent = level.explanation;
  xpEarnedSpan.textContent = XP_REWARD;
  levelCompleteOverlay.classList.remove('hidden');
}

function goNextLevel() {
  levelCompleteOverlay.classList.add('hidden');
  terminalInput.disabled = false;

  if (currentLevel >= LEVELS.length) {
    gameCompleteOverlay.classList.remove('hidden');
    return;
  }

  // Limpiar terminal para el siguiente nivel
  terminalLines.innerHTML = '';
  loadLevel(currentLevel);
}

function restartLevel() {
  levelCompleteOverlay.classList.add('hidden');
  gameCompleteOverlay.classList.add('hidden');
  terminalInput.disabled = false;
  terminalLines.innerHTML = '';
  loadLevel(currentLevel - 1);
}

function playAgain() {
  gameCompleteOverlay.classList.add('hidden');
  currentLevel = 1;
  currentLevelXP = 0;
  totalXP = 0;
  terminalLines.innerHTML = '';
  terminalInput.disabled = false;
  updateProgressUI();
  loadLevel(0);
}

// ========== PISTA ==========

function showHint() {
  const level = LEVELS[currentLevel - 1];
  if (!level) return;
  addTerminalLine(`Pista: el comando que buscas es algo como: ${level.expectedCommand}`, 'output');
  terminalLines.parentElement.scrollTop = terminalLines.parentElement.scrollHeight;
}

// ========== EVENTOS ==========

terminalInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    handleCommand(terminalInput.value);
    terminalInput.value = '';
  }
});

hintBtn.addEventListener('click', showHint);
restartBtn.addEventListener('click', restartLevel);
nextLevelBtn.addEventListener('click', goNextLevel);
playAgainBtn.addEventListener('click', playAgain);

// Cursor animado: opcional, el CSS ya lo hace con la clase .terminal-cursor
terminalInput.addEventListener('focus', () => terminalInput.parentElement.classList.add('focused'));
terminalInput.addEventListener('blur', () => terminalInput.parentElement.classList.remove('focused'));

// ========== INICIO ==========

function init() {
  loadLevel(0);
  terminalInput.focus();
}

init();
