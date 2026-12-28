// Five variants share one record for each vertex index. Shorter models
// are padded only with degenerate triangles. No frame-time interleaving.
function lodPack34(level){
 const rows=[0,1,2,3,4].map(k=>fleet25.car(level,k))
 const out=new Int16Array(5*max(...rows.map(a=>a.length)))
 for(let k=0;k<rows.length;k++){
  const a=rows[k]
  for(let i=0,j=8*k;i<a.length;i+=8,j+=40){
   for(let c=0;c<8;c++){
    const q=c===3?6:c>3&&c<7?c-1:c
    const v=c===3?a[i+q]:Math.round(a[i+q]*10000)
    if(!(v>=-32768&&v<=32767))throw Error('LOD34 packing overflow')
    out[j+c]=v
   }
  }
 }
 return out
}
// Body builder inside fleet25
 function lodBody34(level,k){
  const M=mesh(),{shell,cap,quad,tri,part,link,wheel,side,end}=M
  const rich=level>=2,close=level===3,city=k===2,coupe=k===3,wedge=k===4
  const [L,W,H,ax,r,sill,rear,front,A,B]=[
   [1.78,.79,1.531,1.165,.279,.903,-1.62,1.061,-1.31,.346],
   [2.205,.93,1.32,1.32,.329,.814,-1.779,.985,-.814,.062],
   [2.27,.97,1.16,1.345,.335,.79,-1.62,1.431,-.729,.111]
  ][k-2]
  const body=-1,bodyMid=[0,.471,0],glassMid=[-.22,(H+sill)*.5,0]
  const bevel=city?.173:coupe?.245:.186
  const shoulder=city?.781:coupe?.621:.491
  const outer=W-.018
  const base=shell(-L+.063,L-.074,outer-.039,level?(city?.171:.137):.083,bevel,close)
  const waist=shell(-L+.019,L-.021,outer,city?.559:coupe?.477:.351,bevel,close)
  const deck=shell(-L+.057,L-.068,outer-.033,sill,bevel,close)
  // Keep the glass base level; lower only the bonnet ahead of the A-pillars.
  if(level){
   for(const [a,z] of [[base,outer-.039],[waist,outer],[deck,outer-.033]]){
    const corner=a.findIndex(v=>v[2]>0&&v[0]<0)
    a.splice(corner,0,[front,a[0][1],z])
    a.splice(1,0,[front,a[0][1],-z])
   }
  }
  const slopeStart=level?front:-L+.057
  const bonnet=x=>sill+(shoulder-sill)*max(0,x-slopeStart)/(L-.068-slopeStart)
  for(const p of deck)p[1]=bonnet(p[0])
  if(level){
   link(base,waist,bodyMid,body,-.816)
   link(waist,deck,bodyMid,body)
   // Separate boot, window ledges and bonnet. A fan spanning all three
   // would interpolate the low bonnet through the doors of the wedge.
   const flat=deck.filter(p=>p[0]<=front),nose=deck.filter(p=>p[0]>=front)
   cap(flat,bodyMid,body);cap(nose,bodyMid,body)
  }else{
   link(base,deck,bodyMid,body);cap(deck,[0,.34,0],body)
  }
  const lower=city?.73:coupe?.823:.82,upper=city?.579:coupe?.608:.60
  const low=shell(rear,front,lower,sill-(level?.014:.084),.1,close)
  if(!level)for(const p of low)p[1]=bonnet(p[0])-.01
  const top=shell(A,B,upper,H-(rich?.052:0),.105,close)
  if(rich){
   const bar=low.map((p,i)=>p.map((v,j)=>v+(top[i][j]-v)*.753))
   link(low,bar,glassMid,autoGlass)
   link(bar,top,glassMid,sky)
   const roof=shell(A+.065,B-.055,upper-.06,H,.096,close)
   link(top,roof,glassMid,body);cap(roof,glassMid,body)
  }else{
   link(low,top,glassMid,autoGlass);cap(top,glassMid,body)
  }
  if(!level)return M.finish()
  const light=shoulder-.151,tail=sill-.2
  for(const s of [-1,1]){
   const pane=(x,t)=>[x,low[0][1]+t*(top[0][1]-low[0][1]),s*(lower+.006+(upper-lower)*t)]
   const trim=(x,X,w,m)=>quad(pane(x,.014),pane(x+w,.014),pane(X+w,.999),pane(X,.999),glassMid,m)
   trim(rear+.095,A+.109,city?.142:.185,body)
   trim(front-.203,B-.189,.102,body)
   if(city)trim(-.334,-.345,.11,rubber)
   else trim(A-.018,A+.219,.087,rubber)
   for(const d of [-1,1])wheel(s,d*ax,r,W-.003,close?12:rich?8:7,level)
   const head=(x,z,h)=>[x,h,s*z]
   const round=(x,z,y,w,h,m,q)=>cap(Array.from({length:close?12:8},(_,i)=>{
    const a=i*TAU/(close?12:8)
    return head(x,z+w*cos(a),y+h*sin(a))
   }),bodyMid,m,q)
   const E=(z,y)=>head(L-.008,z,y)
   const h0=W*.365,h1=W*.764
   if(city){
    if(rich)round(L-.011,.459,.618,.123,.119,rubber)
    round(L-.007,.459,.618,.092,.098,ice,.69)
    if(close)round(L-.004,.459,.618,.062,.068,sky)
   }else if(rich){
    const hood=(x,z,d=.015)=>head(x,z,bonnet(x)+d)
    if(wedge){
     quad(hood(2.157,.414),hood(1.779,.733),hood(1.801,.884),hood(2.146,.746),bodyMid,rubber)
     quad(hood(2.133,.515,.022),hood(1.868,.735,.022),hood(1.989,.709,.022),hood(2.143,.565,.022),bodyMid,ice,.79)
    }else{
     quad(hood(1.749,.791),hood(2.064,.45),hood(2.127,.461),hood(2.074,.679),bodyMid,shadow)
     tri(hood(1.773,.775,.024),hood(2.071,.49,.022),hood(2.095,.578,.022),bodyMid,ice,.77)
    }
   }
   else quad(E(h0,light),E(h1,light+.026),E(h1,light+.105),E(h0,light+.069),bodyMid,ice,.69)
   if(city){
    end(-L+.008,.48*s,.572*s,.409,.783,brake,.61)
    if(rich)end(-L+.005,.485*s,.564*s,.523,.564,amber,.45)
   }else if(coupe&&rich){
    for(const z of [.411,.613]){
     round(-L+.008,z,tail+.024,.087,.081,brake,.61)
     if(close)round(-L+.005,z,tail+.024,.049,.045,tailLamp,.12)
    }
   }else if(wedge){
    const V=(z,y)=>head(-L+.006,z,y)
    quad(V(.068,.674),V(.537,.555),V(.518,.622),V(.073,.709),bodyMid,brake,.61)
    quad(V(.537,.555),V(.755,.692),V(.753,.726),V(.518,.622),bodyMid,brake,.61)
   }else end(-L+.008,h0*s,h1*s,tail,tail+.088,brake,.61)
   if(wedge){
    const pt=(x,y)=>[x,y,s*(outer+.006)]
    quad(pt(-1.019,.312),pt(-.764,.235),pt(.342,.562),pt(-.837,.711),bodyMid,shadow)
   }
   if(!rich)continue
   side(s,outer+.004,-ax+r,ax-r,.169,.231,shadow)
   const back=city?-.975:-.652
   side(s,outer+.008,back,back+.146,sill-.131,sill-.096,chrome)
   if(city)side(s,outer+.008,-.207,-.056,sill-.131,sill-.096,chrome)
   part(front-.327,sill+.045,s*(W-.023),.166,.089,.17,body)
   if(wedge){
    end(L-.007,.426*s,.727*s,.172,.294,rubber)
    end(-L+.002,.159*s,.361*s,.382,.495,alloy)
   }
   quad(head(-L+.008,h1,tail),head(-L+.008,h1,tail+.088),head(-L+.257,outer,tail+.092),head(-L+.17,outer,tail+.02),bodyMid,brake,.53)
   if(!close)continue
   const seam=(x,X,m)=>quad([x,.228,s*(outer-.002)],[x+.012,.228,s*(outer-.002)],[X+.012,sill-.01,s*(outer-.019)],[X,sill-.01,s*(outer-.019)],bodyMid,m)
   seam(-ax+r+.084,city?rear+.37:rear+.543,edge)
   seam(ax-r-.089,front-.182,edge)
   if(city)seam(-.33,-.305,edge)
   quad(pane(rear+.193,.041),pane(front-.14,.041),pane(front-.121,.086),pane(rear+.2,.086),glassMid,city?chrome:rubber)
   part(front-.324,sill+.012,s*(W-.098),.102,.089,.111,tire)
   side(s,outer+.007,-ax+r+.01,ax-r-.01,.233,.257,wedge?body:alloy)
   side(s,outer+.013,-ax+r+.012,ax-r-.012,.25,.267,body,-1.13)
   if(city){
    round(L-.002,.459,.619,.046,.044,white,.66)
    end(-L+.002,.486*s,.56*s,.58,.606,tailLamp)
   }else if(coupe)for(const z of [.411,.613])round(-L+.003,z,tail+.024,.022,.022,amber,.18)
   if(coupe)for(let j=0;j<3;j++)side(s,outer+.006,.736,.957,.522-j*.047,.54-j*.047,rubber)
   end(-L+.005,.378*s,.549*s,.2,.257,chrome)
   end(-L+.004,.392*s,.534*s,.208,.245,rubber)
   if(wedge){
    const f=(x,y)=>[x,y,s*(outer+.012)]
    tri(f(-.833,.712),f(.382,.56),f(-.667,.597),bodyMid,body,-1.147)
    end(L-.002,.405*s,.604*s,.179,.279,shadow)
   }
  }
  if(!rich&&wedge){
   quad([-2.16,.99,-.86],[-2.16,.99,.86],[-1.928,.99,.86],[-1.928,.99,-.86],bodyMid,shadow)
   end(-2.16,-.86,.86,.897,.99,shadow)
  }
  if(coupe)end(-L+.012,-.709,.709,.467,.731,window)
  if(city)end(-L+.01,-.43,.43,.59,.826,rubber)
  end(L-.009,-.364,.364,city?.414:.212,city?.577:light+.034,shadow)
  end(-L+.009,-.214,.214,.332,.422,leafWhite)
  if(rich){
   end(L-.006,-.2,.2,.246,.326,leafWhite)
   if(city)end(L-.008,-.429,.429,.223,.288,rubber)
   if(wedge)end(-L+.009,-.715,.715,.435,.686,shadow)
   if(coupe)part(-L+.171,sill-.014,0,.118,.064,W*1.47,body)
   if(wedge){
    part(-2.039,.96,0,.229,.056,1.76,shadow)
    for(const s of [-1,1])part(-1.984,sill-.018,s*.478,.078,.211,.056,rubber)
   }
   if(close){
    end(L-.005,-.369,.369,.195,.235,rubber)
    end(-L+.012,-.336,.336,.168,.24,shadow)
    for(let i=1;i<=3;i++){
     const y=.238+(light-.213)*i/4
     end(L-.007,-.348,.348,y,y+.008,spoke)
    }
    if(wedge)for(let j=0;j<4;j++){
     const f=.128+j*.159
     part(rear+(A-rear)*f-.019,low[0][1]+(top[0][1]-low[0][1])*f,0,.073,.02,1.21-f*.24,rubber)
    }
   }
  }
  const a=M.finish()
  return close?soften33(a):a
 }
