// === Animované pozadí (Canvas) ===
const canvas = document.getElementById('bgCanvas');
const ctx = canvas.getContext('2d');
let particles = [];
let mouseX = 0;
let mouseY = 0;

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
}

window.addEventListener('resize', resizeCanvas);
resizeCanvas();

// Sledování myši
document.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
});

class Particle {
    constructor() {
        this.reset();
    }

    reset() {
        this.x = Math.random() * canvas.width;
        this.y = Math.random() * canvas.height;
        this.size = Math.random() * 3 + 1;
        this.speedX = (Math.random() - 0.5) * 0.5;
        this.speedY = (Math.random() - 0.5) * 0.5;
        this.opacity = Math.random() * 0.5 + 0.2;
        this.hue = Math.random() * 60 + 200; // modro-fialové odstíny
    }

    update() {
        this.x += this.speedX;
        this.y += this.speedY;

        // Interakce s myší - částečky se vzdalují od kurzoru
        const dx = this.x - mouseX;
        const dy = this.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 150) {
            const force = (150 - dist) / 150;
            this.x += (dx / dist) * force * 2;
            this.y += (dy / dist) * force * 2;
        }

        // Obtékání okrajů
        if (this.x < 0) this.x = canvas.width;
        if (this.x > canvas.width) this.x = 0;
        if (this.y < 0) this.y = canvas.height;
        if (this.y > canvas.height) this.y = 0;
    }

    draw() {
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${this.hue}, 80%, 60%, ${this.opacity})`;
        ctx.fill();
    }
}

// Vytvoření částeček
const particleCount = 100;
for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
}

// Spojování částeček čarami
function drawConnections() {
    for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
            const dx = particles[i].x - particles[j].x;
            const dy = particles[i].y - particles[j].y;
            const dist = Math.sqrt(dx * dx + dy * dy);

            if (dist < 150) {
                const opacity = (1 - dist / 150) * 0.3;
                ctx.beginPath();
                ctx.moveTo(particles[i].x, particles[i].y);
                ctx.lineTo(particles[j].x, particles[j].y);
                ctx.strokeStyle = `hsla(220, 80%, 60%, ${opacity})`;
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        }
    }
}

function animateBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    drawConnections();
    requestAnimationFrame(animateBackground);
}

animateBackground();

// === Logika odpočítávání ===
const targetDateInput = document.getElementById('targetDate');
const startBtn = document.getElementById('startBtn');
const pauseBtn = document.getElementById('pauseBtn');
const resetBtn = document.getElementById('resetBtn');
const daysEl = document.getElementById('days');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const messageEl = document.getElementById('message');

let countdownInterval = null;
let isPaused = false;
let remainingMs = 0;       // zbývající milisekundy při pauze
let originalTarget = null; // původní zadané datum (string z inputu, pro reset)

// Nastavení výchozího data (zítřek v 00:00)
function setDefaultDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, '0');
    const day = String(tomorrow.getDate()).padStart(2, '0');
    const hours = String(tomorrow.getHours()).padStart(2, '0');
    const minutes = String(tomorrow.getMinutes()).padStart(2, '0');
    
    targetDateInput.value = `${year}-${month}-${day}T${hours}:${minutes}`;
}

setDefaultDate();

function updateDisplay(days, hours, minutes, seconds) {
    daysEl.textContent = String(days).padStart(2, '0');
    hoursEl.textContent = String(hours).padStart(2, '0');
    minutesEl.textContent = String(minutes).padStart(2, '0');
    secondsEl.textContent = String(seconds).padStart(2, '0');
}

function updateCountdown() {
    if (isPaused) return;

    const targetDate = new Date(targetDateInput.value);
    const now = new Date();
    const diff = targetDate - now;

    if (diff <= 0) {
        daysEl.textContent = '00';
        hoursEl.textContent = '00';
        minutesEl.textContent = '00';
        secondsEl.textContent = '00';
        messageEl.textContent = '🎉 Čas vypršel! 🎉';
        
        stopCountdown();
        pauseBtn.disabled = true;
        resetBtn.disabled = false;
        return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((diff % (1000 * 60)) / 1000);

    updateDisplay(days, hours, minutes, seconds);
    messageEl.textContent = '';
}

function stopCountdown() {
    if (countdownInterval) {
        clearInterval(countdownInterval);
        countdownInterval = null;
    }
}

function startCountdown() {
    if (!targetDateInput.value) {
        messageEl.textContent = '⚠️ Prosím vyber cílové datum a čas';
        return;
    }

    const targetDate = new Date(targetDateInput.value);
    const now = new Date();

    if (targetDate <= now) {
        messageEl.textContent = '⚠️ Cílové datum musí být v budoucnosti';
        return;
    }

    // Uložit původní zadané datum pro reset
    originalTarget = targetDateInput.value;

    // Zastavit předchozí interval a resetovat stav pauzy
    stopCountdown();
    isPaused = false;
    pauseBtn.textContent = '⏸ Pauza';
    pauseBtn.classList.remove('paused');

    // Povolit ovládací tlačítka
    pauseBtn.disabled = false;
    resetBtn.disabled = false;

    // Zakázat změnu data během odpočtu
    targetDateInput.disabled = true;
    startBtn.disabled = true;

    // Okamžitě aktualizovat
    updateCountdown();
    
    // Spustit interval každou sekundu
    countdownInterval = setInterval(updateCountdown, 1000);
}

function togglePause() {
    if (isPaused) {
        // === PLAY ===
        isPaused = false;
        pauseBtn.textContent = '⏸ Pauza';
        pauseBtn.classList.remove('paused');

        // Nastavit nové cílové datum = teď + zbývající čas
        const newTarget = new Date(Date.now() + remainingMs);
        const year = newTarget.getFullYear();
        const month = String(newTarget.getMonth() + 1).padStart(2, '0');
        const day = String(newTarget.getDate()).padStart(2, '0');
        const hours = String(newTarget.getHours()).padStart(2, '0');
        const minutes = String(newTarget.getMinutes()).padStart(2, '0');
        targetDateInput.value = `${year}-${month}-${day}T${hours}:${minutes}`;

        // Spustit odpočet znovu
        countdownInterval = setInterval(updateCountdown, 1000);
        updateCountdown();
        messageEl.textContent = '';
    } else {
        // === PAUSE ===
        isPaused = true;
        pauseBtn.textContent = '▶ Pokračovat';
        pauseBtn.classList.add('paused');

        // Spočítat zbývající čas
        const targetDate = new Date(targetDateInput.value);
        const now = new Date();
        remainingMs = Math.max(0, targetDate - now);

        // Zastavit interval
        stopCountdown();
        messageEl.textContent = '⏸ Odpočet pozastaven';
    }
}

function resetCountdown() {
    // Zastavit vše
    stopCountdown();
    isPaused = false;
    pauseBtn.textContent = '⏸ Pauza';
    pauseBtn.classList.remove('paused');

    // Vrátit na výchozí datum (zítřek v 00:00)
    setDefaultDate();

    // Vynulovat zobrazení odpočtu
    updateDisplay(0, 0, 0, 0);

    // Odemknout vstup a tlačítko Spustit (jako při načtení stránky)
    targetDateInput.disabled = false;
    startBtn.disabled = false;

    // Zakázat ovládací tlačítka
    pauseBtn.disabled = true;
    resetBtn.disabled = true;

    messageEl.textContent = '↺ Odpočet resetován do výchozího stavu';
}

// Event listeners
startBtn.addEventListener('click', startCountdown);

pauseBtn.addEventListener('click', togglePause);

resetBtn.addEventListener('click', resetCountdown);

// Enter pro spuštění
targetDateInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        startCountdown();
    }
});
