@echo off
SET PATH=%PATH%;C:\Program Files\nodejs
echo Starting Smart Campus Project...

start cmd /k "cd backend && npm run dev"
start cmd /k "cd frontend && npm run dev"

echo Servers are starting in new windows.
echo Frontend will be at http://localhost:3000 (or 3001/3002)
echo Backend will be at http://localhost:5000
pause
