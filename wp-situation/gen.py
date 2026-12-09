import json, math, base64, glob, html
C='/home/claude/presentations/constellation/'
J=lambda f: json.load(open(C+f))
idf=J('idf.json'); deps=J('deps.json'); wb=J('world-borders.json'); eu=J('land-eu10.json'); wl=J('world-land.json')['features'][0]['geometry']
data=J('data.json')
def rings(g):
    if g['type']=='MultiPolygon': return [r for p in g['coordinates'] for r in p]
    if g['type']=='Polygon': return g['coordinates']
    if g['type']=='MultiLineString': return g['coordinates']
    if g['type']=='LineString': return [g['coordinates']]
    return []
class View:
    def __init__(s,lon,lat,span,S=120):  # span = half width in km
        s.lon,s.lat,s.S=lon,lat,S; s.tol=1.1; s.k=math.cos(math.radians(lat)); s.dlon=span/(111.32*s.k); s.dlat=span/110.57
    def P(s,lo,la): return ((lo-s.lon)/s.dlon*0.5+0.5)*s.S, (0.5-(la-s.lat)/s.dlat*0.5)*s.S
    def inside(s,lo,la,m=0.15): return abs(lo-s.lon)<s.dlon*(1+m) and abs(la-s.lat)<s.dlat*(1+m)
    def path(s,rs):
        out=[]
        for r in rs:
            run=[]
            for lo,la in r:
                if s.inside(lo,la): run.append(s.P(lo,la))
                else:
                    if len(run)>1: out.append(run)
                    run=[]
            if len(run)>1: out.append(run)
        d=[]
        for run in out:
            pts=[run[0]]
            for p in run[1:]:
                if abs(p[0]-pts[-1][0])+abs(p[1]-pts[-1][1])>s.tol: pts.append(p)
            if len(pts)>1: d.append('M'+'L'.join(f'{x:.1f},{y:.1f}' for x,y in pts))
        return ''.join(d)
PARIS=(2.3488,48.8534)
SPAN={'Chine':1900,'Russie':1500,'Mongolie':900,'Maroc':800,'Liban':130,'Irak':450,'Turquie':650,'Sénégal':330,'Monaco':6,'Martinique':45}
def inParis(lo,la): return abs(lo-2.345)<0.13 and abs(la-48.858)<0.05 and not (lo<2.25 or lo>2.42)
def classify(p, label):
    lo,la=p['lo'],p['la']; c=p['l'].split(',')[-1].strip()
    d=math.hypot((lo-PARIS[0])*73,(la-PARIS[1])*111)
    if c.startswith('Paris'): return 'paris'
    if d<35: return 'grandparis'
    if c not in SPAN and 41<la<52 and -6<lo<10: return 'france'
    return 'pays'
SPAN0={'Chine':1900,'Russie':1500,'Mongolie':900,'Maroc':800,'Liban':130,'Irak':450,'Turquie':650,'Sénégal':330,'Monaco':6,'Martinique':45}
def svg(p,dot='solid',S=120,lw=.6):
    kind=classify(p,None); lo,la=p['lo'],p['la']; c=p['l'].split(',')[-1].strip(); L=[]
    if kind=='paris':
        v=View(2.343,48.8585,6.4,S); L.append((v.path(rings(idf['arr'])),lw)); L.append((v.path(rings(idf['seine'])),lw*2.2))
        cap='Paris'
    elif kind=='grandparis':
        cx=(lo+2.343)/2; cy=(la+48.858)/2; v=View(cx,cy,15,S); L.append((v.path(rings(idf['com'])),lw*.45)); L.append((v.path(rings(idf['arr'])),lw*.45)); L.append((v.path(rings(idf['seine'])),lw*2))
        cap='Grand Paris'
    elif kind=='france':
        v=View(2.55,46.35,610,S); L.append((v.path(rings(eu)),lw)); L.append((v.path(rings(wb)),lw*.7))
        cap='France'
    else:
        sp=SPAN.get(c,600); 
        cx,cy=lo,la
        if c=='Chine': cx,cy=104,35.5
        if c=='Russie': cx,cy=45,56
        if c=='Mongolie': cx,cy=103,46.8
        if c=='Maroc': cx,cy=-8.5,30.5
        v=View(cx,cy,sp,S); land=eu if sp<300 and -12<lo<30 and la>34 else wl
        L.append((v.path(rings(land)),lw)); L.append((v.path(rings(wb)),lw*.6)); cap=c
    x,y=v.P(lo,la); r=S*0.035
    mark=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="#1B1B1B"/>'
    if dot=='ring': mark=f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r*2.6:.1f}" fill="none" stroke="#1B1B1B" stroke-width="{lw}"/>'+mark
    paths=''.join(f'<path d="{d}" fill="none" stroke="#1B1B1B" stroke-width="{w}" stroke-linejoin="round" stroke-linecap="round" vector-effect="non-scaling-stroke"/>' for d,w in L if d)
    return f'<svg viewBox="0 0 {S} {S}" width="{S}" height="{S}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="c{id(p)}"><rect width="{S}" height="{S}"/></clipPath></defs><g clip-path="url(#c{id(p)})">{paths}</g>{mark}</svg>', cap, kind
fic=[p for p in data if p.get('w')]
seen=set(); uniq=[]
for p in fic:
    if p['w'] in seen: continue
    seen.add(p['w']); uniq.append(p)
json.dump([{'w':p['w'],'n':p['n'],'l':p['l'],'kind':classify(p,None)} for p in uniq],open('list.json','w'),ensure_ascii=False)
import pickle; pickle.dump(uniq,open('uniq.pkl','wb'))
