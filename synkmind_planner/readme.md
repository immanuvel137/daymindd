# Structured Planner

A modern, dark-themed daily planner web application inspired by [Structured.app](https://web.structured.app/). This is a React-based single-page application that helps you organize your day with time-blocked scheduling.

## Features

- **Timeline View**: Visual 24-hour timeline to plan your day hour by hour
- **Task Categories**: Organize tasks into Work, Personal, Health, and Other categories
- **Task Management**: Add, complete, and delete tasks easily
- **Date Navigation**: Navigate between days to plan ahead or review past schedules
- **Progress Tracking**: See your daily completion stats at a glance
- **Local Storage**: Your tasks are automatically saved to your browser's local storage
- **Dark Theme**: Beautiful dark mode interface for comfortable viewing
- **Responsive Design**: Works on desktop and tablet screens

## Tech Stack

- **React** - UI framework
- **Vite** - Build tool and dev server
- **date-fns** - Date manipulation library
- **Lucide React** - Icon library

## Getting Started

### Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn

### Installation

1. Clone or navigate to the project directory:
   ```bash
   cd structured-planner
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open your browser and visit `http://localhost:5173` (or the port shown in your terminal)

### Building for Production

To create a production build:

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Usage

### Adding a Task

1. Click the floating action button (+) in the bottom-right corner
2. Enter your task title
3. Select the time slot
4. Choose a category
5. Click "Add Task"

### Managing Tasks

- **Complete a task**: Click the checkbox on the left of any task
- **Delete a task**: Hover over a task and click the trash icon
- **Navigate days**: Use the left/right arrows or "Today" button in the header
- **Switch categories**: Click on category items in the sidebar

### Categories

- **Work** (Blue) - Professional tasks and meetings
- **Personal** (Green) - Personal errands and activities
- **Health** (Red) - Exercise, meals, and wellness
- **Other** (Orange) - Miscellaneous tasks

## Project Structure

```
structured-planner/
├── src/
│   ├── App.jsx          # Main application component
│   ├── main.jsx         # Application entry point
│   └── index.css        # Global styles
├── index.html           # HTML template
├── vite.config.js       # Vite configuration
├── package.json         # Dependencies and scripts
└── dist/                # Production build output
```

## License

ISC

---

Built with ❤️ using React and Vite
