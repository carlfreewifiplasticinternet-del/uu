'use strict';

const ipEl = document.getElementById('ip');
const macEl = document.getElementById('mac');
const hoursEl = document.getElementById('hours');
const minutesEl = document.getElementById('minutes');
const secondsEl = document.getElementById('seconds');
const pauseBtn = document.getElementById('pauseBtn');
const portalBtn = document.getElementById('portalBtn');
const mainLogo = document.getElementById('mainLogo');
const overlay = document.getElementById('loadingOverlay');
const logo = document.getElementById('loadingLogo');
const loadingText = document.getElementById('loadingText');

let timeLeft = 0;
let paused = false;
let interval = null;

function init() {
    const data = sessionStorage.getItem('wifiUser');
    
    if (!data) {
        window.location.href = 'login.html';
        return;
    }
    
    try {
        const user = JSON.parse(data);
        ipEl.textContent = user.ip;
        macEl.textContent = user.mac;
        timeLeft = user.timeInSeconds;
        updateTimer();
        startTimer();
    } catch (e) {
        console.error('Session data error:', e);
        window.location.href = 'login.html';
    }
}

function updateTimer() {
    const hrs = Math.floor(timeLeft / 3600);
    const mins = Math.floor((timeLeft % 3600) / 60);
    const secs = timeLeft % 60;
    
    hoursEl.textContent = hrs;
    minutesEl.textContent = mins;
    secondsEl.textContent = secs;
}

function startTimer() {
    if (interval) clearInterval(interval);
    
    interval = setInterval(() => {
        if (!paused && timeLeft > 0) {
            timeLeft--;
            updateTimer();
            
            if (timeLeft === 0) {
                clearInterval(interval);
                sessionStorage.removeItem('wifiUser');
                alert('Your time has expired. Thank you for using Carl\'s Free WiFi!');
                window.location.href = 'login.html';
            }
        }
    }, 1000);
}

function togglePause() {
    paused = !paused;
    pauseBtn.textContent = paused ? 'Resume Time' : 'Pause Time';
    pauseBtn.classList.toggle('paused');
    pauseBtn.setAttribute('aria-label', paused ? 'Resume timer' : 'Pause timer');
}

function navigateToMain() {
    overlay.classList.add('active');
    overlay.setAttribute('aria-busy', 'true');
    logo.classList.add('spinning');
    loadingText.classList.add('blink');
    
    setTimeout(() => {
        window.location.href = 'main.html';
    }, 3000);
}

function animateLogo() {
    mainLogo.style.transform = 'scale(1.15)';
    setTimeout(() => {
        mainLogo.style.transform = '';
    }, 300);
}

mainLogo.addEventListener('click', animateLogo);
pauseBtn.addEventListener('click', togglePause);
portalBtn.addEventListener('click', navigateToMain);

window.addEventListener('beforeunload', () => {
    if (interval) clearInterval(interval);
});

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        init();
    }
});

init();