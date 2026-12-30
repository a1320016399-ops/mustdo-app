<p align="center">
  <img src="public/icons/icon-180.png" width="96" alt="必做清单图标" />
</p>

<h1 align="center">必做清单 · iOS Web App</h1>

<p align="center">
  由原 Android / React Native 应用转换而来的离线 PWA。<br />
  不需要 Xcode、不需要签名、不需要 App Store，也不需要生成 .ipa 安装包。<br />
  发布到 GitHub Pages 后，用 iPhone Safari 打开并“添加到主屏幕”，即可像 App 一样全屏使用。
</p>

<p align="center">
  <strong>在线使用：</strong>
  <a href="https://a1320016399-ops.github.io/mustdo-app/">https://a1320016399-ops.github.io/mustdo-app/</a>
</p>

<p align="center">
  <img src="screenshots/home.png" width="30%" alt="必做清单" />
  <img src="screenshots/templates.png" width="30%" alt="模板管理（多月）" />
  <img src="screenshots/multi.png" width="30%" alt="多月" />
</p>

## 功能

- **必做清单**：每日 / 每周 / 每月 / 多月 四个分类，按模板生成清单，完成一项勾选一项。
- **所有清单跨周期保留**：每日清单不会在次日自动清空，每周清单不会在周一自动清空，每月清单不会在次月 1 日自动清空，多月清单也不会自动重置；只有手动点击刷新才会重新生成。
- **多月清单**：与每月清单采用同一套逻辑和显示——从“多月”模板生成任务、勾选完成、手动刷新，不再有物资更换卡片或单独的物资入口。
- **模板管理支持多月**：模板页现在有每日 / 每周 / 每月 / 多月四个分类，可添加、编辑、删除、排序和清零多月模板。
- **旧物资数据迁移**：原“物资”数据和 1.2.0 的“多月更换”记录会转换为多月模板；旧 `mustdo_supplies`、`mustdo_multi_items` 原样保留。已有数据的用户升级时会自动生成第一份多月清单，全新安装的用户需要点击“生成清单”。原“下次更换月份 / 上次更换”字段不再进入新版清单逻辑（新版和每月一致），旧记录仍完整保留。
- **离线可用**：首次联网打开后，页面、图标和脚本会缓存到本机，断网也能继续使用。
- **iPhone 主屏幕体验**：独立图标、启动图、全屏显示、安全区域适配，以及 iOS 首次访问时的“添加到主屏幕”提示。
- **纯本地存储**：不依赖服务器，不需要登录，不上传任何数据。

## 清单刷新规则

- **每日清单**：生成后会一直保留，即使到了第二天也不会自动清空；只有点击首页右上角的刷新按钮才会重新生成并开始新的日清单。
- **每周清单**：生成后会一直保留，即使到了下周一也不会自动清空；只有点击首页右上角的刷新按钮才会重新生成并开始新的周清单。
- **每月清单**：同理，到了下个月 1 日也不会自动清空；只有手动刷新才会重新生成并开始新的月清单。
- **多月清单**：与每月清单完全一致，不会自动重置；只有点击首页右上角的刷新按钮才会重新生成。
- **手动刷新每日/每周/每月/多月清单**：会清除当前清单里的所有任务进度，并按最新模板重新生成；模板的累计完成次数不会因此清零。
- 升级到 1.3.0 后，如果旧数据还没有“当前清单周期”标记，会自动保留升级前正在显示的那一批清单，不会因为跨天/跨周/跨月而丢失。

## 最快的发布方式（GitHub 网页操作）

发布只需要 3 步，全程可以不用命令行。

> **只想尽快上线？** 新建仓库后，直接打开本项目的 `docs/` 文件夹，把里面的全部内容上传到**仓库根目录**；然后 Pages 选择 `main` + `/ (root)` 即可，不需要上传源码。下面的步骤以“保留源码”的完整上传方式为例。  
> 如果你拿到的是 zip 压缩包，请先解压；GitHub 网页上传的是解压后的文件和文件夹。

### 1. 新建仓库

登录 GitHub，点击右上角 **+ → New repository**。

- Repository name：例如 `mustdo-app`
- 选择 **Public**（免费 GitHub Pages 通常要求公开仓库）
- 不需要勾选 “Add a README file”
- 点击 **Create repository**

### 2. 上传文件

在新仓库页面点击 **uploading an existing file**。

把本项目文件夹 **`mustdo-ios-web` 里的全部内容**拖进去上传：

- 保留 `docs/`、`src/`、`public/` 等目录结构
- 不要上传 `node_modules/` 和 `.npm-cache/`（即使上传了也不会影响运行，但体积会大很多）
- 上传完成后点击 **Commit changes**

> 只发布、不想保留源码的极简做法：只把 `docs/` 文件夹里的全部内容，直接上传到仓库根目录。后面的 Pages 选项改为 **`/ (root)`** 即可。

### 3. 开启 GitHub Pages

进入仓库 **Settings → Pages**：

- **Build and deployment → Source**：选择 `Deploy from a branch`
- **Branch**：选择 `main`
- **Folder**：选择 `/docs`
- 点击 **Save**

等待约 1–3 分钟，页面会显示你的网址：

```text
https://你的GitHub用户名.github.io/你的仓库名/
```

例如仓库叫 `mustdo-app`，网址就是：

```text
https://你的GitHub用户名.github.io/mustdo-app/
```

> 如果你选择的是“只上传 docs 内容”的极简做法，Folder 要选 `/ (root)`。  
> 如果上传后仓库默认分支叫 `master`，Branch 就选 `master`。

## 添加到 iPhone 主屏幕

> **建议先完成下面的安装，再从主屏幕图标打开并录入数据。** iOS 会把主屏幕 Web App 和 Safari 标签页的本地数据放在两个互相隔离的空间里，Safari 里已经录入的记录不会自动出现在主屏幕应用里，反之亦然。详情可参考 Apple 的官方说明：[What's new in web apps](https://developer.apple.com/videos/play/wwdc2023/10120/?time=553)。

1. 用 **Safari**（不是微信、QQ 等 App 的内置浏览器）打开上面的网址。
2. 点击底部中间的 **分享** 按钮。
3. 在菜单中向下滑，点击 **添加到主屏幕**。
4. 名称保持 `必做清单`，点击右上角 **添加**。
5. 回到主屏幕，从新出现的“必做清单”图标启动，再开始录入数据。

首次打开需要联网；加载完成后，离线也能打开。应用内也有一个小提示条，会说明这个操作，点 × 可以关闭。

如果你已经在 Safari 标签页里录入了数据，又想搬到主屏幕应用里：目前的网页版没有内置导入/导出，需要重新录入一次；后续可以再增加备份功能。

## 数据说明（重要）

- 数据保存在当前浏览器 / 当前站点的 `localStorage` 中，换手机、换浏览器、换域名都不会自动同步。
- 当前每日/每周/每月/多月的周期标记分别保存在 `mustdo_active_daily`、`mustdo_active_weekly`、`mustdo_active_monthly`、`mustdo_active_multi` 中；只有手动刷新时才会更新，所以跨过次日、周一、月初后仍然显示原来的清单。
- 旧物资键 `mustdo_supplies` 和旧多月键 `mustdo_multi_items` 都保持原样不删除；第一次打开 1.3.0 时会把它们转换成 `mustdo_templates` 里的多月模板，并用 `mustdo_multi_templates_migrated` 记录迁移状态。
- **iOS 主屏幕 Web App 与 Safari 的本地存储相互隔离**：两者不会共享 `localStorage`，所以请先安装到主屏幕，再从图标打开使用；已经在 Safari 里录入的数据不会自动带过去。参考 [Apple WWDC23: What's new in web apps](https://developer.apple.com/videos/play/wwdc2023/10120/?time=553)。
- **原 Android 应用里的数据不会自动迁移过来**，需要在新网页版中重新添加；这是浏览器与 Android 本机存储相互隔离导致的。
- 清除 Safari 网站数据、卸载主屏幕应用后清除数据，或者删除本站数据，都会让记录丢失。
- 应用没有账号、云同步、系统通知或后台任务；它是一个可离线安装的网页应用，不是 App Store 原生应用。
- 同一个站点地址下的数据会保留；如果把仓库改名或换成自定义域名，地址会改变，数据不会自动带过去。
- GitHub 仓库公开时，源码里的默认模板文案、默认多月模板和页面地址对知道链接的人可见；应用里的实际记录只保存在你的设备上。页面已经加了 `noindex`，搜索引擎通常不会收录。

## 本地预览与修改

需要 Node.js 22 或更新版本。

```bash
cd mustdo-ios-web
npm install
npm run dev
```

浏览器打开终端提示的地址即可预览。正式构建：

```bash
npm run build
npm run preview
```

`npm run build` 会做三件事：

1. 检查 TypeScript 类型
2. 把静态网站输出到 `docs/`
3. 扫描 `docs/`，生成带版本哈希的 Service Worker 离线缓存清单

修改源码后重新执行 `npm run build`，把更新后的 `docs/` 一并提交到 GitHub，等待 Pages 更新即可。只修改清单、模板或多月模板则不需要重新构建，直接在应用里操作即可。

## 目录结构

```text
mustdo-ios-web/
├─ docs/                 # 构建后的完整网站，GitHub Pages 直接发布这个目录
├─ public/
│  ├─ icons/             # PWA / Apple Touch 图标
│  ├─ splash/            # iPhone、iPad 启动图
│  ├─ manifest.webmanifest
│  └─ .nojekyll
├─ scripts/
│  ├─ generate-icons.py  # 重新生成图标和启动图（可选）
│  └─ generate-sw.mjs    # 生成 Service Worker 预缓存清单
├─ src/
│  ├─ pages/             # 清单、模板管理两个页面
│  ├─ components/        # 图标、弹窗、表单等
│  ├─ data/              # 数据模型、默认模板、本地存储逻辑
│  ├─ utils/             # 日期周期、格式化、设备判断
│  ├─ App.tsx
│  └─ styles.css
├─ index.html
├─ package.json
├─ tsconfig.json
└─ vite.config.ts
```

## 技术实现

- React 19 + TypeScript + Vite
- 纯静态站点，相对路径构建，支持 `https://用户名.github.io/仓库名/` 这种子路径
- 自定义 `manifest.webmanifest`：`standalone` 显示模式、图标、主题色
- 自定义 Service Worker：预缓存全部资源；导航请求网络优先、离线回退到应用外壳
- `apple-touch-icon`、`apple-touch-startup-image`、`viewport-fit=cover`、安全区域适配
- 原应用的 AsyncStorage 数据逻辑迁移为 `localStorage`，默认模板和默认多月模板保持一致；原物资/多月更换数据自动迁移为多月模板

## 已完成的验证

- TypeScript 类型检查和生产构建通过
- 浏览器自动化流程：生成清单、完成任务、刷新后持久化、模板增删改/排序/清零、多月模板管理
- 1.1.0 专项测试：模拟跨月（2026-12-31 → 2027-01-01）和跨周（2027-01-04 周一）后，每周/每月旧清单继续保留；手动刷新后才生成新周期清单；旧数据无 active 标记时自动回退到最近一批清单
- 1.2.0 专项测试：新增多月分类、移除底部物资入口、每日/多月不自动刷新、旧物资数据迁移
- 1.3.0 专项测试：多月与每月一致的清单/进度/刷新流程、模板管理四个分类、旧物资/旧多月数据转换为多月模板并保留旧 key、已有用户自动生成首份多月清单、跨天/跨周/跨月不自动清空
- 移动端视口 320、390、430 像素以及 iPad、桌面端无横向溢出
- 模拟 GitHub Pages 子路径（`/mustdo-app/`）下的资源加载、Service Worker 注册和离线刷新
- 自定义 iOS 安装提示、清单进度、确认弹窗和表单交互

说明：自动化测试使用的是 Chromium 的移动设备模拟；当前环境没有真实 iPhone，因此没有做真机 Safari 测试。发布后建议在 iPhone 上实际打开一次，确认“添加到主屏幕”和离线启动。

## 常见问题

**打开后是 404 或空白页？**

确认仓库里 `docs/index.html` 存在，并且 Pages 的 Folder 选的是 `/docs`（或采用极简做法时选 `/ (root)`）。刚保存 Pages 设置后需要等待 1–3 分钟。

**看不到“添加到主屏幕”？**

必须用 Safari 打开站点，不要用微信内置浏览器。点击 Safari 底部的分享按钮，菜单需要向下滑才能看到“添加到主屏幕”。无痕模式下也不建议发布/安装。

**为什么没有生成 iOS 安装包？**

按要求没有生成 `.ipa`。这个方案是通过 GitHub Pages + PWA 的方式在 iPhone 上运行；不需要 Mac、Xcode 或开发者账号。它可以在主屏幕以独立图标全屏启动，并支持离线使用。

**改了模板后网页没有变化？**

模板、完成次数和多月模板数据会自动保存在当前设备的浏览器里，不需要重新构建。修改任意模板后，当前清单都不会自动重新生成，需要点击首页右上角的刷新按钮，才会按最新模板重建。只有修改源码或样式时，才需要重新执行 `npm run build` 并上传新的 `docs/`。

## 更新记录

- **1.3.0**：多月改为与每月一致的模板清单逻辑，模板管理支持多月；旧物资/旧多月记录转换为多月模板，旧 key 与字段保留；已有数据的用户升级时自动生成首份多月清单。
- **1.2.0**：新增“多月”分类入口并移除底部“物资”入口；每日清单也改为手动刷新才更新；该版本的多月仍是物资卡片形态，已由 1.3.0 替换。
- **1.1.0**：每周/每月清单改为跨周期保留，不再在周一或月初自动清空；只有手动刷新才会重新生成。
- **1.0.0**：从原 Android 应用迁移的首个 GitHub Pages / PWA 版本。
