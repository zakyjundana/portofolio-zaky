"""Rebuild web slides from the four local PDFs with Poppler and cwebp."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import json

root = Path(__file__).resolve().parents[1]
files = {
    'element': ('Element Bike', 'bike_geometry_preview.pdf'),
    'gas': ('Gas Terus Asia', 'gas_terus_asia_branding_manual.pdf'),
    'uprime': ('U Prime', 'uprime_brand_guidelines.pdf'),
    'cv': ('Zaky Jundana • CV', 'CV_Zaky_Jundana_Product_Design.pdf'),
}
manifest = {}
for slug, (title, filename) in files.items():
    out = root / 'public' / 'slides' / slug
    out.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as temp:
        run(['pdftoppm', '-scale-to', '2200', '-png', root / 'public' / filename, Path(temp)/'page'],check=True)
        pages = sorted(Path(temp).glob('*.png'),key=lambda p:int(p.stem.split('-')[-1]))
        assert pages
        def render(item):
            number, page = item
            run(['cwebp','-quiet','-q','88','-sharp_yuv',page,'-o',out/f'{number}.webp'],check=True)
            run(['cwebp','-quiet','-resize','200','0','-q','70',page,'-o',out/f't{number}.webp'],check=True)
        with ThreadPoolExecutor(max_workers=3) as pool:
            list(pool.map(render,enumerate(pages,1)))
        manifest[slug] = dict(title=title,file=filename,count=len(pages))
        print(title,len(pages))
(root/'src'/'slides.json').write_text(json.dumps(manifest,indent=2)+'\n')
