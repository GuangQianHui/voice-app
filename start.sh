#!/bin/bash

echo "正在启动语音转文字应用..."
echo

# 检查Node.js是否安装
if ! command -v node &> /dev/null; then
    echo "错误：未找到Node.js，请先安装Node.js"
    echo "下载地址：https://nodejs.org/"
    exit 1
fi

echo "Node.js已安装，版本："
node --version

echo
echo "安装项目依赖..."
npm install

echo
echo "启动服务器..."
npm start 