addCity({
 id:3,name:'Colorado Springs',summary:'resort guests, sightseers and flights',permit:3e7,
 origin:[38.875,-104.795],
 north:15500,south:15500, // the wide base map goes on to here
 files:['springs','springszones','springsroads'],
 firstCharger:12,
 basePrice:12000,
 neighbors:[
  [1,2,3,4,5,11],[0,3,5,6,12],[0,5,7,11,15],[0,1,6,8,19,20],[0,8,9,10,11],[0,1,2,7,12,13],[1,3,19],[2,5,13,14,15],[3,4,9,20],
  [4,8,10,30],[4,9,11,16,30],[0,2,4,10,15,16],[1,5,13,18,21],[5,7,12,21,24,25],[7,15,24,28],[2,7,11,14,16,17],[10,11,15,17],[15,16,29],
  [12,19,22],[3,6,18,20,23],[3,8,19],[12,13,22,25,31],[18,21,23],[19,22],[13,14,25,26,27],[13,21,24,26,31,32],[24,25,32,34],
  [24,28,34],[14,27],[17],[9,10],[21,25,32,33],[25,26,31,33],[31,32],[26,27]
 ],
 demand:[24,16,15,18,14,12,10,14,10,16,13,12,13,12,17,14,13,12,13,15,17,19,12,9,13,14,12,14,13,20,11,17,12,15,13],
 // Square miles of each district.
 areas:[1.13,1.98,2.35,1.97,2.42,3.04,1.86,2.81,5.32,4.01,3.63,2.81,3.04,4.02,3.66,5.43,3.51,2.79,1.1,6.45,4.69,5.19,7.08,3.12,3.95,6.63,4.31,4.21,4.11,6.88,3.47,3.65,2.58,4.65,5.7],
 // Name, center, stops and charger stop of each district, from tools/sites.py.
 sites:[
  ['Downtown',-2560,4880,40,12],['Old North End',-2610,1860,57,55],['Hillside',-250,4950,58,100],['Old Colorado City',-4540,3560,60,166],
  ['Ivywild',-2430,7250,58,230],['Patty Jewett',-930,2010,59,280],['Mesa Springs',-4120,1430,47,341],['Knob Hill',1610,2870,59,389],
  ['Skyway',-5580,6120,58,441],['Broadmoor',-3930,9490,59,501],['Stratmoor',-590,10440,60,566],['Spring Creek',-140,6960,57,617],
  ['Cragmor',-1640,-1130,59,686],['Palmer Park',1720,90,60,738],['Rustic Hills',4960,2410,59,794],['Valley Hi',4040,5450,59,857],
  ['Pikes Peak Park',2000,8570,60,915],['Deerfield Hills',4300,8780,55,982],['Holland Park',-3940,-1400,27,1034],['Garden of the Gods',-6580,-240,60,1054],
  ['Manitou Springs',-9020,2220,59,1120],['University',-710,-3870,60,1177],['Rockrimmon',-3990,-5100,60,1235],['Mountain Shadows',-6680,-4920,56,1301],
  ['Village Seven',4720,-640,60,1349],['Vista Grande',2420,-4420,57,1409],['Old Farm',5310,-4800,59,1465],['Springs Ranch',8130,-1020,60,1529],
  ['Cimarron Hills',7990,2340,60,1588],['Airport',7110,9300,45,1643],['Cheyenne Mountain',-2950,12470,60,1693],['Chapel Hills',1060,-7920,59,1752],
  ['Fairfax',4490,-8110,57,1810],['Briargate',2180,-10390,60,1869],['Stetson Hills',7990,-4980,59,1928]
 ],
 peaks:{
  0:[[[17,24]],1.5,'Tejon Street evenings · 5 PM–midnight'],
  1:[[[8,11],[14,17]],1.7,'Classes · 8–11 AM and 2–5 PM'],
  2:[[[10,15]],1.5,'Park days · 10 AM–3 PM'],
  3:[[[11,20]],1.55,'Shops and galleries · 11 AM–8 PM'],
  4:[[[17,22]],1.6,'Dinner crowd · 5–10 PM'],
  5:[[[6,9],[14,16]],1.6,'Hospital shifts · 6–9 AM and 2–4 PM'],
  6:[[[16,20]],1.55,'Homeward commute · 4–8 PM'],
  7:[[[11,19]],1.6,'Shopping · 11 AM–7 PM'],
  8:[[[7,9],[16,18]],1.55,'Commuters · 7–9 AM and 4–6 PM'],
  9:[[[15,22]],1.7,'Resort guests · 3–10 PM'],
  10:[[[18,23]],1.8,'Arena shows · 6–11 PM'],
  11:[[[6,9]],1.6,'Morning commute · 6–9 AM'],
  12:[[[8,10],[17,21]],1.6,'Student housing · 8–10 AM and 5–9 PM'],
  13:[[[8,11]],1.55,'Trail mornings · 8–11 AM'],
  14:[[[16,20]],1.55,'Homeward commute · 4–8 PM'],
  15:[[[6,9],[16,18]],1.55,'Commuters · 6–9 AM and 4–6 PM'],
  16:[[[7,9],[14,16]],1.6,'School runs · 7–9 AM and 2–4 PM'],
  17:[[[16,20]],1.55,'Homeward commute · 4–8 PM'],
  18:[[[7,10],[16,19]],1.7,'Office parks · 7–10 AM and 4–7 PM'],
  19:[[[9,17]],1.75,'Sightseers · 9 AM–5 PM'],
  20:[[[10,18]],1.75,'Day trippers · 10 AM–6 PM'],
  21:[[[8,11],[14,17]],1.9,'Classes · 8–11 AM and 2–5 PM'],
  22:[[[7,9],[16,18]],1.55,'Commuters · 7–9 AM and 4–6 PM'],
  23:[[[7,9]],1.6,'Morning commute · 7–9 AM'],
  24:[[[7,9],[14,16]],1.6,'School runs · 7–9 AM and 2–4 PM'],
  25:[[[16,20]],1.55,'Homeward commute · 4–8 PM'],
  26:[[[7,9],[14,16]],1.55,'School runs · 7–9 AM and 2–4 PM'],
  27:[[[11,20]],1.55,'Shopping · 11 AM–8 PM'],
  28:[[[6,9],[15,18]],1.65,'Workshop shifts · 6–9 AM and 3–6 PM'],
  29:[[[5,9],[16,21]],1.8,'Flights · 5–9 AM and 4–9 PM'],
  30:[[[9,15]],1.6,'Zoo days · 9 AM–3 PM'],
  31:[[[11,19]],1.55,'Shopping · 11 AM–7 PM'],
  32:[[[7,9],[14,16]],1.55,'School runs · 7–9 AM and 2–4 PM'],
  33:[[[7,10],[16,19]],1.75,'Office campuses · 7–10 AM and 4–7 PM'],
  34:[[[6,9],[14,16]],1.6,'Hospital shifts · 6–9 AM and 2–4 PM']
 },
 hubs:[0,7,21,29],central:[0,1,2],nightlife:[0,3],
 // Big places that draw crowds, where they stand, and the nearest curb.
 // Games are a weekday from Monday, 0, and the hour they start. `look` is the
 // model on the map, from sights/, with a color.
 places:[
  {name:'Cheyenne Mountain Zoo',kind:'trip',icon:'paw-print',look:['mountain'],at:[-5096,11554],stop:1726,size:22},
  {name:'Garden of the Gods',kind:'outdoors',icon:'mountain',look:['gods'],at:[-6398,-378],stop:1051,size:26},
  {name:'Weidner Field',kind:'stadium',icon:'ticket',look:['weidner','#2f6fde'],at:[-3255,5111],stop:18,size:32,games:[[2,19],[5,18]]},
  {name:'Olympic and Paralympic Museum',kind:'trip',icon:'medal',look:['olympic'],at:[-3083,5077],stop:4,size:14}
 ],
 landmarks:[
  [0,'Pikes Peak Center','en'],[22,'Acacia Park','l'],[1,'Pioneers Museum','l'],[4,'Olympic and Paralympic Museum','le'],
  [24,'Weidner Field','e'],[80,'Colorado College','wl'],[85,'Ed Robson Arena','en'],[68,'Penrose Hospital','w'],
  [99,'Memorial Park','l'],[323,'Memorial Hospital','w'],[111,'Olympic Training Center','w'],[191,'Old Colorado City Shops','le'],
  [220,'Ivywild School','en'],[274,'Patty Jewett Golf Course','l'],[439,'Bear Creek Park','h'],[507,'The Broadmoor','en'],
  [1726,'Cheyenne Mountain Zoo','l'],[571,'World Arena','e'],[1212,'UCCS','w'],[1184,'University Village','le'],
  [758,'Palmer Park','h'],[433,'The Citadel Mall','l'],[1250,'Ute Valley Park','h'],[1051,'Garden of the Gods Visitor Center','l'],
  [1147,'Manitou Penny Arcade','le'],[1166,'Pikes Peak Cog Railway','l'],[1091,'Space Foundation Center','l'],[1519,'Doherty High School','w'],
  [1757,'Chapel Hills Mall','l'],[1920,'Promenade Shops','le'],[1975,'St. Francis Hospital','w'],[1551,'First and Main Town Center','le'],
  [1526,'Sand Creek High School','w'],[1646,'Colorado Springs Airport','wle'],[1648,'Peak Innovation Park','w'],[527,'Cheyenne Mountain Resort','en'],
  [896,'Valley Hi Golf Course','h']
 ],
 event:{zone:0,stops:[24,29]},
 streetLabels:[
  [-2335,1200,'Nevada Ave',-90],[30,2300,'Union Blvd',-90],[1644,2700,'Circle Dr',-90],[3242,2700,'Academy Blvd',-90],[6421,-900,'Powers Blvd',-90],[2400,4000,'Platte Ave'],
  [-4000,2950,'Uintah St'],[-1200,-60,'Fillmore St'],[-3900,-2440,'Garden of the Gods Rd'],[1100,-6440,'Woodmen Rd'],[1300,5515,'Airport Rd'],[-1300,8720,'Lake Ave'],[-9600,1900,'Manitou Ave']
 ],
 highways:[[-3330,1690,25],[-2150,-4950,25],[300,9550,25],[-5300,4060,24],[5000,3960,24],[6421,-4200,21],[5520,8600,21],[-2000,10500,115]],
 labelAnchors:{},
 roadVersion:1
});
