// Leash attaches to the moving hand. Diagonal footfall pairs share a
// cycle. A pause lowers the muzzle without translating the paws.
function dogAt(x,z,a,phase,amount,hand){
 const y=altitude(x,z)+.022
 const pixels=eye?focal*dpr/max(1,hypot(x-eye.x,z-eye.z)):scale*dpr
 const {link,oval,pt}=figure33(x,y,z,a,1,min(52,pixels))
 const q=phase*1.57,step=1-amount,lift=.024*cos(2*q)*step
 const h=.609+lift-.305*amount
 if(pixels>12)shadow33(x,z,a,.532,.242,.37,y)
 oval([0,.365+lift,0],.365,.162,.144,dogHair)
 for(const f of [-1,1])for(const side of [-1,1]){
  const s=side*f
  const paw=[.245*f+.156*s*sin(q)*step,.043+max(0,s*cos(q))*.106*step,.094*side]
  const knee=[f*.181+.057*s*sin(q)*step,.196+.04*s*cos(q),side*.112]
  link([f*.224,.387+lift,side*.091],knee,.075,.05,dogHair)
  link(knee,paw,.045,.032,nut)
  if(pixels>25)oval(paw,.062,.043,.041,dogHair,5)
 }
 link([.224,.41+lift,0],[.386,h,0],.144,.108,dogHair)
 oval([.414,h,0],.161,.151,.14,dogHair)
 oval([.535,h-.053,0],.126,.079,.087,dogHair,7)
 oval([.635,h-.029,0],.043,.032,.051,black,6)
 for(const s of [-1,1]){
  oval([.364,h-.032,.129*s],.066,.124,.056,nut,7)
  if(pixels>30)oval([.551,h+.032,s*.068],.019,.022,.017,black,5)
 }
 const wave=.14*sin(simTime*7.95)
 link([-.304,.411,0],[-.449,.552,wave*.52],.053,.036,nut)
 link([-.449,.552,wave*.52],[-.425,.689,wave],.037,.021,dogHair)
 const collar=pt([.226,.548+lift,0])
 const midpoint=hand.map((v,j)=>(v+collar[j])/2-(j===1?.127:0))
 stroke3(hand,midpoint,.011,red);stroke3(midpoint,collar,.011,red)
}
