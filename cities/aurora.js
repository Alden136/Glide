addCity({
 id:1,name:'Aurora',summary:'medical campus and shift traffic',permit:12000,
 origin:[39.740,-104.865],
 files:['aurora','aurorazones','auroraroads'],
 firstCharger:33,
 basePrice:6000,
 neighbors:[[1,2,3],[0,3,4,5],[0,3,9,10],[0,1,2,4,6,8,9],[1,3,5,6,11],[1,4,11],[3,4,7,8,11,14],[6,8,15],[3,6,7,9],[2,3,8,10],[2,9],[4,5,6,12,13],[11,13,16],[11,12,14,16],[6,13,15,17],[7,14,17],[12,13,17],[14,15,16]],
 demand:[23,18,24,17,13,12,22,15,16,14,12,15,19,17,16,14,13,13],
 // Square miles of each district.
 areas:[1.78,1.24,1.37,1.77,1.43,1.11,2.01,2.01,1.98,2.74,1.71,1.26,1.49,1.48,1.49,1.56,0.95,0.97],
 peaks:{
  2:[[[6,8],[14,16],[22,24]],2.4,'Medical shifts · 6–8 AM, 2–4 PM and 10 PM–midnight'],
  6:[[[11,20]],1.6,'Shopping · 11 AM–8 PM'],
  7:[[[7,9],[15,18]],1.8,'Office parks · 7–9 AM and 3–6 PM'],
  8:[[[7,9],[14,16]],1.55,'School runs · 7–9 AM and 2–4 PM'],
  9:[[[5,8],[14,17]],1.7,'Warehouse shifts · 5–8 AM and 2–5 PM'],
  10:[[[6,9],[16,18]],1.6,'Train riders · 6–9 AM and 4–6 PM'],
  11:[[[7,9],[14,16]],1.55,'School runs · 7–9 AM and 2–4 PM'],
  12:[[[11,14],[17,22]],1.7,'Havana Street dining · 11 AM–2 PM and 5–10 PM'],
  13:[[[6,8],[14,16],[22,24]],1.8,'Hospital shifts · 6–8 AM, 2–4 PM and 10 PM–midnight'],
  14:[[[6,9],[16,19]],1.6,'Train riders · 6–9 AM and 4–7 PM'],
  15:[[[16,20]],1.55,'Homeward commute · 4–8 PM'],
  16:[[[9,13]],1.5,'Golf mornings · 9 AM–1 PM'],
  17:[[[6,9],[16,18]],1.6,'Commuters · 6–9 AM and 4–6 PM']
 },
 hubs:[0,1,2,3,6],central:[0,2,3,6],nightlife:[0,2,12],
 landmarks:[
  [114,'Anschutz Medical Campus','w'],[118,'Children’s Hospital','w'],[31,'Fletcher Plaza','le'],[86,'Aurora Central High','w'],
  [170,'Del Mar Park','h'],[72,'Lowry Park','h'],[119,'University Hospital','w'],
  [256,'Town Center at Aurora','le'],[263,'Aurora Metro Center Station','wh'],[269,'Aurora History Museum','l'],
  [323,'Community College of Aurora','w'],[314,'Raytheon','w'],[326,'Tollgate Park','h'],
  [343,'Hinkley High School','w'],[360,'Altura Plaza','l'],[374,'Laredo Elementary','w'],
  [407,'Star K Ranch','l'],[414,'Altura Elementary','w'],[479,'Peoria Station','wh'],[459,'Sand Creek Park','lh'],
  [491,'Aurora Hills Middle School','w'],[519,'Wheeling Park','h'],
  [575,'Gardens on Havana','le'],[567,'Buckingham Center','le'],[557,'Village East Park','h'],
  [599,'Medical Center of Aurora','w'],[596,'Overland High School','w'],[595,'Utah Park','h'],[610,'Heather Ridge Lanes','e'],
  [658,'Gateway High School','w'],[652,'Florida Station','wh'],[637,'Jewell VA Clinic','w'],
  [731,'Rocky Ridge Park','h'],[700,'Horseshoe Park','h'],[734,'Eastridge Elementary','w'],
  [779,'Iliff Station','wh'],[769,'Yale Elementary','w']
 ],
 express:{to:0,zone:0,farZone:19,farName:'Montclair',gateway:9,street:'East 14th Avenue',align:'left'},
 // Ordinary rides over a shared border, in the order of the road file.
 crossings:[
  {to:0,zone:0,farZone:48,farName:'Eastbridge',gateway:53,street:'East 28th Place'},
  {to:0,zone:0,farZone:49,farName:'Yosemite',gateway:44,street:'East Colfax Avenue'},
  {to:0,zone:0,farZone:50,farName:'Lowry Field',gateway:1,street:'East 10th Drive'},
  {to:0,zone:1,farZone:50,farName:'Lowry Field',gateway:63,street:'North Akron Way'},
  {to:0,zone:2,farZone:48,farName:'Eastbridge',gateway:128,street:'East 25th Avenue'},
  {to:0,zone:5,farZone:51,farName:'Windsor',gateway:244,street:'South Valentia Street'},
  {to:0,zone:5,farZone:53,farName:'Dayton Triangle',gateway:245,street:'East Mississippi Avenue'},
  {to:0,zone:10,farZone:48,farName:'Eastbridge',gateway:467,street:'East 26th Avenue'},
  {to:0,zone:11,farZone:53,farName:'Dayton Triangle',gateway:526,street:'East Florida Avenue'},
  {to:0,zone:12,farZone:53,farName:'Dayton Triangle',gateway:556,street:'East Mississippi Avenue'}
 ],
 streetLabels:[
  [900,-20,'Colfax Ave'],[4000,1600,'6th Ave'],[900,3240,'Alameda Ave'],[2300,4830,'Mississippi Ave'],[700,7240,'Iliff Ave'],
  [1515,2400,'Peoria St',-90],[-85,5900,'Havana St',-90],[4700,700,'Chambers Rd',-90],[3905,5700,'Sable Blvd',-90],[6310,3000,'Airport Blvd',-90]
 ],
 highways:[[3290,2550,225],[3085,5900,225],[3390,-900,225],[4000,-3480,70]],
 labelAnchors:{},
 roadVersion:3
});
