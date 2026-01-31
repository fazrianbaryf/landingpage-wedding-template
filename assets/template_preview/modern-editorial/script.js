/**
 * Modern Editorial Wedding - Script
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Configuration ---
    const weddingDate = new Date("2026-10-20T08:00:00").getTime();

    // --- Elements ---
    const heroSection = document.getElementById('hero');
    const mainContent = document.getElementById('mainContent');
    const openBtn = document.getElementById('openInvitationBtn');
    const audio = document.getElementById('bgMusic');
    const playPauseBtn = document.getElementById('playPauseBtn');
    const iconPlay = document.getElementById('icon-play');
    const iconPause = document.getElementById('icon-pause');
    const copyBtn = document.getElementById('copyBtn');
    const accNumber = document.getElementById('accNumber');
    const copyFeedback = document.getElementById('copyFeedback');
    const wishesForm = document.getElementById('wishesForm');
    const wishesList = document.getElementById('wishesList');

    // --- 1. Opening Animation & Audio Autoplay ---
    openBtn.addEventListener('click', () => {
        // Slide up hero
        heroSection.classList.add('slide-up');

        // Show Content
        setTimeout(() => {
            // Allow scroll
            document.body.classList.remove('no-scroll');
            // Scroll to top of main content content just in case
            window.scrollTo(0, 0);
        }, 1200); // Wait for transition (~1.2s)

        // Play Music
        playAudio();
    });

    // --- 2. Audio Controller ---
    let isPlaying = false;

    function playAudio() {
        audio.play().then(() => {
            isPlaying = true;
            updateAudioIcon();
        }).catch(err => {
            console.log("Autoplay prevented:", err);
            isPlaying = false;
            updateAudioIcon();
        });
    }

    function toggleAudio() {
        if (isPlaying) {
            audio.pause();
            isPlaying = false;
        } else {
            audio.play();
            isPlaying = true;
        }
        updateAudioIcon();
    }

    function updateAudioIcon() {
        if (isPlaying) {
            iconPlay.classList.add('hidden');
            iconPause.classList.remove('hidden');
        } else {
            iconPlay.classList.remove('hidden');
            iconPause.classList.add('hidden');
        }
    }

    playPauseBtn.addEventListener('click', toggleAudio);

    // --- 3. Countdown Timer ---
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = weddingDate - now;

        function setTime(idSuffix, val) {
            // Helper to set text content for both hero and main timers
            const elHero = document.getElementById(`${idSuffix}-hero`);
            const elMain = document.getElementById(`${idSuffix}-main`);
            if (elHero) elHero.innerText = val < 10 ? `0${val}` : val;
            if (elMain) elMain.innerText = val < 10 ? `0${val}` : val;
        }

        if (distance < 0) {
            // Expired
            document.querySelector('.countdown-hero').innerHTML = "<span>Hari Pernikahan Telah Tiba</span>";
            document.querySelector('.countdown-editorial').innerHTML = "<h3>Hari Pernikahan Telah Tiba</h3>";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        setTime('d', days);
        setTime('h', hours);
        setTime('m', minutes);
        setTime('s', seconds);
    }

    setInterval(updateCountdown, 1000);
    updateCountdown(); // Run immediately

    // --- 4. Intersection Observer for Animations ---
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Animasi sekali saja
            }
        });
    }, observerOptions);

    const animatedElements = document.querySelectorAll('.fade-in, .fade-in-up, .fade-in-left, .fade-in-right');
    animatedElements.forEach(el => observer.observe(el));

    // --- 5. Copy/Gift Section ---
    copyBtn.addEventListener('click', () => {
        const textToCopy = accNumber.innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
            copyFeedback.classList.remove('hidden');
            setTimeout(() => {
                copyFeedback.classList.add('hidden');
            }, 3000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    });

    // --- 6. Wishes (Guestbook) - LocalStorage ---

    // Load from local storage
    const STORAGE_KEY = 'wedding_wishes_editorial';

    function loadWishes() {
        const data = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
        wishesList.innerHTML = '';
        if (data.length === 0) {
            wishesList.innerHTML = '<p style="text-align:center;color:#888;">Belum ada ucapan.</p>';
            return;
        }

        data.forEach(wish => {
            const item = document.createElement('div');
            item.className = 'wish-item';
            item.innerHTML = `
                <div class="wish-name">${wish.name} <span style="font-weight:400; font-size:0.8rem; color:#888;">(${wish.attendance})</span></div>
                <div class="wish-body">${wish.message}</div>
            `;
            wishesList.appendChild(item);
        });
    }

    wishesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('guestName').value;
        const message = document.getElementById('guestMessage').value;
        const attendance = document.getElementById('attendance').value;

        if (name && message) {
            const newWish = { name, message, attendance, date: new Date().toISOString() };
            const wishes = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
            wishes.unshift(newWish); // Add to top
            localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));

            wishesForm.reset();
            loadWishes();
            alert('Terima kasih atas ucapan dan doa restu Anda!');
        }
    });

    loadWishes();

});
