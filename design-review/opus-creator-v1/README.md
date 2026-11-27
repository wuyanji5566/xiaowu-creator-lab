# Opus Studio v1 · 本机评审稿

这是独立于正式站的桌面/手机首页评审版本。它只读取公开仓库现有素材；发布后通过 `/design-review/opus-creator-v1/` 访问，原站首页 `index.html`、作品永久链接和 Halo 内容保持不变。

## 本机查看

在 PowerShell 里从仓库根目录运行：

```powershell
cd "D:\伍老师个人网站优化\github-publish"
python -m http.server 8198 --bind 127.0.0.1
```

打开：

- 首页：<http://127.0.0.1:8198/design-review/opus-creator-v1/>
- 三张桌面 styleframe：<http://127.0.0.1:8198/design-review/opus-creator-v1/styleframes.html>
- 分镜：同目录的 `storyboard.md`

截图和动效验收证据：

- `out/qa/final-desktop-1440.png`：桌面首屏（1440px）
- `out/qa/final-desktop-fullpage.png`：桌面完整页面
- `out/qa/final-mobile-390.png`：手机首屏（390px）
- `out/qa/film-contact-sheet.jpg`：成片关键帧联系表
- `out/qa/review-report.md`：最终检查报告

## 重渲 24 秒静音片

要求本机有 Python 3、Pillow 和 FFmpeg。运行：

```powershell
cd "D:\伍老师个人网站优化\github-publish\design-review\opus-creator-v1"
python render.py
```

输出到 `media/opus-studio-film.mp4`、`media/opus-studio-poster.jpg`，静帧源和图层保存在 `media/frame-*.jpg`、`media/overlay-*.png`。源素材引用仓库中现有图片和《下一拍》原片，不下载或生成替代素材。更换画面时先改 `render.py` 顶部的路径和镜头文本，再运行命令。

## 线上预览与回退

线上预览：<https://xiaowu-creator-lab.onrender.com/design-review/opus-creator-v1/>

本评审稿作为独立目录发布到 GitHub `main` 后由 Render 静态站自动更新。要撤下线上评审稿，可在 Git 中回退本次只包含该目录的提交并推送；不需要还原首页或其他站点内容。

## 限制

- `media/opus-studio-film.mp4` 是 24 秒静音品牌提要，影片节选、演示界面和流程示意按镜头注明，不等同于项目验收或已运行系统。
- 网页中的《下一拍》播放器指向仓库现有 5 分 37 秒原片；运行离线静态预览时本机 `upload/bf844442c5b76d88f322f5563641fd50.mp4` 必须存在。
- 这是独立评审稿，不是正式网站替换版；评审稿在线可访问，正式首页仍保持原样。
