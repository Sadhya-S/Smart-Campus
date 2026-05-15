@echo off
echo Reinstalling Node.js...
winget install OpenJS.NodeJS.LTS --force --silent --accept-package-agreements --accept-source-agreements
echo.
echo Node.js reinstalled. 
echo PLEASE RESTART YOUR COMPUTER OR LOG OUT AND LOG IN for changes to take effect everywhere.
pause
