# 微信小程序 / 小游戏示例合集

> 两个微信生态练习项目：**官方「飞机大战」小游戏模板** 与 **Vant 花坊电商 UI 模板**。本仓库由 hhxpoint 整理、补文档与配置，用于学习微信小游戏/小程序开发。

> **署名说明**：`plane-shooter` 基于微信官方小游戏示例模板；`flower-shop` 基于 Vant Weapp 花坊 UI 模板。原始模板、组件与素材版权归各自作者/腾讯所有。hhxpoint 仅做整理、配置与文档补充，不主张原始模板版权。

![WeChat](https://img.shields.io/badge/WeChat-MiniGame%20%2F%20MiniProgram-07C160?logo=wechat&logoColor=white)
![Vant](https://img.shields.io/badge/Vant%20Weapp-1.11-1989FA)
![License](https://img.shields.io/badge/Code-MIT-2F6B5F)

---

## 项目

### 1. `plane-shooter/` — 微信小游戏

- 微信官方「飞机大战」示例模板
- Canvas 2D 游戏循环、对象池、帧动画、敌机/子弹/分数
- 运行：微信开发者工具 → 导入 `plane-shooter` → 编译
- 项目类型：**小游戏**
- 原始教程：<https://developers.weixin.qq.com/minigame/dev/guide/develop/start.html>

### 2. `flower-shop/` — 微信小程序

- 「慕尚花坊」Vant Weapp 电商 UI
- 首页轮播/分类/商品列表、商品详情、购物车、订单、地址、登录/个人中心
- 组件：Vant Weapp（`miniprogram_npm` 已包含）
- 运行：微信开发者工具 → 导入 `flower-shop` → 编译
- 项目类型：**小程序**
- Vant Weapp：<https://github.com/youzan/vant-weapp>（MIT）

---

## 目录结构

```text
wechat-demo-projects/
├── plane-shooter/       # 飞机大战小游戏
├── flower-shop/         # Vant 花坊小程序
├── README.md
└── LICENSE
```

---

## 运行方式

### 飞机大战

1. 打开微信开发者工具
2. 导入 `plane-shooter`
3. AppID 使用测试号/游客模式
4. 编译运行

### 花坊小程序

1. 打开微信开发者工具
2. 导入 `flower-shop`
3. AppID 使用测试号/游客模式
4. 编译；首页数据为本地 mock/组件演示

> 两个项目的 `project.config.json` 中真实 AppID 已替换为 `touristappid`。

---

## 测试与验收

- 飞机大战：编译无报错；开始游戏、移动、射击、碰撞、计分、重新开始
- 花坊：首页/分类/购物车/我的 tab 正常；商品列表与详情可打开；购物车增减

---

## License

- 本仓库整理代码/文档：MIT
- 微信官方模板/素材：版权归腾讯/原作者，遵循官方示例使用条款
- Vant Weapp：MIT，版权归有赞


---

## 功能清单

### plane-shooter 飞机大战

- 开始界面、背景音乐、暂停/继续
- 玩家移动、自动/手动射击
- 敌机生成、碰撞检测、爆炸动画
- 分数、生命、游戏结束与重新开始
- 对象池与帧动画

### flower-shop 花坊小程序

- 首页轮播、分类导航、商品列表
- 商品详情、规格选择、加入购物车
- 购物车增减/删除/结算
- 订单列表、地址管理
- 登录/注册、个人中心

## 开发环境

| 工具 | 版本 |
|---|---|
| 微信开发者工具 | 稳定版 |
| 基础库 | 2.x+ |
| Vant Weapp | 1.11.x |

## 常见问题

- **导入后白屏**：确认项目类型（小游戏/小程序）选择正确，且 AppID 使用测试号/游客模式。
- **Vant 组件构建失败**：在开发者工具中执行「工具 → 构建 npm」。
- **素材版权**：模板/素材版权归腾讯/有赞/原作者；二次开发请保留来源说明。

<!-- project-chart:start -->

## Project Composition

<a href="assets/project-composition.svg"><img src="assets/project-composition.svg" alt="File type composition of hhxpoint/wechat-demo-projects" width="100%"></a>

<sub>598 files by type · snapshot 2026-12-02</sub>
<!-- project-chart:end -->

## 许可与来源

- 仓库整理与文档：MIT
- 官方飞机大战模板：版权归腾讯/微信官方
- Vant Weapp：MIT，版权归有赞

