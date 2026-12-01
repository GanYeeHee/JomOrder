# 🎨 My Design System — "Warm Editorial Neo-Brutalism"

> **一套跨项目的统一设计语言。** 适用：SaaS 后台、电商前台、POS、仪表盘、营销页。
> 参考实现：JomOrder（`jomorder/src/app/globals.css`）、TAPAU POS、GanSpace。

---

## 1. 设计哲学（一句话说清）

**「暖调极简编辑风 × 轻新粗野主义」**
温暖舒适的纸感底色承载内容，硬朗的炭黑描边 + 偏移阴影赋予界面"物理按键感"。
内容是编辑杂志（衬线大标题、大写小标签），交互是实体开关（按下会位移）。

**三个关键词**：Paper（纸感）· Press（按压）· Print（排印）。

---

## 2. 色彩系统（Color Tokens）

### 日间模式（默认）

| 语义角色 | Token | 色值 | 用途 |
|---|---|---|---|
| 全局底色 | `--background` | `#F6F4EE` | 暖米白纸张底色，页面 body |
| 卡片表面 | `--surface` | `#FFFFFF` | 卡片、弹窗、抽屉底色 |
| 柔化辅助区 | `--surface-soft` | `#EFECE4` | 输入框底、次级容器 |
| 品牌主色 | `--primary` | `#7047EB` | 主按钮、CTA、激活图标 |
| 主色悬停 | `--primary-hover` | `#5F35DF` | 按钮 hover |
| 主色按压 | `--primary-active` | `#4F28CE` | 按钮 active |
| 辅助亮紫 | `--accent` | `#8C6AFF` | 次级强调 |
| 紫调底 | `--violet-tint` | `#EDE8F5` | 徽章、选中高亮、侧边栏激活底 |
| 主文字/硬边框 | `--foreground` | `#18181B` | 标题正文 + **所有硬边框** |
| 次级文字 | `--muted` | `#6B6864` | 说明文字 |
| 弱边框 | `--border-subtle` | `#E2DFD7` | 非强调分割线 |

**语义色**（状态）：成功 `emerald-500` / 警告 `amber-500` / 危险 `red-500` / WhatsApp 绿 `#22C55E`。语义色永远不用于大面积底色，只用于小图标圆片、徽章、文字。

**铁律**：
- ❌ 不用深色大面积背景（Storefront 头部用 `violet-tint` + 炭黑下边框，不用黑底）
- ❌ 不用渐变按钮、玻璃拟态、紫蓝 AI 渐变
- ✅ 边框永远用炭黑 `#18181B`（1.5px 卡片 / 2px 强调），弱分割才用 `--border-subtle`

### 夜间模式（预留，结构同 Light）

底 `#1C1917` · 卡片 `#251E3E` · 主色 `#7C3AED` · 边框 `#7C3AED` 微光阴影。Token 全部走 CSS 变量，加 `.dark` 类即可切换，组件代码零改动。

---

## 3. 字体排版（Typography）

| 角色 | 字体 | Tailwind 类 | 用途 |
|---|---|---|---|
| 无衬线主力 | Plus Jakarta Sans + Noto Sans SC | `font-sans`（默认） | 正文、按钮、表单 |
| 展示衬线 | Playfair Display + Noto Serif SC | `.font-serif-display` | 页面大标题、hero、引言 |
| 等宽数字 | JetBrains Mono + `tabular-nums` | `.font-tabular` | **价格、金额、订单号、数量、时间戳** |

**铁律**：
- 每个页面只有一个衬线大标题（页头卡里），层级靠字号+字重，不靠颜色
- **一切数字展示都用 `.font-tabular`**——实时跳动的金额/库存不会左右抖动
- 大写小标签（`uppercase tracking-wider text-[11px] font-bold`）是"编辑感"的关键配件，用在页头 chip、统计卡标签、表单分组标题

Next.js 加载（`layout.tsx`）：

```tsx
import { Plus_Jakarta_Sans, Playfair_Display, JetBrains_Mono } from "next/font/google";
const jakarta = Plus_Jakarta_Sans({ variable: "--font-jakarta", subsets: ["latin"] });
const playfair = Playfair_Display({ variable: "--font-playfair", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });
// <html className={`${jakarta.variable} ${playfair.variable} ${jetbrains.variable}`}>
```

---

## 4. 结构性模式（这是"一致性"的核心 ⭐）

> 之前只搬了颜色却不像，问题就出在缺这些**固定版式模式**。任何项目都复用这 6 个模式。

### 4.1 分屏 Auth 页（`AuthShell` 组件）

登录/注册一律左右分屏：
- **左 50%**：品牌渐变紫面板（`from-[#2b1a5e] via-[#7047eb] to-[#a78bfa]`）+ 顶部 emoji 品牌符号 + 底部「黑底胶囊状态 chip（带绿点）」+ 衬线引言大字 + 说明
- **右 50%**：暖米白底 + 品牌字标 + 衬线 "Welcome back" + 表单 + 底部 `🔒 Multi-Tenant RLS Secure Cloud` 信任徽章

### 4.2 页头卡（`PageHeader` 组件）

每个页面顶部一张通栏卡片：
```
[ANALYTICS 大写chip]        ← violet-tint 描边胶囊
Store Overview             ← 衬线 3xl 标题
Wednesday, 2 Dec · 店名    ← muted 副标题（含日期/上下文）
                    [右侧操作按钮区]  ← 主行动放这里
```

### 4.3 统计卡（`StatCard` 组件）

四列网格（移动端两列）：
```
TODAY'S ORDERS        [🧾]   ← 大写标签 + 右上彩色圆片图标（violet/green/amber/red 语义）
0                            ← .font-tabular 3xl 特粗
Marked as paid today         ← muted 小注
```

### 4.4 列表卡（"收据"模式）

列表类内容（订单、客户、流水）装进一张 `.neo-card`，**头部区用 2px 虚线分隔**：
```
Recent orders（衬线标题）          View all ↗
─────────────────── (border-dashed)
行 1 ──────────────────
行 2 ──────────────────
```
行 hover 用 `bg-violet-tint/50`。金额/编号列永远右对齐 + `.font-tabular`。

### 4.5 侧边栏（Dashboard 骨架）

- 左侧固定 `w-64`，`border-r-2 border-ink`，白底
- 顶部：品牌字标（Jom**Order** 第二字上色）+ 当前店铺/工作区名（`.font-tabular` 小字）
- 导航项：圆角 14px，激活态 = `violet-tint 底 + 2px 炭黑边 + 2.5px 偏移阴影`；未激活 hover 才出现边框
- 底部：次级操作（View my store / Log out），`mt-auto` 推到底
- 移动端：导航条横向滚动

### 4.6 顾客侧 Storefront（对外页面）

- 头部：`violet-tint` 底 + 居中 `Powered by X` 描边徽章 + 衬线店名 + 描述，**`border-b-2 border-ink` 收边**
- 商品卡：`.neo-card` + 图片 `rounded-2xl border-2 border-ink`
- 浮动购物车条：底部固定、`border-t-2 border-ink`、紫 CTA 左右分布（左数量右金额）
- 分类筛选：胶囊 chip，激活 = 紫底白字 + 炭黑边 + 偏移阴影

---

## 5. 组件规范（CSS 类清单，直接复制）

### 触感卡片

```css
.neo-card             /* 20px 圆角 + 1.5px 炭黑边 + 2.5px 偏移阴影 */
.neo-card-interactive /* hover 左上浮起 translate(-1px,-1px)，active 右下按压 */
```

### 按钮（全部胶囊圆角，触控目标 ≥44px）

```css
.btn          /* 基础：rounded-full + min-h/min-w 44px + font-semibold */
.btn-primary  /* 紫底白字 + 紫色弥散阴影 0 4px 14px rgba(112,71,235,.35)；active 按压位移 */
.btn-outline  /* 白底炭黑边 + 偏移阴影；hover 浮起 */
.btn-whatsapp /* WhatsApp 绿 #22C55E + 炭黑边 + 偏移阴影（对外品牌色保留但加硬边） */
```

### 表单

```css
.input  /* rounded-2xl + surface-soft 底 + subtle 边；focus 边变紫 + 底变白 */
.label  /* text-sm font-semibold */
```

### 徽章 & 小配件

```css
.badge          /* 圆角胶囊小标签 */
.badge-outline  /* violet-tint 底 + 炭黑边 —— 状态/筛选/页头 chip 通用 */
.nav-active     /* 侧边栏/Tab 激活态 */
.touch-target-min /* 强制 44px 最小触控区（WCAG Target Size） */
```

---

## 6. 动效与多感官反馈

| 场景 | 动效 | 参数 |
|---|---|---|
| 卡片 hover | 左上浮起 | `translate(-1px,-1px)` + 阴影加深，120ms ease |
| 按钮按下 | 右下按压 | `translate(1.5px,1.5px)` + 阴影缩到 1px |
| 弹窗/抽屉 | 底部滑入 | 圆角 24px 顶部 + 桌面端居中带偏移阴影 |
| 成功时刻（下单/结账） | `canvas-confetti` 礼花 | 紫色系粒子（`#7047EB` `#8C6AFF`），1.5s |
| 按键/结账音效 | `src/utils/audio.ts` WebAudio 合成 | 短促 click / 上行双音 success |
| 全局 | 不用骨架屏闪烁；页面切换无动画（instant） | — |

---

## 7. 无障碍与触控（不可妥协）

- 触控目标 **≥44×44px**，目标之间 **≥8px** 间距（WCAG 2.5.8 / iOS 44pt / Android 48dp）
- 所有交互控件有可见 focus 态（input focus 紫边）
- 数字对比度：正文炭黑 on 米白 ≈ 13:1；白字 on 电光紫 ≈ 5.2:1 ✅
- 图标若仅装饰：`aria-hidden`；有意义：提供文字替代

---

## 8. 新项目套用清单（Copy-Paste 启动包）

开新系统时按顺序做：

1. **复制 `globals.css`**（token + 组件类，改品牌主色只需换 `--primary` 三档）
2. **`layout.tsx` 挂三套字体**（Jakarta / Playfair / JetBrains）
3. **复制 3 个共享组件**：`auth-shell.tsx`、`page-header.tsx`（PageHeader + StatCard）、`nav-link.tsx`
4. **页面骨架**：Dashboard = 侧边栏(4.5) + PageHeader(4.2) + StatCard 网格(4.3) + 列表卡(4.4)；对外页 = Storefront 模式(4.6)；Auth = 分屏(4.1)
5. **自查一致性**（对照截图）：
   - [ ] 每页只有一个衬线标题，在页头卡里
   - [ ] 所有数字都是 `.font-tabular`
   - [ ] 卡片有炭黑边+偏移阴影，按钮按下会位移
   - [ ] 大写 chip / 标签无处不在（编辑感）
   - [ ] 无渐变按钮、无玻璃拟态、无深色大底
6. 让 ui-ux-pro-max skill 做交叉验证：
   ```bash
   python ~/.agents/skills/ui-ux-pro-max/src/ui-ux-pro-max/scripts/search.py "<产品关键词>" --domain product -n 3
   ```

---

## 9. 反模式黑名单（一眼看出"不像我做的"）

| ❌ 禁止 | ✅ 改用 |
|---|---|
| 圆角 8px 小按钮、扁平无阴影 | 胶囊按钮 + 偏移阴影 |
| 灰边框 `#E5E7EB` 做卡片描边 | 炭黑 `#18181B` 1.5px |
| Inter / system-ui 默认字体 | Jakarta + Playfair 组合 |
| 数字用普通字体 | `.font-tabular` |
| 深色 hero 大底 | `violet-tint` 底 + 炭黑收边 |
| 渐变 CTA、玻璃卡 | 纯色紫 CTA + 纸感卡片 |
| 图标铺满导航 | emoji 图标圆片（后期换 Phosphor） |
| 骨架屏 / 淡入动画 | instant 渲染 + 按压位移反馈 |
