// API Base URL
const API_BASE_URL = 'http://localhost:3000/api';

// Page Initialization (auth.js handles login/register forms)
document.addEventListener('DOMContentLoaded', () => {
    // Note: Login and Registration forms are now handled by auth.js

    // Load plans on plans page
    if (window.location.pathname === '/plans') {
        loadPlans();
        
        const difficultyFilter = document.getElementById('difficultyFilter');
        if (difficultyFilter) {
            difficultyFilter.addEventListener('change', loadPlans);
        }
    }

    // Load user dashboard data (dashboard.js handles it now)
    // Dashboard is handled by dashboard.js

    // Update navbar and check authentication
    updateNavbar();
    checkAuth();

    // Smooth scroll for anchor links (home page)
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href === '#' || href === '#contact' || href === '#about' || href === '#services' || href === '#home' || href === '#results') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    const offset = 80;
                    const targetPosition = target.offsetTop - offset;
                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });
                }
            }
        });
    });

    // Active navigation highlighting
    const sections = document.querySelectorAll('section, header.hero');
    const navLinks = document.querySelectorAll('.nav-menu a[href^="#"]');
    
    if (navLinks.length > 0 && sections.length > 0) {
        window.addEventListener('scroll', () => {
            let current = '';
            const scrollPosition = window.pageYOffset + 150;
            
            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                const sectionId = section.getAttribute('id') || (section.classList.contains('hero') ? 'home' : '');
                
                if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
                    current = sectionId;
                }
            });
            
            navLinks.forEach(link => {
                link.classList.remove('active');
                const href = link.getAttribute('href');
                if (href === `#${current}` || (current === 'home' && href === '#')) {
                    link.classList.add('active');
                }
            });
        });
    }
});

// Load Plans Function
async function loadPlans() {
    const difficultyFilter = document.getElementById('difficultyFilter');
    const difficulty = difficultyFilter ? difficultyFilter.value : '';
    
    let url = `${API_BASE_URL}/plans`;
    if (difficulty) {
        url += `?difficulty=${difficulty}`;
    }

    try {
        const response = await fetch(url);
        const result = await response.json();

        if (result.success) {
            displayPlans(result.data);
        } else {
            console.error('Error loading plans:', result.message);
        }
    } catch (error) {
        console.error('Error fetching plans:', error);
    }
}

// Display Plans Function
function displayPlans(plans) {
    const plansGrid = document.getElementById('plansGrid');
    
    if (!plans || plans.length === 0) {
        plansGrid.innerHTML = '<p>No plans available at the moment.</p>';
        return;
    }

    plansGrid.innerHTML = plans.map(plan => `
        <div class="plan-card">
            <h3>${plan.name}</h3>
            <span class="difficulty ${plan.difficulty}">${plan.difficulty}</span>
            <p>${plan.description}</p>
            <p><strong>Duration:</strong> ${plan.duration} weeks</p>
            ${plan.trainer ? `<p><strong>Trainer:</strong> ${plan.trainer.name}</p>` : ''}
            ${plan.price > 0 ? `<p><strong>Price:</strong> $${plan.price}</p>` : '<p><strong>Free Plan</strong></p>'}
        </div>
    `).join('');
}

// Load Dashboard Data
async function loadDashboardData() {
    const token = getAuthToken();
    
    if (!token) {
        window.location.href = '/login';
        return;
    }

    try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });

        const result = await response.json();

        if (result.success) {
            const user = result.data;
            
            const currentPlanEl = document.getElementById('currentPlan');
            if (currentPlanEl) {
                currentPlanEl.textContent = user.currentPlan 
                    ? user.currentPlan.name || 'Plan assigned' 
                    : 'No plan assigned yet';
            }

            const myTrainerEl = document.getElementById('myTrainer');
            if (myTrainerEl && user.currentPlan && user.currentPlan.trainer) {
                myTrainerEl.textContent = user.currentPlan.trainer.name;
            }
        } else {
            if (result.message.includes('authorized') || result.message.includes('Not authorized')) {
                logout();
                window.location.href = '/login';
            }
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
    }
}

// Utility function to get auth token
function getAuthToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

// Update navbar based on user authentication and role
function updateNavbar() {
    const token = getAuthToken();
    const userRole = localStorage.getItem('userRole') || sessionStorage.getItem('userRole');
    const dashboardNavItem = document.getElementById('dashboard-nav-item');
    const userNavItem = document.getElementById('user-nav-item');
    const userNameLink = document.getElementById('user-name-link');
    const loginLink = document.getElementById('login-link');
    const loginNavItem = loginLink ? loginLink.parentElement : null;
    
    // Show/hide dashboard link for admin
    if (token && userRole === 'admin' && dashboardNavItem) {
        dashboardNavItem.style.display = 'block';
    } else if (dashboardNavItem) {
        dashboardNavItem.style.display = 'none';
    }
    
    // Show username and hide login if user is logged in
    if (token) {
        const userStr = localStorage.getItem('user') || sessionStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                
                // Show username in navbar
                if (userNavItem && userNameLink) {
                    userNameLink.textContent = user.name || 'User';
                    userNavItem.style.display = 'block';
                    
                    // Set up logout handler (only once)
                    if (!userNameLink.dataset.listenerAdded) {
                        userNameLink.addEventListener('click', (e) => {
                            e.preventDefault();
                            if (confirm(`Logout ${user.name}?`)) {
                                logout();
                            }
                        });
                        userNameLink.dataset.listenerAdded = 'true';
                    }
                }
                
                // Hide login link
                if (loginNavItem) {
                    loginNavItem.style.display = 'none';
                }
            } catch (e) {
                console.error('Error parsing user data:', e);
            }
        }
    } else {
        // User not logged in - show login, hide username
        if (userNavItem) {
            userNavItem.style.display = 'none';
        }
        if (loginNavItem) {
            loginNavItem.style.display = 'block';
        }
    }
}

// Check authentication status and validate token
async function checkAuth() {
    const token = getAuthToken();
    
    if (!token) {
        return;
    }
    
    // Validate token by calling /users/me
    try {
        const response = await fetch(`${API_BASE_URL}/users/me`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        });
        
        const result = await response.json();
        
        if (!result.success) {
            // Token is invalid, clear auth
            logout();
        } else {
            // Token is valid, update user data
            const user = result.data;
            localStorage.setItem('user', JSON.stringify(user));
            localStorage.setItem('userRole', user.role || 'user');
            if (localStorage.getItem('rememberMe') === 'true') {
                sessionStorage.setItem('user', JSON.stringify(user));
                sessionStorage.setItem('userRole', user.role || 'user');
            }
            updateNavbar();
        }
    } catch (error) {
        console.error('Auth check error:', error);
    }
}

// Logout function
function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    localStorage.removeItem('userRole');
    localStorage.removeItem('rememberMe');
    sessionStorage.removeItem('token');
    sessionStorage.removeItem('user');
    sessionStorage.removeItem('userRole');
    
    // Update navbar immediately
    updateNavbar();
    
    // Redirect to home if not already there
    if (window.location.pathname !== '/') {
        window.location.href = '/';
    }
}

// Expose functions globally
window.updateNavbar = updateNavbar;
window.logout = logout;
window.checkAuth = checkAuth;

// BMI Calculator Function
function calculateBMI() {
    const weight = parseFloat(document.getElementById('weight').value);
    const height = parseFloat(document.getElementById('height').value) / 100;
    const result = document.getElementById('bmi-result');
    
    if (!weight || !height || weight <= 0 || height <= 0) {
        result.innerHTML = '<div class="bmi-result-content"><strong>Please enter valid weight and height values.</strong></div>';
        result.style.display = 'block';
        return;
    }
    
    const bmi = weight / (height * height);
    const bmiRounded = Math.round(bmi * 10) / 10;
    
    let category = '';
    let color = '';
    
    if (bmi < 18.5) {
        category = 'Underweight';
        color = '#3498db';
    } else if (bmi < 25) {
        category = 'Normal weight';
        color = '#2ecc71';
    } else if (bmi < 30) {
        category = 'Overweight';
        color = '#f39c12';
    } else {
        category = 'Obesity';
        color = '#e74c3c';
    }
    
    result.innerHTML = `
        <div class="bmi-result-content">
            <div class="bmi-result-value" style="color:${color}">${bmiRounded}</div>
            <div class="bmi-result-info">
                <div class="bmi-result-title">${category}</div>
                <div class="bmi-result-subtitle">Your Body Mass Index</div>
            </div>
        </div>
    `;
    result.style.display = 'block';
    result.style.borderLeftColor = color;
}

