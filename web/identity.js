// Sign faces are generated locally for each mapped business.
const shopFamilies=[
 [/^(씨유|CU편의점|CU익산|CU영등|CU어양|CU부송|CU$)/,'CU','fffef7','793f9c','cu'],
 [/^(지에스(?:지에스)?(?:GS)?25|GS25|지에스이십오)/,'GS25','ffffff','0075a4','gs'],
 [/^(세븐일레븐|코리아세븐|세븐익산)/,'7 ELEVEN','ffffff','05795a','seven'],
 [/^이마트24/,'emart24','403b39','ffffff','emart'],
 [/^미니스톱/,'MINI STOP','ffe644','165095'],
 [/^스타벅스/,'STARBUCKS','18332d','ffffff','star'],
 [/^(메가엠지씨커피|메가커피|메가MGC)/,'MEGA   MGC COFFEE','ffd52c','492724'],
 [/^컴포즈/,'COMPOSE  COFFEE','ffcc15','232120'],[/^이디야/,'EDIYA  COFFEE','163678','ffffff'],
 [/^빽다방/,'빽다방   PAIK’S COFFEE','ffdd32','1b376b'],[/^투썸/,'A TWOSOME PLACE','2e2828','ffffff','twosome'],
 [/^할리스/,'HOLLYS','9f1128','ffffff'],[/^텐퍼센트/,'TENPERCENT  COFFEE','ecede2','253931'],
 [/^엔제리너스/,'ANGELINUS','372f2a','faf6e5'],[/^더벤티/,'the Venti','532b7e','fff6ef'],
 [/^맘스터치/,'MOM’S TOUCH','1a365c','ffb841'],[/^롯데리아/,'LOTTERIA','b91e2f','fff7f2'],
 [/^버거킹/,'BURGER KING','f8e9cf','bc2c1b','burger'],[/^(서브웨이|써브웨이)/,'SUBWAY','007c3c','ffc627','sub'],
 [/^파리바게/,'PARIS  BAGUETTE','143363','fcf8ed'],[/^뚜레쥬르/,'TOUS les JOURS','143f33','eec899'],
 [/^던킨/,'DUNKIN’','fff9ef','ec6d21'],[/^배스킨|^베스킨/,'baskin robbins','fffafa','e966a5'],
 [/^올리브영|^씨제이올리브영/,'OLIVE YOUNG','222727','f8f8ea','olive'],[/^다이소|^아성다이소/,'다이소','de1c31','ffffff','daiso'],
 [/^비에이치[씨시]|^BHC/,'bhc CHICKEN','ffda38','4c2f27'],[/^비비큐|^BBQ/,'bb.q  CHICKEN','b41926','ffffff'],
 [/^굽네/,'굽네치킨','b12b21','fff3dc'],[/^교촌/,'교촌치킨   Kyochon','392b24','e4b975'],
 [/^푸라닭/,'PURADAK','202220','d9be7b'],[/^네네치킨/,'네네치킨','f5c84a','683c1f'],
 [/^맘스피자/,'맘스피자','315891','f59422'],[/^처갓집/,'처갓집 양념치킨','ba2621','fff2df'],
 [/^멕시카나/,'멕시카나','c91828','fffcda'],[/^페리카나/,'페리카나','c32237','ffedb7'],
 [/^노랑통닭/,'노랑통닭','ffc32e','26251b'],[/^본죽/,'본죽','f0ebdd','792624'],
 [/^피자스쿨/,'PIZZA SCHOOL','faaf28','b82421'],[/^도미노/,'Domino’s Pizza','00668d','ffffff'],
 [/^김밥천국/,'김밥천국','ff731f','ffffff'],[/^홍콩반점/,'홍콩반점 0410','b92621','ffefc3'],
 [/^역전할머니/,'역전할머니맥주','183b36','fbf1d8'],[/^이삭토스트/,'Isaac Toast','ba173b','fffaf3'],
 [/^이마트에브리데이/,'emart everyday','f8b722','453e32'],[/^다비치안경/,'다비치안경','0d5596','fffefa'],
 [/^읍천리382/,'읍천리382','efe9d9','335546'],[/^한솥(?:도시락|$)/,'한솥','ffd032','453229'],
 [/^빽보이피자/,'빽보이피자','cc3025','fff8df'],[/^지코바/,'지코바','f97e32','221a13'],
 [/^명륜진사갈비/,'명륜진사갈비','39241c','edd19c'],[/^청년다방/,'청년다방','ffda37','242221'],
 [/^고봉민김밥/,'고봉민김밥人','482c23','f1e8d4'],[/^워시엔조이/,'WASHENJOY','163358','f2faff'],
 [/^노브랜드버거/,'No Brand Burger','ffbd16','211e1d'],[/^파스쿠찌/,'PASCUCCI','ab1525','fffafa'],
 [/^쥬씨/,'JUICY','ef4d28','ffffff'],[/^요거프레소/,'YOGERPRESSO','48231e','fffafa'],
 [/^배달의민족/,'배달의민족','38b5b0','ffffff'],[/^베스킨라빈스/,'BR','e9689c','ffffff']
].map(([re,label,bg,ink,kind])=>({re,label,bg:'#'+bg,ink:'#'+ink,kind,paint:paint(bg)}))
function shopBrand(id){
 let b=S[id],s=b[0].normalize('NFKC').replace(/[.\s·]/g,'').toUpperCase()
 if(id===1519)return {...shopFamilies[1],kind:'newgs',paint:boardInk}
 return shopFamilies.find(x=>x.re.test(s)&&(!['seven','cu','gs','emart'].includes(x.kind)||b[4]==='편의점'||b[4].includes('슈퍼')))
}
function brandFace(g,f,t,fill,text){
 let {label,bg,ink,kind}=f
 fill(0,0,1,t,bg)
 const say=(s,x,w,h,c=ink,y=.5)=>text(s,x,t*y,w,h*t,c)
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y*t,r*.29,r*t,0,0,TAU);g.fill()}
 if(kind==='cu'){
  for(let s of [0,.72]){fill(s,t*.545,.28,t*.19,'#83bd41');fill(s,t*.768,.28,t*.19,'#733f96')}
  say('C',.431,.16,.82);say('U',.569,.16,.82,'#72ae36')
 }else if(kind==='newgs'){
  fill(0,0,1,t,'#292731')
  for(let x of [.016,.623])fill(x,.24*t,.361,.145*t,'#74caed')
  for(let x of [.016,.974])fill(x,.24*t,.009,.51*t,'#74caed')
  say('GS',.444,.107,.71,'#fff');say('25',.555,.107,.71,'#6bc6e7')
  say('Lifestyle Platform',.174,.258,.201,'#fff',.67)
 }else if(kind==='gs'){
  fill(0,.81*t,1,.19*t,'#00988d');fill(0,0,1,.098*t,'#1e589e')
  say('GS',.392,.224,.69,ink,.46);say('25',.607,.206,.69,'#00a7a8',.46)
 }else if(kind==='seven'){
  for(let [a,c] of [[.06,'#f17d21'],[.34,'#14905e'],[.62,'#d3272d']])fill(0,t*a,1,t*.239,c)
  fill(.362,.014*t,.276,t*.97,'#fffdf7');say('7',.5,.21,.94,'#e24024',.444);say('ELEVEN',.5,.242,.249,ink,.59)
 }else if(kind==='emart'){
  fill(0,t*.885,1,t*.11,'#f1bc1b');say('emart',.426,.46,.653);say('24',.742,.176,.651,'#ffcc32')
 }else if(kind==='sub'){say('SUB',.321,.356,.645);say('WAY',.681,.357,.645,'#ffffff')
 }else if(kind==='daiso'){
  for(let [a,b] of [[0,0],[1,0],[0,1],[2,1],[1,2],[2,2]])dot(.217+a*.052,.31+b*.2,.08,'white')
  say(label,.592,.49,.682)
 }else{
  let shift=0
  if(kind==='star'){dot(.127,.5,.425,'white');dot(.127,.5,.37,'#037354');say('★',.127,.14,.55,'#ffffff');shift=.071}
  if(kind==='burger'){dot(.133,.5,.418,'#f8ac40');fill(.019,.36*t,.225,.282*t,'#ba2b23');shift=.077}
  if(kind==='twosome'){fill(.028,t*.025,.04,t*.94,'#c4152c');shift=.03}
  if(kind==='olive'){dot(.078,.46,.22,'#98be30');dot(.085,.48,.102,'#ee6b34');shift=.065}
  say(label,.5+shift,.918-shift*2,label.length>13?.49:.61)
 }
}

