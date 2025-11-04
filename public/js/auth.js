// Professional Authentication Module
// API Base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Utility Functions
const utils = {
    showError: (element, message) => {
        if (element) {
            element.textContent = message;
            element.style.display = 'block';
        }
    },
    
    hideError: (element) => {
        if (element) {
            element.textContent = '';
            element.style.display = 'none';
        }
    },
    
    showMessage: (type, message) => {
        const errorEl = document.getElementById('errorMessage');
        const successEl = document.getElementById('successMessage');
        
        if (type === 'error') {
            if (errorEl) {
                errorEl.textContent = message;
                errorEl.style.display = 'block';
            }
            if (successEl) successEl.style.display = 'none';
        } else {
            if (successEl) {
                successEl.textContent = message;
                successEl.style.display = 'block';
            }
            if (errorEl) errorEl.style.display = 'none';
        }
    },
    
    hideMessages: () => {
        const errorEl = document.getElementById('errorMessage');
        const successEl = document.getElementById('successMessage');
        if (errorEl) errorEl.style.display = 'none';
        if (successEl) successEl.style.display = 'none';
    },
    
    setLoading: (button, isLoading) => {
        if (!button) return;
        const btnText = button.querySelector('.btn-text');
        const btnLoader = button.querySelector('.btn-loader');
        
        if (isLoading) {
            button.disabled = true;
            if (btnText) btnText.style.display = 'none';
            if (btnLoader) btnLoader.style.display = 'inline-block';
        } else {
            button.disabled = false;
            if (btnText) btnText.style.display = 'inline';
            if (btnLoader) btnLoader.style.display = 'none';
        }
    },
    
    validateEmail: (email) => {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },
    
    sanitizeInput: (input) => {
        return input.trim().replace(/[<>]/g, '');
    }
};

// Password Strength Checker
const passwordStrength = {
    check: (password) => {
        const checks = {
            length: password.length >= 6,
            uppercase: /[A-Z]/.test(password),
            lowercase: /[a-z]/.test(password),
            number: /[0-9]/.test(password),
            special: /[!@#$%^&*(),.?":{}|<>]/.test(password)
        };
        
        let strength = 0;
        if (checks.length) strength++;
        if (checks.uppercase) strength++;
        if (checks.lowercase) strength++;
        if (checks.number) strength++;
        if (checks.special) strength++;
        
        return { checks, strength, percentage: (strength / 5) * 100 };
    },
    
    updateUI: (password) => {
        const strengthContainer = document.getElementById('passwordStrength');
        if (!strengthContainer) return;
        
        if (!password) {
            strengthContainer.style.display = 'none';
            return;
        }
        
        strengthContainer.style.display = 'block';
        const { checks, strength, percentage } = this.check(password);
        
        // Update strength bar
        const strengthFill = document.getElementById('strengthFill');
        const strengthText = document.getElementById('strengthText');
        
        if (strengthFill) {
            strengthFill.style.width = `${percentage}%`;
            if (percentage < 40) {
                strengthFill.style.background = '#ff6b6b';
            } else if (percentage < 70) {
                strengthFill.style.background = '#f39c12';
            } else {
                strengthFill.style.background = '#2ecc71';
            }
        }
        
        if (strengthText) {
            const texts = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'];
            strengthText.textContent = texts[strength - 1] || 'Very Weak';
        }
        
        // Update requirements
        const requirements = {
            'req-length': checks.length,
            'req-uppercase': checks.uppercase,
            'req-lowercase': checks.lowercase,
            'req-number': checks.number
        };
        
        Object.keys(requirements).forEach(reqId => {
            const reqEl = document.getElementById(reqId);
            if (reqEl) {
                if (requirements[reqId]) {
                    reqEl.classList.add('valid');
                } else {
                    reqEl.classList.remove('valid');
                }
            }
        });
    }
};

// Form Validation
const formValidation = {
    validateLogin: (formData) => {
        const errors = {};
        const email = utils.sanitizeInput(formData.get('email') || '');
        const password = formData.get('password') || '';
        
        if (!email) {
            errors.email = 'Email is required';
        } else if (!utils.validateEmail(email)) {
            errors.email = 'Please enter a valid email address';
        }
        
        if (!password) {
            errors.password = 'Password is required';
        } else if (password.length < 6) {
            errors.password = 'Password must be at least 6 characters';
        }
        
        return { errors, isValid: Object.keys(errors).length === 0, email, password };
    },
    
    validateRegister: (formData) => {
        const errors = {};
        const name = utils.sanitizeInput(formData.get('name') || '');
        const email = utils.sanitizeInput(formData.get('email') || '');
        const password = formData.get('password') || '';
        const age = formData.get('age');
        const fitnessGoals = formData.get('fitnessGoals');
        const terms = formData.get('terms');
        
        if (!name || name.length < 2) {
            errors.name = 'Name must be at least 2 characters';
        } else if (name.length > 50) {
            errors.name = 'Name must be less than 50 characters';
        }
        
        if (!email) {
            errors.email = 'Email is required';
        } else if (!utils.validateEmail(email)) {
            errors.email = 'Please enter a valid email address';
        }
        
        if (!password) {
            errors.password = 'Password is required';
        } else {
            const { checks } = passwordStrength.check(password);
            if (!checks.length) {
                errors.password = 'Password must be at least 6 characters';
            }
        }
        
        if (age && (age < 1 || age > 120)) {
            errors.age = 'Age must be between 1 and 120';
        }
        
        if (!terms) {
            errors.terms = 'You must agree to the terms and conditions';
        }
        
        return {
            errors,
            isValid: Object.keys(errors).length === 0,
            name,
            email,
            password,
            age: age ? parseInt(age) : undefined,
            fitnessGoals: fitnessGoals || undefined
        };
    },
    
    displayErrors: (errors) => {
        Object.keys(errors).forEach(field => {
            const errorEl = document.getElementById(`${field}Error`);
            utils.showError(errorEl, errors[field]);
        });
    },
    
    clearErrors: () => {
        document.querySelectorAll('.error-text').forEach(el => {
            utils.hideError(el);
        });
    }
};

// Authentication Functions
const auth = {
    login: async (email, password, rememberMe = false) => {
        try {
            const response = await fetch(`${API_BASE_URL}/users/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Login failed');
            }
            
            if (result.success) {
                // Store token and user info
                const storage = rememberMe ? localStorage : sessionStorage;
                storage.setItem('token', result.data.token);
                storage.setItem('user', JSON.stringify(result.data.user));
                storage.setItem('userRole', result.data.user.role || 'user');
                
                // Also store in localStorage for navbar updates
                localStorage.setItem('token', result.data.token);
                localStorage.setItem('user', JSON.stringify(result.data.user));
                localStorage.setItem('userRole', result.data.user.role || 'user');
                
                return { success: true, user: result.data.user };
            } else {
                throw new Error(result.message || 'Login failed');
            }
        } catch (error) {
            throw error;
        }
    },
    
    register: async (userData) => {
        try {
            const response = await fetch(`${API_BASE_URL}/users/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(userData)
            });

            const result = await response.json();
            
            if (!response.ok) {
                throw new Error(result.message || 'Registration failed');
            }
            
            if (result.success) {
                // Store token and user info
                localStorage.setItem('token', result.data.token);
                localStorage.setItem('user', JSON.stringify(result.data.user));
                localStorage.setItem('userRole', result.data.user.role || 'user');
                
                return { success: true, user: result.data.user };
            } else {
                throw new Error(result.message || 'Registration failed');
            }
        } catch (error) {
            throw error;
        }
    }
};

// Initialize Authentication
document.addEventListener('DOMContentLoaded', () => {
    // Password visibility toggle
    const passwordToggles = document.querySelectorAll('.password-toggle');
    passwordToggles.forEach(toggle => {
        toggle.addEventListener('click', () => {
            const input = toggle.parentElement.querySelector('input[type="password"], input[type="text"]');
            if (input) {
                if (input.type === 'password') {
                    input.type = 'text';
                    toggle.textContent = '🙈';
                } else {
                    input.type = 'password';
                    toggle.textContent = '👁️';
                }
            }
        });
    });
    
    // Password strength checker for registration
    const registerPassword = document.getElementById('password');
    if (registerPassword && window.location.pathname === '/register') {
        registerPassword.addEventListener('input', (e) => {
            passwordStrength.updateUI(e.target.value);
        });
    }
    
    // Login Form Handler (skip if login.js is handling it)
    const loginForm = document.getElementById('loginForm');
    // Don't handle login if we're on login page (login.js handles it)
    if (loginForm && window.location.pathname !== '/login') {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            formValidation.clearErrors();
            utils.hideMessages();
            
            const formData = new FormData(loginForm);
            const { errors, isValid, email, password } = formValidation.validateLogin(formData);
            
            if (!isValid) {
                formValidation.displayErrors(errors);
                return;
            }
            
            const loginBtn = document.getElementById('loginBtn');
            const rememberMe = document.getElementById('rememberMe')?.checked || false;
            
            try {
                utils.setLoading(loginBtn, true);
                const result = await auth.login(email, password, rememberMe);
                
                if (result.success) {
                    utils.showMessage('success', 'Login successful! Redirecting...');
                    setTimeout(() => {
                        if (result.user.role === 'admin') {
                            window.location.href = '/dashboard';
                        } else {
                            window.location.href = '/';
                        }
                    }, 1000);
                }
            } catch (error) {
                utils.showMessage('error', error.message || 'An error occurred during login');
                const passwordError = document.getElementById('passwordError');
                if (error.message.includes('Invalid credentials') || error.message.includes('credentials')) {
                    utils.showError(passwordError, 'Invalid email or password');
                }
            } finally {
                utils.setLoading(loginBtn, false);
            }
        });
    }
    
    // Registration Form Handler
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            formValidation.clearErrors();
            utils.hideMessages();
            
            const formData = new FormData(registerForm);
            const { errors, isValid, ...userData } = formValidation.validateRegister(formData);
            
            if (!isValid) {
                formValidation.displayErrors(errors);
                return;
            }
            
            // Check password strength
            const { checks, strength } = passwordStrength.check(userData.password);
            if (!checks.length || !checks.lowercase) {
                utils.showError(document.getElementById('passwordError'), 'Password does not meet requirements');
                return;
            }
            
            const registerBtn = document.getElementById('registerBtn');
            
            try {
                utils.setLoading(registerBtn, true);
                const result = await auth.register(userData);
                
                if (result.success) {
                    // Update navbar immediately
                    if (window.updateNavbar) {
                        window.updateNavbar();
                    }
                    utils.showMessage('success', 'Registration successful! Welcome! Redirecting...');
                    setTimeout(() => {
                        window.location.href = '/';
                    }, 1500);
                }
            } catch (error) {
                let errorMessage = error.message || 'An error occurred during registration';
                
                if (errorMessage.includes('already exists')) {
                    utils.showError(document.getElementById('emailError'), 'This email is already registered');
                } else {
                    utils.showMessage('error', errorMessage);
                }
            } finally {
                utils.setLoading(registerBtn, false);
            }
        });
    }
    
    // Real-time validation
    const inputs = document.querySelectorAll('input[required], select[required]');
    inputs.forEach(input => {
        input.addEventListener('blur', () => {
            const fieldName = input.name;
            const errorEl = document.getElementById(`${fieldName}Error`);
            
            if (!input.validity.valid) {
                let message = '';
                if (input.validity.valueMissing) {
                    message = `${input.labels[0]?.textContent || 'This field'} is required`;
                } else if (input.validity.typeMismatch && input.type === 'email') {
                    message = 'Please enter a valid email address';
                } else if (input.validity.tooShort) {
                    message = `Must be at least ${input.minLength} characters`;
                }
                utils.showError(errorEl, message);
            } else {
                utils.hideError(errorEl);
            }
        });
    });
});

// Export for use in other files
window.authUtils = { auth, passwordStrength, formValidation, utils };

