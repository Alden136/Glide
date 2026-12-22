addCity({
 id:1,name:'Aurora',summary:'medical campus and shift traffic',permit:12000,
 origin:[39.740,-104.865],
 files:['aurora','aurorazones','auroraroads'],
 firstCharger:33,
 basePrice:6000,
 neighbors:[[1,2,3],[0,3,4,5],[0,3],[0,1,2,4],[1,3,5],[1,4]],
 demand:[23,18,24,17,13,12],
 // Square miles of each district.
 areas:[1.78,1.24,1.37,1.7,1.43,1.11],
 peaks:{
  2:[[[6,8],[14,16],[22,24]],2.4,'Medical shifts · 6–8 AM, 2–4 PM and 10 PM–midnight']
 },
 hubs:[0,1,2,3],central:[0,2,3],nightlife:[0,2],
 landmarks:[
  [114,'Anschutz Medical Campus','w'],[118,'Children’s Hospital','w'],[31,'Fletcher Plaza','le'],[86,'Aurora Central High','w'],
  [170,'Del Mar Park','h'],[72,'Lowry Park','h'],[119,'University Hospital','w']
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
  {to:0,zone:5,farZone:53,farName:'Dayton Triangle',gateway:245,street:'East Mississippi Avenue'}
 ],
 streetLabels:[],highways:[],labelAnchors:{},
 roadVersion:2
});
