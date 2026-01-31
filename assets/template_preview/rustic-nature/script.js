// DOM Elements
const heroSection = document.getElementById('hero');
const mainContent = document.getElementById('main-content');
const openBtn = document.getElementById('open-invitation');
const musicControl = document.getElementById('music-control');
const bgMusic = document.getElementById('bg-music');
const wishForm = document.getElementById('wish-form');
const wishesList = document.getElementById('wishes-list');

// Configuration
const WEDDING_DATE = new Date('2026-02-20T08:00:00').getTime();

// 1. Hero Section Animation (Slide Up)
openBtn.addEventListener('click', () => {
    // 1. Slide up the hero section
    heroSection.classList.add('slide-up');

    // 2. Play Audio
    playMusic();

    // 3. Show main content immediately so it's visible when hero slides up
    mainContent.style.display = 'block';
    // Allow layout reflow
    setTimeout(() => {
        mainContent.style.opacity = '1';
        // Reset scroll to top to ensure no "white gap" starts in weird pos
        window.scrollTo(0, 0);
        document.body.style.overflow = 'auto'; // Enable scrolling
    }, 100);

    // Show music control
    musicControl.style.opacity = '1';
});

// Disable scroll initially
document.body.style.overflow = 'hidden';

// 2. Countdown Timer Logic
function updateCountdown() {
    const now = new Date().getTime();
    const distance = WEDDING_DATE - now;

    if (distance < 0) {
        document.getElementById('hero-countdown').innerHTML = '<div class="time-val" style="font-size:1.5rem">Hari Pernikahan Telah Tiba</div>';
        return;
    }

    const days = Math.floor(distance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((distance % (1000 * 60)) / 1000);

    document.getElementById('days').innerText = String(days).padStart(2, '0');
    document.getElementById('hours').innerText = String(hours).padStart(2, '0');
    document.getElementById('minutes').innerText = String(minutes).padStart(2, '0');
    document.getElementById('seconds').innerText = String(seconds).padStart(2, '0');
}

setInterval(updateCountdown, 1000);
updateCountdown(); // Run immediately

// 3. Background Music Logic
let isPlaying = false;

// Handle File Not Found / Error
bgMusic.onerror = function () {
    console.error("Audio file error. likely missing.");
    isPlaying = false;
    updateMusicIcon();
    // Optional: Alert for debugging if users are confused
    // alert("File Musik tidak ditemukan. Mohon masukkan 'wedding-song.mp3' ke folder assets/audio.");
};

function playMusic() {
    // Check if source exists/is valid
    if (!bgMusic.currentSrc || bgMusic.networkState === HTMLMediaElement.NETWORK_NO_SOURCE) {
        console.warn("No audio source found.");
        return;
    }

    bgMusic.play()
        .then(() => {
            isPlaying = true;
            musicControl.classList.add('playing');
            updateMusicIcon();
        })
        .catch(e => {
            console.log("Autoplay prevented or file missing:", e);
            // Fallback: Add a one-time global click listener
            document.addEventListener('click', function startMusicOnFirstClick() {
                bgMusic.play().then(() => {
                    isPlaying = true;
                    musicControl.classList.add('playing');
                    updateMusicIcon();
                    document.removeEventListener('click', startMusicOnFirstClick);
                }).catch(err => console.log("Still cannot play:", err));
            }, { once: true });
        });
}

// Try to play immediately on load (will work if user has interacted with domain before or settings allow)
window.addEventListener('DOMContentLoaded', () => {
    playMusic();
});

// Ensure music plays when "Buka Undangan" is clicked
openBtn.addEventListener('click', () => {
    // ... existing logic handles this via the playMusic call in the main listener ...
    // Double check specific play call here to be safe
    if (bgMusic.paused) {
        playMusic();
    }
});

function updateMusicIcon() {
    if (isPlaying) {
        musicControl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8B4513" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="4" width="4" height="16"></rect><rect x="14" y="4" width="4" height="16"></rect></svg>'; // Pause Icon
    } else {
        musicControl.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8B4513" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>'; // Play Icon
    }
}

musicControl.addEventListener('click', () => {
    if (isPlaying) {
        bgMusic.pause();
        musicControl.classList.remove('playing');
    } else {
        bgMusic.play();
        musicControl.classList.add('playing');
    }
    isPlaying = !isPlaying;
    updateMusicIcon();
});

// 4. Guestbook (LocalStorage)
wishForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('guest-name').value;
    const message = document.getElementById('guest-message').value;

    const wish = { name, message, date: new Date().toLocaleDateString() };

    // Save to LocalStorage
    const wishes = JSON.parse(localStorage.getItem('wedding-wishes') || '[]');
    wishes.unshift(wish); // Add to top
    localStorage.setItem('wedding-wishes', JSON.stringify(wishes));

    // Reset Form & Reload List
    wishForm.reset();
    renderWishes();
    alert('Terima kasih atas ucapan dan doa Anda!');
});

function renderWishes() {
    const wishes = JSON.parse(localStorage.getItem('wedding-wishes') || '[]');
    wishesList.innerHTML = wishes.map(w => `
        <div class="wish-item">
            <div class="wish-name">${w.name}</div>
            <div class="wish-text">${w.message}</div>
            <small style="color:#888; font-size:0.7rem">${w.date}</small>
        </div>
    `).join('');
}

// Initial Render
renderWishes();

// 5. Copy to Clipboard
window.copyToClipboard = function (text, feedbackId) {
    navigator.clipboard.writeText(text).then(() => {
        const feedbackEl = document.getElementById(feedbackId);
        feedbackEl.classList.add('show');
        setTimeout(() => {
            feedbackEl.classList.remove('show');
        }, 2000);
    }).catch(err => {
        console.error('Failed to copy: ', err);
    });
};

// 6. Scroll Animation (Intersection Observer)
const observerOptions = {
    threshold: 0.1,
    rootMargin: "0px 0px -50px 0px"
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add('active');
            observer.unobserve(entry.target); // Only animate once
        }
    });
}, observerOptions);

document.querySelectorAll('.reveal').forEach(el => {
    observer.observe(el);
});
