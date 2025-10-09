/**
 * Task Manager for Task Management App
 * Handles all task-related operations
 */

class TaskManager {
    constructor(storage) {
        this.storage = storage;
        this.tasks = [];
        this.listeners = [];
        this.loadTasks();
    }

    /**
     * Load tasks from storage
     */
    loadTasks() {
        this.tasks = this.storage.getTasks();
        this.notifyListeners('tasksLoaded', this.tasks);
    }

    /**
     * Save tasks to storage
     */
    saveTasks() {
        const success = this.storage.saveTasks(this.tasks);
        if (success) {
            this.notifyListeners('tasksSaved', this.tasks);
        } else {
            this.notifyListeners('saveError', 'Failed to save tasks');
        }
        return success;
    }

    /**
     * Get all tasks
     * @returns {Array} Array of task objects
     */
    getAllTasks() {
        return [...this.tasks];
    }

    /**
     * Get task by ID
     * @param {string} taskId - ID of the task
     * @returns {Object|null} Task object or null if not found
     */
    getTask(taskId) {
        return this.tasks.find(task => task.id === taskId) || null;
    }

    /**
     * Add a new task
     * @param {Object} taskData - Task data
     * @returns {Object|null} Created task or null if failed
     */
    addTask(taskData) {
        try {
            const newTask = {
                id: this.generateId(),
                title: taskData.title || 'Untitled Task',
                description: taskData.description || '',
                category: taskData.category || 'other',
                priority: taskData.priority || 'medium',
                dueDate: taskData.dueDate || '',
                completed: false,
                subtasks: [],
                order: this.tasks.length,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };

            // Add subtasks if provided
            if (taskData.subtasks && Array.isArray(taskData.subtasks)) {
                newTask.subtasks = taskData.subtasks.map(subtask => ({
                    id: this.generateId(),
                    title: subtask.title || '',
                    completed: Boolean(subtask.completed)
                }));
            }

            this.tasks.push(newTask);
            this.saveTasks();
            this.notifyListeners('taskAdded', newTask);
            return newTask;
        } catch (error) {
            console.error('Error adding task:', error);
            this.notifyListeners('addError', 'Failed to add task');
            return null;
        }
    }

    /**
     * Update an existing task
     * @param {string} taskId - ID of the task to update
     * @param {Object} taskData - Updated task data
     * @returns {Object|null} Updated task or null if failed
     */
    updateTask(taskId, taskData) {
        try {
            const taskIndex = this.tasks.findIndex(task => task.id === taskId);
            if (taskIndex === -1) {
                this.notifyListeners('updateError', 'Task not found');
                return null;
            }

            const updatedTask = {
                ...this.tasks[taskIndex],
                ...taskData,
                updatedAt: new Date().toISOString()
            };

            // Update subtasks if provided
            if (taskData.subtasks && Array.isArray(taskData.subtasks)) {
                updatedTask.subtasks = taskData.subtasks.map(subtask => ({
                    id: subtask.id || this.generateId(),
                    title: subtask.title || '',
                    completed: Boolean(subtask.completed)
                }));
            }

            this.tasks[taskIndex] = updatedTask;
            this.saveTasks();
            this.notifyListeners('taskUpdated', updatedTask);
            return updatedTask;
        } catch (error) {
            console.error('Error updating task:', error);
            this.notifyListeners('updateError', 'Failed to update task');
            return null;
        }
    }

    /**
     * Delete a task
     * @param {string} taskId - ID of the task to delete
     * @returns {boolean} Success status
     */
    deleteTask(taskId) {
        try {
            const taskIndex = this.tasks.findIndex(task => task.id === taskId);
            if (taskIndex === -1) {
                this.notifyListeners('deleteError', 'Task not found');
                return false;
            }

            const deletedTask = this.tasks[taskIndex];
            this.tasks.splice(taskIndex, 1);
            this.saveTasks();
            this.notifyListeners('taskDeleted', deletedTask);
            return true;
        } catch (error) {
            console.error('Error deleting task:', error);
            this.notifyListeners('deleteError', 'Failed to delete task');
            return false;
        }
    }

    /**
     * Toggle task completion status
     * @param {string} taskId - ID of the task
     * @returns {Object|null} Updated task or null if failed
     */
    toggleTaskCompletion(taskId) {
        const task = this.getTask(taskId);
        if (!task) {
            this.notifyListeners('toggleError', 'Task not found');
            return null;
        }

        const updatedTask = this.updateTask(taskId, { completed: !task.completed });
        
        // Send a specific event for task completion toggle
        if (updatedTask) {
            this.notifyListeners('taskToggled', updatedTask);
        }
        
        return updatedTask;
    }

    /**
     * Toggle subtask completion status
     * @param {string} taskId - ID of the parent task
     * @param {string} subtaskId - ID of the subtask
     * @returns {Object|null} Updated task or null if failed
     */
    toggleSubtaskCompletion(taskId, subtaskId) {
        const task = this.getTask(taskId);
        if (!task) {
            this.notifyListeners('toggleError', 'Task not found');
            return null;
        }

        const subtaskIndex = task.subtasks.findIndex(subtask => subtask.id === subtaskId);
        if (subtaskIndex === -1) {
            this.notifyListeners('toggleError', 'Subtask not found');
            return null;
        }

        const updatedSubtasks = [...task.subtasks];
        updatedSubtasks[subtaskIndex] = {
            ...updatedSubtasks[subtaskIndex],
            completed: !updatedSubtasks[subtaskIndex].completed
        };

        return this.updateTask(taskId, { subtasks: updatedSubtasks });
    }

    /**
     * Reorder tasks
     * @param {Array} taskIds - Array of task IDs in new order
     * @returns {boolean} Success status
     */
    reorderTasks(taskIds) {
        try {
            // Create a map of tasks by ID for quick lookup
            const taskMap = {};
            this.tasks.forEach(task => {
                taskMap[task.id] = task;
            });

            // Reorder tasks based on the provided order
            const reorderedTasks = [];
            taskIds.forEach((taskId, index) => {
                if (taskMap[taskId]) {
                    taskMap[taskId].order = index;
                    reorderedTasks.push(taskMap[taskId]);
                }
            });

            // Add any tasks not in the order list
            this.tasks.forEach(task => {
                if (!taskIds.includes(task.id)) {
                    reorderedTasks.push(task);
                }
            });

            this.tasks = reorderedTasks;
            this.saveTasks();
            this.notifyListeners('tasksReordered', this.tasks);
            return true;
        } catch (error) {
            console.error('Error reordering tasks:', error);
            this.notifyListeners('reorderError', 'Failed to reorder tasks');
            return false;
        }
    }

    /**
     * Get task statistics
     * @returns {Object} Task statistics
     */
    getTaskStats() {
        const total = this.tasks.length;
        const completed = this.tasks.filter(task => task.completed).length;
        const pending = total - completed;
        
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const overdue = this.tasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate < today;
        }).length;

        const dueSoon = this.tasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            const threeDaysFromNow = new Date(today);
            threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
            return dueDate >= today && dueDate <= threeDaysFromNow;
        }).length;

        // Category breakdown
        const categories = {};
        this.tasks.forEach(task => {
            const category = task.category || 'other';
            categories[category] = (categories[category] || 0) + 1;
        });

        // Priority breakdown
        const priorities = {
            high: this.tasks.filter(task => task.priority === 'high').length,
            medium: this.tasks.filter(task => task.priority === 'medium').length,
            low: this.tasks.filter(task => task.priority === 'low').length
        };

        // Completion rate
        const completionRate = total > 0 ? (completed / total) * 100 : 0;

        return {
            total,
            completed,
            pending,
            overdue,
            dueSoon,
            categories,
            priorities,
            completionRate: Math.round(completionRate)
        };
    }

    /**
     * Get tasks by category
     * @param {string} category - Category name
     * @returns {Array} Array of tasks in the category
     */
    getTasksByCategory(category) {
        return this.tasks.filter(task => task.category === category);
    }

    /**
     * Get tasks by priority
     * @param {string} priority - Priority level
     * @returns {Array} Array of tasks with the priority
     */
    getTasksByPriority(priority) {
        return this.tasks.filter(task => task.priority === priority);
    }

    /**
     * Get completed tasks
     * @returns {Array} Array of completed tasks
     */
    getCompletedTasks() {
        return this.tasks.filter(task => task.completed);
    }

    /**
     * Get pending tasks
     * @returns {Array} Array of pending tasks
     */
    getPendingTasks() {
        return this.tasks.filter(task => !task.completed);
    }

    /**
     * Get overdue tasks
     * @returns {Array} Array of overdue tasks
     */
    getOverdueTasks() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        return this.tasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate < today;
        });
    }

    /**
     * Get tasks due soon (within 3 days)
     * @returns {Array} Array of tasks due soon
     */
    getTasksDueSoon() {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        
        const threeDaysFromNow = new Date(today);
        threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
        
        return this.tasks.filter(task => {
            if (task.completed || !task.dueDate) return false;
            const dueDate = new Date(task.dueDate);
            return dueDate >= today && dueDate <= threeDaysFromNow;
        });
    }

    /**
     * Search tasks
     * @param {string} query - Search query
     * @returns {Array} Array of matching tasks
     */
    searchTasks(query) {
        if (!query || query.trim() === '') {
            return [...this.tasks];
        }

        const searchTerm = query.toLowerCase().trim();
        
        return this.tasks.filter(task => {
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
                console.error('Error in event listener:', error);
            }
        });
    }

    /**
     * Generate a unique ID
     * @returns {string} Unique ID
     */
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TaskManager;
}