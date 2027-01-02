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
   ['San Bruno',[89,90,91,92,93,94]],
   ['The Golden Gate',[96,97,98]],['The Bay Bridge',[95,99,100,101,102]],['Downtown Oakland',[103,104,105,106,107,108,109]],['Alameda',[110,111,112,113]],
   ['North Oakland',[114,115,116,117,118,119]],['The East Shore',[120,121,122,123]],['Berkeley',[124,125,126,127,128]]],
 14:[['The Strip',[0,1,2,3,4,5,7]],['Conventions and Country Club',[6,17,20,21]],['Downtown',[8,9,10,11,12,14]],['East Fremont',[13,16,18,19]],['University and Maryland Parkway',[22,23,24,25,26]],
   ['Airport',[27,32,84]],['South of the Airport',[28,29,30,31]],['Stadium and Dean Martin',[33,34,39,40,41]],['Spring Mountain',[35,36,37,38,42]],['Spring Valley',[43,44,45,46]],
   ['Charleston and Rancho',[47,48,49,50]],['West Charleston',[51,52,56,57]],['Westside',[15,53,54,55]],['Bonanza Road',[58,59,60,61,62]],['Stewart Avenue',[63,64,65]],
   ['Boulder Highway',[66,67,68,69,72,73]],['Desert Inn Road',[70,71,74,75,76,77]],['Paradise Valley',[78,79,80,81,82,83]]],
 15:[['Downtown',[0,1,2,3,4,5,6]],['Lake Union',[7,8,9,10,11]],['Capitol Hill and Montlake',[12,13,14,15,16,17]],['Madison and Leschi',[18,19,20,21,22,23]],
   ['Queen Anne',[24,25,26,27]],['Magnolia and Interbay',[28,29,30,31,32,33]],['Fremont and Wallingford',[34,35,36,37,38]],['Greater Ballard',[39,40,41,42,43,44]],
   ['Green Lake and Greenwood',[45,46,47,48,49]],['University District',[50,51,52,53,54]],['Northeast Seattle',[55,56,57,58,59,60]],['SoDo and Georgetown',[61,62,63,64,65,66]],
   ['Beacon Hill',[67,68,69,70,71]],['Rainier Valley',[72,73,74,75,76,77]],['Southeast Seattle',[78,79,80]],['West Seattle',[81,82,83,84,85,86]],
   ['Delridge',[87,88,89,90,91]],['Southwest Seattle',[92,93,94,95,96]],['Tukwila',[97,98,99,100]],['Sea-Tac',[101,102,103,104]],
   ['Northwest Seattle',[105,106,107,108]],['Aurora North',[109,110,111,112]],['Thornton Creek',[113,114,115,116,117,118,119]],
   ['The Floating Bridge',[120,121,122]],['West Bellevue',[123,124,125,126]],['East Bellevue',[127,128,129,130,131,132,133]],['The North Eastside',[134,135,136,137]]],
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
   ['Platteville Area',[70,71,72,73,74]]],
 22:[['Downtown Washington',[0,1,2,3,4,5,6]],['Capitol Hill Area',[7,8,9,10,11,12,13]],['Dupont and Shaw',[14,15,16,17,18,19,20]],['Southwest Waterfront',[21,22,23,24,25,26]],['Georgetown Area',[27,28,29,30,31,32]],
   ['Rosslyn to Ballston',[33,34,35,36]],['Pentagon Area',[37,38,39,40,41,42]],['Columbia Heights Area',[43,44,45,46]],['Connecticut Avenue',[47,48,49,50,51]],['Near Northeast',[52,53,54,55,56]],
   ['Petworth Area',[57,58,59,60,61,62]],['Brookland Area',[63,64,65,66,67,68,69]],['Anacostia Area',[70,71,72,73,74,75]],['Alexandria Riverside',[76,77,78,79,80,81,82,83,84]],['Columbia Pike',[85,86,87,88]],
   ['Benning Road',[89,90,91,92,93,94,95,96]],['Rock Creek',[97,98,99,100,101,102,103]],['Upper Northwest',[104,105,106,107,108,109]],['North Arlington',[110,111,112,113,114,115,116]],['West Arlington',[117,118,119,120,121,122]],
   ['Far Southeast',[123,124,125,126]],['West Alexandria',[127,128,129,130,131,132,133,134]]],
 23:[['Central Mesa',[0,1,2,3,4,5]],['West Mesa',[6,7,8,9,10,11]],['Salt River Area',[12,13,14,15,16]],['Fiesta Area',[17,18,19,20,21]],['Dobson',[22,23,24]],
   ['Historic Lehi',[25,26,27,28]],['Mid Mesa',[29,30,31,32,33,34]],['South Mesa',[35,36,37,38,39]],['North Gilbert Road',[40,41,42,43,44]],['Val Vista',[45,46,47,48,49,50]],
   ['Greenfield',[51,52,53,54,55,56]],['Falcon',[57,58,59,60,61,62]],['Superstition',[63,64,65,66,67,68,83]],['Apache Trail',[69,70,71,72]],['Northeast Mesa',[73,74,75,76,77,78,79]],
   ['East Mesa',[80,81,82,84]],['The Foothills',[85,86,87,88,89]]],
 24:[['Central Nassau',[0,1,2,3,4,5]],['Western Nassau',[6,7,8,9,10,11]],['Hempstead Plains',[12,13,14,15,17]],['Hempstead Harbor',[18,19,20,21,22,23]],['Merrick Road',[24,25,26,27,28,29,30]],
   ['The Five Towns',[31,32,33,34]],['The Barrier Beaches',[35,36,37,38,39]],['The Gold Coast',[40,41,42,43,44,45]],['Eastern Nassau',[16,46,47,48,49,50]],['South Oyster Bay',[51,52,53,54,55]],
   ['Huntington Harbor',[56,57,58,59,60]],['Half Hollow Hills',[61,62,63,64,65]],['Babylon Town',[66,67,68,69,70,71,72,73,74]],['Great South Bay',[75,76,77,78,79,80]],['Motor Parkway',[81,82,83,84,85]],
   ['Smithtown Bay',[86,87,88,89,90,91]],['Connetquot River',[92,93,94,95,96]],['Middle Country',[97,98,99,100,101]],['Three Villages',[102,103,104,105]],['Bellport Bay',[106,107,108,109,110,111]],
   ['The Pine Barrens',[112,113,114,115,116,117,118]],['The Sound Shore',[119,120,121,122]],['The Peconic River',[123,124,125,126,127]],['Moriches Bay',[128,129,130,131]],['The North Fork',[132,133,134,135,136,137]],
   ['The Hamptons',[138,139,140,141,142,143]],['The South Fork',[144,145,146,147,148,149,150]]]
};
// Upgrades that need research: rides, price and the most minutes it can take.
const topics={15:[500,3000,4],16:[700,4000,6],23:[2000,10000,10],33:[1200,6000,8],34:[2500,15000,10],47:[1500,7500,8],48:[2000,12000,10],49:[2000,15000,10]};
// Research topic IDs are saved independently from upgrade IDs.
Object.assign(topics,{3:[35,1250,3],9:[35,1600,3]});
const fleetPoolingTopic=49;
const directTopics=[3,9,47,48];
const topicTitles={3:"Pickup Prediction",9:"Charging Planner",47:"Fleet Rules",49:"Fleet Pooling"};
const topicTitle=i=>topicTitles[i]||upgrades[i][0];
const topicDetails={3:"Cut pickup drive time by 15% and move idle cars toward demand.",9:"Help cars spend less time charging. Plugs and spare packs fill 10% faster at level 1.",47:"Set fleet caps, spending priorities and automation rules for your city.",48:"Transfer cars across open border streets and set company policies.",49:"Send eligible spare cars across a border before buying more."};
const usesFleetPooling=(s=state)=>s.levels?.[48]>=3||s.levels?.[48]>0&&s.research?.topics?.includes(fleetPoolingTopic);
const lab=()=>state.research??={done:{},topics:[],now:null};
const regionOf=(id,z)=>regions[id].findIndex(([,ids])=>ids.includes(z));
// Owning a district there counts too, which keeps older games as they were.
const regionOpen=(c,b,i)=>i===0||!!state.research?.done[c.id]?.includes(i)||regions[c.id][i][1].some(z=>b.zones.includes(z));
const districtOpen=(c,b,z)=>regionOpen(c,b,regionOf(c.id,z));
const regionNear=(c,b,i)=>regions[c.id][i][1].some(z=>c.neighbors[z].some(n=>districtOpen(c,b,n)));
const openRegions=(c,b)=>regions[c.id].filter((_,i)=>regionOpen(c,b,i));
const studied=i=>!topics[i]||(i===fleetPoolingTopic?usesFleetPooling():level(i)>0||!!state.research?.topics?.includes(i));
const sharedBorderOpen=()=>ownedCities().some(([c])=>c.crossings?.some(x=>regionGates(c.id,x.to).length));
// Fleet Pooling is a topic only. The upgrade with its number needs no research.
const needsStudy=i=>i!==fleetPoolingTopic&&!studied(i);
function topicNeeds(id){
 if(id===fleetPoolingTopic){
   if(!level(48))return button('lesson-48','Research Regional Fleet Management','plain need');
   return sharedBorderOpen()?'':'<small>Open districts on both sides of a shared border street.</small>';
 }
 return requirements(id).map(i=>button('pick-'+i,'Needs '+upgrades[i][0]+icon('arrow-right'),'plain need')).join('');
}
// Each tier takes effect on the next district after the base target crosses its threshold.
const firstAreaRides=2000,earlyAreaGrowth=1.01,middleAreaGrowth=1.009,lateAreaGrowth=1.007;
const earlyAreaDistricts=Math.floor(Math.log(500000/firstAreaRides)/Math.log(earlyAreaGrowth))+1;
const middleAreaStart=firstAreaRides*earlyAreaGrowth**earlyAreaDistricts;
const middleAreaDistricts=Math.ceil(Math.log(1000000/middleAreaStart)/Math.log(middleAreaGrowth));
const lateAreaStart=middleAreaStart*middleAreaGrowth**middleAreaDistricts;
const lateAreaDistricts=Math.ceil(Math.log(2000000/lateAreaStart)/Math.log(lateAreaGrowth));
const roundAreaRides=rides=>10*Math.round(rides/10);
function areaRides(opened){
 const early=Math.min(opened,earlyAreaDistricts);
 const middle=Math.min(opened-early,middleAreaDistricts);
 const late=Math.min(opened-early-middle,lateAreaDistricts);
 const final=opened-early-middle-late;
 return roundAreaRides(firstAreaRides*earlyAreaGrowth**early*middleAreaGrowth**middle*lateAreaGrowth**late*1.005**final);
}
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
 if(s.topic!=null){
   if(!topics[s.topic]||studied(s.topic))return null;
   if(s.topic===fleetPoolingTopic?(!level(48)||!sharedBorderOpen()):requirements(s.topic).length)return null;
   const [rides,base,minutes]=topics[s.topic];
   const price=base+(s.topic===47||s.topic===48?techPrice(s.topic):0);
   const pace=directTopics.includes(s.topic)||s.topic===fleetPoolingTopic?researchPace(state):1;
   return {price,rides:Math.max(1,Math.round(rides*pace)),seconds:60*minutes*pace};
 }
 const c=cityList[s.city],b=branchOf(s.city);
 if(!b||!regions[s.city][s.region]||regionOpen(c,b,s.region)||!regionNear(c,b,s.region)||b.manager?.study?.region===s.region)return null;
 return {price:regionPrice(c,b,s.region),...regionWork(b)};
}
const studyName=s=>s.topic!=null?topicTitle(s.topic):regions[s.city][s.region][0];
// Research Queue lines up what to do next. It is paid for when it joins, and
// offered as if everything ahead of it were already finished.
const linedUp=()=>state.research?.queue||[],queueRoom=()=>level(46)-linedUp().length;
const isLinedUp=s=>linedUp().some(q=>sameStudy(q,s));
function markStudied(s){
 const r=lab();
 if(s.topic!=null){if(!r.topics.includes(s.topic))r.topics.push(s.topic)}
 else{const done=r.done[s.city]??=[];if(!done.includes(s.region))done.push(s.region)}
}
// Keep the original slot for existing saves. The second slot can only hold
// a project from the other track. The queue is shared across both.
const activeStudies=(r=state.research)=>[r?.now,r?.parallel].filter(Boolean);
const sameTrack=(a,b)=>(a.topic==null)===(b.topic==null);
const activeInTrack=s=>activeStudies().find(p=>sameTrack(p,s));
const canBook=s=>!activeInTrack(s)||queueRoom()>0;
function nextOffer(s){
 const r=lab(),{done,topics:known}=r;
 const ahead=[...activeStudies(),...linedUp()];
 if(ahead.some(q=>sameStudy(q,s)))return null;
 if(!activeInTrack(s)||!level(46))return studyOffer(s);
 r.done=structuredClone(done);r.topics=[...known];ahead.forEach(markStudied);
 try{return studyOffer(s)}finally{r.done=done;r.topics=known}
}
function runStudy(s,o){
 const r=lab();
 r[r.now?'parallel':'now']={...s,left:o.rides,total:o.rides,done:0,time:0,most:o.seconds};
}
function removeRunning(s){
 const r=lab();
 if(r.now===s){
   r.now=r.parallel??null;
   delete r.parallel;
 }else if(r.parallel===s)delete r.parallel;
}
function continueQueue(){
 const r=lab(),list=linedUp();
 if(!list.length)return;
 r.queue=[];
 for(const s of list){
   const offer=nextOffer(s);
   if(!offer)state.balance+=s.price;
   else if(activeInTrack(s))r.queue.push(s);
   else runStudy(s,offer);
 }
}
const studyPrice=()=>chosenStudy&&canBook(chosenStudy)?nextOffer(chosenStudy)?.price??0:0;
function beginStudy(s){
 const o=nextOffer(s);
 if(!o||!canBook(s)||state.balance<o.price)return;
 markChange('research');state.balance-=o.price;
 const paid={...s,price:o.price};
 if(directTopics.includes(s.topic))paid.grant=true;
 if(activeInTrack(s))(lab().queue??=[]).push(paid);else runStudy(paid,o);
 plans=new WeakMap();
}
// Finished while nobody watched, for the report.
let researched=[];
function finishStudy(s){
 markStudied(s);researched.push(studyName(s));
 if(s.grant&&!level(s.topic)){
   improveCities(()=>state.levels[s.topic]=1);
   if(s.topic===47)promoteManagerRules();
 }
 recordEvent('Researched · '+studyName(s),s.city??city().id);
}
const studyDestination=s=>({3:['strategy','Open Dispatch'],9:['power','Open Charging'],47:['automation','Open Managers'],
 48:['regional','Open Fleet'],49:['policies','Open Company']})[s.topic];
// Apply a batch to the projects that were running when the rides came in.
function progressResearch(seconds){
 const active=activeStudies(),m=state.manager;
 if(m?.study&&(m.study.left-=seconds)<=1e-6){finishStudy({city:city().id,region:m.study.region});m.study=null}
 if(!active.length)return;
 for(const s of active)s.time+=seconds;
 creditResearch(seconds*otherCities().reduce((n,[c,b])=>n+cityRides(b,c),0));
}
function creditResearch(rides){
 const completed=[];
 for(const s of activeStudies()){
   s.done+=rides;
   s.left=Math.max(0,s.total*(1-Math.max(s.done/s.total,s.time/s.most)));
   if(s.left>1e-6)continue;
   removeRunning(s);finishStudy(s);completed.push(s);
 }
 if(!completed.length)return;
 continueQueue();plans=new WeakMap();
 if(!ready)return;
 const last=completed.at(-1);
 toast(studyName(last)+' is researched');playSound('research');
 for(const s of completed){
   const destination=studyDestination(s);
   if(destination&&(s.grant||s.topic===fleetPoolingTopic)){
     waitingNews.push({badge:icon('flask-conical'),title:studyName(s)+' researched',text:destination[1],action:destination[0]});
   }
 }
 if(sheet.open&&['research','expand','zone','upgrades'].includes(menu))refresh();
}
let chosenStudy=null,researchTab='technology',allTopics=false;
const selectedCoverage=()=>activeStudies().find(s=>s.topic==null&&s.city===city().id);
const studyTime=seconds=>{const m=Math.max(1,Math.ceil(seconds/60/state.speed));return m<100?m+' min':(m/60).toFixed(1).replace('.0','')+' hours'};
const studyRides=n=>fmt(Math.max(1,Math.ceil(n)))+' rides',studyLeft=s=>studyRides(s.left)+' to go';
const studyBar=s=>100*(1-Math.max(0,s.left)/s.total)+'%';
// The city by area. Lines between districts of one area are left out.
function regionMap(){
 const box=[1/0,1/0,-1/0,-1/0],now=selectedCoverage(),theirs=state.manager?.study;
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
 const c=city(),technology=researchTab==='technology',theirs=state.manager?.study;
 const active=activeStudies();
 const near=s=>regionNear(c,state,s.region)||isLinedUp(s)||!!nextOffer(s);
 const areas=regions[c.id].map((_,i)=>({city:c.id,region:i})).filter(s=>!regionOpen(c,state,s.region));
 const order=[3,9,47,48,fleetPoolingTopic,15,16,23,33,34];
 const projects=order.map(topic=>({topic}));
 const unfinished=projects.filter(s=>!studied(s.topic));
 const suggestions=unfinished.filter(s=>sameStudy(s,chosenStudy)||nextOffer(s)).slice(0,3);
 for(const s of unfinished)if(suggestions.length<3&&!suggestions.includes(s))suggestions.push(s);
 if(chosenStudy?.topic!=null&&!suggestions.some(s=>sameStudy(s,chosenStudy)))suggestions.push(chosenStudy);
 const list=technology?(allTopics?projects:suggestions):[...areas.filter(near),...areas.filter(s=>!near(s))];
 if(!technology&&chosenStudy?.region!=null&&chosenStudy.city!==c.id)list.unshift(chosenStudy);
 const selected=list.find(s=>sameStudy(s,chosenStudy));
 if(!selected)chosenStudy=list.find(s=>active.some(p=>sameStudy(s,p)))||list.find(s=>nextOffer(s))||list[0]||null;
 const row=s=>{
   const running=active.find(p=>sameStudy(p,s))||(s.region!=null&&s.city===c.id&&theirs?.region===s.region?theirs:null);
   const queued=isLinedUp(s),on=sameStudy(s,chosenStudy),done=s.topic!=null&&studied(s.topic);
   const offer=nextOffer(s),action=s.topic!=null?'topic-'+s.topic:'region-'+s.region;
   const label=running?(running===theirs?'Your manager is on it':'Researching'):queued?'Queued':done?'Complete':
     technology?'':plural(regions[s.city][s.region][1].length,'district');
   const detail=technology&&!running&&!queued&&!done?topicDetails[s.topic]||upgrades[s.topic][5]:label;
   const status=running||queued?icon('clock-3'):done?icon('check'):offer?'<span class="price" data-price="'+offer.price+'">'+money(offer.price)+'</span>':icon('lock-keyhole');
   return '<button data-action="'+action+'" class="row upgrade'+(on?' chosen':'')+(done?' done':offer||running||queued?'':' locked')+'" aria-pressed="'+on+'"><span class="detail"><b>'+studyName(s)+'</b><small>'+detail+'</small></span>'+status+'</button>';
 };
 const tabs='<div class="switch research-switch">'+['technology','coverage'].map(key=>
   '<button data-action="research-'+key+'" aria-pressed="'+(researchTab===key)+'" class="'+(researchTab===key?'chosen':'')+'">'+
   (key==='technology'?'Technology':'Coverage')+'</button>').join('')+'</div>';
 const progress=active.map((s,index)=>{
   const action='study-active-'+index;
   const name=s.topic!=null?studyName(s):cityList[s.city].name+' · '+studyName(s);
   return button(action,'<span class="detail"><b>'+name+'</b><small data-study-left="'+studyKey(s)+'">'+studyLeft(s)+
     '</small><span class="track"><span data-study="'+studyKey(s)+'" style="width:'+studyBar(s)+'"></span></span></span>'+icon('chevron-right'),'row quiet research-progress');
 }).join('');
 return tabs+progress+(technology?'':regionMap())+list.map(row).join('')+
   (technology?button('research-catalog',allTopics?'Show next projects':'All technologies','plain'):
     list.length?'':'<p>All of '+c.name+' is researched.</p>')+queueList()+studyCard();
}
const studyKey=s=>s.topic!=null?'topic-'+s.topic:'area-'+s.city+'-'+s.region;
function studyCard(){
 const s=chosenStudy;
 if(!s)return '';
 const active=activeInTrack(s),waiting=linedUp().find(q=>sameStudy(q,s));
 const card=content=>'<section class="foot card"><div class="card-top"><h3>'+studyName(s)+'</h3></div>'+content+'</section>';
 if(waiting)return card(button('dropstudy','Remove and get '+short(waiting.price)+' back','plain'));
 if(sameStudy(s,active))return card(button('stopstudy','Stop and get '+short(active.price)+' back','plain'));
 if(s.topic!=null&&studied(s.topic)){
   const destination=studyDestination(s);
   const pendingPurchase=s.topic!==fleetPoolingTopic&&!level(s.topic);
   return card('<p>Research complete</p>'+(pendingPurchase?button('pick-'+s.topic,'View upgrade','plain'):
     destination?button(destination[0],destination[1],'plain'):''));
 }
 const offer=nextOffer(s);
 const names=s.topic==null?regions[s.city][s.region][1].map(z=>siteName(cityList[s.city],z)):[];
 const detail=s.topic!=null?topicDetails[s.topic]||upgrades[s.topic][5]:
   names.slice(0,3).join(', ')+(names.length>3?' and '+(names.length-3)+' more':'');
 const start=offer&&canBook(s)?'<small>'+studyRides(offer.rides)+' · Up to '+studyTime(offer.seconds)+'</small>'+
   button('study',(active?'Line up':'Research')+' for '+money(offer.price)):
   offer?'<small>Research already running in this track.</small>'+(!finished(46)?button('pick-46','Research Queue'+icon('chevron-right'),'plain'):''):
   s.topic!=null?'<div class="needs">'+topicNeeds(s.topic)+'</div>':
   '<small>'+(state.manager?.study?.region===s.region?'Your manager is on it':'Research an area next to it first')+'</small>';
 return card('<p>'+detail+'</p>'+start);
}
// What stands between a closed district and its price.
function researchNeeded(z){
 const i=regionOf(city().id,z),now=selectedCoverage(),name=regions[city().id][i][0];
 return '<p>'+(now?.city===city().id&&now.region===i?name+' is being researched. '+studyLeft(now)+'.':isLinedUp({city:city().id,region:i})?name+' is lined up.':'Part of '+name+'. Research it to open districts here.')+'</p><div class="foot">'+button('research-'+i,'Go to Research')+'</div>';
}
function researchRow(){
 const now=selectedCoverage(),left=regions[city().id].some((_,i)=>!regionOpen(city(),state,i));
 return left?button('research-coverage',icon('flask-conical')+'<span class="detail">'+(now?'Researching '+studyName(now):'Research more areas')+'</span>'+icon('chevron-right'),'row quiet'):'';
}
function openResearchAction(a,id){
 if(a==='research'||a==='research-technology'||a==='research-coverage'){
   chosenStudy=null;
   allTopics=false;
   researchTab=a==='research-coverage'?'coverage':'technology';
   show('research');
 }else if(a==='research-running'){
   const s=lab().now;
   chosenStudy=s?.topic!=null||s?.city===city().id?s:null;
   researchTab=s?.topic!=null?'technology':'coverage';
   show('research');
 }else if(a.startsWith('study-active-')||a.startsWith('study-queued-')){
   const list=a.startsWith('study-active-')?activeStudies():linedUp();
   const s=list[Number(a.split('-')[2])];
   if(s){
     chosenStudy=s;researchTab=s.topic!=null?'technology':'coverage';show('research');
   }
 }else if(a==='research-catalog'){
   allTopics=!allTopics;show('research');
 }else if((a.startsWith('research-')||a.startsWith('region-'))&&regions[city().id][id]){
   if(!regionOpen(city(),state,id)){
     chosenStudy={city:city().id,region:id};researchTab='coverage';show('research');
   }
 }else if((a.startsWith('lesson-')||a.startsWith('topic-'))&&topics[id]){
   chosenStudy={topic:id};researchTab='technology';show('research');
 }else if(a==='study'&&chosenStudy){beginStudy(chosenStudy);show('research')}
 else if(a==='stopstudy'){
   const running=activeStudies().find(s=>sameStudy(s,chosenStudy));
   if(!running)return true;
   state.balance+=running.price;removeRunning(running);continueQueue();plans=new WeakMap();show('research');
 }else if(a==='dropstudy'&&isLinedUp(chosenStudy)){
   const r=lab(),i=linedUp().findIndex(q=>sameStudy(q,chosenStudy));
   state.balance+=r.queue.splice(i,1)[0].price;continueQueue();plans=new WeakMap();show('research');
 }else return false;
 return true;
}
let shownStudy='';
function updateResearch(){
 const active=activeStudies(),now=active[0],chip=$('research-chip');
 chip.hidden=!now;
 if(now){
   const line=studyName(now)+' · '+studyRides(now.left);
   if(line!==shownStudy){shownStudy=line;chip.querySelector('b').textContent=line}
   chip.querySelector('.track span').style.width=studyBar(now);
 }
 if(!sheet.open||menu!=='research')return;
 for(const s of active){
   const key=studyKey(s);
   setText(sheet.querySelector('[data-study-left='+key+']'),studyLeft(s));
   const bar=sheet.querySelector('[data-study='+key+']');
   if(bar)bar.style.width=studyBar(s);
 }
}
// Research used to be timed, up to two hours. What was done of it still counts.
function convertStudies(s){
 const now=s.research?.now,branches=[s,...Object.values(s.others||{})];
 // Keep the original migration ceiling so changing future targets does not reprice active research.
 const rides=roundAreaRides(firstAreaRides*earlyAreaGrowth**districtsOpened(branches));
 const part=p=>Math.max(0,Math.min(1,p.left/p.total));
 if(now&&now.most===undefined&&now.total>0){
  const topic=topics[now.topic],total=topic?topic[0]:rides,most=60*(topic?topic[2]:10),left=part(now);
  Object.assign(now,{total,left:total*left,done:total*(1-left),time:most*(1-left),most});
 }
 // Later areas once took far more rides. What was done keeps its share.
 if(now?.region!=null&&now.total>0){
  const less=rides/now.total;
  if(less<1)for(const key of ['total','left','done'])now[key]*=less;
 }
 for(const b of branches){const p=b?.manager?.study;if(p?.total>600)Object.assign(p,{left:600*part(p),total:600})}
}
// Checks for a loaded file.
const soundTime=s=>[s.left,s.total,s.price].every(Number.isFinite)&&s.total>0&&s.price>=0;
const soundStudy=(s,id)=>s==null||typeof s==='object'&&whole(s.region)&&!!regions[id]?.[s.region]&&soundTime(s);
function soundResearch(s){
 const r=s.research;
 const grant=p=>p.grant===undefined||p.grant===true&&directTopics.includes(p.topic);
 const running=p=>!!p&&grant(p)&&[p.done,p.time,p.most].every(n=>Number.isFinite(n)&&n>=0)&&p.most>0&&
   (p.topic!=null?!!topics[p.topic]&&soundTime(p):soundStudy(p,p.city));
 return r===undefined||!!r&&typeof r==='object'&&!!r.done&&typeof r.done==='object'&&Object.entries(r.done).every(([id,list])=>regions[id]&&Array.isArray(list)&&list.every(i=>whole(i)&&regions[id][i]))&&
  Array.isArray(r.topics)&&r.topics.every(i=>topics[i])&&(r.queue===undefined||Array.isArray(r.queue)&&r.queue.length<=upgrades[46][2]&&r.queue.every(q=>!!q&&grant(q)&&Number.isFinite(q.price)&&q.price>=0&&(q.topic!=null?!!topics[q.topic]:whole(q.region)&&!!regions[q.city]?.[q.region])))&&
  (r.now==null||running(r.now))&&(r.parallel===undefined||running(r.parallel)&&r.now!=null&&!sameTrack(r.now,r.parallel));
}
