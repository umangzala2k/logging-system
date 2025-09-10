# Real-Time Log Analyzer & Visualizer

A full-stack, containerized application for real-time log analysis and visualization. This system provides a web-based interface to monitor logs as they are generated, with features for filtering, searching, and viewing statistics in real-time.

## Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Endpoints](#api-endpoints)
- [Available Scripts](#available-scripts)

## Features

- **Real-Time Log Monitoring**: Logs are streamed to the frontend and updated in real-time using WebSockets.
- **Advanced Filtering**: Filter logs by log level (`info`, `warn`, `error`, etc.), service name, or perform a full-text search on log messages.
- **Pagination**: Efficiently navigate through large volumes of log data.
- **Real-Time Statistics Dashboard**:
    - Total log count.
    - Error rate percentage.
    - Breakdown of logs by level.
- **Data Visualization**: Charts for visualizing log distribution and trends.
- **Automated Log Generation**: A backend service generates sample logs at a configurable interval.
- **Historical Data Seeding**: The database is seeded with historical data on initial startup.
- **Containerized Environment**: The entire application stack (backend, frontend, database) is managed with Docker and Docker Compose for easy setup and deployment.

## Technology Stack

- **Backend**: Node.js, Express.js, WebSocket (`ws`), Mongoose
- **Frontend**: React.js, Chart.js, Axios
- **Database**: MongoDB
- **Containerization**: Docker, Docker Compose

## Project Structure

```
.
├── backend/                # Node.js backend application
│   ├── src/
│   │   ├── controllers/    # Express controllers
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic and services
│   │   └── index.js        # Backend entry point
│   ├── .env.example        # Example environment variables
│   └── Dockerfile
├── frontend/               # React frontend application
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── services/       # API services
│   │   └── App.js          # Main application component
│   └── Dockerfile
├── docker-compose.yml      # Docker Compose configuration
├── rundocker.sh            # Script to build and run the application
└── README.md
```

## Prerequisites

- [Docker](https://www.docker.com/get-started)
- [Docker Compose](https://docs.docker.com/compose/install/)

## Getting Started

Follow these steps to get the application up and running.

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <repository-directory>
```

### 2. Create Backend Environment File

Create a `.env` file inside the `backend` directory. You can copy the example file:

```bash
cp backend/.env.example backend/.env
```

The default values in `.env.example` are configured to work with the Docker Compose setup.

### 3. Make the Startup Script Executable

On macOS and Linux, you'll need to give the `rundocker.sh` script execute permissions:

```bash
chmod +x rundocker.sh
```

### 4. Build and Run the Application

Use the provided script to build the Docker images and start all services.

```bash
./rundocker.sh
```

This script will:
1. Stop and remove any existing containers from previous runs.
2. Build the Docker images for the frontend and backend.
3. Start the `mongodb`, `backend`, and `frontend` services in detached mode.
4. Wait for the services to initialize.
5. Seed the database with historical log data.

#### Running with a Custom Log Generation Schedule

You can dynamically change the log generation frequency by passing a cron schedule string as an argument to the startup script. The default is every 5 seconds.

Here are a few examples:

- **Run every second:**
  ```bash
  ./rundocker.sh "* * * * * *"
  ```
- **Run every 10 seconds:**
  ```bash
  ./rundocker.sh "*/10 * * * * *"
  ```
- **Run every minute:**
  ```bash
  ./rundocker.sh "* * * * *"
  ```

### 5. Access the Application

- **Frontend Application**: `http://localhost:3000`
- **Backend API**: `http://localhost:5001/api`

## Configuration

### Backend Environment Variables (`backend/.env`)

| Variable           | Description                                       | Default                |
| ------------------ | ------------------------------------------------- | ---------------------- |
| `PORT`             | Port for the backend server.                      | `5001`                 |
| `MONGO_URI`        | Connection string for the MongoDB database.       | `mongodb://mongodb:27017/loganalyzer` |
| `LOG_GEN_INTERVAL` | Cron interval for log generation.                 | `*/5 * * * * *`        |

## API Endpoints

### Log API

- **GET `/api/logs`**: Fetch logs with filtering and pagination.
  - **Query Parameters**:
    - `level` (string): Filter by log level (e.g., `error`).
    - `service` (string): Filter by service name.
    - `q` (string): Search for text in the log message.
    - `limit` (number): Number of logs per page.
    - `skip` (number): Number of logs to skip (for pagination).

- **GET `/api/logs/stats`**: Get real-time statistics about the logs.

### WebSocket

- **`/api/ws`**: WebSocket endpoint for receiving real-time log updates and statistics.

## Available Scripts

These scripts can be run from within their respective service containers (`backend`, `frontend`).

### Backend (`docker-compose exec backend <script>`)

- `npm start`: Starts the backend server.
- `npm run dev`: Starts the backend server with `nodemon` for development.
- `npm run seed`: Seeds the database with historical data.

### Frontend (`docker-compose exec frontend <script>`)

- `npm start`: Starts the React development server.
- `npm run build`: Builds the app for production.
