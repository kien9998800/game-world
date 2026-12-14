@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:8062/
python -m http.server 8062 --bind 127.0.0.1
pause
