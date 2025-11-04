// Simple Login Handler
const API_BASE_URL = 'http://localhost:3000/api';

// Ensure this runs even if DOMContentLoaded already fired
(function() {
    // Run immediately if DOM is ready, otherwise wait
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initLogin);
    } else {
        initLogin();
    }
    
    function initLogin() {
        const loginForm = document.getElementById('loginForm');
        const errorMessage = document.getElementById('errorMessage');
        
        if (!loginForm) {
            console.warn('Login form not found');
            return;
        }
        
        // Check if user is already logged in (remember me)
        checkRememberedUser();
        
        // Setup login form handler
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            if (errorMessage) {
                errorMessage.style.display = 'none';
            }
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const rememberMe = document.getElementById('rememberMe').checked;
            
            // Basic validation
            if (!email || !password) {
                showError('Please fill in all fields');
                return;
            }
            
            if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                showError('Please enter a valid email address');
                return;
            }
            
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Logging in...';
            }
            
            try {
                console.log('Sending login request...');
                const response = await fetch(`${API_BASE_URL}/users/login`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ email: email.toLowerCase(), password })
                });
                
                console.log('Response status:', response.status);
                
                const result = await response.json();
                console.log('Login response:', result);
                
                // Check if response is ok
                if (!response.ok) {
                    // Show specific error message from backend
                    let errorMessage = result.message || 'Login failed. Please check your credentials.';
                    
                    // If email not found, add register link
                    if (result.errorType === 'EMAIL_NOT_FOUND') {
                        showError(errorMessage + ' <a href="/register" style="color: var(--primary-red); font-weight: bold; text-decoration: underline;">Register here</a>');
                    } else {
                        showError(errorMessage);
                    }
                    
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Login';
                    }
                    return;
                }
                
                if (result.success && result.data && result.data.token) {
                    // Store authentication data
                    localStorage.setItem('token', result.data.token);
                    localStorage.setItem('user', JSON.stringify(result.data.user));
                    localStorage.setItem('userRole', result.data.user.role || 'user');
                    localStorage.setItem('rememberMe', rememberMe ? 'true' : 'false');
                    
                    // Also store in sessionStorage if remember me is checked (for redundancy)
                    if (rememberMe) {
                        sessionStorage.setItem('token', result.data.token);
                        sessionStorage.setItem('user', JSON.stringify(result.data.user));
                        sessionStorage.setItem('userRole', result.data.user.role || 'user');
                    } else {
                        // Clear sessionStorage if remember me is not checked
                        sessionStorage.removeItem('token');
                        sessionStorage.removeItem('user');
                        sessionStorage.removeItem('userRole');
                    }
                    
                    console.log('Login successful, redirecting to home...');
                    showError(''); // Clear any errors
                    
                    // Force redirect immediately
                    window.location.replace('/');
                } else {
                    showError(result.message || 'Invalid email or password');
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.textContent = 'Login';
                    }
                }
            } catch (error) {
                console.error('Login error:', error);
                showError('Cannot connect to server. Make sure the backend is running on port 3000.');
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Login';
                }
            }
        });
        
        function showError(message) {
            if (errorMessage) {
                if (message) {
                    // Check if message contains HTML (like links)
                    if (message.includes('<a') || message.includes('<')) {
                        errorMessage.innerHTML = message;
                    } else {
                        errorMessage.textContent = message;
                    }
                    errorMessage.style.display = 'block';
                } else {
                    errorMessage.style.display = 'none';
                }
            } else if (message) {
                // Strip HTML for alert
                const textOnly = message.replace(/<[^>]*>/g, '');
                alert(textOnly);
            }
        }
        
        function checkRememberedUser() {
            const token = localStorage.getItem('token');
            const rememberMe = localStorage.getItem('rememberMe') === 'true';
            
            if (token && rememberMe) {
                // User is remembered, check if token is still valid
                fetch(`${API_BASE_URL}/users/me`, {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                })
                .then(res => res.json())
                .then(result => {
                    if (result.success) {
                        // Token is valid, redirect to home
                        window.location.replace('/');
                    } else {
                        // Token invalid, clear storage
                        clearAuth();
                    }
                })
                .catch(() => {
                    clearAuth();
                });
            }
        }
        
        function clearAuth() {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            localStorage.removeItem('userRole');
            localStorage.removeItem('rememberMe');
            sessionStorage.removeItem('token');
            sessionStorage.removeItem('user');
            sessionStorage.removeItem('userRole');
        }
    }
})();
