/* North-up diagram in the V5 working grid (x east, z towards water).
   Distance to the ridge and shore is intentionally compressed for visitors.
   Aerial-image coordinates are independent of the diagram. */
(()=>{
const photos={museum:[1161,260],stellar:[1016,320],visitor:[792,474],farm:[1094,495],dolphinHotel:[563,524],emerald:[933,536],pets:[734,550],happy:[773,578],dolphins:[364,572],ocean:[364,572],springs:[548,570],theatre:[1151,600],wheel:[452,636],wonder:[593,686],baoli:[737,726],rainbow:[1041,728],gate:[923,655],plaza:[1182,722],xiyuan:[989,448]};
const unit=.70,project=([x,z])=>[250+(x-660)*unit,(z-730)*unit];
const ground={cx:365,cz:-40,w:1380,h:1600};
// Turn the stair, shops, forecourt, sculpture and theatre as one, so the
// long street axis rises from the shore instead of hugging it.
const turn=36,c=Math.cos(turn*Math.PI/180),s=Math.sin(turn*Math.PI/180);
const street=([x,z])=>[781+(x-755)*c+(z-914)*s,975+(z-914)*c-(x-755)*s];
const plots={
 dolphins:[428,360,1.17],dolphinHotel:[526,529,1.38],springs:[532,613,1.04],
 pets:[697,554,1],happy:[699,690,1],visitor:[845,515,1.13],farm:[1068,710,1],
 emerald:[861,720,1],villas:[822,793,.73],future:[238,557,1],xiyuan:[1060,561,1],
 wonder:[491,731,1.46],baoli:[509,910,1.2],theatre:[...street([887,906]),1.02],
 rainbow:[...street([740,945]),1],gate:[699,879,1],plaza:[...street([803,1019]),1],
 stellar:[985,407,.83],museum:[952,223,1.04]
};
const atlas={},scale={};
for(const [id,[x,z,k]] of Object.entries(plots)){atlas[id]=project([x,z]);scale[id]=k*unit}
const yaw={baoli:-3,visitor:-66,museum:0,emerald:-127,theatre:-63+turn,plaza:turn,rainbow:turn,dolphins:-43,dolphinHotel:12};
function build(id,K){
 if(yaw[id]){
   const root=K.group(K.g);root.name='site-frame';
   root.rotation.y=yaw[id]*Math.PI/180;
   K={...K,g:root}
 }
 if(id==='gate')return window.buildGate(K);
 if(id==='plaza')return window.buildSculpture(K);
 if(id==='rainbow')return window.buildStreet(K);
 if(id==='stellar')return window.buildStellar(K);
 if(id==='xiyuan'||id==='future')return window.buildDistrict(id,K);
 if(id==='wonder')return window.buildShip(K);
 if(['dolphins','pets','happy','farm','springs','theatre'].includes(id))return window.buildVenue(id,K);
 return window.buildHotel(id,K)
}
const cameras={};
function tour(id,defs){
 const base=id==='ocean'?'dolphins':id,a=(yaw[base]||0)*Math.PI/180;
 cameras[id]=defs.map(([key,label,x,z,y,angle,tilt,distance,span,depth])=>({
  key,label,at:[atlas[base][0]+scale[base]*(x*Math.cos(a)+z*Math.sin(a)),y,atlas[base][1]+scale[base]*(z*Math.cos(a)-x*Math.sin(a))],
  yaw:(yaw[base]||0)+angle,tilt,distance,span,depth
 }))
}
const marine=[['hall','同馆全景',-9,1,6,-9,38,174,122,99],['show','海豚之家',0,9,5,6,24,88,67,56],['door','科普馆入口',-40,32,6,-12,13,57,34,32]];
tour('dolphins',marine);tour('ocean',[marine[2],marine[0],marine[1]]);
tour('dolphinHotel',[['court','全景',0,10,9,-3,39,255,143,135],['front','酒店正门',0,-29,14,181,11,123,83,69],['pool','户外泳池',0,28,3,6,44,122,85,68],['lion','海狮与泡泡',-4,27,4,-5,15,63,43,36],['spring','温泉',-11,59,3,-2,53,109,69,63]]);
// The gate is on the roadside, before the approach curves into the garden.
const farmEntry={x:-146.24,z:-80.22,angle:-117.55};
tour('farm',[
 ['meadow','农场全景',-11,-7,3,-3,55,394,214,155],
 ['arrival','农场入口',farmEntry.x,farmEntry.z,4,farmEntry.angle+9,18,65,43,36],
 ['garden','好玩植物园',-43,-25,3,6,49,110,74,60],
 ['fire','篝火',-64,7,2.7,-18,32,63,48,38],
 ['chicken','柴火鸡餐厅',-77,47,3.9,14,23,61,47,32],
 ['cafe','饮品咖啡',-14,13,3,-20,25,51,38,28],
 ['play','游玩区',30,-14,4,20,31,62,45,33],
 ['camp','大草坪',48,32,3,-8,26,107,80,59],
 ['pitch','足球场',75,-12,3,-18,34,100,62,48],
 ['pond','鱼塘',93,-37,2.6,146,25,71,47,36]
]);
tour('happy',[['lawn','广场全景',1,-7,5,-6,44,164,89,82],['swing','观景秋千',-24,10,5,12,24,68,35,32],['sand','沙坑',25,-4,3,11,33,53,27,25],['arch','萌宠乐园门头',-1,-42,11,-4,10,42,28,25]]);
// Close-ups use the same ship axis as the full map.
tour('wonder',[
['court','乐园全景',0,4,49,-7,17,355,240,196],
 ['tower','玄鸟塔水景',95,47,11.2,41.2,2.2,71,68,59],
 ['falls','奇迹广场',-7,39,12,82,-2,47,69,54],
 ['curtain','瀑布水幕',16.35,59.5,6.6,169,3.8,21.7,53,43],
 ['lift','扶梯与直梯',-48,38,15,13,18,116,83,65],
 ['platform','主馆平台',-58,33,17,17,13,59,57,42],
 ['shop','商店与卫生间',-19,32,10.7,84,5,37,41,32],
 ['anchor','船锚水景',53,21,8.5,-17,23,48,46,35],
 ['deck','观景甲板',-24,-6,54,36,18,170,136,142]
]);
tour('museum',[
 ['campus','全景',51,16,4,0,50,320,173,119],
 ['arrival','游客中心',119,48,5,32,14,105,47,41],
 ['shell','主馆',-2,-3,6,-11,47,138,88,70],
 ['cinema','4D 影院',58,1,4,17,33,68,35,32]
]);
const data={cameras,farmEntry,yaw,photos,plots,project,atlas,scale,ground,unit,build,street,turn};
if(typeof module!=='undefined')module.exports=data;
else window.SURVEY=data;
})();
