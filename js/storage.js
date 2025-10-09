/**
 * Local Storage Manager for Task Management App
 * Handles all data persistence operations
 */

class LocalStorageManager {
    constructor() {
        this.TASKS_KEY = 'taskManager_tasks';
        this.SETTINGS_KEY = 'taskManager_settings';
        this.CURRENT_VERSION = '1.0';
    }

    /**
     * Get all tasks from local storage
     * @returns {Array} Array of task objects
     */
    getTasks() {
        try {
            const tasks = localStorage.getItem(this.TASKS_KEY);
            return tasks ? JSON.parse(tasks) : [];
        } catch (error) {
            console.error('Error retrieving tasks:', error);
            return [];
        }
    }

    /**
     * Save all tasks to local storage
     * @param {Array} tasks - Array of task objects
     * @returns {boolean} Success status
     */
    saveTasks(tasks) {
        try {
            localStorage.setItem(this.TASKS_KEY, JSON.stringify(tasks));
            return true;
        } catch (error) {
            console.error('Error saving tasks:', error);
            return false;
        }
    }

    /**
     * Get a single task by ID
     * @param {string} taskId - ID of the task to retrieve
     * @returns {Object|null} Task object or null if not found
     */
    getTask(taskId) {
        const tasks = this.getTasks();
        return tasks.find(task => task.id === taskId) || null;
    }

    /**
     * Add a new task to local storage
     * @param {Object} task - Task object to add
     * @returns {boolean} Success status
     */
    addTask(task) {
        try {
            const tasks = this.getTasks();
            tasks.push(task);
            return this.saveTasks(tasks);
        } catch (error) {
            console.error('Error adding task:', error);
            return false;
        }
    }

    /**
     * Update an existing task
     * @param {string} taskId - ID of the task to update
     * @param {Object} updatedTask - Updated task object
     * @returns {boolean} Success status
     */
    updateTask(taskId, updatedTask) {
        try {
            const tasks = this.getTasks();
            const index = tasks.findIndex(task => task.id === taskId);
            
            if (index !== -1) {
                tasks[index] = { ...tasks[index], ...updatedTask, updatedAt: new Date().toISOString() };
                return this.saveTasks(tasks);
            }
            return false;
        } catch (error) {
            console.error('Error updating task:', error);
            return false;
        }
    }

    /**
     * Delete a task by ID
     * @param {string} taskId - ID of the task to delete
     * @returns {boolean} Success status
     */
    deleteTask(taskId) {
        try {
            const tasks = this.getTasks();
            const filteredTasks = tasks.filter(task => task.id !== taskId);
            return this.saveTasks(filteredTasks);
        } catch (error) {
            console.error('Error deleting task:', error);
            return false;
        }
    }

    /**
     * Reorder tasks based on new order
     * @param {Array} taskIds - Array of task IDs in new order
     * @returns {boolean} Success status
     */
    reorderTasks(taskIds) {
        try {
            const tasks = this.getTasks();
            const reorderedTasks = [];
            
            // Create a map of tasks by ID for quick lookup
            const taskMap = {};
            tasks.forEach(task => {
                taskMap[task.id] = task;
            });
            
            // Reorder tasks based on the provided order
            taskIds.forEach((taskId, index) => {
                if (taskMap[taskId]) {
                    taskMap[taskId].order = index;
                    reorderedTasks.push(taskMap[taskId]);
                }
            });
            
            // Add any tasks not in the order list (shouldn't happen, but just in case)
            tasks.forEach(task => {
                if (!taskIds.includes(task.id)) {
                    reorderedTasks.push(task);
                }
            });
            
            return this.saveTasks(reorderedTasks);
        } catch (error) {
            console.error('Error reordering tasks:', error);
            return false;
        }
    }

    /**
     * Get application settings
     * @returns {Object} Settings object
     */
    getSettings() {
        try {
            const settings = localStorage.getItem(this.SETTINGS_KEY);
            return settings ? JSON.parse(settings) : this.getDefaultSettings();
        } catch (error) {
            console.error('Error retrieving settings:', error);
            return this.getDefaultSettings();
        }
    }

    /**
     * Save application settings
     * @param {Object} settings - Settings object to save
     * @returns {boolean} Success status
     */
    saveSettings(settings) {
        try {
            localStorage.setItem(this.SETTINGS_KEY, JSON.stringify(settings));
            return true;
        } catch (error) {
            console.error('Error saving settings:', error);
            return false;
        }
    }

    /**
     * Get default settings
     * @returns {Object} Default settings object
     */
    getDefaultSettings() {
        return {
            theme: 'light',
            defaultCategory: 'personal',
            defaultPriority: 'medium',
            sortBy: 'order',
            sortOrder: 'asc',
            version: this.CURRENT_VERSION
        };
    }

    /**
     * Import tasks from JSON data
     * @param {string} jsonData - JSON string containing tasks
     * @returns {boolean} Success status
     */
    importTasks(jsonData) {
        try {
            const tasks = JSON.parse(jsonData);
            if (Array.isArray(tasks)) {
                // Validate and sanitize tasks
                const validTasks = tasks.filter(task => 
                    task.title && typeof task.title === 'string'
                ).map(task => this.sanitizeTask(task));
                
                return this.saveTasks(validTasks);
            }
            return false;
        } catch (error) {
            console.error('Error importing tasks:', error);
            return false;
        }
    }

    /**
     * Export tasks as JSON string
     * @returns {string} JSON string of tasks
     */
    exportTasks() {
        try {
            const tasks = this.getTasks();
            return JSON.stringify(tasks, null, 2);
        } catch (error) {
            console.error('Error exporting tasks:', error);
            return '[]';
        }
    }

    /**
     * Clear all data from local storage
     * @returns {boolean} Success status
     */
    clearAllData() {
        try {
            localStorage.removeItem(this.TASKS_KEY);
            localStorage.removeItem(this.SETTINGS_KEY);
            return true;
        } catch (error) {
            console.error('Error clearing data:', error);
            return false;
        }
    }

    /**
     * Get storage usage statistics
     * @returns {Object} Storage usage information
     */
    getStorageInfo() {
        try {
            const tasksData = localStorage.getItem(this.TASKS_KEY) || '';
            const settingsData = localStorage.getItem(this.SETTINGS_KEY) || '';
            
            return {
                tasksSize: this.formatBytes(tasksData.length),
                settingsSize: this.formatBytes(settingsData.length),
                totalSize: this.formatBytes(tasksData.length + settingsData.length),
                taskCount: this.getTasks().length
            };
        } catch (error) {
            console.error('Error getting storage info:', error);
            return {
                tasksSize: '0 B',
                settingsSize: '0 B',
                totalSize: '0 B',
                taskCount: 0
            };
        }
    }

    /**
     * Format bytes to human-readable format
     * @param {number} bytes - Number of bytes
     * @returns {string} Formatted string
     */
    formatBytes(bytes) {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }

    /**
     * Sanitize task data to ensure it meets requirements
     * @param {Object} task - Task object to sanitize
     * @returns {Object} Sanitized task object
     */
    sanitizeTask(task) {
        const now = new Date().toISOString();
        return {
            id: task.id || this.generateId(),
            title: task.title || 'Untitled Task',
            description: task.description || '',
            category: task.category || 'other',
            priority: task.priority || 'medium',
            dueDate: task.dueDate || '',
            completed: Boolean(task.completed),
            subtasks: Array.isArray(task.subtasks) ? task.subtasks.map(subtask => ({
                id: subtask.id || this.generateId(),
                title: subtask.title || '',
                completed: Boolean(subtask.completed)
            })) : [],
            order: typeof task.order === 'number' ? task.order : 0,
            createdAt: task.createdAt || now,
            updatedAt: task.updatedAt || now
        };
    }

    /**
     * Generate a unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    /**
     * Check if local storage is available
     * @returns {boolean} True if local storage is available
     */
    isStorageAvailable() {
        try {
            const test = 'test';
            localStorage.setItem(test, test);
            localStorage.removeItem(test);
            return true;
        } catch (e) {
            console.error('Local storage not available:', e);
            return false;
        }
    }
}

// Create a singleton instance
const storage = new LocalStorageManager();

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = LocalStorageManager;
}