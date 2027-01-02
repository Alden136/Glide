# Glide

Glide is a single-player, mobile-first incremental game about operating a robotaxi service in Denver, Aurora, Boulder, Colorado Springs, Fort Collins, Lakewood, Arvada, Westminster, Thornton, Centennial, Broomfield, Grand Junction and Pueblo in Colorado, plus Salt Lake City in Utah, Phoenix and Mesa in Arizona, San Francisco and Los Angeles in California, Las Vegas in Nevada, Seattle in Washington, Chicago in Illinois, Miami in Florida, Austin in Texas, Washington, D.C. and Long Island in New York. It runs in a modern web browser.

## Publish on GitHub Pages

Keep `index.html` in the repository root with the scripts, stylesheet, `cities/` folder and `assets/` folder. Under **Settings > Pages**, select **Deploy from a branch**, choose your branch and **/(root)**, then save. The game runs without a build step. Progress is stored in the browser and does not automatically transfer between browsers or domains. Players can move it as a file.

## Play

Start with one car and $1,250. Each car follows a white route to a simulated passenger, pauses for boarding, then follows a green route to the drop-off flag. Fares post after drop-off. The map fills the screen. A card over it shows your money and three rings: busy cars, battery and rides until the next reward. Below it are five keys: Garage, Districts, Research, Upgrades and Report. They stay in reach while a panel is open. Tap a lit key to go back or close its panel. The light strip along the top of the dash shows how much of the fleet is on a trip. Tap the ride status to see live rides, the balance for an overview of the city, or the battery for charging. Tap a neighborhood lock to expand service or use Districts. Select a locked district to preview its street boundary in gold. Each district opens new pickups and destinations across the connected service area. Your starter garage holds five cars. In Garage → Depots, build or upgrade a site to house more cars.

On computers and phones held sideways, panels open beside the map, and the map stays usable. Drag the map to pan. Use pinch, scroll or the zoom buttons to change scale. The crosshair fits your entire service area. The speed control cycles between 1×, 2× and 4×. Estimated net income at 1× uses active fares, trip durations, neighborhood demand, operating expenses and any managed city income. The top bar also lets you pause.

Sound starts after your first tap. In **Settings → Sound and feel**, choose Balanced, Immersive or Minimal. Open **Sound mixer** to adjust six levels, play a Denver ride with your mix or preview individual clips at the master volume. The separate Fare chimes switch silences ride payments. Busy fleets group payments, and opening a panel quiets the map. On supported iPhones the game follows the silent switch and leaves your own music playing.

`mix.js` loads the MP3s in `assets/audio/` on demand and keeps heard clips in browser storage when available. `sound.js` provides immediate synthesized feedback while controls load. Map audio follows the city, zoom, time and weather. At street level up to four visible cars can be heard (two with Save battery), or just the car you follow.

The game saves in this browser, in a database (IndexedDB) with room for companies of any size. If the game is open in several tabs, the newest one plays and the others stop. Up to eight hours of rides and expenses run at normal speed while away, or 24 with the Night office project. A break is settled at once, whatever the size of the company. The game works out the rides of every hour from the riders who ask and the cars there are, and corrects that by how the hours you watched went. Days of the week, weather, campaigns, priorities, requests and other cities all take their course, and milestones are paid as usual. For a company that has been playing for a few days, this comes within a few percent of driving every ride. Only a few seconds away are driven ride by ride. The same limit applies when the computer sleeps with the game on screen. Pausing stops both earnings and expenses. If a save cannot be read, the game starts over and keeps a copy of the damaged save in browser storage. Settings → Your games keeps several games side by side. Start a new one, switch between them, or rename the one you are playing. Each game has its own money, cities and settings, and a waiting game earns up to the same limit until you open it. Settings → Back up or move game downloads the game you are playing as a file and loads one in any browser, next to your games or in place of the current one. Loading shows the city, balance and fleet before replacing the current game. Time since the download counts as time away, up to the same eight hours. If a loaded save cannot start, the previous game returns. Reset in Settings clears the game being played and any such copies after confirmation.

### Everyday controls

- **Map** — Tap a visible car to inspect its ride and follow it. The layers button opens district search and four views of the current service area. Choose Demand, Missed rides, Charging or Traffic. Tap the legend to switch back to Standard.
- **Cities** — Once you operate in two cities, the pin opens a comparison of fleet size, coverage and estimated income. Tap a city to visit it. The game remembers manual map positions for this session.
- **Garage** — Meet demand and Fill garage set the quantity for review. The running cost shows the extra expense per game minute, before electricity. In My cars, Fleet by model opens a group trade with the quantity filled in.
- **Find cars** — My cars, Live rides and Charging each have their own filters and page. Refresh updates the matches so cars stay in place while you look through the results.
- **Charging** — Stations shows loads and queues. Upgrade several stations adds two plugs or packs at each selected site for the combined price shown. Cars lets you send a single vehicle to charge.
- **Upgrades** — Filter by affordability, save favorites or hide completed upgrades. Tap a row to inspect it and the purchase button to spend. Time estimates use current net income and game speed.
- **Research** — Areas of districts and the upgrades that need research, on a key of its own. Earlier and Later move prepaid projects when prerequisites allow.
- **Settings** — Choose what appears below your balance and check when the game last saved. Activity history keeps the latest 60 events across your cities. Banners wait until you close the panel. Choosing a permanent company style always asks for confirmation.

## Company and cities

Tap the city name in the top bar. Denver has 81 districts. Expand southeast to Bonnie Brae, University Park, University Hills, Virginia Village and Glendale, east to Lowry, East Colfax and Central Park, on to the Aurora border through Eastbridge, Yosemite, Lowry Field, Windsor, Indian Creek and Dayton Triangle, south to the Denver Tech Center, Southmoor Park and Kennedy, southwest to Bear Valley, Fort Logan, Marston and Grant Ranch, north to Globeville and Elyria-Swansea, or northeast across I-70 to Northfield, Montbello, Gateway, Green Valley Ranch and Peña Station. Reach Local Operator with ten cars and three districts, then spend $12,000 to open Aurora with a Compact, a five-space garage and two ports. Its 69 districts run from the Denver border east past E-470 to Monaghan Road, north to the Gaylord Rockies at High Point and south to Southlands, Aurora Reservoir and Inspiration. They include Fitzsimons, with medical shift peaks, City Center, with afternoon shopping, Buckley, with base shifts, and Southlands, with shops and dinner. Boulder costs $3 million and has 22 districts, from Pearl Street and the CU campus north to the foothills and Boulder Reservoir, east to Gunbarrel and Heatherwood and south to Marshall, with class hours, tech shifts and game nights at Folsom Field. Colorado Springs costs $20 million and has 44 districts around Downtown, from Manitou Springs and Garden of the Gods in the west to Banning Lewis Ranch, Cimarron Hills and the airport in the east, north past Briargate to Wolf Ranch, Flying Horse and Northgate, and south to Cheyenne Mountain, with sightseers, resort guests, flights and matches at Weidner Field. Fort Collins costs $75 million and has 47 districts around Old Town and the CSU campus, from Horsetooth Reservoir in the west to East Mulberry and Fossil Lake in the east, north to Maple Hill and south to Provincetowne, with class hours, brewery visitors, lake days, tech shifts and game nights at Canvas Stadium. Lakewood costs $200 million and has 46 districts, from Belmar and Denver's western border to Green Mountain, Red Rocks and Morrison, north to Edgewater and Applewood and south to Bear Creek and Friendly Hills, with shopping, office shifts, lake days and show nights at Red Rocks. Arvada costs $400 million and has 49 districts, from Olde Town and Denver's northwest corner west to Fairmount, Table Mountain and Candelas, north to Standley Lake and south through Wheat Ridge and Lakeside to 32nd Avenue, with train riders, hospital shifts, golf mornings, Olde Town dinners and shows at the Arvada Center. Westminster costs $700 million and has 61 districts, from downtown and the Promenade west to Standley Lake, east through Federal Heights, Sherrelwood and the west side of Northglenn to I-25, north to the Orchard and south to Denver at 52nd Avenue, with train riders, movie nights, water park days and shopping. Thornton costs $1.5 billion and has 59 districts on the other side of I-25: Thornton itself, the east side of Northglenn, Eastlake with its trains, the outlets on 136th Avenue, the fairgrounds in Riverdale Park and, across E-470, Parterre and Todd Creek. Centennial costs $2 billion and has 79 districts along the south side of Denver, from Littleton, Englewood and Cherry Hills to Greenwood Village, the Tech Center, Cherry Creek Reservoir and Centennial Airport, east to Smoky Hill and Foxfield, with office commuters, mall trips, light rail riders and shows at Fiddler’s Green. Broomfield costs $2.5 billion and has 81 districts that join Boulder, Westminster and Thornton: Broomfield from FlatIron Crossing and Interlocken to Anthem and Baseline, and with it Superior, Louisville, Lafayette and the south of Erie, with office commuters, trips to the malls, planes at the Metro Airport and Friday evenings on Louisville’s Main Street. Denver alone offers airport express routes. Changing tabs slides the page in from that side, unless Save battery or the device's reduced motion setting is on. Hold a district on the map to open its page, where you can send cars, add plugs, build a depot, advertise or move the dispatch center. Three upgrades belong to that district alone, with five levels each: fares (+5% a level for rides that start there), riders (+10%) and speed (+4%). Prices follow how busy the district usually is. The Districts page shows how many square miles you cover across every city.

Salt Lake City, Utah costs $1 billion to open. Start Downtown with one Compact and explore 64 districts in fourteen research areas, from the airport and the International Center to the University of Utah, Hogle Zoo and Sugar House. The service area includes South Salt Lake and a piece of Millcreek down to 3300 South. Game nights bring riders to the Delta Center and Rice-Eccles Stadium, and flights bring them to the airport. Switch states in Company. Fleets stay local and there are no interstate rides.

Phoenix, Arizona costs $2.7 billion to open. Its 99 districts in fourteen research areas run from downtown and the capitol north to Paradise Valley and McCormick Ranch, east over Arcadia to Old Town Scottsdale, and across the Salt River to the ASU campus and Tempe. Sky Harbor Airport is a district of its own and keeps riders coming from 4 AM to midnight. Phoenix has desert weather: it never snows, and most summer afternoons are extremely hot.

San Francisco, California costs $3 billion to open. Its 129 districts in 23 research areas cover the whole city, from the Financial District to the ocean beaches, and go on south through Daly City, Brisbane, Colma, South San Francisco and San Bruno to San Francisco International Airport, a district of its own. The Golden Gate Bridge leads north to Sausalito. The Bay Bridge leads over Treasure Island to Oakland, Alameda, Emeryville and Berkeley. Its twelve major places include the Golden Gate Bridge, Pier 39, the Painted Ladies and UC Berkeley. Fog rolls in from the ocean on about a third of the days, and on most of them in summer.

Mesa, Arizona costs $1.4 billion to open. Its 90 districts in seventeen research areas begin at Loop 101, where Phoenix ends, and run east along Main Street to the golf courses and RV resorts of East Mesa, north over Falcon Field to Las Sendas, and south to Superstition Springs. People from colder places spend the winter here: eighteen districts have 40% more riders in winter and 40% fewer in summer, which evens out over a year. Every spring the Chicago Cubs fill Sloan Park for a week. Its other major places are the Mesa Arizona Temple and the Mesa Arts Center. Light rail runs on Main Street as far as Gilbert Road. Riders cross between Mesa and Phoenix, and both share a map of Arizona.

Long Island, New York costs $5.1 billion to open and is by far the largest: all of Nassau and Suffolk, from the Queens line to Montauk and Orient. Its 151 districts in twenty-seven research areas are whole towns of two to nineteen square miles. Service begins in Mineola. Twenty-one districts from Westhampton and Mattituck eastward are the East End: they have 80% more riders in summer and 60% fewer in winter, which evens out over a year, so estimates leave it out. On summer weekends many riders head out there on Fridays and Saturday mornings and back west on Sundays. Cars reach Shelter Island on its two real ferries and Jones Beach, Gilgo Beach and Robert Moses over their causeways. The villages of Fire Island have no cars and are left out. The major places are Jones Beach, UBS Arena, Montauk Point Lighthouse, the Big Duck and Oheka Castle. The branches of the Long Island Rail Road run on the map. Because the island is so long, its stops are further apart than in other cities and only the streets that rides use are kept in the files.

Las Vegas, Nevada costs $3.3 billion to open. Its 85 districts in eighteen research areas run from the Strip north to Fremont Street and downtown, west over Chinatown to Charleston Heights, east past the university to Sunrise Manor, and south around Harry Reid International Airport, a district of its own. The city never sleeps: the Strip and downtown are busier at 1 AM than at noon. Its twelve major places include the Sphere, the Bellagio Fountains and the High Roller. It has the same desert weather as Phoenix.

Seattle, Washington costs $3.6 billion to open. Its 138 districts in 27 research areas cover the city from 145th Street south over Ballard, the university, Capitol Hill, downtown and the stadiums to West Seattle and Rainier Beach, and go on through Tukwila to Seattle-Tacoma International Airport, a district of its own. Only a few bridges cross the ship canal between north and south. Two floating bridges cross Lake Washington to Mercer Island, Bellevue and Kirkland. Its thirteen major places include the Space Needle, Pike Place Market, the Ballard Locks and Bellevue Downtown Park. It rains or drizzles on most days, except in summer.

Los Angeles, California costs $3.9 billion to open. Its 113 districts in eighteen research areas run from downtown west through Koreatown, Hollywood and Beverly Hills to Santa Monica and Venice, north to Griffith Park, and south past USC and Inglewood to Los Angeles International Airport, a district of its own. Its thirteen major places include the Hollywood Sign, the Santa Monica Pier and Griffith Observatory. It is sunny on most days all year.

Grand Junction, Colorado costs $1.2 billion to open. Its 85 districts in fourteen research areas run along the Colorado River, from Fruita and the red canyons in the west through the city itself to the orchards and vineyards of Palisade in the east. Its twelve major places include Colorado National Monument, Main Street, Suplizio Field and the Palisade vineyards. It lies far from the other Colorado cities, so it has a map of its own.

Washington, D.C. costs $4.9 billion to open. Its 135 districts in twenty-two research areas fill the old ten-mile square on both sides of the Potomac: the Mall and downtown, Georgetown, the neighborhoods out to the city line, and Arlington and Alexandria in Virginia. Government offices rule the working week, and visitors fill the Mall at weekends. On public holidays the offices close, so the morning rush stays away and the sights are as busy as on a Sunday. Its major places are the U.S. Capitol, the White House, the Washington Monument, the Lincoln Memorial and Nationals Park. Metro trains run on all six lines.

Pueblo, Colorado costs $1.3 billion to open. Its 75 districts in seventeen research areas run from Pueblo West and the marina at Lake Pueblo through the old city on the Arkansas River to the airport and St. Charles Mesa in the east. Its thirteen major places include the Arkansas Riverwalk, Union Depot, the steel mill and the Mesa Drive-In, which shows a movie every night. Late in every summer the Colorado State Fair fills the city for four days. It is the southernmost city on the map the Colorado cities share.

Chicago, Illinois costs $4.2 billion to open. Its 123 districts in nineteen research areas follow Lake Michigan from Rogers Park past the Loop to South Shore, and reach west over Wicker Park, Pilsen and Chinatown to Midway International Airport, a district of its own. Weekday mornings bring riders to the towers around the Loop, and evenings take them home. Its fourteen major places include Cloud Gate, Navy Pier, Willis Tower and both ballparks. Trains of the "L" run above the streets. Winters are long, with snow and an icy wind from the lake.

Miami, Florida costs $4.5 billion to open. Its 136 districts in twenty-two research areas run from downtown and Brickell north through Wynwood and Little Haiti to North Miami, west over Little Havana and the airport to Hialeah, and south through Coral Gables to South Miami. Long causeways cross Biscayne Bay to Miami Beach, the islands and Key Biscayne. Miami stays up late, above all in South Beach. Its fourteen major places include Ocean Drive, PortMiami, Vizcaya and the Wynwood Walls. Metrorail and the Metromover run above the streets. It is warm all year, and thunderstorms roll in on hot afternoons.

Austin, Texas costs $4.7 billion to open. Its 134 districts in twenty-two research areas follow the Colorado River from Steiner Ranch and Lake Austin to the airport, with downtown and the University of Texas in the middle, The Domain and the tech offices in the north and the Circuit of the Americas in the far southeast. Only a handful of bridges cross the river. Sixth Street fills up at night, and at dusk people gather to watch the bats leave the Congress Avenue Bridge. Its fourteen major places also include the Texas Capitol, Zilker Park, Barton Springs and two stadiums. The Red Line runs from downtown to the north. Twice a year a festival fills the city for three days. Summers are long and hot.

Money, rides, milestone progress, technology, company projects and display settings are shared. Each branch has its own map, fleet, marketing campaigns and dispatch targets, service clock, trip state, stations, reports and schedules. Switching swaps the street network in place. Cities you own are prepared in the background, so the move is immediate. Every managed city earns 80% of its estimated income after fare expenses, then pays full vehicle ownership costs. Its net rate can be negative. The game sets the rate at the time of switching using up to three days of fares or a demand-limited estimate for a new branch. Local trip and shift timers wait for your return. Managed payouts do not count as additional completed rides.

### City managers

With a second city open, each city on the Company page can have a manager. Hiring costs twice the city's base price once, from $2,000 in Denver to $112,000 on Long Island. While you are elsewhere, also with the game closed, the manager spends 25, 50, 75 or 100% of what the city earns, at the prices you would pay, and the rest goes to you.

- **Balanced** buys whatever pays for itself soonest, district upgrades and partnerships included, and stops when nothing would within a week.
- **Districts** opens the cheapest district next. It buys a car or an upgrade first when that brings the next few districts closer.
- **Cars** adds cars until there are enough for the city's riders.
- **Riders** buys district upgrades and partnerships, with cars only when the city has far too few.

Managers compare every model you have unlocked. They count the riders who want a Long Range, a Luxury or a RoboVan, and that each car makes later ones dearer. They also trade Compacts and Standards in for better cars, at the price you would pay. All four also build the depots and plugs the cars need. A finished city sends you its whole income. Add cash to speed up the next purchases. While visiting a city, use **Operations → Managers** to let its manager work on the open map. This is off by default. Letting a manager go returns the money not yet spent.

Each city offers three people, each with one of four specialties. It works at all times, also in the city you play.

| Specialty | Level 1 | Level 10 | Level 20 |
|---|---|---|---|
| Expansion | Districts and research cost 20% less | 38% | 48% |
| Fleet | Cars and depots cost 15% less | 28.5% | 36% |
| Energy | Plugs, stations and power cost 25% less | 47.5% | 60% |
| Service | Rides pay 8% more | 12.5% | 20% |

Rides finished in their city take managers up to level 20: 160,000 for level 10, a million for level 15 and five million for level 20. Each specialty has its own perks. At levels 3, 6 and 9 you choose one of two, and can switch between them at any time:

| | Level 3 | Level 6 | Level 9 | Level 20 |
|---|---|---|---|---|
| Expansion | New districts open with 4 cars, or research takes half the rides | 12% more riders, or district upgrades cost 30% less | Every 5th district is free, or new districts have twice the riders for a week | 35% more riders in the whole city |
| Fleet | Every 10th car of a model is free, or depots hold 25% more cars | Cars drive 10% faster, or make a quarter of the workshop visits | Luxury cars and up cost 25% less, or rides pay 8% more | Every car drives 35% faster |
| Energy | Charging takes half the time, or cars go 30% farther on a charge | 4 extra plugs at every station, or free power and 20% more pay from 9 PM to 6 AM | Free power and 10% more pay from 6 AM to 4 PM, or cars at least half full drive 15% faster | Power is always free and every ride pays 20% more |
| Service | Riders wait twice as long, or 10% more riders | Rides after 5 PM pay 20% more, or rides over 5 miles do | Major places get 40% more visitors, or rides to and from them pay 40% more | Every ride pays 25% more |

At level 15, a manager also gets one of the perks you passed on.

Managers can move to another of your cities or trade places. They keep their level and perks. The goal, the share and the savings stay with a city, and one left without a manager returns its savings. Managers from before there were specialties start at level 1 and pick theirs for free. Managers from before each specialty had its own perks pick new ones for free and start from level 10 at most.

The kinds of charging stations are in `stations.js`, and power prices and charging plans in `power.js`.

What managers buy is in `managers.js`, and the people with their levels and perks in `staff.js`. They estimate income from the size of the city and the `sites` tables in `cities/`, so they need no map. `tests/managers.cjs` compares the estimate with a city that is really played.

### City goals

Each city has three goals, and each one brings a lasting reward in that city. Rides add up from day to day and nothing runs out. A finished goal stays finished.

| City | Goal | What it takes | Reward there |
| --- | --- | --- | --- |
| Denver | Open 40 districts | | 5% more riders |
| | Season tickets | 20 rides each to or from Empower Field, Coors Field, Ball Arena and Dick’s Sporting Goods Park | Game rides pay 25% more |
| | 50 airport rides | Says when the Airport Permit or 27 miles of range is missing | Airport rides pay 15% more |
| Aurora | Open 35 districts | | 5% more riders |
| | Shopping spree | 150 rides to or from Southlands and Town Center | Both get 20% more visitors |
| | Good neighbors | 300 rides between Aurora and Denver, counted from both sides | Those rides pay 15% more |
| Boulder | Open all 22 districts | | 10% more riders |
| | Game day | 15 rides to or from Folsom Field games | Folsom rides pay 25% more |
| | Sunny city | Solar roofs on three depots | Power, stations and new plugs cost 25% less |
| Colorado Springs | Open 20 districts | | 5% more riders |
| | Sightseeing | 30 rides each to or from Garden of the Gods, the zoo and the Olympic museum | All three get 20% more visitors |
| | Long roads | 300 rides over 5 miles | Long rides pay 10% more |
| Fort Collins | Open 25 districts | | 5% more riders |
| | Old Town nights | 40 rides from Old Town Square after 5 PM | Evening rides pay 10% more |
| | Nobody left behind | One full day, 9 AM to 9 AM, with under 5% of riders missed | Riders wait 45 seconds instead of 30 |
| Lakewood | Open 25 districts | | 5% more riders |
| | Encore | 30 rides to or from Red Rocks shows | Red Rocks rides pay 25% more |
| | Dinner rush | 75 rides to or from Casa Bonita | Casa Bonita gets 25% more visitors |
| Arvada | Open 25 districts | | 5% more riders |
| | Night on the town | 20 rides each to or from Olde Town, the Arvada Center and Lakeside after 5 PM | All three get 20% more visitors |
| | Two neighbors | 100 rides each to or from Denver and Lakewood | Those rides pay 15% more |
| Westminster | Open 30 districts | | 5% more riders |
| | Wings and waves | 50 rides each to or from the Butterfly Pavilion and Water World | Both get 25% more visitors |
| | Early birds | 400 rides from 6 to 9 AM | Those rides pay 15% more |
| Salt Lake City | Open 20 districts | | 5% more riders |
| | Capitol to campus | 40 rides each to or from Utah State Capitol and Rice-Eccles Stadium | Both get 20% more visitors |
| | Home crowd | 60 rides to or from games | Game rides pay 25% more |
| Thornton | Open 30 districts | | 5% more riders |
| | Family day out | 40 rides each to or from Carpenter Park, Denver Premium Outlets and Boondocks Fun Center | All three get 20% more visitors |
| | Weekend town | 1,000 rides on Saturdays and Sundays | Weekend rides pay 10% more |
| Centennial | Open 40 districts | | 5% more riders |
| | Grand tour | 75 rides each to or from Fiddler’s Green, Park Meadows, Hudson Gardens, Main Street Littleton and Centennial Airport | All five get 15% more visitors |
| | Office crowd | 400 weekday rides from 4 to 7 PM | Those rides pay 15% more |
| Broomfield | Open 40 districts | | 5% more riders |
| | Street fair | 20 rides to or from Main Street Louisville on Friday evenings | Main Street gets 25% more visitors |
| | In the middle | 30 rides each to or from Boulder, Westminster and Thornton | Those rides pay 15% more |
| Phoenix | Open 45 districts | | 5% more riders |
| | Frequent flyers | 400 rides to or from Phoenix Sky Harbor Airport | The airport gets 25% more visitors |
| | After sunset | 3,000 rides from 7 PM to 4 AM | Those rides pay 15% more |
| San Francisco | Open 45 districts | | 5% more riders |
| | Postcards | 75 rides each to or from the Golden Gate Bridge, Pier 39 and Coit Tower | Those places get 20% more visitors |
| | Into the fog | 2,000 rides in the fog | Those rides pay 15% more |
| Las Vegas | Open 45 districts | | 5% more riders |
| | Showtime | 75 rides each to or from the Sphere, Allegiant Stadium and T-Mobile Arena | Rides to and from shows and games there pay 25% more |
| | Wide awake | 2,500 rides from midnight to 5 AM | Those rides pay 15% more |
| Seattle | Open 50 districts | | 5% more riders |
| | Over the canal | 2,000 rides across the ship canal | Those rides pay 15% more |
| | Rain or shine | 3,000 rides in rain or drizzle | Those rides pay 15% more |
| Los Angeles | Open 50 districts | | 5% more riders |
| | Beach weekend | 75 weekend rides each to or from the Santa Monica Pier and Venice Beach | Both get 25% more visitors |
| | Rush hour | 3,000 weekday rides from 6 to 9 AM or 4 to 7 PM | Those rides pay 15% more |
| Grand Junction | Open 45 districts | | 5% more riders |
| | Canyons and vineyards | 75 rides each to or from Colorado National Monument and the Palisade vineyards | Both get 25% more visitors |
| | Over the river | 2,000 rides across the Colorado River | Those rides pay 15% more |
| Chicago | Open 50 districts | | 5% more riders |
| | Both sides of town | 50 rides each to or from games at Wrigley Field and Rate Field | Game rides pay 25% more |
| | Loop commuters | 2,000 weekday rides downtown from 6 to 9 AM or out of it from 4 to 7 PM | Those rides pay 15% more |
| Miami | Open 50 districts | | 5% more riders |
| | Fly and cruise | 150 rides each to or from Miami International Airport and PortMiami | Both get 25% more visitors |
| | Over the bay | 2,000 rides between the mainland and the beaches or islands | Those rides pay 15% more |
| Austin | Open 50 districts | | 5% more riders |
| | Live music | 75 rides each to or from Sixth Street and South Congress from 8 PM to 3 AM | Both get 25% more visitors |
| | Festival season | 150 rides to or from a festival | Those rides pay 50% more |
| Pueblo | Open 40 districts | | 5% more riders |
| | Steel City | 30 rides each to or from the Riverwalk, Union Depot, Rosemount Museum and the steel mill | All four get 20% more visitors |
| | Out to Pueblo West | 200 rides between Pueblo and Pueblo West | Those rides pay 15% more |
| Washington, D.C. | Open 50 districts | | 5% more riders |
| | Capital sights | 75 rides each to or from the Capitol, the White House and the Lincoln Memorial | All three get 20% more visitors |
| | Days off | 1,500 rides on public holidays | Those rides pay 50% more |
| Mesa | Open 35 districts | | 5% more riders |
| | Mesa sights | 40 rides to or from each of Sloan Park, the Mesa Arizona Temple and the Mesa Arts Center | All three get 20% more visitors |
| | Winter visitors | 1,000 winter rides to or from districts that are busiest in winter | Those rides pay 30% more |
| Long Island | Open 50 districts | | 5% more riders |
| | Island sights | 50 rides to or from each of Jones Beach, Montauk Point Lighthouse and the Big Duck | All three get 20% more visitors |
| | Summer weekends | 1,000 rides to or from the East End, Friday to Sunday in summer | Those rides pay 40% more |

The card on the city’s page (tap your balance) shows how far you are, and a tap opens the full list. The Company page lists the cities by state, and a tap on a state folds it. It shows a star for each finished goal. Finish all three and the city gets a gold badge, and the cars there wear its colors, such as orange and blue in Denver. Around a game means from two hours before it until the last fans are home.

Goals, rewards and paints are in `goals.js`. Saves refer to a goal by its number, so add new ones at the end of a city’s list.

### Company ranks

A rank asks for cars, districts and cities across the whole company, and for one task. Ranks come one at a time. Reaching one brings its reward for good, in every city, and puts a project up for sale. A rank stays, even if you sell cars. Tap your rank on the Company page to see them all.

| Rank | Cars | Districts | Cities | Task | Reward | Project | Price | Effect |
| --- | ---: | ---: | ---: | --- | --- | --- | ---: | --- |
| Startup | 1 | 1 | 1 | | | | | |
| Local Operator | 10 | 3 | 1 | Finish 100 rides | 5 more spaces in each city, and opens other cities | Group insurance | $12,000 | Company costs down 4 points |
| City Operator | 50 | 10 | 1 | Buy 5 district upgrades | 3% more riders | Factory contracts | $85,000 | 10% off five or more cars at once |
| Regional Operator | 150 | 20 | 2 | Finish a city goal | Cars cost 3% less | Regional Fleet Headquarters | $350,000 | 25 more spaces in each city, and depots 25% cheaper |
| Metro Network | 200 | 36 | 2 | Partner with 3 major places | Fares up 3% | Night office | $1 million | Earn for 24 hours while away, up from 8 |
| Front Range Operator | 350 | 60 | 3 | Managers in 2 cities | Research takes 10% fewer rides | Regional managers | $10 million | Cities you are not in earn 25% more |
| Statewide Operator | 600 | 100 | 4 | Do 10 special requests | Cities you are not in earn 5% more | Statewide license | $40 million | Company costs down 8 points |
| Colorado Leader | 900 | 150 | 5 | 5 full days missing under 10% of riders | 3% more riders | Car factory | $250 million | Every car costs 20% less |
| Colorado Giant | 1,400 | 220 | 6 | Finish 8 city goals | 50 more spaces in each city | Statewide brand | $1 billion | 10% more riders in every city |
| Colorado Legend | 2,000 | 300 | 6 | Partner with 15 major places | Fares up 3% | Colorado’s favorite | $4 billion | Fares up 10% in every city |
| Mountain West | 2,600 | 380 | 7 in 2 states | Buy 250 district upgrades | New cities cost 20% less | Research campus | $8 billion | Research takes 25% fewer rides |
| Southwest | 3,300 | 460 | 8 in 3 states | Gold badges in 6 cities | 5% more riders | Solar farms | $15 billion | Power costs 30% less |
| West Coast | 4,200 | 560 | 10 in 4 states | Do 50 special requests | Cars cost 5% less | Movie deal | $25 billion | 15% more riders in every city |
| National | 5,500 | 680 | 12 in 4 states | 30 full days missing under 10% of riders | Cities you are not in earn 10% more | National headquarters | $40 billion | 500 more spaces in each city |
| Glide Worldwide | 7,000 | 760 | 14 in 4 states | Gold badges in 12 cities | Fares up 10% | World’s favorite | $60 billion | Fares up 15% in every city |

District upgrades, city goals, partnerships, managers and special requests count in every city. A full day is one spent in a city from 9 AM to 9 AM.

Every third rank up to West Coast also asks for a company style. You pick one of two and keep it for good.

| Rank | Pick one | Or |
| --- | --- | --- |
| Regional Operator | First class: rides pay 8% more | For everyone: 12% more riders |
| Statewide Operator | Fast growth: districts cost 15% less | Big garages: 100 more spaces in each city |
| Colorado Legend | Fleet deals: cars cost 10% less | Study first: research takes 25% fewer rides |
| West Coast | Hands on: rides pay 15% more in the city you are in | Hands off: cities you are not in earn 15% more |

A game from before the tasks keeps its rank, gets the rewards of every rank it has, and picks its styles right away.

Ranks, tasks, rewards, styles and projects are in `ranks.js`. Saves refer to them by number, so add new ones at the end. A project or upgrade raises the income of every city as soon as you buy it. Ranks also bring cars and big upgrades, listed on the Ranks page.

## Fleet size and depots

Garage → Depots shows the local fleet limit, free spaces and maintenance bays. Build at an open district’s charging hub. A depot adds citywide vehicle capacity and charging ports at that hub. Tap a depot in the list, or its building on the map, to open its page. Use Locate to see the hub on the map.

| Facility | Base spaces | Build price | Included charging ports |
| --- | ---: | ---: | ---: |
| Starter garage | 5 | Included | 0 extra |
| Small depot | 25 | $5,000 | 2 |
| Medium depot | 75 | $35,000 | 4 |
| Large depot | 200 | $150,000 | 8 |
| Regional headquarters | 500 | $750,000 | 16 |
| Autonomous fleet center | 1,000 | $3,000,000 | 32 |

Upgrade directly to any higher tier for the difference in price. An upgrade replaces the previous tier’s spaces and included ports. For example, upgrading a small depot to medium costs $30,000 and adds 50 spaces and two ports. Each district develops one depot at a time. Reaching the largest tier opens a new lot at that hub. The original garage has its own separate site. Opening a district makes land available without adding vehicle spaces automatically.

Depot Expansion adds 10% of each site’s base spaces per level, rounded down with a minimum of one extra space per level. The Regional Fleet Headquarters company project adds 25 spaces to the original site in each city and reduces construction and upgrade prices by 25%. Saves from before depots keep existing cars, research and at least their previous capacity through a permanent garage extension. The first return from an older save incurs no retroactive vehicle ownership costs.

Garages stand on the map as small 3D buildings, drawn from boxes in `garages.js`. Each size has its own building, add-ons show on it, and the lights come on at dusk. The Depots pages show the same buildings. Charging stations are small 3D buildings too, with more posts and roofs as they gain plugs. Where a district has more than one, the largest stands there with a count. Where many stand close together, only a couple show, the biggest depots first, and the rest appear as you zoom in.

### Depot add-ons

A small depot has room for one add-on, and each larger size fits one more. The starter garage has none until it is upgraded. A depot can hold each add-on once.

| Add-on | What it does | Price, as a share of the depot's build price |
| --- | --- | ---: |
| Workshop | Cars leave their service with a full battery | 20% |
| Fast chargers | Plugs charge twice as fast | 15% |
| Car wash | Cars earn 10% more from one service to the next, for as many cars at once as the depot has spaces | 35% |
| Solar roof | Takes as many cars as the depot has spaces off the power bill | 60% |
| Public parking | Every empty space earns $3 a minute until one of your cars needs it | 20% |
| Battery bank | Charging costs the night price at any hour | 25% |

Each add-on shows what it did today. Removing one takes two taps and returns half its price. Upgrading a depot keeps its add-ons and includes the price difference for the larger size. Workshops, fast chargers, car washes and battery banks work in the districts around the depot: small and medium depots reach next door, a large one two districts away, and the two biggest the whole city. The nearest depot looks after a district. Two of the same add-on in one area do not add up, except for solar roofs and parking, and car washes, where the next one takes over when one is full. Fast chargers do nothing for swap stations. Managed cities keep their parking income and solar savings.

Garage → Buy sells one car or many: use the plus and minus buttons (hold one to keep counting), type a number, or tap Max. Garage → My cars → Switch several changes cars of one model together. Every car in the city's garage adds 12% of the starting price to all models, up to 300 cars, so the models always stay as far apart as they start. Factory contracts save 10% on purchases of five or more. Ride milestones continue through one million rides.

Every vehicle costs money to run, including idle vehicles: $1 per minute at 1× for a Compact, $2 for a Standard or Long Range, $3 for a Luxury and $4 for a RoboVan or Next-Gen. Each company car above eight adds 0.72 percentage points to fare expenses, up to 18% before savings. Power is paid for apart from that. The report lists power, maintenance, insurance, station upkeep, licensing and vehicle ownership. Expenses can push the balance below zero. Bookings continue. Use Garage → My cars → Sell idle cars to recover half the model’s base price and reduce ongoing costs. A sale keeps at least one car per city, checks availability again and renumbers remaining cars. Pause before selling to hold the selection.

## Fleet analytics and dispatch

Opening your second Denver district pays a one-time $250 grant after the purchase. Denver starts at $1,000, Aurora uses a $6,000 expansion base, Boulder $9,000, Colorado Springs $12,000, Fort Collins $15,000, Lakewood $18,000, Arvada $21,000, Westminster $24,000, Salt Lake City $27,000, Grand Junction $28,500, Pueblo $29,000, Mesa $29,500, Thornton $30,000, Centennial $33,000, Broomfield $36,000, Phoenix $38,000, San Francisco $40,000, Las Vegas $42,000, Seattle $44,000, Los Angeles $46,000, Chicago $48,000, Miami $50,000, Austin $52,000, Washington, D.C. $54,000 and Long Island $56,000. Base price growth slows from 45% through district 5 to 30% through district 10, 18% through 20 and 10% through 40. Local prices reflect area, stop count, demand and distance to service. City Partnerships discounts apply before rounding to the nearest $25. The city fare multiplier gains 0.20× for each of the first three expansions, then 0.04× for the next ten, up to 2×. Passenger fares earn 10% extra when pickup and drop-off are in different districts. Opening more districts also makes longer rides possible.

The live fleet report counts cars going to pickups, carrying passengers, working through the charging or maintenance process, repositioning and parked. Utilization is the share of all cars on pickup or passenger trips. Garage and Report estimate the fleet needed at 80% utilization using local demand, traffic, recent trip lengths, model speeds and shared rides. The estimate can change during a day. Check rush hours, service queues and income before placing a large order.

Ordinary requests accumulate in each district up to approximately 30 seconds of demand. Requests over that limit count as missed. There is no penalty, only a lost fare. The missed percentage uses matched and missed requests, excluding requests still waiting. Shared passengers count separately. Each day's totals start at 9 AM.

Predictive Dispatch cuts 15% from the drive to each pickup, AI Fleet Manager another 30% and Destination Prediction another 10%. Automatic repositioning checks for an available pickup first. With Predictive Dispatch, use the Move idle cars automatically switch in Send cars to disable empty moves without disabling scheduled staging. AI Fleet Manager weighs future pickup demand and waiting riders against cars already parked or headed to each district, updating its counts as it dispatches vehicles.

Trips in Report shows average distance, trip types and the five most popular drop-off districts. One car journey counts once in these figures, even when it carries multiple paying riders.

Tap Report to review the current service day and up to seven previous days. Days start at 9 AM. A new or migrated save records only the time simulated since analytics became available. Time adds up across the whole fleet, including hidden cars. Fares count at drop-off, pickups at boarding. The car-hour rate uses the game's 15-second hours. A return after 30 seconds or more also shows an offline recap.

Open Send cars from the overview or a district's page. Choose one owned district and a car limit, then start now or at the next occurrence of a chosen hour. The preference runs for one, two or four game hours. It favors reachable pickups up to 500 meters farther than the nearest candidate. The limit applies to priority assignments only. Auto dispatch can still serve the same area.

Predictive Dispatch can stage idle cars up to an hour early along unlocked streets. AI Fleet Manager allows a daily repeat and releases capacity when demand fades. Cars keep accepted bookings and charging reserves. Tap the priority badge to inspect or cancel. A completed shift compares fleet results with the prior day's corresponding whole hours when available. Immediate starts are rounded down for the comparison window only.

## Map and performance

Settings has four groups: Look, Map, Sound and feel, and Your game. Look offers six color schemes: Sky, Ocean, Forest, Berry, Canyon and Taxi, the earlier charcoal and yellow. Each is dark, and the same in every city and at every hour. `themes.js` holds them: seven colors make a scheme, and the rest are mixed from those. A car's page takes the color of its paint. Labels can show everything, fewer (no charging stations or garages, no street names, district names only from close by) or nothing. Reduce motion stops slides, transitions and the coasting of the map, and keeps the map sharp. Devices that ask for less motion get it anyway. Area shows square miles or square kilometers. Vibration marks purchases and milestones on touchscreens that support it. Confirm purchases asks before spending, always or only above 25% of your cash.

Settings also controls how many fleet vehicles appear on screen. Auto caps the city, neighborhood and street views at 10, 20 and 40 respectively. Manual limits are 5, 10, 20, 40 or All. All vehicles still operate and earn fares. Background traffic density only affects the illustration. Route lines can be hidden, shown for the selected vehicle, or shown for every visible vehicle. Passenger markers are independent.

Rosters in Garage, Charging and Live rides show 24 cars per page. Above 96 cars, parked vehicles wait in district queues. The game keeps individual street paths, batteries and fares for active cars and builds the map geometry as needed. Auto visibility prioritizes active vehicles. After time away, the cars carry on from where they were.

Tap a ride in Live rides to select a car. Its ring and route have priority within the limit. Pan or recenter to stop following it. Save battery lowers the map pixel density on high-resolution screens and limits animation to 20 fps without changing simulation speed. Settings save with the game.

The game opens on its own city, and the ground around it is drawn in after. It saves on every purchase, when the page is left and every 15 seconds.

`store.js` keeps the games. Local storage takes only about five million characters for a whole site, and half of that on some phones, so it holds just a few notes and, in a browser without a database, the game. In the database a game is one text plus one for the cars of each other city, and a save writes only the parts that changed. As a write can be cut short when the page closes, leaving it also puts a note in local storage, which the next start uses if it is newer. A save from an older version moves over by itself, and is removed from the old place only after the new one is written. When the browser is full, the stored maps go first, since they can be downloaded again. `tests/store.cjs` checks all of this, including browsers that fail.

Pickup paths in the same city share coordinate pairs. Treat the points as read-only and copy them before editing. When coverage or charging changes, the game finds the nearest charger for each stop using a priority queue. Equal distances keep the original discovery order so cars take the same turns after a reload.

In the code, every car has all of its fields from the start (`blankCar` in `depots.js`), because browsers read objects of one form fastest. Add new fields there, and empty a field instead of deleting it.

### Drawing the map

The streets are cut into squares of 1 km when a city loads. A repaint draws only the squares near the view, so a close view costs far less than the whole city. The glow along your border is a stack of thin lines instead of a blur, and only the stretch near a repaint is drawn. Cars, routes, rider pins and crowds are drawn in the same step whenever the map moves, so they stay on their streets during a drag. While the game is paused and nothing is touched, the map checks for changes ten times a second and asks the browser for no frames.

`tiles.js` paints the streets as square tiles, a little past the screen. A drag only slides them, and nothing is copied or painted again. New tiles are painted a quarter at a time, a few milliseconds in each frame, first the ones on the screen and then the ones where the map is going. A finger that is faster than that gets tiles with just the main roads, and the side streets follow once the map rests. When the map rests, Glide prepares nearby views at intermediate zoom levels in small pieces. During a fast zoom out, it uses the sharpest complete preview that covers the screen. The previews share a five-megapixel budget, reduced to two with Save battery. A small picture of the region fills gaps until a preview is ready. New zooms and new colors are prepared out of sight and replace the old ones all at once. Lights have tiles of their own, and street names one picture above them. District names, stations and garages ride in one group, and stations far off the screen rest.

After a flick the map coasts to a stop, and a touch stops it. The zoom buttons and the mouse wheel glide. With Reduce motion the map stops where you let go, and zooms in one step.

### City lights

Streetlamps and windows come on block by block between 6 and 9 PM, brightest in busy districts, and most go out after midnight. Cars have headlights and taillights from dusk to dawn. `lights.js` places about 120,000 lights along Denver's streets the first afternoon, in short steps, and sorts them so that a small map shows only the most important ones. Zoomed far out they are fewer and softer still, so cities glow without turning white. Until lights start going out, each step of the evening paints only the new ones. They lie between the streets and the cars. Save battery shows about half without glow.

### Moving places

`scenes.js` moves parts of the 3D models. The Ferris wheel turns and the tower's elevator goes up and down while Elitch Gardens is open, beams sweep over a stadium during a night game, and fireworks go off when a game or show ends in a district you own. A garage door goes up when a car in its district leaves, or arrives to charge or be serviced. Stations glow while a car is plugged in. Twice a second it looks at what the cars are doing, and CSS does the rest. Parts stop with the game, when the map is too small to see them, and with Reduce motion or Save battery.

### Crowds

`crowds.js` shows people going home from the big places in your districts. They come out from under the building, stand by its gates, walk along the streets to its curbs and get into cars. Four figures stand for one rider, up to 70 at a place. Their number follows the riders really waiting: the place's share of its district's requests, plus the riders whose car is on its way. When a car reaches a curb, a group there leaves. About half of the fans at a stadium wear its color. Crowds appear once you zoom in, and not with Reduce motion or Save battery. They only watch the game, so the cars do the same with or without them.

`globe.js` is the world view, behind the globe button and on the Company page: one flat map of the world with every city in its real place. Cities too close to tell apart are one dot with their number, and a tap spreads them. A tap on an open city goes there, and on a closed one shows its price with a button to open it. Up close come highways and your districts in their true shape. Its coasts, lakes, rivers and borders are [Natural Earth](https://www.naturalearthdata.com/)'s, in the public domain, by way of the npm package sane-topojson (MIT). The highways are those of the city maps. `python tools/globe.py` puts both into `assets/world.json`; run it again after adding a city. Nothing of the view is saved. `tests/world.cjs` checks it.

`trains.js` draws the "L" in Chicago, Metrorail and the Metromover in Miami, the Red Line in Austin, the Metro in Washington, light rail in Mesa and the Long Island Rail Road: their tracks and trains that run up and down each line and wait at both ends. Where they are follows from the clock, so nothing is saved. Like crowds, they only decorate the map, appear once you zoom in, and rest with Reduce motion or Save battery.

A rider who booked a car waits at the curb as a larger figure with a ring underfoot, waves, and steps in when the car arrives. Passenger markers in Settings turns these and the drop-off flags on or off.

## Citywide rides

Open Live rides by tapping the ride status on the dash. Select a car to see the rider, origin, destination, distance, fare, battery and estimated remaining time at 1×. Follow this car tracks it on the map. Named landmarks use nearby street stops. The displayed street is the actual stop in the game.

A local pickup can lead to any reachable district. A fully connected service aims for this mix of new requests before matching, route and charge checks.

| Type | Districts from the pickup | Target |
| --- | --- | --- |
| Local | Same district | 40% |
| Neighboring | One border away | 30% |
| Cross-city | Two or three borders away | 20% |
| Long distance | Four or more borders away | 10% |

The categories use the fewest district borders between the endpoints within owned coverage. The car follows a street route that may cross more borders. Mileage uses the length of that route. Unavailable categories redistribute their weight among the remaining ones. Early fleets therefore start with local trips. Actual trips vary with charge, corporate requests, return matches and express service.

Riders favor workplaces and campuses from 6–9 AM, shopping and restaurants from 11 AM–2 PM, residential districts from 4–7 PM, evening venues from 7–11 PM and homes and hotels from 11 PM–3 AM. These are simulated travel patterns. The game uses a separate pickup forecast for each neighborhood.

## Fares and neighborhood demand

A ride pays $5 plus $10 per mile along the passenger route. The drive to the pickup is unpaid. Earlier saves retain the old $4 fare bonus for each previously purchased Efficient Batteries level. Busy zones add another 20%. The game locks the fare at booking, rounds it to whole dollars, and pays at drop-off. Passengers joining a shared ride pay from their own pickup to the common destination. Bonuses use their own pickup district. Existing bookings keep their original fare when upgrades or districts are purchased.

Open Districts → My districts to compare requests per minute and see where riders were missed today. The orange pin on the map marks the district that needs help the most. It appears after an hour in which a district misses 30% of its riders, if they are also at least 2% of the city's, and leaves once that is under 15%. The district's page then names the cause, such as too few cars or a wait for plugs, with a button to what helps. Tap a district, or its charging station, for its busy hours, plugs, depots and ads. The simulated rates vary by neighborhood and time of day. One bar means quiet, two mean steady, and three mean busy (20 or more requests per minute). Dispatch favors nearby pickups with high demand. Cars wait at the curb when nearby requests run out. The oldest waiting cars get first choice. Time away goes by the same requests and fares.

## Battery and charging

The battery on the dash shows average fleet charge. Tap it for power prices, the charging plan, individual battery levels, manual charging and station management. Cars queue in order of arrival.

Each neighborhood you own can have one station, of one kind:

| | Curb plugs | Fast hub | Swap station |
| --- | ---: | ---: | ---: |
| Full charge | 60 s | 30 s | 3 s |
| First one costs | $1,200 | $3,000 | $9,000 |
| Each one after | same price | 3% more | 4% more |
| Size | 2–8 plugs | 4–12 plugs | 6–12 packs |
| Two more | $450 for each one there | $450 for each one there | $1,000 for each one there |

Downtown starts with a fast hub of two plugs. Tap a station to upgrade it, which costs the price difference. A station cannot go back to a cheaper kind. Swap stations need the Battery Swapping upgrade. A used pack is full again after 45 seconds, so a rush can leave a swap station empty and cars waiting. Fast Charging takes 10% off per level for plugs and for refilling packs. Each Charging Hubs level adds four plugs to the limit of fast hubs and two free plugs to each. Depot ports raise every limit. Wireless Charging adds 1% at every pickup and drop-off and 1% a second while parked. Games from before there were kinds have fast hubs everywhere, and owners of Battery Swapping have swap stations in the ten busiest districts of each city.

### Power prices

Power is paid for by the mile that goes into a battery. A mile costs 8% of the fare for one mile. It is half price from midnight to 6 AM and double from 4 to 9 PM. The first eight cars charge for free, and power reaches its full price with 33 cars.

Every city has a charging plan. With Anytime, cars charge when they run low. Avoid evenings makes them hold out from 4 to 9 PM until they are nearly empty, and turns the wireless pads off for that time. Smart, which comes with Smart Charging, also holds out until midnight where it can, and fills up at night and around noon where plugs are free.

Compacts start with 22 simulated miles of range. Battery Density adds 15% of base range per level. Pickup, passenger and charging drives all consume energy. The automatic return threshold defaults to 30% and cycles through 45%, 15% and 30%. Cars finish accepted trips and reserve enough energy to reach the nearest station on the unlocked road network. Orange routes lead to chargers. Older saves receive fully charged cars and the starter station.

## Time and traffic

Tap the clock to see the forecast and district traffic. A day takes six minutes at 1× and a week 42. The game starts on a Thursday at 9 AM, and the day changes at midnight. Traffic changes each simulated hour. Morning (7–9 AM) and evening (4–7 PM) peaks increase demand and slow trips. Late-night demand falls except in nightlife districts. Weekends have no morning rush, lighter traffic, busier afternoons and later nights. Peaks for commuters, offices and schools only happen on workdays. A Compact starts at 13.5 simulation seconds per street mile in normal traffic. For citywide trips, travel time combines traffic across the districts on the route, the unpaid pickup drive, boarding and drop-off. Traffic updates can change the ETA during the ride. Drives to chargers use the charging district. The scripted introduction and previously saved single-link rides retain their original timing. Light, moderate and heavy traffic apply time factors of 0.88, 1 and 1.45. Traffic Prediction and Vehicle Communication bring every street closer to light traffic. Small vehicles illustrate traffic density. They do not cause collisions.

### Weather

The icon by the clock shows the weather now, and tapping it opens a five-day forecast that always comes true. A week is a season: spring, summer, fall and winter. Rain brings 25% more riders and 20% higher fares, and cars drive 9% slower. Snow brings 50% more riders and 40% higher fares, but cars are 20% slower and have 20% less range, except on the airport express. Snow never falls two days in a row, and a message comes three hours ahead. Hot days bring 50% more visitors to lakes, parks and open-air stages. Advanced Sensors keeps cars at full speed in any weather.

Colorado cities share their fronts, but Boulder, Fort Collins, Colorado Springs and Broomfield are colder, so some of Denver's rain falls there as snow. Grand Junction's valley is warmer and gets less rain and snow. Pueblo is warmer than Denver. Washington, D.C. has weather of its own, warmer than Denver's. Salt Lake City has weather of its own. Long Island has the Atlantic shore's: warm summers, winters with rain as often as snow, and some fog in spring and early summer. Phoenix, Mesa and Las Vegas have the desert's: it rarely rains and never snows, but on days of 104° or more there is extreme heat from 11 AM to 9 PM. Then 25% more people ride and fares are 10% higher, but cars have 10% less range and only half as many visit places outdoors. San Francisco has the coast's: it never snows, most rain falls in winter, and fog comes in from the ocean from late afternoon to midnight or before dawn until late morning. Fog brings 15% more riders and 10% higher fares, but cars drive 5% slower and fewer people visit places outdoors. Seattle has the rainy north's: it never snows, summers are dry, and there is drizzle on many other days that lasts 10 to 14 hours. Drizzle brings 10% more riders and 5% higher fares, and cars drive 5% slower. Los Angeles has the sunny south's: it rarely rains outside winter, fog clears by late morning, and about a fifth of summer and fall days are hot. Chicago has the lakes': snow can fall several days in a row and lasts longer, and on many cold days without it an icy wind blows from 5 AM until late evening. The wind brings 20% more riders and 10% higher fares, but cars have 15% less range and only half as many visit places outdoors. Miami has the tropics': it never snows, winters are mild and dry, and from spring to fall most hot days end in a thunderstorm that lasts two to five hours. Storms bring 40% more riders and 30% higher fares, but cars drive 15% slower and only half as many visit places outdoors. Austin has the hills of Central Texas: winters are mild, warm days can end in a sudden thunderstorm, most of all in spring, and on summer days of 99° or more there is extreme heat from noon to 8 PM. Payback estimates and the other cities' earnings use the average of a year. Rain, drizzle, falling snow, fog and white ground on the map can be turned off with Rain and snow in Settings, which changes only the picture. `weather.js` settles each day from its number, so nothing about it is saved.

### Requests

Small optional jobs that come from what goes on in the city: serve most riders until the snow stops, drive people to and from a game or show, finish rides in the rain, at night, across town or at the airport, or help the district that misses the most riders. From five cars and two districts on, up to two are offered at a time under **Requests** on the city's page. One can be taken at a time, and its bar stays on the map.

Targets follow the size of the company and how many riders it has served lately. A request pays about three hours of income (half as much again for snow) or doubles a district's riders for a day. While a request for a place is running, cars go to its crowd as they do with Event Shuttles. Nothing is lost when time runs out or when a request is dropped or ignored; another comes along later. Each city keeps its own, and new ones are only offered while you play.

### Major places

Zoos, museums, stadiums, malls, parks and airports draw crowds. A place comes with its district. Riders head there when it opens, and more of them need a ride home later. Zoos and parks are busiest on weekends, shops on Saturday, a college from Monday to Thursday, cruise ships in the morning and at noon, most of all from Friday to Sunday, and stadiums on their game or show days:

| Stadium | Games and shows |
| --- | --- |
| Coors Field | Tuesday and Friday, 6 PM |
| Ball Arena | Thursday and Saturday, 7 PM |
| Empower Field | Sunday, 1 PM |
| Dick’s Sporting Goods Park | Wednesday, 7 PM and Sunday, 5 PM |
| Folsom Field | Saturday, 1 PM |
| Weidner Field | Wednesday, 7 PM and Saturday, 6 PM |
| Canvas Stadium | Saturday, 5 PM |
| Red Rocks Amphitheatre | Wednesday, Friday and Saturday, 7 PM |
| Ford Amphitheater | Friday, 7 PM and Sunday, 6 PM |
| Arvada Center | Friday and Saturday, 7 PM and Sunday, 2 PM |
| Chase Field | Tuesday and Friday, 6 PM |
| Mountain America Stadium | Saturday, 7 PM |
| Oracle Park | Wednesday, 6 PM and Sunday, 1 PM |
| Chase Center | Monday, Thursday and Saturday, 7 PM |
| Sphere | Thursday, Friday and Saturday, 7 PM |
| Allegiant Stadium | Saturday, 6 PM and Sunday, 1 PM |
| T-Mobile Arena | Tuesday and Friday, 7 PM |
| Climate Pledge Arena | Wednesday, Friday and Saturday, 7 PM |
| Lumen Field | Saturday, 6 PM and Sunday, 1 PM |
| T-Mobile Park | Tuesday and Friday, 7 PM and Sunday, 1 PM |
| Dodger Stadium | Tuesday and Friday, 7 PM and Sunday, 1 PM |
| SoFi Stadium | Thursday, 5 PM and Sunday, 1 PM |
| Crypto.com Arena | Wednesday, Friday and Saturday, 7 PM |
| Walt Disney Concert Hall | Thursday and Saturday, 7 PM and Sunday, 2 PM |
| Hollywood Bowl | Tuesday, Thursday and Saturday, 7 PM |
| Suplizio Field | Tuesday and Saturday, 6 PM and Friday, 7 PM |
| Las Colonias Amphitheater | Thursday and Saturday, 7 PM and Sunday, 5 PM |
| Wrigley Field | Tuesday, 7 PM and Friday and Sunday, 1 PM |
| Soldier Field | Saturday, 6 PM and Sunday, 1 PM |
| United Center | Monday, Wednesday and Saturday, 7 PM |
| Rate Field | Wednesday and Saturday, 6 PM |
| Chicago Theatre | Thursday, Friday and Saturday, 7 PM |
| Kaseya Center | Monday, Wednesday and Saturday, 7 PM |
| loanDepot park | Tuesday, 6 PM, Friday, 7 PM and Sunday, 1 PM |
| Fontainebleau | Friday, Saturday and Sunday, 7 PM |
| Royal-Memorial Stadium | Saturday, 6 PM |
| Q2 Stadium | Wednesday and Saturday, 7 PM |
| Circuit of the Americas | Friday, 7 PM and Sunday, 2 PM |

Austin has two festivals in every year of 28 days, for three days each: South by Southwest on Sixth Street and South Congress, and Austin City Limits in Zilker Park and at Barton Springs. Far more people come, the last of them leave at 11 PM, and the stages stand in the park. The forecast shows when the next one starts. Pueblo has two as well: the Colorado State Fair at the fairgrounds for four days, and the Chile and Frijoles Festival on Union Avenue and the Riverwalk for three. Washington, D.C. has the Cherry Blossom Festival at the Washington Monument and the Lincoln Memorial for three days, and four public holidays of one day each: Memorial Day, Independence Day, Labor Day and Presidents’ Day. Then the offices are closed, and the whole city keeps Sunday's hours. Mesa has Spring Training at Sloan Park for the first week of spring, Día de los Muertos at the Mesa Arts Center for two days in fall, and the Temple Christmas Lights for six days in winter. Dates follow from the day, so nothing about them is saved.

Each place stands on the map as a small 3D model, modeled on the real one and drawn in `sights/`. Its lights are on during its hours or games, it is gray until its district is open, and a green badge means a crowd is waiting for rides. Its page shows the same model large.

Tap a place on the map, on its district's page or in Districts → Places. Its page shows the busy hours and days, and the rides and fares to or from it since 9 AM. Send cars books them for the next time the crowd leaves. A place's usual visitors are taken out of its district's other requests, so it changes when people travel more than how many do. Hours and schedules are simulated.

Buy a partnership on a place's page to become its official ride. Each of its three levels adds 20% to the fares of trips to or from the place, for new bookings. The price depends on the place's visitors in a week, and each level costs 2.2 times the one before. If both ends of a trip are partners, the higher level counts. Partners fly a yellow flag on the map.

## Research and vehicles

The Upgrades tabs contain 53 technologies. Quickest lists the ones expected to pay for themselves soonest. Payback times price recent trips through a whole day, at the average of a week, so they do not change with the hour or the day. Existing research IDs and levels carry over. Unlock each prerequisite at level one. Regional Dispatch Centers allow one active district. Each Local Marketing level allows one more campaign at once. Cars need five seconds of service after every tenth trip. Each city gets one service bay per 25 vehicle spaces, rounded up. Cars wait in order of arrival when bays are occupied. Each Maintenance Centers level adds another set of bays and cuts 30% of the base service time. It also lowers company costs by one percentage point. Shared riders board at an intermediate point on the original route and share a destination. Gray routes represent empty cars moving to another neighborhood. Daily subscriptions arrive at midnight and corporate contracts at 8 AM. Contract riders pay 50% more. Event Partnerships increase requests and favor stadium destinations in Denver from 6 to 10 PM. Regional Dispatch Centers speed up the portion of a route in the selected district, including through trips. Payback estimates sample active city bookings.

### Marketing campaigns

Open Marketing from the overview, a district's page or a campaign's pin on the map.

| Campaign | Where | Effect | Length |
| --- | --- | --- | --- |
| Flyers | One district | 40% more requests | 1 day |
| Billboards | A district and its open neighbors | 25% more requests | 3 days |
| Free-ride weekend | One district | 150% more requests, fares 25% lower | 2 days |

Prices follow local demand and the fleet's usual fare. Different campaigns in one district add up. A campaign can repeat when it ends if the balance covers the new price. Campaigns run while the game is away and wait while a manager runs the city. Corporate and express fares keep their full price.

Results count riders the company would not have had otherwise. The game keeps a second request queue without the campaign for each advertised district, and leaves out cars that only swapped one rider for another nearby. Earnings are after company costs and any discount given to riders who would have come anyway, so a campaign with too few cars can lose money. In simulated comparisons these figures were close to the real difference in city fares, but they are estimates.

### Research

The Research key has two tabs. **Technology** shows company-wide projects. **Coverage** shows areas in the current city's map. Research an area next to one you have, then buy its districts. The first area starts open. Owning a district in an area also keeps it open in older saves.

One technology and one manual coverage project can run together. Each is paid up front and receives credit for completed rides in every city. Both continue while you're away and have a time limit of ten minutes or less at 1×. Each extra district opened across the company raises the base ride target for future coverage projects by 1%. After the base target first exceeds 500,000 rides, further districts raise it by 0.9%. Once the base target reaches 1,000,000 rides, further districts raise it by 0.7%. At 2,000,000 rides, the increase drops to 0.5% per additional district. The starting district in each city is exempt. Managers also research areas independently with their own funds and city rides. Areas already under research or in the queue are reserved.

Research Queue adds one shared waiting slot per level, up to three. A queued project starts when its track is free and its prerequisites are met. Prices are prepaid. Stopping, removing, or invalidating a project refunds what you paid. Active and queued projects from before this update keep their original payment terms.

| Project | Unlock |
| --- | --- |
| Pickup Prediction | Predictive Dispatch level 1 after Smart Routing |
| Charging Planner | Fast Charging level 1 after Battery Density |
| Fleet Rules | Autonomous Operations after AI Fleet Manager |
| Regional Fleet Management | The first regional fleet level after AI Fleet Manager |
| Fleet Pooling | Transfer before buying after Regional Fleet Management and an open border crossing. Regional Fleet Management level 3 already includes this. |

These projects grant their capability on completion. Further levels of Fast Charging and Regional Fleet Management remain in Upgrades. Ride Sharing, Corporate Contracts, Airport Permit, Highway Navigation and Intercity Service still use their existing research and upgrade purchase steps.

### Operations

The Operations shortcut appears under the city name when you own a second city or buy either upgrade. It remembers your last tab during play.

- **Managers** opens the staff list for hiring, assignments and specialties. You can also manage the open city here. A manager can run on the open map before you buy advanced controls. Their focus sets the spending order. Balanced starts with charging, Cars starts with purchases, Districts starts with expansion, and Riders relieves charging queues.
- **Fleet** moves idle cars between neighboring cities and manages schedules, balancing and parking.
- **Company** sets purchasing, charging, demand and investment policies across cities. You can also open city projects and the activity log.

### Autonomous Operations

Buy AI Fleet Manager, then research **Fleet Rules** for $32,500 and up to 1,500 rides (at most eight minutes at 1×). Open **Operations → Managers** to use it. This lets you customize the manager preset and use rules in cities without a hire. Existing rules, limits and purchases carry over. The manager and the rules share one hourly check and budget.

Set a daily spending limit and the minimum cash to keep in the company account. Choose individual rules and a first spending priority, then enable the city switch. New cities start with spending off. Set a fleet cap to limit automatic purchases, or leave it at zero for no cap. Turn on **Keep fleet targets while away** to apply the model, cap and utilization threshold to background manager purchases. A $0 limit blocks purchases and still allows dispatch. Once enabled, these orders run without confirmation. The limit resets with the service day at 9 AM. It covers automation in this city only. Manual spending, running costs and other cities’ managers are separate.

| Rule | Default trigger | Action |
| --- | --- | --- |
| Expand charging | Average wait exceeds 15 seconds | Add two plugs or packs to the station with the longest current average wait and room to grow. |
| Buy cars | Average utilization exceeds 90% | Buy up to five cars of the selected model, limited by garage space. The whole order must fit the budget. |
| Upgrade cars | A higher model is available | Switch one car from the selected model to a chosen target or the best unlocked model. |
| Send cars | At least five missed rides in one district | Favor the district with the most new misses for one hour, with up to three cars. Manual, scheduled and repeating shifts take precedence. |

The **Open districts** switch buys the cheapest available adjacent district once per hour using normal research requirements, prices and grants.

Once per game hour on the open map, the manager checks the selected priority first. The remaining spending checks run in order from charging through purchases, refits and expansion. Dispatch runs last. Pausing, opening a panel or leaving the game stops checks. There is no catch-up spending. Switch off dispatch or the main control to end an automatic shift. The panel keeps the last 12 actions with costs and the company activity history also records them.

### Regional Fleet Management

After AI Fleet Manager, research Regional Fleet Management for $42,000 and up to 2,000 rides (at most ten minutes at 1×). Buy further levels in **Upgrades → Trips**. Open **Operations → Fleet** to choose a neighboring city. Both districts at a mapped border crossing must be open. The panel shows estimated utilization based on each fleet and its local demand, plus available spaces.

| Level | Price | New controls |
| --- | ---: | --- |
| 1 | $42,000 research | Send up to 100 idle cars of a chosen model in either direction. Keep at least one car in each city. |
| 2 | $90,000 | Schedule departures or returns after 1, 3, 6, 12 or 24 game hours. Cancel pending orders from the panel. |
| 3 | $270,000 | Opt into automatic balancing for each pair. Once an hour, send up to 5% of the quieter fleet (at least one, at most ten) from 75% estimated utilization or less to 90% or more. Scheduled orders and transfers take priority. |
| 4 | $810,000 | Lend free parking spaces to the other city. Reverse direction to return unused spaces. |

**Company policies** unlock alongside your existing regional levels. Automatic spending and transfers require your opt-in.

- Level 1 gives orders of five or more new cars an extra 1%, 3% or 5% discount at 25, 100 or 500 company cars. Discounts are capped to protect resale value. A minimum model applies to automatic new orders. Manual orders remain flexible.
- Set an hourly investment budget and cash reserve to fund the background manager purchase with the highest estimated income gain per dollar. Funding stops at the remaining price or the budget, whichever comes first. It respects the larger of the company reserve and the enabled open city's reserve. Set the budget to zero to stop. This runs on the open map.
- Level 2 adds border charging. Transfers below 80% can recharge to 80% in a receiving district with plugs. The extra stop adds time based on station type and charging speed. The car must have enough range to reach the crossing.
- Fleet Pooling or level 3 unlocks **Transfer before buying**. It looks for idle cars of the requested model in an approved connected city at 75% utilization or less during live map play. Scheduled transfers take priority. Level 3 adds **Plan for demand**, which uses next hour’s weekday peaks, scheduled games and concerts to estimate utilization. The Fleet tab shows that forecast.

The cars follow open streets to the border and use the mapped crossing. The preview shows the first street and maximum distance, travel time and battery use. Cars need at least 3.1 miles of charge left after the drive. A travelling car reserves its destination space and counts toward the company fleet. It earns no fares until it arrives. Arrival preserves model, charge, battery upgrades and service count.

Background cities offer their saved idle cars. A return requests the same number of eligible idle cars with the original model filter. Individual vehicles may differ. Scheduled orders wait for eligible cars and spaces. Trips already on the road progress while away. New departures resume during play on the map or in Fleet.

### Big upgrades

These unlock with a rank and cost more each level. The last levels are meant to take weeks.

| Upgrade | Rank | First level | Levels | Effect a level |
| --- | --- | ---: | ---: | --- |
| Glide Black | Regional Operator | $5 million | 10 | 8% higher fares |
| Event Shuttles | City Operator | $150,000 | 3 | One more rider a car at big places |
| Commuter Plan | City Operator | $60,000 | 3 | 8% more riders from 7 to 9 AM and 4 to 7 PM on weekdays |
| Family Plan | Regional Operator | $250,000 | 4 | Subscriptions pay 25% more |
| Night Pass | Metro Network | $2 million | 3 | 10% more riders from 10 PM to 3 AM |
| Event Pass | Front Range Operator | $4 million | 3 | Rides to and from major places pay 10% more |
| Border Lanes | Regional Operator | $3 million | 4 | 5% more of the fleet over the border, and 25% higher fares there |
| Airport Fleet | Metro Network | $10 million | 4 | 3 more airport cars, and 10% higher fares there |
| Robotaxi Lanes | Metro Network | $20 million | 10 | 4% less drive time |
| Statewide Ads | Front Range Operator | $40 million | 10 | 10% more riders |
| Parts Supply | Front Range Operator | $100 million | 5 | Cars cost 5% less |
| Power Plant | Statewide Operator | $400 million | 4 | Power bill down 15% |
| Manager Academy | Colorado Leader | $1 billion | 5 | Cities you are not in earn 5% more |
| Glide Pass | Colorado Giant | $3 billion | 5 | $10,000 a district each midnight |
| Distance Rates | Colorado Legend | $3 billion | 10 | $1 more a mile |

The four plans and Glide Pass need Subscription Service. Family Plan also raises what Glide Pass pays. In cities you are not in, Commuter Plan, Night Pass and Event Pass count for as much of the day and of the visits as that city really has: more for rush hours in Chicago, more for nights in Las Vegas.

Event Shuttles needs AI Fleet Manager and Ride Sharing. While a crowd leaves a place, up to 3% of the fleet at a time drives there on its own, and idle cars set off an hour ahead. Cars at the crowd's curb pick up right there, with up to 3 riders on one trip at the first level and 5 at the last. Turning off Move idle cars automatically stops the empty drives. Airport Fleet also shortens the gap between departures and calls in cars from Downtown and the districts next to it.

In a simulated Denver with 250 cars and every other upgrade, the last level brought about 4% more fares for Event Shuttles, 15% for Border Lanes and 5% for Airport Fleet.

### Trips research

| Upgrade | Effect |
| --- | --- |
| Return Trip Matching | Gives a 20% chance per level to collect a waiting passenger at the drop-off curb in a multi-district network. Busy districts get preference. Priority dispatch takes precedence. |
| Long-Distance Optimization | Saves 12% battery per level on passenger miles for rides at least three miles long, excluding DEN express. This threshold uses miles regardless of district count. |
| Destination Prediction | Compares two destination candidates within a distance category using pickup demand forecast near arrival, and cuts 10% from the drive to each pickup. |
| Highway Navigation | Enables mapped motorway and ramp segments within open coverage and shortens the DEN express journey by one sixth. |
| Intercity Service | Opens a longer Colfax route between Montclair and Northwest Aurora once both districts are covered. Fares are double. |

Denver shares a border with Aurora, with 23 crossings, with Lakewood, with 16, with Arvada, with 5, with Westminster, with 4, and with Centennial, with 16. Aurora has 9 more with Centennial. Arvada has 5 more with Lakewood and 13 with Westminster. Westminster has 7 with Thornton. Broomfield has 2 with Boulder, 14 with Westminster and 2 with Thornton. Phoenix has 4 with Mesa. Once both districts on either side of one are open, riders can travel to the other city with no research needed. They can start in any district that connects to the crossing through your own, and go to any district that connects to it on the other side. About one in five riders at the border do, and fewer further away. The car drives the real streets of both cities, and the map goes on into the next one so you can follow it. It then picks up a rider where it stopped and brings them back to a district in your active city. A street takes three cars at a time, or 3% of the fleet if that is more. Together the streets take at most 15% of the fleet, and at least three cars. Border Lanes raises both shares. A district’s page lists the cities its riders travel to. The Colfax express has six places of its own and ends at its own stop. Dispatch reserves enough charge for both rides and the drive to a local station. The two branches keep separate fleets. Express corridors do not add square mileage to ordinary service coverage.

Open Garage → My cars and select an existing car to switch it to any unlocked model, even at full capacity. A dearer model costs the difference between the two current prices. A cheaper one pays back half the difference between the two starting prices. The car keeps its number, charge, active trip and booked fare. When moving to a smaller battery, the lower range takes effect after the next charge. Garage → Buy adds another vehicle.

Each model is folded from flat panels, with its own body and square lights, drawn as SVG in `cars.js`: from the side for the garage and from above for the map.

A Standard unlocks at 25 rides and a Long Range at 100. Luxury comes with City Operator, RoboVan with Metro Network and Next-Gen with Front Range Operator. Games from before that rule keep the models they had. Each car makes the next one in that city dearer, and faster past 50 cars. Research applies to future purchases.

| Model | Starting price | Best at |
| --- | ---: | --- |
| Compact | $500 | Cheapest to buy and run |
| Standard | $1,000 | Takes any ride |
| Long Range | $2,200 | Long trips, 3× |
| Luxury | $6,400 | Premium riders, 4× |
| RoboVan | $15,000 | Groups, 6× |
| Next-Gen Robotaxi | $50,000 | Fastest on every ride |

Some waiting riders suit one model, and that model earns the multiple shown on top of its usual fare. Long trips need districts further apart. Premium riders are most common in the evening, downtown and in nightlife districts, and groups at rush hour and events. The nearest suitable car picks them up on its own. The showroom shows how many of each model there is work for. `jobs.js` holds these rules.

Airport Permit opens a route to the airport. One car for every 25 in the fleet can drive it, up to 10 cars. They leave Downtown at least 10 seconds apart. Airport Fleet raises the limit. A car needs 27 miles of charge at the Downtown pickup. Cars recharge at Terminal East and bring a passenger back. Live rides shows how many cars are on the route and opens the corridor. Airport cars are drawn before other cars, so they show even when the map draws only a few. Past the Denver base map, main roads from assets/region.json fill the ground. This route does not expand the coverage statistic. The outbound and return geometry in airport.js is derived from © OpenStreetMap contributors via Project OSRM and covered by the same ODbL terms as the city map.

Tap the map button above the zoom controls, or use Company, to see the cities of Colorado or Arizona in their real positions on a shared map. Cities of a state that are hundreds of miles apart, like San Francisco and Los Angeles or Denver and Grand Junction, keep their own maps. Another city shows its service area, cars and net rate, or only its name when cities far apart are in view. Tap its name to go there, or your own city's name to move in on it. Hold a city to open Company. Its cars are drawn for show: its income still comes from the estimate above. A city you have not opened shows its permit price.

## Run from source

`offline.js` keeps each downloaded map in the browser under a fingerprint of its contents, so a later visit reads it from there and an update downloads only the maps that changed. Run `python3 tools/prints.py` after changing a map file. A game that is left open looks for a newer version every ten minutes and whenever you return to it, and offers to load it. A few seconds after loading, it also stores a copy of the game's own files. `sw.js` opens that copy only when the site cannot be reached, fails or takes over six seconds to answer. Otherwise every visit gets the newest version. Cities that were never loaded still need a connection.

Serve this directory over HTTP, for example with `python3 -m http.server 3000`, and visit http://localhost:3000 in your browser. No third-party network requests or API keys are required. A standalone HTML edition is also available. Browser storage for local files varies by browser.

The browser tests use Node, Playwright and Chromium. With the game served on port 3000, run the scripts in tests/ using Node. Set CHROMIUM_PATH for a system Chromium or GLIDE_HTML to exercise the standalone build. The streets and borders tests run without a browser. `tests/cityData.cjs` is a shared helper.

The runtime uses the included road graphs. To rebuild one, install `pyarrow`, `requests` and `shapely`, then run `python tools/buildmap.py denver`. It downloads streets from [Overture Maps](https://overturemaps.org/), which come from OpenStreetMap, and keeps a copy beside the script. The older `tools/buildroads.py` needs the original BBBike extract and is only useful for the express route between the cities. See the next section before distributing a rebuilt graph.

## Add districts or a city

Each file in `cities/` holds everything specific to one city: map files, neighbors, demand, rush hours, landmarks, major places, prices and labels. A save can hold any number of cities.

To add districts to a city:

1. Add a name and a rough outline in local meters to `tools/outlines.json`, after the existing ones. Follow big streets and leave no gaps.
2. Run `python tools/buildmap.py denver`. It treats districts of the other cities as taken, so new ones can meet them exactly. It cuts the districts from whole blocks, closes notches and trims stubs along the borders, picks stops, links them, rebuilds the road graph and prints the new neighbors. Existing districts and stops keep their numbers, because saves refer to them.
3. In the city file, add `neighbors` both ways and a `demand` entry for each district and an `areas:[]` list, plus `peaks`, `landmarks` and `places`, and raise `roadVersion`. Add new places at the end of their list, because saved reports refer to them by number. Then run `python tools/sites.py`, which writes the `sites` tables and the square miles in `areas`. Saved bookings keep their rider, fare and curbs, and get a new route. An `oldRoads` entry can convert paths exactly instead.
4. Add a line to `published` in `tests/cities.cjs`, keeping the earlier lines.
5. If the new districts touch another city, run `python tools/buildmap.py denver aurora`. It routes one round trip over every shared border into both road files and prints the stops. List them as `crossings` in both city files, in the same order. Saves refer to a crossing by number, so new ones, and their pairs of roads in both road files, go after the earlier ones. The tool keeps the roads to a third city, and those of the express, as they are. A city can border several others. List the crossings to one before running the tool for the next.

To add a city, give it a line in `cities` in `tools/buildmap.py` and outlines in `tools/outlines.json`. Where no street marks the edge of town, list straight border lines under `"<city> edges"`. Run the tool once as above, and once with `--base` for the drawn map. The wide map ends 9 km south of its zero point. If districts go further, give the city a `south` in its file and in `tools/buildmap.py`, and run the tool once with `--grow` and the earlier edges, such as `aurora --grow south=15500`. `north` and `east` work the same way. A tall city without others around it leaves the sides of a wide screen empty: give it a `west` and `east` in its file and in `sides` in the tool, and run it once with `--sides`. Far from Denver's latitude a degree of longitude has another length: list it in `degrees` in the tool and as `degree` in the city's file. A city in `arid` gets its nature areas drawn as desert, and only its canals as water. Then create its file, run `python tools/sites.py`, and use the next unused `id` and the latitude and longitude of its map's zero point as `origin`, and list the script in `index.html` after the other cities. Names cannot contain `&`, `<`, `>` or quotes, because saves refuse them. `assets/region.json` fills the ground between distant cities when all of them are on one map. Run `python tools/buildmap.py region --base` if a new city lies outside it. `express`, `airport`, `event` and `firstRide` are optional. Every city also needs a `firstCharger`, the stop number of its first charging station. `tests/cities.cjs` checks the data and plays a three-city company. Its `permit` is the price to open it. Aim for about 100 minutes of what a company earns when it gets there: about $3 billion for the next one.

## Map and assets

The map and routes in assets/denver.json, assets/zones.json, assets/denverroads.json, assets/aurora.json, assets/aurorazones.json, assets/auroraroads.json, assets/boulder.json, assets/boulderzones.json, assets/boulderroads.json, assets/springs.json, assets/springszones.json, assets/springsroads.json, assets/collins.json, assets/collinszones.json, assets/collinsroads.json, assets/lakewood.json, assets/lakewoodzones.json, assets/lakewoodroads.json, assets/arvada.json, assets/arvadazones.json, assets/arvadaroads.json, assets/westminster.json, assets/westminsterzones.json, assets/westminsterroads.json, assets/slc.json, assets/slczones.json, assets/slcroads.json, assets/thornton.json, assets/thorntonzones.json, assets/thorntonroads.json, assets/centennial.json, assets/centennialzones.json, assets/centennialroads.json, assets/broomfield.json, assets/broomfieldzones.json, assets/broomfieldroads.json, assets/phoenix.json, assets/phoenixzones.json, assets/phoenixroads.json, assets/sf.json, assets/sfzones.json, assets/sfroads.json, assets/vegas.json, assets/vegaszones.json, assets/vegasroads.json, assets/seattle.json, assets/seattlezones.json, assets/seattleroads.json, assets/la.json, assets/lazones.json, assets/laroads.json, assets/junction.json, assets/junctionzones.json, assets/junctionroads.json, assets/chicago.json, assets/chicagozones.json, assets/chicagoroads.json, assets/miami.json, assets/miamizones.json, assets/miamiroads.json, assets/austin.json, assets/austinzones.json, assets/austinroads.json, assets/pueblo.json, assets/pueblozones.json, assets/puebloroads.json, assets/dc.json, assets/dczones.json, assets/dcroads.json, assets/mesa.json, assets/mesazones.json, assets/mesaroads.json, assets/longisland.json, assets/longislandzones.json, assets/longislandroads.json, assets/newyork.json, assets/region.json and assets/arizona.json are derived from © OpenStreetMap contributors via [BBBike Denver](https://download.bbbike.org/osm/bbbike/Denver/) and [Overture Maps](https://overturemaps.org/). These data files are provided under the [Open Database License 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [OpenStreetMap copyright](https://www.openstreetmap.org/copyright). Coordinates are approximate local meters east and south of 39.746, -104.994 in Denver, 39.740, -104.865 in Aurora, 40.017, -105.262 in Boulder, 38.875, -104.795 in Colorado Springs, 40.555, -105.065 in Fort Collins, 39.700, -105.125 in Lakewood, 39.815, -105.130 in Arvada, 39.885, -105.045 in Westminster, 40.755, -111.891 in Salt Lake City, 39.915, -104.945 in Thornton, 39.600, -104.945 in Centennial, 39.965, -105.080 in Broomfield, 33.462, -112.000 in Phoenix, 37.710, -122.435 in San Francisco, 36.125, -115.155 in Las Vegas, 47.565, -122.335 in Seattle, 34.030, -118.360 in Los Angeles, 39.090, -108.550 in Grand Junction, 41.885, -87.655 in Chicago, 25.790, -80.210 in Miami, 30.270, -97.740 in Austin, 38.285, -104.650 in Pueblo, 38.890, -77.040 in Washington, D.C. and 33.420, -111.765 in Mesa. The simulation uses 61,395 passenger stops. Nearby pickups and charger drives use precomputed street paths. City rides and repositioning use 332,322 junctions with 841,236 directed connections across the twenty-four maps. Routing respects mapped one-way streets and checks each connection against owned districts, with four meters of tolerance for simplified street centerlines. It does not model all real-world turn restrictions. Each pickup drive starts at the previous drop-off, a staging location or a charging station. When opening a save from before continuous driving, a vehicle starts on a new dispatch near its previous destination and retains its ride progress. Service zones follow mapped road centerlines. The zone choices, trip times, earnings and vehicle behavior are simulated for play. Do not use this map for navigation.

The Inter typeface and Lucide icons have their respective license notices under assets/.
