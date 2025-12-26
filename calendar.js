// Calendar specific JavaScript
// This file should be included after main.js

// Sample calendar data (in real implementation, load from server)
const sampleReleases = {
    '2023-12': {
        3: [
            { id: 'jjk-13', title: 'Магическая битва 2 (эп.13)', type: 'anime', time: '21:00' },
            { id: 'csm-25', title: 'Человек-бензопила (эп.25)', type: 'anime', time: '19:30' }
        ],
        4: [
            { id: 'shield-hero-5', title: 'Шикомори (эп.5)', type: 'anime', time: '18:00' },
            { id: 'op-1085', title: 'Ван Пис (гл.1085)', type: 'manga', time: '12:00' }
        ],
        7: [
            { id: 'violet-movie', title: 'Вайолет Эвергарден (фильм)', type: 'anime', time: '20:00' }
        ],
        10: [
            { id: 'tr-279', title: 'Токийские мстители (гл.279)', type: 'manga', time: '14:00' }
        ],
        11: [
            { id: 'aot-final', title: 'Атака титанов (финал)', type: 'anime', time: '22:00' }
        ]
    }
};

// Initialize calendar on page load
function initCalendar() {
    // Check if we're on calendar page
    if (!window.location.pathname.includes('calendar.html')) return;
    
    // Load user's reminder preferences
    loadReminders();
    
    // Set up calendar navigation
    setupCalendarNavigation();
}

// Load user's reminders from localStorage
function loadReminders() {
    const user = localStorage.getItem('currentUser');
    if (!user) return;
    
    // In real implementation: load reminders from server
    console.log('Loading reminders for user');
}

// Set up calendar navigation
function setupCalendarNavigation() {
    // Previous/next month buttons are handled in calendar.html inline scripts
    // This function can be expanded for additional navigation features
}

// Export calendar to iCal format
function exportToICal() {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        alert('Пожалуйста, войдите в систему, чтобы экспортировать календарь');
        return;
    }
    
    // In real implementation: generate iCal file
    alert('Экспорт в iCal format в разработке');
}

// Import calendar from file
function importFromFile() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.ics,.ical';
    
    fileInput.onchange = function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(event) {
                // Parse iCal file
                console.log('Imported calendar file:', file.name);
                alert('Календарь успешно импортирован');
            };
            reader.readAsText(file);
        }
    };
    
    fileInput.click();
}

// Subscribe to calendar feed
function subscribeToFeed() {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        alert('Пожалуйста, войдите в систему, чтобы подписаться на календарь');
        return;
    }
    
    // Generate feed URL
    const feedUrl = `${window.location.origin}/calendar/feed/${JSON.parse(user).id}.ics`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(feedUrl).then(() => {
        alert(`Ссылка на календарь скопирована в буфер обмена:\n${feedUrl}`);
    }).catch(err => {
        alert(`Ссылка на календарь:\n${feedUrl}`);
    });
}

// Sync with external calendar services
function syncWithService(service) {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        alert('Пожалуйста, войдите в систему, чтобы синхронизировать календарь');
        return;
    }
    
    alert(`Синхронизация с ${service} в разработке`);
}

// Get releases for specific date
function getReleasesForDate(date) {
    const year = date.getFullYear();
    const month = date.getMonth() + 1; // 1-12
    const day = date.getDate();
    
    const key = `${year}-${month.toString().padStart(2, '0')}`;
    
    if (sampleReleases[key] && sampleReleases[key][day]) {
        return sampleReleases[key][day];
    }
    
    return [];
}

// Check for releases today
function checkTodaysReleases() {
    const today = new Date();
    const releases = getReleasesForDate(today);
    
    if (releases.length > 0) {
        // Show notification if user has reminders set
        const user = localStorage.getItem('currentUser');
        if (user) {
            releases.forEach(release => {
                if (localStorage.getItem(`reminder-${release.id}`) === 'true') {
                    showReleaseNotification(release);
                }
            });
        }
    }
    
    return releases.length;
}

// Show notification for release
function showReleaseNotification(release) {
    // Check if notification already shown today
    const notificationKey = `notification-${release.id}-${new Date().toDateString()}`;
    if (localStorage.getItem(notificationKey)) return;
    
    // Create notification
    if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`Скоро выходит: ${release.title}`, {
            body: `Время: ${release.time}`,
            icon: '/images/logo.png',
            tag: release.id
        });
        
        localStorage.setItem(notificationKey, 'true');
    }
}

// Request notification permission
function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                console.log('Notification permission granted');
            }
        });
    }
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    initCalendar();
    
    // Request notification permission on first visit
    if (!localStorage.getItem('notificationPermissionRequested')) {
        requestNotificationPermission();
        localStorage.setItem('notificationPermissionRequested', 'true');
    }
    
    // Check today's releases every hour
    setInterval(checkTodaysReleases, 60 * 60 * 1000);
    checkTodaysReleases(); // Initial check
});