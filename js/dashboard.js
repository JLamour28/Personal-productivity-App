/**
 * Dashboard Manager for Task Management App
 * Handles dashboard statistics and visualizations
 */

class DashboardManager {
    constructor() {
        this.charts = {};
        this.init();
    }

    /**
     * Initialize dashboard
     */
    init() {
        this.initCharts();
    }

    /**
     * Initialize charts
     */
    initCharts() {
        this.initProgressChart();
        this.initCategoryChart();
        this.initPriorityChart();
    }

    /**
     * Initialize progress chart
     */
    initProgressChart() {
        const ctx = document.getElementById('progressChart');
        if (!ctx) return;

        this.charts.progress = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Completed', 'Pending'],
                datasets: [{
                    data: [0, 0],
                    backgroundColor: [
                        '#198754',
                        '#ffc107'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * Initialize category chart
     */
    initCategoryChart() {
        const ctx = document.getElementById('categoryChart');
        if (!ctx) return;

        this.charts.category = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: ['Work', 'Personal', 'Shopping', 'Health', 'Other'],
                datasets: [{
                    label: 'Tasks',
                    data: [0, 0, 0, 0, 0],
                    backgroundColor: [
                        '#0d6efd',
                        '#6c757d',
                        '#198754',
                        '#dc3545',
                        '#0dcaf0'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1
                        }
                    }
                },
                plugins: {
                    legend: {
                        display: false
                    }
                }
            }
        });
    }

    /**
     * Initialize priority chart
     */
    initPriorityChart() {
        const ctx = document.getElementById('priorityChart');
        if (!ctx) return;

        this.charts.priority = new Chart(ctx, {
            type: 'pie',
            data: {
                labels: ['High', 'Medium', 'Low'],
                datasets: [{
                    data: [0, 0, 0],
                    backgroundColor: [
                        '#dc3545',
                        '#ffc107',
                        '#198754'
                    ],
                    borderWidth: 0
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.raw || 0;
                                const total = context.dataset.data.reduce((a, b) => a + b, 0);
                                const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                                return `${label}: ${value} (${percentage}%)`;
                            }
                        }
                    }
                }
            }
        });
    }

    /**
     * Update dashboard with task data
     * @param {Array} tasks - Array of tasks
     */
    updateDashboard(tasks) {
        const stats = this.calculateStats(tasks);
        this.updateProgressChart(stats);
        this.updateCategoryChart(stats);
        this.updatePriorityChart(stats);
        this.updateRecentTasks(tasks);
        this.updateStatistics(stats);
    }

    /**
     * Calculate task statistics
     * @param {Array} tasks - Array of tasks
     * @returns {Object} Task statistics
     */
    calculateStats(tasks) {
        const total = tasks.length;
        const completed = tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        // Category breakdown
        const categories = {
            work: 0,
            personal: 0,
            shopping: 0,
            health: 0,
            other: 0
        };
        
        tasks.forEach(task => {
            const category = task.category || 'other';
            if (categories.hasOwnProperty(category)) {
                categories[category]++;
            } else {
                categories.other++;
            }
        });
        
        // Priority breakdown
        const priorities = {
            high: 0,
            medium: 0,
            low: 0
        };
        
        tasks.forEach(task => {
            const priority = task.priority || 'medium';
            if (priorities.hasOwnProperty(priority)) {
                priorities[priority]++;
            }
        });
        
        // Recent tasks (last 5)
        const recentTasks = [...tasks]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
        
        // Completion rate
        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
        
        // Overdue tasks
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const overdue = tasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate < today;
        }).length;
        
        return {
            total,
            completed,
            pending,
            categories,
            priorities,
            recentTasks,
            completionRate,
            overdue
        };
    }

    /**
     * Update progress chart
     * @param {Object} stats - Task statistics
     */
    updateProgressChart(stats) {
        if (!this.charts.progress) return;
        
        this.charts.progress.data.datasets[0].data = [stats.completed, stats.pending];
        this.charts.progress.update();
    }

    /**
     * Update category chart
     * @param {Object} stats - Task statistics
     */
    updateCategoryChart(stats) {
        if (!this.charts.category) return;
        
        this.charts.category.data.datasets[0].data = [
            stats.categories.work,
            stats.categories.personal,
            stats.categories.shopping,
            stats.categories.health,
            stats.categories.other
        ];
        this.charts.category.update();
    }

    /**
     * Update priority chart
     * @param {Object} stats - Task statistics
     */
    updatePriorityChart(stats) {
        if (!this.charts.priority) return;
        
        this.charts.priority.data.datasets[0].data = [
            stats.priorities.high,
            stats.priorities.medium,
            stats.priorities.low
        ];
        this.charts.priority.update();
    }

    /**
     * Update recent tasks list
     * @param {Array} tasks - Array of tasks
     */
    updateRecentTasks(tasks) {
        const recentTasksList = document.getElementById('recentTasksList');
        if (!recentTasksList) return;
        
        if (tasks.length === 0) {
            recentTasksList.innerHTML = '<p class="text-muted">No tasks yet</p>';
            return;
        }
        
        const recentTasks = [...tasks]
            .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
            .slice(0, 5);
        
        recentTasksList.innerHTML = recentTasks.map(task => {
            const createdDate = new Date(task.createdAt);
            const formattedDate = createdDate.toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: createdDate.getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
            });
            
            const priorityClass = `priority-${task.priority}`;
            const categoryClass = `category-${task.category}`;
            
            return `
                <div class="d-flex justify-content-between align-items-center mb-2 p-2 border-bottom">
                    <div class="flex-grow-1">
                        <div class="fw-bold ${task.completed ? 'text-decoration-line-through text-muted' : ''}">
                            ${this.escapeHtml(task.title)}
                        </div>
                        <div class="small text-muted">
                            ${formattedDate}
                            <span class="badge category-badge ${categoryClass} ms-2">${task.category}</span>
                            <span class="badge priority-badge ${priorityClass} ms-1">${task.priority}</span>
                        </div>
                    </div>
                    <div class="form-check">
                        <input class="form-check-input" type="checkbox" 
                            ${task.completed ? 'checked' : ''} data-task-id="${task.id}"
                            onchange="window.app.toggleTaskCompletion('${task.id}')">
                    </div>
                </div>
            `;
        }).join('');
    }

    /**
     * Update dashboard statistics
     * @param {Object} stats - Task statistics
     */
    updateStatistics(stats) {
        // Create summary cards
        const summaryHTML = `
            <div class="row">
                <div class="col-md-6 mb-3">
                    <div class="card">
                        <div class="card-body text-center">
                            <h5 class="card-title text-primary">${stats.completionRate}%</h5>
                            <p class="card-text">Completion Rate</p>
                        </div>
                    </div>
                </div>
                <div class="col-md-6 mb-3">
                    <div class="card">
                        <div class="card-body text-center">
                            <h5 class="card-title text-danger">${stats.overdue}</h5>
                            <p class="card-text">Overdue Tasks</p>
                        </div>
                    </div>
                </div>
            </div>
        `;
        
        // Update dashboard summary if element exists
        const dashboardSummary = document.getElementById('dashboardSummary');
        if (dashboardSummary) {
            dashboardSummary.innerHTML = summaryHTML;
        }
    }

    /**
     * Generate productivity insights
     * @param {Array} tasks - Array of tasks
     * @returns {Array} Array of insights
     */
    generateInsights(tasks) {
        const insights = [];
        const stats = this.calculateStats(tasks);
        
        // Completion rate insight
        if (stats.completionRate >= 80) {
            insights.push({
                type: 'success',
                icon: 'fa-trophy',
                title: 'Great Job!',
                message: `You have a ${stats.completionRate}% completion rate. Keep up the excellent work!`
            });
        } else if (stats.completionRate < 50) {
            insights.push({
                type: 'warning',
                icon: 'fa-exclamation-triangle',
                title: 'Focus on Completion',
                message: `Your completion rate is ${stats.completionRate}%. Try focusing on completing existing tasks before adding new ones.`
            });
        }
        
        // Overdue tasks insight
        if (stats.overdue > 0) {
            insights.push({
                type: 'danger',
                icon: 'fa-clock',
                title: 'Overdue Tasks',
                message: `You have ${stats.overdue} overdue task${stats.overdue > 1 ? 's' : ''}. Consider reprioritizing these tasks.`
            });
        }
        
        // Category imbalance insight
        const maxCategory = Object.keys(stats.categories).reduce((a, b) => 
            stats.categories[a] > stats.categories[b] ? a : b
        );
        
        if (stats.categories[maxCategory] > stats.total * 0.6) {
            insights.push({
                type: 'info',
                icon: 'fa-chart-pie',
                title: 'Category Balance',
                message: `${maxCategory.charAt(0).toUpperCase() + maxCategory.slice(1)} tasks make up ${Math.round((stats.categories[maxCategory] / stats.total) * 100)}% of your tasks. Consider balancing your categories.`
            });
        }
        
        // High priority tasks insight
        if (stats.priorities.high > 3) {
            insights.push({
                type: 'warning',
                icon: 'fa-exclamation-circle',
                title: 'High Priority Load',
                message: `You have ${stats.priorities.high} high priority tasks. Consider breaking them down into smaller, manageable tasks.`
            });
        }
        
        // No tasks insight
        if (stats.total === 0) {
            insights.push({
                type: 'info',
                icon: 'fa-plus-circle',
                title: 'Get Started',
                message: 'You have no tasks yet. Click the "Add Task" button to get started with your productivity journey!'
            });
        }
        
        return insights;
    }

    /**
     * Update insights section
     * @param {Array} tasks - Array of tasks
     */
    updateInsights(tasks) {
        const insightsContainer = document.getElementById('insightsContainer');
        if (!insightsContainer) return;
        
        const insights = this.generateInsights(tasks);
        
        if (insights.length === 0) {
            insightsContainer.innerHTML = '<p class="text-muted">No insights available</p>';
            return;
        }
        
        const insightsHTML = insights.map(insight => {
            let alertClass = 'alert-primary';
            let iconClass = '';
            
            switch (insight.type) {
                case 'success':
                    alertClass = 'alert-success';
                    break;
                case 'warning':
                    alertClass = 'alert-warning';
                    break;
                case 'danger':
                    alertClass = 'alert-danger';
                    break;
                case 'info':
                    alertClass = 'alert-info';
                    break;
            }
            
            return `
                <div class="alert ${alertClass} d-flex align-items-center" role="alert">
                    <div class="me-3">
                        <i class="fas ${insight.icon} fa-lg"></i>
                    </div>
                    <div>
                        <h6 class="alert-heading mb-1">${insight.title}</h6>
                        <p class="mb-0">${insight.message}</p>
                    </div>
                </div>
            `;
        }).join('');
        
        insightsContainer.innerHTML = insightsHTML;
    }

    /**
     * Export dashboard data
     * @param {Array} tasks - Array of tasks
     * @returns {Object} Dashboard data for export
     */
    exportDashboardData(tasks) {
        const stats = this.calculateStats(tasks);
        const insights = this.generateInsights(tasks);
        
        return {
            date: new Date().toISOString(),
            statistics: stats,
            insights: insights,
            charts: {
                progress: this.charts.progress ? this.charts.progress.toBase64Image() : null,
                category: this.charts.category ? this.charts.category.toBase64Image() : null,
                priority: this.charts.priority ? this.charts.priority.toBase64Image() : null
            }
        };
    }

    /**
     * Print dashboard
     */
    printDashboard() {
        window.print();
    }

    /**
     * Escape HTML to prevent XSS
     * @param {string} text - Text to escape
     * @returns {string} Escaped text
     */
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    /**
     * Destroy charts (call when changing views)
     */
    destroyCharts() {
        Object.values(this.charts).forEach(chart => {
            if (chart) {
                chart.destroy();
            }
        });
        this.charts = {};
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DashboardManager;
}