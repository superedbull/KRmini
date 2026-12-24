// A cadastral key or a name expression identifies each group. Never infer an
// individual photographic match from a shared address or the neighbouring block.
const estatePlans=new Map(),estatePatterns=[]
const estateInks=new Map()
function swatch(code){
 if(!estateInks.has(code))estateInks.set(code,paint(code))
 return estateInks.get(code)
}
function estate(key,name,profile,scheme,mark,src='',numbers='',note=''){
 let [wall,band,detail,foot,top,ink]=scheme.split(' ')
 const data={name,profile,mark,wall:swatch(wall),band:swatch(band),detail:swatch(detail),foot:swatch(foot),top:swatch([top,top,top,'e8efef'].join(' ')),accent:'#'+ink,
  url:src.startsWith('https:')||!src?src:'https://hogangnono.com/apt/'+src,seen:numbers.split(' ').filter(Boolean),note}
 if(typeof key==='string')for(let id of key.split('|'))estatePlans.set(id,data)
 else estatePatterns.push([key,data])
}
const jeilArchive='https://www.jeilapt.com/business/pop_performance.php?boardid=housing&idx='
estate('마동 165','마동주공 1단지','low','efeee7 e4b69e cfa48d 969288 699986 46433f','old','7Ctd3','','연살구색 계단실과 두 짝 창, 옥상 가장자리')
estate('마동 137-1','마동주공 2단지','low','eeeadd d9ceaf a09c90 868783 669582 34383b','old','7Cucf','207','상단의 원형 표식과 207, 어두운 발코니 띠')
estate('마동 153','이지스위트밸리','frame','eeeae0 ac856a c5b291 726960 82a399 6f4c37','이지스위트밸리')
estate('마동 153-1','조공전원맨션','slab','e8e5d9 abb4ab 8f9d96 7a7972 87a391 364b45','전원맨션')
estate('마동 153-82','혜정','low','e9e4dc d2ac87 bf906d 897769 69a182 514035','혜정')
estate('마동 153-83','전원','low','e2e2dc 9eada7 93a9a8 686d6b 659c86 37484e','전원')
estate('마동 30-4','상우맨숀','low','e6e5d8 c39682 a36f59 938478 7a9f8c 594138','상우')
estate(/힐스테이트/,'힐스테이트 익산','hill','eae8e0 544d4c b58271 554f4d 929b99 8e2639','hill','e5Tea','','밝은 창 테두리와 짙은 회갈색 수직면, 적갈색 강조선과 옥상 프레임')
estate(/글로벌카운티/,'오투그란데 글로벌카운티','global','ede9e1 414d60 ab7656 625e60 849a98 213950','o2','dIDfc','','청회색 가로 띠, 저층 석재와 갈색 포인트')
estate('신동 142-111','청솔','low','ece9db 9cb6a1 738e7a 807e71 779377 415841','청솔')
estate('신동 765-23','신동제일','slab','f0ede4 b3bec4 8899a7 716860 7f9c92 334962','jeil')
estate('남중동 537-2','성호','low','eee9dc c5aa88 bc836c 82786c 819c82 534136','성호')
estate('영등동 147','골든캐슬','golden','edeae6 bf9992 b58f8b 7e5551 77998a 66504a','골든캐슬')
estate('영등동 175-4|영등동 178-4|영등동 178-9','노블리안','stone','ecdccd 9e745e c4a184 6a5c53 898f87 543d36','노블리안')
estate('영등동 249','삼성','slab','e0e2dd 90a7b8 b8c3c6 717a7b 728f8e 354d68','삼성')
estate('영등동 255','라인','slab','e6e8e6 778eae c0c6c6 677984 859f93 284c6d','라인')
estate('영등동 254-50','라인 2차','frame','eeede6 74a5b1 b6c9c6 73797e 739b8d 265577','라인')
estate('영등동 255-6','영등주공 2단지','low','e8e8de cbb297 b28e76 80776e 79947b 3f4d58','old')
estate('영등동 530-1','영등주공 1단지','low','e9e9e0 bfbcb6 777e7b 746c61 6c9981 3b4349','old','7DSa9/0/3/review','','옛 5층 건물 사진의 흰 벽과 검은 창틀, 돌출 발코니')
estate('영등동 256-8','수정','low','ebeae1 b2c3c6 96a4ae 747976 87a586 3c5263','수정')
estate('영등동 266-3','유원영등 소라','slab','eeece3 81abae acbfbc 697476 809e8b 315068','소라')
estate('영등동 529-2','영등현대','slab','ebe8e1 a3bcb7 c1c3ac 717a78 88a59d 3a4642','현대')
estate('영등동 682','영등동신','dongsin','ececeb 75675a c8cbd1 75675a 849d95 34393e','동신')
estate('영등동 714-1','신일','shinil','efeee9 958a78 c3c1b9 6a6864 8a9d94 373634','신  일','7DMb4','101 103','상단 신일, 동 번호와 잎사귀 띠, 회색 기단')
estate('영등동 763','제일 2차 2단지','jeil3','f2f0e7 76a4aa b9cac5 718486 79a197 293e50','jeil','7DZ0f','302','Jeil과 빨간 점, 작은 청록 타일')
estate('영등동 767-8','제일 2차 1단지','jeil2','ebebea b49959 c2c3bf 636567 81a197 293f55','jeil','7DZ0f','202','Jeil의 붉은 점, 황토색 원형 도안, 아래쪽 흰 번호')
estate('영등동 768-1','제일 1차','slab','e8e8e4 97a8b3 bdcbcb 6d767c 9dafaf 32475e','jeil')
estate('영등동 771-2','비사벌','bisa','efefe9 989c9e bed0cd 696b68 89a49a 42494d','비사벌','7DMb4','101','배경의 회색 띠와 흰색 101')
estate('영등동 771-3','영등우미','lynn','eeece4 d7a482 e8c5aa 606362 87a08a 393433','lynn','7DMb4','104','붉은 초승달과 Lynn, 살구색 잎 무늬와 하단 번호')
estate('영등동 772','영등우남','blue','ebeeea 235696 577cab 586878 7e9e9c 1d4882','우 남')
estate('영등동 774','만도 사원아파트','slab','eeebe2 77959d b3b5aa 6f7271 799487 3e5869','만도')
estate('영등동 800','우남샘물타운','spring','f0eee6 a3bac7 cdb993 78736a 86a799 3d4b52','우남 샘물타운','https://wonsns.com/content/viewdata_pop.php?idx=1401432','','흰 세로 기둥과 푸른 발코니 띠, 창문 배열')
estate('영등동 810','제일 4차','jeil4','efefe8 d6a047 aab8b6 697678 759f94 373a3b','jeil4',jeilArchive+'76','602 604','옛 제일 표식, 602동의 청록 산 모양과 604동의 마름모')
estate('영등동 815','영등부영','booyoung','e7e5dc 967460 96a394 746960 86a191 4a5542','부 영')
estate('영등동 821','제일 3차','jeil5','f1eee7 d39948 b89368 7a6b60 c4c9c1 66442d','제 일',jeilArchive+'74','','창 밑 황토색 띠, 옥색 테두리와 흰 옥탑')
estate('영등동 822','우남그랜드타운','grand','efefeb 96867b b0afb1 96867b 869e97 424e60','그랜드타운')
estate('어양동 65-58','아띠안 타운빌리지','stone','eee5d6 a28369 847469 615755 808c8a 594635','아띠안')
estate('어양동 84','어양우미','block','efece1 83b9ad bfceca 766c64 709a92 33487c','우 미')
estate('어양동 414','동도미소드림 1단지','frame','eeede8 b59f7d c8bd9d 817665 769f9b 645035','미소드림')
estate('어양동 418','동도미소드림 2단지','block','eeeee8 9eaf56 bebfb8 676c58 85a494 586a33','미소드림')
estate('어양동 493-7','어양현대','hyundai','f1f0eb b24137 50a9ae 92867e 7da98d 323635','hyundai','7Ed82','102','빨간 사각형의 흰 I와 現代, 청록·분홍·황토색 계단형 무늬')
estate('어양동 511-16','동남로얄','low','ebe9e6 ca8c58 b4764d 898587 689f83 353739','동남로얄','https://map.kakao.com/?panoid=1110509242&pan=320','','2019년 6월 사진의 주황색 계단실과 흰색 띠')
estate('어양동 606-1','쌍용','ss','eeeae0 cba363 af6348 8b6452 599955 394443','ss')
estate('어양동 621','어양주공 4단지','lh4','ecece7 98a9b4 b8c7c9 777f82 7d9b88 34434f','lh')
estate(/어양주공 5단지/,'어양주공 5단지','lh5','e9ebea 6b797d abb3b1 556265 7e9e90 343839','digits')
estate('어양동 652-1','어양부영 1차','block','edeee8 c9a975 bba785 796e5b 779c93 464345','부 영')
estate('어양동 653-1','어양부영 2차','stripe','e9e8df afbbb5 ccd3c8 697574 7f9b88 48545c','부 영')
estate('어양동 689','어양주공 8단지','lh8','efece2 508e98 cfab7d 828075 708f87 303d45','lh','https://s3-ap-northeast-1.amazonaws.com/zigbang/BigData/19783/e4a05f8d6503560655f395af2b74e4541e60e868.jpg','803 804','803동 LH, 804동 번호와 양옆 청록·황토색 블록')
estate('어양동 691','어양주공 7단지','frame','eeede4 b39f78 99b1b2 6d7678 6c9786 333e45','lh')
estate('어양동 695','어양주공 6단지','lh6','eaebe6 9a9389 bfc2be 70726e 81998b 42514f','lh','https://kbland.kr/se/c/22662','','회백색 계단실, 회갈색 벽기둥과 회녹색 베란다 유리')
estate('어양동 709','익산자이','xi','efefed cdb99c 969ca2 635e58 789e99 15656c','xi')
estate('어양동 728','엘드수목토','eld','f0eee4 cbb174 a7a8a2 625549 758984 353733','digits','7Ea58','102','위·아래 102와 식물 무늬, 반원형 처마와 금색 발코니')
estate('어양동 736','e편한세상 어양','eco','f3f2f0 ce8750 626871 535456 91a8a7 34393e','digits')
estate('어양동 742','제일오투그란데 에버','o2','e8e9e5 5e707e bca285 64666a 889996 25425a','o2')
estate('어양동 748','어양센트럴파크','central','eeeae2 605c59 be9366 4b5053 79928b 514032','CENTRAL PARK')
estate(/어양3차/,'어양 3차 제일오투그란데','o2','f0efe9 6b7b83 b38965 5b6166 7b9793 27445d','o2')
estate('부송동 216-2','부송우남','frame','ece9e1 b79e75 a1b3bc 766c62 7d9a96 324666','우 남')
estate('부송동 216-6','부송 오투그란데','o2','edece9 6f8b9d c4996d 645e58 8aa3a1 20445e','o2')
estate('부송동 231-4','동아 1차','stripe','ecece6 91a99d aebc7e 687871 759b93 395949','donga')
estate('부송동 231-26','동아 2차','donga','efeee8 a8c449 b7b1a1 726b64 789c91 303a33','donga','7Elc0','202','초록 바람개비와 동아, 회색 곡선과 DONG-A 세로 글자')
estate('부송동 236-4','광전자 사원아파트','low','e6e4db bea898 9c8175 817972 7f998b 524238','광전자')
estate('부송동 236-9','부송 S-PARK','stone','e2dfd9 746862 ac9982 53514f 879191 3d4247','S-PARK')
estate('부송동 242-12','오페라 하우스','frame','eeeadd b6a992 87a7aa 6a6360 85968b 514434','오페라하우스')
estate('부송동 669','리젠시빌','frame','f2efe5 b28f69 a5b9b7 777873 879e95 664933','리젠시빌')
estate('부송동 1038','부송동신','base','efebdd 8a4843 b38675 8a4843 809f8b 6e3934','동 신')
estate('부송동 1038-1','부송삼성','samsung','efece4 c4c4c1 8b8e90 656768 83998e 242a2f','samsung','https://s3.ap-northeast-2.amazonaws.com/com.hogangnono.upload/image/original/apt/7Eu12/20240419114202_5hUUuP2PW0kaN2j6vx','101','기울어진 파란 타원과 SAMSUNG, 아이보리·회색 분할')
estate('부송동 1040','푸른솔','sol','eeefeb 527c80 b4c3c9 737e80 779c8e 364444','sol','https://woori3876.com/sub3_2/?bmode=view&idx=154130391','105','두 칸 표식과 검은 105, 세로선')
estate('부송동 1040-1','부송우미','umi','f3eee4 c89e86 e5cfbb c89e86 869e8a a16853','우 미')
estate('부송동 1069','부송주공 1단지','slab','eaeae3 90aeb6 bdbdb1 757b79 7ba08c 38525b','lh')
estate('부송동 1071','부송주공 3단지','block','efede5 c09b70 99aeaa 767368 7e9d91 373b38','lh')
estate('부송동 1075','아름드리','rose','f2efe5 854250 c38083 75706b 859e8c 333235','아름드리','7Ejc5','1 3 6','아름드리 표기, 장밋빛 띠와 자주색 바탕 흰 동 번호')
estate('부송동 1084-1','제일 까치샘','jeil8','eeeadd b39c6e 8ea9af 716858 7b9b91 41413f','제일 까치샘')
estate('부송동 1102','포레나 익산부송','fore','eceff1 254467 576679 454f5f 778692 ffffff','fore','https://www.forena.co.kr/community/gallery/view?strNo=1576041515970','102','남색 모서리와 세로 FORENA, 하단 번호, 경사진 옥탑')
estate('부송동 1108','부송부영','booyoung','eeeae2 bdb8aa dba148 726a61 899992 443f39','booyoung')
estate('부송동 1120','부송제일','jeil7','f2efe6 9eb8c4 c3c4bf 948d7d 7da697 303033','제  일','7Er87','701','제일과 위아래 701, 하늘색·노란색 가장자리')
estate('부송동 1198','부송주공 9단지','lh9','efeee6 b59877 a4b5be 777979 7b9d96 374454','lh')
estate('부송동 1205','부송 송백마을','song','e9ecea 76a2b6 c1c8ca 666e74 756e65 2c4652','송백마을')
estate('부송동 1210','하나리움','ribs','efece2 cbac78 b0aaa2 796857 849991 675235','하나리움')
estate('부송동 1215','코아루디펠리체','ko','efede9 e7d3b5 bca084 857667 8c9e99 383638','ko','b7B7c','101','베이지색 측벽과 흰 세로선, 코아루 마크와 계단실의 가는 창')
estate(/데시앙/,'익산 부송 데시앙','des','f1f0ec 646260 968a78 595854 839691 573e3b','des','gfYa4','','흰 격자형 창과 회갈색 창열, 회색 기단과 옥상 테두리')
estate(/아이파크/,'부송 아이파크','ipark','ebeae7 65686c b86954 55595b 859b96 443f42','ipark')
estate(/라온프라이빗1/,'부송 라온프라이빗 1단지','raon','efeae3 a3795b c7b092 71675f 8f9f97 333437','raon','b7M60','101','세로 RAON 글자, 갈색·베이지색 타일과 하단 101')
estate(/라온프라이빗2/,'부송 라온프라이빗 2단지','raon','efeae3 a3795b c7b092 71675f 8f9f97 333437','raon')
estate(/영무예다음/,'부송 영무예다음','frame','f1eee6 656b70 b48d64 645f59 819892 584536','영무예다음')
estate('영등동 538-301','위너스빌','stone','e8e4d8 9d816c c1af9b 564f4f 84908f 51413d','위너스빌')
estate('영등동 766-10','파인빌딩','stone','e7e6e1 898780 a4907e 605850 819693 454849','파인빌딩')
estate('영등동 227-10|영등동 252-9|영등동 544-1|영등동 759-6|부송동 231-62|부송동 231-64|부송동 231-70|부송동 231-71','공동주택','plain','e6e4dd b8b3aa a39e93 74716c 78978c 3d4242','digits')
function elevation(b,s){
 if(typeof SOUTH!=='undefined'&&southEstates.has(b)){
  let r=southEstates.get(b)
  const modern=['xiPark','happy','progress','westV','westPanel','westCorner'].includes(r.profile)
  return {...s,...r,tower:modern,newer:modern,low:b[5]<=5,design:null,repeat:false,vertical:false,photo:!!r.url,seen:[],gable:null}
 }
 const q=estatePatterns.find(([re])=>re.test(b[1]))?.[1]||estatePlans.get(b[14])
 if(!q)return {...s,name:s.title||b[14],foot:veil,detail:s.band,profile:'plain',mark:s.title||'digits',seen:[]}
 let r={...s,...q,photo:!!q.url||!!s.photo,design:null,repeat:false,vertical:false}
 if(q.profile==='plain')r.name=b[14]
 if(q.profile==='grand'&&s.num==='106')Object.assign(r,{gable:null,profile:'olive',band:swatch('9eaa61'),detail:swatch('75906f'),accent:'#304e6f',url:'https://hogangnono.com/apt/7DW53',seen:['106'],note:'그랜드타운과 106, 올리브색 띠와 초록색 사각형'})
 if(q.profile==='lh8'&&s.num==='804')r.mark='digits'
 if(s.eco)r.band=swatch(['c87845','b86643','697884'][(+s.num)%3])
 if(['ipark','ribs','lh5'].includes(r.profile)||r.profile==='raon'&&s.num.startsWith('2'))r.photo=false
 r.tower=['hill','des','fore','central','ipark','global','eco','o2'].includes(r.profile)
 r.low=b[5]<=5
 return r
}
function bayPaint(s,col,bays,front){
 let j=col%6,{profile:p,band:B,wall:W,detail:D}=s
 if(p==='westPanel')return j===0||j===3?D:j===2?B:W
 if(p==='westV')return j===1?D:j===4?B:W
 if(p==='westCorner')return j===0?B:j===5?D:W
 if(p==='xiPark')return j===0||j===4?B:j===1?D:W
 if(p==='progress')return j===1||j===2?D:W
 if(p==='happy')return col===0||col===bays-1?B:j===3?D:W
 if(p==='golden')return j===2?D:W
 if(p==='ss')return front&&j%3!==1?D:W
 if(p==='eld')return front&&j%3===1?B:W
 if(p==='fore')return j===1||j===4?swatch('535d70'):swatch('8794a2')
 if(p==='des')return j>=3?j===4?B:D:W
 if(p==='hill')return j===1?D:j===3||j===4?B:W
 if(p==='global')return col===0&&bays>3?B:col===bays-1&&!front?D:W
 if(p==='ipark')return col===0||col===bays-1||j===3?B:j===4?D:W
 if(p==='eco')return j<2&&bays>=3?B:W
 if(p==='dongsin')return front&&(j===2||j===3)?inkStone:W
 if(p==='grand')return front&&(j===1||j===2)?ends.grand.navy:W
 if(p==='umi')return front&&col%5===1?D:W
 if(p==='samsung'&&j===2)return inkStone
 if(['spring','donga','jeil2','jeil5','lh6','lh8','lh9'].includes(p))return j===2?D:W
 if(p==='low')return !front&&j%3===1?B:W
 if(p==='hyundai')return j===1?D:W
 if(p==='raon')return j===2||j===4?D:W
 return j===2?B:j===3&&!front?D:W
}
function plinth(s,H,pitch){
 return min(H*.32,s.low?.84:s.profile==='umi'?H*.205:s.profile==='rose'?3*pitch:s.profile==='fore'?pitch*5:s.tower?pitch*3:pitch*2)
}
function endFinish(e,base,H,w,s,levels){
 const {band:B,detail:D,foot:F,wall:W,profile:p}=s
 const tile=(x,y,l,h,m,d=.106)=>segmentPanel(e,(.5-x-l/2)*w,base+y*H,l*w,h*H,m,d)
 const full=(v,h,c,d=.083)=>tile(0,v,1,h,c,d)
 if(['xiPark','happy','progress'].includes(p)){
  const xi=p==='xiPark',lh=p==='happy'
  full(0,1,W)
  tile(0,0,xi?.26:.13,1,xi?D:B)
  tile(xi?.27:.15,0,xi?.058:.042,1,xi?B:D)
  tile(.935,0,.065,1,B)
  full(0,lh?.10:.06,F,.137)
  for(let j=1;j<levels;j++)tile(.35,j/levels,.57,.045/H,sill,.143)
  if(xi)normalStrip(e,0,base+H-.14,w,.95,.48,W,-.32)
  return
 }
 if(p==='golden'){
  full(0,.25,F);full(.25,.6,W)
  tile(.12,.25,.728,.523,B,.114);tile(.791,.25,.085,.523,F,.126)
  for(let j=0;j<15;j++)tile(.12+j*.045,.08,.006,.31,D,.134)
  return
 }
 const seams=(count=levels,m=sill)=>{for(let j=1;j<count;j++)full(j/count,.038/H,m,.141)}
 if(p==='fore'){
  full(0,1,B);normalStrip(e,0,base+H-.06,w,5.87,.88,B,-.84)
  glow=.42;normalStrip(e,0,base+H+5.64,w,.186,.91,cream,-.83);glow=0
  for(let j=3;j<levels-1;j++)for(let a of [.123,.811])tile(a,(j+.19)/levels,.066,.42/levels,inkStone)
  seams(levels,steel);return
 }
 if(p==='ko'){full(0,1,B);tile(.67,0,.126,1,white);tile(.796,0,.204,1,D);seams(levels*3,swatch('b3a491'));return}
 if(p==='raon'){
  for(let r=0;r<levels;r++)for(let j=0;j<5;j++){
   if(r/levels>.49&&r/levels<.768)continue
   let c=[B,swatch('b69375'),D,swatch('deccb2'),swatch('e3d7c6')][clamp(floor(r*.27+hashUnit(r*19+j*7)*2.2-1.07),0,4)]
   tile(.112+j*.155,r/levels,.155,1/levels,c)
  }
  full(0,.102,F,.129);seams(levels*2);return
 }
 if(p==='low'||p==='plain'){
  if(s.mark==='old')for(let j=1;j<32;j++)tile(j/32,0,.0035,1,frostTrim)
  else for(let x of [.01,.835])tile(x,0,.155,1,B)
  full(0,.117,F,.123)
 }else if(p==='samsung'){tile(.405,0,.51,1,B);tile(.915,0,.085,1,D)}
 else if(p==='rose'){
  full(0,.20,F);full(.20,.073,B);full(.273,.067,D)
  for(let j=0;j<10;j++)tile(.84,.34+j*.066,.133,.066,j===7?B:j===8||j===5?D:swatch('e1d4be'))
 }else if(p==='shinil'){
  full(0,.2,F);full(.2,.134,D);full(.603,.113,B);tile(.17,.716,.665,.284,swatch('e2e0db'))
  for(let j=0;j<11;j++)for(let x of [.016,.844])tile(x+.013*j,.334,.003,.666,sill)
 }else if(p==='lynn'){full(0,.195,F);full(.195,.29,B);tile(.05,.485,.106,.515,D)}
 else if(p==='bisa'){full(0,.197,F);full(.672,.121,B);tile(.15,.20,.095,.472,D)}
 else if(p==='hyundai'){
  for(let x of [0,.8])tile(x,.95,.2,.05,B)
  for(let j=0;j<9;j++)tile(.49+.088*(j%4),.034+j*.077,.164,.077,[D,swatch('94bcd5'),swatch('e8b6ac'),ochre][j%4])
 }else if(p==='lh8'||p==='jeil7'){
  for(let a of [0,1])for(let j=0;j<7;j++){
   let c=p==='lh8'?[B,swatch('425d74'),D,silverPaint]:[B,D,ochre,swatch('e9b574'),mistBlue]
   tile(a?.838:.035,.018+j*.132+a*.041,.128,.127,c[(j+a*2)%c.length])
  }
 }else if(p==='eld'){
  full(0,.072,F);full(.913,.017,inkStone)
  for(let x of [.014,.76])tile(x,.073,.226,.84,swatch('d9d9d2'))
  for(let j=1;j<=4;j++)tile(j/5-.056,.938,.113,.043,D)
 }else if(p==='sol'||p==='ribs'){
  for(let j=0;j<21;j++)tile(.07+.043*j,0,.008,p==='sol'?.65:.995,sill)
  if(p==='sol')for(let j=0;j<5;j++)for(let a of [0,1])tile((a?.765:.21)+(j%2)*.035,j*.123,.055,.122,a?D:B,.117)
  full(0,.1,F,.127)
 }else if(p==='olive'){
  tile(.081,0,.152,1,B);for(let j=0;j<7;j++)tile(.25+.089*(j%3),.117+j*.066,.122,.066,j%2?D:B)
 }else if(p==='donga'){tile(.03,0,.07,1,D);tile(.10,0,.8,.614,swatch('dcddd9'))}
 else if(p==='jeil2'){full(0,.19,F);tile(.07,.19,.083,.81,D)}
 else if(p==='jeil3'){for(let j=0;j<4;j++)tile(.116+j*.11,.45+j*.033,.098,.033,j%2?D:B)}
 else if(p==='jeil4'){full(0,.13,D)}
 else if(['blue','block','stripe','base'].includes(p)){sidePaint(e,base,H,w,{...s,design:p,repeat:p==='base'});return}
 else if(p==='booyoung'){
  for(let j=0;j<8;j++)tile(.17+(j%2)*.11,.09+j*.072,.124,.072,j%2?D:B)
  tile(.807,.02,.14,.64,B)
 }else if(s.tower){
  for(let x of [0,.908])tile(x,0,.092,1,p==='des'?frostTrim:D)
  if(p==='eco'){tile(.102,0,.647,.795,B)}
  else if(p!=='des'){tile(.12,0,.208,.795,B);tile(.34,0,.04,.795,D)}
  if(p==='global')for(let y of [.235,.66,.91])full(y,.063,B,.122)
  full(0,min(.21,3/levels),F,.131)
 }else{tile(.803,0,.162,1,B);tile(.753,0,.05,.68,D);full(0,.133,F,.128)}
 seams()
}
function addressArt(i,e,base,H,s,fallback){
 let p=s.profile,mark=s.mark,w=e.l,at=fallback?.61:.196
 const sign=(x,y,l,h,role='primary',ink=s.accent)=>{
  if(h>.22&&l>.4)board(e,(.5-x)*w,base+y*H-h*.5,min(w*.95,l),h,at,{apt:true,index:i,style:{...s,role,accent:ink}})
 }
 const lower=(y=.070,ink='#fbfbf7')=>{if(s.num)sign(.5,y,min(w*.52,4.8),min(2.95,H*.085),'lower',ink)}
 if(p==='golden'){
  sign(.51,.873,w*.66,H*.159)
  sign(.466,.558,w*.66,H*.435,'petals')
  return
 }
 if(mark==='fore'){sign(.5,.848,min(w*.48,5),H*.181);lower(.167);return}
 if(mark==='raon'){sign(.6,.665,w*.294,H*.213);lower(.147);return}
 if(mark==='ss'){sign(.50,.79,w*.78,H*.25);sign(.5,.39,w*.56,H*.265,'lower','#393932');return}
 if(mark==='old'){sign(.5,.861,w*.44,H*.24);return}
 if(p==='eld'){
  for(let x of [.127,.873])sign(x,.49,w*.219,H*.835,'vine')
  sign(.5,.733,w*.405,min(3.5,H*.13));lower(.145,'#393733');return
 }
 if(p==='global'){sign(.5,.807,min(w*.62,6.25),min(H*.18,7.65));return}
 let shift=['hill','ipark','o2'].includes(p)
 let cx=shift?.618:p==='ko'?.34:p==='rose'?.463:p==='blue'?.366:p==='olive'?.578:p==='samsung'?.524:.50
 let cy=p==='shinil'?.808:p==='bisa'?.734:p==='ko'?.786:p==='jeil4'?.782:p==='eco'?.888:.816
 let sh=min(H*.278,s.tower?8.1:7.6),sw=min(w*(shift?.547:p==='ko'?.605:p==='blue'?.622:.736),s.tower?8.3:7.4)
 if(mark==='digits'){sh=min(4.18,H*.185);sw=min(w*.55,5.8)}
 if(p==='bisa'){sh=H*.105;sw=w*.54}
 if(p==='shinil')sh=min(H*.173,6.48)
 if(p==='jeil4')sh=min(H*.33,11.2)
 sign(cx,cy,sw,sh)
 if(['rose','base','jeil2','shinil','lynn','lh4'].includes(p))lower(p==='rose'?.235:p==='lh4'?.177:.082)
 if(p==='jeil7')lower(.141,'#383638')
 if(p==='shinil')sign(.5,.657,w*.92,H*.104,'leaves')
 if(p==='lynn')sign(.5,.34,w*.73,H*.266,'leaves')
 if(p==='jeil2')sign(.5,.441,w*.74,H*.337,'spiral')
 if(p==='jeil4'&&s.num==='604')sign(.5,.508,w*.72,H*.17,'kite')
 if(p==='donga')sign(.50,.399,w*.99,H*.548,'swoop')
}
function residenceArt(g,p,fill,text){
 const {num:n,role,mark:m,profile:k,accent:ink}=p.style
 if(k==='golden'){
  g.clearRect(0,0,1,1)
  if(role==='petals'){
   for(let [a,b,color] of [[.36,.22,'#e0d4be'],[.68,.43,'#cfabb0'],[.32,.71,'#ead9c0'],[.64,.94,'#e5c7c2']]){
    g.fillStyle=color;g.strokeStyle='#987560';g.lineWidth=.012
    g.beginPath();g.moveTo(a-.46,b+.04);g.bezierCurveTo(a-.22,b-.25,a+.36,b-.25,a+.46,b);g.bezierCurveTo(a+.04,b+.215,a-.26,b-.10,a-.46,b+.04);g.fill();g.stroke()
    g.beginPath();g.ellipse(a,b,.19,.047,.25,0,TAU);g.stroke()
   }
  }else{
   g.strokeStyle=ink;g.lineWidth=.017;g.beginPath();g.moveTo(.38,.22);g.lineTo(.38,.065);g.lineTo(.45,.13);g.lineTo(.50,.045);g.lineTo(.55,.13);g.lineTo(.62,.065);g.lineTo(.62,.22);g.closePath();g.stroke()
   text('골 든 캐 슬',.5,.422,.92,.271,ink)
   text(n,.5,.772,.52,.282,ink)
  }
  return
 }
 const num=n&&k==='rose'?n+'동':n
 const dot=(x,y,w,h,c,a=0)=>{g.beginPath();g.ellipse(x,y,w,h,a,0,TAU);g.fillStyle=c;g.fill()}
 const shape=(c,...a)=>{g.beginPath();g.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);g.closePath();g.fillStyle=c;g.fill()}
 const line=(path,c,t)=>{g.lineWidth=t;g.strokeStyle=c;g.stroke(new Path2D(path))}
 function type(t,x,y,w,h,c,font='bold 100px Arial,sans-serif',a=0){
  if(!t)return
  g.save();g.translate(x,y);g.rotate(a);g.fillStyle=c;g.font=font;g.textAlign='center';g.textBaseline='middle'
  g.scale(w/g.measureText(t).width,h/72);g.fillText(t,0,0);g.restore()
 }
 const number=(y=.763,l=.656,h=.201,c=ink)=>{if(num&&/^\d+$/.test(num))type(num,.5,y,min(l,h*p.h/p.w*num.length*.848),h,c);else text(num,.5,y,l,h,c)}
 if(role==='lower'||m==='digits'&&role==='primary'){number(.49,.86,.548);return}
 if(m==='ss'){text('쌍용',.50,.5,.77,.435,ink);return}
 if(role==='vine'){
  for(let j=0;j<11;j++){
   g.save();g.translate(.5,(j+.5)/11);g.scale(.82,.082)
   for(let i=0;i<8;i++){g.rotate(PI/4);dot(0,.298,.052,.164,'#a8aaa3');dot(0,.29,.025,.127,'#edece5')}
   dot(0,0,.097,.097,'#a7a7a0');dot(0,0,.056,.056,'#ededdf');g.restore()
  }return
 }
 if(role==='leaves'){
  for(let j=0;j<9;j++){let x=.09+j*.102,y=.13+.135*((j+1)%3)
   line('M.52 1 Q.51 .66 '+x+' '+y,'#ede8da',.009);dot(x,y,.027,.11,j%2?'#f8f3e6':'#dfba74',x-.48)
  }return
 }
 if(role==='spiral'){
  for(let [x,y,r,c] of [[.33,.34,.265,'#b39552'],[.686,.63,.222,'#a2a395'],[.212,.79,.113,'#cdb67a']]){
   dot(x,y,r,r*.64,c);g.beginPath();for(let j=0;j<150;j++){let a=j*.101;g.lineTo(x+cos(a)*j*r/170,y+sin(a)*j*r/262)}g.lineWidth=.011;g.strokeStyle='#faf6ed';g.stroke()
  }return
 }
 if(role==='kite'){
  line('M.04 .32 L.25 .06 L.45 .35 L.26 .58 Z','#d7a347',.048)
  for(let j=0;j<6;j++)dot(.32+.1*j,.49+j*.071,.019,.066,j%2?'#ba5240':'#79818b',-.69)
  return
 }
 if(role==='swoop'){
  line('M0 .05 Q.33 .23 .72 .21 Q.79 .02 1 .05','#abaea8',.021)
  type('D O N G - A',.19,.494,.45,.087,'#8e968d','100px Arial',PI/2)
  dot(.662,.83,.184,.06,'#9db548',-.58);dot(.47,.854,.123,.045,'#84a047',.47);return
 }
 const red='#af2539'
 if(m==='fore'){type('F O R E N A',.49,.50,.964,.392,'#f7faff','600 100px Arial',PI/2);return}
 if(m==='raon'){for(let i=0;i<4;i++)type('RAON'[i],.5,.117+i*.231,.533,.164,ink);return}
 if(m==='old'){
  dot(.5,.244,.173,.173,'#92b6c5');dot(.5,.242,.153,.15,'#ece8de')
  shape('#8daec2',.37,.227,.50,.134,.63,.227,.63,.278,.495,.187,.37,.278)
  fill(.418,.23,.045,.11,'#8daec2');fill(.531,.23,.045,.11,'#8daec2');number(.71,.85,.306);return
 }
 if(k==='bisa'){number(.5,.75,.586,'#ffffff');return}
 if(m==='ko'){
  for(let j=0;j<5;j++)shape(['#2098a4','#3e669a','#92bb40','#2361a2','#203e82'][j],.11+j*.153,.211-j*.023,.27+j*.153,.191-j*.023,.24+j*.153,.232,.14+j*.153,.232)
  shape('#09aaaa',.82,.226,.916,.091,.894,.445)
  type('KOAROO',.459,.344,.823,.178,ink,'bold 100px Georgia,serif')
  text('코 아 루',.473,.527,.359,.087,ink)
 }else if(m==='samsung'){
  dot(.5,.295,.463,.161,'#1b4093',-.173);type('SAMSUNG',.50,.293,.776,.129,'white','900 100px Arial')
 }else if(m==='sol'){
  fill(.176,.04,.384,.306,'#416b72');fill(.567,.04,.258,.306,'#94acb7')
  text('푸른',.366,.20,.338,.141,'#fafafa');text('솔',.697,.20,.175,.15,'white')
 }else if(m==='xi'){
  g.lineCap='round'
  line('M.19 .099 C.32 -.01 .424 .116 .52 .347 C.587 .512 .704 .538 .812 .463',ink,.043)
  line('M.242 .473 C.41 .44 .486 .102 .639 .086 Q.714 .084 .739 .131',ink,.048)
  line('M.689 .264 Q.635 .466 .786 .372',ink,.04);dot(.713,.183,.032,.031,ink)
 }else if(m==='lh'){
  type('LH',.462,.311,.43,.284,'#1465a1','900 100px Arial')
  dot(.671,.123,.049,.045,'#f5b829');dot(.773,.17,.056,.056,'#8cc43f')
 }else if(m==='hyundai'){
  fill(.387,.038,.226,.204,'#c42d2c');fill(.478,.062,.044,.158,'#fff')
  type('現代',.5,.422,.513,.191,'#202122','bold 100px "Malgun Gothic",serif')
 }else if(m==='lynn'){
  dot(.414,.243,.146,.134,red);dot(.45,.204,.137,.125,'#efeee9')
  type('Lynn',.509,.381,.716,.219,ink,'italic bold 100px Georgia,serif');text('우미',.642,.134,.232,.094,ink)
 }else if(m==='donga'){
  g.save();g.translate(.213,.266)
  for(let j=0;j<4;j++){g.rotate(PI/2);dot(.065,-.045,.047,.088,j%2?'#779f39':'#397c40',.59)}g.restore()
  type('DONG AH',.217,.455,.258,.044,ink);text('동아',.626,.306,.51,.259,ink)
 }else if(m==='jeil'){
  type('Jeıl',.49,.324,.73,.251,ink,'italic bold 100px Georgia,serif');dot(.605,.133,.036,.035,'#bf2829')
 }else if(m==='jeil4'){
  shape('#305580',.296,.065,.607,.065,.531,.224,.221,.224)
  line('M.700 .068 L.614 .197 Q.543 .277 .46 .201','#c52e36',.066)
  text('제일',.5,.372,.66,.177,ink)
  if(n==='602'){shape('#247d78',.175,.635,.387,.478,.519,.574,.594,.503,.823,.641);number(.823);return}
 }else if(m==='hill'){
  for(let i=0;i<3;i++){g.save();g.translate(.381+i*.114,.237);g.rotate(-.22);fill(-.041,-.154,.082,.308,red);g.restore()}
  fill(.366,.206,.277,.06,red);type('H I L L S T A T E',.5,.491,.876,.096,red)
 }else if(m==='des'){
  line('M.391 .054 L.611 .054 L.611 .265 L.391 .265 Z',red,.032);shape(red,.414,.246,.54,.133,.589,.246)
  type('D E S I A N',.5,.419,.863,.126,'#393739')
 }else if(m==='ipark'){
  fill(.064,.17,.079,.267,'#cf4428');type('PARK',.559,.31,.741,.258,'#403936')
 }else if(m==='o2'){
  type('O',.392,.224,.252,.25,'#173c60','100px Georgia,serif');type('2',.554,.295,.139,.134,'#a97939')
  type('G R A N D E',.5,.477,.852,.109,ink,'bold 100px Georgia,serif')
 }else if(m==='booyoung'){
  fill(.326,.046,.348,.219,'#c68636')
  for(let j of [-1,1]){g.save();g.translate(.5,.19);g.scale(j,1);g.fillStyle='white';g.fill(new Path2D('M0 0 Q.04 -.027 .075 -.08 L.153 -.08 Q.09 .035 0 0'));g.restore()}
  type('Booyoung',.5,.434,.855,.15,ink)
 }else text(m,.5,.295,.93,m.length>5?.158:.234,ink)
 number(k==='rose'?.704:.778,.731,k==='shinil'?.257:.202,k==='hill'?'#363639':ink)
}
function residenceCrown(e,y,s,front){
 const k=s.profile,w=e.l
 if(k==='fore'&&!e.sail)return
 if(k==='fore'){
  const pt=(u,h,d)=>[e.x+u*e.dx+d*e.dz,y+h,e.z+u*e.dz-d*e.dx],x=w*.5
  const left=e.reverse?1.84:5.82,right=e.reverse?5.82:1.84
  const edge=d=>[pt(-x,0,d),pt(-x,left,d),pt(x,right,d),pt(x,0,d)]
  let a=edge(0),b=edge(-1.1)
  quad(...a,s.band,1,-1);quad(...b,s.band);join(a,b,s.band)
  glow=.52;quad(pt(-x,left-.18,.018),pt(-x,left,.018),pt(x,right,.018),pt(x,right-.18,.018),cream,1,-1);glow=0
  segmentPanel(e,0,y-3.7,w-.84,5,inkStone,.35)
  for(let r=0;r<6;r++)normalStrip(e,0,y-3.74+.86*r,w-.53,.29,.22,porcelain,.31)
  for(let r=-2;r<=2;r++)normalStrip(e,w*.175*r,y-3.82,.29,5.31,.22,porcelain,.32)
 }else if(k==='eld'&&w>10){
  normalStrip(e,0,y+.22,w+.065,.33,.57,inkStone,-.22)
  if(front&&w>21)for(let j=0,N=round(w/26);j<N;j++){
   let u=w*((j+.5)/N-.5)
   let pt=(a,r,d)=>[e.x+(u+cos(a)*r)*e.dx+d*e.dz,y+.5+sin(a)*r*.86,e.z+(u+cos(a)*r)*e.dz-d*e.dx]
   for(let l=0;l<18;l++){
    let a=l*PI/18,b=a+PI/18
    tri(pt(a,0,0),pt(a,2.48,0),pt(b,2.48,0),s.detail)
    quad(pt(a,2.28,.13),pt(a,2.5,.13),pt(b,2.5,.13),pt(b,2.28,.13),inkStone)
    if(l%3===0)tri(pt(a,0,.17),pt(a,2.31,.17),pt(a+.037,2.31,.17),white)
   }
  }
 }else if((s.tower||k==='jeil5'||k==='ko')&&w>9){
  normalStrip(e,0,y+.319,w,.172,.29,k==='jeil5'?s.top:k==='ko'?inkStone:s.detail,-.122)
  if(w>15&&s.tower&&k!=='eco'){
   const h=k==='hill'?3.12:k==='des'?1.37:1.87,l=w*.71
   for(let j=-2;j<=2;j++)normalStrip(e,l*.24*j,y,.43,h,.52,porcelain,-.62)
   glow=.22;normalStrip(e,0,y+h-.18,l+.55,.42,.78,k==='des'?s.detail:porcelain,-.76);glow=0
  }
 }
}
function fitPenthouse(face,xx,zz,ww,dd,a){
 const contains=(x,z)=>{
  let ok=false
  for(let i=0,j=face.length-1;i<face.length;j=i++){
   const A=face[i],B=face[j]
   if((A[2]>z)!==(B[2]>z)&&x<(B[0]-A[0])*(z-A[2])/(B[2]-A[2])+A[0])ok=!ok
  }
  return ok
 }
 let c=cos(a),s=sin(a)
 for(let ratio of [1,.72,.52])for(let [u,v] of [[0,0],[0,1.85],[0,-1.85],[2,0],[-2,0],[0,3.8],[0,-3.8],[4,0],[-4,0]]){
  let x=xx+c*u-s*v,z=zz+s*u+c*v,w=ww*ratio,d=dd*ratio
  if([-1,0,1].every(f=>[-1,0,1].every(t=>contains(x+f*c*(w*.5+.23)-t*s*(d*.5+.23),z+f*s*(w*.5+.23)+t*c*(d*.5+.23)))))return [x,z,w,d]
 }
}
