@echo off
cd /d "%~dp0"
if not exist node_modules call npm install
if not exist out call npm run build
call npm start
