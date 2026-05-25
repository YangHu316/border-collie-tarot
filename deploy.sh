#!/bin/bash
# 边牧塔罗 - 服务器端一键部署脚本
# 在服务器上执行此脚本即可完成全部部署

set -e

echo "🐕 边牧塔罗部署开始..."

# 1. 安装 Node.js（如果没有）
if ! command -v node &> /dev/null; then
    echo "📦 安装 Node.js 20..."
    curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
    apt-get install -y nodejs
fi
echo "✅ Node.js $(node --version)"

# 2. 安装 pm2
if ! command -v pm2 &> /dev/null; then
    echo "📦 安装 pm2..."
    npm install -g pm2
fi

# 3. 创建项目目录
PROJECT_DIR="/opt/border-collie-tarot"
mkdir -p $PROJECT_DIR
cd $PROJECT_DIR

# 4. 解压部署包
if [ -f /root/tarot-deploy.tar.gz ]; then
    tar -xzf /root/tarot-deploy.tar.gz -C $PROJECT_DIR
    echo "✅ 文件解压完成"
elif [ -f /tmp/tarot-deploy.tar.gz ]; then
    tar -xzf /tmp/tarot-deploy.tar.gz -C $PROJECT_DIR
    echo "✅ 文件解压完成"
else
    echo "❌ 找不到 tarot-deploy.tar.gz（检查了 /root/ 和 /tmp/）"
    echo "   请确认 scp 上传成功："
    echo "   scp tarot-deploy.tar.gz root@103.115.64.135:/root/"
    exit 1
fi

# 5. 安装后端依赖
cd $PROJECT_DIR/server
npm install --production
echo "✅ 依赖安装完成"

# 6. 确保 .env 存在
if [ ! -f .env ]; then
    echo "❌ 缺少 .env 文件！"
    exit 1
fi
echo "✅ .env 配置已就绪"

# 7. 停止旧进程（如有）
pm2 delete tarot 2>/dev/null || true

# 8. 启动服务
pm2 start index.js --name tarot
pm2 save

echo ""
echo "========================================="
echo "🐕 边牧塔罗部署成功！"
echo "   访问地址: http://103.115.64.135:3000"
echo "========================================="
echo ""

# 9. 开放端口提示
echo "⚠️  如果访问不了，确保腾讯云安全组开放了 3000 端口"
echo "   腾讯云控制台 → 安全组 → 入站规则 → 添加 TCP:3000"
