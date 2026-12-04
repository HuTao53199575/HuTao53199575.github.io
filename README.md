# 胡桃的小窝

个人主页：https://hutao53199575.github.io/

粉紫色个人主页，含项目卡片、GitHub 贡献日历、深浅色主题、背景音乐和移动端导航。

## 文件

- `index.html`：介绍、项目、贡献图和公开联系链接。项目卡片直接写在 HTML 中，无需接口即可访问。
- `style.css`：响应式布局、配色和减少动态效果支持。
- `main.js`：主题记忆、移动导航、导航高亮、小幽灵互动与远程图片加载失败提示。
- `favicon.svg`：小花图标。

## 项目入口

- [ChemistryReview](https://github.com/HuTaoHome/ChemistryReview)：Android 化学知识点复习应用。
- [plugins-update](https://github.com/HuTaoHome/plugins-update)：云崽插件安装器。

更新项目时修改 `index.html` 的 `#projects` 区域。联系链接来自公开 GitHub 个人简介。

## 外部图片

头像使用 GitHub 公开头像。贡献日历通过 [GitHub Chart](https://github.com/2016rshah/githubchart-api) 加载 HuTao53199575 的真实贡献数据，颜色参数为 `d46b98`，缓存更新由该服务处理。手机等窄屏默认滚动到最近的贡献记录，并显示左右滑动查看全年的提示；手动浏览旧记录时保留浏览位置。图表无法加载时显示 GitHub 主页入口，不生成模拟贡献数据。

## 背景音乐

`assets/hu-tao-bloom.mp3` 是为页面原创合成的轻量循环配乐，无需向第三方加载。左下角悬浮音乐按钮点击播放，再次点击停止并回到开头，不自动播放，也不弹出额外面板。按钮支持深浅色主题和移动端安全区。要替换音乐，换掉该 MP3 即可。

## 部署

纯静态页面，无构建依赖。沿用 GitHub Pages 的 `main` 分支根目录部署即可。
