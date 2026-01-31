/**
 * Wedding Invitation Logic
 * Handles animations, countdown, music, and guestbook
 * Standardized for all templates based on Soft Pastel Romance
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Configuration ---
    // You can customize the date for each template here if needed, 
    // or keep it consistent for the demo.
    const weddingDate = new Date("2026-12-20T08:00:00").getTime(); // Matches Luxury Template Text

    // --- Elements ---
    const heroCover = document.getElementById('hero-cover');
    const mainContent = document.getElementById('main-content');
    const btnOpen = document.getElementById('btn-open');
    const musicBtn = document.getElementById('music-control');
    const audio = document.getElementById('bg-music');
    const countdownCover = document.getElementById('countdown-cover');

    // --- 1. Opening Animation & Music ---
    if (btnOpen) {
        btnOpen.addEventListener('click', () => {
            // Unlock scroll
            document.body.style.overflow = 'auto'; // Re-enable scroll
            document.body.classList.remove('no-scroll'); // Extra check for class-based locking
            window.scrollTo(0, 0); // Reset to top

            // Slide Up Animation
            if (heroCover) heroCover.classList.add('slide-up');

            // Show Main Content
            if (mainContent) {
                mainContent.classList.remove('hidden');
                mainContent.classList.add('visible-content');
            }

            // Play Music
            playMusic();
            if (musicBtn) musicBtn.classList.add('visible');

            // Start Observers
            initIntersectionObserver();
        });
    }

    // --- 2. Music Control ---
    let isPlaying = false;

    function playMusic() {
        if (!audio) return;
        audio.play().then(() => {
            isPlaying = true;
            if (musicBtn) {
                musicBtn.classList.add('spinning');
                musicBtn.innerHTML = '🎵';
            }
        }).catch(e => {
            console.log("Audio play blocked", e);
        });
    }

    function pauseMusic() {
        if (!audio) return;
        audio.pause();
        isPlaying = false;
        if (musicBtn) {
            musicBtn.classList.remove('spinning');
            musicBtn.innerHTML = '❚❚';
        }
    }

    if (musicBtn) {
        musicBtn.addEventListener('click', () => {
            if (isPlaying) {
                pauseMusic();
                musicBtn.innerHTML = '🔇';
            } else {
                playMusic();
            }
        });
    }

    // --- 3. Countdown Timer ---
    function updateCountdown() {
        if (!countdownCover) return;

        const now = new Date().getTime();
        const distance = weddingDate - now;

        if (distance < 0) {
            countdownCover.innerHTML = '<div class="time-box" style="width:100%"><span class="time-val">Acara</span><span class="time-label">Selesai</span></div>';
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

        // Also update any other countdowns if they exist (custom for some templates)
        const otherCountdowns = document.querySelectorAll('.countdown-other'); // Generic class
        otherCountdowns.forEach(el => el.innerHTML = html);
    }

    setInterval(updateCountdown, 1000);
    updateCountdown();

    // --- 4. Intersection Observer ---
    function initIntersectionObserver() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: "0px 0px -50px 0px"
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('aos-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        const animatedElements = document.querySelectorAll('[data-aos], .event-card, .gallery-item, .couple-card, .gift-card');
        animatedElements.forEach(el => {
            el.classList.add('aos-item');
            observer.observe(el);
        });
    }

    // --- 5. Copy to Clipboard ---
    window.copyToClipboard = function (text, btnElement) {
        navigator.clipboard.writeText(text).then(() => {
            // Find feedback element (sibling or child)
            let feedback = btnElement.nextElementSibling;
            if (!feedback || !feedback.classList.contains('copy-feedback')) {
                feedback = btnElement.querySelector('.copy-feedback');
            }

            if (feedback) {
                feedback.classList.add('show');
                setTimeout(() => {
                    feedback.classList.remove('show');
                }, 2000);
            } else {
                alert("Nomor rekening berhasil disalin!");
            }
        }).catch(err => {
            console.error('Failed to copy: ', err);
        });
    };

    // --- 6. Guestbook (LocalStorage) ---
    const wishesForm = document.getElementById('wishes-form');
    const wishesList = document.getElementById('wishes-list');

    if (wishesForm && wishesList) {
        loadWishes();

        wishesForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const inputs = wishesForm.querySelectorAll('input, textarea');
            let name = "Anonymous";
            let message = "";

            inputs.forEach(input => {
                if (input.tagName === 'INPUT') name = input.value;
                if (input.tagName === 'TEXTAREA') message = input.value;
            });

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
    }

    function saveWish(wish) {
        let wishes = JSON.parse(localStorage.getItem('wedding_wishes_' + document.title)) || []; // Unique per page title to avoid mixing
        wishes.unshift(wish);
        localStorage.setItem('wedding_wishes_' + document.title, JSON.stringify(wishes));
    }

    function loadWishes() {
        let wishes = JSON.parse(localStorage.getItem('wedding_wishes_' + document.title)) || [];
        wishes.forEach(wish => addWishToDOM(wish));
    }

    function addWishToDOM(wish) {
        const div = document.createElement('div');
        div.className = 'wish-item';
        div.innerHTML = `
            <div class="wish-name">${wish.name}</div>
            <div class="wish-text wish-msg" style="color: inherit">${wish.message}</div>
        `;
        wishesList.prepend(div);
    }

    // --- 7. Initial Scroll Reset ---
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    document.body.style.overflow = 'hidden';
});
