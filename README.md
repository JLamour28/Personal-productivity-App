# Personal Productivity Task Manager

A simple but powerful task management web application to help you stay organized and productive. Built with vanilla JavaScript, Bootstrap, and local storage for data persistence.

## Features

- ✅ **Task Management**: Create, edit, delete, and complete tasks
- 📂 **Categories**: Organize tasks by Work, Personal, Shopping, Health, and Other
- 🚨 **Priorities**: Set task priorities as High, Medium, or Low
- 📅 **Due Dates**: Set and track due dates with visual indicators
- 📝 **Subtasks**: Break down complex tasks into smaller subtasks
- 🔍 **Search**: Find tasks quickly with the search functionality
- 🎯 **Filtering & Sorting**: Filter by status, priority, category, and due date
- 🔄 **Drag & Drop**: Reorder tasks with drag and drop
- 📊 **Dashboard**: Visualize your productivity with charts and statistics
- 🌙 **Dark/Light Theme**: Toggle between light and dark themes
- 📱 **Responsive Design**: Works seamlessly on desktop and mobile devices
- 💾 **Local Storage**: All data is stored locally in your browser
- ⌨️ **Keyboard Shortcuts**: Use shortcuts for quick actions

## Demo

[Live Demo Link](https://jlamour28.github.io/Personal-productivity-App/) (Replace with your actual demo link)

## Getting Started

### Prerequisites

- A modern web browser (Chrome, Firefox, Safari, Edge)
- No additional software required

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/JLamour28/Personal-productivity-App.git
   ```

2. Navigate to the project directory:
   ```bash
   cd Personal-productivity-App
   ```

3. Open `index.html` in your web browser:
   ```bash
   # Simply double-click the file or open it with your browser
   open index.html
   ```

That's it! The app is ready to use.

## Usage

### Adding Tasks

1. Click the "Add Task" button
2. Fill in the task details:
   - Title (required)
   - Description (optional)
   - Category
   - Priority
   - Due Date
   - Subtasks (optional)
3. Click "Save Task"

### Managing Tasks

- **Complete Tasks**: Check the checkbox next to a task
- **Edit Tasks**: Click the edit button on a task
- **Delete Tasks**: Click the delete button on a task
- **Reorder Tasks**: Drag tasks to reorder them

### Filtering and Sorting

- Use the filter panel on the left to filter tasks by:
  - Status (All, Pending, Completed)
  - Priority (All, High, Medium, Low)
  - Category (All, Work, Personal, etc.)
- Use the sort dropdown to sort tasks by:
  - Custom Order
  - Due Date
  - Priority
  - Title
  - Created Date

### Dashboard

- Click the "Dashboard" tab to view:
  - Task completion statistics
  - Category distribution
  - Priority breakdown
  - Recent tasks
  - Productivity insights

### Keyboard Shortcuts

- `Ctrl/Cmd + N`: Add new task
- `Ctrl/Cmd + F`: Focus search bar
- `Escape`: Close modals

## Project Structure

```
Personal-productivity-App/
├── index.html          # Main HTML file
├── css/
│   ├── style.css       # Custom styles
│   └── themes.css      # Theme styles
├── js/
│   ├── app.js          # Main application controller
│   ├── storage.js      # Local storage management
│   ├── tasks.js        # Task operations
│   ├── filters.js      # Filtering and sorting
│   ├── ui.js           # UI manipulation
│   └── dashboard.js    # Dashboard functionality
├── architecture.md     # Detailed architecture documentation
└── README.md           # This file
```

## Browser Compatibility

This application works with all modern browsers:
- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## Data Storage

All data is stored locally in your browser's local storage. This means:
- Your data is private and never leaves your device
- Data persists between browser sessions
- You can access your data offline
- Clearing browser data will delete all tasks

### Export/Import

You can export your tasks as JSON and import them later:
- Export: Use browser console: `console.log(app.exportTasks())`
- Import: Use browser console: `app.importTasks(jsonData)`

## Contributing

Contributions are welcome! Please feel free to submit a pull request or open an issue.

### Development

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Commit your changes: `git commit -m 'Add some feature'`
5. Push to the branch: `git push origin feature-name`
6. Submit a pull request

## Customization

### Adding New Categories

1. Update the category options in `index.html`
2. Add corresponding styles in `css/style.css`
3. Update the category handling in `js/tasks.js`

### Changing Theme Colors

1. Modify CSS variables in `css/themes.css`
2. Update color values for both light and dark themes

### Adding New Features

The application is built with a modular architecture:
- `storage.js`: Data persistence
- `tasks.js`: Task operations
- `filters.js`: Filtering and sorting
- `ui.js`: User interface
- `dashboard.js`: Dashboard functionality
- `app.js`: Main controller

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Bootstrap](https://getbootstrap.com/) for the UI framework
- [Font Awesome](https://fontawesome.com/) for icons
- [Chart.js](https://www.chartjs.org/) for dashboard charts
- [Bootstrap Icons](https://icons.getbootstrap.com/) for additional icons

## Support

If you encounter any issues or have questions:
1. Check the [Issues](https://github.com/JLamour28/Personal-productivity-App/issues) page
2. Create a new issue with detailed information
3. Include browser version and steps to reproduce

## Roadmap

- [ ] Data synchronization with cloud storage
- [ ] Task templates
- [ ] Recurring tasks
- [ ] Notifications and reminders
- [ ] Team collaboration features
- [ ] Mobile app version
- [ ] Advanced analytics
- [ ] Integration with calendar apps

---

Made with ❤️ for personal productivity
