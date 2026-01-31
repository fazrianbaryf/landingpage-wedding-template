/**
 * Wedding Invitation Logic
 * Handles animations, countdown, music, and guestbook
 */

document.addEventListener('DOMContentLoaded', () => {
    
    // --- Configuration ---
    const weddingDate = new Date("2026-02-20T08:00:00").getTime();
    
    // --- Elements ---
    const heroCover = document.getElementById('hero-cover');
    const mainContent = document.getElementById('main-content');
    const btnOpen = document.getElementById('btn-open');
    const musicBtn = document.getElementById('music-control');
    const audio = document.getElementById('bg-music');
    const countdownCover = document.getElementById('countdown-cover');
    
    // --- 1. Opening Animation & Music ---
    btnOpen.addEventListener('click', () => {
        // Unlock scroll
        document.body.style.overflow = 'auto'; // Re-enable scroll
        window.scrollTo(0, 0); // Reset to top
        
        // Slide Up Animation
        heroCover.classList.add('slide-up');
        
        // Use timeout to wait for slide up animation before showing main content properly if needed,
        // but here we just reveal it underneath.
        // We set main content to display block before slide happens so it's visible underneath
        mainContent.classList.remove('hidden');
        mainContent.classList.add('visible-content');
        
        // Play Music
        playMusic();
        musicBtn.classList.add('visible');
        
        // Start Observers for other elements
        initIntersectionObserver();
    });

    // --- 2. Music Control ---
    let isPlaying = false;
    
    function playMusic() {
        audio.play().then(() => {
            isPlaying = true;
            musicBtn.classList.add('spinning');
            musicBtn.innerHTML = '🎵'; 
        }).catch(e => {
            console.log("Audio play blocked (user gesture needed again or browser restriction)", e);
        });
    }
    
    function pauseMusic() {
        audio.pause();
        isPlaying = false;
        musicBtn.classList.remove('spinning');
        musicBtn.innerHTML = '❚❚'; // Pause icon visual
    }
    
    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            pauseMusic();
            musicBtn.innerHTML = '🔇';
        } else {
            playMusic();
        }
    });

    // --- 3. Countdown Timer ---
    function updateCountdown() {
        const now = new Date().getTime();
        const distance = weddingDate - now;

        if (distance < 0) {
            // Expired
            countdownCover.innerHTML = '<div class="time-box" style="width:100%">Hari Pernikahan Telah Tiba</div>';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        const html = `
            <div class="time-box">
                <span class="time-val">${days}</span>
                <span class="time-label">Hari</span>
            </div>
            <div class="time-box">
                <span class="time-val">${hours}</span>
                <span class="time-label">Jam</span>
            </div>
            <div class="time-box">
                <span class="time-val">${minutes}</span>
                <span class="time-label">Menit</span>
            </div>
            <div class="time-box">
                <span class="time-val">${seconds}</span>
                <span class="time-label">Detik</span>
            </div>
        `;
        
        countdownCover.innerHTML = html;
    }
    
    setInterval(updateCountdown, 1000);
    updateCountdown(); // Run immediately

    // --- 4. Intersection Observer (Fade In Animations) ---
    // We add 'aos-item' class to elements we want to animate in script if not hardcoded, 
    // or we select them by data-aos attribute
    
    function initIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('aos-visible');
                    observer.unobserve(entry.target); // Animates only once
                }
            });
        }, observerOptions);
        
        // Select all elements with data-aos
        const animatedElements = document.querySelectorAll('[data-aos]');
        animatedElements.forEach(el => {
            el.classList.add('aos-item'); // Add base class for transition
            observer.observe(el);
        });
    }

    // --- 5. Copy to Clipboard ---
    window.copyToClipboard = function(text, btnElement) {
        navigator.clipboard.writeText(text).then(() => {
            const feedback = btnElement.nextElementSibling;
            if (feedback && feedback.classList.contains('copy-feedback')) {
                feedback.classList.add('show');
                setTimeout(() => {
                    feedback.classList.remove('show');
                }, 2000);
            }
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    };

    // --- 6. Guestbook (LocalStorage) ---
    const wishesForm = document.getElementById('wishes-form');
    const wishesList = document.getElementById('wishes-list');
    
    // Load wishes
    loadWishes();
    
    wishesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('sender-name').value;
        const message = document.getElementById('sender-message').value;
        
        if (name && message) {
            const wish = {
                name: name,
                message: message,
                date: new Date().toLocaleDateString()
            };
            
            saveWish(wish);
            addWishToDOM(wish);
            wishesForm.reset();
        }
    });
    
    function saveWish(wish) {
        let wishes = JSON.parse(localStorage.getItem('wedding_wishes')) || [];
        wishes.unshift(wish); // Add to top
        localStorage.setItem('wedding_wishes', JSON.stringify(wishes));
    }
    
    function loadWishes() {
        let wishes = JSON.parse(localStorage.getItem('wedding_wishes')) || [];
        wishes.forEach(wish => addWishToDOM(wish));
    }
    
    function addWishToDOM(wish) {
        const div = document.createElement('div');
        div.className = 'wish-item';
        div.innerHTML = `
            <div class="wish-name">${wish.name}</div>
            <div class="wish-text">${wish.message}</div>
        `;
        wishesList.prepend(div);
    }
    
    // --- 7. Initial Scroll Reset (Browser often caches scroll pos) ---
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0,0);
    document.body.style.overflow = 'hidden'; // Lock scroll until open
});
