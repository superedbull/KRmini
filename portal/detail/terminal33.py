"""Deep links to verified departures in this revision."""
def transform(engine):
    key='const sections32={'
    assert engine.count(key)==1
    return engine.replace(key,key+"""
 bupyeong:['ISB308001226','ISB308001003','금곡마을 → 부평'],
 mohsouth:['ISB308000306','ISB308000305','모현현대4차 → 모현현대2차'],
 mohnorth:['ISB308000304','ISB308001109','모현현대2차 → 모현현대6차'],""")
