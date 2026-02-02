// ==================== YOUTUBE MUSIC PLAYER ====================

// YouTube Player Configuration dengan playlist Anda
// GANTI playlist Anda dengan ID video yang bisa di-embed:
const YOUTUBE_PLAYLIST = [
    {
        id: 'VEE4sKfhOik', // Love Story - Taylor Swift (Official Audio)
        title: 'Love Story - Taylor Swift',
        start: 0,
        end: 236
    },
    {
        id: '8PoSVhY7pKk', // One In A Million - Ne-Yo (Official Audio)
        title: 'CINTA – VINA PANDUWINATA ',
        start: 0,
        end: 258
    },
    {
        id: 'uZbep3gMpm0', // Sedia Aku Sebelum Hujan - Kerispatih (Lyrics)
        title: 'Sedia Aku Sebelum Hujan - Kerispatih',
        start: 0,
        end: 296
    },
    {
        id: 'iggG1MTpEGA', // Jangan Tunggu Lama Lama - Rhoma Irama
        title: 'Jangan Tunggu Lama Lama - Rhoma Irama',
        start: 0,
        end: 333
    }
];

let youtubePlayer;
let currentSongIndex = 0;
let isPlaying = false;
let isMuted = false;
let volume = 70;
let updateTimer;

// Initialize YouTube Player
function initYouTubePlayer() {
    youtubePlayer = new YT.Player('youtubePlayer', {
        height: '0',
        width: '0',
        videoId: YOUTUBE_PLAYLIST[currentSongIndex].id,
        playerVars: {
            'autoplay': 1,
            'controls': 0,
            'disablekb': 0,
            'enablejsapi': 1,
            'fs': 0,
            'iv_load_policy': 3,
            'modestbranding': 1,
            'playsinline': 1,
            'rel': 0,
            'showinfo': 0,
            'start': YOUTUBE_PLAYLIST[currentSongIndex].start,
            'end': YOUTUBE_PLAYLIST[currentSongIndex].end
        },
        events: {
            'onReady': onPlayerReady,
            'onStateChange': onPlayerStateChange,
            'onError': onPlayerError
        }
    });
}

// YouTube Player Events
function onPlayerReady(event) {
    console.log('🎵 YouTube Player Ready');
    
    event.target.setVolume(volume);
    updatePlayerUI();
    updatePlaylistUI();
    
    document.addEventListener('click', tryAutoPlay, { once: true });
    document.addEventListener('touchstart', tryAutoPlay, { once: true });
}

function onPlayerStateChange(event) {
    switch(event.data) {
        case YT.PlayerState.PLAYING:
            isPlaying = true;
            updatePlayButton();
            startProgressUpdate();
            console.log('▶️ Now playing:', YOUTUBE_PLAYLIST[currentSongIndex].title);
            break;
        case YT.PlayerState.PAUSED:
            isPlaying = false;
            updatePlayButton();
            stopProgressUpdate();
            break;
        case YT.PlayerState.ENDED:
            playNextSong();
            break;
    }
}

function onPlayerError(event) {
    console.error('❌ YouTube Player Error:', event.data);
    showNotification('Error loading song, playing next...');
    playNextSong();
}

// Player Controls
function playPause() {
    if (!youtubePlayer) return;
    
    if (isPlaying) {
        youtubePlayer.pauseVideo();
        console.log('⏸️ Paused');
    } else {
        youtubePlayer.playVideo();
        console.log('▶️ Playing');
    }
}

function playNextSong() {
    currentSongIndex = (currentSongIndex + 1) % YOUTUBE_PLAYLIST.length;
    loadCurrentSong();
    console.log('⏭️ Next song:', YOUTUBE_PLAYLIST[currentSongIndex].title);
}

function playPreviousSong() {
    currentSongIndex = (currentSongIndex - 1 + YOUTUBE_PLAYLIST.length) % YOUTUBE_PLAYLIST.length;
    loadCurrentSong();
    console.log('⏮️ Previous song:', YOUTUBE_PLAYLIST[currentSongIndex].title);
}

function loadCurrentSong() {
    if (!youtubePlayer) return;
    
    const song = YOUTUBE_PLAYLIST[currentSongIndex];
    youtubePlayer.loadVideoById({
        videoId: song.id,
        startSeconds: song.start,
        endSeconds: song.end
    });
    
    updatePlayerUI();
    updatePlaylistUI();
}

function toggleMute() {
    if (!youtubePlayer) return;
    
    if (isMuted) {
        youtubePlayer.unMute();
        youtubePlayer.setVolume(volume);
        document.getElementById('volumeSlider').value = volume;
        document.getElementById('volumeBtn').innerHTML = '<i class="fas fa-volume-up"></i>';
        console.log('🔊 Unmuted');
    } else {
        youtubePlayer.mute();
        document.getElementById('volumeSlider').value = 0;
        document.getElementById('volumeBtn').innerHTML = '<i class="fas fa-volume-mute"></i>';
        console.log('🔇 Muted');
    }
    
    isMuted = !isMuted;
}

function setVolume(value) {
    if (!youtubePlayer) return;
    
    volume = value;
    youtubePlayer.setVolume(volume);
    
    if (volume === 0) {
        isMuted = true;
        document.getElementById('volumeBtn').innerHTML = '<i class="fas fa-volume-mute"></i>';
    } else {
        isMuted = false;
        document.getElementById('volumeBtn').innerHTML = '<i class="fas fa-volume-up"></i>';
    }
}

function selectSong(index) {
    currentSongIndex = index;
    loadCurrentSong();
    youtubePlayer.playVideo();
    console.log('🎶 Selected song:', YOUTUBE_PLAYLIST[currentSongIndex].title);
}

// UI Updates
function updatePlayerUI() {
    const song = YOUTUBE_PLAYLIST[currentSongIndex];
    document.getElementById('songTitle').textContent = song.title;
}

function updatePlayButton() {
    const playPauseBtn = document.getElementById('playPauseBtn');
    if (isPlaying) {
        playPauseBtn.innerHTML = '<i class="fas fa-pause"></i>';
        playPauseBtn.title = 'Pause';
    } else {
        playPauseBtn.innerHTML = '<i class="fas fa-play"></i>';
        playPauseBtn.title = 'Play';
    }
}

function updatePlaylistUI() {
    const playlistSongs = document.getElementById('playlistSongs');
    
    // Debug: cek apakah elemen ditemukan
    if (!playlistSongs) {
        console.error('❌ Error: Element #playlistSongs not found!');
        return;
    }
    
    playlistSongs.innerHTML = '';
    
    console.log('🎵 Rendering playlist with', YOUTUBE_PLAYLIST.length, 'songs:');
    
    YOUTUBE_PLAYLIST.forEach((song, index) => {
        console.log('  -', index + 1, song.title, '(ID:', song.id + ')');
        
        const li = document.createElement('li');
        li.className = `playlist-song ${index === currentSongIndex ? 'active' : ''}`;
        li.innerHTML = `
            <i class="fas fa-music"></i>
            <span class="playlist-song-title">${song.title}</span>
            <i class="fas fa-play"></i>
        `;
        li.addEventListener('click', () => selectSong(index));
        playlistSongs.appendChild(li);
    });
    
    console.log('✅ Playlist UI updated');
}

// Progress Bar
function startProgressUpdate() {
    stopProgressUpdate();
    updateTimer = setInterval(updateProgressBar, 1000);
}

function stopProgressUpdate() {
    if (updateTimer) {
        clearInterval(updateTimer);
    }
}

function updateProgressBar() {
    if (!youtubePlayer || !isPlaying) return;
    
    try {
        const currentTime = youtubePlayer.getCurrentTime();
        const duration = youtubePlayer.getDuration();
        
        const progress = (currentTime / duration) * 100;
        document.getElementById('progressBar').style.width = `${progress}%`;
        
        document.getElementById('currentTime').textContent = formatTime(currentTime);
        document.getElementById('duration').textContent = formatTime(duration);
    } catch (e) {
        console.log('Progress update error:', e);
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Seek functionality
document.querySelector('.progress-container').addEventListener('click', function(e) {
    if (!youtubePlayer) return;
    
    const rect = this.getBoundingClientRect();
    const percentage = (e.clientX - rect.left) / rect.width;
    const duration = youtubePlayer.getDuration();
    const newTime = duration * percentage;
    
    youtubePlayer.seekTo(newTime);
});

// Auto play after user interaction
function tryAutoPlay() {
    if (youtubePlayer && !isPlaying) {
        youtubePlayer.playVideo();
        console.log('🎵 Autoplay started');
    }
}

// ==================== MUSIC PLAYER CONTROLS ====================

function initMusicControls() {
    if (typeof YT === 'undefined') {
        setTimeout(initMusicControls, 100);
        return;
    }
    
    // Setup UI event listeners
    document.getElementById('playPauseBtn').addEventListener('click', playPause);
    document.getElementById('prevBtnPlayer').addEventListener('click', playPreviousSong);
    document.getElementById('nextBtnPlayer').addEventListener('click', playNextSong);
    document.getElementById('volumeBtn').addEventListener('click', toggleMute);
    
    document.getElementById('volumeSlider').addEventListener('input', function() {
        setVolume(this.value);
    });
    
    document.getElementById('playlistToggle').addEventListener('click', function() {
        const playlist = document.getElementById('playlistDropdown');
        playlist.style.display = playlist.style.display === 'block' ? 'none' : 'block';
    });
    
    document.getElementById('closePlaylist').addEventListener('click', function() {
        document.getElementById('playlistDropdown').style.display = 'none';
    });
    
    // Close playlist when clicking outside
    document.addEventListener('click', function(e) {
        const playlist = document.getElementById('playlistDropdown');
        const toggleBtn = document.getElementById('playlistToggle');
        
        if (playlist.style.display === 'block' && 
            !playlist.contains(e.target) && 
            !toggleBtn.contains(e.target)) {
            playlist.style.display = 'none';
        }
    });
    
    // Keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        if (e.code === 'Space' && 
            e.target.tagName !== 'TEXTAREA' && 
            e.target.tagName !== 'INPUT') {
            e.preventDefault();
            playPause();
        }
        
        if (e.code === 'KeyM') {
            e.preventDefault();
            toggleMute();
        }
        
        if (e.code === 'KeyN') {
            e.preventDefault();
            playNextSong();
        }
        
        if (e.code === 'KeyB') {
            e.preventDefault();
            playPreviousSong();
        }
        
        if (e.code === 'ArrowUp') {
            e.preventDefault();
            const newVolume = Math.min(100, volume + 10);
            setVolume(newVolume);
            document.getElementById('volumeSlider').value = newVolume;
        }
        
        if (e.code === 'ArrowDown') {
            e.preventDefault();
            const newVolume = Math.max(0, volume - 10);
            setVolume(newVolume);
            document.getElementById('volumeSlider').value = newVolume;
        }
        
        if (e.code === 'KeyL') {
            e.preventDefault();
            const playlist = document.getElementById('playlistDropdown');
            playlist.style.display = playlist.style.display === 'block' ? 'none' : 'block';
        }
    });
}

// ==================== GALLERY FUNCTIONS ====================

function initGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const currentPhotoSpan = document.getElementById('currentPhoto');
    const totalPhotosSpan = document.getElementById('totalPhotos');
    const viewerModal = document.getElementById('photoViewer');
    const viewerImage = document.getElementById('viewerImage');
    const photoTitle = document.getElementById('photoTitle');
    const photoDate = document.getElementById('photoDate');
    const photoDesc = document.getElementById('photoDesc');
    const closeModal = document.querySelector('.close-modal');
    const prevModal = document.getElementById('prevModal');
    const nextModal = document.getElementById('nextModal');
    
    const photos = [
        { 
            src: 'foto/foto1.jpg', 
            title: 'First Meeting', 
            date: 'September 9, 2025',
            desc: 'The day our beautiful journey began. Little did we know what amazing adventures awaited us.'
        },
        { 
            src: 'foto/foto2.jpg', 
            title: 'Happy Moments', 
            date: 'October 2, 2025',
            desc: 'Laughing together, creating memories that would last a lifetime.'
        },
        { 
            src: 'foto/foto3.jpg', 
            title: 'Special Date', 
            date: 'November 29, 2025',
            desc: 'Our first Valentine\'s Day together, filled with love and sweet surprises.'
        },
        { 
            src: 'foto/foto4.jpg', 
            title: 'Together Forever', 
            date: 'Desember 30, 2025',
            desc: 'Every moment with you feels like a dream come true.'
        },
        { 
            src: 'foto/foto5.jpg', 
            title: '5 Months Celebration', 
            date: 'January 3, 2025',
            desc: 'Celebrating 5 months of love, laughter, and beautiful memories together.'
        }
    ];
    
    let currentIndex = 0;
    
    function renderGallery() {
        galleryGrid.innerHTML = '';
        photos.forEach((photo, index) => {
            const item = document.createElement('div');
            item.className = 'gallery-item';
            item.innerHTML = `
                <img src="${photo.src}" alt="${photo.title}" data-index="${index}" onerror="this.src='https://via.placeholder.com/400x400/ff4081/ffffff?text=Memory+${index+1}'">
                <div class="gallery-overlay">
                    <h3>${photo.title}</h3>
                    <p>${photo.date}</p>
                </div>
            `;
            galleryGrid.appendChild(item);
            
            item.addEventListener('click', () => openViewer(index));
        });
        
        totalPhotosSpan.textContent = photos.length;
        updateGalleryIndicator();
    }
    
    function updateGalleryIndicator() {
        currentPhotoSpan.textContent = currentIndex + 1;
    }
    
    function openViewer(index) {
        currentIndex = index;
        const photo = photos[index];
        
        viewerImage.src = photo.src;
        photoTitle.textContent = photo.title;
        photoDate.textContent = photo.date;
        photoDesc.textContent = photo.desc;
        viewerModal.style.display = 'flex';
        updateGalleryIndicator();
        document.body.style.overflow = 'hidden';
    }
    
    function closeViewer() {
        viewerModal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
    
    function nextPhoto() {
        currentIndex = (currentIndex + 1) % photos.length;
        openViewer(currentIndex);
    }
    
    function prevPhoto() {
        currentIndex = (currentIndex - 1 + photos.length) % photos.length;
        openViewer(currentIndex);
    }
    
    prevBtn.addEventListener('click', prevPhoto);
    nextBtn.addEventListener('click', nextPhoto);
    closeModal.addEventListener('click', closeViewer);
    prevModal.addEventListener('click', prevPhoto);
    nextModal.addEventListener('click', nextPhoto);
    
    viewerModal.addEventListener('click', (e) => {
        if (e.target === viewerModal) {
            closeViewer();
        }
    });
    
    document.addEventListener('keydown', (e) => {
        if (viewerModal.style.display === 'flex') {
            if (e.key === 'ArrowRight') nextPhoto();
            if (e.key === 'ArrowLeft') prevPhoto();
            if (e.key === 'Escape') closeViewer();
        }
    });
    
    renderGallery();
}

// ==================== PUZZLE GAME FIXED ====================

function initPuzzle() {
    const pieces = document.querySelectorAll('.puzzle-piece');
    const slots = document.querySelectorAll('.slot');
    const checkBtn = document.getElementById('checkPuzzle');
    const resetBtn = document.getElementById('resetPuzzle');
    
    let draggedPiece = null;
    
    // Make pieces draggable
    pieces.forEach(piece => {
        piece.setAttribute('draggable', 'true');
        
        piece.addEventListener('dragstart', function(e) {
            draggedPiece = this;
            e.dataTransfer.setData('text/plain', this.dataset.piece);
            this.classList.add('dragging');
            setTimeout(() => {
                this.style.opacity = '0.4';
            }, 0);
        });
        
        piece.addEventListener('dragend', function() {
            this.classList.remove('dragging');
            setTimeout(() => {
                this.style.opacity = '1';
                draggedPiece = null;
            }, 0);
        });
    });
    
    slots.forEach(slot => {
        slot.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.classList.add('hover');
        });
        
        slot.addEventListener('dragenter', function(e) {
            e.preventDefault();
            this.classList.add('hover');
        });
        
        slot.addEventListener('dragleave', function() {
            this.classList.remove('hover');
        });
        
        slot.addEventListener('drop', function(e) {
            e.preventDefault();
            this.classList.remove('hover');
            
            // Only drop if slot is empty and we have a dragged piece
            if (this.children.length === 0 && draggedPiece) {
                // Remove from parent if it's already in a slot
                if (draggedPiece.parentElement.classList.contains('slot')) {
                    draggedPiece.parentElement.removeChild(draggedPiece);
                }
                
                // Add to new slot
                this.appendChild(draggedPiece);
                draggedPiece.style.position = 'static';
                draggedPiece.style.transform = 'none';
                draggedPiece.style.cursor = 'default';
                draggedPiece.style.opacity = '1';
            }
        });
    });
    
    // Check puzzle solution
    checkBtn.addEventListener('click', function() {
        let solution = '';
        slots.forEach(slot => {
            if (slot.firstChild) {
                solution += slot.firstChild.textContent;
            }
        });
        
        // Perbaikan: Pattern yang benar adalah "YOU&ME"
        if (solution === 'YOU&ME') {
            showNotification('🎉 Congratulations! You solved our love puzzle! \n\n"YOU & ME" - the beginning of our beautiful story.');
            
            // Show celebration animation
            celebratePuzzle();
            
            // Reset puzzle setelah 3 detik
            setTimeout(() => {
                resetPuzzle();
            }, 3000);
        } else {
            showNotification('Not quite right yet. Keep trying! 💕\nHint: Think about "You & Me"');
        }
    });
    
    resetBtn.addEventListener('click', resetPuzzle);
    
    function resetPuzzle() {
        const piecesContainer = document.querySelector('.puzzle-pieces');
        
        // Kembalikan semua pieces ke container
        slots.forEach(slot => {
            if (slot.firstChild) {
                piecesContainer.appendChild(slot.firstChild);
            }
            slot.classList.remove('hover');
        });
        
        // Reset semua pieces
        pieces.forEach(piece => {
            piece.style.opacity = '1';
            piece.style.position = 'static';
            piece.style.cursor = 'grab';
            piece.classList.remove('dragging');
        });
    }
    
    function celebratePuzzle() {
        // Tambahkan efek konfeti
        const confettiContainer = document.querySelector('.puzzle-game');
        for (let i = 0; i < 50; i++) {
            const confetti = document.createElement('div');
            confetti.innerHTML = '🎉';
            confetti.style.cssText = `
                position: absolute;
                font-size: 1.5rem;
                animation: fall ${1 + Math.random()}s linear forwards;
                left: ${Math.random() * 100}%;
                z-index: 1000;
            `;
            
            // Tambahkan style animation
            const style = document.createElement('style');
            style.textContent = `
                @keyframes fall {
                    0% {
                        transform: translateY(-100px) rotate(0deg);
                        opacity: 1;
                    }
                    100% {
                        transform: translateY(500px) rotate(360deg);
                        opacity: 0;
                    }
                }
            `;
            document.head.appendChild(style);
            
            confettiContainer.appendChild(confetti);
            
            // Hapus confetti setelah animasi selesai
            setTimeout(() => {
                if (confetti.parentElement) {
                    confetti.parentElement.removeChild(confetti);
                }
            }, 2000);
        }
    }
}

// ==================== BOTTLE MESSAGES ====================

function initBottles() {
    const bottles = document.querySelectorAll('.bottle');
    const messagePopup = document.getElementById('bottleMessage');
    const messageTitle = document.getElementById('messageTitle');
    const messageContent = document.getElementById('messageContent');
    const messageIcon = document.getElementById('messageIcon');
    const closeMessageBtn = document.getElementById('closeMessage');
    
    const messages = {
        happy: {
            title: "Happy Memories 🎉",
            content: "Setiap tawa bersama adalah musik terindah dalam hidupku. Ingatlah momen ketika kita tertawa sampai sakit perut? Itu adalah salah satu dari ribuan kebahagiaan yang kau bawa ke dalam hidupku. Dalam 5 bulan ini, kau telah mengisi hari-hariku dengan warna-warna kebahagiaan yang tak terhitung jumlahnya.",
            icon: '<i class="fas fa-smile-beam"></i>'
        },
        sad: {
            title: "When You're Feeling Down 💫",
            content: "Ingatlah bahwa aku selalu ada untukmu. Badai pasti berlalu, dan matahari akan bersinar lagi. Kau kuat, kau hebat, dan kau dicintai lebih dari yang kau tahu. Di saat-saat terberat, ingatlah bahwa kita bersama-sama bisa melalui segala rintangan.",
            icon: '<i class="fas fa-cloud-sun"></i>'
        },
        love: {
            title: "My Love for You ❤️",
            content: "Cintaku padamu tumbuh setiap hari seperti bunga di musim semi. Dalam 5 bulan ini, kau telah menjadi bagian tak terpisahkan dari jiwaku. Aku mencintaimu lebih dari kata-kata bisa ungkapkan. Kamu adalah alasan di balik setiap senyuman dan setiap harapan dalam hidupku.",
            icon: '<i class="fas fa-heart"></i>'
        }
    };
    
    bottles.forEach(bottle => {
        bottle.addEventListener('click', function() {
            const type = this.dataset.type;
            const message = messages[type];
            
            messageTitle.textContent = message.title;
            messageContent.textContent = message.content;
            messageIcon.innerHTML = message.icon;
            messagePopup.style.display = 'flex';
            
            this.style.transform = 'scale(0.95)';
            setTimeout(() => {
                this.style.transform = 'translateY(-20px) scale(1.05)';
            }, 300);
        });
    });
    
    closeMessageBtn.addEventListener('click', () => {
        messagePopup.style.display = 'none';
    });
    
    messagePopup.addEventListener('click', (e) => {
        if (e.target === messagePopup) {
            messagePopup.style.display = 'none';
        }
    });
}

// ==================== COMMENTS SYSTEM ====================

function initComments() {
    const commentInput = document.getElementById('commentInput');
    const submitBtn = document.getElementById('submitComment');
    const commentsList = document.getElementById('commentsList');
    const charCount = document.getElementById('charCount');
    const totalComments = document.getElementById('totalComments');
    const latestComment = document.getElementById('latestComment');
    
    let comments = JSON.parse(localStorage.getItem('anniversaryComments')) || [];
    
    function updateCommentStats() {
        totalComments.textContent = comments.length;
        if (comments.length > 0) {
            latestComment.textContent = comments[0].date.split(',')[0];
        } else {
            latestComment.textContent = 'Belum ada';
        }
    }
    
    function renderComments() {
        commentsList.innerHTML = '';
        
        if (comments.length === 0) {
            commentsList.innerHTML = `
                <div class="no-comments">
                    <i class="fas fa-comment-slash"></i>
                    <p>Belum ada kenangan yang dituliskan.</p>
                    <p>Jadilah yang pertama membagikan kenangan indah kita!</p>
                </div>
            `;
            return;
        }
        
        comments.forEach((comment, index) => {
            const commentItem = document.createElement('div');
            commentItem.className = 'comment-item';
            commentItem.innerHTML = `
                <p><strong>${comment.date}</strong></p>
                <p>${comment.text}</p>
                <button class="delete-comment" data-index="${index}" title="Delete">
                    <i class="fas fa-trash"></i>
                </button>
            `;
            commentsList.appendChild(commentItem);
        });
        
        document.querySelectorAll('.delete-comment').forEach(btn => {
            btn.addEventListener('click', function() {
                const index = parseInt(this.dataset.index);
                deleteComment(index);
            });
        });
        
        updateCommentStats();
    }
    
    function addComment() {
        const text = commentInput.value.trim();
        
        if (text === '') {
            showNotification('Tuliskan kenangan indah kita terlebih dahulu!');
            return;
        }
        
        if (text.length > 500) {
            showNotification('Kenangan maksimal 500 karakter ya!');
            return;
        }
        
        const newComment = {
            text: text,
            date: new Date().toLocaleDateString('id-ID', {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };
        
        comments.unshift(newComment);
        if (comments.length > 50) {
            comments = comments.slice(0, 50);
        }
        
        localStorage.setItem('anniversaryComments', JSON.stringify(comments));
        
        commentInput.value = '';
        charCount.textContent = '0';
        renderComments();
        
        showNotification('Kenangan berhasil disimpan! 💝');
        console.log('💾 Comment saved:', newComment);
    }
    
    function deleteComment(index) {
        if (confirm('Hapus kenangan ini?')) {
            comments.splice(index, 1);
            localStorage.setItem('anniversaryComments', JSON.stringify(comments));
            renderComments();
            showNotification('Kenangan dihapus');
        }
    }
    
    commentInput.addEventListener('input', function() {
        charCount.textContent = this.value.length;
        
        if (this.value.length > 500) {
            charCount.style.color = '#ff4081';
        } else {
            charCount.style.color = '';
        }
    });
    
    submitBtn.addEventListener('click', addComment);
    
    commentInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            addComment();
        }
    });
    
    renderComments();
}

// ==================== COUNTDOWN TIMER ====================

function initCountdown() {
    const nextAnniversary = new Date('2025-06-04');
    const now = new Date();
    
    if (now < nextAnniversary) {
        function updateCountdown() {
            const now = new Date();
            const diff = nextAnniversary - now;
            
            if (diff > 0) {
                const days = Math.floor(diff / (1000 * 60 * 60 * 24));
                const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
                const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
                const seconds = Math.floor((diff % (1000 * 60)) / 1000);
                
                document.getElementById('countdownDays').textContent = days.toString().padStart(2, '0');
                document.getElementById('countdownHours').textContent = hours.toString().padStart(2, '0');
                document.getElementById('countdownMinutes').textContent = minutes.toString().padStart(2, '0');
                document.getElementById('countdownSeconds').textContent = seconds.toString().padStart(2, '0');
            } else {
                document.querySelector('.countdown-section').innerHTML = `
                    <div class="countdown-container">
                        <h2><i class="fas fa-check-circle"></i> Happy 6 Months Anniversary!</h2>
                        <p class="countdown-subtitle">We've reached another milestone together!</p>
                        <div class="celebration-message">
                            <p>🎉 Congratulations on 6 amazing months together! 🎉</p>
                            <p>Here's to many more beautiful moments!</p>
                        </div>
                    </div>
                `;
            }
        }
        
        setInterval(updateCountdown, 1000);
        updateCountdown();
    }
}

// ==================== ANIMATIONS ====================

function initAnimations() {
    const hearts = document.querySelectorAll('.heart');
    hearts.forEach((heart, index) => {
        heart.style.left = `${Math.random() * 100}%`;
        heart.style.top = `${Math.random() * 100}%`;
        heart.style.animationDelay = `${index * 0.5}s`;
        heart.style.animationDuration = `${15 + Math.random() * 10}s`;
    });
    
    const notes = document.querySelectorAll('.note');
    notes.forEach((note, index) => {
        note.style.left = `${Math.random() * 100}%`;
        note.style.top = `${Math.random() * 100}%`;
        note.style.animationDelay = `${index * 2}s`;
        note.style.animationDuration = `${20 + Math.random() * 10}s`;
    });
    
    typewriterEffect();
}

function typewriterEffect() {
    const title = document.querySelector('.header-content h1');
    const originalText = title.textContent;
    title.textContent = '';
    
    let i = 0;
    function typeWriter() {
        if (i < originalText.length) {
            title.textContent += originalText.charAt(i);
            i++;
            setTimeout(typeWriter, 100);
        }
    }
    
    setTimeout(typeWriter, 1000);
}

// ==================== NOTIFICATION SYSTEM ====================

function showNotification(message) {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, #ff4081, #ff80ab);
        color: white;
        padding: 1rem 2rem;
        border-radius: 15px;
        z-index: 10000;
        animation: slideIn 0.3s ease;
        max-width: 300px;
        word-wrap: break-word;
        box-shadow: 0 10px 30px rgba(255, 64, 129, 0.3);
        border: 1px solid rgba(255, 255, 255, 0.2);
        backdrop-filter: blur(10px);
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

const notificationStyle = document.createElement('style');
notificationStyle.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(100%);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(notificationStyle);

// ==================== MAIN INITIALIZATION ====================

document.addEventListener('DOMContentLoaded', function() {
    console.log('💖 Anniversary Website Initializing...');
    
    initGallery();
    initPuzzle();
    initBottles();
    initComments();
    initAnimations();
    initMusicControls();
    initCountdown();
    
    console.log('✅ All components initialized');
    showNotification('🎵 Music will start playing after first click!');
});

// Initialize YouTube Player when API is ready
window.onYouTubeIframeAPIReady = function() {
    console.log('📺 YouTube API Ready');
    initYouTubePlayer();
};

// Fallback for YouTube API
if (typeof YT === 'undefined') {
    console.log('⚠️ YouTube API not loaded, retrying...');
    const tag = document.createElement('script');
    tag.src = "https://www.youtube.com/iframe_api";
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode.insertBefore(tag, firstScriptTag);
}