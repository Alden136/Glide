// Every city the company can open. Each file in cities/ adds one.
// Saves store city ids, so an id must never be reused or renumbered.
const cityList=[];
const addCity=city=>{city.stateCode??='CO';cityList[city.id]=city};
const stateNames={AZ:'Arizona',CA:'California',CO:'Colorado',NV:'Nevada',UT:'Utah',WA:'Washington'};
const sameState=c=>c.stateCode===city().stateCode;
const neighboringCities=()=>cityList.filter(c=>c!==city()&&sameState(c));
const city=()=>cityList[state.city||0];
const cityName=()=>city().name;
const otherCities=()=>Object.entries(state.others||{}).map(([id,branch])=>[cityList[id],branch]);
const totalCities=()=>1+otherCities().length;
const inHours=(h,windows)=>windows.some(([from,to])=>h>=from&&h<to);
// Bring any earlier save up to one branch per city.
function upgradeSave(s){
 if(s.remote)s.others={[s.city?0:1]:s.remote};
 delete s.remote;
 // Cars used to open by rides alone. Keep the ones an older game had.
 if(!Number.isInteger(s.unlocked))s.unlocked=oldRides.findLastIndex(n=>(s.rides||0)>=n);
 convertStudies(s);
 for(const b of [s,...Object.values(s.others||{})]){renewStaff(b);if(Array.isArray(b?.trips))b.trips=b.trips.map(packCar)}
 return s;
}
