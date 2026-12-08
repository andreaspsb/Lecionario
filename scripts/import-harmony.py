"""Import only section headings and references from six local Zotero notes."""
import html
import json
from pathlib import Path
import re
import urllib.request

NOTES = ['FINIAIKX', '2NSVDT8S', 'JES4G4G8', 'LII8WEIX', '6I83FCFF', 'VHWTILKA']
BOOKS = {'Mark': 'Marcos', 'Matthew': 'Mateus', 'Luke': 'Lucas', 'John': 'João', 'Acts': 'Atos'}


def plain(value):
    return re.sub(r'\s+', ' ', html.unescape(re.sub('<[^>]+>', ' ', value))).strip()


def import_sections():
    sections = []
    for key in NOTES:
        with urllib.request.urlopen(f'http://127.0.0.1:23119/api/users/0/items/{key}', timeout=20) as response:
            note = json.load(response)['data']['note']
        chunks = re.split(r'<h[1-6][^>]*>(.*?)</h[1-6]>', note, flags=re.S)
        for index in range(1, len(chunks), 2):
            heading = plain(chunks[index])
            number = re.match(r'^(\d{3}[a-z]?)\s', heading)
            if not number:
                continue
            references = [f'{BOOKS[book]} {location.replace(" ", "").rstrip(",; ")}'
                          for book, location in re.findall(r'(Mark|Matthew|Luke|John|Acts)\s+([\d][\d:,;\s\-–]*)', heading)]
            if not references:
                raise ValueError(f'No references: {heading}')
            first_block = re.search(r'<(?:strong|b)[^>]*>(.*?)</(?:strong|b)>', chunks[index + 1], re.S)
            title = plain(first_block[1]) if first_block else ''
            if not title or len(title) > 120 or re.match(r'^\d|^(?:Mt|Mc|Lc|Jo)\s', title):
                title = ' / '.join(references)
            sections.append({'id': f'{len(sections) + 1:03}', 'title': title,
                             'references': references, 'sourceNote': key,
                             'sourceHeading': heading})
    if len(sections) != 220:
        raise ValueError(f'Unexpected section count: {len(sections)}; review before importing')
    target = Path(__file__).resolve().parents[1] / 'src/data/harmony-sections.json'
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(json.dumps(sections, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
    print(f'Imported {len(sections)} sections from {len(NOTES)} notes into {target}')


if __name__ == '__main__':
    import_sections()
