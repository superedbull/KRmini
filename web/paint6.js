const colorPlans=[
 ['어양동 709','Xi 자이','efefed','cdb99c','969ca2','15656c','stripe'],
 ['어양동 652-1','부영','edeee8','c9a975','bba785','464345','block'],
 ['부송동 1038','동신','efebdd','8a4843','b38675','6e3934','base',1],
 ['부송동 231-26','동아','e4e4df','aec347','b6ce63','517525','stripe'],
 ['어양동 418','미소♪드림','eeeee8','9eaf56','bebfb8','586a33','block'],
 [/라온프라이빗/,'RAON','eee9dc','bf8c5e','c9a477','755233','step'],
 ['어양동 84','우미','efece1','83b9ad','bfceca','33487c','block'],
 ['부송동 1120','제 일','f3eee1','cbac82','c4b49a','393638','stripe',1],
 ['영등동 800','우남 샘물타운','f0ebdf','ce9f4d','ccba98','744826','stripe'],
 ['영등동 772','우남','ebeeea','235696','577cab','1d4882','blue'],
 ['어양동 689','','ece9dc','d4a04c','dbc197','293732','flower'],
 ['영등동 815','부영','e7e5dc','967460','96a394','4a5542','base'],
 ['어양동 653-1','부영','e9e8df','afbbb5','ccd3c8','48545c','stripe'],
 ['영등동 714-1','신일','e8e7e3','cc9785','bcbebc','71362c','step'],
 ['부송동 1210','하나리움','efece2','cbac78','b0aaa2','846338','ribs'],
 ['부송동 1215','KOAROO','e9e5d9','8b7353','8aa1ae','154b79','stripe'],
 ['어양동 695','LH','e8e9e4','969e9e','b6bcbd','495a57','base'],
 [/포레나/,'FORENA','e6e6e3','434950','545b63','193858','dark'],
 [/데시앙/,'DESIAN','eff0ef','a02638','7c8187','7e2535','block'],
 [/아이파크/,'IPARK','ebeae7','d97749','777c7d','b34d32','stripe']
].map(([key,label,bg,base,extra,ink,design,repeat])=>({key,label,bg:'#'+bg,baseColor:'#'+base,wall:paint(bg),band:paint(base),detail:paint(extra),accent:'#'+ink,design,repeat,photo:true,vertical:label==='RAON'}))
function paintIdentity(b,s){
 if(b[1].includes('글로벌카운티'))return {...s,wall:creamAsh,band:mistBlue,title:'O₂ GRANDE',accent:'#25425a'}
 const gable=({'영등동 682':'dongsin','영등동 822':'grand','부송동 1040-1':'umi'})[b[14]]||(s.eco&&s.num==='102'?'e102':null)
 if(gable){
  const c=ends[gable]
  return {...s,photo:true,gable,wall:c.wall,band:c.base,detail:c.trim}
 }
 if(s.word){s.photo=true;return s}
 let plan=colorPlans.find(t=>typeof t.key==='string'?b[14]===t.key:t.key.test(b[1]))
 if(b[14]==='어양동 621'&&s.num.startsWith('5'))return {...s,...colorPlans[0],design:'base',label:'',band:coolSlate,detail:inkStone,accent:'#313332'}
 if(plan)return {...s,...plan}
 let match=[[/주공/,'LH'],[/자이/,'Xi'],[/제일.*오투|오투그란데/,'O₂ GRANDE'],[/제일/,'제 일'],[/부영/,'부영'],[/우미/,'우미'],[/현대/,'현대'],[/미소드림/,'미소♪드림'],[/힐스테이트/,'HILLSTATE'],[/동아/,'동아'],[/수목토/,'수목토']].find(t=>t[0].test(b[1]))
 if(match){s.title=match[1];s.accent=s.title==='Xi'?'#00626a':'#435462'}
 return s
}
function sidePaint(e,base,H,w,s){
 let put=(u,y,l,h,m,d=.092)=>segmentPanel(e,u*w,base+y*H,l*w,h*H,m,d)
 if(s.repeat||s.design==='base'||s.design==='dark')put(0,0,1,.236,s.band)
 if(s.design==='blue'){
  put(.33,.22,.205,.77,s.detail)
  put(.334,.32,.202,.15,s.band,.127)
  for(let j=0;j<3;j++)put(.33,.505+j*.017,.21,.007,s.wall,.14)
 }else if(s.design==='step'){
  for(let j=0;j<6;j++)put(-.4167+j/6,0,.167,.13+.048*j,j%2?s.band:s.detail)
 }else if(s.design==='block'){
  for(let j=0;j<9;j++)put(-.365+(j%3===1?.15:0),.075+j*.081,.16,.077,j%3?s.band:s.detail)
 }else if(s.design==='stripe'||s.design==='dark'){
  put(.429,.008,.132,.979,s.band)
  put(.318,.01,.048,.758,s.detail)
 }else if(s.design==='ribs'){
  for(let j=-9;j<=9;j++)put(j/20,.24,.005,.75,s.detail)
 }
 for(let i=1;i<H/3;i++)put(0,i*3/H,1,.031/H,sill,.152)
}
function paintWord(g,s,fill,text){
 const {num,label,accent,design}=s
 if(s.lower){text(num,.5,.5,.85,.67,'#fffef8');return}
 if(s.vertical){
  for(let j=0;j<4;j++)text(label[j],.5,.119+j*.154,.55,.134,accent)
 }else if(design==='flower'){
  for(let j=0;j<6;j++){g.save();g.translate(.32,.34);g.rotate(j*PI/3);g.fillStyle=s.baseColor;g.beginPath();g.ellipse(0,-.139,.048,.117,0,0,TAU);g.fill();g.restore()}
  text(num,.758,.27,.466,.23,accent);return
 }else if(label==='동아'){
  for(let j=0;j<3;j++)fill(.16+j*.05,.175+j*.039,.036,.186,j===0?'#aac33e':accent)
  text(label,.599,.326,.553,.226,accent)
 }else{
  if(design==='dark'||label==='하나리움'||label==='KOAROO')fill(.22,.49,.56,.013,s.baseColor)
  text(label,.5,.314,.845,label.length>5?.16:.226,accent)
 }
 text(num,.5,s.vertical?.826:.689,.687,.24,accent)
}

// Measured as proportions of the gable in the reference photographs, not survey distances.
const ends={
 dongsin:{wall:paint('ececeb'),base:paint('75675a'),trim:paint('c8cbd1'),navy:paint('415670'),blue:paint('648aab'),gold:paint('c7a051')},
 grand:{wall:paint('efefeb'),base:paint('96867b'),trim:paint('b0afb1'),navy:paint('424e60'),middle:paint('777780'),taupe:paint('a29991')},
 umi:{wall:paint('f3eee4'),base:paint('c89e86'),trim:paint('e5cfbb'),gold:paint('ddc077')},
 e102:{wall:paint('f3f2f0'),base:paint('ce8750'),trim:paint('626871'),navy:paint('925044')}
}
function customEnd(i,e,base,H,w,s){
 const k=s.gable,c=ends[k]
 const band=(x,y,l,h,m,d=.092)=>segmentPanel(e,x*w,base+y*H,l*w,h*H,m,d)
 const lettering=(x,y,l,h,part)=>board(e,x*w,base+y*H,w*l,H*h,.176,{apt:true,index:i,style:{...s,part}})
 if(k==='dongsin'){
  band(0,0,1,.14,c.base)
  band(.357,.139,.286,.465,c.base)
  band(.357,.602,.286,.398,c.trim)
  band(-.414,.14,.172,.86,c.trim)
  band(.358,.602,.283,.058,c.navy,.106)
  band(.357,.691,.286,.042,c.blue,.106)
  band(.437,.64,.126,.075,c.blue,.11)
  const dot=(x,y)=>[e.x+x*w*e.dx+.12*e.dz,base+y*H,e.z+x*w*e.dz-.12*e.dx]
  tri(dot(.491,.656),dot(.302,.644),dot(.406,.605),c.gold)
  lettering(.356,.284,.211,.303,'latin')
  lettering(-.033,.767,.546,.141,'title')
  lettering(-.035,.066,.453,.069,'lower')
 }else if(k==='grand'){
  band(0,0,1,.143,c.base)
  band(-.402,.143,.196,.857,c.trim)
  band(-.402,.143,.196,.269,c.navy,.105)
  for(let [j,m] of [c.navy,c.middle,c.taupe].entries())band(.158,.143+j*.07,.684,.07,m,.111)
  lettering(.367,.36,.151,.336,'latin')
  lettering(.019,.751,.754,.163,'title')
  lettering(-.008,.066,.432,.069,'lower')
 }else if(k==='umi'){
  band(0,0,1,.205,c.base)
  band(0,.204,.314,.648,c.trim)
  band(-.088,.27,.146,.124,c.gold,.106)
  band(.079,.211,.16,.059,c.base,.106)
  band(0,.676,.314,.079,c.base,.114)
  lettering(0,.671,.532,.176,'title')
  lettering(0,.11,.392,.078,'lower')
 }
 for(let j=1;j<D.buildings[i][5];j++)band(0,j/D.buildings[i][5],1,.035/H,sill,.143)
}
function endText(g,p,text){
 const {num,gable:k,part}=p.style,ink=k==='umi'?'#a16853':'#292d36'
 if(part==='lower'){text(num,.5,.5,.86,.723,'#fbfaf5');return}
 if(part==='latin'){
  const grand=k==='grand'
  g.save();g.translate(.5,.5);g.rotate(Math.PI/2)
  g.fillStyle=grand?'#404552':'#eee9dd'
  g.font=grand?'bold 100px Arial, sans-serif':'100px Georgia, serif'
  g.textAlign='center';g.textBaseline='middle'
  const word=grand?'WOONAM GRAND':'Dongsin'
  g.scale(.95/g.measureText(word).width,.008)
  g.fillText(word,0,0);g.restore();return
 }
 if(k==='e102'){text(num,.5,.49,.84,.598,'#f6f6f3');return}
 const label=k==='grand'?'그랜드타운':k==='umi'?'우  미':'동 신'
 text(label,.5,.225,.935,k==='grand'?.322:.338,ink)
 text(num,.5,.74,k==='umi'?.48:.647,.315,k==='umi'?'#fff9e8':ink)
}

// Only list a building here when there is a record of the particular features seen on it.
// Never infer photographic verification from a shared palette or a similar building name.
const elevationSources={
 '영등동 682':['동신 106·111동','https://sein8046.com/189854009/?bmode=view&idx=14950964',{'106':'상단 동신 표기와 동 번호, 갈색 세로 띠, 영어 글자와 아래쪽 흰 번호','111':'한글 이름과 위아래 동 번호, 파란 무늬와 Dongsin 세로 글자'}],
 '영등동 822':['우남그랜드타운 101동','https://kbland.kr/se/c/10962',{'101':'그랜드타운 글자와 위아래 동 번호, WOONAM GRAND 세로 글자와 하단 띠'}],
 '부송동 1040-1':['부송 우미 102동','https://kbland.kr/se/c/10975',{'102':'위아래 동 번호, 중앙 베이지색 띠와 아래쪽 분홍빛 도색'}],
 '어양동 736':['이편한세상어양 102·104·105동','https://seoultoparis.tistory.com/283',{'102':'상단 회색 바탕의 흰 동 번호와 주황색 측벽'}],
 '어양동 621':['어양주공 401동','',{'401':'측벽 도색'}],
 '부송동 1108':['부영 502동','',{'502':'측벽 도색'}]
}
function apartmentEvidence(b){
 if(b[14]==='영등동 147'&&b[1].endsWith('101동'))return {kind:'individual',label:'101동 사진 대조',note:'제공 사진의 측벽 문양과 동 번호, 항공사진의 옥상 배치'}
 const s=styleFor(b),id=s.num,src=elevationSources[b[14]]
 if((s.ss&&['108','112','110','103'].includes(id))||(s.eco&&['104','105'].includes(id))){
  const date=id==='103'?'2010년 3월':'2024년 5월'
  const item=id==='103'?'발코니와 계단':id==='110'?'측벽의 색 블록':s.ss?'측벽의 띠와 글자':'외벽과 동 번호'
  return {kind:'individual',label:'해당 동 로드뷰 대조',note:date+' 사진에서 '+item+' 확인'}
 }
 if(src&&src[2][id])return {kind:'individual',label:'해당 동 사진 대조',note:src[2][id],url:src[1]}
 if(s.url&&s.seen.includes(id))return {kind:'individual',label:'해당 동 사진 대조',note:s.note,url:s.url}
 if(s.url)return {kind:'shared',label:'단지 사진 참고',note:s.note+' · 다른 동과 세부 배치가 다를 수 있습니다.',url:s.url}
 if(s.photo){
  const from=s.ss?'쌍용 108·110·112동':src&&(!s.num.startsWith('5')||b[14]!=='어양동 621')?src[0]:'단지'
  return {kind:'shared',label:'단지 공통 도색 적용',note:from+' 자료를 참고해 재현했습니다. 이 동의 실제 외벽은 따로 확인하지 못했습니다.'}
 }
 return {kind:'inferred',label:'외관 추정',note:'등록 명칭과 건물 형태를 바탕으로 그렸습니다. 이 동의 사진과 대조하지 못했습니다.'}
}
function apartmentNote(b){
 const ref=apartmentEvidence(b),id=styleFor(b).num
 const noId=b[1].includes('501,512-516동')?'건물 자료에 여러 동이 함께 기재되어 번호를 생략했습니다.':'개별 동 번호를 특정할 수 없어 생략했습니다.'
 const number=id?esc(id)+'동 · '+(b[6]===9?'단지 배치 자료':'건물 명칭')+' 기준':noId
 const more=ref.url?'<a class="sourcePhoto" target="_blank" rel="noopener noreferrer" href="'+esc(ref.url)+'">사진 출처 보기</a>':''
 return '<span class="sourceMark '+ref.kind+'">'+ref.label+'</span><br>'+esc(ref.note)+'<br>'+number+'<br>색조·로고·서체와 세부 위치에는 추정이 포함됩니다.'+more
}
