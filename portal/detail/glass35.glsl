  if(abs(attributeV.x+792.)<.1){
   // Project the reveal behind the frame. A shop has clear safety
   // glass, so do not apply the residential curtain or window light.
   vec2 inset=uv-slope*vec2(.047,.029);
   vec2 margin=min(inset,1.-inset);
   float reveal=smoothstep(-.004,.019,min(margin.x,margin.y));
   float head=1.-smoothstep(.84,1.,inset.y);
   float foot=smoothstep(.015,.21,inset.y);
   float rim=1.-smoothstep(.002,.011,min(uv.x,1.-uv.x));
   c*=mix(1.,(.57+.43*reveal)*(.72+.17*head+.11*foot)*(.86+.14*backWall),room);
   c+=day*room*vec3(.096,.129,.151)*(rim*.53+fresnel*.76);
  }
