# Adding a city to Glide

This is the standard way to add a city. The choices are already made here, so follow them instead of deciding again. They come from the last ten cities, most of all Austin and Pueblo. When something is not covered, copy what Austin does (a large city far from the others) or Pueblo (a smaller one on the shared Colorado map).

Leave a default only when the real city gives a reason to, and say so in the report. If a rule here turns out wrong, fix this page in the same commit as the city.

## Who decides what

**The player decides**

- which city, if they name one
- when it is merged into main. Every merge needs its own yes.

**Already decided, so don't ask:** size, price, districts, places, weather, goals, sound and look. Everything below sets those.

- "What city should be next?" gets one recommendation with two or three reasons, then a question.
- "Start on the next city" or "add Dallas" means build it. Pick the city if none is named, say which one and why in a sentence, and start.

**Picking a city.** It has to play differently from the ones already there: a new kind of crowd, weather, shape or rhythm. Prefer a real place with sights people know and streets that connect well. Alternate between a big city in a new state and another one in Colorado. New York is being saved for last.

## The numbers

| | Large city | Small city |
|---|---|---|
| Use for | A well-known big city | Anything smaller, and most of Colorado |
| Districts | 105–135 | 75–90 |
| Ground covered | 85–160 square miles | 70–110 square miles |
| Typical district | About 1 square mile, downtown 0.2–0.6 | 1–1.3 square miles |
| Research areas | 18–22 | 14–17 |
| Major places, each with a 3D model | **5** | **3** |
| Landmarks | 400–600, at least one in every district | 180–340, at least one in every district |
| Price (`permit`) | $200 million more than the last large city. Long Island is $5.1 billion, so the next is **$5.3 billion** | $100 million more than the last small city. Mesa is $1.4 billion, so the next is **$1.5 billion** |
| Base price (`basePrice`) | $2,000 more than the last large city. Next: **$58,000** | $500 more than the last small city. Next: **$30,000** |

Cities must not feel expensive. Never raise the price by more than this. Update the two "next" prices here each time.

**Research areas** hold 3–10 districts that touch each other. The first has 4–7, around downtown, and is open from the start. An area never has the same name as a district.

**Demand** runs from about 11 at the edge to 27 (small) or 32 (large) in the busiest district. The average is 16–18.

**Numbers are forever.** Saves refer to cities, districts, stops, places, goals and research areas by number. Only add at the end of a list. Never reorder, reuse or remove.

## Steps

Commit to the working branch as you go. Work in a scratch folder, and keep only the files listed here.

### 1. Plan the districts

1. Add the city to `cities` in `tools/buildmap.py`: file names, the origin downtown, and the area to download. Check that the Overture `release` there still exists. Old ones are taken down, so move to the newest if needed.
2. Outside Colorado, also add the meters in a degree of longitude to `degrees`, and the same number as `degree` in the city file. Without it, distances are wrong. Colorado cities on the shared map leave it out. Grand Junction has a map of its own, so it has one.
3. Get the real neighborhoods, streets, parks, water and places from Overture. Use real district names. Skip a name that another city already uses.
4. Draw the districts in `tools/outlines.json`. Borders follow real streets, rivers, rails and freeways, and are **straight and clean**. Use a straight edge only where no street runs, and list it under `"<city> edges"`. Cut straight past traffic circles and other bumps along the city line.
5. Check for overlaps, holes between districts, invalid shapes, and very small or very large districts. Look at a picture of the whole plan and fix every jagged border before going on.
6. Put the districts in research order, downtown first. Their numbers are fixed once the city is published.

### 2. Build the map

Run these in this order, with `pyarrow`, `requests` and `shapely` installed:

```
python tools/buildmap.py <city>            districts, stops and roads
python tools/buildmap.py <city> --base     the drawn map
python tools/buildmap.py <city> --sides    the ground far to both sides, once
python tools/sites.py                      fills areas and sites, needs the city file
python tools/globe.py                      adds the city's highways to the world view, needs the city file
python tools/prints.py                     fingerprints, after every change to assets/*.json
```

Set these in `tools/buildmap.py` first:

- `whole`: half the width and height of the detailed map. It has to cover every district.
- `sides` at 41000 and `beyond` at 24500. Write the same in the city file: `north:24500,south:24500,west:41000,east:41000`. No blank map may show on any screen.
- `main_streets`, if trunk roads there are ordinary streets with lights.
- `dry`, `wet`, `creeky`, `walled` or `arid`, if the picture shows a tangle of creeks, bands of false water, black lines in the water, or desert drawn as green parks.
- `crowded`, if the city has more than 65,535 street links.
- `bridges`, if the only way between two districts is a highway bridge. Cars keep off highways at first, so name the two districts and the bridge opens to them from the start.
- `piped`, if creeks in underground pipes show as blue lines across the blocks.

Then check:

- Every district can be reached by road from the first one. Water and open country are where this breaks.
- The map is clean both close up and zoomed all the way out.

**If an older city grows,** keep its old border lines as they are and add new ones after them. Check that every old stop is still in the same place, raise `roadVersion` in its city file, and add a line to `published` in `tests/cities.cjs`. Look for goals in `goals.js` that list districts by number, such as the ones north of a canal.

**If it is a whole region** instead of a city, as Long Island is:

- Districts are whole towns of 2–19 square miles, up to about 150 of them in up to 27 research areas.
- Add it to `vast` in `tools/buildmap.py`. Districts get up to 30 stops, and only streets that trips use are kept, so the roads fit in the file. `tests/streets.cjs` shows whether every pair of neighbors still connects.
- Car ferries go in `ferries`.
- Every straight edge in `outlines.json` ends exactly on a corner or a street. A gap of a meter lets a district leak away, so compare each district's area with its outline after the build.
- Zoomed out below `.011` a city over 100 km wide shows only main roads, and its name sits in the middle of the open districts (`sprawls` in `metro.js`).
- Give the city a `whole` that covers all of it, leave out `--sides`, and put the same numbers in `north`, `south`, `west` and `east`. Its state map in `around` fills the ground beyond that.

**If it touches another city,** run `python tools/buildmap.py <city> <other>` and list the crossings it prints in both city files.

**If it is in Arizona,** it joins the shared map in `assets/arizona.json`. A district of the new city may not reach over one that is published. End the drawn map of the older city where the new one begins, with a third value in `sides`. Other states get a shared map with a line in `around` in `tools/buildmap.py` and one in `stateMaps` in `cities.js`, and then `python tools/buildmap.py <state> --base`.

**If it is in Colorado,** it joins the shared map when it is under 170 miles from the others. See that the ground around it is drawn. If not, widen `region`, `far` and `middle` and run `python tools/buildmap.py region --base`.

### 3. Write the city file

Copy the layout of `cities/austin.js` to `cities/<city>.js`. Add the script to `index.html`, and a new state to `stateNames` in `cities.js`.

| Field | Rule |
|---|---|
| `summary` | One short line on what the city is known for |
| `neighbors` | From what `buildmap.py` prints. Goes both ways |
| `demand` | One number per district, as above |
| `areas`, `sites` | Start with `areas:[]`. `tools/sites.py` fills both |
| `peaks` | **Every** district has one: hours, a strength of 1.55–1.9, and a label like `'Classes · 8–11 AM and 2–6 PM'`. Say what happens there, using real schools, hospitals, offices and bars |
| `hubs`, `central`, `nightlife` | 6–9 busy districts, 6–13 central ones, and 6–19 that stay up late |
| `places` | The major places, see step 5 |
| `landmarks` | Real spots, each on its own stop. Letters say when people go: `w` work, `l` midday, `h` heading home, `e` evening, `n` late night |
| `event` | The district and stops of the main arena or stadium |
| `streetLabels`, `highways` | The main streets, about 60–110 in a large city and 30–80 in a small one, and highway signs |
| `labelAnchors` | Leave empty. Use it only to move a district name that sits badly |
| `festivals`, `trains` | Only if the city is really known for them |

Names come from real data. Never make up a business. Names may not contain `&`, `<`, `>` or `"`, and use ’ for an apostrophe.

Add the research areas to `regions` in `lab.js`.

### 4. Give it a character

Every city needs **one thing no other city has**, and it has to change how you play: festivals, late nights, rush hours into one center, a cruise port. Use what is there before writing new code. Write the test first when you do add something.

- **Weather:** use one in `climates` in `weather.js` if it fits. In Colorado, give degrees warmer or colder than Denver instead. Add a new kind only when none is close, and test it. A new state also needs a number in `stateDice`.
- **Three goals** in `goals.js`:
  1. Open about 40% of the districts, rounded to 5 and never over 50. Reward: 5% more riders.
  2. Visit two or three of its major places. Reward: 20–25% more visitors there.
  3. Rides that belong to this city. Reward: those rides pay 15–50% more. The rarer they are, the more.
- **A paint** in `cityPaints`: four muted colors that no other city has. **No neon.**
- **Its own background sound:** a quiet 8-second loop that repeats without a seam, in `assets/audio/`, about 97 KB. Mix what you would hear there with a few soft notes. List it in `soundGroups.Cities` and `cityAudio` in `mix.js`.
- **No color scheme of its own.** The dark look is the same in every city.

### 5. Model the major places

**Choose** only the places the city is best known for: 5 in a large city, 3 in a small one. Older cities have up to 14, so don't copy their number. Pick different kinds, such as a famous sight, a stadium and something outdoors, and take an airport or a college only if it is one of the best known. Every other spot people know becomes a landmark, which needs no model. Set `kind` from `crowdKinds` in `places.js`. Sizes run from 14 to about 60. Downtown sights and stadiums are the largest.

**Get photos first.** Use Wikimedia Commons:

- One download at a time, at least 4 seconds apart, with a plain client name and nothing personal.
- Fetch by file name, `Special:FilePath/<name>?width=960`. Other widths and searches are refused much sooner.
- If it answers 429, wait as long as it says. Model other places in the meantime.

Never say a model matches the real place without a photo. List the ones without in the report.

**Draw** them in `sights/<city>.js` with the tools in `sights.js`, and add the script to `index.html`. Each place has its own model.

- Put in the two or three things that make the place recognizable. Include its name if the building has a sign.
- x goes right, y toward the viewer, z up. Draw from back to front. Split trees and people into those behind a building and those in front of it.
- Stadiums need exactly two beams, both from lit lamps (`#fffbe0`), only at night during a game. They stay under 1.3 times the size of Empower Field.

**Check every model three times**, by day and by night, for these:

- people, trees or lamps on top of a roof
- signs cut off or behind something
- shadows of trees on other trees
- bare flag poles
- roads, signs or dashes past the edge
- parts that float or show through a wall
- lights that are too bright

The name of a model (`look`) must be new across all cities, or it replaces the older one. A place with games or shows at night needs two `beams`, each on a lamp.

### 6. Update everything else

- **`README.md`:** the first sentence, a paragraph on the city, the goals table, the base prices, the highest manager price (twice the base price), weather, festivals, and the list of map files.
- **Tests with a list of cities:**
  - `cities.cjs`: published stops with their hash, and the list by state
  - `goals.cjs`: names, rewards, the number of districts, and a test of the city's own goals
  - `switching.cjs`, and `audio.cjs` for the number of clips
  - `places.cjs`, `weather.cjs` and `trains.cjs`, for anything new
  - in Colorado and Arizona also `metro.cjs`, `slc.cjs` and `switching.cjs`, which count the cities on the shared map
- **This page:** the two "next" prices, and anything learned.

### 7. Check it in the game

Look at a phone-sized screen, by day and at night:

- the whole city zoomed out, downtown close up, and each edge of the map
- city and district names: none overlap or sit in odd places
- borders are easy to see
- every place is where it should be and opens its page
- in the world view every city has its name on a 375 px phone. If a name people shorten is long, add it to `shortNames` in `globe.js`
- moving and zooming stays smooth

Then run `tools/prints.py` once more and **every** test in `tests/`. If one fails, find out why before changing it. Push to the working branch.

### 8. Report and merge

Send pictures of the map, downtown and the models. Keep the message short:

- name, price, districts, square miles and places
- what makes it play differently
- the three goals
- test results, as they are
- which places had no photo, and anything else that is not finished

End by asking to merge into main. After a yes:

1. Fetch main. If it has new commits, merge them into the branch and run every test again.
2. Push to main and wait for the Pages deployment.
3. Compare the live files with the repository.
4. Say that it is live, and where to find the city.

## Checklist

- [ ] Plays differently from every other city
- [ ] Size and prices from the table
- [ ] Straight borders, no gaps or overlaps, every district reachable
- [ ] No blank ground, tangled creeks or false water
- [ ] Every district has demand, a peak and a landmark
- [ ] Research areas, with the first one around downtown
- [ ] Weather, three goals, paint and sound
- [ ] 5 places in a large city or 3 in a small one, each with its own model, checked three times by day and night
- [ ] Both scripts in `index.html`, fingerprints updated
- [ ] README, tests and this page updated
- [ ] Every test passed
- [ ] Pushed, pictures sent, merge asked for
