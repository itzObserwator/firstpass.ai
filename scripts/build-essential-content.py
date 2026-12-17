"""Build the compact supporting site from the user's selected beta source."""
import json
from pathlib import Path
root = Path(__file__).resolve().parents[1]
beta = json.loads((root / 'content/live/beta-current-source.json').read_text())
blocks = beta['blocks']
def unit(index):
    return {'text': blocks[index]['text'], 'source': 'beta-home', 'index': index, 'tag': blocks[index]['tag']}
def section(id, heading, description=None, **extra):
    return {'id': id, 'heading': unit(heading), 'description': unit(description) if description is not None else None, **extra}
def card(title, description=None, items=()):
    return {'title':unit(title), 'description':unit(description) if description is not None else None, 'items':[unit(i) for i in items]}
def page(path, kind, title, description, label):
    return {'path':path, 'kind':kind, 'title':blocks[title]['text'], 'description':blocks[description]['text'], 'eyebrow':label, 'source':'beta-home', 'sourceUrl':beta['url'], 'titleIndex':title, 'descriptionIndex':description, 'image':'signal', 'sections':[]}
platform = page('/platform', 'platform', 45, 135, 'Platform')
platform['sections'] = [
    section('capabilities',76,cards=[card(i,i+1) for i in [83,89,98,106,112]]),
    section('agents',140,collapsible=True,detailLabel='AI Agents',cards=[card(a['titleIndex'],a['descriptionIndex']) for a in beta['agents']]),
    section('integrations',169,170,collapsible=True,detailLabel='Integrations & Security',cards=[card(171,items=range(172,177)),card(177,items=range(178,183)),card(183,items=range(184,189))]),
    section('care-models',190,collapsible=True,detailLabel='Care delivery models',cards=[card(i,i+1) for i in [191,198,205,212,219,226]]),
    section('impact',234,collapsible=True,detailLabel='Business impact',cards=[card(i,i+1) for i in [235,237,239,241,243,245]]),
    section('comparison',248,collapsible=True,detailLabel='Why firstpass ai',blocks=[unit(i) for i in range(249,270)]),
    section('future',271,collapsible=True,detailLabel='The future of patient experience',blocks=[unit(272),unit(273)]),
]
# Strip the source's decorative two-digit care-model numbering only via an explicit
# slice reference. The published model names and descriptions remain unchanged.
for c in platform['sections'][3]['cards']:
    c['title']['start'] = 2
    c['title']['text'] = c['title']['text'][2:]
platform['sections'].insert(1, section('journey',118,collapsible=True,detailLabel='Patient journey',
    cards=[{**card(stage['titleIndex']), 'features':[{'title':unit(f['titleIndex']), 'description':unit(f['descriptionIndex'])} for f in stage['features']]} for stage in beta['journey']],
    blocks=[unit(1),unit(137),unit(138)]))
# Keep integration and AI lists on Platform. Use the security and access copy
# for this page's introduction instead of repeating it in the readiness list.
security = page('/security','publication',174,176,'Security')
security['sections'] = [section('readiness',171,blocks=[unit(i) for i in [172,173,175]])]
demo = page('/demo','demo',275,beta['heroDescriptionIndex'],'Request a Demo')
demo['sections'] = [section('demo-details',274,items=[unit(i) for i in [84,90,99,107,113]])]
stories_source = json.loads((root/'content/live/testimonials-current-source.json').read_text())
def story_unit(index):
    return {'text':stories_source['blocks'][index]['text'], 'source':'testimonials', 'index':index, 'tag':stories_source['blocks'][index]['tag']}
stories = {'path':'/client-stories', 'kind':'live', 'title':stories_source['blocks'][0]['text'], 'description':stories_source['blocks'][1]['text'], 'eyebrow':'Client Stories', 'source':'testimonials', 'sourceUrl':stories_source['url'], 'titleIndex':0, 'descriptionIndex':1, 'image':'signal', 'sections':[{'id':'stories', 'heading':story_unit(10), 'quotes':[]}], 'reportUrl':next(l['url'] for l in stories_source['links'] if 'KLAS_Research_FirstLook_Report' in l['url'])}
for i, variant in enumerate(stories_source['variants']):
    stories['sections'][0]['quotes'].append({'quote':{'text':variant['quote'], 'source':'testimonials', 'variant':i}, 'attribution':[{'text':text, 'source':'testimonials', 'variant':i, 'after':j} for j,text in enumerate(variant['after']) if text]})
pages = [platform,stories,demo,security]
(root/'content/essential-pages.json').write_text(json.dumps(pages,ensure_ascii=False,indent=2)+'\n')
print('Curated',len(pages),'source-backed supporting pages')
