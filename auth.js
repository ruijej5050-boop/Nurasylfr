// Authentication JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Check if we're on auth pages
    if (window.location.pathname.includes('register.html')) {
        initRegisterForm();
    }
    
    if (window.location.pathname.includes('login.html')) {
        initLoginForm();
        initPasswordToggle();
    }
    
    // Redirect if already logged in
    checkAuthRedirect();
});

// Check if user should be redirected from auth pages
function checkAuthRedirect() {
    const user = localStorage.getItem('currentUser');
    const authPages = ['register.html', 'login.html'];
    const currentPage = window.location.pathname.split('/').pop();
    
    if (user && authPages.includes(currentPage)) {
        window.location.href = 'index.html';
    }
}

// Initialize registration form
function initRegisterForm() {
    const form = document.getElementById('registerForm');
    if (!form) return;
    
    const usernameInput = document.getElementById('username');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const confirmInput = document.getElementById('confirm-password');
    const termsCheckbox = document.getElementById('terms');
    
    // Real-time validation
    if (usernameInput) {
        usernameInput.addEventListener('input', validateUsername);
    }
    
    if (emailInput) {
        emailInput.addEventListener('input', validateEmail);
    }
    
    if (passwordInput) {
        passwordInput.addEventListener('input', function() {
            validatePassword();
            updatePasswordStrength(this.value);
        });
    }
    
    if (confirmInput) {
        confirmInput.addEventListener('input', validateConfirmPassword);
    }
    
    // Form submission
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateForm()) {
            registerUser();
        }
    });
}

// Initialize login form
function initLoginForm() {
    const form = document.getElementById('loginForm');
    if (!form) return;
    
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        if (validateLoginForm()) {
            loginUser();
        }
    });
}

// Initialize password toggle visibility
function initPasswordToggle() {
    const toggleBtn = document.getElementById('togglePassword');
    const passwordInput = document.getElementById('login-password');
    
    if (toggleBtn && passwordInput) {
        toggleBtn.addEventListener('click', function() {
            const type = passwordInput.getAttribute('type') === 'password' ? 'text' : 'password';
            passwordInput.setAttribute('type', type);
            this.classList.toggle('fa-eye');
            this.classList.toggle('fa-eye-slash');
        });
    }
}

// Validate registration form
function validateForm() {
    let isValid = true;
    
    isValid = validateUsername() && isValid;
    isValid = validateEmail() && isValid;
    isValid = validatePassword() && isValid;
    isValid = validateConfirmPassword() && isValid;
    isValid = validateTerms() && isValid;
    
    return isValid;
}

// Validate username
function validateUsername() {
    const input = document.getElementById('username');
    const error = document.getElementById('username-error');
    const username = input.value.trim();
    
    if (!username) {
        showError(input, error, 'Имя пользователя обязательно');
        return false;
    }
    
    if (username.length < 3) {
        showError(input, error, 'Минимум 3 символа');
        return false;
    }
    
    if (username.length > 20) {
        showError(input, error, 'Максимум 20 символов');
        return false;
    }
    
    if (!/^[a-zA-Z0-9_]+$/.test(username)) {
        showError(input, error, 'Только буквы, цифры и подчеркивание');
        return false;
    }
    
    // Check if username exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const exists = users.some(user => user.username === username);
    if (exists) {
        showError(input, error, 'Имя пользователя уже занято');
        return false;
    }
    
    clearError(input, error);
    return true;
}

// Validate email
function validateEmail() {
    const input = document.getElementById('email');
    const error = document.getElementById('email-error');
    const email = input.value.trim();
    
    if (!email) {
        showError(input, error, 'Email обязателен');
        return false;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        showError(input, error, 'Введите корректный email');
        return false;
    }
    
    // Check if email exists
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    const exists = users.some(user => user.email === email);
    if (exists) {
        showError(input, error, 'Email уже зарегистрирован');
        return false;
    }
    
    clearError(input, error);
    return true;
}

// Validate password
function validatePassword() {
    const input = document.getElementById('password');
    const error = document.getElementById('password-error');
    const password = input.value;
    
    if (!password) {
        showError(input, error, 'Пароль обязателен');
        return false;
    }
    
    if (password.length < 6) {
        showError(input, error, 'Минимум 6 символов');
        return false;
    }
    
    clearError(input, error);
    return true;
}

// Update password strength indicator
function updatePasswordStrength(password) {
    const bars = document.querySelectorAll('.strength-bar');
    let strength = 0;
    
    if (password.length >= 6) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;
    
    bars.forEach((bar, index) => {
        if (index < strength) {
            bar.classList.add('active');
            // Color based on strength
            if (strength === 1) bar.style.backgroundColor = 'var(--danger)';
            else if (strength === 2) bar.style.backgroundColor = 'var(--warning)';
            else if (strength >= 3) bar.style.backgroundColor = 'var(--success)';
        } else {
            bar.classList.remove('active');
            bar.style.backgroundColor = '';
        }
    });
}

// Validate confirm password
function validateConfirmPassword() {
    const input = document.getElementById('confirm-password');
    const passwordInput = document.getElementById('password');
    const error = document.getElementById('confirm-error');
    const confirmPassword = input.value;
    const password = passwordInput.value;
    
    if (!confirmPassword) {
        showError(input, error, 'Подтвердите пароль');
        return false;
    }
    
    if (confirmPassword !== password) {
        showError(input, error, 'Пароли не совпадают');
        return false;
    }
    
    clearError(input, error);
    return true;
}

// Validate terms agreement
function validateTerms() {
    const checkbox = document.getElementById('terms');
    const error = document.getElementById('terms-error');
    
    if (!checkbox.checked) {
        showError(checkbox, error, 'Необходимо согласие с условиями');
        return false;
    }
    
    clearError(checkbox, error);
    return true;
}

// Validate login form
function validateLoginForm() {
    const usernameInput = document.getElementById('login-username');
    const passwordInput = document.getElementById('login-password');
    const error = document.getElementById('login-error');
    
    if (!usernameInput.value.trim()) {
        showError(usernameInput, error, 'Введите имя пользователя или email');
        return false;
    }
    
    if (!passwordInput.value) {
        showError(passwordInput, error, 'Введите пароль');
        return false;
    }
    
    clearError(usernameInput, error);
    return true;
}

// Show error message
function showError(input, errorElement, message) {
    input.classList.add('error');
    errorElement.textContent = message;
}

// Clear error message
function clearError(input, errorElement) {
    input.classList.remove('error');
    errorElement.textContent = '';
}

// Register new user
function registerUser() {
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const birthdate = document.getElementById('birthdate').value;
    const newsletter = document.getElementById('newsletter').checked;
    
    // Get existing users or create empty array
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Create new user object
    const newUser = {
        id: Date.now(),
        username,
        email,
        password, // In real app, this should be hashed!
        birthdate,
        newsletter,
        createdAt: new Date().toISOString(),
        avatar: null,
        stats: {
            watched: 0,
            reading: 0,
            collections: 0,
            forumPosts: 0
        }
    };
    
    // Add to users array
    users.push(newUser);
    
    // Save to localStorage
    localStorage.setItem('users', JSON.stringify(users));
    
    // Auto-login
    localStorage.setItem('currentUser', JSON.stringify({
        id: newUser.id,
        username: newUser.username,
        email: newUser.email
    }));
    
    // Show success message
    alert('Регистрация успешна! Добро пожаловать, ' + username + '!');
    
    // Redirect to homepage
    window.location.href = 'index.html';
}

// Login user
function loginUser() {
    const loginInput = document.getElementById('login-username').value.trim();
    const password = document.getElementById('login-password').value;
    const remember = document.getElementById('remember')?.checked || false;
    
    // Get users from localStorage
    const users = JSON.parse(localStorage.getItem('users') || '[]');
    
    // Find user by username or email
    const user = users.find(u => 
        u.username === loginInput || u.email === loginInput
    );
    
    if (!user) {
        showError(document.getElementById('login-username'), 
                 document.getElementById('login-error'), 
                 'Пользователь не найден');
        return;
    }
    
    // Check password (in real app, compare hashed passwords)
    if (user.password !== password) {
        showError(document.getElementById('login-password'), 
                 document.getElementById('password-error'), 
                 'Неверный пароль');
        return;
    }
    
    // Create session
    const sessionData = {
        id: user.id,
        username: user.username,
        email: user.email,
        remember
    };
    
    localStorage.setItem('currentUser', JSON.stringify(sessionData));
    
    // If "remember me" is checked, also save to sessionStorage
    if (remember) {
        sessionStorage.setItem('rememberedUser', JSON.stringify(sessionData));
    }
    
    // Show welcome message
    alert('Добро пожаловать, ' + user.username + '!');
    
    // Redirect to homepage or previous page
    const redirectUrl = sessionStorage.getItem('redirectAfterLogin') || 'index.html';
    sessionStorage.removeItem('redirectAfterLogin');
    window.location.href = redirectUrl;
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    sessionStorage.removeItem('rememberedUser');
    window.location.href = 'index.html';
}

// Check if user needs to login for protected actions
function requireLogin(action) {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        sessionStorage.setItem('redirectAfterLogin', window.location.href);
        window.location.href = 'login.html';
        return false;
    }
    return true;
}