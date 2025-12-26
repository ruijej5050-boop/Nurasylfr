// Catalog Manager for AniMangaHub
class CatalogManager {
    constructor() {
        this.api = shikimoriAPI;
        this.utils = ShikimoriUtils;
        this.cache = new Map();
        this.cacheDuration = 30 * 60 * 1000; // 30 минут
    }

    // Загрузить аниме каталог
    async loadAnimeCatalog(params = {}) {
        try {
            const cacheKey = `anime_${JSON.stringify(params)}`;
            const cachedData = this.getCachedData(cacheKey);
            
            if (cachedData) {
                return cachedData;
            }

            const animeList = await this.api.getAnimeList(params);
            this.setCachedData(cacheKey, animeList);
            return animeList;
        } catch (error) {
            console.error('Error loading anime catalog:', error);
            return [];
        }
    }

    // Загрузить манга каталог
    async loadMangaCatalog(params = {}) {
        try {
            // Shikimori не имеет отдельного эндпоинта для манги, используем поиск
            const queryParams = new URLSearchParams({
                limit: 50,
                order: 'popularity',
                ...params
            });
            
            const response = await this.api.request(`/mangas?${queryParams}`);
            return response;
        } catch (error) {
            console.error('Error loading manga catalog:', error);
            return [];
        }
    }

    // Загрузить ранобэ каталог
    async loadRanobeCatalog(params = {}) {
        try {
            // Для ранобэ используем эндпоинт /ranobe
            const queryParams = new URLSearchParams({
                limit: 50,
                order: 'popularity',
                ...params
            });
            
            const response = await this.api.request(`/ranobe?${queryParams}`);
            return response;
        } catch (error) {
            console.error('Error loading ranobe catalog:', error);
            return [];
        }
    }

    // Поиск по каталогу
    async searchCatalog(query, type = 'anime') {
        try {
            if (!query.trim()) {
                return await this.loadCatalog(type);
            }

            switch (type) {
                case 'anime':
                    return await this.api.searchAnime(query);
                case 'manga':
                    return await this.api.searchManga(query);
                case 'ranobe':
                    return await this.api.searchRanobe(query);
                default:
                    return [];
            }
        } catch (error) {
            console.error(`Error searching ${type}:`, error);
            return [];
        }
    }

    // Применить фильтры
    async applyFilters(filters, type = 'anime') {
        try {
            const params = {
                limit: 50,
                order: 'popularity'
            };

            // Обработка жанров
            if (filters.genres && filters.genres.length > 0) {
                params.genre = filters.genres.join(',');
            }

            // Обработка статуса
            if (filters.status && filters.status !== 'all') {
                params.status = filters.status;
            }

            // Обработка типа
            if (filters.type && filters.type !== 'all') {
                params.kind = filters.type;
            }

            // Обработка сортировки
            if (filters.sortBy) {
                params.order = filters.sortBy;
            }

            // Загрузка данных
            return await this.loadCatalog(type, params);
        } catch (error) {
            console.error('Error applying filters:', error);
            return [];
        }
    }

    // Отобразить каталог
    renderCatalog(items, containerId, type = 'anime') {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = '';

        if (!items || items.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-search"></i>
                    <h3>Ничего не найдено</h3>
                    <p>Попробуйте изменить параметры поиска</p>
                </div>
            `;
            return;
        }

        items.forEach(item => {
            const card = this.createCard(item, type);
            container.appendChild(card);
        });
    }

    // Создать карточку элемента
    createCard(item, type = 'anime') {
        const card = document.createElement('div');
        card.className = `${type}-card`;
        card.onclick = () => this.openDetail(item.id, type);

        // Общие данные для всех типов
        const title = item.russian || item.name;
        const score = item.score ? item.score.toFixed(1) : 'N/A';
        const image = item.image?.original || 
                     item.image?.preview || 
                     'https://via.placeholder.com/300x400';

        // Данные в зависимости от типа
        let metaInfo = '';
        let tags = '';
        let statusBadge = '';

        switch (type) {
            case 'anime':
                const episodes = item.episodes || '?';
                const status = this.utils.getStatusText(item.status);
                const animeType = this.utils.getTypeText(item.kind);
                
                metaInfo = `
                    <span>${animeType}</span>
                    <span>${episodes} эп.</span>
                    <span style="color: ${this.utils.getStatusColor(item.status)}">${status}</span>
                `;

                tags = (item.genres || []).slice(0, 3)
                    .map(genre => `<span class="tag">${genre.russian || genre.name}</span>`)
                    .join('');

                statusBadge = `<span class="status-badge">${status}</span>`;
                break;

            case 'manga':
            case 'ranobe':
                const chapters = item.chapters || '?';
                const volumes = item.volumes || '?';
                
                metaInfo = `
                    <span>${chapters} гл.</span>
                    <span>${volumes} т.</span>
                `;

                tags = (item.genres || []).slice(0, 3)
                    .map(genre => `<span class="tag">${genre.russian || genre.name}</span>`)
                    .join('');

                statusBadge = `<span class="status-badge">${item.status || 'Неизвестно'}</span>`;
                break;
        }

        card.innerHTML = `
            <img src="${image}" alt="${title}" class="card-image" loading="lazy">
            <div class="card-content">
                <h3 class="card-title">${title}</h3>
                <div class="card-meta">
                    ${metaInfo}
                    <span>${score} ★</span>
                </div>
                <div class="card-tags">
                    ${tags}
                </div>
                ${statusBadge}
                ${item.synopsis ? `<p class="card-description">${item.synopsis.substring(0, 100)}...</p>` : ''}
            </div>
        `;

        return card;
    }

    // Открыть детальную страницу
    openDetail(id, type = 'anime') {
        const detailPages = {
            'anime': 'anime-detail.html',
            'manga': 'manga-detail.html',
            'ranobe': 'ranobe-detail.html'
        };

        const page = detailPages[type] || 'detail.html';
        window.location.href = `${page}?id=${id}&type=${type}`;
    }

    // Загрузить детальную информацию
    async loadDetail(id, type = 'anime') {
        try {
            switch (type) {
                case 'anime':
                    return await this.api.getAnimeById(id);
                case 'manga':
                    return await this.api.getMangaById(id);
                case 'ranobe':
                    return await this.api.getRanobeById(id);
                default:
                    return null;
            }
        } catch (error) {
            console.error(`Error loading ${type} detail:`, error);
            return null;
        }
    }

    // Загрузить похожие элементы
    async loadSimilar(id, type = 'anime') {
        try {
            return await this.api.request(`/${type}s/${id}/similar`);
        } catch (error) {
            console.error(`Error loading similar ${type}:`, error);
            return [];
        }
    }

    // Загрузить связанные материалы
    async loadRelated(id, type = 'anime') {
        try {
            return await this.api.request(`/${type}s/${id}/related`);
        } catch (error) {
            console.error(`Error loading related ${type}:`, error);
            return [];
        }
    }

    // Кэширование данных
    getCachedData(key) {
        const cached = this.cache.get(key);
        if (cached && (Date.now() - cached.timestamp) < this.cacheDuration) {
            return cached.data;
        }
        return null;
    }

    setCachedData(key, data) {
        this.cache.set(key, {
            data,
            timestamp: Date.now()
        });
    }

    // Загрузить календарь релизов
    async loadCalendar() {
        try {
            return await this.api.getCalendar();
        } catch (error) {
            console.error('Error loading calendar:', error);
            return [];
        }
    }

    // Загрузить жанры
    async loadGenres(type = 'anime') {
        try {
            const genres = await this.api.getGenres();
            return genres.filter(g => g.kind === type);
        } catch (error) {
            console.error('Error loading genres:', error);
            return [];
        }
    }

    // Инициализация фильтров
    async initFilters(type = 'anime') {
        try {
            const genres = await this.loadGenres(type);
            const filterContainer = document.querySelector('.filter-group:first-child .filter-options');
            
            if (filterContainer) {
                filterContainer.innerHTML = '';
                
                genres.forEach(genre => {
                    const label = document.createElement('label');
                    label.style.cssText = 'display: flex; align-items: center; gap: 8px; cursor: pointer;';
                    
                    label.innerHTML = `
                        <input type="checkbox" name="genre" value="${genre.id}">
                        <span>${genre.russian || genre.name}</span>
                    `;
                    
                    filterContainer.appendChild(label);
                });
            }
        } catch (error) {
            console.error('Error initializing filters:', error);
        }
    }
}

// Создаем глобальный экземпляр менеджера каталогов
const catalogManager = new CatalogManager();