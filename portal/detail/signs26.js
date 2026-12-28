// Keys are per-city. Keep the original tenant data available to inspection and search.
const signPairs26=new Map(SIGN_PAIRS)
function tenants26(i){
 const rows=F.shops[i],ids=signPairs26.get(i)
 if(!ids||!rows)return rows
 const first=rows.find(r=>r[2]===ids[0])
 if(!first)return rows
 const name=id=>S[id][0].toUpperCase().replace(/ /g,'').replace(/^지에스25/,'GS25')
 const [wall,floor,keep]=first,addr=S[keep][5]
 if(!addr)return rows
 return rows.filter(([j,f,id])=>j!==wall||f!==floor||!ids.includes(id)||id===keep||
   S[id][5]!==addr||name(id)!==name(keep))
}
