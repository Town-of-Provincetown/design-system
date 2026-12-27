"""Fail when a shared part has no live page using it.

Usage: python3 scripts/live_parts.py CHECKOUTS [--write]
CHECKOUTS holds production checkouts of woodblock, tools, lex, data-catalog and
macmillan. --write refreshes the "Used by" list that the Design System shows.
Parts named under "waiting" in live.json may stay until the reason ends.
"""
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
STYLES = ['shared.css', 'fonts.css', 'tokens.css', 'templates/home.css', *sorted(
    str(p.relative_to(ROOT)) for p in (ROOT/'kit/v1').glob('*.css'))]
FILES = [*STYLES, 'system.js', 'kit/state/v1.js',
         *sorted(str(p.relative_to(ROOT)) for p in (ROOT/'kit/v1').glob('*.js')),
         *sorted(str(p.relative_to(ROOT)) for p in (ROOT/'assets').glob('*.woff2'))]
# Marks that the shared scripts set on the page themselves.
INTERNAL = {'data-wb-browse', 'data-wb-before', 'data-wb-from'}
SKIP = {'node_modules', '.git', 'tests', 'test', 'docs', 'dist', 'harbormaster-forecast', 'wind-and-tide'}
# Generated copies of this repository. They load a part but do not use it.
COPIES = {'town.css', 'browse.css', 'browse.js'}
KINDS = {'.html', '.css', '.js', '.mjs', '.cjs', '.ts', '.tsx', '.json'}


def sources(checkouts):
    """Yield each live tool's name and the folder it is built from."""
    listed = json.loads((checkouts/'woodblock/tools.json').read_text())
    listed = listed if isinstance(listed, list) else listed['tools']
    names = {t['id']: t['name'] for t in listed}
    yield 'WoodBlock', checkouts/'woodblock/site', None
    for tool in listed:
        folder = {'lex': 'lex/prototype/src', 'data-catalog': 'data-catalog/browser',
                  'macmillan': 'macmillan/src'}.get(tool['id'], 'tools/'+tool['id'])
        if tool['id'] in ('design-system', 'pierkeeper'):
            continue
        assert (checkouts/folder).is_dir(), f'No source for {tool["id"]} at {folder}'
        yield names[tool['id']], checkouts/folder, tool.get('family')
    yield 'Lex Lean', checkouts/'tools/lex-lean', None
    yield 'Tools', checkouts/'tools/index.html', None
    yield 'Tools', checkouts/'tools/scripts', None


def read(folder):
    text, copies = [], []
    paths = [folder] if folder.is_file() else sorted(folder.rglob('*'))
    for path in paths:
        if not path.is_file() or path.suffix not in KINDS or SKIP & set(path.relative_to(folder).parts):
            continue
        (copies if path.name in COPIES else text).append(path.read_text(errors='ignore'))
    return '\n'.join(text), '\n'.join(copies)


def parts():
    """Every public class, attribute, slot, setting, color and file."""
    found = {}
    css = '\n'.join(re.sub(r'/\*.*?\*/', '', (ROOT/f).read_text(), flags=re.S) for f in STYLES)
    for name in re.findall(r'\.(wb-[a-z-]+)', css):
        found['.'+name] = rf'(?<![\w-]){name}(?![\w-])'
    # Older class names that the shell's stylesheet still shapes inside tools.
    for name in re.findall(r'\.([a-z][a-z-]+)', (ROOT/'shared.css').read_text()):
        if name not in ('css', 'js') and not name.startswith('wb'):
            found['.'+name] = rf'(?<![\w-]){name}(?![\w-])'
    for name in set(re.findall(r'\[(data-wb-[a-z-]+)', css)) - INTERNAL:
        camel = re.sub('-(.)', lambda m: m[1].upper(), name.removeprefix('data-'))
        found[f'[{name}]'] = rf'(?<![\w-]){name}(?![\w-])|dataset\.{camel}\b'
    for name in re.findall(r'\[data-slot=([a-z-]+)', css):
        found[f'[data-slot={name}]'] = rf'data-slot=[\\"\']*{name}\b'
    settings = json.loads((ROOT/'design-system.json').read_text())['values']
    names = set(re.findall(r'(--(?:ppc|wb)-[a-z-]+)\s*:', css)) | {'--wb-'+k for k in settings}
    # Settings the runtime turns into another name, and values private to one rule.
    names -= {'--wb-motion', '--wb-tile-family', '--wb-tile-core', '--wb-tile-light'}
    for name in names:
        found[name] = rf'var\(\s*{name}(?![\w-])'
    for name in FILES:
        found[name] = rf'design-system/{re.escape(name)}'
    return found, css


def main():
    checkouts = Path(sys.argv[1]).resolve()
    record = json.loads((ROOT/'live.json').read_text())
    found, css = parts()
    text, copies, families = {}, {}, {}
    for name, folder, family in sources(checkouts):
        a, b = read(folder)
        text[name] = text.get(name, '')+a
        copies[name] = copies.get(name, '')+b
        for key in ('water', 'land', 'services'):
            if family == key:
                families.setdefault(key, []).append(name)
    used = {}
    for part, pattern in found.items():
        users = sorted(n for n, t in text.items() if re.search(pattern, t))
        # A checked shared rule, or a copy in a released tool, keeps a value alive.
        inside = part.startswith('--') and (re.search(pattern, css) or any(re.search(pattern, t) for t in copies.values()))
        if '/' in part or part.endswith(('.css', '.js')):
            short = re.escape(Path(part).name)
            inside = any(re.search(rf'(?:@import|import|url\(|href|src)[^\n;]*{short}', (ROOT/f).read_text())
                         for f in FILES if f != part and not f.endswith('.woff2'))
            users += [n for n, t in text.items() if Path(part).name in COPIES
                      and re.search(rf'/vendor/{short}', t) and n not in users]
        if users or inside:
            used[part] = sorted(users)
    waiting = record['waiting']
    orphans = sorted(set(found)-set(used)-set(waiting))
    done = sorted(k for k in waiting if k in used or k not in found)
    if '--write' in sys.argv:
        shown = {k: v for k, v in sorted(used.items()) if v and k[0] in '.['}
        (ROOT/'live.json').write_text(json.dumps(
            {'families': families, 'parts': shown, 'waiting': waiting}, indent=1)+'\n')
    for part in orphans:
        print(f'No live page uses {part}. Remove it, or ship it with its first tool.')
    for part in done:
        print(f'{part} no longer needs its waiting entry in live.json.')
    if orphans or done:
        raise SystemExit(1)
    print(f'{len(used)} shared parts are in use. {len(waiting)} wait for a tool to release its copy.')


if __name__ == '__main__':
    main()
