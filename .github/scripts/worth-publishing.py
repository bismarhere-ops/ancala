"""Is today's advisory sync worth a site deploy?

Every commit that touches server/data starts a production deploy on Netlify,
and the Free plan pays for about 20 a month. A commit that only moves the
"last checked" dates would use one every day. So publish when:
  - anything other than a "checkedAt" date changed (a level, a notice), or
  - the published dates are REFRESH_DAYS old, well before the site starts
    warning hikers about old notices (STALE_AFTER_DAYS = 14, web/lib/access.ts).

Compares the working tree with HEAD. Prints "yes" or "no", then the reason on
stderr. When in doubt it says yes: a missed closure costs more than a deploy.
"""
import datetime, json, subprocess, sys

REFRESH_DAYS = 7
LEVELS = 'server/data/volcano-levels.json'
FILES = [LEVELS, 'server/data/advisories.json']


def without_dates(value):
    if isinstance(value, dict):
        return {k: without_dates(v) for k, v in value.items() if k != 'checkedAt'}
    if isinstance(value, list):
        return [without_dates(v) for v in value]
    return value


def decide(before, after):
    """before/after: {path: parsed JSON}. Returns (publish, reason)."""
    if before == after:
        return False, 'nothing changed'
    for path in FILES:
        if without_dates(before[path]) != without_dates(after[path]):
            return True, f'{path}: more than dates changed'
    try:
        old, new = (datetime.date.fromisoformat(d[LEVELS]['checkedAt']) for d in (before, after))
    except (KeyError, TypeError, ValueError):
        return True, 'no readable "checkedAt" date to compare'
    age = (new - old).days
    if age >= REFRESH_DAYS:
        return True, f'weekly refresh: published dates are {age} days old'
    return False, f'only dates changed; published dates are {age} day(s) old'


if __name__ == '__main__':
    before = {p: json.loads(subprocess.check_output(['git', 'show', f'HEAD:{p}'])) for p in FILES}
    after = {p: json.load(open(p, encoding='utf-8')) for p in FILES}
    publish, reason = decide(before, after)
    print('yes' if publish else 'no')
    print(reason, file=sys.stderr)
