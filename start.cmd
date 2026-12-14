@echo off
cd /d "%~dp0"
start "" http://127.0.0.1:8063/
python -m http.server 8063 --bind 127.0.0.1
pause
