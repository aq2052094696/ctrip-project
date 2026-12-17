@echo off
chcp 936 >nul
title 携程旅行三级项目 - 后端服务（窗口请勿关闭）
echo ============================================
echo   携程旅行三级项目 - 后端服务
echo   姓名：樊宏宇  学号：24001010618
echo ============================================
echo.

set NODE_EXE=C:\Users\Lenovo\.workbuddy\binaries\node\versions\22.22.2\node.exe
if not exist "%NODE_EXE%" set NODE_EXE=node

echo 正在检查 3000 端口是否被占用...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
    echo 发现旧服务占用端口，正在关闭进程 %%a
    taskkill /F /PID %%a >nul 2>&1
)
echo 端口检查完成。
echo.

cd /d "%~dp0backend"

echo 正在启动后端服务，地址 http://localhost:3000
echo 测试账号：618  密码：123456
echo --------------------------------------------
echo 下面的日志就是后端收到的数据，演示时请勿关闭此窗口
echo --------------------------------------------
echo.

"%NODE_EXE%" server.js

echo.
echo 后端已停止。按任意键关闭窗口...
pause
