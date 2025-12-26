// Main JavaScript for AniMangaHub

document.addEventListener('DOMContentLoaded', function() {
    // Initialize tooltips
    initTooltips();
    
    // Initialize notifications
    initNotifications();
    
    // Check login status
    checkLoginStatus();
    
    // Load data if on homepage
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/') {
        loadHomepageData();
    }
});

// Check user login status
function checkLoginStatus() {
    const user = localStorage.getItem('currentUser');
    const loginBtn = document.querySelector('.btn-outline[href="login.html"]');
    const avatar = document.querySelector('.avatar');
    
    if (user) {
        const userData = JSON.parse(user);
        if (loginBtn) {
            loginBtn.innerHTML = `<i class="fas fa-user"></i> ${userData.username}`;
            loginBtn.href = 'profile.html';
            loginBtn.classList.remove('btn-outline');
            loginBtn.classList.add('btn-primary');
        }
        if (avatar) {
            avatar.innerHTML = userData.username.charAt(0).toUpperCase();
        }
    }
}

// Load homepage data
function loadHomepageData() {
    // Simulate loading popular anime
    const animeGrid = document.querySelector('.anime-grid');
    if (animeGrid) {
        animeGrid.innerHTML = `
            <div class="anime-card" onclick="openAnimeDetail('jujutsu-kaisen')">
                <img src="https://images.unsplash.com/photo-1578662996442-48f60103fc96?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Магическая битва 2" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Магическая битва 2</h3>
                    <div class="card-meta">
                        <span>Эпизод 12</span>
                        <span>9.8 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Сёнэн</span>
                        <span class="tag">Фэнтези</span>
                    </div>
                </div>
            </div>
            <div class="anime-card" onclick="openAnimeDetail('chainsaw-man')">
                <img src="https://images.unsplash.com/photo-1639322537228-f710d846310a?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Человек-бензопила" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Человек-бензопила</h3>
                    <div class="card-meta">
                        <span>Эпизод 24</span>
                        <span>9.5 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Экшен</span>
                        <span class="tag">Демоны</span>
                    </div>
                </div>
            </div>
            <div class="anime-card" onclick="openAnimeDetail('attack-on-titan')">
                <img src="https://images.unsplash.com/photo-1518709268805-4e9042af2176?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Атака титанов" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Атака титанов</h3>
                    <div class="card-meta">
                        <span>Финал</span>
                        <span>9.9 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Драма</span>
                        <span class="tag">Фэнтези</span>
                    </div>
                </div>
            </div>
            <div class="anime-card" onclick="openAnimeDetail('violet-evergarden')">
                <img src="https://images.unsplash.com/photo-1542204165-65bf26472b9b?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Вайолет Эвергарден" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Вайолет Эвергарден</h3>
                    <div class="card-meta">
                        <span>Фильм</span>
                        <span>9.7 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Драма</span>
                        <span class="tag">Фэнтези</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Simulate loading popular manga
    const mangaGrid = document.querySelector('.manga-grid');
    if (mangaGrid) {
        mangaGrid.innerHTML = `
            <div class="manga-card" onclick="openMangaDetail('tokyo-revengers')">
                <img src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Токийские мстители" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Токийские мстители</h3>
                    <div class="card-meta">
                        <span>Глава 278</span>
                        <span>8.9 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Драма</span>
                        <span class="tag">Боевик</span>
                    </div>
                </div>
            </div>
            <div class="manga-card" onclick="openMangaDetail('one-piece')">
                <img src="https://images.unsplash.com/photo-1544717305-2782549b5136?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Ван Пис" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Ван Пис</h3>
                    <div class="card-meta">
                        <span>Глава 1085</span>
                        <span>9.5 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Приключения</span>
                        <span class="tag">Комедия</span>
                    </div>
                </div>
            </div>
            <div class="manga-card" onclick="openMangaDetail('berserk')">
                <img src="https://images.unsplash.com/photo-1584820927498-cfe5211fd8bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Берсерк" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Берсерк</h3>
                    <div class="card-meta">
                        <span>Глава 374</span>
                        <span>9.8 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Фэнтези</span>
                        <span class="tag">Ужасы</span>
                    </div>
                </div>
            </div>
            <div class="manga-card" onclick="openMangaDetail('demon-slayer')">
                <img src="https://images.unsplash.com/photo-1531259683007-016a7b628fc3?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80" alt="Клинок, рассекающий демонов" class="card-image">
                <div class="card-content">
                    <h3 class="card-title">Клинок, рассекающий демонов</h3>
                    <div class="card-meta">
                        <span>Глава 205</span>
                        <span>9.6 ★</span>
                    </div>
                    <div class="card-tags">
                        <span class="tag">Фэнтези</span>
                        <span class="tag">Боевик</span>
                    </div>
                </div>
            </div>
        `;
    }
    
    // Load today's releases
    loadTodayReleases();
}

// Load today's releases
function loadTodayReleases() {
    const todayReleases = document.querySelector('.today-releases');
    if (todayReleases) {
        const today = new Date();
        const dateStr = today.toLocaleDateString('ru-RU', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        
        todayReleases.innerHTML = `
            <div class="release-item">
                <div class="release-info">
                    <h4>Шикомори не просто милая - Эпизод 5</h4>
                    <p>Комедия, Романтика, Школа</p>
                </div>
                <div class="release-time">18:00</div>
            </div>
            <div class="release-item">
                <div class="release-info">
                    <h4>Человек-бензопила - Эпизод 25</h4>
                    <p>Экшен, Демоны, Сёнэн</p>
                </div>
                <div class="release-time">19:30</div>
            </div>
            <div class="release-item">
                <div class="release-info">
                    <h4>Магическая битва 2 - Эпизод 13</h4>
                    <p>Фэнтези, Сёнэн, Боевик</p>
                </div>
                <div class="release-time">21:00</div>
            </div>
        `;
    }
}

// Initialize tooltips
function initTooltips() {
    const tooltips = document.querySelectorAll('[data-tooltip]');
    tooltips.forEach(element => {
        element.addEventListener('mouseenter', function(e) {
            const tooltip = document.createElement('div');
            tooltip.className = 'tooltip';
            tooltip.textContent = this.dataset.tooltip;
            document.body.appendChild(tooltip);
            
            const rect = this.getBoundingClientRect();
            tooltip.style.top = (rect.top - tooltip.offsetHeight - 10) + 'px';
            tooltip.style.left = (rect.left + rect.width / 2 - tooltip.offsetWidth / 2) + 'px';
            
            this.tooltipElement = tooltip;
        });
        
        element.addEventListener('mouseleave', function() {
            if (this.tooltipElement) {
                this.tooltipElement.remove();
            }
        });
    });
}

// Initialize notifications
function initNotifications() {
    const notificationBell = document.querySelector('.notification');
    if (notificationBell) {
        notificationBell.addEventListener('click', function(e) {
            if (!window.location.href.includes('notifications.html')) {
                e.preventDefault();
                showNotificationPopup();
            }
        });
    }
}

// Show notification popup
function showNotificationPopup() {
    const popup = document.createElement('div');
    popup.className = 'notification-popup';
    popup.innerHTML = `
        <div class="popup-header">
            <h3>Уведомления (3)</h3>
            <span class="close-popup">&times;</span>
        </div>
        <div class="popup-content">
            <div class="notification-item unread">
                <i class="fas fa-play-circle"></i>
                <div class="notification-text">
                    <strong>Новый эпизод:</strong> Шикомори не просто милая - Эпизод 5
                    <span class="notification-time">10 минут назад</span>
                </div>
            </div>
            <div class="notification-item unread">
                <i class="fas fa-comment"></i>
                <div class="notification-text">
                    <strong>Новый ответ</strong> в теме "Обсуждение Атаки титанов"
                    <span class="notification-time">1 час назад</span>
                </div>
            </div>
            <div class="notification-item">
                <i class="fas fa-book"></i>
                <div class="notification-text">
                    <strong>Новая глава:</strong> Токийские мстители - Глава 279
                    <span class="notification-time">3 часа назад</span>
                </div>
            </div>
        </div>
        <div class="popup-footer">
            <a href="notifications.html">Все уведомления</a>
            <button onclick="markAllAsRead()">Отметить всё как прочитанное</button>
        </div>
    `;
    
    document.body.appendChild(popup);
    
    // Position popup
    const bell = document.querySelector('.notification');
    const rect = bell.getBoundingClientRect();
    popup.style.top = (rect.bottom + 10) + 'px';
    popup.style.right = (window.innerWidth - rect.right) + 'px';
    
    // Close popup on X click
    popup.querySelector('.close-popup').addEventListener('click', function() {
        popup.remove();
    });
    
    // Close popup when clicking outside
    document.addEventListener('click', function closePopup(e) {
        if (!popup.contains(e.target) && !bell.contains(e.target)) {
            popup.remove();
            document.removeEventListener('click', closePopup);
        }
    });
}

// Navigation functions
function openAnimeDetail(id) {
    window.location.href = `anime-detail.html?id=${id}`;
}

function openMangaDetail(id) {
    window.location.href = `manga-detail.html?id=${id}`;
}

function openRanobeDetail(id) {
    window.location.href = `ranobe-detail.html?id=${id}`;
}

// Add to collection
function addToCollection() {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        alert('Пожалуйста, войдите в систему, чтобы добавлять в коллекции');
        window.location.href = 'login.html';
        return;
    }
    
    // Simulate adding to collection
    alert('Добавлено в коллекцию "Смотрю"');
}

// Search functionality
function initSearch() {
    const searchInput = document.querySelector('.search-box input');
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch(this.value);
            }
        });
    }
}

function performSearch(query) {
    if (!query.trim()) return;
    
    // Save search query and redirect to search results
    sessionStorage.setItem('lastSearch', query);
    window.location.href = `search.html?q=${encodeURIComponent(query)}`;
}

// Initialize search on page load
if (document.querySelector('.search-box input')) {
    initSearch();
}