"""Download the public Godot web export for Burger without overwriting files."""
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.request import urlopen
from urllib.error import HTTPError
import re

ROOT = Path(__file__).resolve().parent
BASE = 'https://html-classic.itch.zone/html/15367572/WebExport2.5/'
REQUIRED = ['index.html', 'index.js', 'index.pck', 'index.wasm', 'index.png']
OPTIONAL = [
    'index.icon.png',
    'index.apple-touch-icon.png',
    'index.audio.worklet.js',
    'index.audio.position.worklet.js',
    'index.side.wasm',
    'index.worker.js',
]

def download(name):
    target = ROOT / name
    if target.exists():
        print(f'Already exists: {name}', flush=True)
        return
    try:
        with urlopen(BASE + name, timeout=120) as response:
            data = response.read()
    except HTTPError as error:
        if name in OPTIONAL and error.code == 404:
            print(f'Optional, not present: {name}', flush=True)
            return
        raise
    if name == 'index.html':
        data = re.sub(rb'<script\b[^>]*src="https://static\.itch\.io/htmlgame\.js"[^>]*>\s*</script>', b'', data)
    target.write_bytes(data)
    print(f'Downloaded: {name} ({len(data):,} bytes)', flush=True)

if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=4) as pool:
        list(pool.map(download, REQUIRED + OPTIONAL))
    print('Download complete.', flush=True)
