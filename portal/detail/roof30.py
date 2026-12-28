"""Five Iksan apartment decks. No geometry or change to the snow colour."""

def transform(engine):
    if 'const deckSamples30=' in engine or 'const groundsS25=' in engine:
        return engine
    marker='// Generated with tools/campuses.py. See the source tag for each layout.'
    if engine.count(marker)!=1:
        raise ValueError('Check aerial roof table end')
    payload="""// World Imagery, five local median samples. Preserve all roof equipment,
// model offsets and the former winter entry. See audit/roof30.md.
const deckSamples30=[
 [12366,'창인동2가 1-112','5',-3455,2151,'6b9577','5d8184'],
 [12372,'창인동2가 1-112','6',-3447,2122,'6b9577','4f807a'],
 [12368,'창인동2가 1-112','7',-3437,2095,'6b9577','51817c'],
 [12367,'창인동2가 1-112','2',-3414,1995,null,'508178'],
 [24319,'남중동 455-5','-',-3221,1466,'6c9f72','53a384']
]
for(const [i,lot,no,x,z,was,ink] of deckSamples30){
 const b=D.buildings[i],k=roofPoint(lot,no,x,z),prior=aerialRoofs.get(k)
 if(!b||b[0]!=='apartments'||b[14]!==lot||round(b[2])!==x||round(b[3])!==z||
    (prior?.ink??null)!==was||(prior&&(prior.form!=='tint'||prior.groups!==null)))throw Error('원 지붕 대장 확인 '+i)
 const top=swatch([ink,ink,ink,was?'e3e9ee':'e8efef'].join(' '))
 aerialRoofs.set(k,{groups:null,form:'tint',ink,top})
}

"""
    return engine.replace(marker,payload+marker)
