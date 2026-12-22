# 月影 · 册页 — Google Antigravity 宋韵主题与古风双子猫娘桌宠

基于 **《月影 · 册页》** 个人 UI 设计体系打造的 Google Antigravity 官方轻量插件，融合 **疏影 · 日（暖宣纸）** / **暗香 · 夜（青黛月色）** 双主题、纯净宋画册页阅读列、以及基于官方 `hooks.json` + `sidecar_sdk` 的右侧互动桌宠。

> **架构路线**：100% 采用 Antigravity 官方公开机制（`themes/` + `hooks.json` + `sidecars/`），零 Electron、零复杂骨骼依赖、零未公开内部接口，轻量易维护。

---

## 核心特性

- **日夜成对主题（共享 Preset `月影 · 册页`）**
  - **疏影 · 日（Light）**：暖宣纸 `#F7EDDE`、墨黑 `#24251F`（`13.33:1`）、朱砂 `#A33524`（`5.86:1`）、黛青代码色 `#135668`（`7.08:1`）。
  - **暗香 · 夜（Dark）**：青黛 `#102B32`、月白 `#FFF1D9`（`13.32:1`）、暖金 `#F1CA91`（`9.62:1`）、青碧代码色 `#92E1DC`（`9.92:1`）。
  - 全套宋版水墨 Prism 语法高亮，正文/注释/控件均实测满足 WCAG AA `≥ 4.5:1`。
- **纯净阅读列 + 4K 锐利画质策略**
  - `wallpapers.home` 直连高分辨率光栅卷首（支持真 4K `3840×2160` ≤ 4 MiB，不压进 512 KiB SVG）。
  - `wallpapers.chat` 与 `wallpapers.chatColumn` 为纯矢量 SVG（~5 KB），仅保留宋画册页左右细框线、左上呼吸四芒星与右上旋转「五出团梅 × Gemini 星轨」，对话正文全程零遮挡、4K/8K 屏无限锐利。
- **官方 Hooks 驱动的右侧 Sidecar 互动桌宠**
  - 监听官方 `SessionStart`、`PreInvocation`、`PreToolUse`、`PostToolUse`、`PostInvocation`、`Stop` 六大生命周期事件，实时切换 **新卷启封 / 托腮凝思 / 展卷查阅 / 案前挥毫 / 雀跃欢喜 / 娇嗔轻嗔 / 赏梅待机** 动画。
  - 支持摸头、轻戳、拖拽弹簧回位、一炷香（25 分钟）专注伴读、以及自动跟随宿主日夜主题。
  - 内置多格式热加载引擎：将透明 `.webm`、`_01/_02` 双帧图或 1024px 高清 PNG 放入 `sidecars/pet/art/` 即可自动升级动画，无需改代码。

---

## 一键安装

### macOS / Linux

```bash
git clone https://github.com/yueying9527/yueying-antigravity-theme.git ~/.gemini/config/plugins/yueying-folio-theme
```

### Windows (PowerShell)

```powershell
git clone https://github.com/yueying9527/yueying-antigravity-theme.git "$env:USERPROFILE\.gemini\config\plugins\yueying-folio-theme"
```

### 启用主题与右侧桌宠

1. 重启 Antigravity App（若首次安装），在左侧 **Plugins > Installed** 确认 **「月影 · 册页」** 已启用。
2. 在插件页 **Themes** 卡片点击 **Apply**（或前往 **Settings > Appearance > Preset** 选择 **月影 · 册页**）。
3. 在右侧辅助窗格打开 **「月影双子娘」** 即可体验 Hooks 实时状态联动与互动桌宠。

---

## 目录结构

```text
yueying-antigravity-theme/
├── plugin.json               # 插件清单（name: yueying-folio-theme）
├── hooks.json                # Antigravity 官方 6 生命周期状态追踪配置
├── scripts/
│   └── hook-state.mjs        # 极速跨平台零依赖状态写入脚本（fail-open）
├── themes/
│   ├── shuying-day.json      # 疏影 · 日（Light）
│   └── anxiang-night.json    # 暗香 · 夜（Dark）
├── assets/
│   ├── logo.svg              # 五出团梅 × 四芒星徽标
│   ├── home-day.jpg          # 疏影 · 日卷首（支持直接替换为真 4K 画卷）
│   ├── home-night.jpg        # 暗香 · 夜卷首（支持直接替换为真 4K 画卷）
│   ├── chat-day.svg          # 日景纯净水墨底纹
│   ├── chat-night.svg        # 夜景青黛月晕底纹
│   ├── column-day.svg        # 日景册页框线 + 旋转团梅星轨
│   └── column-night.svg      # 夜景册页框线 + 旋转团梅星轨
├── sidecars/
│   └── pet/
│       ├── sidecar.json      # 官方右侧辅助窗格声明（SIDECAR_UI_ENTRYPOINT_AUX_PANE）
│       ├── main.mjs          # 基于官方 sidecar_sdk 的轻量服务端 + 媒体热识别
│       ├── index.html        # 宋韵册页风桌宠界面（preload.js 主题同步）
│       ├── pet.js            # 状态机、粒子特效与多格式动画播放器
│       └── art/              # 透明立绘 / 双帧图 / 透明 WebM 目录
└── docs/
    └── ART-SPEC.md           # 4K 不糊标准与猫耳异色瞳古风重绘规范
```

---

## 当前版本说明

- `v1.1.0` 已完整打通官方 `themes/` + `hooks.json` + `sidecars/pet/` 轻量框架与自动热加载机制。
- 当前仓库内 `assets/home-*.jpg` 与 `sidecars/pet/art/idle.png` / `happy.png` 为过渡原画；完整 **真 4K（3840×2160）猫耳异色瞳古风双子娘卷首** 与 **1024px 全套 6 姿态桌宠立绘** 将按 [docs/ART-SPEC.md](docs/ART-SPEC.md) 规范重绘后直接热替换更新。

## 致谢与灵感参考

- 设计色彩与留白体系源自个人官网 **《月影 · 册页》**（`270909.xyz`）。
- 交互与架构思路致谢社区开源项目 [OrangeOrcaDraws/gemini-chan-theme](https://github.com/OrangeOrcaDraws/gemini-chan-theme) 与 [KCFindstr/hagemi-pet-agy](https://github.com/KCFindstr/hagemi-pet-agy)。

## License

[MIT](./LICENSE)
