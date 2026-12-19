from integrated_app import calculate
from direct3_json import encode
from shared_evidence import serialization_scope
import json
def compute_chart(payload):
    with serialization_scope():
        return encode(calculate(json.loads(payload)),'legacy').decode()

def overview(payload):
    from datetime import datetime
    from kalachakra import timing, projected_dates
    d=json.loads(payload)
    with serialization_scope():
        provider=d.pop('reference_provider',None)
        v=calculate(d)
        moon=v['birth_longitudes']['Moon']
        birth=datetime.fromisoformat(d['birth'])
        if provider is not None:
            v['frame_audit']=dict(v['frame_audit'],provider=provider,scope='Lagna only')
        forecasts=period_windows(v,d,birth)
        v['forecast_dates']=forecasts
        from datetime import timedelta
        from kalachakra import S
        rising=v['chakra_bitmap']['natal']['anchors'][0]
        origin=birth
        def stamp(t):
            return (origin+timedelta(seconds=-((-t*v['kalachakra']['year_days']*86400)//1))).isoformat(timespec='seconds')
        timeline=[]
        age=0
        while age<120 or (forecasts['windows'] and stamp(age)<forecasts['windows'][-1]['end']):
            r=timing(moon,age,policy=d['kala_policy'],balance=d.get('kala_balance'))
            dates=projected_dates(r,birth)
            left,right=stamp(age),stamp(r['minor'][2])
            for win in forecasts['windows']:
                a,b=max(left,win['start']),min(right,win['end'])
                if a>=b:continue
                links=[level for level in ('major','minor') if (S.index(r[level][0])-rising)%12+1==win['house']]
                if links:win['overlap'].append([a,b,r['major'][0],r['minor'][0],links])
            if age<120:timeline.append([r['major'][0],r['minor'][0],*dates['major'],*dates['minor'],float(age),float(r['minor'][2])])
            age=r['minor'][2]
        v['timeline']=timeline
        return encode(v,'legacy').decode()

def period_windows(v,d,birth):
    from datetime import datetime,timedelta
    from kalachakra import L,S
    k=v['kalachakra']
    rising=v['chakra_bitmap']['natal']['anchors'][0]
    origin=birth
    def instant(t):
        return origin+timedelta(seconds=-((-t*k['year_days']*86400)//1))
    def stamp(t):
        return t.isoformat(timespec='seconds')
    fine=[]
    for item in k['detail']['subperiods']:
        s=S.index(item['sign'])
        lord=L[s]
        fine.append(dict(level=item['level'],sign=item['sign'],house=(s-rising)%12+1,
                         lord=lord,interpretation='withheld',basis='experimental sign subdivision',
                         start=stamp(instant(item['start'])),end=stamp(instant(item['end']))))
    # Annual windows use civil anniversaries, independently of the dasha year length.
    def anniversary(age):
        try:return birth.replace(year=birth.year+age)
        except ValueError:return birth.replace(year=birth.year+age,month=3,day=1)
    selected=datetime.fromisoformat(d['selected'])
    windows=[]
    for age in range(v['life_year']-1,min(120,v['life_year']+11)):
        start=max(selected,anniversary(age))
        end=anniversary(age+1)
        h=age%12+1
        if start<end:
            windows.append(dict(house=h,start=stamp(start),end=stamp(end),overlap=[]))
    return dict(fine=fine,windows=windows)
