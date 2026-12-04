/**
 * UI Manager for Task Management App
 * Handles UI manipulation and rendering
 */

class UIManager {
    constructor() {
        this.currentView = 'tasks';
        this.theme = 'light';
        this.draggedElement = null;
        this.init();
    }

    /**
     * Initialize UI components
     */
    init() {
        this.setupEventListeners();
        this.loadTheme();
        this.updateThemeToggle();
    }

    /**
     * Setup event listeners
     */
    setupEventListeners() {
        // Navigation
        document.querySelectorAll('[data-view]').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                this.switchView(link.dataset.view);
            });
        });

        // Theme toggle
        document.getElementById('themeToggle').addEventListener('click', () => {
            this.toggleTheme();
        });

        // Search
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.handleSearch(e.target.value);
            });
        }

        // Clear filters button
        const clearFiltersBtn = document.getElementById('clearFilters');
        if (clearFiltersBtn) {
            clearFiltersBtn.addEventListener('click', () => {
                this.clearFilters();
            });
        }

        // Task form
        const taskForm = document.getElementById('taskForm');
        if (taskForm) {
            taskForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleTaskFormSubmit();
            });
        }

        // Add subtask button
        const addSubtaskBtn = document.getElementById('addSubtaskBtn');
        if (addSubtaskBtn) {
            addSubtaskBtn.addEventListener('click', () => {
                this.addSubtaskField();
            });
        }

        // Save task button
        const saveTaskBtn = document.getElementById('saveTaskBtn');
        if (saveTaskBtn) {
            saveTaskBtn.addEventListener('click', () => {
                this.handleTaskFormSubmit();
            });
        }

        // Delete task button
        const deleteTaskBtn = document.getElementById('deleteTaskBtn');
        if (deleteTaskBtn) {
            deleteTaskBtn.addEventListener('click', () => {
                this.deleteCurrentTask();
            });
        }

        // Filter controls
        this.setupFilterListeners();

        // Sort control
        const sortOptions = document.getElementById('sortOptions');
        if (sortOptions) {
            sortOptions.addEventListener('change', (e) => {
                this.handleSortChange(e.target.value);
            });
        }

        // Modal events
        this.setupModalListeners();
    }

    /**
     * Setup filter event listeners
     */
    setupFilterListeners() {
        // Status filters
        document.querySelectorAll('input[name="statusFilter"]').forEach(radio => {
            radio.addEventListener('change', (e) => {
                this.handleFilterChange('status', e.target.value);
            });
        });

        // Priority filter
        const priorityFilter = document.getElementById('priorityFilter');
        if (priorityFilter) {
            priorityFilter.addEventListener('change', (e) => {
                this.handleFilterChange('priority', e.target.value);
            });
        }

        // Category filter
        const categoryFilter = document.getElementById('categoryFilter');
        if (categoryFilter) {
            categoryFilter.addEventListener('change', (e) => {
                this.handleFilterChange('category', e.target.value);
            });
        }
    }

    /**
     * Setup modal event listeners
     */
    setupModalListeners() {
        const taskModal = document.getElementById('taskModal');
        if (taskModal) {
            taskModal.addEventListener('hidden.bs.modal', () => {
                this.resetTaskForm();
            });
        }
    }

    /**
     * Switch between views
     * @param {string} view - View name ('tasks' or 'dashboard')
     */
    switchView(view) {
        // Update navigation
        document.querySelectorAll('[data-view]').forEach(link => {
            link.classList.remove('active');
        });
        document.querySelector(`[data-view="${view}"]`).classList.add('active');

        // Update view containers
        document.querySelectorAll('.view').forEach(viewContainer => {
            viewContainer.classList.add('d-none');
        });
        document.getElementById(`${view}View`).classList.remove('d-none');

        this.currentView = view;
        this.notifyListeners('viewChanged', view);
    }

    /**
     * Render tasks list
     * @param {Array} tasks - Array of tasks to render
     */
    renderTasks(tasks) {
        const tasksList = document.getElementById('tasksList');
        const emptyState = document.getElementById('emptyState');

        if (!tasksList) return;

        if (tasks.length === 0) {
            tasksList.innerHTML = '';
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');
        tasksList.innerHTML = tasks.map(task => this.createTaskHTML(task)).join('');

        // Add event listeners to task elements
        this.setupTaskEventListeners();
        
        // Re-setup filter listeners to ensure they work with the new content
        this.setupFilterListeners();
    }

    /**
     * Create HTML for a task
     * @param {Object} task - Task object
     * @returns {string} Task HTML
     */
    createTaskHTML(task) {
        const dueDateClass = this.getDueDateClass(task.dueDate, task.completed);
        const priorityClass = `priority-${task.priority}`;
        const categoryClass = `category-${task.category}`;
        const completedClass = task.completed ? 'completed' : '';
        const dueDateDisplay = this.formatDueDate(task.dueDate);

        return `
            <div class="card task-card ${priorityClass} ${completedClass}" data-task-id="${task.id}" draggable="true">
                <div class="card-body">
                    <div class="task-header">
                        <div class="d-flex align-items-center">
                            <div class="drag-handle me-2">
                                <i class="fas fa-grip-vertical"></i>
                            </div>
                            <div class="form-check me-3">
                                <input class="form-check-input task-checkbox" type="checkbox" 
                                    ${task.completed ? 'checked' : ''} data-task-id="${task.id}">
                            </div>
                            <h5 class="task-title mb-0">${this.escapeHtml(task.title)}</h5>
                        </div>
                        <div class="task-actions">
                            <button class="btn btn-sm btn-outline-primary edit-task" data-task-id="${task.id}">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="btn btn-sm btn-outline-danger delete-task" data-task-id="${task.id}">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                    
                    ${task.description ? `<p class="task-description">${this.escapeHtml(task.description)}</p>` : ''}
                    
                    <div class="task-meta">
                        <span class="badge category-badge ${categoryClass}">${task.category}</span>
                        <span class="badge priority-badge ${priorityClass}">${task.priority}</span>
                        ${task.dueDate ? `<span class="due-date ${dueDateClass}">
                            <i class="fas fa-calendar-alt me-1"></i>${dueDateDisplay}
                        </span>` : ''}
                    </div>
                    
                    ${task.subtasks && task.subtasks.length > 0 ? this.createSubtasksHTML(task.subtasks, task.id) : ''}
                </div>
            </div>
        `;
    }

    /**
     * Create HTML for subtasks
     * @param {Array} subtasks - Array of subtasks
     * @param {string} taskId - Parent task ID
     * @returns {string} Subtasks HTML
     */
    createSubtasksHTML(subtasks, taskId) {
        const completedCount = subtasks.filter(subtask => subtask.completed).length;
        const totalCount = subtasks.length;
        
        return `
            <div class="subtasks-container">
                <div class="d-flex justify-content-between align-items-center mb-2">
                    <small class="text-muted">Subtasks (${completedCount}/${totalCount})</small>
                    <div class="progress" style="height: 5px; width: 100px;">
                        <div class="progress-bar" style="width: ${(completedCount / totalCount) * 100}%"></div>
                    </div>
                </div>
                ${subtasks.map(subtask => `
                    <div class="subtask-item">
                        <div class="form-check">
                            <input class="form-check-input subtask-checkbox" type="checkbox" 
                                ${subtask.completed ? 'checked' : ''} 
                                data-task-id="${taskId}" data-subtask-id="${subtask.id}">
                            <label class="form-check-label subtask-text ${subtask.completed ? 'completed' : ''}">
                                ${this.escapeHtml(subtask.title)}
                            </label>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
    }

    /**
     * Setup event listeners for task elements
     */
    setupTaskEventListeners() {
        // Task checkboxes
        document.querySelectorAll('.task-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.toggleTaskCompletion(e.target.dataset.taskId);
            });
        });

        // Subtask checkboxes
        document.querySelectorAll('.subtask-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                this.toggleSubtaskCompletion(e.target.dataset.taskId, e.target.dataset.subtaskId);
            });
        });

        // Edit buttons
        document.querySelectorAll('.edit-task').forEach(button => {
            button.addEventListener('click', (e) => {
                this.editTask(e.currentTarget.dataset.taskId);
            });
        });

        // Delete buttons
        document.querySelectorAll('.delete-task').forEach(button => {
            button.addEventListener('click', (e) => {
                this.confirmDeleteTask(e.currentTarget.dataset.taskId);
            });
        });

        // Drag and drop
        this.setupDragAndDrop();
    }

    /**
     * Setup drag and drop functionality
     */
    setupDragAndDrop() {
        const taskCards = document.querySelectorAll('.task-card');
        
        taskCards.forEach(card => {
            card.addEventListener('dragstart', (e) => {
                this.draggedElement = e.currentTarget;
                e.currentTarget.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });

            card.addEventListener('dragend', (e) => {
                e.currentTarget.classList.remove('dragging');
            });

            card.addEventListener('dragover', (e) => {
                e.preventDefault();
                e.dataTransfer.dropEffect = 'move';
                
                const afterElement = this.getDragAfterElement(document.getElementById('tasksList'), e.clientY);
                if (afterElement == null) {
                    document.getElementById('tasksList').appendChild(this.draggedElement);
                } else {
                    document.getElementById('tasksList').insertBefore(this.draggedElement, afterElement);
                }
            });

            card.addEventListener('drop', (e) => {
                e.preventDefault();
                this.handleTaskReorder();
            });
        });
    }

    /**
     * Get the element after which to insert the dragged element
     * @param {HTMLElement} container - Container element
     * @param {number} y - Y coordinate
     * @returns {HTMLElement|null} Element after which to insert
     */
    getDragAfterElement(container, y) {
        const draggableElements = [...container.querySelectorAll('.task-card:not(.dragging)')];
        
        return draggableElements.reduce((closest, child) => {
            const box = child.getBoundingClientRect();
            const offset = y - box.top - box.height / 2;
            
            if (offset < 0 && offset > closest.offset) {
                return { offset: offset, element: child };
            } else {
                return closest;
            }
        }, { offset: Number.NEGATIVE_INFINITY }).element;
    }

    /**
     * Handle task reordering
     */
    handleTaskReorder() {
        const taskCards = document.querySelectorAll('.task-card');
        const taskIds = Array.from(taskCards).map(card => card.dataset.taskId);
        this.notifyListeners('tasksReordered', taskIds);
    }

    /**
     * Update task statistics
     * @param {Object} stats - Task statistics
     */
    updateTaskStats(stats) {
        const elements = {
            totalTasks: document.getElementById('totalTasks'),
            pendingTasks: document.getElementById('pendingTasks'),
            completedTasks: document.getElementById('completedTasks'),
            overdueTasks: document.getElementById('overdueTasks')
        };

        Object.keys(elements).forEach(key => {
            if (elements[key] && (stats[key] !== undefined || stats[key.replace('Tasks', '')] !== undefined)) {
                elements[key].textContent = stats[key] !== undefined ? stats[key] : stats[key.replace('Tasks', '')];
            }
        });
    }

    /**
     * Open task modal for adding/editing
     * @param {string|null} taskId - Task ID to edit, or null for new task
     */
    openTaskModal(taskId = null) {
        const modal = new bootstrap.Modal(document.getElementById('taskModal'));
        const modalTitle = document.getElementById('taskModalLabel');
        const deleteBtn = document.getElementById('deleteTaskBtn');

        if (taskId) {
            modalTitle.textContent = 'Edit Task';
            deleteBtn.style.display = 'block';
            this.loadTaskIntoForm(taskId);
        } else {
            modalTitle.textContent = 'Add New Task';
            deleteBtn.style.display = 'none';
            this.resetTaskForm();
        }

        modal.show();
    }

    /**
     * Load task data into form
     * @param {string} taskId - Task ID
     */
    loadTaskIntoForm(taskId) {
        const task = this.notifyListeners('getTask', taskId);
        if (!task) return;

        document.getElementById('taskId').value = task.id;
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        document.getElementById('taskCategory').value = task.category;
        document.getElementById('taskPriority').value = task.priority;
        document.getElementById('taskDueDate').value = task.dueDate;

        // Load subtasks
        const subtasksList = document.getElementById('subtasksList');
        subtasksList.innerHTML = '';
        
        if (task.subtasks && task.subtasks.length > 0) {
            task.subtasks.forEach(subtask => {
                this.addSubtaskField(subtask.title, subtask.completed);
            });
        }
    }

    /**
     * Reset task form
     */
    resetTaskForm() {
        document.getElementById('taskId').value = '';
        document.getElementById('taskForm').reset();
        document.getElementById('subtasksList').innerHTML = '';
    }

    /**
     * Add subtask field to form
     * @param {string} title - Subtask title (optional)
     * @param {boolean} completed - Whether subtask is completed (optional)
     */
    addSubtaskField(title = '', completed = false) {
        const subtasksList = document.getElementById('subtasksList');
        const subtaskId = this.generateId();
        
        const subtaskHTML = `
            <div class="input-group mb-2 subtask-field" data-subtask-id="${subtaskId}">
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" ${completed ? 'checked' : ''}>
                </div>
                <input type="text" class="form-control subtask-input" value="${this.escapeHtml(title)}" 
                    placeholder="Enter subtask...">
                <button class="btn btn-outline-danger remove-subtask" type="button">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = subtaskHTML;
        const subtaskField = tempDiv.firstElementChild;
        
        subtasksList.appendChild(subtaskField);
        
        // Add event listener to remove button
        subtaskField.querySelector('.remove-subtask').addEventListener('click', () => {
            subtaskField.remove();
        });
    }

    /**
     * Get task data from form
     * @returns {Object} Task data
     */
    getTaskDataFromForm() {
        const taskId = document.getElementById('taskId').value;
        const subtasks = [];
        
        document.querySelectorAll('.subtask-field').forEach(field => {
            const checkbox = field.querySelector('input[type="checkbox"]');
            const input = field.querySelector('.subtask-input');
            
            if (input.value.trim()) {
                subtasks.push({
                    id: field.dataset.subtaskId,
                    title: input.value.trim(),
                    completed: checkbox.checked
                });
            }
        });
        
        return {
            id: taskId || null,
            title: document.getElementById('taskTitle').value.trim(),
            description: document.getElementById('taskDescription').value.trim(),
            category: document.getElementById('taskCategory').value,
            priority: document.getElementById('taskPriority').value,
            dueDate: document.getElementById('taskDueDate').value,
            subtasks
        };
    }

    /**
     * Handle task form submission
     */
    handleTaskFormSubmit() {
        const taskData = this.getTaskDataFromForm();
        
        if (!taskData.title) {
            this.showError('Task title is required');
            return;
        }
        
        if (taskData.id) {
            this.notifyListeners('updateTask', taskData);
        } else {
            this.notifyListeners('addTask', taskData);
        }
        
        bootstrap.Modal.getInstance(document.getElementById('taskModal')).hide();
    }

    /**
     * Handle search
     * @param {string} query - Search query
     */
    handleSearch(query) {
        this.notifyListeners('search', query);
    }

    /**
     * Handle filter change
     * @param {string} filterType - Type of filter
     * @param {string} value - Filter value
     */
    handleFilterChange(filterType, value) {
        this.notifyListeners('filterChange', { filterType, value });
    }

    /**
     * Handle sort change
     * @param {string} value - Sort value
     */
    handleSortChange(value) {
        const [sortBy, sortOrder] = value.split('-');
        this.notifyListeners('sortChange', { sortBy, sortOrder });
    }

    /**
     * Clear all filters
     */
    clearFilters() {
        document.getElementById('statusAll').checked = true;
        document.getElementById('priorityFilter').value = 'all';
        document.getElementById('categoryFilter').value = 'all';
        document.getElementById('searchInput').value = '';
        document.getElementById('sortOptions').value = 'order';
        
        this.notifyListeners('clearFilters', {});
    }

    /**
     * Toggle task completion
     * @param {string} taskId - Task ID
     */
    toggleTaskCompletion(taskId) {
        this.notifyListeners('toggleTaskCompletion', taskId);
    }

    /**
     * Toggle subtask completion
     * @param {string} taskId - Task ID
     * @param {string} subtaskId - Subtask ID
     */
    toggleSubtaskCompletion(taskId, subtaskId) {
        this.notifyListeners('toggleSubtaskCompletion', { taskId, subtaskId });
    }

    /**
     * Edit task
     * @param {string} taskId - Task ID
     */
    editTask(taskId) {
        this.openTaskModal(taskId);
    }

    /**
     * Confirm delete task
     * @param {string} taskId - Task ID
     */
    confirmDeleteTask(taskId) {
        const modal = new bootstrap.Modal(document.getElementById('confirmModal'));
        const message = document.getElementById('confirmMessage');
        const confirmBtn = document.getElementById('confirmActionBtn');
        
        message.textContent = 'Are you sure you want to delete this task? This action cannot be undone.';
        
        confirmBtn.onclick = () => {
            this.notifyListeners('deleteTask', taskId);
            bootstrap.Modal.getInstance(document.getElementById('confirmModal')).hide();
        };
        
        modal.show();
    }

    /**
     * Delete current task in modal
     */
    deleteCurrentTask() {
        const taskId = document.getElementById('taskId').value;
        if (taskId) {
            this.confirmDeleteTask(taskId);
        }
    }

    /**
     * Toggle theme
     */
    toggleTheme() {
        this.theme = this.theme === 'light' ? 'dark' : 'light';
        this.applyTheme();
        this.saveTheme();
        this.updateThemeToggle();
    }

    /**
     * Apply theme
     */
    applyTheme() {
        document.documentElement.setAttribute('data-theme', this.theme);
    }

    /**
     * Load theme from local storage
     */
    loadTheme() {
        const savedTheme = localStorage.getItem('taskManager_theme') || 'light';
        this.theme = savedTheme;
        this.applyTheme();
    }

    /**
     * Save theme to local storage
     */
    saveTheme() {
        localStorage.setItem('taskManager_theme', this.theme);
    }

    /**
     * Update theme toggle button
     */
    updateThemeToggle() {
        const themeToggle = document.getElementById('themeToggle');
        const icon = themeToggle.querySelector('i');
        
        if (this.theme === 'dark') {
            icon.classList.remove('fa-moon');
            icon.classList.add('fa-sun');
        } else {
            icon.classList.remove('fa-sun');
            icon.classList.add('fa-moon');
        }
    }

    /**
     * Get due date class
     * @param {string} dueDate - Due date string
     * @param {boolean} completed - Whether task is completed
     * @returns {string} CSS class
     */
    getDueDateClass(dueDate, completed) {
        if (!dueDate || completed) return '';
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(dueDate);
        due.setHours(0, 0, 0, 0);
        
        if (due < today) return 'overdue';
        if (due.getTime() === today.getTime()) return 'due-soon';
        
        const threeDaysFromNow = new Date(today);
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
        
        if (due <= threeDaysFromNow) return 'due-soon';
        
        return 'upcoming';
    }

    /**
     * Format due date for display
     * @param {string} dueDate - Due date string
     * @returns {string} Formatted date
     */
    formatDueDate(dueDate) {
        if (!dueDate) return '';
        
        const date = new Date(dueDate);
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const due = new Date(date);
        due.setHours(0, 0, 0, 0);
        
        if (due.getTime() === today.getTime()) {
            return 'Today';
        }
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        if (due.getTime() === tomorrow.getTime()) {
            return 'Tomorrow';
        }
        
        return date.toLocaleDateString('en-US', {
            month: 'short',
            day: 'numeric',
            year: date.getFullYear() !== today.getFullYear() ? 'numeric' : undefined
        });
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
     * Show error message
     * @param {string} message - Error message
     */
    showError(message) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = 'toast align-items-center text-white bg-danger border-0';
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        toast.addEventListener('hidden.bs.toast', () => {
            document.body.removeChild(toast);
        });
    }

    /**
     * Show success message
     * @param {string} message - Success message
     */
    showSuccess(message) {
        // Create toast notification
        const toast = document.createElement('div');
        toast.className = 'toast align-items-center text-white bg-success border-0';
        toast.setAttribute('role', 'alert');
        toast.innerHTML = `
            <div class="d-flex">
                <div class="toast-body">
                    ${message}
                </div>
                <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
            </div>
        `;
        
        document.body.appendChild(toast);
        const bsToast = new bootstrap.Toast(toast);
        bsToast.show();
        
        toast.addEventListener('hidden.bs.toast', () => {
            document.body.removeChild(toast);
        });
    }

    /**
     * Generate a unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Add event listener
     * @param {Function} listener - Event listener function
     */
    addListener(listener) {
        if (!this.listeners) {
            this.listeners = [];
        }
        this.listeners.push(listener);
    }

    /**
     * Remove event listener
     * @param {Function} listener - Event listener function to remove
     */
    removeListener(listener) {
        if (!this.listeners) return;
        
        const index = this.listeners.indexOf(listener);
        if (index !== -1) {
            this.listeners.splice(index, 1);
        }
    }

    /**
     * Notify all listeners of an event
     * @param {string} eventType - Type of event
     * @param {*} data - Event data
     */
    notifyListeners(eventType, data) {
        if (!this.listeners) return;
        
        this.listeners.forEach(listener => {
            try {
                listener(eventType, data);
            } catch (error) {
                console.error('Error in UI event listener:', error);
            }
        });
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = UIManager;
}