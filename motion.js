// Movement between tabs. The new page slides in from the side of the tab that
// was tapped, and the highlight glides over. A page that is only drawn again,
// after buying something for example, stays still.
const glide='cubic-bezier(.2,.8,.2,1)';
const sections=['garage','expand','upgrades','report'];
const calm=()=>state.display.performance||matchMedia('(prefers-reduced-motion: reduce)').matches;
// What is on screen now, to compare with the page that replaces it.
function panelView(){
 if(!sheet.open)return null;
 const strip=sheet.querySelector('.body>.switch,.body>.tabs'),chosen=strip?.querySelector('.chosen');
 return {menu,back:backTo,title:$('title')?.textContent,page:menu+(menu==='district'||menu==='zone'?zoneId:''),strip:strip&&[...strip.children].filter(e=>e.dataset.action).map(e=>e.dataset.action).join(),
  at:chosen?[...strip.children].indexOf(chosen):-1,box:chosen&&[chosen.offsetLeft,chosen.offsetTop,chosen.offsetWidth,chosen.offsetHeight]};
}
function slidePanel(old){
 if(!old||calm())return;
 const now=panelView(),sameStrip=!!old.strip&&old.strip===now.strip;
 if(old.page===now.page&&old.at===now.at)return;
 const [from,to]=[old,now].map(v=>sections.indexOf(keyFor[v.menu]));
 // Along the tabs, along the bottom keys, or in and out of an inner page.
 const side=sameStrip?Math.sign(now.at-old.at):from>=0&&to>=0&&from!==to?Math.sign(to-from):
  old.back?.split('-')[0]===menu?-1:now.back?1:0;
 const move=(el,frames,delay=0)=>el.animate(frames,{id:'tab',duration:240,delay,easing:glide,fill:'backwards'});
 // The card pinned to the bottom stays solid, so rows never show through it.
 const enter=(el,delay)=>move(el,{translate:[side?side*36+'px 0':'0 -8px','0 0'],opacity:[el.matches('.foot')?1:0,1]},delay);
 [...sheet.querySelector('.body').children].filter(e=>!sameStrip||!e.matches('.switch,.tabs')).forEach((el,i)=>enter(el,Math.min(i,6)*16));
 if(old.title!==now.title)enter($('title'),0);
 if(sameStrip&&old.box&&now.box)slideHighlight(old,now.box,move);
}
function slideHighlight({at,box:[x,y,w,h]},[nx,ny,nw,nh],move){
 const chosen=sheet.querySelector('.body>.switch>.chosen,.body>.tabs>.chosen'),pill=document.createElement('i');
 pill.className='pill';Object.assign(pill.style,{left:nx+'px',top:ny+'px',width:nw+'px',height:nh+'px'});
 chosen.classList.add('sliding');chosen.parentNode.append(pill);
 const last=chosen.parentNode.children[at],dark=getComputedStyle(chosen).color,light=getComputedStyle(last).color;
 move(chosen,{color:[light,dark]});move(last,{color:[dark,light]});
 const done=()=>{pill.remove();chosen.classList.remove('sliding')};
 move(pill,{translate:[x-nx+'px '+(y-ny)+'px','0 0'],width:[w+'px',nw+'px'],height:[h+'px',nh+'px']}).finished.then(done,done);
}
