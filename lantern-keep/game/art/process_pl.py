"""PixelLab 8-direction character -> game skins. usage: python3 art/process_pl.py <job> <extracted_dir>
Writes 128x128 art/pl_<job>.png (E), _front (S), _back (N), _df (SE), _db (NE); 2x nearest-neighbour, bottom-centred."""
import sys
from PIL import Image
job, d = sys.argv[1], sys.argv[2]
m = {"": "east", "_front": "south", "_back": "north", "_df": "south-east", "_db": "north-east"}
for suf, name in m.items():
    im = Image.open(f"{d}/Idle/rotations/{name}.png").convert("RGBA")
    im = im.resize((im.width * 2, im.height * 2), Image.NEAREST)
    out = Image.new("RGBA", (128, 128), (0, 0, 0, 0))
    bb = im.getbbox()
    out.alpha_composite(im, ((128 - im.width) // 2, 128 - im.height))
    out.save(f"art/pl_{job}{suf}.png")
print("ok", job)
