"""Render the silent 24s Opus Studio film from existing, verified assets.

Requirements: Python 3, Pillow and FFmpeg available on PATH.
This is a deterministic, editable FFmpeg/Pillow project; no generated images/audio.
"""
from pathlib import Path
import subprocess
import tempfile

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
HERE = Path(__file__).resolve().parent
OUT = HERE / "media"
FPS = 25
SIZE = (1920, 1080)
FONT_REG = Path("C:/Windows/Fonts/msyh.ttc")
FONT_BOLD = Path("C:/Windows/Fonts/msyhbd.ttc")
INK, PAPER, STONE, RED = "#171815", "#EAE5DA", "#AAA99F", "#A84635"
PORTRAIT = ROOT / "assets/direction-b/portrait-studio-reference.png"
FILM = ROOT / "upload/bf844442c5b76d88f322f5563641fd50.mp4"
FILM_POSTER = ROOT / "assets/direction-b/next-shot.webp"
CORA = ROOT / "upload/cora-creator-business-os-cover.png"
AGENT = ROOT / "assets/direction-b/agent.webp"


def font(size: int, bold: bool = False):
    path = FONT_BOLD if bold else FONT_REG
    if not path.exists():
        raise FileNotFoundError(f"Required Chinese font not found: {path}")
    return ImageFont.truetype(str(path), size)


def fit(image: Image.Image, size, anchor=(0.5, 0.5)):
    image = image.convert("RGB")
    w, h = size
    scale = max(w / image.width, h / image.height)
    image = image.resize((round(image.width * scale), round(image.height * scale)), Image.Resampling.LANCZOS)
    x = round((image.width - w) * anchor[0])
    y = round((image.height - h) * anchor[1])
    return image.crop((x, y, x + w, y + h))


def contain(image: Image.Image, size, background):
    canvas = Image.new("RGB", size, background)
    image = image.convert("RGB")
    image.thumbnail(size, Image.Resampling.LANCZOS)
    canvas.paste(image, ((size[0] - image.width) // 2, (size[1] - image.height) // 2))
    return canvas


def label(draw, text, xy, size=22, color=STONE, bold=False):
    draw.text(xy, text, font=font(size, bold), fill=color, stroke_width=0)


def make_scene(index: int, duration: float):
    base = Image.new("RGB", SIZE, INK if index in (0, 3, 5) else PAPER)
    layer = Image.new("RGBA", SIZE, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)

    if index == 0:
        portrait = Image.open(PORTRAIT).convert("RGB").resize((810, 1080), Image.Resampling.LANCZOS)
        base.paste(portrait, (1110, 0))
        d.rectangle((0, 0, 1120, 1080), fill=(17, 18, 16, 255))
        d.rectangle((126, 210, 176, 214), fill=RED)
        label(d, "成都  /  独立创作者工作室", (126, 170), 32, STONE)
        label(d, "伍老师", (118, 350), 108, PAPER, True)
        label(d, "AI 独立创造者", (120, 485), 76, PAPER, True)
        label(d, "从真实问题出发，用 AI 把想法做成", (126, 635), 34, "#C3C2B9")
        label(d, "作品、产品与可用的工作流。", (126, 686), 34, "#C3C2B9")
        label(d, "发愿不断创造价值，以道御术。", (126, 928), 34, "#D9CDB7")
    elif index == 1:
        # Keep the source film's own subtitles unobstructed; the webpage carries
        # the title and context immediately below the player.
        pass
    elif index == 2:
        d.rectangle((0, 0, 600, 1080), fill=PAPER)
        label(d, "数字作品  /  网页演示素材", (126, 275), 32, RED)
        label(d, "CORA", (118, 372), 84, INK, True)
        label(d, "把想法整理成", (126, 504), 40, INK)
        label(d, "可以体验的界面。", (126, 558), 40, INK)
        label(d, "演示界面，不代表已部署后台。", (126, 900), 32, "#6C6B63")
        ui = Image.open(CORA).convert("RGB")
        ui = fit(ui, (1280, 720))
        base.paste(ui, (640, 180))
        d.rectangle((630, 170, 1920, 910), outline=(255, 255, 255, 220), width=2)
    elif index == 3:
        base = Image.new("RGB", SIZE, INK)
        d.rectangle((0, 0, 600, 1080), fill=PAPER)
        ui = Image.open(AGENT).convert("RGB")
        base.paste(ui, (760, 220))
        d.rectangle((759, 219, 1721, 762), outline=(234, 229, 218, 220), width=2)
        label(d, "Agent / 工作流界面示意", (126, 295), 32, RED)
        label(d, "把流程", (120, 395), 56, INK, True)
        label(d, "拆清楚。", (120, 465), 56, INK, True)
        label(d, "输入 → 判断", (126, 595), 34, "#55544E")
        label(d, "人工确认 → 输出", (126, 650), 34, "#55544E")
        label(d, "工作流界面示意", (760, 790), 32, PAPER)
        label(d, "不表示系统已部署运行。", (760, 835), 32, STONE)
    elif index == 4:
        base = Image.new("RGB", (2300, 1080), PAPER)
        d.rectangle((0, 0, 1920, 1080), fill=(0, 0, 0, 0))
        thumbs = [FILM_POSTER, CORA, AGENT]
        starts = [110, 800, 1490]
        captions = ["影像 / 《下一拍》", "数字作品 / CORA", "工作流 / Agent"]
        for path, x, caption in zip(thumbs, starts, captions):
            thumb = fit(Image.open(path), (580, 338))
            base.paste(thumb, (x, 420))
            label(ImageDraw.Draw(base), caption, (x, 790), 32, INK, True)
        # The title and closing line stay fixed while the evidence strip travels.
        label(d, "一条能被检查的工作线", (126, 132), 32, RED)
        label(d, "真实任务  →  判断  →  拆解  →  实践  →  复盘", (120, 236), 60, INK, True)
        label(d, "判断问题 · 现场实践 · 检查成果", (126, 930), 34, "#55544E")
    else:
        portrait = Image.open(PORTRAIT).convert("RGB").resize((780, 1040), Image.Resampling.LANCZOS)
        base.paste(portrait, (1110, 40))
        d.rectangle((0, 0, 1140, 1080), fill=(17, 18, 16, 255))
        label(d, "把一个真实问题带来", (126, 340), 34, STONE)
        label(d, "讨论项目", (118, 472), 92, PAPER, True)
        label(d, "目标 · 卡点 · 资料 · 期望交付", (126, 625), 34, "#C3C2B9")
        label(d, "伍老师  /  AI 独立创造者", (126, 934), 36, PAPER)
        label(d, "发愿不断创造价值，以道御术。", (126, 994), 32, "#D9CDB7")

    still = OUT / f"frame-{index + 1:02d}.jpg"
    base.save(still, quality=95, optimize=True)
    overlay = layer
    overlay_path = OUT / f"overlay-{index + 1:02d}.png"
    overlay.save(overlay_path)
    return still, overlay_path, duration


def run(args):
    print(" ".join(str(a) for a in args))
    subprocess.run([str(a) for a in args], check=True)


def main():
    for path in (PORTRAIT, FILM, FILM_POSTER, CORA, AGENT):
        if not path.exists():
            raise FileNotFoundError(f"Required real source asset is missing: {path}")
    OUT.mkdir(parents=True, exist_ok=True)
    durations = [4.0, 6.0, 4.0, 4.0, 3.0, 3.0]
    temp = Path(tempfile.mkdtemp(prefix="opus-studio-"))
    clips = []
    for index, duration in enumerate(durations):
        still, overlay, _ = make_scene(index, duration)
        output = temp / f"shot-{index + 1:02d}.mp4"
        clips.append(output)
        if index == 1:
            filters = (
                "[0:v]scale=1920:1080:force_original_aspect_ratio=increase,"
                "crop=1920:1080:(iw-ow)/2:(ih-oh)/2,setsar=1,fps=25[bg];"
                "[bg][1:v]overlay=0:0:format=auto"
            )
            run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", "12", "-t", duration,
                 "-i", FILM, "-loop", "1", "-framerate", FPS, "-i", overlay,
                 "-filter_complex", filters, "-an", "-t", duration, "-r", FPS,
                 "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p",
                 "-movflags", "+faststart", output])
        elif index == 4:
            filters = (
                "crop=1920:1080:x='min((iw-ow)*n/74,iw-ow)':y=0,fps=25,setsar=1[bg];"
                "[bg][1:v]overlay=0:0:format=auto"
            )
            run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-loop", "1", "-framerate", FPS,
                 "-i", still, "-loop", "1", "-framerate", FPS, "-i", overlay,
                 "-filter_complex", filters, "-an", "-t", duration, "-r", FPS,
                 "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p",
                 "-movflags", "+faststart", output])
        else:
            filters = (
                "[0:v]scale=1920:1080,zoompan=z='min(zoom+0.00012,1.012)':"
                "d=1:s=1920x1080:fps=25,trim=duration=" + str(duration) + ",setpts=PTS-STARTPTS[bg];"
                "[bg][1:v]overlay=0:0:format=auto"
            )
            fade = ",fade=t=in:st=0:d=0.3" if index == 0 else ""
            if index == len(durations) - 1:
                fade += f",fade=t=out:st={duration - 0.35}:d=0.35"
            filters += fade
            run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-loop", "1", "-framerate", FPS,
                 "-i", still, "-loop", "1", "-framerate", FPS, "-i", overlay,
                 "-filter_complex", filters, "-an", "-t", duration, "-r", FPS,
                 "-c:v", "libx264", "-preset", "slow", "-crf", "19", "-pix_fmt", "yuv420p",
                 "-movflags", "+faststart", output])

    listing = temp / "concat.txt"
    listing.write_text("".join(f"file '{p.as_posix()}'\n" for p in clips), encoding="utf-8")
    final = OUT / "opus-studio-film.mp4"
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-f", "concat", "-safe", "0",
         "-i", listing, "-an", "-r", FPS, "-c:v", "libx264", "-preset", "slow", "-crf", "19",
         "-pix_fmt", "yuv420p", "-movflags", "+faststart", final])
    run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-ss", "1.5", "-i", final,
         "-frames:v", "1", OUT / "opus-studio-poster.jpg"])
    print(f"Rendered {final} ({sum(durations):.1f}s, 1920x1080, {FPS}fps, silent)")


if __name__ == "__main__":
    main()
