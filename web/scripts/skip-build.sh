#!/bin/bash
# Vercel's "ignoreCommand" (web/vercel.json), run from web/.
# Exit 0 = skip this build, anything else = build.
#
# Skips commits that change only closure notices or volcano levels: the live
# site re-reads those by itself (server/lib/live-advisories.js).
# When in doubt it builds.
last="$VERCEL_GIT_PREVIOUS_SHA"

# No earlier build to compare with.
[ -n "$last" ] || exit 1
# Redeploy of the same commit: somebody asked for it, for example after
# changing an environment variable.
[ "$last" != "$(git rev-parse HEAD)" ] || exit 1

git diff --quiet "$last" HEAD -- . ../server ../package.json ../package-lock.json \
  ':(exclude)../server/data/advisories.json' ':(exclude)../server/data/volcano-levels.json'
