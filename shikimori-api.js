// ==================== 1. ОПТИМИЗИРОВАННЫЙ API КЛИЕНТ ====================
// Добавьте этот код в shikimori-api.js или в начало вашего скрипта

class ShikimoriService {
    constructor() {
        this.BASE_URL = 'https://shikimori.one';
        this.API_URL = `${this.BASE_URL}/api`;
        this.CACHE_DURATION = 5 * 60 * 1000; // 5 минут
        this.cache = new Map();
    }

    async request(endpoint, params = {}, useCache = true) {
        const cacheKey = `${endpoint}_${JSON.stringify(params)}`;
        
        // Проверка кэша
        if (useCache && this.cache.has(cacheKey)) {
            const cached = this.cache.get(cacheKey);
            if (Date.now() - cached.timestamp < this.CACHE_DURATION) {
                return cached.data;
            }
        }

        try {
            const queryParams = new URLSearchParams();
            Object.entries(params).forEach(([key, value]) => {
                if (value !== undefined && value !== null && value !== '') {
                    queryParams.append(key, value);
                }
            });

            const url = `${this.API_URL}${endpoint}?${queryParams}`;
            console.log('Shikimori API Request:', url);
            
            const response = await fetch(url, {
                headers: {
                    'User-Agent': 'AniMangaHub/1.0',
                    'Accept': 'application/json'
                }
            });

            if (!response.ok) {
                throw new Error(`API Error: ${response.status}`);
            }

            const data = await response.json();
            
            // Сохранение в кэш
            if (useCache) {
                this.cache.set(cacheKey, {
                    timestamp: Date.now(),
                    data: data
                });
            }

            return data;
        } catch (error) {
            console.error('Shikimori API Error:', error);
            throw error;
        }
    }

    // Основные методы API
    async searchAnime(filters = {}) {
        const defaultParams = {
            limit: filters.limit || 40,
            page: filters.page || 1,
            order: filters.order || 'ranked',
            kind: filters.type || '',
            status: filters.status || '',
            score: filters.rating || '',
            season: filters.year || '',
            genre: filters.genres?.join(',') || '',
            search: filters.search || '',
            censored: true
        };

        return this.request('/animes', defaultParams);
    }

    async getAnimeById(id) {
        return this.request(`/animes/${id}`, {}, false);
    }

    async getGenres() {
        return this.request('/genres', { kind: 'anime' });
    }

    async getCalendar() {
        return this.request('/calendar');
    }

    async getRandomAnime() {
        const response = await this.searchAnime({ limit: 1, order: 'random' });
        return response[0] || null;
    }
}

// Инициализация глобального сервиса
window.shikimoriService = new ShikimoriService();

// ==================== 2. УЛУЧШЕННЫЙ КАТАЛОГ С ПАГИНАЦИЕЙ ====================

class AnimeCatalog {
    constructor() {
        this.currentPage = 1;
        this.totalPages = 1;
        this.totalItems = 0;
        this.itemsPerPage = 40;
        this.currentFilters = this.getDefaultFilters();
        this.isLoading = false;
    }

    getDefaultFilters() {
        return {
            search: '',
            type: '',
            status: '',
            genres: [],
            rating: 0,
            year: new Date().getFullYear() - 5,
            sort: 'popularity',
            limit: 40,
            order: 'desc'
        };
    }

    async loadCatalog(page = 1) {
        if (this.isLoading) return;
        
        this.currentPage = page;
        this.isLoading = true;
        
        try {
            const filters = {
                ...this.currentFilters,
                page: this.currentPage,
                limit: this.itemsPerPage
            };

            // Показываем состояние загрузки
            this.showLoadingState();
            
            // Загружаем данные
            const data = await shikimoriService.searchAnime(filters);
            
            // Обновляем данные о пагинации
            this.totalItems = data.length || 0;
            this.totalPages = Math.ceil(this.totalItems / this.itemsPerPage);
            
            // Рендерим результаты
            this.renderCatalog(data);
            this.updatePagination();
            
        } catch (error) {
            this.showErrorState(error);
        } finally {
            this.isLoading = false;
        }
    }

    showLoadingState() {
        const catalogContent = document.getElementById('catalogContent');
        if (!catalogContent) return;
        
        catalogContent.innerHTML = `
            <div class="loading-container">
                <div class="loading-spinner"></div>
                <div class="loading-text">
                    <i class="fas fa-spinner fa-spin"></i>
                    Загрузка аниме с Shikimori...
                </div>
                <p style="color: #94a3b8; font-size: 0.9rem; margin-top: 10px;">
                    Используется официальное API Shikimori
                </p>
            </div>
        `;
    }

    showErrorState(error) {
        const catalogContent = document.getElementById('catalogContent');
        if (!catalogContent) return;
        
        catalogContent.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle" style="color: #f59e0b;"></i>
                <h3>Ошибка загрузки</h3>
                <p>${error.message || 'Не удалось загрузить каталог'}</p>
                <div style="margin-top: 20px;">
                    <button class="btn btn-primary" onclick="animeCatalog.loadCatalog()">
                        <i class="fas fa-redo"></i> Попробовать снова
                    </button>
                    <button class="btn btn-outline" onclick="window.open('https://shikimori.one', '_blank')" style="margin-left: 10px;">
                        <i class="fas fa-external-link-alt"></i> Перейти на Shikimori
                    </button>
                </div>
                <p style="color: #94a3b8; font-size: 0.8rem; margin-top: 15px;">
                    Если ошибка повторяется, проверьте подключение к интернету
                </p>
            </div>
        `;
    }

    renderCatalog(animeList) {
        const catalogContent = document.getElementById('catalogContent');
        if (!catalogContent) return;

        if (!animeList || animeList.length === 0) {
            catalogContent.innerHTML = this.getEmptyStateHtml();
            return;
        }

        const grid = document.createElement('div');
        grid.className = `catalog-grid ${this.currentView === 'list' ? 'list-view' : ''}`;
        grid.id = 'animeGrid';

        animeList.forEach(anime => {
            const card = this.createAnimeCard(anime);
            grid.appendChild(card);
        });

        catalogContent.innerHTML = '';
        catalogContent.appendChild(grid);
    }

    createAnimeCard(anime) {
        const card = document.createElement('div');
        card.className = `anime-card ${this.currentView === 'list' ? 'list-view' : ''}`;
        card.onclick = () => this.openAnimeDetail(anime.id);
        
        const title = anime.russian || anime.name;
        const originalTitle = anime.name !== title ? anime.name : '';
        const score = anime.score ? anime.score.toFixed(1) : '?';
        const episodes = anime.episodes || '?';
        const year = anime.aired_on ? anime.aired_on.split('-')[0] : '?';
        
        // Определяем статус
        const statusInfo = this.getStatusInfo(anime.status);
        const typeText = this.getTypeText(anime.kind);
        
        // Генерация тегов (первые 2 жанра)
        const tagsHtml = (anime.genres || []).slice(0, 2).map(genre => 
            `<span class="tag">${genre.russian || genre.name}</span>`
        ).join('');
        
        // Ссылка на Shikimori
        const shikimoriUrl = `https://shikimori.one${anime.url}`;
        
        card.innerHTML = `
            <div class="card-badge">${typeText}</div>
            <div class="card-rating">${score}</div>
            <img src="https://shikimori.one${anime.image.preview || anime.image.original}" 
                 alt="${title}" 
                 class="card-image" 
                 loading="lazy"
                 onerror="this.src='https://shikimori.one/assets/globals/missing/main.png'">
            <div class="card-content">
                <h3 class="card-title">${title}</h3>
                ${originalTitle ? `<div class="card-original-title">${originalTitle}</div>` : ''}
                <div class="card-meta">
                    <span class="card-episodes">
                        <i class="fas fa-play-circle"></i> ${episodes} эп.
                    </span>
                    <span>${year}</span>
                </div>
                <div class="card-tags">
                    ${tagsHtml}
                </div>
                <div class="card-status ${statusInfo.class}">
                    ${statusInfo.text}
                </div>
                <div class="card-actions">
                    <button class="card-btn favorite" onclick="event.stopPropagation(); animeCatalog.toggleFavorite(${anime.id})">
                        <i class="fas fa-heart"></i>
                    </button>
                    <button class="card-btn" onclick="event.stopPropagation(); window.open('${shikimoriUrl}', '_blank')">
                        <i class="fas fa-external-link-alt"></i> Shikimori
                    </button>
                    <button class="card-btn" onclick="event.stopPropagation(); animeCatalog.showQuickInfo(${anime.id})">
                        <i class="fas fa-info"></i> Инфо
                    </button>
                </div>
            </div>
        `;
        
        return card;
    }

    getStatusInfo(status) {
        const statusMap = {
            'ongoing': { class: 'status-ongoing', text: 'Онгоинг' },
            'released': { class: 'status-released', text: 'Вышло' },
            'anons': { class: 'status-anons', text: 'Анонс' },
            'latest': { class: 'status-ongoing', text: 'Недавно' }
        };
        return statusMap[status] || { class: 'status-ongoing', text: 'Неизвестно' };
    }

    getTypeText(type) {
        const typeMap = {
            'tv': 'TV Сериал',
            'movie': 'Фильм',
            'ova': 'OVA',
            'ona': 'ONA',
            'special': 'Спешл'
        };
        return typeMap[type] || type;
    }

    updatePagination() {
        const pagination = document.getElementById('pagination');
        if (!pagination) return;

        if (this.totalItems <= this.itemsPerPage) {
            pagination.style.display = 'none';
            return;
        }

        pagination.style.display = 'flex';
        
        // Обновляем информацию
        const pageInfo = document.getElementById('pageInfo');
        const start = (this.currentPage - 1) * this.itemsPerPage + 1;
        const end = Math.min(start + this.itemsPerPage - 1, this.totalItems);
        
        if (pageInfo) {
            pageInfo.textContent = `${start}-${end} из ${this.totalItems}`;
        }

        // Обновляем номера страниц
        this.renderPageNumbers();
    }

    renderPageNumbers() {
        const pageNumbers = document.getElementById('pageNumbers');
        if (!pageNumbers) return;

        let html = '';
        const maxVisible = 5;
        let startPage = Math.max(1, this.currentPage - Math.floor(maxVisible / 2));
        let endPage = Math.min(this.totalPages, startPage + maxVisible - 1);

        if (endPage - startPage + 1 < maxVisible) {
            startPage = Math.max(1, endPage - maxVisible + 1);
        }

        if (startPage > 1) {
            html += `<a href="#" onclick="animeCatalog.goToPage(1)">1</a>`;
            if (startPage > 2) html += `<span>...</span>`;
        }

        for (let i = startPage; i <= endPage; i++) {
            html += `<a href="#" onclick="animeCatalog.goToPage(${i})" 
                     class="${i === this.currentPage ? 'active' : ''}">${i}</a>`;
        }

        if (endPage < this.totalPages) {
            if (endPage < this.totalPages - 1) html += `<span>...</span>`;
            html += `<a href="#" onclick="animeCatalog.goToPage(${this.totalPages})">${this.totalPages}</a>`;
        }

        pageNumbers.innerHTML = html;
    }

    goToPage(page) {
        if (page < 1 || page > this.totalPages) return;
        this.loadCatalog(page);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    async applyFilters() {
        // Собираем фильтры из формы
        this.currentFilters = {
            search: document.getElementById('animeSearch')?.value || '',
            type: document.getElementById('filterType')?.value || '',
            status: document.getElementById('filterStatus')?.value || '',
            rating: parseFloat(document.getElementById('filterRating')?.value || 0),
            year: parseInt(document.getElementById('filterYear')?.value || new Date().getFullYear() - 5),
            sort: document.getElementById('filterSort')?.value || 'popularity',
            limit: parseInt(document.getElementById('filterLimit')?.value || 40)
        };

        // Собираем выбранные жанры
        const genreCheckboxes = document.querySelectorAll('input[name="genre"]:checked');
        this.currentFilters.genres = Array.from(genreCheckboxes).map(cb => cb.value);

        this.currentPage = 1;
        await this.loadCatalog();
    }

    resetFilters() {
        this.currentFilters = this.getDefaultFilters();
        
        // Сброс UI элементов
        document.getElementById('filterType').value = '';
        document.getElementById('filterStatus').value = '';
        document.getElementById('filterRating').value = 0;
        document.getElementById('ratingValue').textContent = '0';
        document.getElementById('filterYear').value = new Date().getFullYear() - 5;
        document.getElementById('yearValue').textContent = document.getElementById('filterYear').value;
        document.getElementById('filterSort').value = 'popularity';
        document.getElementById('filterLimit').value = '40';
        
        const searchInput = document.getElementById('animeSearch');
        if (searchInput) searchInput.value = '';
        
        document.querySelectorAll('input[name="genre"]:checked').forEach(cb => {
            cb.checked = false;
        });

        this.currentPage = 1;
        this.loadCatalog();
    }

    getEmptyStateHtml() {
        return `
            <div class="empty-state">
                <i class="fas fa-search" style="color: #94a3b8;"></i>
                <h3>Ничего не найдено</h3>
                <p>Попробуйте изменить параметры поиска или фильтры</p>
                <button class="btn btn-primary" onclick="animeCatalog.resetFilters()">
                    <i class="fas fa-redo"></i> Сбросить фильтры
                </button>
                <p style="color: #94a3b8; font-size: 0.9rem; margin-top: 15px;">
                    Или попробуйте <a href="#" onclick="animeCatalog.loadRandom()" style="color: var(--primary);">случайное аниме</a>
                </p>
            </div>
        `;
    }

    async loadRandom() {
        const anime = await shikimoriService.getRandomAnime();
        if (anime) {
            this.openAnimeDetail(anime.id);
        }
    }

    openAnimeDetail(id) {
        // Открываем страницу Shikimori в новой вкладке
        window.open(`https://shikimori.one/animes/${id}`, '_blank');
    }

    async showQuickInfo(animeId) {
        try {
            const anime = await shikimoriService.getAnimeById(animeId);
            this.showModal(anime);
        } catch (error) {
            console.error('Failed to load anime info:', error);
        }
    }

    showModal(anime) {
        // Создаем модальное окно с информацией
        const modal = document.createElement('div');
        modal.className = 'anime-modal';
        modal.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0,0,0,0.8);
            display: flex;
            justify-content: center;
            align-items: center;
            z-index: 1000;
        `;

        modal.innerHTML = `
            <div style="background: #1e293b; border-radius: 10px; max-width: 500px; width: 90%; max-height: 80vh; overflow-y: auto;">
                <div style="padding: 20px; position: relative;">
                    <button onclick="this.closest('.anime-modal').remove()" 
                            style="position: absolute; right: 20px; top: 20px; background: none; border: none; color: #94a3b8; font-size: 1.5rem; cursor: pointer;">
                        ×
                    </button>
                    <h3 style="color: white; margin-bottom: 10px;">${anime.russian || anime.name}</h3>
                    <div style="display: flex; gap: 20px; margin-bottom: 15px;">
                        <img src="https://shikimori.one${anime.image.preview}" 
                             alt="${anime.russian || anime.name}" 
                             style="width: 100px; height: 140px; object-fit: cover; border-radius: 5px;">
                        <div>
                            <p style="color: #94a3b8; margin-bottom: 5px;">Оригинальное: ${anime.name}</p>
                            <p style="color: #94a3b8; margin-bottom: 5px;">Рейтинг: ${anime.score || 'N/A'}</p>
                            <p style="color: #94a3b8; margin-bottom: 5px;">Статус: ${this.getStatusInfo(anime.status).text}</p>
                            <p style="color: #94a3b8; margin-bottom: 5px;">Эпизоды: ${anime.episodes || '?'}</p>
                        </div>
                    </div>
                    <p style="color: #cbd5e1; font-size: 0.9rem; line-height: 1.5;">
                        ${anime.description ? anime.description.substring(0, 200) + '...' : 'Описание отсутствует'}
                    </p>
                    <div style="margin-top: 20px; display: flex; gap: 10px;">
                        <button class="btn btn-primary" onclick="window.open('https://shikimori.one${anime.url}', '_blank')">
                            <i class="fas fa-external-link-alt"></i> Открыть на Shikimori
                        </button>
                        <button class="btn btn-outline" onclick="this.closest('.anime-modal').remove()">
                            Закрыть
                        </button>
                    </div>
                </div>
            </div>
        `;

        document.body.appendChild(modal);
    }

    toggleFavorite(animeId) {
        // Логика добавления в избранное
        const favorites = JSON.parse(localStorage.getItem('favorites') || '[]');
        const index = favorites.indexOf(animeId);
        
        if (index === -1) {
            favorites.push(animeId);
            alert('Добавлено в избранное!');
        } else {
            favorites.splice(index, 1);
            alert('Удалено из избранного!');
        }
        
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }
}

// ==================== 3. ИНИЦИАЛИЗАЦИЯ И ИНТЕГРАЦИЯ ====================

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', async function() {
    // Инициализируем каталог
    window.animeCatalog = new AnimeCatalog();
    
    // Загружаем начальные данные
    await loadInitialData();
    
    // Загружаем каталог
    await animeCatalog.loadCatalog();
    
    // Настраиваем поиск
    setupSearch();
    
    // Настраиваем слайдеры
    setupSliders();
});

async function loadInitialData() {
    try {
        await loadGenres();
        await loadTopAnime();
        await loadRecentUpdates();
    } catch (error) {
        console.error('Failed to load initial data:', error);
    }
}

async function loadGenres() {
    try {
        const genresList = document.getElementById('genresList');
        if (!genresList) return;
        
        const genres = await shikimoriService.getGenres();
        
        genresList.innerHTML = '';
        genres.forEach(genre => {
            const label = document.createElement('label');
            label.style.cssText = 'display: flex; align-items: center; gap: 8px; cursor: pointer; margin-bottom: 8px;';
            label.innerHTML = `
                <input type="checkbox" name="genre" value="${genre.id}" data-genre="${genre.russian || genre.name}">
                <span style="color: #cbd5e1;">${genre.russian || genre.name}</span>
            `;
            genresList.appendChild(label);
        });
    } catch (error) {
        console.error('Failed to load genres:', error);
    }
}

async function loadTopAnime() {
    try {
        const topList = document.getElementById('topAnimeList');
        if (!topList) return;
        
        const animeList = await shikimoriService.searchAnime({
            limit: 5,
            order: 'popularity'
        });
        
        topList.innerHTML = '';
        animeList.forEach((anime, index) => {
            const item = document.createElement('div');
            item.className = 'sidebar-item';
            item.style.cssText = 'display: flex; align-items: center; gap: 10px; padding: 8px 0; cursor: pointer;';
            item.onclick = () => animeCatalog.openAnimeDetail(anime.id);
            
            item.innerHTML = `
                <span style="color: var(--primary); font-weight: bold; min-width: 20px;">${index + 1}</span>
                <span style="color: #cbd5e1; font-size: 0.9rem; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1;">
                    ${anime.russian || anime.name}
                </span>
                <span style="color: #94a3b8; font-size: 0.8rem;">
                    ${anime.score ? anime.score.toFixed(1) : 'N/A'}
                </span>
            `;
            
            topList.appendChild(item);
        });
    } catch (error) {
        console.error('Failed to load top anime:', error);
    }
}

async function loadRecentUpdates() {
    try {
        const updatesList = document.getElementById('recentUpdates');
        if (!updatesList) return;
        
        const calendar = await shikimoriService.getCalendar();
        const recentItems = calendar.slice(0, 5);
        
        updatesList.innerHTML = '';
        recentItems.forEach(item => {
            if (!item.anime) return;
            
            const anime = item.anime;
            const div = document.createElement('div');
            div.className = 'sidebar-item';
            div.style.cssText = 'padding: 8px 0; cursor: pointer; border-bottom: 1px solid #334155;';
            div.onclick = () => animeCatalog.openAnimeDetail(anime.id);
            
            div.innerHTML = `
                <div style="color: #cbd5e1; font-size: 0.9rem; margin-bottom: 4px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
                    ${anime.russian || anime.name}
                </div>
                <div style="display: flex; justify-content: space-between; color: #94a3b8; font-size: 0.8rem;">
                    <span>Эп. ${item.episode || '?'}</span>
                    <span>${item.next_episode_at ? new Date(item.next_episode_at).toLocaleDateString('ru-RU') : 'Скоро'}</span>
                </div>
            `;
            
            updatesList.appendChild(div);
        });
    } catch (error) {
        console.error('Failed to load recent updates:', error);
    }
}

function setupSearch() {
    const searchInput = document.getElementById('animeSearch');
    if (!searchInput) return;
    
    let searchTimeout;
    searchInput.addEventListener('input', function(e) {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            animeCatalog.currentFilters.search = this.value;
            animeCatalog.currentPage = 1;
            animeCatalog.loadCatalog();
        }, 500);
    });
}

function setupSliders() {
    const ratingSlider = document.getElementById('filterRating');
    const ratingValue = document.getElementById('ratingValue');
    const yearSlider = document.getElementById('filterYear');
    const yearValue = document.getElementById('yearValue');
    
    if (ratingSlider && ratingValue) {
        ratingSlider.addEventListener('input', function() {
            ratingValue.textContent = this.value;
        });
    }
    
    if (yearSlider && yearValue) {
        const currentYear = new Date().getFullYear();
        yearSlider.max = currentYear;
        yearSlider.value = currentYear - 5;
        yearValue.textContent = yearSlider.value;
        
        yearSlider.addEventListener('input', function() {
            yearValue.textContent = this.value;
        });
    }
}

// ==================== 4. ДОБАВЬТЕ ЭТИ ФУНКЦИИ В ГЛОБАЛЬНУЮ ОБЛАСТЬ ВИДИМОСТИ ====================

function changeView(view) {
    animeCatalog.currentView = view;
    
    // Обновляем кнопки переключения вида
    document.querySelectorAll('.view-toggle-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.includes(view === 'grid' ? 'Сетка' : 'Список'));
    });
    
    // Обновляем отображение карточек
    const grid = document.getElementById('animeGrid');
    if (grid) {
        grid.classList.toggle('list-view', view === 'list');
        grid.querySelectorAll('.anime-card').forEach(card => {
            card.classList.toggle('list-view', view === 'list');
        });
    }
}

function setQuickFilter(filterType) {
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    switch (filterType) {
        case 'popular':
            animeCatalog.currentFilters.sort = 'popularity';
            animeCatalog.currentFilters.order = 'desc';
            break;
        case 'new':
            animeCatalog.currentFilters.sort = 'aired_on';
            animeCatalog.currentFilters.order = 'desc';
            break;
        case 'ongoing':
            animeCatalog.currentFilters.status = 'ongoing';
            animeCatalog.currentFilters.sort = 'popularity';
            break;
        case 'high-rated':
            animeCatalog.currentFilters.sort = 'ranked';
            animeCatalog.currentFilters.order = 'desc';
            animeCatalog.currentFilters.rating = 7;
            document.getElementById('filterRating').value = 7;
            document.getElementById('ratingValue').textContent = '7';
            break;
        case 'movies':
            animeCatalog.currentFilters.type = 'movie';
            animeCatalog.currentFilters.sort = 'popularity';
            break;
    }
    
    animeCatalog.currentPage = 1;
    animeCatalog.loadCatalog();
}

function applyFilters() {
    animeCatalog.applyFilters();
}

function resetFilters() {
    animeCatalog.resetFilters();
}

function refreshCatalog() {
    const btn = document.getElementById('refreshBtn');
    if (btn) btn.classList.add('loading');
    
    animeCatalog.loadCatalog().finally(() => {
        setTimeout(() => {
            if (btn) btn.classList.remove('loading');
        }, 1000);
    });
}