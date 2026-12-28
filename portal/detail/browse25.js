let sideFilter='',kindFilter25=''
function streetType25(i){
 if(i<0)return ''
 const b=D.buildings[i]
 if(b[0]==='apartments')return '아파트'
 if(/상가/.test(b[1]||'')&&/아파트|단지|주공|상가동|포레나|휴먼시아/.test(b[1]||''))return '단지상가'
 return F.shops[i]||b[0]==='retail'||b[0]==='commercial'||/상가/.test(b[1]||'')?'상가':'일반'
}
function followStreet(arg,step,info){
 const list=frontageRuns[arg],name=info.street
 const label=info.address.startsWith(name+' ')?info.address:info.review?name+' 부근':name
 const count=$('streetCounter'),side=$('sideFilter'),type=$('kind25')
 const choices=['','상가','단지상가','일반','아파트']
 const kinds=list.map(([i])=>streetType25(i))
 function matches(n,filter){return !filter||kinds[n]===filter||filter==='상가'&&kinds[n]==='단지상가'}
 if(!matches(step,kindFilter25))kindFilter25=''
 const sides=['','왼쪽','오른쪽'].filter(s=>!s||list.some(([,r],n)=>r.side===s&&matches(n,kindFilter25)))
 if(!sides.includes(sideFilter)||sides.length<3)sideFilter=''
 const numbers=[]
 for(let n=0;n<list.length;n++)if(matches(n,kindFilter25)&&(!sideFilter||list[n][1].side===sideFilter))numbers.push(n)
 const at=numbers.indexOf(step)
 count.textContent=label+' · '+(info.side||'구간')+' '+(at+1)+' / '+numbers.length
 count.title=[info.address,kinds[step]].filter(Boolean).join(' · ')
 side.hidden=sides.length<3;side.textContent=sideFilter||'양쪽'
 const next=()=>{
  for(let j=0;j<list.length;j++){
   const n=(step+j)%list.length
   if(matches(n,kindFilter25)&&(!sideFilter||list[n][1].side===sideFilter))return goTrip('road-'+arg+'-'+n)
  }
 }
 side.onclick=()=>{sideFilter=sides[(sides.indexOf(sideFilter)+1)%sides.length];next()}
 if(type){
  type.replaceChildren()
  for(const k of choices)if(k===''||kinds.some((_,n)=>matches(n,k)))type.append(new Option(k||'전체',k))
  type.value=kindFilter25;type.hidden=type.childElementCount<=1
  type.onchange=()=>{
   kindFilter25=type.value
   if(sideFilter&&!list.some(([,r],n)=>r.side===sideFilter&&matches(n,kindFilter25)))sideFilter=''
   next()
  }
 }
 for(let [id,n] of [['previousAddress',-1],['nextAddress',1]]){
  $(id).hidden=numbers.length<2
  $(id).onclick=()=>goTrip('road-'+arg+'-'+numbers[(at+n+numbers.length)%numbers.length])
 }
}
