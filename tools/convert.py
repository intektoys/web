"""Expand only the original PHP includes; copy every existing static file verbatim."""
from pathlib import Path
import argparse
import hashlib
import json
import re
import shutil

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
args = parser.parse_args()
source = args.source.resolve()
public = ROOT / 'public'
public.mkdir(exist_ok=True)
pattern = re.compile(rb'<\?php\s+include_once\(\$_SERVER\[\'DOCUMENT_ROOT\'\]\."(/[^"\r\n]+)"\);\s*\?>')
pages = []
copied = []
excluded = []
for f in sorted(source.rglob('*')):
    if not f.is_file():
        continue
    rel = f.relative_to(source)
    if any(p in {'vendor', '.git'} for p in rel.parts) or f.name.lower() in {'desktop.ini', 'composer.json', 'composer.lock'}:
        excluded.append(rel.as_posix())
        continue
    if f.suffix.lower() == '.php':
        if f.name.startswith('enviar_formulario_') or f.name == 'phpinfo.php':
            excluded.append(rel.as_posix())
            continue
        def include(match):
            inc = source / match[1].decode('utf-8').lstrip('/')
            return inc.read_bytes()
        result, count = pattern.subn(include, f.read_bytes())
        if b'<?' in result or count != 4:
            raise ValueError(f'Unsupported PHP: {rel}')
        dest = public / rel.with_suffix('.html')
        if dest.exists() and rel.with_suffix('.html') in [x.relative_to(source) for x in source.rglob('*.html')]:
            raise ValueError(f'Output would replace existing HTML: {dest}')
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(result)
        pages.append('/' + rel.as_posix())
    else:
        dest = public / rel
        dest.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(f, dest)
        assert hashlib.sha256(f.read_bytes()).digest() == hashlib.sha256(dest.read_bytes()).digest()
        copied.append(rel.as_posix())
(public / '.nojekyll').touch()
(public / 'CNAME').write_text('www.intektoys.com\n', encoding='ascii')
(ROOT / 'cloudflare' / 'pages.json').write_text(json.dumps(pages, indent=2), encoding='utf-8')
(ROOT / 'migration-report.json').write_text(json.dumps({'php_pages_converted':len(pages),'static_files_verified_identical':len(copied),'pages':pages,'excluded':excluded},indent=2),encoding='utf-8')
print(json.dumps({'converted':len(pages),'identical_static_files':len(copied),'excluded':len(excluded)}))
