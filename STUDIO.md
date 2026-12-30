# 万象由心 · 本机评审版

## 开始浏览
在 Windows PowerShell 依次运行

    Set-Location -LiteralPath 'D:\伍老师个人网站优化\wu-studio'
    python -m http.server 5188 --bind 127.0.0.1

浏览器打开 http://127.0.0.1:5188/ 。若已在运行，直接打开。端口占用可把命令和链接一起改成 5189。Ctrl+C 停止自己启动的服务。首次进入有开场，同一标签再访问会跳过，开新标签重看。?concept=B 与 ?concept=C 对照另两种首屏和作品构图。

## 修改顺序
1. 先运行 git status -sb。评审分支 codex/wu-studio-dec12 与原目录 github-publish 独立。未确认前不要推送。
2. 首页在 index.html。作品一行一个 article，以 piece- 编号。保留已有编号，增加作品用新编号。data-k 里空格分隔的 1 至 6 依次对应影视、商业、视觉、网站、工作流、学员。7 为线下活动，8 为近期新作，9 为葡萄专题。更新新作时移除旧作的 8 标记。封面 href 保留原地址，有原片才加 data-movie。同步维护静态数量和相关作品锚点。学员署名只写学员实践。勿放未脱敏聊天。
3. 样式优先改 studio/shared.css 的变量、studio/site.css 的首页、studio/inner.css 的内页。direction-b.css 负责沿用章节。direction-b.js 负责导航与两个弹窗，studio/experience.js 管作品和时间线，studio/lens.js 管肖像边缘。GSAP 和 ScrollTrigger 均为 3.13.0，本地分发文件保留许可头。无需前端构建。
4. 详情正文在本地 Halo 修改。按 README 原流程导出前先备份，禁止使用 --replace-home。导出器结尾调用 tools/studio_pages.py 给 92 个现有主题页统一挂载样式并补有匹配封面的影片。单独补挂运行 python tools/studio_pages.py 。新导出目录需一并保留本仓库首页、studio、direction-b 文件及资产。新增档案仍需手动编入首页。
5. 执行 python tools/verify_static_export.py . 及 git diff --check 。在浏览器检查首屏、播放、返回和二维码。发布配置未改，正式发布需另行确认。

## 安全回看旧版
用第二个 PowerShell 窗口运行

    Set-Location -LiteralPath 'D:\伍老师个人网站优化\github-publish'
    python -m http.server 5189 --bind 127.0.0.1

访问 http://127.0.0.1:5189/ 。重构前基线 5f8b19b。如需在评审目录撤回本次提交，先确认 git status --short 无输出，git log -1 确认是本次评审提交，再用 git revert --no-edit HEAD。已有后续改动时使用明确提交号，遇到冲突可用 git revert --abort。无需改线上版本。

## 2026-12-30 新版 D
默认使用电影选映版，样式在 studio/edition.css，首屏选片在 index.html 的 premiere。?concept=A 可对照原首屏。D 版开场使用 CSS 短动画，尊重减少动态效果。

## 2026-12-30 四幕动效版
本机首页 / 默认启用 studio/director.css 与 studio/director.js。/?concept=D 对比上一版，/?concept=A 回看水墨版。左右箭头切换肖像和三部影片，点击播放才加载视频，Esc 关闭播放器。手机与平板将切换画面限定在选片栏上方。首页选片来自 index.html 的 premiere，影片简介优先取作品库同一视频的首句，第二幕影片文案在 director.js 中单独设置。
