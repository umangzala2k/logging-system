#!/bin/bash

echo "Running npm install in frontend directory..."
(cd frontend && npm i)

echo "Running npm install in backend directory..."
(cd backend && npm i)

# Stop and remove any existing containers
docker-compose down

# Check if a cron schedule is provided as an argument
if [ -n "$1" ]; then
  # Use the provided cron schedule
  export LOG_GEN_INTERVAL="$1"
  echo "Using custom cron schedule: $LOG_GEN_INTERVAL"
else
  # Unset the variable to use the default schedule in the application
  unset LOG_GEN_INTERVAL
  echo "Using default cron schedule (5 seconds)."
fi

# Build and start the services in detached mode
docker-compose up --build -d

# Wait for the backend service to be ready
echo "Waiting for services to start..."
sleep 10

# Seed the database with historical data
echo "Seeding the database with historical data..."
docker-compose exec backend npm run seed