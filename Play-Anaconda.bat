@echo off
cd /d "%~dp0"
if not exist server\node_modules call npm install --prefix server --no-fund --no-audit
start "" http://localhost:4000
node server\src\index.js
pause
