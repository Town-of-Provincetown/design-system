"""Report all stale public production copies, without executing downstream code."""
from urllib.error import URLError
from urllib.request import urlopen

from consumer_assets import ROOT, assets


def copies():
    for profile, name, text in assets():
        yield 'tools' if profile == 'water' else profile, name, text.encode()
    for name in ('browse.css', 'browse.js'):
        yield 'data-catalog', 'browser/explore/vendor/'+name, (ROOT/'kit/v1'/name).read_bytes()


if __name__ == '__main__':
    failed = []
    for repo, name, expected in copies():
        url = f'https://raw.githubusercontent.com/Town-of-Provincetown/{repo}/production/{name}'
        try:
            with urlopen(url, timeout=20) as response:
                if response.read() != expected:
                    failed.append(f'{repo}/{name} differs from the Design System')
        except (URLError, TimeoutError) as error:
            failed.append(f'Cannot verify {url} ({error})')
    if failed:
        raise SystemExit('\n'.join(failed))
