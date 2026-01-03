'use strict';

const form = document.getElementById('loginForm');
const tokenInput = document.getElementById('token');
const passwordInput = document.getElementById('password');
const errorMsg = document.getElementById('errorMsg');
const overlay = document.getElementById('loadingOverlay');
const logo = document.getElementById('loadingLogo');
const loadingText = document.getElementById('loadingText');
const toggleBtn = document.getElementById('toggleBtn');
const iconShow = document.getElementById('iconShow');
const iconHide = document.getElementById('iconHide');
const mainLogo = document.getElementById('mainLogo');

const users = {
    '13478962': {
        password: '26987431',
        ip: '10.0.29.89',
        mac: 'D4:67:D3:27:A0:09',
        timeInSeconds: 3780
    },
    '81579346': {
        password: '64397518',
        ip: '10.0.31.54',
        mac: 'A8:3F:2B:15:C4:7E',
        timeInSeconds: 5400
    },
    '36917825': {
        password: '52871963',
        ip: '10.0.42.18',
        mac: '6C:94:F8:A6:D1:3B',
        timeInSeconds: 7200
    }
};

function togglePassword() {
    const isPassword = passwordInput.type === 'password';
    passwordInput.type = isPassword ? 'text' : 'password';
    iconShow.classList.toggle('hidden');
    iconHide.classList.toggle('hidden');
    toggleBtn.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
}

function animateLogo() {
    mainLogo.style.transform = 'scale(1.15)';
    setTimeout(() => {
        mainLogo.style.transform = '';
    }, 300);
}

function handleSubmit(e) {
    e.preventDefault();
    
    const token = tokenInput.value.trim();
    const password = passwordInput.value.trim();
    const user = users[token];
    
    if (user && user.password === password) {
        sessionStorage.setItem('wifiUser', JSON.stringify({
            token,
            ip: user.ip,
            mac: user.mac,
            timeInSeconds: user.timeInSeconds
        }));
        
        overlay.classList.add('active');
        overlay.setAttribute('aria-busy', 'true');
        logo.classList.add('spinning');
        loadingText.classList.add('blink');
        
        setTimeout(() => {
            window.location.href = 'index.html';
        }, 3000);
    } else {
        showError();
    }
}

function showError() {
    tokenInput.style.borderColor = 'var(--error)';
    passwordInput.style.borderColor = 'var(--error)';
    errorMsg.textContent = 'Incorrect token & password. Please try again.';
    errorMsg.classList.add('show');
    tokenInput.classList.add('shake');
    passwordInput.classList.add('shake');
    
    setTimeout(() => {
        tokenInput.classList.remove('shake');
        passwordInput.classList.remove('shake');
    }, 500);
}

function clearError() {
    if (errorMsg.classList.contains('show')) {
        tokenInput.style.borderColor = '';
        passwordInput.style.borderColor = '';
        errorMsg.classList.remove('show');
        errorMsg.textContent = '';
    }
}

toggleBtn.addEventListener('click', togglePassword);
mainLogo.addEventListener('click', animateLogo);
form.addEventListener('submit', handleSubmit);
tokenInput.addEventListener('input', clearError);
passwordInput.addEventListener('input', clearError);

tokenInput.addEventListener('paste', (e) => {
    setTimeout(clearError, 0);
});

passwordInput.addEventListener('paste', (e) => {
    setTimeout(clearError, 0);
});