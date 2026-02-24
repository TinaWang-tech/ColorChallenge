# 色彩敏感度挑战 (Color Sensitivity Challenge)

一个面向艺术生的色彩敏感度测试游戏，挑战在极其相似的色块中找出差异。

## 部署到 Vercel 指南

由于我无法直接访问您的 GitHub 或 Vercel 账户，请按照以下步骤手动操作：

### 1. 准备代码
如果您是在 AI Studio 中运行，请确保下载或复制所有项目文件到您的本地电脑。

### 2. 发布到 GitHub
1. 在 GitHub 上创建一个新的仓库。
2. 在本地项目根目录下运行：
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin <您的仓库URL>
   git push -u origin main
   ```

### 3. 部署到 Vercel
1. 登录 [Vercel](https://vercel.com)。
2. 点击 **"Add New"** -> **"Project"**。
3. 导入您刚刚创建的 GitHub 仓库。
4. Vercel 会自动识别这是一个 **Vite** 项目：
   - **Framework Preset**: Vite
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
5. 点击 **"Deploy"**。

### 4. 环境变量 (可选)
如果您的应用未来需要使用 Gemini API，请在 Vercel 项目设置的 **Environment Variables** 中添加 `GEMINI_API_KEY`。

## 技术栈
- React 19
- Vite
- Tailwind CSS 4
- Motion (动画)
- Lucide React (图标)
