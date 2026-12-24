# Fit check and news sweep — 24 Dec 2026

Two checks from the planned research agents, run once by hand. Neither changed
the site; this report lists what they found and the fixes they suggest.
Re-run the fit check with `python3 tools/fit-check.py` (monthly, and at each
season change around Oct–Nov and Mar–Apr).

> **Corrected later on 24 Dec.** The first version of this check read months
> after "closed" or "avoid" as good months, so Rinjani ("closed Dec-March"),
> Kerinci, Salak and Panderman showed no season warning on the site for a few
> hours. It also listed Kelud, Merapi and Slamet as "dry season only" when their
> data says "Level I only". The code, this tool and the figures below are fixed,
> and `web/lib/conditions.test.mjs` now covers it.

## News sweep: nothing new to change

Six broad searches (closures, deaths, reopenings, January 2027 closures,
eruptions, international coverage), then a closer look at the one lead.

| Lead | Finding | Action |
|---|---|---|
| Gede-Pangrango still closed, hiker died 21–22 Dec | Already on the site (notice checked 22 Dec) | None |
| Bukit Cendono lightning death 13–14 Dec | Already on the site (Anjasmoro, Arjuno, Welirang, Pundak notices) | None |
| Merapi erupted 21 Dec, Semeru 19 Dec, both Level III | Already covered by the daily MAGMA feed | None |
| Hiker slipped on Raung, 22 Dec | Injury, no closure; Raung already shows Level II | None |
| "Three Kota Batu routes closed for extreme weather" | That closure was 17–29 Jan 2026, long over | None, but see the season findings below |
| Rainy-season closures for January 2027 | None announced yet (last year Rinjani closed 1 Jan–31 Mar, Salak 22 Dec–31 Mar) | Watch for them in the next sweeps |

Rule now written into the GitHub review agent and `server/data/ADVISORIES.md`:
one credible report can close a mountain, but reopening needs an official
notice or two independent sources.

## Fit check: findings

48 of the 50 mountains have at least one flag. Most come from the season: it is the
rainy season now, and most of the data was written with the dry season in mind.

| Check | Mountains flagged | Why it matters now |
|---|---|---|
| Outside its best months, or in months its data says to avoid | 36 of 50 | December is rainy season on Java, Bali and Nusa Tenggara |
| Data calls this time of year unsafe or usually closed | 8: Rinjani, Kerinci, Salak, Panderman, Raung, Butak, Tambora, Inerie | Butak reopened on 19 Nov for day hikes, yet its data says the ridge is too dangerous in rain |
| Exposed terrain but no lightning warning | 29 | Lightning killed a hiker at Bukit Cendono on 13 Dec |
| Crater or fumarole area but no mask in the gear list | 19 | Sulfur gas on Ijen-style crater routes |
| Savanna but no fire warning | 12 | Matters from April, when the dry season starts |
| Over 3,000 m but no warm layers in the gear list | 1: Pangrango | Cold nights at the summit |
| Notices last confirmed over 14 days ago | 23 | The Monday/Thursday reminder flags these |
| Closure notices resting on a blog or operator source | 3: Merbabu (Christmas routes), Guntur, Rinjani (Torean) | Fine for closing under the new rule; replace with official notices when they appear |
| No photo | 1: Bawakaraeng | Wikimedia rate-limited this machine |

Lists:
- No lightning warning: Agung, Andong, Argopuro, Arjuno, Batur, Bawakaraeng, Bromo, Cikuray, Ciremai, Dempo, Gede, Inerie, Kawi, Kerinci, Latimojong, Merapi, Merbabu, Papandayan, Prau, Pundak, Raung, Rinjani, Semeru, Sindoro, Slamet, Sumbing, Tambora, Telomoyo, Wilis.
- No mask: Agung, Argopuro, Arjuno, Batur, Bawakaraeng, Ciremai, Gede, Inerie, Kerinci, Lemongan, Pangrango, Raung, Rinjani, Salak, Semeru, Sinabung, Sindoro, Sumbing, Tambora.
- No fire warning: Andong, Argopuro, Bawakaraeng, Butak, Cikuray, Inerie, Papandayan, Prau, Rinjani, Semeru, Tambora, Telomoyo.

The preparation checklist is one 71-item list for every mountain. Rain gear is
already mandatory on it, which covers the 27 mountains whose own gear lists
leave rain gear out. Nothing on it changes with the season or the mountain type.

## Fixes applied (24 Dec 2026)

Done in code (`web/lib/conditions.ts`), derived from each mountain's own data
and today's month, so they switch with the season without editing
mountains.csv:

- Mountain pages show a season notice: off-season months (red and "not
  recommended" for routes the data calls dangerous in the wet season), the
  lightning rule on exposed routes from November to March, and a fire warning
  on savanna from April to October.
- The checklist gains a first tab, "This mountain now", with items for the
  season and terrain: lightning plan and dry bags in the rainy season; fire
  rules and extra water in the dry season; mask and a MAGMA alert-level check
  on crater routes; a 0 °C sleeping bag, warm layers and altitude-sickness
  signs above 3,000 m (this covers Pangrango).

On 24 Dec this gives 36 mountains an off-season notice (8 of them "not
recommended"), 32 a lightning rule, 20 crater items and 17 cold-weather items.

## Original suggestions

1. **Season banner on mountain pages** when the current month is outside the
   mountain's best months, stronger for the 8 it calls unsafe or usually closed.
2. **Rainy-season lightning rule** (start early, off exposed summits by about
   midday, turn back at the first thunder) added to the checklist from
   November to March, and to the hazards of the 29 exposed mountains.
3. **Mask and PVMBG check** added to the gear of the 19 crater routes.
4. **Season- and type-aware checklist**: extra items by season (rainy: lightning
   plan, dry bags; dry: fire rules, more water) and by type (volcano, above
   3,000 m, savanna).
5. **Fire warning** for the 12 savanna mountains before April.
6. **Warm layers** for Pangrango.
