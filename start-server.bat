@echo off
echo 正在启动非遗文化传承智能体助手服务器...

REM 检查端口3000是否被占用
netstat -ano | findstr :3000 > nul
if %errorlevel% equ 0 (
    echo 端口3000已被占用，正在终止占用进程...
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do (
        echo 终止进程 %%a
        taskkill /PID %%a /F >nul 2>&1
    )
    timeout /t 2 /nobreak >nul
)

echo 启动服务器...
node server.js

pause 