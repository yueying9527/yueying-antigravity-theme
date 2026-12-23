# 月影 · 册页 — Google Antigravity 宋韵主题与日夜双性格双子猫娘桌宠

基于 **《月影 · 册页》** 个人 UI 设计体系打造的 Google Antigravity 官方轻量插件，融合 **疏影 · 日（暖宣纸）** / **暗香 · 夜（青黛月色）** 双主题、纯净宋画册页阅读列，以及基于官方 `hooks.json` + `sidecar_sdk` 的 **日夜双性格** 右侧互动桌宠。

> **架构路线**：100% 采用 Antigravity 官方公开机制（`themes/` + `hooks.json` + `sidecars/`），零 Electron、零复杂骨骼依赖、零未公开内部接口，轻量易维护。

---

## 核心特性

- **日夜成对主题（共享 Preset `月影 · 册页`）**
  - **疏影 · 日（Light）**：暖宣纸 `#F7EDDE`、墨黑 `#24251F`（`13.33:1`）、朱砂 `#A33524`（`5.86:1`）、黛青代码色 `#135668`（`7.08:1`）。
  - **暗香 · 夜（Dark）**：青黛 `#102B32`、月白 `#FFF1D9`（`13.32:1`）、暖金 `#F1CA91`（`9.62:1`）、青碧代码色 `#92E1DC`（`9.92:1`）。
  - 全套宋版水墨 Prism 语法高亮，正文/注释/控件均实测满足 WCAG AA `≥ 4.5:1`。
- **同源异梦 · 日夜双性格双子猫娘**
  - **疏影 · 日格**：明朗机敏、俏皮小傲娇，漂浮与弹跳更轻快，主配玉白梅瓣与朱砂星芒。
  - **暗香 · 夜格**：清冷温婉、话少护短，呼吸节奏更舒缓，深夜伴读轻声催早歇。
  - Sidecar 自动感知宿主日夜主题切换人格、台词、动效节奏，并按 `art/day/`、`art/night/`、`art/` 自动分层热加载立绘。
- **官方 Hooks 驱动状态联动**
  - 监听官方 `SessionStart`、`PreInvocation`、`PreToolUse`、`PostToolUse`、`PostInvocation`、`Stop` 六大生命周期事件，自动切换 **新卷启封 / 托腮凝思 / 展卷查阅 / 案前挥毫 / 雀跃欢喜 / 娇嗔轻嗔 / 赏梅待机** 动画。
  - 支持摸头、轻戳、拖拽弹簧回位、一炷香（25 分钟）专注伴读；自动识别 **透明 `.webm` → `_01/_02` 双帧 → 1024px 高清单图** 热更新。
- **纯净阅读列 + 4K 不糊画质策略**
  - `wallpapers.home` 直连高分辨率光栅卷首（支持真 4K `3840×2160` ≤ 4 MiB，不压进 512 KiB SVG）。
  - `wallpapers.chat` 与 `wallpapers.chatColumn` 为纯矢量 SVG（~5 KB），仅保留宋画册页左右细框线与右上旋转「五出团梅 × Gemini 星轨」，4K/8K 屏无限锐利且阅读零遮挡。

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
3. 在右侧辅助窗格打开 **「月影双子娘」** 即可体验日夜双性格切换与 Hooks 实时状态联动。

---

## 目录结构

```text
yueying-antigravity-theme/
├── LICENSE                   # MIT + NO CLAUDE License (MITNC-1.0)
├── plugin.json               # 插件清单（name: yueying-folio-theme）
├── hooks.json                # Antigravity 官方 6 生命周期状态追踪配置
├── scripts/
│   └── hook-state.mjs        # 极速跨平台零依赖状态写入脚本（fail-open）
├── themes/
│   ├── shuying-day.json      # 疏影 · 日（Light）
│   └── anxiang-night.json    # 暗香 · 夜（Dark）
├── assets/                   # 卷首画卷（支持真 4K）+ 纯矢量对话底纹与册页框线
├── sidecars/
│   └── pet/
│       ├── sidecar.json      # 官方右侧辅助窗格声明
│       ├── main.mjs          # 基于官方 sidecar_sdk 的轻量服务端 + 日夜分目录热识别
│       ├── index.html        # 双性格桌宠界面（preload.js 主题同步）
│       ├── pet.js            # 疏影/暗香双人格台词、状态机、粒子特效与多格式播放器
│       └── art/              # 共享立绘 + 可选 day/ 与 night/ 日夜专属立绘目录
└── docs/
    └── ART-SPEC.md           # 4K 不糊标准、双性格设定与猫耳异色瞳古风重绘规范
```

---

## 当前版本说明

- `v1.3.2` 新增 **零空转省电优化与桌宠独立开关**：移除全屏对话/阅读列 SVG 无限动画以消除主窗口 GPU 空耗；桌宠粒子改为按需 30fps 渲染（静置 0 FPS）、支持隐藏自动暂停与自适应降频轮询；右下角可一键「关闭桌宠 / 唤醒桌宠」，关闭后不影响主题且 Hooks 零写入。
- `v1.3.0` 已完整实装 **真 4K（3840×2160）日/夜宋韵猫娘卷首 WebP**（经 RealESRGAN_x4plus_anime_6B 超分，4K 屏清晰不糊且体积 < 500 KB）与 **8 张 1024×1024 透明抠图日夜双性格 Q 版立绘**（`art/day/` 疏影明朗 × 4 + `art/night/` 暗香温婉 × 4，全套像素级对齐并经深青黛底图零白边质检）。
- 完整设计口径、色彩对照与二次创作自制工具（`tools/colab_song_catgirl_4k.ipynb`）详见 [docs/ART-SPEC.md](docs/ART-SPEC.md)。

## License

**MIT + NO CLAUDE License (MITNC-1.0)**（`SPDX-License-Identifier: LicenseRef-MITNC-1.0`）— 详见 [LICENSE](./LICENSE)。

明确排除 **Anthropic, PBC、其关联方及所有 Claude 系列模型/产品/爬虫与训练管线**（包括 Claude、Claude Code、ClaudeBot 等），并依据欧盟 DSM 指令保留文本与数据挖掘（TDM）权利；同时依第 2(c) 条对独立个人开发者与开源社区保持 MIT 级自由使用。
