// SPDX-License-Identifier: MIT
import {validate, issues, sizes, route, lengthMm} from './engine.js';
import {equipment} from './models.js';

const $ = id => document.getElementById(id);
const room = $('room');
const history = [];
const future=[];
const sample = {
  width: 5000, depth: 4000,
  items: [
    {id:'p1',kind:'boiler',x:900,y:900},
    {id:'p2',kind:'tank',x:1000,y:2800},
    {id:'p3',kind:'manifold',x:3900,y:2600},
    {id:'p4',kind:'pump',x:2800,y:1400}
  ],
  links: [
    {from:'p1',to:'p4',line:'supply'}, {from:'p4',to:'p3',line:'supply'},
    {from:'p1',to:'p3',line:'return'}, {from:'p2',to:'p4',line:'return'}
  ]
};
const twin = structuredClone(sample);
twin.items.push({id:'p5',kind:'manifold',x:2000,y:3350},{id:'p6',kind:'pump',x:1750,y:2100});
twin.links.push({from:'p1',to:'p6',line:'supply'},{from:'p6',to:'p5',line:'supply'},{from:'p5',to:'p1',line:'return'});
const examples=[sample,twin,{width:4000,depth:3000,items:[],links:[]}];
let project=structuredClone(sample);
let selected='p1', iso=true;
const current=()=>project.items.find(it=>it.id===selected);
const title=it=>it.id+' · '+it.kind[0].toUpperCase()+it.kind.slice(1);
const msg=text=>$('status').textContent=text;
const snap=n=>Math.round(n/50)*50;
const scale=()=>iso ? 440/(project.width+project.depth)*2 : Math.min(780/project.width,535/project.depth);

function projectPoint(x,y){
  const u=(x-project.width/2)*scale(), v=(y-project.depth/2)*scale();
  return iso ? [450+Math.sqrt(3)/2*(u-v),355+(u+v)/2] : [450+u,310+v];
}
function floorPoint(x,y){
  const u=x-450, v=y-(iso?355:310);
  return [snap(project.width/2+(iso?v+u/Math.sqrt(3):u)/scale()),
    snap(project.depth/2+(iso?v-u/Math.sqrt(3):v)/scale())];
}
function quad(x,y,w,d){
  return [[x,y],[x+w,y],[x+w,y+d],[x,y+d]].map(([u,v])=>projectPoint(u,v)).join(' ');
}
function draw(){
  const {width:w,depth:d,items,links}=project;
  $('summary').textContent=items.length+' items · '+links.length+' routes';
  const lines=[];
  const point=projectPoint;
  for(let i=500;i<w;i+=500)lines.push('M'+point(i,0)+'L'+point(i,d));
  for(let i=500;i<d;i+=500)lines.push('M'+point(0,i)+'L'+point(w,i));
  // Every interpolated value is numeric, a validated ID, or a closed enum.
  const floor=quad(0,0,w,d);
  let svg=iso?'<polygon points="'+floor+'" transform="translate(0 13)" fill="#12171e"/>':'';
  svg+='<polygon points="'+floor+'" stroke="#74899c" stroke-width="2" fill="#303e4b"/>';
  if(iso){
    const wall=(a,b)=>[a,b,[b[0],b[1]-85],[a[0],a[1]-85]].join(' ');
    svg+='<polygon points="'+wall(point(0,d),point(0,0))+'" fill="#364b5c" stroke="#71899b"/>';
    svg+='<polygon points="'+wall(point(0,0),point(w,0))+'" fill="#465f71" stroke="#8298a7"/>';
  }
  svg+='<path d="'+lines.join(' ')+'" stroke="#435361" fill="none"/>';
  svg+='<text x="450" y="630" fill="#abc0d0" text-anchor="middle" font-size="16">'+w+' × '+d+' mm · 500 mm grid</text>';
  for(const link of links){
    const pts=route(project,link).map(([x,y])=>point(x,y)).join(' ');
    const color=link.line==='supply'?'#ff876b':'#67cbff';
    svg+='<polyline points="'+pts+'" fill="none" stroke="#1b2530" stroke-width="11" stroke-linejoin="round"/>';
    svg+='<polyline points="'+pts+'" fill="none" stroke="'+color+'" stroke-width="6" stroke-linejoin="round"/>';
  }
  for(const it of [...items].sort((a,b)=>(a.x+a.y)-(b.x+b.y))){
    const [x,y]=point(it.x,it.y), [width,depth]=sizes[it.kind];
    const active=it.id===selected;
    const footprint=quad(it.x-width/2,it.y-depth/2,width,depth);
    svg+='<g data-id="'+it.id+'"><title>'+title(it)+'</title>';
    svg+='<polygon points="'+footprint+'" stroke="'+(active?'#ffab72':'#9db5c4')+'" stroke-width="'+(active?3:1.5)+'" fill="'+(active?'#664636':'#1d2732')+'"/>';
    if(iso)svg+='<g transform="translate('+x+' '+y+')">'+equipment(it.kind)+'</g>';
    const py=iso?y+38:y+5;
    svg+='<rect x="'+(x-22)+'" y="'+(py-17)+'" width="44" height="24" rx="6" fill="'+(active?'#ffab72':'#151d24')+'"/>';
    svg+='<text x="'+x+'" y="'+py+'" font-size="15" font-weight="700" text-anchor="middle" fill="'+(active?'#241d17':'#eaf3fb')+'">'+it.id+'</text></g>';
  }
  room.innerHTML=svg;
}

function render(){
  const it=current();
  const options=items=>items.map(v=>new Option(title(v),v.id));
  const last=$('to').value;
  $('items').replaceChildren(...options(project.items));
  $('items').value=selected;
  const others=project.items.filter(v=>v!==it);
  $('to').replaceChildren(...options(others));
  if(others.some(v=>v.id===last))$('to').value=last;
  for(const id of ['supply','return','to'])$(id).disabled=!others.length;
  for(const id of ['x','y','items','remove'])$(id).disabled=!it;
  $('x').value=it?.x??''; $('y').value=it?.y??'';
  $('width').value=project.width; $('depth').value=project.depth;
  $('undo').disabled=!history.length;
  $('redo').disabled=!future.length;
  $('routes').replaceChildren();
  project.links.forEach((link,i)=>{
    if(![link.from,link.to].includes(selected))return;
    const b=document.createElement('button');
    b.textContent=link.from+' → '+link.to+' · '+link.line+'   ×';
    b.setAttribute('aria-label','Remove '+b.textContent.slice(0,-1));
    b.onclick=()=>change(p=>p.links.splice(i,1),'Route removed.');
    $('routes').append(b);
  });
  const conflicts=issues(project);
  $('issues').classList.toggle('warn',!!conflicts.length);
  $('issues').textContent=conflicts.slice(0,8).join(' ') || 'No footprint conflicts.';
  if(conflicts.length>8)$('issues').textContent+=' Plus '+(conflicts.length-8)+' more.';
  $('length').textContent=(lengthMm(project)/1000).toFixed(2)+' m · schematic';
  $('iso').setAttribute('aria-pressed',String(iso));
  $('plan').setAttribute('aria-pressed',String(!iso));
  draw();
}
function change(edit,message,nextId=selected){
  const next=structuredClone(project);
  try{edit(next);validate(next)}
  catch(e){msg(e.message);render();return}
  future.length=0;
  history.push({project,selected});
  if(history.length>60)history.shift();
  project=next;
  selected=nextId;
  render();msg(message);
}
function move(x,y){
  if(current())change(p=>Object.assign(p.items.find(it=>it.id===selected),{x,y}),'Moved '+selected+' to '+x+', '+y+' mm.');
}
$('iso').onclick=()=>{iso=true;render()};
$('plan').onclick=()=>{iso=false;render()};
$('items').onchange=e=>{selected=e.target.value;render()};
function restore(source,destination,message){
  if(!source.length)return;
  destination.push({project,selected});
  ({project,selected}=source.pop());
  render();msg(message);
}
$('undo').onclick=()=>restore(history,future,'Change undone.');
$('redo').onclick=()=>restore(future,history,'Change restored.');
function resetLayout(){
  const layout=structuredClone(examples[$('example').selectedIndex]);
  change(p=>Object.assign(p,layout),'Layout loaded. Undo returns to your previous work.',layout.items[0]?.id??'');
}
$('example').onchange=resetLayout;
$('reset').onclick=resetLayout;
$('add').onclick=()=>{
  let n=1;
  while(project.items.some(it=>it.id==='p'+n))n++;
  const id='p'+n, kind=$('kind').value.toLowerCase();
  change(p=>p.items.push({id,kind,x:snap(p.width/2),y:snap(p.depth/2)}),'Tap the floor to position '+id+'.',id);
};
$('remove').onclick=()=>change(p=>{
  p.items=p.items.filter(it=>it.id!==selected);
  p.links=p.links.filter(l=>![l.from,l.to].includes(selected));
},'Item and attached routes removed.',project.items.find(it=>it.id!==selected)?.id??'');
for(const line of ['supply','return'])$(line).onclick=()=>change(p=>{
  const to=$('to').value;
  if(p.links.some(l=>l.line===line&&l.from===selected&&l.to===to))throw Error('This route already exists.');
  p.links.push({from:selected,to,line});
},'Added '+line+' route.');
for(const field of ['width','depth'])$(field).onchange=e=>change(p=>p[field]=e.target.valueAsNumber,'Room resized.');
for(const field of ['x','y'])$(field).onchange=()=>move($('x').valueAsNumber,$('y').valueAsNumber);
// Preview the move without adding hundreds of entries to Undo.
let drag=null, cancelled=null;
function atPointer(e){
  const pt=new DOMPoint(e.clientX,e.clientY).matrixTransform(room.getScreenCTM().inverse());
  return floorPoint(pt.x,pt.y);
}
room.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0 || drag)return;
  cancelled=null;
  const node=e.target.closest('[data-id]');
  room.focus({preventScroll:true});
  if(!node)return;
  selected=node.dataset.id;
  room.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,origin:atPointer(e),before:project,client:[e.clientX,e.clientY]};
  project=structuredClone(project);
  render();msg('Selected '+title(current())+'. Drag or use the arrow keys.');
};
room.onpointermove=e=>{
  if(!drag||drag.id!==e.pointerId)return;
  if(!drag.moved && Math.hypot(e.clientX-drag.client[0],e.clientY-drag.client[1])<4)return;
  drag.moved=true;
  room.classList.add('dragging');
  const [x,y]=atPointer(e),it=drag.before.items.find(a=>a.id===selected);
  current().x=Math.max(0,Math.min(project.width,it.x+x-drag.origin[0]));
  current().y=Math.max(0,Math.min(project.depth,it.y+y-drag.origin[1]));
  render();
};
function finish(e){
  if(!drag||drag.id!==e.pointerId)return;
  const {x,y}=current(),{before,moved}=drag;
  project=before;drag=null;
  room.classList.remove('dragging');
  if(moved&&e.type==='pointerup')move(x,y);
  else render();
}
room.onpointercancel=room.onlostpointercapture=finish;
room.onpointerup=e=>{
  if(e.pointerId===cancelled)return;
  if(drag){finish(e);return}
  if(!e.isPrimary||e.button!==0||e.target.closest('[data-id]'))return;
  const [x,y]=atPointer(e);
  if(x>=0&&y>=0&&x<=project.width&&y<=project.depth)move(x,y);
};
room.onkeydown=e=>{
  if(drag&&e.key==='Escape'){
    const id=drag.id;cancelled=id;
    finish({pointerId:id});
    room.releasePointerCapture(id);
  }
};
room.addEventListener('keydown',e=>{
  if(drag||e.target.matches('input,select,textarea')||e.ctrlKey||e.altKey||e.metaKey||!current())return;
  const dx=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft');
  const dy=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp');
  if(!dx&&!dy)return;
  e.preventDefault();
  const step=e.shiftKey?1:50;
  move(current().x+step*dx,current().y+step*dy);
});
$('load').onclick=()=>$('file').click();
$('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  try{
    if(file.size>250000)throw Error('Use a JSON project under 250 KB.');
    const data=validate(JSON.parse(await file.text()));
    change(p=>Object.assign(p,data),'Imported project.',data.items[0]?.id??'');
  }catch(err){msg(err instanceof SyntaxError?'Invalid JSON file.':err.message)}
};
$('save').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([JSON.stringify(project,null,2)],{type:'application/json'}));
  a.download='boiler-room.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  msg('Project exported. Keep the JSON file to resume later.');
};
render();
