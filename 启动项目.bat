@echo off
chcp 65001 >nul
title 携程旅行三级项目 - 一键启动
echo ============================================
echo   携程旅行三级项目 - 正在启动服务...
echo ============================================
echo.

set NODE_EXE=C:\Users\Lenovo\.workbuddy\binaries\node\versions\22.22.2\node.exe
if not exist "%NODE_EXE%" set NODE_EXE=node

cd /d "%~dp0backend"
start "携程旅行后端服务" "%NODE_EXE%" server.js

echo 后端服务已启动，正在打开浏览器...
timeout /t 2 /nobreak >nul
start http://localhost:3000/index.html

echo.
echo ============================================
echo   已打开 http://localhost:3000
echo   测试账号：618   密码：123456
echo.
echo   提示：即便不启动后端，直接双击 index.html
echo         也能以"本地演示模式"查看全部页面。
echo ============================================
echo.
pause
