"""Compact JSON and bounded-chunk candidate. No numerical conversion changes."""
import json, io

def encode(value, mode='compact'):
    if mode == 'legacy':
        return json.dumps(value, default=str, allow_nan=False).encode()
    if mode == 'compact':
        return json.dumps(value, default=str, allow_nan=False, separators=(',',':')).encode()
    if mode in ('fields','fields_legacy'):
        if not isinstance(value,dict):
            return json.dumps(value,default=str,allow_nan=False,separators=(',',':')).encode()
        compact=mode=='fields'; separators=(',',':') if compact else (', ',': ')
        dump=json.JSONEncoder(default=str,allow_nan=False,separators=separators).encode
        out=io.BytesIO();out.write(b'{');first=True
        comma=separators[0].encode();colon=separators[1].encode()
        for key,item in value.items():
            if not isinstance(key,str):raise TypeError('expected string response key')
            if not first:out.write(comma)
            first=False;out.write(dump(key).encode());out.write(colon);out.write(dump(item).encode())
        out.write(b'}');return out.getvalue()
    if mode != 'buffered': raise ValueError('invalid JSON mode')
    out=io.BytesIO(); pieces=[]; size=0
    for piece in json.JSONEncoder(default=str,allow_nan=False,separators=(',',':')).iterencode(value):
        pieces.append(piece); size+=len(piece)
        if size>=4096:
            out.write(''.join(pieces).encode());pieces.clear();size=0
    if pieces:out.write(''.join(pieces).encode())
    return out.getvalue()
