@echo off
echo Starting Leak Detection API...
start cmd /k "cd leak-detection && npm run dev"

echo Starting Dark Web Leak Dashboard...
start cmd /k "cd dashboard\dark-leak-dashboard && npm run dev"

echo Both services are starting!
