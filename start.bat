@echo off
echo 正在启动语音转文字应用...
echo.

echo 检查Node.js是否安装...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo 错误：未找到Node.js，请先安装Node.js
    echo 下载地址：https://nodejs.org/
    pause
    exit /b 1
)

echo Node.js已安装，版本：
node --version

echo.
echo 安装项目依赖...
npm install

echo.
echo 启动服务器...
npm start

pause 