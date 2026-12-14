"""Rebuild index.wasm.gz and index.pck.gz from the full export in ../deepfry-web."""
from pathlib import Path
import gzip

ROOT = Path(__file__).resolve().parent
SOURCE = ROOT.parent / 'deepfry-web'

for name in ('index.wasm', 'index.pck'):
    src = SOURCE / name
    dst = ROOT / (name + '.gz')
    if not src.exists():
        print(f'Missing source: {src}')
        continue
    with src.open('rb') as fin, dst.open('wb') as fout:
        with gzip.GzipFile(filename='', mode='wb', fileobj=fout, compresslevel=9, mtime=0) as gz:
            while chunk := fin.read(1024 * 1024):
                gz.write(chunk)
    a, b = src.stat().st_size, dst.stat().st_size
    print(f'{name}: {a:,} -> {b:,} bytes ({100 * (1 - b / a):.1f}% smaller)')
