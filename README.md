# 自由与热爱 · 个人博物馆（GitHub Pages 版）

数据驱动的个人网站：**改内容只动 `content.json`，永远不用碰 `index.html`。**

## 目录结构

```
museum-site/
├── index.html      # 网页骨架 + 渲染逻辑（不用改）
├── content.json    # 全部网站内容（只改这个）
├── assets/         # 图片（新增展品图片放这里）
└── README.md       # 本说明
```

## 日常更新流程（三步）

1. 用任意编辑器（VS Code / 记事本）打开 `content.json`；
2. 照抄一个现有条目块，改字段，保存；
3. 推送：

```powershell
git add .
git commit -m "新增藏品"
git push
```

约 1 分钟后刷新网站即生效。

## content.json 字段说明

- `site`：主题词、motto、署名、页脚。`themeAccent` 是主题词中标红的那个字。
- `halls[]`：三个展馆。羽毛球/电影馆用 `items`，AI 馆用 `works`。
  - `items` 条目：`date` 日期、`title` 标题、`tags` 标签数组、`demo` 填 `true` 会显示"示例藏品"虚线标签（正式藏品填 `false`）、`quote` 一句话引文、`body` 展开后的感悟正文。
  - `works` 条目：`img` 图片相对路径（如 `assets/xxx.png`）、`tag` 分类、`title`、`desc`、`status` 状态文字。
  - `empty`：馆尾"虚位以待"占位文案，删掉该字段即不显示。
- `about`：`bio` 小传段落数组、`now` 近况（带日期）。

注意事项：

- JSON 语法严格：字符串用双引号，逗号不能多也不能少，中文引号“”写在字符串内部没问题；
- 改完可先把 JSON 粘到 https://www.jsonlint.com 校验，或直接本地预览；
- 新增图片：文件放进 `assets/`，`img` 字段写 `assets/文件名.png`（相对路径，不要写绝对路径）；
- 想加第四个展馆：复制一个 `halls` 块，改 `id`（英文，用于锚点）、`no`、`title` 即可，导航和首页入口会自动生成。

## 本地预览

`file://` 双击打开无法读取 JSON（浏览器安全限制），需起一个本地服务器：

```powershell
cd museum-site
python -m http.server 8000
# 浏览器访问 http://localhost:8000
```

## 首次部署到 GitHub Pages

1. 在 github.com 新建仓库（如 `museum`，Public，不要初始化 README）；
2. 本目录执行：

```powershell
git init
git add .
git commit -m "开馆"
git branch -M main
git remote add origin https://github.com/<你的用户名>/museum.git
git push -u origin main
```

3. 仓库页面 → Settings → Pages → Source 选 `Deploy from a branch` → Branch 选 `main` / `(root)` → Save；
4. 一两分钟后访问 `https://<你的用户名>.github.io/museum/`。

## 备选托管（国内访问更稳）

同一仓库可一键导入 Vercel（vercel.com → New Project → 选该仓库 → 框架选 Other → Deploy），
得到 `xxx.vercel.app` 域名，推送后自动更新，无需任何额外配置。
