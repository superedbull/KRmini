// Prepare terrain near the road and footprint layers. Offline only.
// All distances and level differences are model metres.
#include <algorithm>
#include <cmath>
#include <vector>
using namespace std;
extern "C" void fit_axes(int w,int h,const double* X,const double* Z,double* y,
                         const double* data,int count) {
 const int N=w*h;
 vector<float> grade(N,1), mass(N,0), bias(N,0);
 vector<double> target(y,y+N);
 vector<int> cells;
 for(int f=0;f<count;++f) {
  const int n=data[0], kind=data[1]; // 0 roadway, 1 footprint, 2 apartment
  const double width=data[2], x=data[3], z=data[4];
  const double* p=data+5;
  data+=5+2*n;
  if(n<2)continue;
  const double reach=kind?10:width*.5+15;
  double left=p[0], right=left, top=p[1], bottom=top;
  for(int i=2;i<n*2;i+=2) {
   left=min(left,p[i]);right=max(right,p[i]);top=min(top,p[i+1]);bottom=max(bottom,p[i+1]);
  }
  int x0=lower_bound(X,X+w,left-reach)-X, x1=upper_bound(X,X+w,right+reach)-X;
  int z0=lower_bound(Z,Z+h,top-reach)-Z, z1=upper_bound(Z,Z+h,bottom+reach)-Z;
  int xi=clamp(int(lower_bound(X,X+w,x)-X),1,w-1), zi=clamp(int(lower_bound(Z,Z+h,z)-Z),1,h-1);
  double fx=(x-X[xi-1])/(X[xi]-X[xi-1]),fz=(z-Z[zi-1])/(Z[zi]-Z[zi-1]);
  int c=zi*w+xi;
  double center=(y[c-w-1]*(1-fx)+y[c-w]*fx)*(1-fz)+(y[c-1]*(1-fx)+y[c]*fx)*fz;
  vector<pair<int,double>> lot;
  double sum=center*3, weight=3, delta=0;
  for(int j=z0;j<z1;j++)for(int i=x0;i<x1;i++) {
    int k=j*w+i;
    double d2=reach*reach;
    bool inside=false;
    for(int a=kind?0:2,b=kind?2*n-2:0;a<2*n;b=a,a+=2){
      double dx=p[a]-p[b],dz=p[a+1]-p[b+1],px=X[i]-p[b],pz=Z[j]-p[b+1];
      if(kind&&(p[a+1]>Z[j])!=(p[b+1]>Z[j])&&px<pz*dx/dz)inside=!inside;
      double t=clamp((px*dx+pz*dz)/max(1.e-9,dx*dx+dz*dz),0.,1.);
      d2=min(d2,(px-dx*t)*(px-dx*t)+(pz-dz*t)*(pz-dz*t));
    }
    double d=inside?0:sqrt(d2);
    if(d>=reach)continue;
    if(!kind) {
      const double offset=d-width*.5;
      grade[k]=min(grade[k],float(.073+max(0.,offset-8.)*.024));
    } else {
      double t=clamp((reach-d)/(reach-3),0.,1.);
      lot.push_back({k,t*t*(3-2*t)});
      if(d<2.8) {
        sum+=center+clamp(y[k]-center,-2.,2.);weight++;
        delta=max(delta,abs(y[k]-center));
      }
    }
  }
  if(!kind)continue;
  double level=.50*center+.50*sum/weight;
  // Keep even long, single-storey wings clear of a rising hillside.
  double bound=clamp(2.2/max(1.,hypot(right-left,bottom-top)),.012,.074);
  if(kind==2)bound=min(bound,.022);
  for(auto [k,a]:lot) {
    double s=(kind==2?1.6:1.)*a;
    if(a>.01)grade[k]=min(grade[k],float(bound+.21*(1-a)));
    if(delta<(kind==2?.36:.65))continue;
    mass[k]+=s;bias[k]+=s*(level-y[k]);
  }
 }
 // Continue the slope envelope past the affected cells so its boundary
 // cannot move independently of the public ground between parcels.
 for(int it=0;it<12;it++){
   vector<float> next(grade);
   for(int k=w+1;k<N-w-1;k++)if(k%w&&k%w<w-1)
     next[k]=min(grade[k],.145f+min({grade[k-1],grade[k+1],grade[k-w],grade[k+w]}));
   grade.swap(next);
 }
 // For cells outside the grading corridor, permit existing rock and
 // natural slopes. Feather any deformation into that initial surface.
 vector<double> source(y,y+N);
 for(int k=0;k<N;k++) {
   if(mass[k]>0)target[k]+=bias[k]/max(1.f,mass[k]);
   y[k]=target[k];
 }
 // Short-range regularization only. Project excessive slopes onto a grade
 // envelope along four grid directions, alternating the direction of sweep.
 for(int j=1;j<h-1;j++)for(int i=1;i<w-1;i++){
   int k=j*w+i;
   if(grade[k]<1||mass[k]>0)cells.push_back(k);
 }
 const int step[]={1,w,w+1,w-1};
 for(int pass=0;pass<90;pass++){
   for(int k:cells) {
     if(grade[k]>.27f){
       double t=clamp((grade[k]-.27)*2.3,0.,1.);
       double adj=0;
       for(int r:{k+1,k-1,k+w,k-w})adj+=y[r]-source[r];
       y[k]+=.74*t*(.233*adj+source[k]-y[k]);
     }
     if(pass>=56)continue;
     double l=.25*(y[k+1]+y[k-1]+y[k+w]+y[k-w]);
     double smooth=.06*max(0.,1.-grade[k]*2.5)/(1.+mass[k]);
     y[k]+=smooth*(l-y[k])+.055*(target[k]-y[k]);
   }
   for(int k:cells){
     if(grade[k]>=1)continue;
     for(int a:step){
       int r=k+a;
       if(grade[r]>=1||min(grade[k],grade[r])>.40)continue;
       double dz=y[k]-y[r], lim=(a==1||a==w?4.94:6.99)*min(grade[k],grade[r]);
       double excess=.5*(dz-clamp(dz,-lim,lim));
       y[k]-=excess;
       y[r]+=excess;
     }
   }
   reverse(cells.begin(),cells.end());
 }
}
