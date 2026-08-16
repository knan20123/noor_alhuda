from pathlib import Path

from PIL import Image


ASSET_DIR = Path("/home/ubuntu/noor_alhuda/assets/images")
TARGETS = [
    "icon.png",
    "splash-icon.png",
    "favicon.png",
    "android-icon-foreground.png",
]


def optimize_png(path: Path) -> None:
    with Image.open(path) as image:
        square = image.convert("RGBA")
        square.thumbnail((512, 512), Image.Resampling.LANCZOS)
        canvas = Image.new("RGBA", (512, 512), (0, 0, 0, 0))
        offset = ((512 - square.width) // 2, (512 - square.height) // 2)
        canvas.alpha_composite(square, offset)
        canvas.save(path, format="PNG", optimize=True, compress_level=9)


for filename in TARGETS:
    optimize_png(ASSET_DIR / filename)
    print(f"Optimized {filename}")
