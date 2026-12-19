"""SC-I01 link dispatch: reference speed path or symmetry-compressed storage."""
import os
if os.environ.get('SC_PATTERNS','fast') == 'direct':
    from direct_patterns import *
elif os.environ.get('SC_PATTERNS','fast') in ('compressed','matrix','residue'):
    from compressed_patterns import house_link, annual_word, angular_fields, varga_at, aspect_at
    if os.environ.get("SC_PATTERNS") in ("matrix","residue"):
        from matrix_patterns import angular as angular_fields, aspect as aspect_at, varga as varga_at
    if os.environ.get("SC_PATTERNS")=="residue":
        from residue_patterns import varga as varga_at
    from sc_observe import exact_decimal
    from fractions import Fraction as F
    class AspectRow:
        __slots__=('p',)
        def __init__(self,p):self.p=p
        def __getitem__(self,s):return aspect_at(self.p,s)
    ASPECT=tuple(AspectRow(p) for p in range(9))
    def annual_link(refs,year):
        if len(refs)!=3 or any(type(r) is not int or not 0<=r<12 for r in refs) or type(year) is not int or year<1:raise ValueError('invalid references or year')
        w=annual_word(*refs,(year-1)%12);return w&15,((w>>4)&15,(w>>8)&15,(w>>12)&15)
    def angular_link(x):
        v=exact_decimal(x);i=(v.numerator*108//(360*v.denominator))%108
        s,n,p,d=angular_fields(i);return dict(sign=s,nakshatra=n,pada=p,navamsa=d)
    def varga_link(x,n):
        v=exact_decimal(x);return varga_at(v.numerator%(360*v.denominator),v.denominator,n)
    # Legacy diagnostics can request full tables explicitly; normal compressed path never imports them.
    def __getattr__(name):
        if name.startswith('__'):raise AttributeError(name)
        import chakra_links_reference as ref
        return getattr(ref,name)
else:
    from chakra_links_reference import *
