# 🎨 My Design System — TAPAU POS × GanSpace Style

> **跨项目统一设计规范**（Light: Warm Editorial Neo-Brutalism · Dark: Obsidian & Luminous Violet）
> 参考实现：`POS`（TAPAU POS）、`ganspace`（GanSpace）、`jomorder`（JomOrder）

---

## 1. 设计哲学（一句话说清）

**「暖纸质感 × 轻新粗野物理按压（日间） / 黑曜石微光紫（夜间）」**

- **日间模式**：温暖米白微点阵纸张底色 + 纯白卡片 + 炭黑 `1.5px` 硬边框 + `2.5px` 偏移阴影，让界面有实体纸张与实体按键的触感。
- **夜间模式**：深邃黑曜石蓝黑底（`#0B0D13` / `#0E1118`）+ 暗石板卡片（`#131622`）+ 荧光紫微光（`#A78BFA`），**绝不使用脏黑偏移阴影**，改用柔和深色阴影与紫色微光悬停。
- **四个关键词**：**Paper**（微点阵纸感）· **Press**（按压位移 + WebAudio 音效）· **Print**（衬线标题 + 虚线收据）· **Obsidian**（护眼暗黑）。

---

## 2. 色彩系统（Color Tokens）

### 2.1 日间模式（Light — 默认）

| 语义角色 | Token | 色值 | 用途 |
|---|---|---|---|
| 全局底色 | `--background` | `#F5F1EB`（GanSpace）/ `#F6F4EE`（POS） | 页面 body + `20px × 20px` 微点阵背景 |
| 卡片表面 | `--surface` | `#FFFFFF` | 卡片、弹窗、抽屉、Header、Sidebar |
| 柔化辅助区 | `--surface-soft` | `#EFECE4` | 输入框底、次级容器、徽章底 |
| 品牌主色 | `--primary` | `#7C3AED`（GanSpace）/ `#7047EB`（POS） | 主按钮、CTA、激活态 |
| 主色悬停 | `--primary-hover` | `#6D28D9` | 按钮 hover |
| 主色按压 | `--primary-active` | `#5B21B6` | 按钮 active |
| 辅助亮紫 | `--accent` | `#8B5CF6` | 次级强调 |
| 紫调底 | `--violet-tint` | `#EDE9FE` | 徽章、侧边栏激活底、图标圆片 |
| 主文字 / 硬边框 | `--foreground` / `--border-dark` | `#1A1915` / `#1A1A1A` | 标题正文 + **卡片/按钮硬边框** |
| 次级文字 | `--muted` | `#6B6962` | 说明文字、表头、时间戳 |
| 弱边框 | `--border-subtle` | `#E5E1D8` | 列表分割线、次级卡片（`.card-soft`）边框 |

### 2.2 夜间模式（Dark — `html.dark` Obsidian & Luminous Violet）

| 语义角色 | Token | 色值 | 用途 |
|---|---|---|---|
| 全局底色 | `--background` | `#0B0D13` | 主工作区背景 |
| 导航/顶栏底色 | Header / Aside | `#0E1118` | 顶部 Header、侧边栏、移动端底栏 |
| 卡片表面 | `--surface` | `#131622` | 卡片、弹窗、抽屉 |
| 柔化辅助区 | `--surface-soft` | `#1C2030` | 次级容器、输入框（`#10131D`） |
| 紫调底 | `--violet-tint` | `#251E3E` | 激活态、徽章底 |
| 品牌主色 | `--primary` | `#A78BFA` | 暗黑下高对比荧光紫 |
| 主色悬停 | `--primary-hover` | `#8B5CF6` | 悬停态 |
| 主文字 | `--foreground` | `#F8FAFC` | 高对比白字 |
| 次级文字 | `--muted` | `#94A3B8` | 石板灰说明文字 |
| 边框 | `--border-dark` / `--border-subtle` | `#283046` / `#1E2333` | 利落午夜蓝灰细边框 |

**语义色**（仅用于 `w-9 h-9` 圆片图标、小徽章、状态文字，不铺大面积底色）：
- 成功 `emerald-500/600`（`bg-emerald-50 dark:bg-emerald-950/60`）
- 警告 `amber-500/600`（`bg-amber-50 dark:bg-amber-950/60`）
- 危险 `red-500/600`（`bg-red-50 dark:bg-red-950/60`）
- WhatsApp 绿 `#22C55E`

---

## 3. 背景纹理与字体排版（Texture & Typography）

### 微点阵纸张底纹
```css
body {
  background-image: radial-gradient(rgba(24, 24, 27, 0.055) 1px, transparent 1px);
  background-size: 24px 24px;
}
html.dark body {
  background-image: radial-gradient(rgba(167, 139, 250, 0.06) 1px, transparent 1px);
  background-size: 24px 24px;
}
```

### 字体组合
| 角色 | 字体 | 类名 | 用途 |
|---|---|---|---|
| 无衬线主力 | `Inter` + `Noto Sans SC`（GanSpace） | `font-sans`（默认） | 正文、按钮、表单、导航 |
| 展示衬线 | `Fraunces` + `Noto Serif SC`（GanSpace） | `.font-serif-display` | `PageHeader` 标题、Auth 引言、Storefront 店名 |
| 等宽数字 | `JetBrains Mono` + `tabular-nums`（POS） | `.font-tabular` | **金额、订单号、电话、日期、数量、库存、积分** |

**铁律**：
- 一切数字、金额、时间、编号必须使用 `.font-tabular`（`font-feature-settings: "tnum" 1, "cv02" 1, "cv03" 1, "cv04" 1`），防止实时刷新时左右抖动。
- 大写小标签（`text-[11px] font-bold uppercase tracking-wider text-muted`）用于 KPI 标签、表单 `label`、列表分组头。

---

## 4. 核心结构模式（POS × GanSpace 骨架）

### 4.1 后台全套外壳（`Header` + 可折叠 `Sidebar` + `MobileNavBar`）
参考 `POS/src/App.tsx` & `POS/src/components/common/Header.tsx`：
- **顶部固定 Header**（`sticky top-0`、`backdrop-blur-md`）：
  - 左侧：移动端汉堡按钮 + 品牌首字母方块徽标 + 品牌字标 + 当前门店/工作区状态胶囊（绿点 Live / 琥珀点 Draft）。
  - 右侧：快捷外链（如 Storefront）+ **音效开关（SoundToggle）** + **日/夜主题切换（ThemeToggle）** + 退出按钮。
- **桌面端可折叠 Sidebar**（`w-60` 展开 / `w-[72px]` 折叠，状态存入 `localStorage`）：
  - 分组导航（`Workspace` / `Operations`），使用矢量图标（`Lucide` 或 `@phosphor-icons/react`），激活态用 `.nav-active`。
  - 底部固定当前账号/操作员信息卡。
- **移动端底部导航栏（`MobileNavBar`）+ 侧滑抽屉**：
  - `md:hidden fixed bottom-0 inset-x-0 h-14 backdrop-blur-md pb-safe`，放 4 个高频核心入口 + `More` 按钮呼出完整侧滑菜单。

### 4.2 氛围感分屏登录页（`AuthShell` / `LoginView`）
参考 `POS/src/components/auth/LoginView.tsx`：
- **左 55–60%**：深邃 `#0E1118` 氛围画布（或柔和渐变遮罩视觉图）+ 顶部品牌标识 + 左下角「半透明黑底胶囊（带脉冲绿点 `animate-pulse`）」+ `font-serif-display` 衬线引言 + 副标题。
- **右 40–45%**：**无卡片（Cardless）** 干净表单画布，右上角放音效/主题切换，表单带密码显隐切换与内联错误提示。

### 4.3 页头卡（`PageHeader`）+ 4 列 KPI 统计卡（`StatCard`）
参考 `POS/src/components/dashboard/OwnerDashboard.tsx`：
- `PageHeader`：左侧矢量图标圆角方片 + 大写小标签 chip + 衬线大标题 + 副标题；右侧放筛选器或主操作按钮。
- `StatCard`：四列网格（移动端两列），右上角 `w-9 h-9 rounded-full` 语义浅色圆片矢量图标，中间超大 `.font-tabular` 加粗数值，底部小字说明。

### 4.4 虚线分隔"收据式"列表卡
列表类内容（订单、客户、备货单、订单明细）装入 `.neo-card`：
- 头部使用 `border-b-2 border-dashed` 分隔；
- 行 hover 使用 `hover:bg-violet-tint/50 dark:hover:bg-[#1C2030]`；
- 金额/数量/订单号右对齐 + `.font-tabular`。

### 4.5 顾客端 Storefront & Checkout
- 头部：`violet-tint`（暗黑 `#0E1118`）+ 顶栏主题/音效开关 + 居中 `Powered by` 徽章 + 衬线店名；
- 分类筛选：胶囊按钮，激活态为紫底白字 + 硬边偏移阴影；
- 商品卡：`.neo-card-interactive` + 圆角商品图 + `.font-tabular` 单价；
- 底部浮动购物车条 + 底部滑入 `CartDrawer` + 虚线收据确认页 + `btn-whatsapp` 一键发送订单。

---

## 5. 组件规范（CSS 类清单）

| 类名 | 日间表现 | 夜间表现（`html.dark`） |
|---|---|---|
| `.neo-card` | `16px` 圆角 + `1.5px solid #1A1A1A` + `3.5px 3.5px 0 #1A1A1A` | `1px solid #242A3D` + `0 4px 20px -2px rgba(0,0,0,0.45)` |
| `.card-soft` | `14px` 圆角 + `1px solid #E7E3DC` + `1.5px` 轻阴影（次级容器） | `1px solid #202538` + `0 2px 10px rgba(0,0,0,0.3)` |
| `.card-warm` | `16px` 圆角 + `border-left: 4px solid #7C3AED` 强调卡 | `border-left: 4px solid #A78BFA` |
| `.neo-card-interactive` | hover 左上浮起 `(-1px,-1px)` + `:has()` 嵌套防护盾 | hover 边框变 `#8C6AFF` + 紫色微光阴影 |
| `.badge-editorial` | `#1A1A1A` 实心炭黑 + 白字 `8px` 圆角大写 | `#251E3E` 底 + `#C4B5FD` 紫字 |
| `.badge-soft` | `#F5F1EB` 暖灰底 + `1px solid #D8D5CF` | `#1C2030` 底 + `#283046` 边 |
| `.btn-primary` | 胶囊圆角 + `#7C3AED` + 紫色弥散阴影，hover 上浮 | 同左（高对比白字） |
| `.btn-outline` | 白底 + `1.5px` 炭黑边 + 偏移阴影，hover 上浮、active 按压 | `#161A28` 底 + `#283046` 边，hover 边框变 `#8C6AFF` |
| `.btn-whatsapp` | `#22C55E` + 炭黑硬边 + 偏移阴影 | `#22C55E` + 绿色弥散阴影 |
| `.input` | `12px` 圆角 + `#EFECE4` 底 + `#E5E1D8` 边；focus 紫边 + 白底 | `#10131D` 底 + `#283046` 边；focus `#8C6AFF` + 紫光环 |
| `.nav-active` | `#EDE9FE` 底 + 炭黑硬边 + `2px` 偏移阴影 | `#251E3E` 底 + `rgba(167,139,250,0.4)` 边 + 紫光阴影 |

---

## 6. 动效、音效与无障碍

- **WebAudio 触感音效（`src/utils/audio.ts`）**：零外部音频文件，纯 WebAudio 合成：
  - `sounds.playTap()`：按钮、Tab 切换、加购时的短促清脆点击音；
  - `sounds.playCheckoutSuccess()`：下单、保存、登录成功时的上行和弦提示音；
  - `sounds.playWarning()`：校验失败时的低音提示。
- **触控与无障碍**：所有交互目标 `min-height: 44px`，输入框具备清晰 `:focus` 紫光环，所有图标优先使用矢量图标（`Lucide` / `Phosphor`）。

---

## 7. 反模式黑名单（一眼看出"不像我做的"）

| ❌ 禁止 | ✅ 改用 |
|---|---|
| 在导航、KPI 卡、标题里堆砌 emoji（如 🏮🛒🍜⚠️🔗） | 统一使用 `Lucide` / `Phosphor` 矢量图标 + 语义色圆片 |
| 暗黑模式继续用刺眼纯黑偏移方块阴影 | 暗黑模式用 `#0B0D13` / `#131622` + 柔和阴影 + 紫色微光边框 |
| 只有日间没有夜间模式切换 | 顶栏标配日/夜主题切换 + 音效开关 |
| 左侧边栏不可折叠、移动端无底部导航 | 桌面端可折叠 Sidebar + 移动端 `MobileNavBar` + 抽屉 |
| 灰边框 `#E5E7EB` 卡片、8px 小圆角扁平按钮 | `.neo-card` + 胶囊按压按钮 + `.font-tabular` 等宽数字 |
| 骨架屏闪烁、渐变按钮、玻璃拟态大底卡片 | instant 渲染 + 纯色紫 CTA + 暖纸/黑曜石实体卡片 |
