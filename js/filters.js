/**
 * Filter Engine for Task Management App
 * Handles filtering and sorting of tasks
 */

class FilterEngine {
    constructor() {
        this.currentFilters = {
            status: 'all',       // 'all', 'pending', 'completed'
            priority: 'all',     // 'all', 'high', 'medium', 'low'
            category: 'all',     // 'all', 'work', 'personal', 'shopping', 'health', 'other'
            search: '',          // Search query string
            dueDate: 'all'       // 'all', 'overdue', 'today', 'week', 'month'
        };
        
        this.currentSort = {
            sortBy: 'order',     // 'order', 'dueDate', 'priority', 'title', 'createdAt'
            sortOrder: 'asc'     // 'asc', 'desc'
        };
        
        this.listeners = [];
    }

    /**
     * Apply filters and sort to tasks
     * @param {Array} tasks - Array of tasks to filter
     * @returns {Array} Filtered and sorted tasks
     */
    applyFilters(tasks) {
        let filteredTasks = [...tasks];
        
        // Apply status filter
        filteredTasks = this.filterByStatus(filteredTasks, this.currentFilters.status);
        
        // Apply priority filter
        filteredTasks = this.filterByPriority(filteredTasks, this.currentFilters.priority);
        
        // Apply category filter
        filteredTasks = this.filterByCategory(filteredTasks, this.currentFilters.category);
        
        // Apply search filter
        if (this.currentFilters.search) {
            filteredTasks = this.filterBySearch(filteredTasks, this.currentFilters.search);
        }
        
        // Apply due date filter
        filteredTasks = this.filterByDueDate(filteredTasks, this.currentFilters.dueDate);
        
        // Apply sorting
        filteredTasks = this.sortTasks(filteredTasks, this.currentSort.sortBy, this.currentSort.sortOrder);
        
        return filteredTasks;
    }

    /**
     * Filter tasks by status
     * @param {Array} tasks - Array of tasks
     * @param {string} status - Status filter
     * @returns {Array} Filtered tasks
     */
    filterByStatus(tasks, status) {
        if (status === 'all') {
            return tasks;
        }
        
        return tasks.filter(task => {
            if (status === 'pending') {
                return !task.completed;
            } else if (status === 'completed') {
                return task.completed;
            }
            return true;
        });
    }

    /**
     * Filter tasks by priority
     * @param {Array} tasks - Array of tasks
     * @param {string} priority - Priority filter
     * @returns {Array} Filtered tasks
     */
    filterByPriority(tasks, priority) {
        if (priority === 'all') {
            return tasks;
        }
        
        return tasks.filter(task => task.priority === priority);
    }

    /**
     * Filter tasks by category
     * @param {Array} tasks - Array of tasks
     * @param {string} category - Category filter
     * @returns {Array} Filtered tasks
     */
    filterByCategory(tasks, category) {
        if (category === 'all') {
            return tasks;
        }
        
        return tasks.filter(task => task.category === category);
    }

    /**
     * Filter tasks by search query
     * @param {Array} tasks - Array of tasks
     * @param {string} query - Search query
     * @returns {Array} Filtered tasks
     */
    filterBySearch(tasks, query) {
        if (!query || query.trim() === '') {
            return tasks;
        }
        
        const searchTerm = query.toLowerCase().trim();
        
        return tasks.filter(task => {
            // Search in title
            if (task.title.toLowerCase().includes(searchTerm)) {
                return true;
            }
            
            // Search in description
            if (task.description && task.description.toLowerCase().includes(searchTerm)) {
                return true;
            }
            
            // Search in category
            if (task.category && task.category.toLowerCase().includes(searchTerm)) {
                return true;
            }
            
            // Search in subtasks
            if (task.subtasks && task.subtasks.some(subtask => 
                subtask.title && subtask.title.toLowerCase().includes(searchTerm)
            )) {
                return true;
            }
            
            return false;
        });
    }

    /**
     * Filter tasks by due date
     * @param {Array} tasks - Array of tasks
     * @param {string} dueDateFilter - Due date filter
     * @returns {Array} Filtered tasks
     */
    filterByDueDate(tasks, dueDateFilter) {
        if (dueDateFilter === 'all') {
            return tasks;
        }
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        const weekFromNow = new Date(today);
        weekFromNow.setDate(weekFromNow.getDate() + 7);
        
        const monthFromNow = new Date(today);
        monthFromNow.setMonth(monthFromNow.getMonth() + 1);
        
        return tasks.filter(task => {
            if (!task.dueDate) {
                return false;
            }
            
            const dueDate = new Date(task.dueDate);
            dueDate.setHours(0, 0, 0, 0);
            
            switch (dueDateFilter) {
                case 'overdue':
                    return dueDate < today && !task.completed;
                case 'today':
                    return dueDate.getTime() === today.getTime();
                case 'tomorrow':
                    return dueDate.getTime() === tomorrow.getTime();
                case 'week':
                    return dueDate >= today && dueDate <= weekFromNow;
                case 'month':
                    return dueDate >= today && dueDate <= monthFromNow;
                default:
                    return true;
            }
        });
    }

    /**
     * Sort tasks
     * @param {Array} tasks - Array of tasks
     * @param {string} sortBy - Sort field
     * @param {string} sortOrder - Sort order
     * @returns {Array} Sorted tasks
     */
    sortTasks(tasks, sortBy, sortOrder) {
        const sortedTasks = [...tasks];
        
        sortedTasks.sort((a, b) => {
            let valueA, valueB;
            
            switch (sortBy) {
                case 'order':
                    valueA = a.order || 0;
                    valueB = b.order || 0;
                    break;
                case 'dueDate':
                    // Handle empty due dates
                    if (!a.dueDate && !b.dueDate) return 0;
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;
                    valueA = new Date(a.dueDate);
                    valueB = new Date(b.dueDate);
                    break;
                case 'priority':
                    // Custom priority order: high > medium > low
                    const priorityOrder = { high: 3, medium: 2, low: 1 };
                    valueA = priorityOrder[a.priority] || 0;
                    valueB = priorityOrder[b.priority] || 0;
                    break;
                case 'title':
                    valueA = a.title.toLowerCase();
                    valueB = b.title.toLowerCase();
                    break;
                case 'createdAt':
                    valueA = new Date(a.createdAt);
                    valueB = new Date(b.createdAt);
                    break;
                default:
                    valueA = a.order || 0;
                    valueB = b.order || 0;
            }
            
            // Compare values
            if (valueA < valueB) {
                return sortOrder === 'asc' ? -1 : 1;
            }
            if (valueA > valueB) {
                return sortOrder === 'asc' ? 1 : -1;
            }
            return 0;
        });
        
        return sortedTasks;
    }

    /**
     * Update filter
     * @param {string} filterType - Type of filter
     * @param {string} value - Filter value
     */
    updateFilter(filterType, value) {
        if (this.currentFilters.hasOwnProperty(filterType)) {
            this.currentFilters[filterType] = value;
            this.notifyListeners('filterChanged', { filterType, value });
        }
    }

    /**
     * Update sort
     * @param {string} sortBy - Sort field
     * @param {string} sortOrder - Sort order
     */
    updateSort(sortBy, sortOrder) {
        this.currentSort.sortBy = sortBy;
        this.currentSort.sortOrder = sortOrder;
        this.notifyListeners('sortChanged', { sortBy, sortOrder });
    }

    /**
     * Clear all filters
     */
    clearAllFilters() {
        this.currentFilters = {
            status: 'all',
            priority: 'all',
            category: 'all',
            search: '',
            dueDate: 'all'
        };
        
        this.currentSort = {
            sortBy: 'order',
            sortOrder: 'asc'
        };
        
        this.notifyListeners('filtersCleared', {});
    }

    /**
     * Get current filters
     * @returns {Object} Current filters
     */
    getCurrentFilters() {
        return { ...this.currentFilters };
    }

    /**
     * Get current sort
     * @returns {Object} Current sort
     */
    getCurrentSort() {
        return { ...this.currentSort };
    }

    /**
     * Check if any filters are active
     * @returns {boolean} True if filters are active
     */
    hasActiveFilters() {
        return this.currentFilters.status !== 'all' ||
               this.currentFilters.priority !== 'all' ||
               this.currentFilters.category !== 'all' ||
               this.currentFilters.search !== '' ||
               this.currentFilters.dueDate !== 'all';
    }

    /**
     * Get filter summary
     * @returns {string} Summary of active filters
     */
    getFilterSummary() {
        const activeFilters = [];
        
        if (this.currentFilters.status !== 'all') {
            activeFilters.push(`Status: ${this.currentFilters.status}`);
        }
        
        if (this.currentFilters.priority !== 'all') {
            activeFilters.push(`Priority: ${this.currentFilters.priority}`);
        }
        
        if (this.currentFilters.category !== 'all') {
            activeFilters.push(`Category: ${this.currentFilters.category}`);
        }
        
        if (this.currentFilters.search) {
            activeFilters.push(`Search: "${this.currentFilters.search}"`);
        }
        
        if (this.currentFilters.dueDate !== 'all') {
            activeFilters.push(`Due: ${this.currentFilters.dueDate}`);
        }
        
        if (this.currentSort.sortBy !== 'order') {
            activeFilters.push(`Sort: ${this.currentSort.sortBy} (${this.currentSort.sortOrder})`);
        }
        
        return activeFilters.length > 0 ? activeFilters.join(', ') : 'No filters applied';
    }

    /**
     * Save filters to local storage
     * @param {Object} storage - Storage manager instance
     */
    saveFilters(storage) {
        const settings = storage.getSettings();
        settings.filters = this.currentFilters;
        settings.sort = this.currentSort;
        storage.saveSettings(settings);
    }

    /**
     * Load filters from local storage
     * @param {Object} storage - Storage manager instance
     */
    loadFilters(storage) {
        const settings = storage.getSettings();
        
        if (settings.filters) {
            this.currentFilters = { ...this.currentFilters, ...settings.filters };
        }
        
        if (settings.sort) {
            this.currentSort = { ...this.currentSort, ...settings.sort };
        }
        
        this.notifyListeners('filtersLoaded', {
            filters: this.currentFilters,
            sort: this.currentSort
        });
    }

    /**
     * Add event listener
     * @param {Function} listener - Event listener function
     */
    addListener(listener) {
        this.listeners.push(listener);
    }

    /**
     * Remove event listener
     * @param {Function} listener - Event listener function to remove
     */
    removeListener(listener) {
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
        this.listeners.forEach(listener => {
            try {
                listener(eventType, data);
            } catch (error) {
                console.error('Error in filter event listener:', error);
            }
        });
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = FilterEngine;
}