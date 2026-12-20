"""Render PDFs listed in src/slides.json. Requires PyMuPDF and Pillow with WebP.
Run python3 scripts/slides.py [slug ...] to refresh specific decks or all decks.
"""
import argparse
import json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import pymupdf
from PIL import Image

root = Path(__file__).resolve().parents[1]
manifest = json.loads((root / 'src/slides.json').read_text())


def render(job):
    slug, start, stop = job
    item = manifest[slug]
    out = root / 'public/slides' / slug
    out.mkdir(parents=True, exist_ok=True)
    with pymupdf.open(root / 'public' / item['file']) as doc:
        if len(doc) != item['count']:
            raise ValueError(f"{slug} has {len(doc)} pages. Update slides.json first.")
        for i in range(start, stop):
            page = doc[i]
            scale = (1920 if item.get('pitch') else 2200) / max(page.rect.width, page.rect.height)
            pixels = page.get_pixmap(matrix=pymupdf.Matrix(scale, scale), alpha=False)
            image = Image.frombytes('RGB', (pixels.width, pixels.height), pixels.samples)
            if item.get("pitch") and image.size == (1920, 1081):
                # Impress exports fractional point widths. Discard the extra raster edge.
                image = image.crop((0, 0, 1920, 1080))
            image.save(out / f'{i+1}.webp', quality=86, method=3)
            image.thumbnail((200, 300), Image.Resampling.LANCZOS)
            if item.get("pitch") and image.size == (1920, 1081):
                # Impress exports fractional point widths. Discard the extra raster edge.
                image = image.crop((0, 0, 1920, 1080))
            image.save(out / f't{i+1}.webp', quality=72)
    return slug, stop


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('slugs', nargs='*')
    slugs = parser.parse_args().slugs or list(manifest)
    jobs = []
    for slug in slugs:
        total = manifest[slug]['count']
        jobs.extend((slug, i, min(i+8, total)) for i in range(0, total, 8))
    with ProcessPoolExecutor(max_workers=4) as pool:
        for slug, stop in pool.map(render, jobs):
            if stop == manifest[slug]['count']:
                print(slug, stop, flush=True)
