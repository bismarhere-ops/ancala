"""Fit check: does each mountain's data suit the season, its type and its status?

Run from the repo root:  python3 tools/fit-check.py
Read-only. Prints flags per mountain; see FIT-CHECK.md for the last report.
Checks: current month vs best months; lightning warning on exposed terrain;
mask on volcanic/crater routes; warm layers above 3,000 m; fire warning on
savanna; photo present; notices older than 14 days or resting on a blog source.
"""
import csv, json, re, datetime, collections
MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december']
def months_in(text):
    t = text.lower(); out = set()
    for a, b in re.findall(r'(jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)\s*[-–to]+\s*(jan\w*|feb\w*|mar\w*|apr\w*|may|jun\w*|jul\w*|aug\w*|sep\w*|oct\w*|nov\w*|dec\w*)', t):
        i = next(k for k, m in enumerate(MONTHS) if m.startswith(a[:3])); j = next(k for k, m in enumerate(MONTHS) if m.startswith(b[:3]))
        k = i
        while True:
            out.add(k)
            if k == j: break
            k = (k + 1) % 12
    if not out:
        for k, m in enumerate(MONTHS):
            if re.search(r'\b' + m[:3], t): out.add(k)
    return out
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
    best = months_in(r['best_time_months'])
    if best and DEC not in best:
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
