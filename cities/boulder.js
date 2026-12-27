addCity({
 id:2,name:'Boulder',summary:'campus crowds and tech commuters',permit:3e6,
 climate:-3,
 origin:[40.017,-105.262],
 files:['boulder','boulderzones','boulderroads'],
 firstCharger:19,
 basePrice:9000,
 neighbors:[
  [1,2,3,4],[0,2,11],[0,1,3,10,11],[0,2,8,9,10],[0,5,8],[4,6,7,17],[5,17],[5,8,17],[3,4,7,9,14,17],[3,8,10,15],[2,3,9,11,12,15],
  [1,2,10,12,13],[10,11,15,21],[11,21],[8,16,19],[9,10,12],
  [14,19],[5,6,7,8,18,20],[17,19],[14,16,18],[17],[12,13]
 ],
 demand:[24,18,23,22,13,12,13,11,16,17,18,14,12,15,16,11,12,10,8,14,6,8],
 // Square miles of each district.
 areas:[1.45,1.43,0.75,1.02,0.99,2.03,0.86,1.09,2.35,1.86,1.77,1.38,0.98,2.68,3.11,1.19,1.57,3.32,4.18,2.33,1.53,2.79],
 // Name, center, stops and charger stop of each district, from tools/sites.py.
 sites:[
  ['Downtown',-1370,-400,54,19],['University Hill',-1430,1560,58,71],['CU Campus',-380,910,14,114],['29th Street',720,-520,36,140],
  ['Newlands',-1420,-1640,38,178],['Wonderland Hills',-1370,-3170,60,214],['North Boulder',-1840,-4840,28,275],['Palo Park',840,-3100,33,295],
  ['Valmont',2130,-2320,44,325],['Flatiron Park',3050,-540,21,375],['Park East',1720,1070,59,400],['Martin Acres',1430,2610,44,455],
  ['Keewaydin',3410,2660,18,491],['Table Mesa',790,4350,59,512],['Gunbarrel',5130,-4870,59,578],['Cherryvale',4150,990,16,628],
  ['Heatherwood',7830,-5090,28,653],['Pleasant View',1170,-4950,12,669],['Boulder Reservoir',2620,-7090,24,681],['Gunbarrel Green',5850,-7450,24,709],
  ['North Foothills',-1580,-6480,10,730],['South Boulder Creek',3200,5250,24,740]
 ],
 peaks:{
  0:[[[17,23]],1.5,'Pearl Street evenings · 5–11 PM'],
  1:[[[20,24],[0,2]],1.9,'Nightlife · 8 PM–2 AM'],
  2:[[[8,11],[14,17]],2,'Classes · 8–11 AM and 2–5 PM'],
  3:[[[11,18]],1.5,'Shopping · 11 AM–6 PM'],
  4:[[[7,9],[16,18]],1.55,'Commuters · 7–9 AM and 4–6 PM'],
  5:[[[8,11]],1.55,'Trail mornings · 8–11 AM'],
  6:[[[16,20]],1.55,'Homeward commute · 4–8 PM'],
  7:[[[6,9]],1.6,'Morning commute · 6–9 AM'],
  8:[[[12,18]],1.5,'Bike park afternoons · noon–6 PM'],
  9:[[[7,10],[16,19]],1.9,'Tech shifts · 7–10 AM and 4–7 PM'],
  10:[[[8,10],[17,21]],1.6,'Student housing · 8–10 AM and 5–9 PM'],
  11:[[[7,10]],1.6,'Lab commute · 7–10 AM'],
  12:[[[9,13]],1.55,'Recreation mornings · 9 AM–1 PM'],
  13:[[[7,9],[14,16]],1.6,'School runs · 7–9 AM and 2–4 PM'],
  14:[[[6,9],[15,18]],1.75,'Office parks · 6–9 AM and 3–6 PM'],
  15:[[[7,9],[14,16]],1.55,'School runs · 7–9 AM and 2–4 PM'],
  16:[[[7,9],[16,18]],1.6,'Commuters · 7–9 AM and 4–6 PM'],
  17:[[[16,20]],1.6,'Soccer evenings · 4–8 PM'],
  18:[[[10,18]],1.8,'Swim beach · 10 AM–6 PM'],
  19:[[[7,9],[16,18]],1.7,'Campus shifts · 7–9 AM and 4–6 PM'],
  20:[[[7,11]],1.6,'Trail mornings · 7–11 AM'],
  21:[[[8,12]],1.6,'Trailhead mornings · 8 AM–noon']
 },
 hubs:[0,2,3,9],central:[0,2,3],nightlife:[0,1],
 // Big places that draw crowds, where they stand, and the nearest curb.
 // Games are a weekday from Monday, 0, and the hour they start. `look` is the
 // model on the map, from sights/, with a color.
 places:[
  {name:'Pearl Street Mall',kind:'shops',icon:'shopping-bag',look:['pearl'],at:[-1456,-111],stop:1,size:26},
  {name:'Chautauqua Park',kind:'outdoors',icon:'mountain',look:['chautauqua'],at:[-1670,2000],stop:74,size:20},
  {name:'Folsom Field',kind:'stadium',icon:'ticket',look:'folsom',at:[-420,833],stop:112,size:50,games:[[5,13]]},
  {name:'Boulder Reservoir',kind:'outdoors',icon:'waves',look:['reservoir'],at:[2484,-6110],stop:693,size:18}
 ],
 landmarks:[
  [1,'Pearl Street Mall','lne'],[0,'Boulder Theater','en'],[4,'Museum of Boulder','l'],[10,'Dushanbe Teahouse','le'],[27,'Boulder Public Library','l'],
  [78,'Fox Theatre','en'],[74,'Chautauqua Park','le'],[97,'New Vista High School','w'],
  [112,'Folsom Field','e'],[117,'Norlin Library','wl'],[121,'Fiske Planetarium','e'],[123,'Boulder High School','w'],
  [139,'Twenty Ninth Street','le'],[131,'Boulder Junction Station','wh'],[128,'Google Boulder','w'],[141,'Dairy Arts Center','e'],
  [183,'North Boulder Park','h'],[219,'Wonderland Lake','l'],[230,'Iris Fields','h'],[278,'Foothills Community Park','h'],[266,'Upslope Brewing','en'],
  [297,'Palo Park','h'],[323,'Boulder Municipal Airport','w'],[335,'Valmont Bike Park','l'],[360,'Rayback Collective','le'],
  [378,'Foothills Hospital','w'],[372,'Ball Aerospace','w'],[428,'Scott Carpenter Park','l'],[424,'Williams Village','h'],[435,'CU Events Center','e'],
  [487,'NIST Laboratories','w'],[491,'East Boulder Community Center','l'],[526,'Table Mesa Shopping Center','le'],[545,'Fairview High School','w'],[516,'Viele Lake','h'],
  [605,'Celestial Seasonings','wl'],[567,'Avery Brewing','le'],[578,'Twin Lakes','h'],[628,'Platt Middle School','w'],
  [649,'Heatherwood Elementary','w'],[651,'Heatherwood Park','h'],[675,'Pleasant View Fields','h'],[691,'Boulder Reservoir','le'],[706,'IBM Boulder','w'],
  [736,'Boulder Valley Ranch','h'],[754,'Marshall Mesa','h']
 ],
 event:{zone:2,stops:[112,113]},
 crossings:[
  {to:11,zone:15,farZone:78,farName:'Legion Park',gateway:634,street:'69th Street'},
  {to:11,zone:15,farZone:79,farName:'Baseline Reservoir',gateway:637,street:'Clover Lane'}
 ],
 streetLabels:[
  [-1720,-3300,'Broadway',-90],[900,255,'Arapahoe Ave'],[2300,-1385,'Valmont Rd'],[-900,-2157,'Iris Ave'],[2000,1880,'Baseline Rd'],
  [3130,900,'55th St',-90],[1400,-3790,'Jay Rd'],[300,-1900,'28th St',-90],[720,-700,'30th St',-90],[400,4080,'Table Mesa Dr'],
  [2300,-7350,'51st St',-90],[4000,-8600,'Monarch Rd'],[-1000,-6985,'Longhorn Rd'],[4200,5100,'Cherryvale Rd',-90]
 ],
 highways:[[1330,2700,36],[-900,-4640,36],[3300,-5000,119],[2450,1650,157],[1500,4200,93],[-1500,200,119]],
 labelAnchors:{},
 roadVersion:3
});
