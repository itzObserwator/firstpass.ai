# Rebuild route content and explicit coverage dispositions from the checked-in live snapshot.
# The snapshot is evidence, not instructions. No public HTML is executed.
import json,re,pathlib
root=pathlib.Path(__file__).resolve().parents[1]
data=json.loads((root/'content/live/source.json').read_text())
paths={'about.html':'/about','pricing.html':'/pricing','agent-access.html':'/ai-agents/patient-access','agent-eligibility.html':'/ai-agents/insurance-eligibility','agent-intake.html':'/ai-agents/digital-intake','agent-comms.html':'/ai-agents/patient-communication','agent-revenue.html':'/ai-agents/revenue','agent-experience.html':'/ai-agents/experience','agent-reputation.html':'/ai-agents/reputation','agent-growth.html':'/ai-agents/growth'}
prod={'/':'/platform-overview','/platform':'/platform','/request-demo':'/demo'}
for p in data:
 u=p['url'];key=u.split('/')[-1] if '/beta/' in u else u.split('#')[-1]
 p['destination']=paths.get(key,'/platform') if '/beta/' in u else prod.get(key,key)
source_map={p['url']:p['destination'] for p in data}
def href(u):
 if u in source_map:return source_map[u]
 if u.startswith('https://firstpass.ai/beta/') and '#' in u:
  return {'demo':'/demo','top':'/','platform':'/platform','agents':'/ai-agents','solutions':'/solutions','why':'/why-firstpass','trust':'/integrations'}.get(u.split('#')[-1],'/platform')
 return u
exclude={'Request a demo','Request Demo','Request a Demo','See pricing','See the platform','View agent','Learn more','Read More','Explore the Platform','Explore Journey Intelligence','Schedule a personalized demo','Talk to a solutions expert','Get started','Hover a stage to see capabilities'}
pages={};sources=[];dispositions=[];new=[]
existing={'/platform','/about','/demo','/ai-agents/patient-access','/ai-agents/insurance-eligibility','/ai-agents/digital-intake','/ai-agents/patient-communication','/ai-agents/revenue','/ai-agents/experience','/ai-agents/reputation','/ai-agents/growth'}
# Each source unit is accounted for. Shared controls and unhydrated decorative
# counters are explicitly recorded, rather than silently claimed as covered.
for si,p in enumerate(data):
 sourceid=f's{si:02}';url=p['url'];dest=p['destination'];blocks=p['blocks'];seen=set();allblocks=[]
 for i,b in enumerate(blocks):
  if url=='https://firstpass.ai/#/' and i==62: allblocks.append((None,{'tag':'H2','text':'Illustrative journey console'}))
  if url.endswith('/beta/index.html') and i==104: allblocks.append((None,{'tag':'H2','text':'Illustrative growth campaign'}))
  allblocks.append((None,b))
  seen.add((b['tag'],b['text']))
 for variant in p['variants']:
  additions=[]
  vb=variant['blocks']
  if dest=='/testimonials':
   qi=next(i for i,b in enumerate(vb) if b['tag']=='BLOCKQUOTE')
   vb=vb[max(0,qi-1):next((i for i in range(qi+1,len(vb)) if vb[i]['text']=='Ready to join them?'),len(vb))]
  for b in vb:
   pair=(b['tag'],b['text'])
   if pair not in seen or dest=='/testimonials':additions.append((variant['label'],b));seen.add(pair)
  if additions:allblocks.append((variant['label'],{'tag':'H2','text':vb[0]['text'] if dest=='/testimonials' else variant['label']}));allblocks.extend(additions)
 sources.append({'id':sourceid,'url':url,'retrieved':p['retrieved'],'title':p['title'],'blocks':blocks,'variants':[{'label':v['label'],'blocks':v['blocks']} for v in p['variants']],'fields':p['fields'],'links':p['links']})
 h1=next(b['text']for b in blocks if b['tag']=='H1');hi=next(i for i,b in enumerate(blocks)if b['tag']=='H1');desc=next((b['text']for b in blocks[hi+1:] if b['tag']=='P'),'')
 if dest not in existing and dest not in [n['path']for n in new]:
  label= {'/pricing':'Pricing','/resources':'Resources','/testimonials':'Client stories','/platform-overview':'Patient experience','/platform-architecture':'Platform architecture','/privacy-policy':'Privacy','/terms-of-service':'Terms','/hipaa-compliance':'HIPAA compliance'}.get(dest,h1 if len(h1)<40 else dest.split('/')[-1].replace('-',' ').title())
  new.append({'path':dest,'kind':'publication' if dest in ['/privacy-policy','/terms-of-service','/hipaa-compliance'] else 'live','title':h1,'description':desc,'eyebrow':label,'image':'rocks' if 'policy' in dest or 'service' in dest else 'branch','parent':'/platform-architecture' if dest.startswith('/platform-architecture/') else None})
 # Source beta homepage content is distributed to the relevant detail pages.
 betaindex=url.endswith('/beta/index.html');group='';current=None;sectionidx=0
 for bi,(variant,b) in enumerate(allblocks):
  uid=f'{sourceid}-b{bi:03}';text=b['text'];tag=b['tag'];target=dest
  reason=None
  if text in exclude:reason='Shared navigation/conversion control; functional links retained in the page shell and related navigation.'
  elif tag=='TEXT' and re.fullmatch(r'[-★◎◉◌◈⟡⟢⟣⟤→↗·]+',text):reason='Decorative glyph.'
  elif tag=='P' and text.startswith('AI Agents /'):reason='Breadcrumb; represented by local breadcrumb navigation.'
  elif url=='https://firstpass.ai/#/' and not variant and b in blocks[165:177]:reason='Unhydrated decorative counter starts at zero; not a published outcome value.'
  elif tag=='TEXT' and len(text)==1 and text.isalpha():reason='Decorative avatar initial in illustrative screen.'
  if betaindex:
   if tag=='H2':group=text
   if 'digital workforce' in group or group=='Illustrative growth campaign':target='/ai-agents'
   elif group.startswith('Fits into'):target='/integrations'
   elif group.startswith('Built for every'):target='/solutions'
   elif group.startswith('Measurable') or group.startswith('Most vendors'):target='/why-firstpass'
   elif group.startswith('Healthcare is evolving') or group.startswith('Replace fragmented'):target='/about'
   else:target='/platform'
  entry={'id':uid,'source':sourceid,'tag':tag,'text':text,'destination':target}
  if reason:entry['excluded']=reason;dispositions.append(entry);continue
  if dest not in pages:pages.setdefault(dest,[])
  sections=pages.setdefault(target,[])
  if tag in ['H1','H2'] or current is None or current['destination']!=target:
   sectionidx+=1
   current={'id':f'{sourceid}-section-{sectionidx}','source':sourceid,'sourceUrl':url,'destination':target,'title':text if tag in ['H1','H2'] else ('Illustrative sample' if '/agent-' in url else 'Overview'),'blocks':[],'links':[],'sample': ('/agent-' in url and tag!='H2' and bi>=hi and not any(x['tag']=='H2' for _,x in allblocks[:bi])) or text in ['Illustrative journey console','Illustrative growth campaign'],'variant':variant}
   sections.append(current)
  item={'id':uid,'tag':tag,'text':text}
  if 'rows'in b:item['rows']=b['rows']
  # Rich source links are restricted to known content destinations or the
  # original canonical articles. No captured markup is executed.
  candidates=[l for l in p['links'] if l['text'].strip()==text and l['href'].startswith(('https://firstpass.ai','https://vectramind.com'))]
  if candidates and tag=='TEXT' and href(candidates[0]['href'])!=target:item['href']=href(candidates[0]['href'])
  if re.fullmatch(r'[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}',text): item['href']='mailto:'+text
  current['blocks'].append(item);dispositions.append(entry)
 # Resource article links maintain the source order.
 if dest=='/resources':
  articles=[l['href']for l in p['links']if l['text'].strip()=='Read More']
  ai=0
  for sec in pages[dest]:
   for b in sec['blocks']:
    if b['tag']=='H3' and ai<len(articles):b['href']=articles[ai];ai+=1
 # Add links to all substantive linked source pages so details remain discoverable.
 links=[];visited=set()
 for l in p['links']:
  u=href(l['href']);label=l['text'].strip()
  if not label or u in visited or u==dest or not u.startswith('/') or u=='/':continue
  visited.add(u);links.append({'label':label,'href':u})
 if pages.get(dest):pages[dest][-1]['links']=links
(root/'content/live/source.json').write_text(json.dumps(sources,ensure_ascii=False,indent=2)+'\n')
(root/'content/live/pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2)+'\n')
(root/'content/live/coverage.json').write_text(json.dumps(dispositions,ensure_ascii=False,indent=2)+'\n')
(root/'content/live/routes.json').write_text(json.dumps(new,ensure_ascii=False,indent=2)+'\n')
print('sources',len(sources),'new routes',len(new),'blocks',len(dispositions),'rendered',sum(not b.get('excluded')for b in dispositions))
