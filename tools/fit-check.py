"""Fit check: does each mountain's data suit the season, its type and its status?

Run from the repo root:  python3 tools/fit-check.py
Read-only. Prints flags per mountain; see FIT-CHECK.md for the last report.
Checks: current month vs best months; lightning warning on exposed terrain;
mask on volcanic/crater routes; warm layers above 3,000 m; fire warning on
savanna; photo present; notices older than 14 days or resting on a blog source.
"""
import csv, json, re, datetime, collections
MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december']
MONTH = r'\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\b'
AVOID = re.compile(r'\b(?:avoid|clos(?:e|es|ed|ure))\b[^;,.()]*', re.I)
def months_named(text):
    """Months (0-11) named as ranges or singly."""
    out, index = set(), lambda m: next(k for k, n in enumerate(MONTHS) if n.startswith(m[:3].lower()))
    def span(m):
        k, end = index(m.group(1)), index(m.group(2))
        while True:
            out.add(k)
            if k == end: return ' '
            k = (k + 1) % 12
    rest = re.sub(MONTH + r'\s*(?:-|\u2013|to)\s*' + MONTH, span, text)
    out.update(index(m) for m in re.findall(MONTH, rest))
    return out
def season_months(text):
    """(best, avoid). Months after "closed" or "avoid" must never count as good ones."""
    avoid = months_named(' ; '.join(AVOID.findall(text)))
    return months_named(AVOID.sub(' ', text)) - avoid, avoid
rows = list(csv.DictReader(open('server/data/mountains.csv')))
levels = json.load(open('server/data/volcano-levels.json'))['levels']
adv = json.load(open('server/data/advisories.json'))
stories = json.load(open('server/data/mountain-stories.json'))
today = datetime.date.today(); DEC = today.month - 1  # month being checked
active = collections.defaultdict(list)
for a in adv:
    if a['status'] != 'active': continue
    if a.get('effectiveUntil') and a['effectiveUntil'] < str(today): continue
    if a.get('effectiveFrom') and a['effectiveFrom'] > str(today): continue
    active[a['trail']].append(a)
OFFICIAL = re.compile(r'go\.id|kehutanan|ksdae|esdm|bnpb|tahura|menlhk|bmkg')
BLOG = re.compile(r'mounture|blogspot|wordpress|trekking|rinjanitrekking|gunungbagging|sobathiking')
EXPOSED = re.compile(r'savan|grass|meadow|open ridge|bare|exposed|scree|sand|crater rim|treeless', re.I)
flags = collections.defaultdict(list); counts = collections.Counter()
for r in rows:
    s, name = r['id'], r['name']
    gear, haz, ttype = r['minimum_gear'].lower(), (r['key_hazards'] + ' ' + r['critical_points']).lower(), r['trail_type']
    elev = int(re.sub(r'\D', '', r['elevation_m']) or 0)
    status = r['access_status'].strip().lower()
    levelled = s in levels and levels[s]
    best, avoid = season_months(r['best_time_months'])
    year_round = re.search(r'year.?round', r['best_time_months'], re.I)
    if DEC in avoid or (best and not year_round and DEC not in best):
        flags[s].append(f"Off-season now: best months are '{r['best_time_months']}'"); counts['offseason'] += 1
    if EXPOSED.search(ttype) and not re.search(r'lightning|petir', haz):
        flags[s].append(f"Exposed terrain ({ttype[:50]}) but no lightning warning in its hazards"); counts['lightning'] += 1
    if (s in levels or re.search(r'sulfur|sulphur|crater|fumarol|volcanic gas', ttype.lower() + haz)) and not re.search(r'mask|respirator|bandana|buff', gear):
        flags[s].append("Volcanic gas or crater area, but no mask in its minimum gear"); counts['mask'] += 1
    if elev >= 3000 and not re.search(r'sleeping bag|jacket|down|fleece|thermal|gloves|warm', gear):
        flags[s].append(f"{elev} m peak, but no warm layers in its minimum gear"); counts['cold'] += 1
    if re.search(r'savan|grass', ttype, re.I) and not re.search(r'fire|kebakaran|burn', haz):
        flags[s].append("Savanna/grassland, but no fire warning in its hazards (matters from April)"); counts['fire'] += 1
    if gear and not re.search(r'rain|poncho|jas hujan|waterproof', gear):
        counts['norain'] += 1
    g = stories.get(s, {}).get('gallery', [])
    if len(g) == 0: flags[s].append("No photo"); counts['nophoto'] += 1
    for a in active[s]:
        if a['id'].startswith('auto-'): continue
        age = (today - datetime.date.fromisoformat(a['checkedAt'])).days
        if age > 14: flags[s].append(f"Notice '{a['headline'][:50]}' last confirmed {age} days ago"); counts['stale'] += 1
        src = a.get('source') or ''
        if BLOG.search(src) and a['severity'] in ('danger','warning'): flags[s].append(f"Notice relies on a blog/operator source: {src[:60]}"); counts['blogsrc'] += 1
print('MOUNTAINS:', len(rows), '| with at least one flag:', len(flags))
print('COUNTS:', dict(counts))
for s in sorted(flags, key=lambda k: -len(flags[k]))[:50]:
    print(f'\n{s} ({len(flags[s])})'); [print('  -', f) for f in flags[s]]
