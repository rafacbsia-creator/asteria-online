@echo off
cd /d "%~dp0"
title Asteria Online - Servidor Local

echo ==========================================
echo   Asteria Online - Servidor Local
echo ==========================================
echo.
echo Este arquivo evita abrir links pelo Codex.
echo O navegador sera aberto automaticamente em alguns segundos.
echo.

start "" powershell -NoProfile -ExecutionPolicy Bypass -Command "Start-Sleep -Seconds 3; Start-Process 'http://127.0.0.1:3000'"

npm start

echo.
echo O servidor foi encerrado. Pressione qualquer tecla para fechar.
pause > nul
