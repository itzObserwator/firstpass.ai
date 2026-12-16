"""Select exact published text. Refresh the capture before rerunning this builder."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
source_file = root / 'content/live/platform-depth-source.json'
snapshot = json.loads(source_file.read_text())
docs = {d['id']: d for d in snapshot['documents']}
beta = json.loads((root / 'content/live/beta-current-source.json').read_text())

def unit(doc, index, start=None, end=None):
    block = docs[doc]['blocks'][index]
    result = {'text': block['text'][start:end], 'source': doc, 'index': index}
    if start is not None: result['start'] = start
    if end is not None: result['end'] = end
    return result

def at(doc, text):
    matches = [i for i,b in enumerate(docs[doc]['blocks']) if b['text'] == text]
    if len(matches) > 1:
        headings = [i for i in matches if docs[doc]['blocks'][i]['tag'] in ['H1','H2','H3','H4']]
        if len(headings) == 1: matches = headings
    assert len(matches) == 1, (doc,text,matches)
    return unit(doc, matches[0])

def pair(doc, title):
    title = at(doc,title)
    description = unit(doc, title['index'] + 1)
    assert docs[doc]['blocks'][description['index']]['tag'] == 'P'
    return {'title':title,'description':description}

def h3pairs(doc, start=0, end=None):
    blocks = docs[doc]['blocks']
    return [pair(doc,b['text']) for i,b in enumerate(blocks) if i >= start and (end is None or i < end) and b['tag']=='H3']

architecture='main-platform-architecture'
workflow='main-platform-architecture-engagement-workflows'
intelligence='main-platform-architecture-journey-intelligence'
experience='main-platform-architecture-patient-experience'
integrations='main-platform-architecture-integrations'
analytics='main-platform-architecture-analytics'
roles='main-platform-architecture-ai-agents'
security='main-hipaa-compliance'
channels_doc=docs['main-home-care-3']
for channel in ['RCS','SMS','Email','WhatsApp','Push','iMessage','Telegram']:
    if not any(b['text']==channel for b in channels_doc['blocks']):
        lines=channels_doc['text'].splitlines()
        assert channel in lines
        channels_doc['blocks'].append({'tag':'TEXT','text':channel,'extractedFrom':'renderedText','line':lines.index(channel)})
source_file.write_text(json.dumps(snapshot,indent=2,ensure_ascii=False)+'\n')
modules=[]
for slug,title,doc in [('journey-intelligence','Journey Intelligence',intelligence),('patient-experience','Patient Experience',experience),('engagement-workflows','Engagement Workflows',workflow),('ai-agents','AI Agents',roles),('integrations','Integrations',integrations),('analytics','Analytics & Visibility',analytics)]:
    item={'id':slug,**pair(architecture,title),'sourceUrl':docs[doc]['url'],'features':[],'items':[],'workflow':[]}
    if doc==intelligence: item['features']=h3pairs(doc)
    if doc==experience: item['features']=[pair(doc,t) for t in ['Sentiment Engine','Experience Scoring','Segment-Level personalization','HIPAA-Safe Feedback Loops']]
    if doc==roles:item['features']=h3pairs(doc)
    if doc==workflow:
        for i in [15,22,29,36,43]:
            item['workflow'].append({'trigger':unit(doc,i),'action':unit(doc,i+2),'channel':unit(doc,i+3),'timing':unit(doc,i+4)})
    if doc==analytics:
        item['features']=[{'title':at(doc,'Live Operations Dashboard'),'description':unit(doc,2)},
                          {'title':at(doc,'Journey Volume & Engagement Trend'),'description':at(doc,'Last 7 months — active journeys vs. engagement events')}]
        item['items']=[at(doc,t) for t in ['Active Journeys','Engagement Rate','Open Alerts','Care Gaps Closed (today)','Critical — Immediate action required','High — Escalation within 2 hours','Medium — Review by EOD','Low — Monitoring active','Care Gap Closure Rate']]
    if doc==integrations:item['items']=[at(architecture,t) for t in ['EMR / EHR connectivity','HL7 FHIR & APIs','Real-time data sync','Secure data fabric']]
    modules.append(item)

agents=[]
titles=['Patient Access Agent','Insurance & Eligibility Agent','Digital Intake Agent','Patient Communication Agent','Revenue Agent','Experience Agent','Reputation Agent','Growth Agent']
ids=['access','eligibility','intake','comms','revenue','experience','reputation','growth']
for title,slug in zip(titles,ids):
    doc='beta-agent-'+slug; blocks=docs[doc]['blocks']
    cap=at(doc,'What the '+title+' handles.')['index']
    cap_end=next((i for i,b in enumerate(blocks) if i>cap and b['tag']=='H2'),len(blocks))
    capabilities=h3pairs(doc,cap+1,cap_end)
    if slug=='access': steps=h3pairs(doc,0,cap)
    else:
        start=at(doc,'Runs on its own. Hands off what needs a person.')['index']
        end=at(doc,'Part of one operating system.')['index']
        steps=h3pairs(doc,start+1,end)
    assert len(steps)>=3 and len(capabilities)>=5
    related_index=next(i for i,b in enumerate(blocks) if 'View agent' in b['text'])
    text=blocks[related_index]['text']; related=[]
    for other,other_slug in zip(titles,ids):
        start=text.find(other)
        if start>=0: related.append({'title':unit(doc,related_index,start,start+len(other)), 'href':'#agent-'+other_slug})
    assert len(related)==3
    agents.append({'id':'agent-'+slug,'title':title,'sourceUrl':docs[doc]['url'],'capabilities':capabilities,'workflow':steps,'related':related})

directory=[]
for title in ['Electronic Health Records','Hospital Information Systems','Quality Management Systems','Billing & Revenue Cycle']:
    index=at(integrations,title)['index']
    directory.append({'title':unit(integrations,index),'items':[unit(integrations,index+i) for i in range(1,7)]})

result={
 'overview':{'title':at('main-platform','From Illness to Wellness. One Experience. One Platform.'),
             'paragraphs':[unit('main-home-care-3',1),{'text':beta['blocks'][beta['heroDescriptionIndex']]['text'],'source':'beta-home','index':beta['heroDescriptionIndex']}],
             'sourceUrl':docs['main-home-care-3']['url']},
 'architecture':{'title':at(architecture,'Six modules. One intelligence layer.'),'description':unit(architecture,2),'sharedData':unit(architecture,11),'sourceUrl':docs[architecture]['url'],'modules':modules},
 'audiences':{'title':at(architecture,'The Firstpass Four'),'description':unit(architecture,14),'cards':[pair('audience-'+str(i),title) for i,title in enumerate(['Patients','People / Caregivers','Providers / Hospitals','Performance'])]},
 'communications':{'title':at(experience,'Meet patients on every channel they use'),'description':unit(experience,56),'sourceUrl':docs[experience]['url'],
  'channels':[at('main-home-care-3',t) for t in ['RCS','SMS','Email','WhatsApp','Push','iMessage','Telegram']] + [at(workflow,'AI Voice Agent'),at(workflow,'In-Portal')],
  'channelDescriptions':[pair(workflow,t) for t in []]},
 'integrations':{'title':at(integrations,'How data flows through firstpass ai'),'sourceUrl':docs[integrations]['url'],'steps':h3pairs(integrations,0,20),
                 'directoryTitle':at(integrations,'Integration Directory'),'directory':directory},
 'agents':agents,
 'security':{'sourceUrl':docs[security]['url'],'features':h3pairs(security,0,10),'controls':[unit(security,i) for i in range(38,45)],'baaTitle':at(security,'Business Associate Agreement (BAA)'), 'baa':[unit(security,13),unit(security,14)]}
}
(root/'content/platform-depth.json').write_text(json.dumps(result,indent=2,ensure_ascii=False)+'\n')
print('Selected six modules, four audiences, eight detailed agents, five workflow steps, 24 connectors and published safeguards.')
