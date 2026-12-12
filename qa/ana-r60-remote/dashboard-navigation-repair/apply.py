"""Apply the two verified navigation fixes to the exact direct-entry candidate.
Developer-only. No network, CI, installation or Git ref writes.
"""
from pathlib import Path
import hashlib, sys

def blob(b):
    return hashlib.sha1(f'blob {len(b)}\0'.encode()+b).hexdigest()

def once(b,old,new):
    if b.count(old)!=1: raise ValueError('Missing or duplicate source anchor')
    return b.replace(old,new,1)

def transform(root):
    index=root/'dist/index.html'; hub=root/'dist/sensor-lab-hub-sen12c.html'
    before=index.read_bytes(); hbefore=hub.read_bytes()
    if blob(before)!='522489edfc2816e5c31e1d664ade768c330dea75' or blob(hbefore)!='97a663a09e51e650c15459fb7ba55950d8c17e12':
        raise ValueError('Wrong input candidate; refuse to overwrite a different version')
    # The academy has one prominent entry; keep the three direct design studios.
    before_security='Güvenlik sistemleri <span class="dts-workshop-count">4 ekran</span></summary><ul>'.encode()
    after_security='Güvenlik · tasarım stüdyoları <span class="dts-workshop-count">3 ekran</span></summary><ul>'.encode()
    after=once(before,before_security,after_security)
    line=b'            <li><a href="security-academy.html">G\xc3\xbcvenlik e\xc4\x9fitim akademisi</a></li>'
    sep=b'\r\n' if line+b'\r\n' in after else b'\n'
    after=once(after,line+sep,b'')
    # Original R24 lesson cards retain their identity and styles. Separate navigation routes from lessons.
    ha=hbefore
    for target,kind in [('sensor-lab-edu-center.html','learning-center'),('sensor-lab-edu-r68-cmrr.html','additional-experiment')]:
        old=f'<a class="card feature" href="{target}">'.encode()
        new=f'<a class="card feature sen-navigation-route" data-sen-route="{kind}" href="{target}">'.encode()
        ha=once(ha,old,new)
    # Both changes preserve original links to existing destinations and don't touch solver or storage code.
    if after.count(b'href="security-academy.html"')!=1 or b'id="sensorLabDirectEntry"' not in after:raise ValueError('Dashboard navigation invariant')
    if ha.count(b'data-sen-route=')!=2:raise ValueError('SEN route classification invariant')
    index.write_bytes(after);hub.write_bytes(ha)
    return {'index':blob(after),'hub':blob(ha)}

if __name__=='__main__':
    print(transform(Path(sys.argv[1]).resolve()))
