// The two outer lanes of the western cut are painted on the terrain.
// crossAt().y is the floor in the cut. Only the existing link28 path
// should use it. Leave the vehicle's +.034 m tyre offset to its caller.
function songFloor31(x,z,id){
 if(id===1887||id===1899||id===1898||id===1693)return altitude(x,z)
 return busFloor26(x,z,id)??(altitude(x,z)+overpassRise(x,z,id))
}
