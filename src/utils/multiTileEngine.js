// Coordinate system in feet. Each wall is a separate plane; floor is another plane.
// Tile coverage values are supplied by the existing tile-size API, unchanged.
export const wallNames=['Wall A','Wall B','Wall C','Wall D'];
export function planeSize(room, plane){const L=Number(room.length),W=Number(room.width),H=Number(room.height);return plane==='Floor'?[L,W]:[plane==='Wall A'||plane==='Wall C'?L:W,H]}
export function rectArea(r){return Number(r.width)*Number(r.height)}
export function intersection(a,b){return Math.max(0,Math.min(+a.x + +a.width,+b.x + +b.width)-Math.max(+a.x,+b.x))*Math.max(0,Math.min(+a.y + +a.height,+b.y + +b.height)-Math.max(+a.y,+b.y))}
export function evaluateRoom(room,dimensions){
 const errors=[], rows=[];
 const positive=x=>x!==''&&x!=null&&Number.isFinite(Number(x))&&Number(x)>0;
 if(!positive(room.length)||!positive(room.width)||!positive(room.height))errors.push('Enter positive room length, width and tiled height.');
 const groups={};
 for(const [i,s] of (room.sections||[]).entries()){
  const tag=`${s.name||'Section '+(i+1)} (${s.plane})`;
  const [pw,ph]=planeSize(room,s.plane);
  if(![s.x,s.y,s.width,s.height].every(x=>x!==''&&x!=null&&Number.isFinite(Number(x)))||+s.x<0||+s.y<0||!positive(s.width)||!positive(s.height)||+s.x + +s.width>pw+1e-8||+s.y + +s.height>ph+1e-8){errors.push(tag+': invalid geometry or outside surface.');continue}
  const area=rectArea(s),opening=Number(s.openings||0),waste=Number(s.waste||0),pack=Number(s.packing);
  if(!Number.isFinite(opening)||opening<0||opening>=area||!Number.isFinite(waste)||waste<0||waste>100||!Number.isInteger(pack)||pack<1){errors.push(tag+': invalid deductions, wastage or packing.');continue}
  const dim=dimensions[s.size];if(!dim||!(dim.width>0&&dim.height>0)){errors.push(tag+': select a supported tile size.');continue}
  const net=area-opening,required=net*(1+waste/100),tileArea=dim.width*dim.height,tiles=Math.ceil(required/tileArea),boxes=Math.ceil(tiles/pack);
  rows.push({section:s,area,net,required,tiles,boxes,supplied:boxes*pack*tileArea});
  (groups[s.plane]??=[]).push(s);
 }
 const uncovered={};
 for(const plane of ['Floor',...wallNames]){
  const [w,h]=planeSize(room,plane);if(!(w>0&&h>0))continue;
  const arr=groups[plane]||[];
  for(let i=0;i<arr.length;i++)for(let j=i+1;j<arr.length;j++)if(intersection(arr[i],arr[j])>1e-7)errors.push(`${plane}: ${arr[i].name} overlaps ${arr[j].name}.`);
  const covered=arr.reduce((sum,s)=>sum+rectArea(s),0);
  uncovered[plane]=Math.max(0,w*h-covered);
 }
 return {rows,errors,uncovered,valid:errors.length===0&&rows.length>0};
}
export function makeSection(plane='Floor',name='Section'){return {id:globalThis.crypto?.randomUUID?.()||String(Math.random()),name,plane,x:'0',y:'0',width:'',height:'',size:'',model:'',packing:'4',waste:'10',openings:'0'}}
export function horizontalBands(room,plane,heights){const [w,h]=planeSize(room,plane);let y=0;return heights.map((band,i)=>{const section={...makeSection(plane,`Band ${i+1}`),x:0,y,width:w,height:Number(band)};y+=Number(band);return section})}
export function verticalBands(room,plane,widths){const [w,h]=planeSize(room,plane);let x=0;return widths.map((band,i)=>{const section={...makeSection(plane,`Panel ${i+1}`),x,y:0,width:Number(band),height:h};x+=Number(band);return section})}
export function floorBorder(room,border){const L=+room.length,W=+room.width,b=+border;if(!(b>0&&L>2*b&&W>2*b))return null;return [
 {...makeSection('Floor','Border bottom'),x:0,y:0,width:L,height:b},
 {...makeSection('Floor','Border top'),x:0,y:W-b,width:L,height:b},
 {...makeSection('Floor','Border left'),x:0,y:b,width:b,height:W-2*b},
 {...makeSection('Floor','Border right'),x:L-b,y:b,width:b,height:W-2*b},
 {...makeSection('Floor','Main floor'),x:b,y:b,width:L-2*b,height:W-2*b}
]}
