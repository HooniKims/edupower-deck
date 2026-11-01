from pathlib import Path
from html.parser import HTMLParser
from collections import Counter
import json,re,hashlib,zipfile,xml.etree.ElementTree as ET
R=Path.cwd();O=R/'_orchestration';S=O/'storyboard';P=O/'script';d=json.loads((S/'story_data.json').read_text());ss=d['slides'];errors=[]
class SpeechParser(HTMLParser):
 def __init__(self):super().__init__();self.on=False;self.items=[];self.cur=''
 def handle_starttag(self,tag,attrs):
  if tag=='p' and dict(attrs).get('class')=='speech':self.on=True;self.cur=''
 def handle_data(self,data):
  if self.on:self.cur+=data
 def handle_endtag(self,tag):
  if tag=='p' and self.on:self.items.append(self.cur);self.on=False
expected=[p['text'] for s in ss for p in s['steps']]
for filename in ['발표대본.html','notes_fragments.html']:
 parser=SpeechParser();parser.feed((P/filename).read_text())
 if parser.items!=expected:errors.append(filename+'의 단계별 본문 불일치')
for s in ss:
 if len(s['steps'])!=len(s['cues']):errors.append(s['id']+' 단계수 불일치')
 if len(s['sub'])>3:errors.append(s['id']+' 보조 문구 초과')
 if s['speech_seconds_at_300']>s['seconds']:errors.append(s['id']+' 낭독 시간 초과')
 for p in s['paras']:
  if p not in (P/'발표대본.md').read_text():errors.append(s['id']+' MD 원문 누락')
  if p not in (S/'storyboard.md').read_text():errors.append(s['id']+' 스토리보드 원문 누락')
 for r in s['refs']:
  if not Path(r['path']).is_file():errors.append('출처 없음 '+r['path'])
for sid,v in d['signature'].items():
 s=next(x for x in ss if x['id']==sid)
 if len(s['steps'])!=v['steps']:errors.append(sid+' 시그니처 단계수 불일치')
if d['signature']['s01']['fields']['.sig-question']!=d['signature']['s36']['fields']['.sig-echo data-from']:errors.append('오프닝·엔딩 질문 불일치')
if len(ss)!=36 or sum(s['seconds'] for s in ss)!=1800:errors.append('분량·시간 불일치')
if len(d['qa'])!=10:errors.append('질의응답 개수 불일치')
full=''.join(expected);forbidden=['혁신적인','시너지','가슴 벅찬','소중한 경험','잊지 못할','—','–']
hits={w:full.count(w) for w in forbidden if w in full}
if hits:errors.append('점검 대상 표현 '+str(hits))
with zipfile.ZipFile(d['sources']['C5']) as z:
 c5=''.join(t.text or '' for n in z.namelist() if n.startswith('Contents/section') and n.endswith('.xml') for t in ET.fromstring(z.read(n)).iter() if t.tag.endswith('}t'))
normal=lambda x:re.sub(r'\s+','',x)
quote_results=[]
for s in ss:
 for q in s['protected_quotes']:
  if 'C5' in [r['id'] for r in s['refs']]:
   found=normal(q) in normal(c5);quote_results.append({'장':s['number'],'인용':q,'C5원문일치_공백제외':found})
   if not found:errors.append(s['id']+' C5 직접 인용 원문 불일치')
kms=(O/'research/kms_0921_reflection.md').read_text()
for q in ss[23]['protected_quotes']:
 if q not in kms:errors.append('KMS21 보호 인용 누락')
if d['signature']['s24']['steps']!=4:errors.append('climax 4단계 계약 위반')
if len(ss[30].get('matrix_rows',[]))!=5:errors.append('목적 매트릭스 5행 아님')
for s in ss:
 if s['block'] in (2,3) and not s.get('purpose_tags'):errors.append(s['id']+' 목적 태그 없음')
total=sum(s['spoken_chars'] for s in ss)
if not 8500<=total<=9000:errors.append('본문 분량 범위 이탈')
r={'상태':'통과' if not errors else '오류','장수':len(ss),'총초':sum(s['seconds'] for s in ss),'본문자수_공백문장부호포함':total,'낭독분_300자기준':round(total/300,2),'쉼조작초':round(1800-total/5,1),'블록별초':{str(b):sum(s['seconds'] for s in ss if s['block']==b) for b in range(1,6)},'총단계수':len(expected),'내부클릭수':sum(s['internal_clicks'] for s in ss),'Q&A':len(d['qa']),'시그니처장':{sid:v['steps'] for sid,v in d['signature'].items()},'계획모션용어수':len(set(m for s in ss for m in s['motions'])),'계획생성이미지수':sum(s['image']!='없음' for s in ss),'C5인용검증':quote_results,'미확정':['KMS21과 C5의 수업 시간·모둠 집계 범위 차이','DOC19 HWPX 렌더링','학생얼굴 사용판단과 개인정보 크롭','실제 발표 리허설·덱 단계 대응'],'오류':errors,'검증범위':'문자열·출처파일존재·시간·단계 계약의 정적 검사. HTML 인쇄 렌더링은 총괄이 별도 수행. 실제 덱은 미구현.'}
(S/'story_validation.json').write_text(json.dumps(r,ensure_ascii=False,indent=2));print(json.dumps(r,ensure_ascii=False,indent=2))
