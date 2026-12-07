@echo off
cd /d "%~dp0"
start "" http://localhost:8086
python reader_proxy.py
