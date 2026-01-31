/**
 * Wedding Invitation Logic
 * Handles animations, countdown, music, and guestbook
 * Standardized for all templates based on Soft Pastel Romance
 * CMS READY: Configuration is read from HTML data attributes.
 */

document.addEventListener('DOMContentLoaded', () => {

    // --- Configuration (CMS) ---
    // Read date from body data attribute. Format: YYYY-MM-DDTHH:mm:ss
    const bodyDate = document.body.dataset.weddingDate;
    // Default fallback if not set
    const weddingDate = new Date(bodyDate || "2026-02-20T08:00:00").getTime();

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
            document.body.style.overflow = 'auto';
            document.body.classList.remove('no-scroll');
            window.scrollTo(0, 0);

            // Slide Up Animation
            if (heroCover) {
                heroCover.classList.add('slide-up');
                // Ensure it doesn't block clicks after animation
                setTimeout(() => {
                    heroCover.style.pointerEvents = 'none';
                }, 1000);
            }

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
                // Only replace text if it doesn't contain an icon element
                if (!musicBtn.querySelector('i, svg, img')) musicBtn.innerHTML = '🎵';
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
            // Only replace text if it doesn't contain an icon element
            if (!musicBtn.querySelector('i, svg, img')) musicBtn.innerHTML = '❚❚';
        }
    }

    if (musicBtn) {
        // Initial state
        if (!musicBtn.querySelector('i, svg, img')) musicBtn.innerHTML = '🔇';

        musicBtn.addEventListener('click', () => {
            if (isPlaying) {
                pauseMusic();
            } else {
                playMusic();
            }
        });
    }

    // --- 3. Countdown Timer ---
    function updateCountdown() {
        // Target specific countdowns and generic classes
        const targets = [];
        if (countdownCover) targets.push(countdownCover);
        document.querySelectorAll('.countdown-other, .hero-countdown, #hero-countdown, #countdown-event').forEach(el => {
            if (el !== countdownCover && el.id !== 'countdown-cover') targets.push(el);
        });

        if (targets.length === 0) return;

        const now = new Date().getTime();
        const distance = weddingDate - now;

        let html = '';
        if (distance < 0) {
            html = '<div class="time-box finished" style="width:100%"><span class="time-val">Acara</span><span class="time-label">Selesai</span></div>';
        } else {
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            const seconds = Math.floor((distance % (1000 * 60)) / 1000);

            html = `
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
        }

        targets.forEach(el => el.innerHTML = html);
    }

    updateCountdown();
    setInterval(updateCountdown, 1000);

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

        const animatedElements = document.querySelectorAll('[data-aos], .event-card, .gallery-item, .couple-card, .gift-card, .scroll-anim, .fade-in-up, .fade-on-scroll');
        animatedElements.forEach(el => {
            if (!el.classList.contains('aos-visible')) {
                el.classList.add('aos-item');
                observer.observe(el);
            }
        });
    }

    // --- 5. Copy to Clipboard ---
    window.copyToClipboard = function (text, btnElement) {
        let textToCopy = text;
        const possibleEl = document.getElementById(text);
        if (possibleEl) textToCopy = possibleEl.innerText;

        navigator.clipboard.writeText(textToCopy).then(() => {
            // Check for various feedback elements (sibling, child, or global ID)
            const feedback = btnElement.nextElementSibling || btnElement.querySelector('.copy-feedback') || document.getElementById('copy-feedback') || btnElement.parentElement.querySelector('.copy-feedback');

            if (feedback) {
                feedback.classList.add('show');
                feedback.classList.add('active');
                feedback.style.opacity = '1';
                setTimeout(() => {
                    feedback.classList.remove('show');
                    feedback.classList.remove('active');
                    feedback.style.opacity = '0';
                }, 2000);
            } else {
                const originalHTML = btnElement.innerHTML;
                btnElement.innerText = "Disalin!";
                setTimeout(() => {
                    btnElement.innerHTML = originalHTML;
                }, 2000);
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
            const nameInput = wishesForm.querySelector('input[type="text"], #sender-name, #guest-name');
            const msgInput = wishesForm.querySelector('textarea, #sender-message, #guest-message');

            const name = nameInput ? nameInput.value : "Anonymous";
            const message = msgInput ? msgInput.value : "";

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
        const storageKey = 'wedding_wishes_' + (document.title || 'default');
        let wishes = JSON.parse(localStorage.getItem(storageKey)) || [];
        wishes.unshift(wish);
        localStorage.setItem(storageKey, JSON.stringify(wishes));
    }

    function loadWishes() {
        const storageKey = 'wedding_wishes_' + (document.title || 'default');
        let wishes = JSON.parse(localStorage.getItem(storageKey)) || [];
        wishes.forEach(wish => addWishToDOM(wish));
    }

    function addWishToDOM(wish) {
        const div = document.createElement('div');
        div.className = 'wish-item wish-card';
        div.innerHTML = `
            <div class="wish-header" style="margin-bottom:5px; font-weight:bold;">
                <span class="wish-name" style="color:var(--text-main, #333)">${wish.name}</span>
                <span class="wish-date" style="font-size:0.8em; float:right; opacity:0.7">${wish.date}</span>
            </div>
            <div class="wish-body wish-text" style="color:var(--text-muted, #666)">${wish.message}</div>
        `;
        wishesList.prepend(div);
    }

    // --- 7. Initial Scroll Reset ---
    if ('scrollRestoration' in history) {
        history.scrollRestoration = 'manual';
    }
    window.scrollTo(0, 0);
    if (heroCover) {
        document.body.style.overflow = 'hidden';
    }
});
