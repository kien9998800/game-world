"""Recreate index.wasm.gz from index.wasm, then remove the raw file."""
from pathlib import Path
import gzip

ROOT = Path(__file__).resolve().parent
source = ROOT / 'index.wasm'
target = ROOT / 'index.wasm.gz'

if not source.exists():
    raise SystemExit(f'No {source.name} to compress.')
with source.open('rb') as fin, target.open('wb') as fout:
    with gzip.GzipFile(filename='', mode='wb', fileobj=fout, compresslevel=9, mtime=0) as gz:
        while chunk := fin.read(1024 * 1024):
            gz.write(chunk)
a, b = source.stat().st_size, target.stat().st_size
print(f'{source.name}: {a:,} -> {b:,} bytes ({100 * (1 - b / a):.1f}% smaller)')
source.unlink()
print('Removed index.wasm; the page now loads index.wasm.gz.')
