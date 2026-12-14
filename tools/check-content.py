#!/usr/bin/env python3
"""Checks content/pages against CONTENT-SCHEMA-v2.md.
Usage: python3 tools/check-content.py [resources/content/pages]
Exit code 1 if any page has an error. Prints a CSV of word counts and the Feel icon keys in use."""
import re,sys,os,glob,json
root=sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','resources','content','pages')
files=sorted(glob.glob(root+'/psychiatry/*.md')+glob.glob(root+'/pulmonology/*.md'))
slugs={os.path.basename(f)[:-3]:f for f in files}
hub={os.path.basename(f)[:-3]:os.path.basename(os.path.dirname(f)) for f in files}
extra={'/mind-and-lungs/','/quit-smoking/'}
routes={f'/{hub[s]}/{s}/' for s in slugs}|extra
heromap={'addiction':'hero-addiction','adhd':'hero-adhd','autism':'hero-autism','bipolar-disorder':'hero-bipolar-disorder','child-and-adolescent':'hero-child-and-adolescent','insomnia':'hero-insomnia','ocd':'hero-ocd','psychosis':'hero-psychosis','stress-and-burnout':'hero-stress-and-burnout','therapy-and-counselling':'hero-therapy-and-counselling','trauma-and-ptsd':'hero-trauma-and-ptsd','womens-mental-health':'hero-womens-mental-health','allergies':'hero-allergies','breathing-tests':'hero-breathing-tests','chest-infections':'hero-chest-infections','chronic-cough':'hero-chronic-cough','copd':'hero-copd','pleural-effusion':'hero-pleural-effusion','procedures':'hero-procedures','sleep-study':'hero-sleep-study','tuberculosis':'hero-tuberculosis','psychiatric-assessment':'p-conv','medication-review':'p-read','anxiety':'b-breathe','depression':'b-after','asthma':'a-inhaler','inhaler-and-medicine-review':'b-spacer','lung-assessment':'a-steth','interstitial-lung-disease':'a-xray','sleep-apnoea':'b-sleep'}
imgs=set('a-desk a-inhaler a-plan a-steth a-xray p-conv p-online p-read p-talk b-after b-blood b-breathe b-call b-desk b-journal b-sleep b-spacer b-steth t-duo t-talk t-door consultation-room psychotherapy-room mother-child-space-square'.split())
banned=re.compile(r'\b(best|cure[sd]?|curing|No\. ?1|guarantee[sd]?|leading|world-class|permanent(ly)?|100%|journey|renowned|prestigious|state-of-the-art)\b',re.I)
ICONKEYS=set('head heart lungs chest throat stomach shoulders hands legs ankles nose eye ear skin moon cloud bolt alert calendar clock people drop thermometer loop speech spark shield scale home briefcase book pill smoke coin baby'.split())
icons={}
NEVER={'BDLXZJ-FK1E','DeTlR0WB_TD'}  # paid promotion; third-party visual
rows=[]
errs=0
for f in files:
    s=open(f).read(); slug=os.path.basename(f)[:-3]
    E=[]
    if re.search('[–—]',s): E.append('en/em dash')
    if re.search(r'\S[ \t]-[ \t]',s): E.append('spaced hyphen')
    fm,body=s.split('---',2)[1:]
    m=banned.findall(re.sub(r'leading cause','',s,flags=re.I)); 
    m=[x for x in banned.finditer(s) if not re.match(r'(leading cause|best possible)',s[x.start():x.start()+13],re.I)]
    if m: E.append('banned:'+','.join(set(x.group(0) for x in m)))
    for k in ['alsoKnownAs','sources','heroImage','reviewer','related','ctaTitle','h1']:
        if k+':' not in fm: E.append('missing '+k)
    for k in ['status:','icon:','secondary:']:
        if re.search(r'^'+k,fm,re.M): E.append('dead field '+k)
    hero=re.search(r'^heroImage: (\S+)',fm,re.M).group(1)
    if heromap[slug]!=hero: E.append(f'hero {hero}!={heromap[slug]}')
    qf=len(re.findall(r'^  - \{ label',fm,re.M))
    if not 2<=qf<=4: E.append(f'quickFacts {qf}')
    secs=re.split(r'^## ',body,flags=re.M)[1:]
    S={x.split('\n',1)[0].strip():x.split('\n',1)[1] for x in secs}
    order=re.search(r'^order: \[(.*)\]',fm,re.M)
    names=[x.split('\n',1)[0].strip() for x in secs]
    if order:
        o=[x.strip() for x in order.group(1).split(',')]
        want=[n.lower() for n in names if n not in ('Answer',)]
        if o!=want: E.append(f'order mismatch {o} vs {want}')
    # headings
    acc=fm.count('*')//2  # h1 + cta
    acc=len(re.findall(r'\*[^*]+\*',re.search(r'^h1: (.*)$',fm,re.M).group(1)))+len(re.findall(r'\*[^*]+\*',re.search(r'^ctaTitle: (.*)$',fm,re.M).group(1)))
    kick=[]
    for n in names:
        if n in ('Answer','Urgent','FAQ'): continue
        first=S[n].strip().split('\n',1)[0]
        if first.startswith('- ') or first.startswith('###'): continue
        if '|' in first: kick.append(n)
        h=first.split('|')[-1]
        acc+=len(re.findall(r'(?<!\*)\*[^*]+\*(?!\*)',h))
    if acc>3: E.append(f'accents {acc}')
    if len(kick)>3: E.append(f'kickers {len(kick)}')
    rend=[n for n in names if n!='Answer']
    for a,b in zip(rend,rend[1:]):
        if a in kick and b in kick: E.append(f'adjacent kickers {a},{b}')
    def items(n): return [l for l in S.get(n,'').split('\n') if l.startswith('- **')]
    c={'Feel':(3,8),'Kinds':(3,6),'Visit':(3,6),'Bring':(3,8),'Practical':(4,8)}
    for n,(lo,hi) in c.items():
        if n in S and not lo<=len(items(n))<=hi: E.append(f'{n} {len(items(n))}')
    for l in items('Feel'):
        mm=re.search(r'\| icon: (\S+)$',l)
        if not mm: E.append('feel row without icon')
        else:
            icons.setdefault(mm.group(1),[]).append(slug)
            if mm.group(1) not in ICONKEYS: E.append('unknown icon '+mm.group(1))
    tabs=re.findall(r'^### ',S.get('Help',''),re.M)
    if 'Help' in S and not 2<=len(tabs)<=4: E.append(f'tabs {len(tabs)}')
    for im in re.findall(r'^image: (\S+)',S.get('Help',''),re.M):
        if im not in imgs: E.append('bad image '+im)
        if im==hero: E.append('tab image = hero '+im)
    ti=re.findall(r'^image: (\S+)',S.get('Help',''),re.M)
    if len(set(ti))!=len(ti): E.append('dup tab image')
    fq=len(re.findall(r'^### ',S['FAQ'],re.M))
    if not 4<=fq<=8: E.append(f'faq {fq}')
    for q in re.split(r'^### ',S['FAQ'],flags=re.M)[1:]:
        w=len(q.split('\n',1)[1].split())
        if w>95 or w<20: E.append(f'faq words {w}')
    ur=len([l for l in S['Urgent'].split('\n') if l.startswith('- ')])
    if not 2<=ur<=5: E.append(f'urgent {ur}')
    # videos (optional): official ids, approved flag, max 2 approved embeds,
    # never on pulmonology pages, never the excluded items.
    vids=re.findall(r'^  - \{ platform: (\S+), id: "([^"]+)", title: "([^"]*)", durationSec: (\d+), uploadDate: "([^"]+)", approved: (true|false)(.*)\}$',fm,re.M)
    vblock=re.search(r'^videos:\n((?:  - .*\n?)*)',fm,re.M)
    if vblock and len(vblock.group(1).strip().split('\n'))!=len(vids): E.append('video row not in the expected one-line form')
    if vids and hub[slug]=='pulmonology': E.append('videos on a pulmonology page')
    emb=0; seen=set()
    for pl,vid,ti,du,up,ok,rest in vids:
        if pl not in ('youtube','instagram'): E.append('video platform '+pl)
        if not re.fullmatch(r'[A-Za-z0-9_-]{6,20}',vid): E.append('video id '+vid)
        if vid in NEVER: E.append('excluded video '+vid)
        if vid in seen: E.append('dup video '+vid)
        seen.add(vid)
        if not re.fullmatch(r'\d{4}-\d{2}-\d{2}',up): E.append('video date '+up)
        if not ti or len(ti)>90: E.append('video title length')
        if ok=='true' and 'display: link' not in rest: emb+=1
    if emb>2: E.append(f'{emb} approved video embeds (max 2)')
    links=re.findall(r'\]\((/[^)]+)\)',body)
    for L in links:
        if L not in routes: E.append('bad link '+L)
        if L==f'/{hub[slug]}/{slug}/': E.append('self link')
    if len(set(links))!=len(links): E.append('dup link target')
    for r in re.search(r'^related: \[(.*)\]',fm,re.M).group(1).split(','):
        r=r.strip()
        if r not in slugs and '/'+r+'/' not in extra: E.append('bad related '+r)
    def wc(n): return len(re.sub(r'[#*|>\[\]()]',' ',S.get(n,'')).split())
    core=sum(wc(n) for n in ['Answer','Feel','Kinds','Understand','Signature'])
    total=len(re.sub(r'[#*|>]',' ',body).split())
    conf=len(re.findall(r'\[CONFIRM',s))
    rows.append((hub[slug],slug,core,total,len(links),fq,conf,len(kick),acc))
    if E: errs+=1; print(slug,E)
print('\nhub,slug,core,total,inlineLinks,faqs,confirms,kickers,accents')
for r in rows: print(','.join(map(str,r)))
print('\nicons',json.dumps({k:len(v) for k,v in sorted(icons.items())}))
print('errors in',errs,'files')
sys.exit(1 if errs else 0)
