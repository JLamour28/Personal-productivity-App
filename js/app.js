/**
 * Main Application Controller for Task Management App
 * Coordinates all components and handles application logic
 */

class TaskApp {
    constructor() {
        this.storage = new LocalStorageManager();
        this.taskManager = new TaskManager(this.storage);
        this.filterEngine = new FilterEngine();
        this.uiManager = new UIManager();
        this.dashboardManager = new DashboardManager();
        
        this.currentTaskId = null;
        this.init();
    }

    /**
     * Initialize the application
     */
    init() {
        this.setupEventListeners();
        this.loadInitialData();
        this.renderTasks();
        this.updateStatistics();
        
        // Check if we should show dashboard by default
        const settings = this.storage.getSettings();
        if (settings.defaultView === 'dashboard') {
            this.uiManager.switchView('dashboard');
        }
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Task manager events
        this.taskManager.addListener((eventType, data) => {
            this.handleTaskManagerEvent(eventType, data);
        });

        // Filter engine events
        this.filterEngine.addListener((eventType, data) => {
            this.handleFilterEngineEvent(eventType, data);
        });

        // UI manager events
        this.uiManager.addListener((eventType, data) => {
            this.handleUIEvent(eventType, data);
        });

        // Window events
        window.addEventListener('beforeunload', () => {
            this.saveCurrentState();
        });

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            this.handleKeyboardShortcuts(e);
        });
    }

    /**
     * Load initial data
     */
    loadInitialData() {
        // Load filters from storage
        this.filterEngine.loadFilters(this.storage);
        
        // Apply current filters to UI
        this.applyFiltersToUI();
    }

    /**
     * Apply current filters to UI
     */
    applyFiltersToUI() {
        const filters = this.filterEngine.getCurrentFilters();
        const sort = this.filterEngine.getCurrentSort();
        
        // Apply status filter
        const statusRadio = document.querySelector(`input[name="statusFilter"][value="${filters.status}"]`);
        if (statusRadio) statusRadio.checked = true;
        
        // Apply priority filter
        const priorityFilter = document.getElementById('priorityFilter');
        if (priorityFilter) priorityFilter.value = filters.priority;
        
        // Apply category filter
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) categoryFilter.value = filters.category;
        
        // Apply search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) searchInput.value = filters.search;
        
        // Apply sort
        const sortOptions = document.getElementById('sortOptions');
        if (sortOptions) sortOptions.value = `${sort.sortBy}-${sort.sortOrder}`;
    }

    /**
     * Handle task manager events
     * @param {string} eventType - Event type
     * @param {*} data - Event data
     */
    handleTaskManagerEvent(eventType, data) {
        switch (eventType) {
            case 'tasksLoaded':
            case 'tasksSaved':
            case 'taskAdded':
            case 'taskUpdated':
            case 'taskDeleted':
            case 'tasksReordered':
                this.renderTasks();
                this.updateStatistics();
                this.updateDashboard();
                break;
            case 'taskToggled':
                // Ensure UI re-renders when task is toggled
                this.renderTasks();
                this.updateStatistics();
                this.updateDashboard();
                break;
            case 'addError':
                this.uiManager.showError('Failed to add task');
                break;
            case 'updateError':
                this.uiManager.showError('Failed to update task');
                break;
            case 'deleteError':
                this.uiManager.showError('Failed to delete task');
                break;
            case 'toggleError':
                this.uiManager.showError('Failed to toggle task completion');
                break;
            case 'reorderError':
                this.uiManager.showError('Failed to reorder tasks');
                break;
        }
    }

    /**
     * Handle filter engine events
     * @param {string} eventType - Event type
     * @param {*} data - Event data
     */
    handleFilterEngineEvent(eventType, data) {
        switch (eventType) {
            case 'filterChanged':
            case 'sortChanged':
            case 'filtersCleared':
                this.renderTasks();
                this.saveCurrentState();
                break;
            case 'filtersLoaded':
                this.applyFiltersToUI();
                this.renderTasks();
                break;
        }
    }

    /**
     * Handle UI events
     * @param {string} eventType - Event type
     * @param {*} data - Event data
     */
    handleUIEvent(eventType, data) {
        switch (eventType) {
            case 'viewChanged':
                if (data === 'dashboard') {
                    this.updateDashboard();
                }
                break;
            case 'addTask':
                this.addTask(data);
                break;
            case 'updateTask':
                this.updateTask(data);
                break;
            case 'deleteTask':
                this.deleteTask(data);
                break;
            case 'toggleTaskCompletion':
                this.toggleTaskCompletion(data);
                break;
            case 'toggleSubtaskCompletion':
                this.toggleSubtaskCompletion(data);
                break;
            case 'tasksReordered':
                this.reorderTasks(data);
                break;
            case 'search':
                this.filterEngine.updateFilter('search', data);
                break;
            case 'filterChange':
                this.filterEngine.updateFilter(data.filterType, data.value);
                break;
            case 'sortChange':
                this.filterEngine.updateSort(data.sortBy, data.sortOrder);
                break;
            case 'clearFilters':
                this.filterEngine.clearAllFilters();
                this.applyFiltersToUI();
                break;
            case 'getTask':
                return this.taskManager.getTask(data);
        }
    }

    /**
     * Render tasks
     */
    renderTasks() {
        const tasks = this.taskManager.getAllTasks();
        const filteredTasks = this.filterEngine.applyFilters(tasks);
        this.uiManager.renderTasks(filteredTasks);
    }

    /**
     * Update statistics
     */
    updateStatistics() {
        const stats = this.taskManager.getTaskStats();
        this.uiManager.updateTaskStats(stats);
    }

    /**
     * Update dashboard
     */
    updateDashboard() {
        const tasks = this.taskManager.getAllTasks();
        this.dashboardManager.updateDashboard(tasks);
        this.dashboardManager.updateInsights(tasks);
    }

    /**
     * Add a new task
     * @param {Object} taskData - Task data
     */
    addTask(taskData) {
        const newTask = this.taskManager.addTask(taskData);
        if (newTask) {
            this.uiManager.showSuccess('Task added successfully');
        }
    }

    /**
     * Update an existing task
     * @param {Object} taskData - Updated task data
     */
    updateTask(taskData) {
        const updatedTask = this.taskManager.updateTask(taskData.id, taskData);
        if (updatedTask) {
            this.uiManager.showSuccess('Task updated successfully');
        }
    }

    /**
     * Delete a task
     * @param {string} taskId - Task ID
     */
    deleteTask(taskId) {
        const success = this.taskManager.deleteTask(taskId);
        if (success) {
            this.uiManager.showSuccess('Task deleted successfully');
        }
    }

    /**
     * Toggle task completion
     * @param {string} taskId - Task ID
     */
    toggleTaskCompletion(taskId) {
        const updatedTask = this.taskManager.toggleTaskCompletion(taskId);
        if (updatedTask) {
            const message = updatedTask.completed ? 'Task marked as completed' : 'Task marked as pending';
            this.uiManager.showSuccess(message);
            
            // Force a re-render to ensure the filter is applied correctly
            this.renderTasks();
        }
    }

    /**
     * Toggle subtask completion
     * @param {Object} data - Task and subtask IDs
     */
    toggleSubtaskCompletion(data) {
        const updatedTask = this.taskManager.toggleSubtaskCompletion(data.taskId, data.subtaskId);
        if (updatedTask) {
            this.uiManager.showSuccess('Subtask updated');
        }
    }

    /**
     * Reorder tasks
     * @param {Array} taskIds - Array of task IDs in new order
     */
    reorderTasks(taskIds) {
        const success = this.taskManager.reorderTasks(taskIds);
        if (success) {
            this.uiManager.showSuccess('Tasks reordered');
        }
    }

    /**
     * Save current state to storage
     */
    saveCurrentState() {
        this.filterEngine.saveFilters(this.storage);
    }

    /**
     * Handle keyboard shortcuts
     * @param {KeyboardEvent} e - Keyboard event
     */
    handleKeyboardShortcuts(e) {
        // Ctrl/Cmd + N: New task
        if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
            e.preventDefault();
            this.uiManager.openTaskModal();
        }
        
        // Ctrl/Cmd + F: Focus search
        if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
            e.preventDefault();
            const searchInput = document.getElementById('searchInput');
            if (searchInput) searchInput.focus();
        }
        
        // Escape: Close modals
        if (e.key === 'Escape') {
            const modals = document.querySelectorAll('.modal.show');
            modals.forEach(modal => {
                const bsModal = bootstrap.Modal.getInstance(modal);
                if (bsModal) bsModal.hide();
            });
        }
    }

    /**
     * Export tasks
     * @returns {string} JSON string of tasks
     */
    exportTasks() {
        return this.storage.exportTasks();
    }

    /**
     * Import tasks
     * @param {string} jsonData - JSON string of tasks
     * @returns {boolean} Success status
     */
    importTasks(jsonData) {
        const success = this.storage.importTasks(jsonData);
        if (success) {
            this.taskManager.loadTasks();
            this.renderTasks();
            this.updateStatistics();
            this.updateDashboard();
            this.uiManager.showSuccess('Tasks imported successfully');
        } else {
            this.uiManager.showError('Failed to import tasks');
        }
        return success;
    }

    /**
     * Get app information
     * @returns {Object} App information
     */
    getAppInfo() {
        const stats = this.taskManager.getTaskStats();
        const storageInfo = this.storage.getStorageInfo();
        
        return {
            version: '1.0.0',
            name: 'Personal Productivity Task Manager',
            statistics: stats,
            storage: storageInfo,
            features: [
                'Task management with categories and priorities',
                'Subtasks support',
                'Drag and drop reordering',
                'Search and filtering',
                'Dashboard with statistics',
                'Dark/light theme',
                'Local storage persistence',
                'Responsive design'
            ]
        };
    }

    /**
     * Reset application data
     * @returns {boolean} Success status
     */
    resetApp() {
        if (confirm('Are you sure you want to reset all data? This action cannot be undone.')) {
            const success = this.storage.clearAllData();
            if (success) {
                this.taskManager.loadTasks();
                this.filterEngine.clearAllFilters();
                this.renderTasks();
                this.updateStatistics();
                this.updateDashboard();
                this.uiManager.showSuccess('All data has been reset');
            } else {
                this.uiManager.showError('Failed to reset data');
            }
            return success;
        }
        return false;
    }

    /**
     * Show about dialog
     */
    showAbout() {
        const appInfo = this.getAppInfo();
        const modal = document.createElement('div');
        modal.className = 'modal fade';
        modal.innerHTML = `
            <div class="modal-dialog">
                <div class="modal-content">
                    <div class="modal-header">
                        <h5 class="modal-title">About ${appInfo.name}</h5>
                        <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                    </div>
                    <div class="modal-body">
                        <h6>Version ${appInfo.version}</h6>
                        <p>A simple but powerful task management application to help you stay organized and productive.</p>
                        
                        <h6>Features</h6>
                        <ul>
                            ${appInfo.features.map(feature => `<li>${feature}</li>`).join('')}
                        </ul>
                        
                        <h6>Statistics</h6>
                        <ul>
                            <li>Total Tasks: ${appInfo.statistics.total}</li>
                            <li>Completed: ${appInfo.statistics.completed}</li>
                            <li>Pending: ${appInfo.statistics.pending}</li>
                            <li>Completion Rate: ${appInfo.statistics.completionRate}%</li>
                        </ul>
                        
                        <h6>Storage</h6>
                        <p>Total storage used: ${appInfo.storage.totalSize}</p>
                    </div>
                    <div class="modal-footer">
                        <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                    </div>
                </div>
            </div>
        `;
        
        document.body.appendChild(modal);
        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
        
        modal.addEventListener('hidden.bs.modal', () => {
            document.body.removeChild(modal);
        });
    }
}

// Initialize the application when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TaskApp();
    
    // Expose some functions for inline event handlers
    window.app.toggleTaskCompletion = (taskId) => {
        window.app.toggleTaskCompletion(taskId);
    };
    
    // Add global error handler
    window.addEventListener('error', (e) => {
        console.error('Application error:', e.error);
    });
    
    // Add unhandled promise rejection handler
    window.addEventListener('unhandledrejection', (e) => {
        console.error('Unhandled promise rejection:', e.reason);
    });
});

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskApp;
}