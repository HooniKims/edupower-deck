from pathlib import Path
from html.parser import HTMLParser
import json,hashlib,re
root=Path(__file__).resolve().parents[2];deck=root/'deck';data=json.loads((root/'_orchestration/storyboard/story_data.json').read_text());manifest=json.loads((deck/'build/build_manifest.json').read_text())
class Parser(HTMLParser):
 def __init__(self):super().__init__();self.assets=[];self.slides=[];self.notes=[];self.innote=False
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag=='section':self.slides.append(a)
  if tag=='aside' and a.get('class')=='notes':self.innote=True;self.notes.append('')
  for k in ['src','href','poster']:
   if k in a and not a[k].startswith(('data:','#')):self.assets.append(a[k])
 def handle_endtag(self,tag):
  if tag=='aside':self.innote=False
 def handle_data(self,x):
  if self.innote:self.notes[-1]+=x
p=Parser();p.feed((deck/'index.html').read_text());errors=[]
for a in p.assets:
 if not (deck/a).is_file():errors.append('Missing asset '+a)
assert len(p.slides)==len(data['slides'])==36
for html,s in zip(p.slides,data['slides']):
 if int(html['data-steps'])!=len(s['steps']):errors.append('Steps '+s['id'])
for note,s in zip(p.notes,data['slides']):
 if not note.startswith('\n\n'.join(s['paras'])):errors.append('Notes '+s['id'])
baseline=root/'_orchestration/qa/feedback01_signature_before.json'
if baseline.exists():
 for path,expected in json.loads(baseline.read_text()).items():
  if hashlib.sha256((root/path).read_bytes()).hexdigest()!=expected:errors.append('Signature changed '+path)
else:
 for file,folder in [('scenes-signature.js','js'),('signature.css','css')]:
  if (root/'_orchestration/claude_signature'/file).read_bytes()!=(deck/folder/file).read_bytes():errors.append('Signature changed '+file)
if hashlib.sha256((root/'_orchestration/storyboard/story_data.json').read_bytes()).hexdigest()!=manifest['sha256']:errors.append('Source changed after build')
report={'slides':len(p.slides),'steps':sum(int(x['data-steps']) for x in p.slides),'asset_references':len(p.assets),'generated_images':len(list((deck/'assets/img/gen').glob('G*.png'))),'notes_match':len(p.notes),'errors':errors,'browser_validation':'감독 Claude 담당, 이 정적 점검에서는 미실시'}
print(json.dumps(report,ensure_ascii=False,indent=2));(deck/'build/static_check.json').write_text(json.dumps(report,ensure_ascii=False,indent=2))
raise SystemExit(bool(errors))
