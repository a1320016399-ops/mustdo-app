"""生成 PWA 图标与 iOS 启动图。

用法：
    python scripts/generate-icons.py

依赖 Pillow（仅开发时需要，生成的图片已经随项目提交）。
"""

from __future__ import annotations

from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
ICONS = ROOT / "public" / "icons"
SPLASH = ROOT / "public" / "splash"

PRIMARY = (21, 101, 192)
GRADIENT_START = (46, 144, 255)
GRADIENT_END = (10, 64, 146)

FONT_BOLD = Path("C:/Windows/Fonts/msyhbd.ttc")
FONT_REGULAR = Path("C:/Windows/Fonts/msyh.ttc")


def gradient(width: int, height: int) -> Image.Image:
    """蓝底渐变，略带左上到右下的方向感。"""
    x = np.linspace(0.0, 1.0, width, dtype=np.float32)[None, :]
    y = np.linspace(0.0, 1.0, height, dtype=np.float32)[:, None]
    t = np.clip(x * 0.34 + y * 0.66, 0.0, 1.0)[..., None]
    start = np.array(GRADIENT_START, dtype=np.float32)[None, None, :]
    end = np.array(GRADIENT_END, dtype=np.float32)[None, None, :]
    rgb = np.rint(start + (end - start) * t).astype(np.uint8)
    return Image.fromarray(rgb, "RGB").convert("RGBA")


def draw_mark(canvas: Image.Image, radius: int, center: tuple[int, int], shadow: bool = True) -> None:
    """在画布上绘制白色圆形 + 蓝色对勾。"""
    width, height = canvas.size
    cx, cy = center

    if shadow:
        shadow_layer = Image.new("RGBA", canvas.size, (0, 0, 0, 0))
        sd = ImageDraw.Draw(shadow_layer)
        offset = int(radius * 0.06)
        sd.ellipse(
            (cx - radius, cy - radius + offset, cx + radius, cy + radius + offset),
            fill=(3, 27, 67, 105),
        )
        shadow_layer = shadow_layer.filter(ImageFilter.GaussianBlur(max(2, int(radius * 0.09))))
        canvas.alpha_composite(shadow_layer)

    draw = ImageDraw.Draw(canvas)
    draw.ellipse((cx - radius, cy - radius, cx + radius, cy + radius), fill=(255, 255, 255, 255))

    # 以半径为单位定位对勾，保证不同尺寸图标视觉一致。
    points = [
        (cx - int(radius * 0.44), cy + int(radius * 0.02)),
        (cx - int(radius * 0.12), cy + int(radius * 0.33)),
        (cx + int(radius * 0.54), cy - int(radius * 0.38)),
    ]
    stroke = max(4, int(radius * 0.25))
    draw.line(points, fill=PRIMARY + (255,), width=stroke, joint="curve")
    for px, py in points:
        r = stroke // 2
        draw.ellipse((px - r, py - r, px + r, py + r), fill=PRIMARY + (255,))


def icon(size: int, content_scale: float = 1.0, filename: str | None = None) -> None:
    """生成 1024 像素母版后缩小，得到边缘平滑的图标。"""
    master = gradient(2048, 2048)
    draw_mark(master, int(2048 * 0.34 * content_scale), (1024, 1024))
    out = master.resize((size, size), Image.Resampling.LANCZOS)
    name = filename or f"icon-{size}.png"
    out.save(ICONS / name, optimize=True)


def text_center(draw: ImageDraw.ImageDraw, text: str, y: int, font: ImageFont.FreeTypeFont, fill: tuple[int, ...]) -> None:
    box = draw.textbbox((0, 0), text, font=font)
    width = box[2] - box[0]
    draw.text(((draw.im.size[0] - width) / 2, y), text, font=font, fill=fill)


def splash(css_width: int, css_height: int, scale: int) -> None:
    width, height = css_width * scale, css_height * scale
    canvas = gradient(width, height)

    short_side = min(width, height)
    radius = int(short_side * 0.17)
    center = (width // 2, int(height * 0.41))
    draw_mark(canvas, radius, center)

    draw = ImageDraw.Draw(canvas)
    title_size = int(min(width, height) * 0.052)
    if width < height:
        title_size = int(width * 0.085)
    tagline_size = max(12, int(title_size * 0.34))
    title_font = ImageFont.truetype(str(FONT_BOLD), title_size)
    tagline_font = ImageFont.truetype(str(FONT_REGULAR), tagline_size)

    text_center(draw, "必做清单", int(height * 0.57), title_font, (255, 255, 255, 255))
    text_center(draw, "MUSTDO", int(height * 0.625), tagline_font, (255, 255, 255, 168))

    name = f"splash-{css_width}x{css_height}@{scale}x.png"
    canvas.convert("RGB").save(SPLASH / name, optimize=True)


def main() -> None:
    ICONS.mkdir(parents=True, exist_ok=True)
    SPLASH.mkdir(parents=True, exist_ok=True)

    icon(512)
    icon(192)
    icon(180)
    icon(167)
    icon(152)
    icon(120)
    icon(64, filename="favicon-64.png")
    icon(32, filename="favicon-32.png")
    icon(512, content_scale=0.86, filename="maskable-512.png")

    # 覆盖常见 iPhone / iPad 竖屏尺寸。CSS 尺寸 + 像素比 = 实际图片尺寸。
    sizes = [
        (375, 667, 2),
        (375, 812, 3),
        (390, 844, 3),
        (393, 852, 3),
        (402, 874, 3),
        (414, 896, 2),
        (414, 896, 3),
        (428, 926, 3),
        (430, 932, 3),
        (440, 956, 3),
        (768, 1024, 2),
        (810, 1080, 2),
        (820, 1180, 2),
        (834, 1194, 2),
        (1024, 1366, 2),
    ]
    for item in sizes:
        splash(*item)

    print(f"Icons written to {ICONS}")
    print(f"Splash screens written to {SPLASH}")


if __name__ == "__main__":
    main()
