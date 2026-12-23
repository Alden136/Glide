addCity({
 id:0,name:'Denver',
 // Latitude and longitude of the map's zero point.
 origin:[39.746,-104.994],
 files:['denver','zones','denverroads'],
 // District prices grow from this base. The second district is a flat price
 // and pays a grant back.
 basePrice:1000,flatSecond:true,firstGrant:250,
 // The next two lists hold one entry per district, in map order.
 neighbors:[
  [1,2,3,4,5],[0,2,5,9,12,13,14,47],[0,1,3,6,16,46,47],[0,2,4,6,8,11],[0,3,5,7,10,11],[0,1,4,9,10],[2,3,8,15,17,18,19],
  [4,10,11,23,25,36],[3,6,11,19,20,26],[1,5,10,12],[4,5,7,9,21,22,23],[3,4,7,8,26,28,38],[1,9,13],[1,12,14,30],
  [1,13,31,47],[6,18,19,44,45],[2,17,46],[6,16,18,46],[6,15,17,32,45],[6,8,15,20,44],[8,19,26,42,43],[10,22,23,24],
  [10,21,24],[7,10,21,24,25],[21,22,23,25,33],[7,23,24,29,36],[8,11,20,27,38,42],[26,38,39,40],[11,36,37,38,40],
  [25,33,35,36],[13,31],[14,30,47],[18,46],[24,29,34],[33,35],[29,34,36],[7,25,28,29,35],[28,40],[11,26,27,28,40],
  [27,40,41,42,52],[27,28,37,38,39,41],[39,40],[20,26,39,51,52],[20,44,50,51],[15,19,43,45,49,50],[15,18,44,48,49],
  [2,16,17,32,47],[1,2,14,31,46],[45,49],[44,45,48,50],[43,44,49,51],[42,43,50,52,53],[39,42,51,53],[51,52]
 ],
 demand:[21,14,17,19,10,9,12,11,20,8,10,13,13,16,15,18,14,12,18,17,16,13,11,15,19,14,15,13,19,14,17,14,18,16,14,15,18,21,13,14,15,16,17,13,16,18,12,10,17,19,11,15,14,18],
 // Square miles of each district.
 areas:[1.99,2.24,2.21,1.82,1.36,1.52,2.41,2.14,3.82,2.07,2.57,2.12,0.48,1.11,0.76,1.75,0.71,1.04,1.58,1.04,1.04,0.45,0.64,0.4,1.51,0.73,1.23,0.87,0.88,0.95,1.22,0.85,1.8,1.57,1.54,1.27,1.82,1.18,1.0,1.42,1.68,1.18,1.14,1.01,1.74,2.7,2.83,2.09,2.07,0.87,1.6,1.52,2.33,1.54],
 // Local rush hours: [[from,to],...], demand multiplier, label.
 peaks:{
  12:[[[17,22]],1.6,'Dinner rush · 5–10 PM'],
  13:[[[11,16]],1.45,'Shopping · 11 AM–4 PM'],
  14:[[[7,9],[16,19]],1.65,'Commuters · 7–9 AM and 4–7 PM'],
  15:[[[7,9],[14,16]],1.55,'School runs · 7–9 AM and 2–4 PM'],
  16:[[[18,23]],1.65,'Evening outings · 6–11 PM'],
  17:[[[6,10]],1.55,'Early shifts · 6–10 AM'],
  18:[[[7,10]],1.6,'Morning commute · 7–10 AM'],
  19:[[[10,15]],1.45,'Daytime errands · 10 AM–3 PM'],
  20:[[[14,17]],1.55,'School pickup · 2–5 PM'],
  21:[[[16,20]],1.6,'Evening commute · 4–8 PM'],
  22:[[[8,12]],1.45,'Morning errands · 8 AM–noon'],
  23:[[[5,9]],1.7,'Shift change · 5–9 AM'],
  24:[[[17,22]],1.65,'Dinner rush · 5–10 PM'],
  25:[[[11,14]],1.55,'Lunch rush · 11 AM–2 PM'],
  30:[[[8,11]],1.7,'Campus arrivals · 8–11 AM'],
  31:[[[6,9]],1.6,'Morning commute · 6–9 AM'],
  32:[[[14,17]],1.65,'Shift change · 2–5 PM'],
  33:[[[17,21]],1.55,'Evening outings · 5–9 PM'],
  34:[[[16,20]],1.6,'Homeward commute · 4–8 PM'],
  35:[[[7,10]],1.55,'Morning commute · 7–10 AM'],
  36:[[[17,22]],1.65,'Evening outings · 5–10 PM'],
  37:[[[8,12]],1.8,'Campus arrivals · 8 AM–noon'],
  38:[[[18,22]],1.6,'Ice cream evenings · 6–10 PM'],
  39:[[[16,19]],1.55,'Homeward commute · 4–7 PM'],
  40:[[[20,23]],1.8,'Stargazing · 8–11 PM'],
  41:[[[12,18]],1.45,'Shopping · noon–6 PM'],
  42:[[[20,24],[0,2]],1.9,'Nightlife · 8 PM–2 AM'],
  43:[[[10,15]],1.55,'Museum visits · 10 AM–3 PM'],
  44:[[[5,8]],1.75,'Early shifts · 5–8 AM'],
  45:[[[6,9],[16,19]],1.6,'Commuters · 6–9 AM and 4–7 PM'],
  46:[[[16,22]],1.7,'Arena events · 4–10 PM'],
  47:[[[5,7],[13,15],[21,23]],2,'Warehouse shifts · 5–7 AM, 1–3 PM and 9–11 PM'],
  48:[[[17,21]],1.6,'Food hall evenings · 5–9 PM'],
  49:[[[6,9],[15,18]],1.65,'Commuters · 6–9 AM and 3–6 PM'],
  50:[[[8,12]],1.7,'Park mornings · 8 AM–noon'],
  51:[[[7,9],[14,16]],1.6,'School runs · 7–9 AM and 2–4 PM'],
  52:[[[7,10]],1.55,'Morning commute · 7–10 AM'],
  53:[[[11,18]],1.45,'Shopping · 11 AM–6 PM']
 },
 hubs:[0,1,2,3,8],central:[0,2,3,8],nightlife:[0,2,7],
 // Nearest curb, name, and when people go: work, lunch, home, evening, night.
 landmarks:[
  [49,'Union Station','wlne'],[14,'Coors Field','e'],[10,'Ball Arena','e'],[26,'Convention Center','w'],
  [50,'16th Street','lw'],[243,'Denver Art Museum','le'],[234,'State Capitol','w'],[505,'Cherry Creek Shopping Center','le'],
  [226,'Botanic Gardens','le'],[271,'Denver Health','w'],[1327,'Regis University','w'],[760,'Tennyson Street','le'],
  [94,'Highland Square','le'],[178,'Denver Central Market','le'],[7,'Larimer Square','le'],[693,'Washington Park','h'],
  [577,'Sloan’s Lake','h'],[166,'The Source','le'],[656,'South Broadway','e'],[397,'East High School','w'],
  [72,'Lower Highland','le'],[1270,'Old South Pearl','le'],[11,'Brown Palace Hotel','n'],[339,'Empower Field','e'],
  [1616,'University of Denver','wl'],[1559,'Evans Station','wh'],
  [1651,'South High School','w'],[1699,'Virginia Village Library','l'],[1737,'Chamberlin Observatory','en'],[1834,'Colorado Center','le'],
  [1826,'Colorado Station','wh'],[1844,'Four Mile Historic Park','l'],[1864,'Elaine Wolf Theatre','e'],[1888,'Hangar 2','le'],
  [1903,'Wings Over the Rockies','l'],[1962,'Denver School of the Arts','w'],[1937,'East Fax Tap','en'],[2002,'Central Park Station','wh'],
  [1988,'Founders’ Green','l'],[2001,'Punch Bowl Social','en'],[2065,'National Western Center','le'],[2072,'Denver Coliseum','e'],
  [2117,'Argo Park','h'],[2145,'Diebolt Brewing','e'],
  [2177,'Stanley Marketplace','le'],[2187,'Bluff Lake Nature Center','l'],[2211,'New Freedom Park','h'],
  [2238,'Great Lawn Park','h'],[2276,'George Washington High School','w'],[2289,'Cook Park','h'],[2372,'Gardens on Havana','le']
 ],
 event:{zone:0,stops:[10,14]},
 firstCharger:33,
 airport:true,
 firstRide:{from:8,pickup:14,drop:16,rider:'Mia'},
 express:{to:1,zone:19,farZone:0,farName:'Northwest Aurora',gateway:977,street:'East Colfax Avenue',align:'right'},
 // Ordinary rides over a shared border, in the order of the road file.
 crossings:[
  {to:1,zone:48,farZone:0,farName:'Northwest Aurora',gateway:2160,street:'East 19th Avenue'},
  {to:1,zone:49,farZone:0,farName:'Northwest Aurora',gateway:2191,street:'East 19th Avenue'},
  {to:1,zone:50,farZone:0,farName:'Northwest Aurora',gateway:2244,street:'East 13th Avenue'},
  {to:1,zone:50,farZone:1,farName:'Delmar Parkway',gateway:2247,street:'East 7th Avenue'},
  {to:1,zone:48,farZone:2,farName:'Fitzsimons',gateway:2184,street:'East 23rd Avenue'},
  {to:1,zone:51,farZone:5,farName:'Sunny Vale',gateway:2253,street:'South Florence Street'},
  {to:1,zone:53,farZone:5,farName:'Sunny Vale',gateway:2372,street:'East Virginia Avenue'},
  {to:1,zone:48,farZone:10,farName:'Morris Heights',gateway:2179,street:'East Martin Luther King Junior Boulevard'},
  {to:1,zone:53,farZone:11,farName:'Expo Park',gateway:2359,street:'East Tennessee Avenue'},
  {to:1,zone:53,farZone:12,farName:'Village East',gateway:2368,street:'East Idaho Place'}
 ],
 // The drawn streets reach this far east, past the shared border.
 east:12800,
 streetLabels:[
  [-3000,-1785,'W 32nd Ave'],[-3300,638,'W Colfax Ave'],[-2900,2230,'W 6th Ave'],
  [-2670,-1275,'Federal Blvd',-90],[-2690,1370,'Federal Blvd',-90],[2450,650,'E Colfax Ave'],
  [2380,-1770,'E MLK Jr Blvd'],[2750,1885,'E 8th Ave'],[1780,-240,'Downing St',-90],
  [2900,75,'York St',-90],[2940,1340,'York St',-90],[560,1580,'Broadway',-90],
  [560,2940,'Broadway',-90],[3550,650,'E Colfax Ave'],[4560,1200,'Colorado Blvd',-90],
  [4560,-1930,'Colorado Blvd',-90],[1260,-2390,'Walnut St',-45],[-3760,-980,'W 26th Ave'],
  [-3500,-2570,'W 38th Ave'],[-3690,1860,'W 8th Ave'],[-1060,1840,'W 8th Ave'],
  [2700,4450,'E Alameda Ave'],[2650,-2590,'E 38th Ave'],[-4850,650,'W Colfax Ave'],
  [4030,1890,'E 8th Ave']
 ],
 highways:[[-2000,-170,25],[-450,-1930,25],[-2800,2240,6],[-2000,1650,25],[-3630,645,40],[3070,650,40],[2500,-4160,70],[-1480,3980,25]],
 labelAnchors:{1:[-1340,-1950],2:[1100,-1850],3:[780,1430],4:[-1160,1470]},
 // Raise this whenever the road graph is rebuilt. Bookings from an earlier
 // version get a fresh route to the same curb.
 roadVersion:4
});
