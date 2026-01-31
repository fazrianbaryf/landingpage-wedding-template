document.addEventListener('DOMContentLoaded', () => {
    
    // 1. Lock Scroll Initially
    const body = document.body;
    body.style.overflow = 'hidden';
    
    const openBtn = document.getElementById('open-invite');
    const mainContent = document.getElementById('main-content');
    const bgMusic = document.getElementById('bg-music');
    const toggleMusicBtn = document.getElementById('toggle-music');
    const musicIcon = toggleMusicBtn.querySelector('i');
    
    // 2. Open Invitation Logic
    openBtn.addEventListener('click', () => {
        // Allow scroll
        body.style.overflow = 'auto';
        
        // Show main content (fade in)
        mainContent.classList.remove('hidden-content');
        mainContent.classList.add('show-content');
        
        // Scroll to couple section smoothly
        document.getElementById('couple').scrollIntoView({ behavior: 'smooth' });
        
        // Play Music
        playMusic();
    });
    
    // 3. Music Control
    let isPlaying = false;
    
    function playMusic() {
        bgMusic.play().then(() => {
            isPlaying = true;
            toggleMusicBtn.classList.add('spin-slow');
            musicIcon.classList.remove('fa-play');
            musicIcon.classList.add('fa-compact-disc');
        }).catch(err => {
            console.log("Autoplay prevented by browser policy", err);
            // Provide visual cue that music is paused
            isPlaying = false;
            toggleMusicBtn.classList.remove('spin-slow');
            musicIcon.classList.remove('fa-compact-disc');
            musicIcon.classList.add('fa-play');
        });
    }
    
    toggleMusicBtn.addEventListener('click', () => {
        if (isPlaying) {
            bgMusic.pause();
            isPlaying = false;
            toggleMusicBtn.classList.remove('spin-slow');
        } else {
            bgMusic.play();
            isPlaying = true;
            toggleMusicBtn.classList.add('spin-slow');
        }
    });
    
    // 4. Scroll Animations (AOS equivalent)
    const observerOptions = {
        threshold: 0.2
    };
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('aos-animate');
                // Optional: Unobserve after animating once
                // observer.unobserve(entry.target); 
            }
        });
    }, observerOptions);
    
    document.querySelectorAll('[data-aos]').forEach(el => {
        observer.observe(el);
    });
    
    // 5. Copy to Clipboard
    window.copyText = function(elementId) {
        const textToCopy = document.getElementById(elementId).innerText;
        navigator.clipboard.writeText(textToCopy).then(() => {
            showToast("Nomor berhasil disalin!");
        }).catch(err => {
            console.error('Gagal menyalin text', err);
            showToast("Gagal menyalin, coba manual.");
        });
    }
    
    function showToast(message) {
        const toast = document.getElementById('toast-message');
        toast.innerText = message;
        toast.classList.remove('hidden');
        toast.style.opacity = '1';
        
        setTimeout(() => {
            toast.style.opacity = '0';
            setTimeout(() => {
                toast.classList.add('hidden');
            }, 300);
        }, 3000);
    }
    
    // 6. Wishes / Comments System (LocalStorage)
    const wishesForm = document.getElementById('wishes-form');
    const wishesList = document.getElementById('wishes-list');
    const STORAGE_KEY = 'wedding_wishes_romeo_juliet';
    
    // Load wishes on load
    loadWishes();
    
    wishesForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const name = document.getElementById('sender-name').value;
        const message = document.getElementById('sender-message').value;
        const attendance = document.getElementById('attendance').value;
        
        const newWish = {
            id: Date.now(),
            name,
            message,
            attendance,
            date: new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        };
        
        saveWish(newWish);
        wishesForm.reset();
        loadWishes(); // Refresh list
        showToast("Ucapan berhasil dikirim!");
    });
    
    function saveWish(wish) {
        let wishes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        wishes.unshift(wish); // Add to top
        localStorage.setItem(STORAGE_KEY, JSON.stringify(wishes));
    }
    
    function loadWishes() {
        const wishes = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
        wishesList.innerHTML = '';
        
        if (wishes.length === 0) {
            wishesList.innerHTML = '<p class="text-center" style="color:#999;">Belum ada ucapan. Jadilah yang pertama mengirim doa!</p>';
            return;
        }
        
        wishes.forEach(wish => {
            const wishItem = document.createElement('div');
            wishItem.classList.add('wish-item');
            wishItem.innerHTML = `
                <div class="wish-header">
                    <span class="wish-name">${sanitizeHTML(wish.name)}</span>
                    <span class="wish-attendance">${wish.attendance}</span>
                </div>
                <p class="wish-message">${sanitizeHTML(wish.message)}</p>
                <span class="wish-date">${wish.date}</span>
            `;
            wishesList.appendChild(wishItem);
        });
    }
    
    function sanitizeHTML(str) {
        const temp = document.createElement('div');
        temp.textContent = str;
        return temp.innerHTML;
    }
    
});
