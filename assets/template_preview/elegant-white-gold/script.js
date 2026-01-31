document.addEventListener('DOMContentLoaded', () => {

    // --- Elements ---
    const coverSection = document.getElementById('cover');
    const mainContent = document.getElementById('main-content');
    const openBtn = document.getElementById('open-invitation');
    const bgAudio = document.getElementById('bg-audio');
    const musicBtn = document.getElementById('music-btn');
    const musicIconPlay = document.getElementById('icon-play');
    const musicIconPause = document.getElementById('icon-pause');
    const floatingMusic = document.getElementById('floating-music');

    // --- 1. Open Invitation & Audio Behavior ---
    let isPlaying = false;

    openBtn.addEventListener('click', () => {
        // Hide cover
        coverSection.classList.add('is-hidden');

        // Show main content
        mainContent.classList.remove('hidden');

        // Allow time for DOM update then scroll to top logic if needed, 
        // but simple display toggling usually keeps scroll at top or we reset it:
        window.scrollTo(0, 0);

        // Show floating music button
        floatingMusic.classList.remove('hidden');

        // Play Audio
        playAudio();
    });

    // Toggle Audio
    musicBtn.addEventListener('click', () => {
        if (isPlaying) {
            pauseAudio();
        } else {
            playAudio();
        }
    });

    function playAudio() {
        bgAudio.play().then(() => {
            isPlaying = true;
            musicBtn.classList.remove('paused'); // resumes spin
            musicIconPlay.classList.add('hidden');
            musicIconPause.classList.remove('hidden');
        }).catch(err => {
            console.log("Audio autoplay blocked or failed:", err);
            // If blocked, we still update UI to show it's paused or handle graceful degradation
        });
    }

    function pauseAudio() {
        bgAudio.pause();
        isPlaying = false;
        musicBtn.classList.add('paused'); // pauses spin
        musicIconPlay.classList.remove('hidden');
        musicIconPause.classList.add('hidden');
    }

    // --- 2. Copy to Clipboard ---
    const copyBtn = document.getElementById('copy-btn');
    const accountNum = document.getElementById('acc-number').innerText;
    const toast = document.getElementById('copy-toast');

    copyBtn.addEventListener('click', () => {
        navigator.clipboard.writeText(accountNum).then(() => {
            showToast();
        }).catch(err => {
            console.error('Failed to copy: ', err);
            // Fallback for older browsers
            fallbackCopyTextToClipboard(accountNum);
        });
    });

    function showToast() {
        toast.classList.add('show');
        setTimeout(() => {
            toast.classList.remove('show');
        }, 2000);
    }

    function fallbackCopyTextToClipboard(text) {
        var textArea = document.createElement("textarea");
        textArea.value = text;

        // Avoid scrolling to bottom
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";

        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();

        try {
            var successful = document.execCommand('copy');
            if (successful) showToast();
        } catch (err) {
            console.error('Fallback: Oops, unable to copy', err);
        }

        document.body.removeChild(textArea);
    }

    // --- 3. Scroll Animations (IntersectionObserver) ---
    const observerOptions = {
        threshold: 0.2 // Trigger when 20% visible
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                // Optional: Stop observing once visible if we don't want toggle effect
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);

    const fadeElements = document.querySelectorAll('.fade-in-section');
    fadeElements.forEach(el => observer.observe(el));

    // --- 4. Wishes Form (LocalStorage) ---
    const wishesForm = document.getElementById('wishes-form');
    const wishesList = document.getElementById('wishes-list');
    const STORAGE_KEY = 'wedding_wishes_v2'; // Changed version for new data structure

    // Load existing wishes
    loadWishes();

    wishesForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const nameInput = document.getElementById('sender-name');
        const messageInput = document.getElementById('message');
        const attendanceInput = document.querySelector('input[name="attendance"]:checked');

        const newWish = {
            id: Date.now(),
            name: nameInput.value,
            message: messageInput.value,
            attendance: attendanceInput ? attendanceInput.value : 'Hadir',
            date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })
        };

        saveWish(newWish);
        renderWish(newWish);

        // Reset form
        wishesForm.reset();
        // Reset radio to default
        document.querySelector('input[name="attendance"][value="Hadir"]').checked = true;
    });

    function saveWish(wish) {
        let wishes = getWishes();
        wishes.unshift(wish); // Add to beginning
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    }

    function getWishes() {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : [];
    }

    function loadWishes() {
        const wishes = getWishes();
        wishesList.innerHTML = '';
        wishes.forEach(wish => renderWish(wish));
    }

    function renderWish(wish) {
        const card = document.createElement('div');
        card.className = 'wish-card';

        const attendanceClass = wish.attendance && wish.attendance.includes('tidak') ? 'absent' : 'present';
        const attendanceBadge = wish.attendance ? `<div class="wish-attendance ${attendanceClass}">${sanitizeHTML(wish.attendance)}</div>` : '';

        card.innerHTML = `
            <div class="wish-header">
                <div>
                    <div class="wish-name">${sanitizeHTML(wish.name)}</div>
                    ${attendanceBadge}
                </div>
                <span class="wish-date">${wish.date}</span>
            </div>
            <p class="wish-message">${sanitizeHTML(wish.message)}</p>
        `;
        // Prepend to list to show newest first
        wishesList.insertBefore(card, wishesList.firstChild);
    }

    function sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }

    // --- 5. Countdown Timer ---
    const weddingDate = new Date("Oct 12, 2026 08:00:00").getTime();

    function updateCountdown() {
        const now = new Date().getTime();
        const distance = weddingDate - now;

        if (distance < 0) {
            document.getElementById("countdown").innerHTML = "<h3>The Wedding Day Has Arrived!</h3>";
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        document.getElementById("days").innerText = String(days).padStart(2, '0');
        document.getElementById("hours").innerText = String(hours).padStart(2, '0');
        document.getElementById("minutes").innerText = String(minutes).padStart(2, '0');
        document.getElementById("seconds").innerText = String(seconds).padStart(2, '0');
    }

    setInterval(updateCountdown, 1000);
    updateCountdown(); // Initial call
});
