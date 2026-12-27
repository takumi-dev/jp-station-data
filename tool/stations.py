"""Compile the reviewed station snapshot. Run with Python 3.10+."""
import json
from pathlib import Path
source = json.loads(Path('data/stations.json').read_text(encoding='utf8'))
assert len({row[0] for row in source}) == len(source)
payload = json.dumps(source, ensure_ascii=False, separators=(',', ':'))
Path('snapshot.js').write_text('export const stationData = ' + json.dumps(payload,ensure_ascii=False) + ';\n',encoding='utf8')
