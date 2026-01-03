'use strict';

import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js';
import { getDatabase, ref, push, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.7.1/firebase-database.js';

const firebaseConfig = {
    apiKey: "AIzaSyAe0ARLjUbam_qqZ_EF6Aq1KhEcuvjUwDI",
    authDomain: "carl-free-wifi.firebaseapp.com",
    databaseURL: "https://carl-free-wifi-default-rtdb.asia-southeast1.firebasedatabase.app/",
    projectId: "carl-free-wifi",
    storageBucket: "carl-free-wifi.firebasestorage.app",
    messagingSenderId: "365967081158",
    appId: "1:365967081158:web:2543c1390331b6e99de1c7",
    measurementId: "G-6TB4KRE3JE"
};

let app, database;

try {
    app = initializeApp(firebaseConfig);
    database = getDatabase(app);
} catch (error) {
    console.error('Firebase initialization error:', error);
}

const header = document.querySelector('header');
const mobileMenu = document.querySelector('.mobile-menu');
const navLinks = document.querySelector('.nav-links');
const contactForm = document.getElementById('contactForm');
const formFeedback = document.getElementById('formFeedback');
const submitButton = document.getElementById('submitButton');

function toggleMenu() {
    navLinks.classList.toggle('active');
    mobileMenu.setAttribute('aria-expanded', navLinks.classList.contains('active'));
}

function closeMenu() {
    navLinks.classList.remove('active');
    mobileMenu.setAttribute('aria-expanded', 'false');
}

mobileMenu.addEventListener('click', toggleMenu);

mobileMenu.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggleMenu();
    }
});

navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', closeMenu);
});

document.addEventListener('click', (e) => {
    if (!e.target.closest('nav')) {
        closeMenu();
    }
});

let lastScrollY = window.pageYOffset;

window.addEventListener('scroll', () => {
    const currentScrollY = window.pageYOffset;
    
    header.style.borderBottomColor = currentScrollY > 20 
        ? 'var(--primary)' 
        : 'var(--border)';
    
    lastScrollY = currentScrollY;
}, { passive: true });

const observerOptions = {
    threshold: 0.15,
    rootMargin: '0px 0px -80px 0px'
};

const fadeInObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            
            if (entry.target.querySelector('.stat-value')) {
                const statValues = entry.target.querySelectorAll('.stat-value');
                statValues.forEach(stat => animateCounter(stat));
            }
            
            fadeInObserver.unobserve(entry.target);
        }
    });
}, observerOptions);

document.querySelectorAll('.about-card, .step-box, .value-item, .contact-info, .contact-form').forEach(el => {
    fadeInObserver.observe(el);
});

const heroStatsContainer = document.querySelector('.hero-stats');
if (heroStatsContainer) {
    fadeInObserver.observe(heroStatsContainer);
}

function animateCounter(element) {
    const target = parseInt(element.getAttribute('data-target'));
    const duration = 2000;
    const frameRate = 1000 / 60;
    const totalFrames = Math.round(duration / frameRate);
    const increment = target / totalFrames;
    let current = 0;
    let frame = 0;

    const updateCounter = () => {
        frame++;
        current += increment;
        
        if (frame < totalFrames) {
            element.textContent = Math.floor(current);
            requestAnimationFrame(updateCounter);
        } else {
            element.textContent = target;
        }
    };

    requestAnimationFrame(updateCounter);
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        
        const target = document.querySelector(targetId);
        if (!target) return;
        
        e.preventDefault();
        const headerHeight = header.offsetHeight;
        const targetPosition = target.getBoundingClientRect().top + window.pageYOffset;
        const offsetPosition = targetPosition - headerHeight;

        window.scrollTo({
            top: offsetPosition,
            behavior: 'smooth'
        });
        
        closeMenu();
    });
});

if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        formFeedback.style.display = 'none';
        formFeedback.className = 'form-message';
        
        const originalText = submitButton.textContent;
        submitButton.disabled = true;
        submitButton.textContent = 'Sending...';
        
        const userName = document.getElementById('userName').value.trim();
        const userMessage = document.getElementById('userMessage').value.trim();
        
        if (!userName || !userMessage) {
            formFeedback.className = 'form-message error';
            formFeedback.textContent = 'Please fill in all fields.';
            formFeedback.style.display = 'block';
            submitButton.disabled = false;
            submitButton.textContent = originalText;
            return;
        }
        
        const formData = {
            name: userName,
            message: userMessage,
            timestamp: serverTimestamp()
        };

        try {
            const messagesRef = ref(database, 'messages');
            await push(messagesRef, formData);
            
            formFeedback.className = 'form-message success';
            formFeedback.textContent = 'Thank you! Your message has been sent successfully.';
            formFeedback.style.display = 'block';
            contactForm.reset();
            
            setTimeout(() => {
                formFeedback.style.display = 'none';
            }, 5000);
            
        } catch (error) {
            console.error('Submission error:', error);
            formFeedback.className = 'form-message error';
            formFeedback.textContent = 'Something went wrong. Please try again later.';
            formFeedback.style.display = 'block';
        } finally {
            submitButton.disabled = false;
            submitButton.textContent = originalText;
        }
    });
}

window.addEventListener('pageshow', (event) => {
    if (event.persisted) {
        closeMenu();
    }
});