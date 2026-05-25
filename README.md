# 🐕 边牧哥塔罗 (Border Collie Tarot)

<div align="center">

<img src="public/collie.jpg" width="160" style="border-radius: 50%;" />

**"在塔罗牌信徒的智力分段里，一条边牧的入场，就是纯粹的炸鱼。"**

[![MIT License](https://img.shields.io/badge/license-MIT-purple.svg)](LICENSE)
[![DeepSeek V4](https://img.shields.io/badge/AI-DeepSeek%20V4%20Pro-blue.svg)](https://platform.deepseek.com)
[![React](https://img.shields.io/badge/frontend-React%2018-61dafb.svg)](https://react.dev)

🌐 **[在线体验（去戳穿谎言）](http://103.115.64.135:3000)**

</div>

---

## ❓ 为什么叫"边牧哥塔罗"？

本人曾花了1天看完所有78张牌的释义，就让别人直呼"这也太准了"。有些恬不知耻又嘴硬的"占卜师"还喜欢晒莫名其妙的证书，含金量可换两斤鸡屎。身边俩闹得麻麻的，一个学 CS 之后去卖保险，一个读个大专院校还说自己是本校生。

忍不了动辄 68 / 88 / 128 软妹币的利用巴纳姆效应看图说话，从小崇尚科学抵制迷信的我得出了一个结论：

**盲信塔罗牌和玄学的人，其逻辑判断力与防诈骗智商，大概率不如一条受过基本训练的边境牧羊犬。**

在玄学这个充满巴纳姆效应 (Barnum Effect) 和冷读术 (Cold Reading) 的鱼塘里，调个 API 就能对那些自诩高深的人类占卜师完成惨无人道的饭碗剥夺。

## 🔨 初心：专治各种"嘴硬"

开发这个纯前端 + 大模型 API 构成的玩具，唯一的目的就是 **戳穿谎言，打烂玄学骗子的饭碗。**

总有无数玄学受众在被收割后嘴硬：
- "可是那个大师算得真的很准啊！"
- "他甚至说中了我前天刚分手/辞职！"

**别嘴硬了，看看代码吧。**

在这个网站里，没有任何通灵能量，没有任何宇宙共振。有的只是一个 `Math.random()` 随机抽出的几张图片，外加一段极其阴险的 System Prompt。AI 会根据牌面细节，用模棱两可的两头堵话术，强行迎合你的焦虑。

只要 Prompt 写得够狡猾，几分钱的 API Token 算出来的命，能比你花 500 块一小时找的"通灵大师"还要"直击灵魂"。

## 💸 费用与声明

- **永久免费：** 网站不设任何收费，API 费用我个人承担。用一杯咖啡的钱，就足够全网的"塔罗师"等江湖术士和骗徒集体失业。
- **物理超度：** 强烈建议把本网站发送给你身边那些沉迷算命、星座、塔罗的嘴硬朋友。让他们亲自体验一下，自己奉若神明的情绪价值，是如何被一段开源代码和随机数发生器按在地上摩擦的。

## 🛠️ 底层架构

| 层 | 技术 | 干了什么 |
|---|---|---|
| Frontend | React 18 + TypeScript + Tailwind CSS + Vite | 暗黑玻璃拟态 UI，翻牌动画 |
| Backend | Node.js + Express | API 代理（隐藏 Key，流式转发） |
| AI | DeepSeek V4 Pro（OpenAI 兼容格式） | 心理学剥削引擎本体 |
| Data | 78 张 Rider-Waite 静态 JSON + 本地图片 | 牌面描述 + 正逆位关键词 + 四元素 |
| Core Algorithm | `Math.random()` + 巴纳姆话术 Prompt | 瑕疵赞美法 + 视觉锚定 + 两头堵 |

**核心荒诞**：用户输入的数字和最终抽到的牌毫无关系。数字只是仪式感，实际选牌完全随机。你以为你在选择命运，实际上你在被随机数耍。

## 🎴 功能

- 🐕 78 张经典韦特塔罗牌（含画面描述 + 火水风土四元素）
- 🔮 5 种牌阵：时间线 / 是非决断 / 关系镜像 / 十字路口 / 每日一牌
- ✨ 翻牌动画（全部预加载后依次翻开）
- 🤖 DeepSeek V4 Pro 流式解读（视觉锚定 + 巴纳姆话术）
- 🐶 可折叠的"边牧内心OS"（展开后被一条狗用贴吧语气嘲讽智商）
- 🌙 暗黑玻璃拟态设计

## 🚀 自己部署一个

想拿去怼你身边的玄学人？3 分钟部署：

```bash
# 克隆
git clone https://github.com/你的用户名/border-collie-tarot.git
cd border-collie-tarot

# 前端
npm install && npm run build

# 后端
cd server
npm install
cp .env.example .env
# 编辑 .env，填入你的 DeepSeek API Key（https://platform.deepseek.com）

# 启动
node index.js
# 访问 http://localhost:3000
```

用 pm2 常驻：`pm2 start server/index.js --name tarot`

## 📁 项目结构

```
├── src/                    # 前端源码（React + TS）
│   ├── components/         # UI 组件
│   ├── data/               # 78张牌数据 + 图片
│   └── utils/              # 抽牌逻辑 + API 流式调用
├── server/                 # Express 后端（API 代理，藏 Key）
├── miniprogram/            # 微信小程序版骨架（Taro，开发中）
├── public/cards/           # 78张韦特牌图片（本地托管）
└── deploy.sh              # 一键部署脚本
```

## ⚠️ 终极警告

如果你在体验边牧大祭司的解读时，心里咯噔一下，觉得"太准了，这就是我现在的状态"……

请立刻清醒过来。**这不是命运显化，这是大模型基于统计学规律对你进行的降维心理学操控。** 连一个花了半天时间写出来的网页玩具都能把你骗得团团转，你在现实中不被那些骗子收割，简直天理难容。

**承认吧，在这个领域，你的分辨力真的不如边牧。少交智商税，相信科学。**

## 📜 License

MIT — 随便拿去用，拿去怼人，拿去传播科学。

---

*Built to debunk lies, cure stubbornness, and smurf in the Tarot lobby.* 🐕
