// Dashboard JavaScript with Charts
const API_BASE_URL = 'http://localhost:3000/api';

// Chart instances
let progressChart, workoutChart, performanceChart, userGrowthChart, plansChart;

// Get auth token
function getAuthToken() {
    return localStorage.getItem('token') || sessionStorage.getItem('token');
}

// Initialize Dashboard
document.addEventListener('DOMContentLoaded', () => {
    loadDashboardData();
});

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
            
            // Update user info
            updateUserInfo(user);
            
            // Initialize charts
            initializeCharts();
            
            // Check if admin and load admin dashboard
            if (user.role === 'admin') {
                loadAdminDashboard();
            }
        } else {
            if (result.message.includes('authorized') || result.message.includes('Not authorized')) {
                localStorage.removeItem('token');
                localStorage.removeItem('user');
                window.location.href = '/login';
            }
        }
    } catch (error) {
        console.error('Error loading dashboard:', error);
        showError('Failed to load dashboard data');
    }
}

// Update User Info
function updateUserInfo(user) {
    // Current Plan
    const currentPlanEl = document.getElementById('currentPlan');
    if (currentPlanEl) {
        currentPlanEl.textContent = user.currentPlan 
            ? user.currentPlan.name 
            : 'No plan assigned';
    }

    // Trainer
    const trainerEl = document.getElementById('myTrainer');
    if (trainerEl) {
        trainerEl.textContent = (user.currentPlan && user.currentPlan.trainer)
            ? user.currentPlan.trainer.name
            : 'No trainer assigned';
    }

    // Fitness Goals
    const goalsEl = document.getElementById('fitnessGoals');
    if (goalsEl) {
        goalsEl.textContent = user.fitnessGoals || 'Not set';
    }

    // Member Since
    const memberSinceEl = document.getElementById('memberSince');
    if (memberSinceEl && user.createdAt) {
        const date = new Date(user.createdAt);
        memberSinceEl.textContent = date.toLocaleDateString('en-US', { 
            month: 'short', 
            year: 'numeric' 
        });
    }
}

// Initialize Charts
function initializeCharts() {
    // Weekly Progress Chart (Line Chart)
    const progressCtx = document.getElementById('progressChart');
    if (progressCtx) {
        progressChart = new Chart(progressCtx, {
            type: 'line',
            data: {
                labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
                datasets: [{
                    label: 'Workouts Completed',
                    data: [3, 5, 4, 7, 6, 5, 4],
                    borderColor: '#e74c3c',
                    backgroundColor: 'rgba(231, 76, 60, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Workouts Planned',
                    data: [5, 5, 5, 5, 5, 5, 5],
                    borderColor: '#95a5a6',
                    backgroundColor: 'rgba(149, 165, 166, 0.1)',
                    borderDash: [5, 5],
                    tension: 0.4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        labels: {
                            color: '#ecf0f1'
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#95a5a6'
                        },
                        grid: {
                            color: 'rgba(149, 165, 166, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#95a5a6'
                        },
                        grid: {
                            color: 'rgba(149, 165, 166, 0.1)'
                        }
                    }
                }
            }
        });
    }

    // Workout Distribution Chart (Doughnut Chart)
    const workoutCtx = document.getElementById('workoutChart');
    if (workoutCtx) {
        workoutChart = new Chart(workoutCtx, {
            type: 'doughnut',
            data: {
                labels: ['Cardio', 'Strength', 'Flexibility', 'HIIT'],
                datasets: [{
                    data: [30, 35, 20, 15],
                    backgroundColor: [
                        '#e74c3c',
                        '#3498db',
                        '#2ecc71',
                        '#f39c12'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ecf0f1',
                            padding: 15
                        }
                    }
                }
            }
        });
    }

    // Monthly Performance Chart (Bar Chart)
    const performanceCtx = document.getElementById('performanceChart');
    if (performanceCtx) {
        performanceChart = new Chart(performanceCtx, {
            type: 'bar',
            data: {
                labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
                datasets: [{
                    label: 'Workouts',
                    data: [12, 15, 18, 20],
                    backgroundColor: '#e74c3c',
                    borderRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            color: '#95a5a6'
                        },
                        grid: {
                            color: 'rgba(149, 165, 166, 0.1)'
                        }
                    },
                    x: {
                        ticks: {
                            color: '#95a5a6'
                        },
                        grid: {
                            color: 'rgba(149, 165, 166, 0.1)'
                        }
                    }
                }
            }
        });
    }

    // Period selector
    const periodSelect = document.getElementById('progressPeriod');
    if (periodSelect) {
        periodSelect.addEventListener('change', (e) => {
            updateProgressChart(e.target.value);
        });
    }
}

// Update Progress Chart based on period
function updateProgressChart(period) {
    if (!progressChart) return;

    let labels, data;
    if (period === 'week') {
        labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
        data = [3, 5, 4, 7, 6, 5, 4];
    } else if (period === 'month') {
        labels = ['Week 1', 'Week 2', 'Week 3', 'Week 4'];
        data = [15, 18, 22, 20];
    } else {
        labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        data = [65, 72, 78, 85, 82, 90];
    }

    progressChart.data.labels = labels;
    progressChart.data.datasets[0].data = data;
    progressChart.update();
}

// Load Admin Dashboard
async function loadAdminDashboard() {
    const token = getAuthToken();
    
    // Show admin section
    const adminSection = document.getElementById('adminDashboard');
    if (adminSection) {
        adminSection.style.display = 'block';
    }

    try {
        // Load stats
        const [usersRes, plansRes, trainersRes] = await Promise.all([
            fetch(`${API_BASE_URL}/users`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`${API_BASE_URL}/plans`, {
                headers: { 'Authorization': `Bearer ${token}` }
            }),
            fetch(`${API_BASE_URL}/trainers`, {
                headers: { 'Authorization': `Bearer ${token}` }
            })
        ]);

        const usersData = await usersRes.json();
        const plansData = await plansRes.json();
        const trainersData = await trainersRes.json();

        // Update admin stats
        if (usersData.success) {
            document.getElementById('totalUsers').textContent = usersData.data.length || 0;
            populateUsersTable(usersData.data);
        }

        if (plansData.success) {
            const activePlans = plansData.data.filter(p => p.isActive).length;
            document.getElementById('totalPlans').textContent = plansData.data.length || 0;
            document.getElementById('activePlans').textContent = activePlans;
            populatePlansTable(plansData.data);
            initializePlansChart(plansData.data);
        }

        if (trainersData.success) {
            document.getElementById('totalTrainers').textContent = trainersData.data.length || 0;
        }

        // Initialize admin charts
        initializeUserGrowthChart(usersData.data || []);
    } catch (error) {
        console.error('Error loading admin dashboard:', error);
    }
}

// Populate Users Table
function populateUsersTable(users) {
    const tbody = document.getElementById('usersTableBody');
    if (!tbody) return;

    if (!users || users.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No users found</td></tr>';
        return;
    }

    tbody.innerHTML = users.slice(0, 10).map(user => `
        <tr>
            <td>${user.name || 'N/A'}</td>
            <td>${user.email || 'N/A'}</td>
            <td>${user.currentPlan ? user.currentPlan.name : 'No Plan'}</td>
            <td><span class="role-badge ${user.role || 'user'}">${user.role || 'user'}</span></td>
        </tr>
    `).join('');
}

// Populate Plans Table
function populatePlansTable(plans) {
    const tbody = document.getElementById('plansTableBody');
    if (!tbody) return;

    if (!plans || plans.length === 0) {
        tbody.innerHTML = '<tr><td colspan="4">No plans found</td></tr>';
        return;
    }

    tbody.innerHTML = plans.map(plan => `
        <tr>
            <td>${plan.name || 'N/A'}</td>
            <td><span class="difficulty ${plan.difficulty}">${plan.difficulty || 'N/A'}</span></td>
            <td>${plan.duration ? plan.duration + ' weeks' : 'N/A'}</td>
            <td>${plan.trainer ? plan.trainer.name : 'No Trainer'}</td>
        </tr>
    `).join('');
}

// Initialize User Growth Chart
function initializeUserGrowthChart(users) {
    const ctx = document.getElementById('userGrowthChart');
    if (!ctx) return;

    // Group users by month
    const monthlyData = {};
    users.forEach(user => {
        if (user.createdAt) {
            const date = new Date(user.createdAt);
            const month = date.toLocaleDateString('en-US', { month: 'short' });
            monthlyData[month] = (monthlyData[month] || 0) + 1;
        }
    });

    const months = Object.keys(monthlyData).sort();
    const counts = months.map(m => monthlyData[m]);

    userGrowthChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: months.length > 0 ? months : ['No data'],
            datasets: [{
                label: 'New Users',
                data: counts.length > 0 ? counts : [0],
                borderColor: '#3498db',
                backgroundColor: 'rgba(52, 152, 219, 0.1)',
                tension: 0.4,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: '#ecf0f1'
                    }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#95a5a6'
                    },
                    grid: {
                        color: 'rgba(149, 165, 166, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#95a5a6'
                    },
                    grid: {
                        color: 'rgba(149, 165, 166, 0.1)'
                    }
                }
            }
        }
    });
}

// Initialize Plans Chart
function initializePlansChart(plans) {
    const ctx = document.getElementById('plansChart');
    if (!ctx) return;

    const difficultyCount = {};
    plans.forEach(plan => {
        const difficulty = plan.difficulty || 'Unknown';
        difficultyCount[difficulty] = (difficultyCount[difficulty] || 0) + 1;
    });

    const labels = Object.keys(difficultyCount);
    const data = Object.values(difficultyCount);

    plansChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Plans',
                data: data,
                backgroundColor: [
                    '#e74c3c',
                    '#f39c12',
                    '#2ecc71',
                    '#3498db'
                ],
                borderRadius: 8
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: '#95a5a6'
                    },
                    grid: {
                        color: 'rgba(149, 165, 166, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: '#95a5a6'
                    },
                    grid: {
                        color: 'rgba(149, 165, 166, 0.1)'
                    }
                }
            }
        }
    });
}

// Show Error
function showError(message) {
    console.error(message);
    // You can add a toast notification here
}

