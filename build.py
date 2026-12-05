"""Build the standalone index.html from the editable source files."""
from pathlib import Path
from datetime import date
import base64, json, re

p = Path(__file__).parent
assets = p / '.buildassets'


def font(name):
    return base64.b64encode((assets / name).read_bytes()).decode('ascii')


latin = 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'
ext = 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C4,U+2113,U+2C60-2C7F,U+A720-A7FF'
font_css = '\n'.join([
    f"@font-face{{font-family:'DM Sans';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,{font('dmsans-latin.woff2')}) format('woff2');unicode-range:{latin}}}",
    f"@font-face{{font-family:'DM Sans';font-style:normal;font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,{font('dmsans-ext.woff2')}) format('woff2');unicode-range:{ext}}}",
    f"@font-face{{font-family:'DM Serif Display';font-style:italic;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{font('dmserif-latin.woff2')}) format('woff2');unicode-range:{latin}}}",
    f"@font-face{{font-family:'DM Serif Display';font-style:italic;font-weight:400;font-display:swap;src:url(data:font/woff2;base64,{font('dmserif-ext.woff2')}) format('woff2');unicode-range:{ext}}}"])


def valid_date(key):
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}', key):
        return False
    try:
        date.fromisoformat(key)
    except ValueError:
        return False
    return True


def validate_archive(value, name):
    """Refuse to publish a file the site would have to reject in the browser."""
    if not isinstance(value, dict) or not value:
        raise SystemExit(f"{name} must be a non-empty JSON object keyed by date.")
    dates = []
    for key, day in value.items():
        if not valid_date(key):
            continue
        if not isinstance(day, dict):
            raise SystemExit(f"{name}: {key} must contain a day object.")
        for section in ('tracks', 'artists', 'albums'):
            bucket = day.get(section)
            if bucket is None:
                continue
            if not isinstance(bucket, dict):
                raise SystemExit(f"{name}: {key}.{section} must be an object keyed by item ID or URI.")
            for item_key, entry in bucket.items():
                if not isinstance(entry, dict):
                    raise SystemExit(f"{name}: {key}.{section}[{item_key}] must be an object.")
        dates.append(key)
    if not dates:
        raise SystemExit(f"{name} must contain at least one valid YYYY-MM-DD date.")


def inline_json(path, archive=False):
    """Inline a JSON file, refusing to publish an empty or malformed archive."""
    try:
        value = json.loads(path.read_text(encoding='utf8'))
    except (OSError, json.JSONDecodeError) as exc:
        raise SystemExit(f"Cannot embed {path}: {exc}")
    if archive:
        validate_archive(value, path.name)
    return json.dumps(value, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')


template = (p / 'index.template.html').read_text(encoding='utf8')
parts = {
    '/*__FONT_CSS__*/': font_css,
    '/*__SITE_CSS__*/': (p / 'site.css').read_text(encoding='utf8'),
    '/*__EMBEDDED_JSON__*/': inline_json(p / 'data.json', archive=True),
    '/*__COVERS_JSON__*/': inline_json(assets / 'covers.json'),
    '/*__APP_JS__*/': (p / 'app.js').read_text(encoding='utf8').replace('</script', '<\\/script'),
}
for marker, value in parts.items():
    assert template.count(marker) == 1, marker
    template = template.replace(marker, value)
(p / 'index.html').write_text(template, encoding='utf8')
print('Built', p / 'index.html', f"({(p / 'index.html').stat().st_size:,} bytes)")
