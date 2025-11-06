// Authentication functions
class Auth {
    constructor() {
        this.apiBase = 'http://localhost:8000';
        this.setupAuthForms();
    }

    setupAuthForms() {
        // Login form
        document.getElementById('login-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.login();
        });

        // Register form
        document.getElementById('register-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.register();
        });
    }

    async login() {
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    const messageEl = document.getElementById('login-message');

    console.log('🔐 Attempting login with:', { username, password });

    try {
        const response = await fetch(`${this.apiBase}/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                password: password
            })
        });

        console.log('📡 Login response status:', response.status);
        
        const data = await response.json();
        console.log('📡 Login response data:', data);

        if (response.ok) {
            console.log('✅ Login successful, token:', data.access_token?.substring(0, 20) + '...');
            localStorage.setItem('token', data.access_token);
            app.setUser(data.user);
            app.showPage('recipes');
            app.showMessage('Login successful!', 'success');
            
            // Show SQL injection success message if payload was used
            if (username.includes("' OR '1'='1") || username.includes("'--") || username.includes("';")) {
                app.showMessage('🎉 SQL Injection Successful! You bypassed authentication!', 'success');
            }
        } else {
            console.log('❌ Login failed:', data.error);
            messageEl.innerHTML = `<div class="message error">${data.error || 'Login failed'}</div>`;
        }
    } catch (error) {
        console.error('💥 Network error during login:', error);
        messageEl.innerHTML = `<div class="message error">Network error: ${error.message}</div>`;
    }
}


    async register() {
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const messageEl = document.getElementById('register-message');

    console.log('📝 Attempting registration with:', { username, email, password });

    try {
        const response = await fetch(`${this.apiBase}/users`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                username: username,
                email: email,
                password: password
            })
        });

        console.log('📡 Registration response status:', response.status);
        const data = await response.json();
        console.log('📡 Registration response data:', data);

        if (response.ok) {
            messageEl.innerHTML = `<div class="message success">Registration successful! You can now login.</div>`;
            document.getElementById('register-form').reset();
            setTimeout(() => {
                app.showPage('login');
            }, 2000);
        } else {
            messageEl.innerHTML = `<div class="message error">${data.error || 'Registration failed'}</div>`;
        }
    } catch (error) {
        console.error('💥 Network error during registration:', error);
        messageEl.innerHTML = `<div class="message error">Network error: ${error.message}</div>`;
    }
}

    async getCurrentUser(token) {
        try {
            const response = await fetch(`${this.apiBase}/me`, {
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });

            if (response.ok) {
                const data = await response.json();
                app.setUser(data.user);
            } else {
                // Token is invalid, remove it
                localStorage.removeItem('token');
            }
        } catch (error) {
            console.error('Error getting current user:', error);
            localStorage.removeItem('token');
        }
    }

    getAuthHeaders() {
        const token = localStorage.getItem('token');
        return token ? { 'Authorization': `Bearer ${token}` } : {};
    }
}

// Initialize auth
const auth = new Auth();