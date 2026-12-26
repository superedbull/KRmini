// Sokcho counterpart of web/survey.js. Loaded before every shared module.
const dtShop=-1,global101=-1,sbBusong=-1,linkPiers=[],countyBays=[]
function atOn(){return [0,0]}
// Rendering and traffic must agree. The unmodified source remains in D.roads.
const sourceWidths=new URLSearchParams(location.search).get('width')==='source'
const roadWidths=new Map(D.roads.map((r,i)=>[r[2],sourceWidths?r[5]:ASPHALT[i]??r[5]]))
function widthOf(kind,name,coords){return roadWidths.get(coords)}

// Each map has its own local origin and rectangular DEM.
const westEdge=-D.w,westTop=-D.h,southEdge=D.h,southRight=D.w
const perimeter=[[-D.w,-D.h],[D.w,-D.h],[D.w,D.h],[-D.w,D.h]]
function inIksan(x,z){return Math.abs(x)<=D.w&&Math.abs(z)<=D.h}
function clampIksan(x,z,p=0){return [clamp(x,-D.w+p,D.w-p),clamp(z,-D.h+p,D.h-p)]}
// Iksan-only layers have no matching local IDs.
const western=false,infillWest=false,railOn=false,MART_ART=''
let railFollowing=false
const retiredParts=new Set(D.retiredBuildings),retiredRoads=new Set(D.retiredRoads),streetFronts=new Map(),observedStreet=new Map(),avenueNames=[],roofBuilt=new WeakMap()
