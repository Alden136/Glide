// Research. Districts are sold in areas, and an area has to be researched
// before its districts can be opened. Seven upgrades need research as well. You
// run one project at a time, and each city manager can run one for its city.
// Areas are saved by number: add new ones, and new districts, at the end.
// The first area of a city is open from the start.
const regions={
 0:[['Central Denver',[0,1,2,3,4,5,6,7,8,11]],['Northwest Denver',[9,12,13,14,30,31,47]],['West Denver',[10,21,22,23,24,25,29,33]],
  ['South Denver',[26,27,28,36,37,38,40,62,63]],['East Denver',[15,19,20,42,43,44,50,51,52,53]],['North Denver',[16,17,18,32,45,46,48,49,71,72]],
  ['Southwest Denver',[34,35,54,55,56,57,58,59,60,61]],['Southeast Denver',[39,41,64,65,66,67,68,69,70]],['Far Northeast Denver',[73,74,75,76,77,78,79,80]]],
 1:[['North Aurora',[0,1,2,3,4,5,6,9,10]],['Central Aurora',[7,8,11,12,13,14,15,16,17,18]],['South Aurora',[19,20,21,22,23,24,25,26]],
  ['East Aurora',[33,34,35,36,37,38,39,40,41]],['Northeast Aurora',[27,28,29,30,31,32,59,60]],['Southeast Aurora',[42,43,44,45,46,47,48,49,50,51,52,53]],
  ['Far North Aurora',[61,62,63,64,65,66]],['Far East Aurora',[54,55,56,57,58,67,68]]],
 2:[['Central Boulder',[0,1,2,3,4,10,11]],['Northwest Boulder',[5,6,7,17,18,20]],['East Boulder',[8,9,14,15,16,19]],['South Boulder',[12,13,21]]],
 3:[['Central Springs',[0,1,2,3,4,5,6,11]],['Southwest Springs',[8,9,10,20,30]],['Northwest Springs',[12,18,19,21,22,23]],
  ['East Springs',[7,13,14,24,27,28]],['Southeast Springs',[15,16,17,29]],['North Springs',[25,26,31,32,33,34,38]],
  ['Far North Springs',[35,36,37]],['Northeast Springs',[39,40,41,42,43]]],
 4:[['Central Fort Collins',[0,1,2,3,4,10,11,12]],['West Fort Collins',[7,8,9,15,20,45,46]],['Midtown Fort Collins',[13,16,17,18,21,22,23]],
  ['Southeast Fort Collins',[14,19,24,25,32,33,34]],['South Fort Collins',[26,27,28,29,30,31,35,36,37]],['North Fort Collins',[5,6,38,39,40,41,42,43,44]]],
 5:[['Central Lakewood',[0,1,2,3,13,15,16,17]],['North Lakewood',[4,5,6,7,8,9,10,11,25,36]],['South Lakewood',[18,19,20,21,22,23,24,43,44,45]],
  ['Northwest Lakewood',[12,26,27,28,34,35,37]],['Southwest Lakewood',[14,29,30,31,32,33,38,39,40,41,42]]],
 6:[['Central Arvada',[0,1,2,3,4,5,6,11]],['Wheat Ridge',[7,8,9,10,15,16,19,21,22,29]],['Northeast Arvada',[12,17,18,24,25,26,27,28]],
  ['West Arvada',[13,14,20,23,31,32]],['Southwest Arvada',[30,36,37,38,39,40,48]],['Northwest Arvada',[33,34,35,41,42,43,44,45,46,47]]],
 7:[['Central Westminster',[0,1,2,3,4,5,6,7]],['South Westminster',[13,14,15,16,17,18]],['North Westminster',[8,22,23,24,25,26,27,29]],
  ['West Westminster',[9,10,28,46,47,48,49,50,51,52]],['East Westminster',[11,12,19,20,21,30,31,32,33,34,35]],
  ['Sherrelwood and Berkley',[36,37,38,39,40,41,42,43,44,45]],['The Orchard',[53,54,55,56,57,58,59,60]]],
 8:[['City Center',[0,1,2,3,4]],['Capitol and Avenues',[5,6,7,8,33,48,49,50]],
    ['University and Foothills',[9,10,11,12,13]],['Liberty and Ballpark',[14,15,16,17]],
    ['East Side',[18,19,20,22,23]],['Sugar House and South Salt Lake',[21,24,25,26,27,28]],
    ['West Side',[29,30,31,32]],['North Side',[34,35,36,37]],['Industrial Northwest',[38,39,40,41]],['Toward Interstate 215',[42,43,44,45,46]],
    ['East Foothills',[51,52,53,54]],['Toward Millcreek',[55,56,57]],
    ['Central South Salt Lake',[58,59,62,63]],['Jordan River',[47,60,61]]],
 9:[['Central Thornton',[0,1,2,3,8,9,11,58]],['South Thornton',[4,5,10,19]],['Northglenn',[6,7,12,13,14,15,16]],['East Thornton',[17,18,33,34,35,36]],
  ['Eastlake and Hunters Glen',[20,21,22,23,24,25,26,27]],['Riverdale',[32,37,38,39,40,41,42]],
  ['North Thornton',[28,29,30,31,43,44,45,46,47]],['Far North Thornton',[48,49,50,51,52,53,54,55,56,57]]],
 10:[['Central Centennial',[0,1,2,3,4,6,7,8,9,10]],['South Centennial',[5,11,12,13,14,15]],['Littleton',[49,50,51,52,53,54,55,56]],
  ['Tech Center',[35,36,37,38,40]],['Cherry Hills and Greenwood',[26,27,28,29,30,31,32,33,34]],['Englewood',[18,19,20,21,22,23,24,25]],
  ['South Platte',[44,45,46,47,48]],['Inverness and Park Meadows',[16,17,57,58,59]],['Cherry Creek',[39,41,42,43]],
  ['Airport and Dove Valley',[60,61,62,63,64,65,66,67]],['East Centennial',[68,69,70,71,72,73,74,75,76,77,78]]],
 11:[['Central Broomfield',[0,1,2,3,4,5,6,12]],['Broadlands and Westlake',[7,8,9,10,11]],['Arista and the airport',[13,14,15,17,18,19,20]],['FlatIron and Superior',[16,34,35,36,37]],
   ['North Broomfield',[21,22,23,24,25,26]],['Along Interstate 25',[27,28,29,30,31,32,33]],['Louisville',[38,39,40,41,42,43,44,46,49,80]],
   ['Lafayette',[48,50,51,52,53,54,55,56,59,64]],['North Lafayette',[57,58,61,62,63,65,66]],['Toward Boulder',[45,47,60,77,78,79]],
   ['South Erie',[67,68,69,70,72,76]],['North Erie',[71,73,74,75]]],
 12:[['Downtown',[0,1,2,3,4,5,11,12,13]],['Airport',[6,7,8,9,10,73,74,76]],['Midtown and Uptown',[18,19,20,25,26,27]],['Thomas Road',[14,15,16,17,21,22,23,24]],
   ['Central Avenue',[31,32,33,35,36,37]],['Biltmore',[28,29,30,34,38,39,40]],['Camelback',[41,42,43,44,46,47,48]],['Papago',[61,62,63,70,71,72,75]],
   ['Central Scottsdale',[45,53,54,55,56,57,58]],['North Scottsdale',[49,50,51,52,59,60]],['South Scottsdale',[64,65,66,67,68,69]],
   ['Town Lake',[77,78,79,80,81,82,83]],['Arizona State',[84,85,86,87,88]],['South Tempe',[89,90,91,92,93,94,95,96,97,98]]],
 13:[['Downtown',[0,1,2,3,4,5]],['Telegraph Hill',[6,7,8,9,10]],['Marina and Presidio',[11,12,13,14,15,16]],['Western Addition',[17,18,19,20,21,22]],['Richmond',[23,24,25,26,27,28]],
   ['Sunset',[29,30,31,32,33,34,35]],['Central Hills',[36,37,38,39,40,41]],['Mission',[42,43,44,45,46,47,48]],['Bayshore',[49,50,51,52,53,54]],['McLaren',[55,56,57,58,59,60,61]],
   ['Merced Heights',[62,63,64,65,66]],['Daly City',[67,68,69,70,71,72,73,80]],['Guadalupe Valley',[74,75,76,77]],['Colma Creek',[78,79,81,82,83]],['South San Francisco',[84,85,86,87,88]],
   ['San Bruno',[89,90,91,92,93,94]]],
 14:[['The Strip',[0,1,2,3,4,5,7]],['Conventions and Country Club',[6,17,20,21]],['Downtown',[8,9,10,11,12,14]],['East Fremont',[13,16,18,19]],['University and Maryland Parkway',[22,23,24,25,26]],
   ['Airport',[27,32,84]],['South of the Airport',[28,29,30,31]],['Stadium and Dean Martin',[33,34,39,40,41]],['Spring Mountain',[35,36,37,38,42]],['Spring Valley',[43,44,45,46]],
   ['Charleston and Rancho',[47,48,49,50]],['West Charleston',[51,52,56,57]],['Westside',[15,53,54,55]],['Bonanza Road',[58,59,60,61,62]],['Stewart Avenue',[63,64,65]],
   ['Boulder Highway',[66,67,68,69,72,73]],['Desert Inn Road',[70,71,74,75,76,77]],['Paradise Valley',[78,79,80,81,82,83]]],
 15:[['Downtown',[0,1,2,3,4,5,6]],['Lake Union',[7,8,9,10,11]],['Capitol Hill and Montlake',[12,13,14,15,16,17]],['Madison and Leschi',[18,19,20,21,22,23]],
   ['Queen Anne',[24,25,26,27]],['Magnolia and Interbay',[28,29,30,31,32,33]],['Fremont and Wallingford',[34,35,36,37,38]],['Greater Ballard',[39,40,41,42,43,44]],
   ['Green Lake and Greenwood',[45,46,47,48,49]],['University District',[50,51,52,53,54]],['Northeast Seattle',[55,56,57,58,59,60]],['SoDo and Georgetown',[61,62,63,64,65,66]],
   ['Beacon Hill',[67,68,69,70,71]],['Rainier Valley',[72,73,74,75,76,77]],['Southeast Seattle',[78,79,80]],['West Seattle',[81,82,83,84,85,86]],
   ['Delridge',[87,88,89,90,91]],['Southwest Seattle',[92,93,94,95,96]],['Tukwila',[97,98,99,100]],['Sea-Tac',[101,102,103,104]]],
 16:[['Downtown',[0,1,2,3,4,5,6,7,8,9]],['Westlake and Echo Park',[10,11,12,13,14,15]],['Silver Lake and Los Feliz',[16,17,18,19,20,21,22]],['Central Hollywood',[23,24,25,26,27,28,29]],
   ['Mid-Wilshire',[30,31,32,33,34,35,36]],['Fairfax District',[37,38,39,40,41,42,43]],['Beverly Hills',[44,45,46,47,48,49,50]],['USC and South Central',[51,52,53,54,55,56]],
   ['West Adams and Mid-City',[57,58,59,60,61,62,63]],['Crenshaw and View Park',[64,65,66,67,68,69]],['Inglewood',[70,71,72,73,74]],['Airport District',[75,76,77,78,79]],
   ['Culver City',[80,81,82,83,84,85]],['Westwood and Brentwood',[86,87,88,89,90]],['Central Westside',[91,92,93,94,95]],['Mar Vista and Playa Vista',[96,97,98,99,100]],
   ['Venice',[101,102,103,104]],['Santa Monica',[105,106,107,108,109,110,111,112]]],
 17:[['City Center',[0,1,2,3,4]],['Campus Corner',[5,6,7,8,9,10,11,12]],['Shopping West',[13,14,15,16,17,18]],['North Side',[19,20,21,22,23,24,25]],
   ['Terminal North',[26,27,28,29,30]],['South Bank',[31,32,33,34,35,36,37,38]],['Pear Orchards',[39,40,41,42,43,44]],['East Patterson',[45,46,47,48,49,50,51]],
   ['Upper Valley',[52,53,54,55]],['Wine Country',[56,57,58,59]],['Redlands',[60,61,62,63,64,65,66,67,68,69]],['Western Farms',[70,71,72,73,74]],
   ['Fruita',[75,76,77,78,79,80,81,82,83]],['Red Canyons',[84]]],
 18:[['Downtown',[0,1,2,3,4,5,6]],['Near North Side',[7,8,9,10,11,12]],['Near West Side',[13,14,15,16,17,18,19]],['Lake View',[20,21,22,23,24]],
   ['Milwaukee Avenue',[25,26,27,28,29,30,31]],['Pilsen and Chinatown Area',[32,33,34,35,36,37,38]],['South Lakefront',[39,40,41,42,43]],['Hyde Park Area',[44,45,46,47,48]],
   ['Uptown and Edgewater',[49,50,51,52,53]],['Lincoln Square Area',[54,55,56,57,58,59]],['Far North Side',[60,61,62,63,64,65,66]],['Humboldt Park Area',[67,68,69,70,71,72,73,74]],
   ['Garfield Park Area',[75,76,77,78,79,80,81]],['Northwest Side',[82,83,84,85,86,87,88,89,90,91]],['Lawndale and Brighton',[92,93,94,95,96,97]],['Stockyards Area',[98,99,100,101,102,103]],
   ['Midway Area',[104,105,106,107,108,109,110,111,112,113]],['Englewood Area',[114,115,116,117,118,119]],['South Shore Area',[120,121,122]]],
 19:[['Downtown Miami',[0,1,2,3,4,5,30]],['Wynwood Area',[6,7,8,9,10,11,43]],['South Beach',[12,13,14,15,16,17,18,31,32,33]],['Little Havana Area',[19,20,21,22,23]],
   ['Coral Way Area',[24,25,26,27,28,29]],['Coconut Grove Area',[34,35,36,37]],['Little Haiti Area',[38,39,40,41,42]],
   ['Upper Eastside',[44,45,46,47,120]],['Allapattah Area',[48,49,50,51,52,53]],['Airport Area',[54,55,56,57,70]],['Mid-Beach Area',[58,59,60,61,62]],
   ['Flagami Area',[63,64,65,66,67,68,69]],['Coral Gables',[71,72,73,74,75,76,77]],['Key Biscayne Area',[78,79,80,81]],['Liberty City Area',[82,83,84,85,86,87]],
   ['North Beach Area',[88,89,90,91,92,93,94,95]],['South Miami Area',[96,97,98,99,100,101]],['West Miami Area',[102,103,104,105,106,107,108,109,110,111]],
   ['Hialeah',[112,113,114,115,116,117,118]],['Miami Shores Area',[119,121,122]],['North Miami Area',[123,124,125,126,127,128,129]],
   ['West Little River Area',[130,131,132,133,134,135]]],
 20:[['Downtown Austin',[0,1,2,3,4,5,6]],['University Area',[7,8,9,10,11,12,13]],['South Congress Area',[14,15,16,17,18,19,20]],['East Austin',[21,22,23,24,25,26,27]],
   ['Zilker Area',[28,29,30,31,32]],['Old West Austin',[33,34,35,36,37,38]],['Mueller Area',[39,40,41,42,43,44]],['Riverside Area',[45,46,47,48,49,50,51]],
   ['Airport Area',[52,53,54,55]],['Burnet Road Area',[56,57,58,59,60,61,62,63]],['St. Elmo Area',[64,65,66,67,68,69,70,71]],['East End',[72,73,74]],['Northeast Austin',[75,76,77,78,79]],
   ['The Domain Area',[80,81,82,83,84,85,86]],['Mount Bonnell Area',[87,88,89,90,91,92,93,94]],['North Lamar Area',[95,96,97,98,99,100,101,102]],['St. Johns Area',[103,104,105,106,107]],
   ['Westlake Area',[108,109,110,111,112,113,114,115,116]],['Southeast Austin',[117,118,119]],['Far South Austin',[120,121,122,123,124,125,126]],['Oak Hill Area',[127,128,129]],
   ['Del Valle Area',[130,131,132,133]]],
 21:[['Downtown Area',[0,1,2,3]],['Mesa Junction Area',[4,5,6,7]],['Bessemer Area',[8,9,10,11,12]],['West Side Area',[13,14,15]],
   ['East Side Area',[16,17,18,19]],['North Pueblo',[21,22,23,24,25,26,50]],['Belmont Area',[20,27,28,29,30,31]],['South Pueblo',[32,33,34,35,36]],
   ['Southwest Pueblo',[37,38,39]],['Steel Mill Area',[40,41,42]],['St. Charles Mesa',[43,44,45,46,47]],['Airport Area',[48,49]],
   ['Central Pueblo West',[51,52,53,54,55,56,57]],['North Pueblo West',[58,59,60,61]],['West McCulloch',[62,63,64,65]],['Lake Side',[66,67,68,69]],
   ['Platteville Area',[70,71,72,73,74]]]
};
// Upgrades that need research: rides, price and the most minutes it can take.
const topics={15:[500,3000,4],16:[700,4000,6],23:[2000,10000,10],33:[1200,6000,8],34:[2500,15000,10],47:[1500,7500,8],48:[2000,12000,10]};
const lab=()=>state.research??={done:{},topics:[],now:null};
const regionOf=(id,z)=>regions[id].findIndex(([,ids])=>ids.includes(z));
// Owning a district there counts too, which keeps older games as they were.
const regionOpen=(c,b,i)=>i===0||!!state.research?.done[c.id]?.includes(i)||regions[c.id][i][1].some(z=>b.zones.includes(z));
const districtOpen=(c,b,z)=>regionOpen(c,b,regionOf(c.id,z));
const regionNear=(c,b,i)=>regions[c.id][i][1].some(z=>c.neighbors[z].some(n=>districtOpen(c,b,n)));
const openRegions=(c,b)=>regions[c.id].filter((_,i)=>regionOpen(c,b,i));
const studied=i=>!topics[i]||level(i)>0||!!state.research?.topics.includes(i);
// Finished rides do the research, one percent more for each district opened. The
// first one of a city comes with it. A small fleet never waits long either: ten
// minutes at most, and less for the first areas.
const areaRides=opened=>10*Math.round(200*1.01**opened);
const districtsOpened=list=>list.reduce((n,b)=>n+Math.max(0,(b?.zones?.length||0)-1),0);
function regionWork(b=state){
 const opened=[[city(),state],...otherCities()].reduce((n,[c,b])=>n+openRegions(c,b).length-1,0);
 return {rides:researchPace(b)*areaRides(districtsOpened(ownedCities().map(([,b])=>b))),seconds:60*researchPace(b)*Math.round(Math.min(10,5*1.15**opened))};
}
// About how many rides another city finishes a second.
let paces=new WeakMap();
function cityRides(b,c){
 if(!(b.dividend>0))return 0;
 const key=b.cars+' '+b.zones.length+' '+state.levels,known=paces.get(b);
 if(known?.key===key)return known.rides;
 const {able,most}=cityOutlook(...Object.values(citySize(b,c))),rides=able/(1+(able/most)**3)**(1/3)/60;
 paces.set(b,{key,rides});
 return rides;
}
// A manager works alone, so only the areas and rides of its own city count.
const managerTime=(c,b)=>researchPace(b)*Math.max(1,Math.min(600,areaRides(districtsOpened([b]))/Math.max(.01,cityRides(b,c))));
// About what one and a half districts would cost next, more for a big area.
function regionPrice(c,b,i){
 const opened=openRegions(c,b).reduce((n,[,ids])=>n+ids.length,0),raw=1.5*stepPrice(c,opened+1)*regions[c.id][i][1].length/9;
 const unit=10**Math.max(2,Math.floor(Math.log10(raw))-1);
 return Math.round(Math.round(raw/unit)*unit*staffPrice(b,expansion)/10)*10;
}
const sameStudy=(a,b)=>!!a&&!!b&&a.topic===b.topic&&a.region===b.region&&a.city===b.city;
// The price, rides and longest time of a project, or null when it cannot be started.
function studyOffer(s){
 if(s.topic!=null)return !topics[s.topic]||studied(s.topic)||requirements(s.topic).length?null:{price:topics[s.topic][1],rides:topics[s.topic][0],seconds:60*topics[s.topic][2]};
 const c=cityList[s.city],b=branchOf(s.city);
 if(!b||!regions[s.city][s.region]||regionOpen(c,b,s.region)||!regionNear(c,b,s.region)||b.manager?.study?.region===s.region)return null;
 return {price:regionPrice(c,b,s.region),...regionWork(b)};
}
const studyName=s=>s.topic!=null?upgrades[s.topic][0]:regions[s.city][s.region][0];
// Research Queue lines up what to do next. It is paid for when it joins, and
// offered as if everything ahead of it were already finished.
const linedUp=()=>state.research?.queue||[],queueRoom=()=>level(46)-linedUp().length;
const isLinedUp=s=>linedUp().some(q=>sameStudy(q,s));
function markStudied(s){
 const r=lab();
 if(s.topic!=null){if(!r.topics.includes(s.topic))r.topics.push(s.topic)}
 else{const done=r.done[s.city]??=[];if(!done.includes(s.region))done.push(s.region)}
}
function nextOffer(s){
 const r=lab(),{now,done,topics:known}=r;
 if(!now||!level(46))return studyOffer(s);
 const ahead=[now,...linedUp()];
 if(ahead.some(q=>sameStudy(q,s)))return null;
 r.done=structuredClone(done);r.topics=[...known];ahead.forEach(markStudied);
 try{return studyOffer(s)}finally{r.done=done;r.topics=known}
}
const runStudy=(s,o)=>{lab().now={...s,left:o.rides,total:o.rides,done:0,time:0,most:o.seconds}};
// Take the next one. What can no longer be done gives its money back.
function continueQueue(){
 const r=lab(),list=linedUp();
 if(!list.length)return;
 r.queue=[];
 for(const s of list){
  const o=nextOffer(s);
  if(!o)state.balance+=s.price;else if(r.now)r.queue.push(s);else runStudy(s,o);
 }
}
const studyPrice=()=>{const o=chosenStudy&&(!lab().now||queueRoom()>0)&&nextOffer(chosenStudy);return o?o.price:0};
function beginStudy(s){
 const r=lab(),o=nextOffer(s);
 if(!o||r.now&&queueRoom()<1||state.balance<o.price)return;
 markChange('research');state.balance-=o.price;
 const paid={...s,price:o.price};
 if(r.now)(r.queue??=[]).push(paid);else runStudy(paid,o);
 plans=new WeakMap();
}
// Finished while nobody watched, for the report.
let researched=[];
function finishStudy(s){
 markStudied(s);researched.push(studyName(s));
 recordEvent('Researched · '+studyName(s),s.city??city().id);
}
// Runs with the service clock, so it is quicker at 4× and waits when paused.
// Rides in this city are counted as they finish, by creditResearch.
function progressResearch(seconds){
 const now=state.research?.now,m=state.manager;
 if(m?.study&&(m.study.left-=seconds)<=1e-6){finishStudy({city:city().id,region:m.study.region});m.study=null}
 if(!now)return;
 now.time+=seconds;
 creditResearch(seconds*otherCities().reduce((n,[c,b])=>n+cityRides(b,c),0));
}
function creditResearch(rides){
 const now=state.research?.now;
 if(!now)return;
 now.done+=rides;now.left=Math.max(0,now.total*(1-Math.max(now.done/now.total,now.time/now.most)));
 if(now.left>1e-6)return;
 lab().now=null;finishStudy(now);continueQueue();plans=new WeakMap();
 if(!ready)return;
 toast(studyName(now)+' is researched');playSound('research');
 if(sheet.open&&['research','expand','zone','upgrades'].includes(menu))refresh();
}

let chosenStudy=null;
const studyTime=seconds=>{const m=Math.max(1,Math.ceil(seconds/60/state.speed));return m<100?m+' min':(m/60).toFixed(1).replace('.0','')+' hours'};
const studyRides=n=>fmt(Math.max(1,Math.ceil(n)))+' rides',studyLeft=s=>studyRides(s.left)+' to go';
const studyBar=s=>100*(1-Math.max(0,s.left)/s.total)+'%';
// The city by area. Lines between districts of one area are left out.
function regionMap(){
 const box=[1/0,1/0,-1/0,-1/0],now=lab().now,theirs=state.manager?.study;
 for(const d of districts)for(const [x,y] of d.shape){box[0]=Math.min(box[0],x);box[1]=Math.min(box[1],y);box[2]=Math.max(box[2],x);box[3]=Math.max(box[3],y)}
 const w=box[2]-box[0],h=box[3]-box[1],pad=.02*Math.max(w,h);
 const shapes=regions[city().id].map(([,ids],i)=>{
  const kind=now?.city===city().id&&now.region===i||theirs?.region===i?'now':regionOpen(city(),state,i)?'open':isLinedUp({city:city().id,region:i})?'next':regionNear(city(),state,i)||nextOffer({city:city().id,region:i})?'near':'far';
  const path=ids.map(z=>'M'+districts[z].shape.map(([x,y])=>Math.round(x)+' '+Math.round(y)).join('L')+'Z').join('');
  return {i,html:'<path class="'+kind+(chosenStudy?.region===i&&chosenStudy.city===city().id?' chosen':'')+'" data-action="region-'+i+'" d="'+path+'"/>'};
 });
 // The chosen area goes last, so its outline is on top.
 shapes.sort((a,b)=>(a.i===chosenStudy?.region)-(b.i===chosenStudy?.region));
 return '<svg class="regions" viewBox="'+[box[0]-pad,box[1]-pad,w+2*pad,h+2*pad].map(Math.round).join(' ')+'" aria-hidden="true">'+shapes.map(s=>s.html).join('')+'</svg>';
}
const upgradeTabs=at=>'<div class="tabs">'+[['Quickest','best'],...branches.map(([label],i)=>[label,'tab-'+i])].map(([label,action],i)=>button(action,label,i===at?'chosen':'')).join('')+'</div>';
function researchPanel(){
 const c=city(),now=lab().now,theirs=state.manager?.study;
 const near=s=>regionNear(c,state,s.region)||isLinedUp(s)||!!nextOffer(s);
 const areas=regions[c.id].map((_,i)=>({city:c.id,region:i})).filter(s=>!regionOpen(c,state,s.region));
 const list=[...areas.filter(near),...Object.keys(topics).map(i=>({topic:+i})).filter(s=>!studied(s.topic)),...areas.filter(s=>!near(s))];
 if(chosenStudy&&(chosenStudy.topic!=null?studied(chosenStudy.topic):chosenStudy.city!==c.id||regionOpen(c,state,chosenStudy.region)))chosenStudy=null;
 chosenStudy??=now&&list.find(s=>sameStudy(s,now))||list.find(s=>studyOffer(s))||list[0]||null;
 const row=s=>{
  const o=nextOffer(s),spot=linedUp().findIndex(q=>sameStudy(q,s)),running=sameStudy(s,now)?now:s.region!=null&&theirs?.region===s.region?theirs:null,on=sameStudy(s,chosenStudy);
  return '<button data-action="'+(s.topic!=null?'topic-'+s.topic:'region-'+s.region)+'" class="row upgrade'+(on?' chosen':'')+(o||running||spot>=0?'':' locked')+'" aria-pressed="'+on+'"><span class="detail"><b>'+studyName(s)+'</b><small>'+
   (running?(running===theirs?'Your manager is on it':'Researching'):spot>=0?['Up next','2nd in line','3rd in line'][spot]:s.topic!=null?'Upgrade':regions[c.id][s.region][1].length+' districts')+(o&&!running?' · '+studyRides(o.rides):'')+'</small></span>'+
   (running?'':spot>=0?icon('clock-3'):o?'<span class="price" data-price="'+o.price+'">'+money(o.price)+'</span>':icon('lock-keyhole'))+
   (running?'<span class="segments"><i><span data-study="'+(running===theirs?'theirs':'now')+'" style="width:'+studyBar(running)+'"></span></i></span>':'')+'</button>';
 };
 return queueList()+regionMap()+(list.length?list.map(row).join(''):'<div class="empty">'+icon('trophy')+'<b>All of '+c.name+' is researched</b></div>')+studyCard(now);
}
function studyCard(now){
 const s=chosenStudy,o=s&&nextOffer(s),waiting=linedUp().find(q=>sameStudy(q,s));
 if(waiting)return '<section class="foot card"><div class="card-top"><h3>'+studyName(s)+'</h3><span>Lined up</span></div>'+button('dropstudy','Remove and get '+short(waiting.price)+' back','plain')+'</section>';
 if(now&&(!s||sameStudy(s,now)||o&&queueRoom()<1))return '<section class="foot card"><div class="card-top"><h3>'+studyName(now)+'</h3><span id="study-left">'+studyLeft(now)+'</span></div><span class="track"><span data-study="now" style="width:'+studyBar(now)+'"></span></span>'+
  button('stopstudy','Stop and get '+short(now.price)+' back','plain')+(queueRoom()<1&&!finished(46)?button('pick-46','Line up '+(level(46)?'one more':'what comes next')+icon('chevron-right'),'plain'):'')+'</section>';
 if(!s)return '';
 const names=s.topic==null?regions[s.city][s.region][1].map(z=>districts[z].name):[];
 return '<section class="foot card"><div class="card-top"><h3>'+studyName(s)+'</h3><span>'+(o?studyRides(o.rides):'')+'</span></div><p>'+(s.topic!=null?upgrades[s.topic][5]:names.slice(0,3).join(', ')+' and '+(names.length-3)+' more')+'</p>'+
  (o?button('study',(now?'Line up':'Research')+' for '+money(o.price)):s.topic!=null?'<div class="needs">'+requirements(s.topic).map(j=>button('pick-'+j,'Needs '+upgrades[j][0]+icon('arrow-right'),'plain need')).join('')+'</div>':
   '<div class="needs"><small>'+(state.manager?.study?.region===s.region?'Your manager is on it':'Research an area next to it first')+'</small></div>')+'</section>';
}
// What stands between a closed district and its price.
function researchNeeded(z){
 const i=regionOf(city().id,z),now=lab().now,name=regions[city().id][i][0];
 return '<p>'+(now?.city===city().id&&now.region===i?name+' is being researched. '+studyLeft(now)+'.':isLinedUp({city:city().id,region:i})?name+' is lined up.':'Part of '+name+'. Research it to open districts here.')+'</p><div class="foot">'+button('research-'+i,'Go to Research')+'</div>';
}
function researchRow(){
 const now=lab().now,left=regions[city().id].some((_,i)=>!regionOpen(city(),state,i));
 return left?button('research',icon('flask-conical')+'<span class="detail">'+(now?'Researching '+studyName(now):'Research more areas')+'</span>'+icon('chevron-right'),'row quiet'):'';
}
function openResearchAction(a,id){
 if(a==='research'){chosenStudy=null;show('research')}
 else if(a.startsWith('research-')&&regions[city().id][id]){chosenStudy={city:city().id,region:id};show('research')}
 else if(a.startsWith('lesson-')&&topics[id]){chosenStudy={topic:id};show('research')}
 else if(a.startsWith('region-')&&regions[city().id][id]){if(!regionOpen(city(),state,id)){chosenStudy={city:city().id,region:id};show('research')}}
 else if(a.startsWith('topic-')&&topics[id]){chosenStudy={topic:id};show('research')}
 else if(a==='study'&&chosenStudy){beginStudy(chosenStudy);show('research')}
 else if(a==='stopstudy'&&lab().now){state.balance+=lab().now.price;lab().now=null;continueQueue();plans=new WeakMap();show('research')}
 else if(a==='dropstudy'&&isLinedUp(chosenStudy)){
  const r=lab(),i=linedUp().findIndex(q=>sameStudy(q,chosenStudy));
  state.balance+=r.queue.splice(i,1)[0].price;continueQueue();plans=new WeakMap();show('research');
 }
 else return false;
 return true;
}
let shownStudy='';
function updateResearch(){
 const now=state.research?.now,chip=$('research-chip');
 chip.hidden=!now;
 if(now){
  const line=studyName(now)+' · '+studyRides(now.left);
  if(line!==shownStudy){shownStudy=line;chip.querySelector('b').textContent=line}
  chip.querySelector('.track span').style.width=studyBar(now);
 }
 if(!sheet.open||menu!=='research')return;
 if(now)setText($('study-left'),studyLeft(now));
 for(const [key,s] of [['now',now],['theirs',state.manager?.study]])if(s)sheet.querySelectorAll('[data-study='+key+']').forEach(el=>{el.style.width=studyBar(s)});
}
// Research used to be timed, up to two hours. What was done of it still counts.
function convertStudies(s){
 const now=s.research?.now,rides=areaRides(districtsOpened([s,...Object.values(s.others||{})])),part=p=>Math.max(0,Math.min(1,p.left/p.total));
 if(now&&now.most===undefined&&now.total>0){
  const topic=topics[now.topic],total=topic?topic[0]:rides,most=60*(topic?topic[2]:10),left=part(now);
  Object.assign(now,{total,left:total*left,done:total*(1-left),time:most*(1-left),most});
 }
 // Later areas once took far more rides. What was done keeps its share.
 if(now?.region!=null&&now.total>0){
  const less=rides/now.total;
  if(less<1)for(const key of ['total','left','done'])now[key]*=less;
 }
 for(const b of [s,...Object.values(s.others||{})]){const p=b?.manager?.study;if(p?.total>600)Object.assign(p,{left:600*part(p),total:600})}
}
// Checks for a loaded file.
const soundTime=s=>[s.left,s.total,s.price].every(Number.isFinite)&&s.total>0&&s.price>=0;
const soundStudy=(s,id)=>s==null||typeof s==='object'&&whole(s.region)&&!!regions[id]?.[s.region]&&soundTime(s);
function soundResearch(s){
 const r=s.research;
 return r===undefined||!!r&&typeof r==='object'&&!!r.done&&typeof r.done==='object'&&Object.entries(r.done).every(([id,list])=>regions[id]&&Array.isArray(list)&&list.every(i=>whole(i)&&regions[id][i]))&&
  Array.isArray(r.topics)&&r.topics.every(i=>topics[i])&&(r.queue===undefined||Array.isArray(r.queue)&&r.queue.length<=upgrades[46][2]&&r.queue.every(q=>!!q&&Number.isFinite(q.price)&&q.price>=0&&(q.topic!=null?!!topics[q.topic]:whole(q.region)&&!!regions[q.city]?.[q.region])))&&
  (r.now==null||[r.now.done,r.now.time,r.now.most].every(n=>Number.isFinite(n)&&n>=0)&&r.now.most>0&&(r.now.topic!=null?!!topics[r.now.topic]&&soundTime(r.now):soundStudy(r.now,r.now.city)));
}
