"""Render the 20-second studio reel from existing public assets. Requires Pillow and FFmpeg."""
from pathlib import Path
import subprocess
from PIL import Image, ImageDraw, ImageFont
import tempfile
root = Path(__file__).resolve().parents[2]
out = Path(__file__).resolve().parent
assets = root / "assets/direction-b"
shots = [
 ("portrait-studio-reference.png",4,"伍老师","AI 独立创造者","发愿不断创造价值，以道御术"),
 ("../10k/next-shot-scroll.mp4",5,"下一拍","AIGC 短片","从一个镜头，进入一个故事。"),
 ("cora.webp",4,"CORA","网站与数字产品","把想法做成可以体验的界面。"),
 ("agent.webp",4,"工作流","Agent 与自动化实践","从输入、人工判断，到输出。"),
 ("portrait-studio-reference.png",3,"讨论项目","伍老师工作室","带上你的目标、资料和当前卡点。")]
def font(size,bold=False):
    return ImageFont.truetype("C:/Windows/Fonts/"+("msyhbd.ttc" if bold else "msyh.ttc"),size)
with tempfile.TemporaryDirectory() as folder:
    d=Path(folder)
    for i,(source,sec,title,kind,copy) in enumerate(shots):
        still=not source.endswith(".mp4")
        layer=Image.new("RGBA",(1280,720)); pen=ImageDraw.Draw(layer)
        pen.rectangle((0,0,477,720),fill="#EEE8DA")
        pen.rectangle((52,92,94,96),fill="#A74432")
        for y,txt,size,bold in [(115,kind,23,False),(283,title,77,True),(421,copy,22,False),(630,"伍老师  /  创作工作室",20,False)]:
            pen.text((52,y),txt,font=font(size,bold),fill="#25241F")
        layer.save(d/"overlay.png")
        crop=i in (0,1,4)
        media=("scale=804:720:force_original_aspect_ratio=increase,crop=804:720: (iw-ow)/2:(ih-oh)*0.25" if crop else "scale=770:680:force_original_aspect_ratio=decrease,pad=804:720:(ow-iw)/2:(oh-ih)/2:color=0x242622")
        if still and crop: media+=",zoompan=z='1+0.00055*on':x='iw/2-iw/zoom/2':y='ih/3-ih/zoom/3':d=1:s=804x720:fps=25"
        filters="[0:v]"+media+",setsar=1,pad=1280:720:476:0[v];[v][1:v]overlay,fade=in:0:6,fade=out:"+str(sec*25-6)+":6"
        subprocess.run(["ffmpeg","-loglevel","error","-y"]+(["-loop","1","-framerate","25"] if still else [])+["-i",str(assets/source),"-i",str(d/"overlay.png"),"-filter_complex",filters,"-an","-t",str(sec),"-r","25","-c:v","libx264","-preset","veryfast","-pix_fmt","yuv420p",str(d/f"{i}.mp4")],check=True)
    (d/"list.txt").write_text("".join(f"file '{i}.mp4'\n" for i in range(5)))
    subprocess.run(["ffmpeg","-loglevel","error","-y","-f","concat","-safe","0","-i",str(d/"list.txt"),"-c","copy","-movflags","+faststart",str(out/"reel.mp4")],check=True)
