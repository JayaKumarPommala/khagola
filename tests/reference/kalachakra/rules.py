"""BPHS 46 traditional descriptors. No event prediction or numeric score."""
from .domain import P,L,S,EX,sign,norm

AMSA=('courage and theft motif','prosperity','knowledge','rulership',
      'official recognition','scholarship','counsel','scarcity','knowledge',
      'misconduct motif','trade','food and wealth')
HOUSES=(
 ('wellbeing and status','full','adverse'),
 ('family, study and speech','favourable','otherwise'),
 ('siblings, endurance and recognition','favourable','otherwise'),
 ('kin, land and home','favourable','otherwise'),
 ('children, friendship and learning','full','otherwise'),
 ('conflict and illness motifs','mixed','adverse'),
 ('marriage, household and recognition','full','half'),
 ('property loss and adversity','half','adverse'),
 ('duty, family and cultivation','full','half'),
 ('office, honour and fellowship','full','mixed'),
 ('gains, community and relations','full','reduced'),
 ('expenses and interrupted work','half','adverse'))

def polarity(mask,positive,negative):
    if mask&positive and mask&negative:return 'mixed'
    if mask&~(positive|negative):return 'unknown'
    if mask&positive:return 'support'
    if mask&negative:return 'challenge'
    return 'empty'

def anchor_tags(mask):
    # 46.126–127. Leave the diminished Moon condition unassigned.
    return tuple(tag for i,tag in ((0,'fire'),(2,'weapons'),(3,'wind'),
                 (6,'abdominal illness'),(7,'poison (Rahu)'),(8,'poison (Ketu)')) if mask>>i&1)

def anchor_reading(m,index,pos,neg,natal):
    count=(m&197).bit_count()
    phase='absent'
    tags=anchor_tags(m)
    if m&2:
        phase='unassessed'
        if natal is not None:
            angle=(norm(natal['Moon'])-norm(natal['Sun']))%360
            if angle>180:
                phase='waning proxy'
                tags+=('water (waning proxy)',)
            elif 0<angle<180:
                phase='waxing'
    return dict(bits=m,tags_126_127=tags,diminished_moon=phase,named_123=m&197,
                count_123=count,named_128=m&56,polarity=polarity(m,pos,neg),
                specific_124=('body' if index==0 else 'fear') if m&neg else None,
                count_passage=('none','46.123','46.124','46.124','46.125')[count],
                competing_lists=bool(m&197 and m&56))

def rules(state,moon,r,s,natal=None):
    if natal is not None:
        from .domain import nature8
        if set(natal)!=set(P) or norm(natal['Moon'])!=norm(moon) or any(
                sign(natal[g])!=state.graha_sign(i) for i,g in enumerate(P)):
            raise ValueError('natal input disagrees with chart')
        n=nature8(natal,state)
        pos=sum(1<<i for i,g in enumerate(P) if n[g]=='support')
        neg=sum(1<<i for i,g in enumerate(P) if n[g]=='challenge')
    else:
        pos=(1<<4)|(1<<5)
        neg=1|4|64|128|256
    a=(r['birth_pada']-1)%12
    h=r['houses'][0]
    lord=1<<P.index(L[s])
    occ=r['occupants']
    field=polarity(lord,pos,neg)
    deha,jiva=r['anchor_occupants']
    theme,good,bad=HOUSES[h-1]
    special=sum(1<<i for i,g in enumerate(P[:7]) if occ&(1<<i) and
                (L[s]==g or sign(EX[g])==s)) if h==1 else 0
    return dict(amsa=(S[a],AMSA[a],120+a//4),
                amsa_source='Mishra II, verse 70' if a==9 else 'BPHS 46',
                amsa_status='edition-variant' if a==9 else 'attested',
                house=(h,theme,129+2*h,130+2*h),
                house_modifier={'support':good,'challenge':bad}.get(field,'unknown'),
                first_house_dignified=special,field=field,
                occupants=polarity(occ,pos,neg),combined=polarity(lord|occ,pos,neg),
                support_bits=pos,challenge_bits=neg,unknown_bits=511^(pos|neg),
                anchors=tuple(anchor_reading(m,i,pos,neg,natal) for i,m in enumerate((deha,jiva))),
                both_affected=bool(deha&neg and jiva&neg),
                joint=polarity(deha|jiva,pos,neg))
