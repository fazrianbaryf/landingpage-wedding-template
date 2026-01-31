document.addEventListener('DOMContentLoaded', () => {
    // === Config ===
     // 14 Feb 2026, 08:00:00
    const targetDate = new Date('2026-02-14T08:00:00').getTime();
    
    // === Elements ===
    const openingScreen = document.getElementById('opening');
    const btnOpen = document.getElementById('btn-open');
    const mainContent = document.getElementById('main-content');
    const bgMusic = document.getElementById('bg-music');
    const musicControl = document.getElementById('music-control');
    const copyToast = document.getElementById('copy-toast');
    
    // === 1. Opening Screen & Audio ===
    btnOpen.addEventListener('click', () => {
        // Slide up animation
        openingScreen.style.transform = 'translateY(-100%)';
        openingScreen.style.opacity = '0';
        
        // Allow scroll
        document.body.style.overflowY = 'auto';
        
        // Show content
        mainContent.classList.remove('hidden');
        
        // Play Music
        playAudio();
        
        // Show Music Control
        setTimeout(() => {
            musicControl.classList.add('show');
            openingScreen.style.display = 'none'; // Cleanup
        }, 1000);
    });

    // Music Control
    let isPlaying = false;
    
    function playAudio() {
        bgMusic.play().then(() => {
            isPlaying = true;
            musicControl.classList.remove('paused');
        }).catch(err => {
            console.log("Audio play failed (browser policy):", err);
        });
    }

    musicControl.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            musicControl.classList.add('paused');
        } else {
            bgMusic.play();
            musicControl.classList.remove('paused');
        }
        isPlaying = !isPlaying;
    });

    // === 2. Countdown Timer ===
    const timerInterval = setInterval(() => {
        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            clearInterval(timerInterval);
            document.getElementById('timer').style.display = 'none';
            document.getElementById('time-up-message').classList.remove('hidden');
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
    }, 1000);

    // === 3. Scroll Animations ===
    // Initial check
    const observerOptions = {
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target); // Once visible, stay visible
            }
        });
    }, observerOptions);

    document.querySelectorAll('.fade-in-up').forEach(el => {
        observer.observe(el);
    });

    // === 4. Copy to Clipboard ===
    window.copyToClipboard = function(text) {
        navigator.clipboard.writeText(text).then(() => {
            copyToast.classList.add('show');
            setTimeout(() => {
                copyToast.classList.remove('show');
            }, 3000);
        }).catch(err => {
            console.error('Failed to copy: ', err);
            // Fallback
            alert("Gagal menyalin. Silakan copy secara manual.");
        });
    }

    // === 5. Wishes (LocalStorage) ===
    const wishesForm = document.getElementById('wishes-form');
    const wishesList = document.getElementById('wishes-list');
    const STORAGE_KEY = 'wedding_wishes_romeo_juliet';

    // Load wishes
    loadWishes();

    wishesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('sender-name').value;
        const message = document.getElementById('sender-message').value;
        const date = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

        if(name && message) {
            const wish = { name, message, date };
            saveWish(wish);
            renderWish(wish);
            wishesForm.reset();
        }
    });

    function saveWish(wish) {
        let wishes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        wishes.unshift(wish); // Add to top
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    }

    function loadWishes() {
        let wishes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        wishesList.innerHTML = '';
        wishes.forEach(renderWish);
    }

    function renderWish(wish) {
        const div = document.createElement('div');
        div.className = 'wish-item fade-in-up visible'; // Already visible for new ones
        div.innerHTML = `
            <div class="wish-header">
                <span class="sender">${escapeHtml(wish.name)}</span>
                <span class="wish-date">${wish.date}</span>
            </div>
            <p>${escapeHtml(wish.message)}</p>
        `;
        wishesList.prepend(div);
    }

    function escapeHtml(text) {
        return text
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
