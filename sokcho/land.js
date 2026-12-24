// Sokcho counterpart of web/survey.js. Loaded before every shared module.
const dtShop=-1,global101=-1,sbBusong=-1,linkPiers=[],countyBays=[]
function atOn(){return [0,0]}
const roadWidths=new Map(D.roads.map(r=>[r[2],r[5]]))
// V-World records the real carriageway width of every segment.
function widthOf(kind,name,coords){return roadWidths.get(coords)}
