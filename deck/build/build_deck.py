#!/usr/bin/env python3
"""story_data.json을 유일한 원고 입력으로 사용해 오프라인 덱을 생성한다."""
from pathlib import Path
import json,html,re,hashlib,unicodedata,struct
ROOT=Path(__file__).resolve().parents[2]; DECK=ROOT/'deck'; O=ROOT/'_orchestration'
source=O/'storyboard/story_data.json'; raw=source.read_bytes(); data=json.loads(raw); slides=data['slides']
def e(x): return html.escape(str(x),quote=True)
def txt(x): return e(x).replace('\n','<br>')
acts={'起':'ki','承':'seung','轉':'jeon','結':'gyeol'}
fonts=[]
for i,p in enumerate(sorted((DECK/'assets/fonts').glob('*.woff2')),1): fonts.append(f'@font-face{{font-family:Paperlogy;src:url(../assets/fonts/{p.name}) format("woff2");font-weight:{i*100};font-display:swap}}')
(DECK/'css/fonts.css').write_text('\n'.join(fonts))
# 문서의 출처 표기를 보존한다.
docmeta={}
for line in (O/'research/doc_cuts.md').read_text().splitlines():
 m=re.match(r'\| (DOC\d+) \| \[([^]]+)\].*?>\) ([^|]+)\|',line)
 if m: docmeta[m[1]]=unicodedata.normalize('NFC',m[2])+' · '+m[3].strip()
docmeta['DOC19']='자기수업성찰 평가서(9월21일_김형훈).hwpx · 배운 내용·지도 방법·개선할 점'
docmeta['DOC20']='자기수업성찰 평가서(9월21일_강미선).hwp · 배운 내용·지도 방법·개선할 점'
def doc(cut):
 p=DECK/f'assets/docs/{cut}.png'
 if not p.exists(): return ''
 return f'<figure class="doc-sheet"><div class="doc-window"><img src="assets/docs/{cut}.png" alt="{e(cut)} 문서 원문"><i class="doc-highlight"></i></div><figcaption>{e(docmeta.get(cut,cut))}</figcaption></figure>'
def refs(s): return '\n'.join(r['path']+' · '+r.get('location','') for r in s.get('refs',[]))
def chart():
 records=json.loads((O/'research/sensor_data.json').read_text())['파일']; files=[r for r in records if r['모둠']=='1모둠']; out=[]
 for key,unit in [('온도_C','온도 °C'),('압력_kPa','압력 kPa')]:
  vals=[r[key] for f in files for r in f['측정값'] if r[key] is not None]; lo=min(vals);hi=max(vals); tmax=max(f['통계']['시간_s']['최대'] for f in files);paths=[]
  for j,f in enumerate(files):
   coords=[(85+r['시간_s']/tmax*1390,230-(r[key]-lo)/(hi-lo)*180) for r in f['측정값'] if r[key] is not None]
   d='M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in coords)
   paths.append(f'<path class="chart-line" d="{d}" stroke="{["#33e1d0","#ffb35c"][j]}"/>')
  out.append(f'<div class="chart-panel"><h3>{unit}</h3><svg viewBox="0 0 1560 280" role="img" aria-label="1모둠 {unit} 실측 그래프"><path class="axis" d="M85 30 V230 H1475"/><text x="0" y="52">{hi:g}</text><text x="0" y="230">{lo:g}</text><text x="85" y="270">0</text><text x="1290" y="270">{tmax:g}초</text>{"".join(paths)}</svg></div>')
 out.append('<p class="chart-stats">'+''.join(f'<span>{e(f["조건"])} <b class="count" data-to="{f["행수"]}">{f["행수"]}</b>개 측정점</span>' for f in files)+'</p>')
 out.append('<p class="chart-key">'+ '　'.join(f'<span style="color:{["#33e1d0","#ffb35c"][j]}">{e(f["조건"])} · {e(f["파일명"])} · 내부 날짜 {e(", ".join(f["내부_날짜"]))}</span>' for j,f in enumerate(files))+'</p>')
 return ''.join(out)
def rich(value):
 result=txt(value)
 for tag in ['br','em','/em']:result=result.replace('&lt;'+tag+'&gt;','<'+tag+'>')
 return result
def signature(s,bg):
 scene=s['scene']; fields=data['signature'][s['id']]['fields']
 def f(key):return rich(fields.get(key,''))
 if scene=='sig-opening':
  words=fields['.sig-title'].split();lines=[];line=''
  for w in words:
   if len(line+' '+w)>22 and line:lines.append(line);line=w
   else:line=(line+' '+w).strip()
  if line:lines.append(line)
  team=''
  for i,v in enumerate(fields['.sig-team'].split('/')):
   m=re.match(r'(.+?)\((.+)\)',v.strip())
   team+=('<li class="school">'+txt(v.strip())+'</li>') if i==0 else ('<li>'+txt(m[1])+'<small>'+txt(m[2])+'</small></li>' if m else '<li>'+txt(v.strip())+'</li>')
  return '<video class="sig-bgvideo" src="assets/video/opening_bg.mp4" poster="assets/video/opening_bg.jpg" muted loop playsinline preload="auto"></video><div class="sig-veil"></div><canvas class="sig-field"></canvas>'+f'<p class="sig-kicker">{f(".sig-kicker")}</p><h2 class="sig-question">{f(".sig-question")}</h2><h1 class="sig-title">'+''.join('<span class="l">'+txt(t)+'</span>' for t in lines)+f'</h1><p class="sig-sub">{f(".sig-sub")}</p><ul class="sig-team">{team}</ul>'
 if scene=='sig-chapter':return bg+f'<div class="sig-han"></div><p class="sig-act-en">{f(".sig-act-en")}</p><h2 class="sig-act-title">{f(".sig-act-title")}</h2><p class="sig-act-sub">{f(".sig-act-sub")}</p>'
 if scene=='sig-climax':return bg+f'<canvas class="sig-field"></canvas><div class="sig-sweep"></div><figure class="sig-quote"><blockquote data-to="{e(fields.get(".sig-quote blockquote data-to",""))}">{f(".sig-quote blockquote")}</blockquote><figcaption>{f(".sig-quote figcaption")}</figcaption></figure><div class="sig-evidence"><b>{f(".sig-evidence b")}</b><span>{f(".sig-evidence span")}</span></div><h2 class="sig-insight">{f(".sig-insight")}</h2><p class="sig-insight-sub">{f(".sig-insight-sub")}</p>'
 return bg+f'<canvas class="sig-field"></canvas><p class="sig-echo" data-from="{e(fields[".sig-echo data-from"])}" data-to="{e(fields[".sig-echo data-to"])}">{f(".sig-echo")}</p><h2 class="sig-final">{f(".sig-final")}</h2><p class="sig-thanks">{f(".sig-thanks")}</p><p class="sig-credits">{f(".sig-credits")}</p>'
# 장면 내용은 원고 JSON과 검증한 근거 JSON에서만 가져온다.
verified=json.loads((DECK/'build/verified_content.json').read_text())
assetfile=O/'research/feedback01_assets.json'
evidence=json.loads(assetfile.read_text()) if assetfile.exists() else {}
focusfile=O/'research/feedback01_doc_focus.json'
focusmap=json.loads(focusfile.read_text()).get('documents',{}) if focusfile.exists() else {}
def ev(s):return evidence.get('slides',{}).get(s['id'],{})
def shortname(name):
 name=unicodedata.normalize('NFC',name)
 replacements=[('가산점부여계획','가산점부여계획(2026)'),('공개수업 포스터','공개수업 포스터'),('중간점검 보고서_2차','2차 중간점검 보고서'),('중간점검보고서_1차','1차 중간점검 보고서'),('연구계획서','연구계획서'),('자기수업성찰','자기수업성찰')]
 for key,label in replacements:
  if key in name:return label+(' · 김형훈' if '김형훈' in name else ' · 강미선' if '강미선' in name else '')
 name=re.sub(r'^2026(?:학년도)?\s*(?:학교교육력제고|학교교육력 제고)\s*','',name)
 return re.sub(r'\.(pdf|hwpx?|md|txt|csv)$','',name)[:46]
def shortrefs(s):
 return ' / '.join(shortname(Path(r['path']).name)+' '+r.get('location','').split(';')[0][:25] for r in s.get('refs',[])[:2])
def imageasset(a,alt='',cls=''):
 if isinstance(a,dict):a=a.get('asset',a.get('path',''))
 return f'<img class="{cls}" src="{e(a)}" alt="{e(alt)}">' if a else ''
def keyblock(s):
 v=verified.get(s['id'],{}); v={**v,**({'key':s['key']} if s.get('key') else {}),**({'key_label':s['key_label']} if s.get('key_label') else {})}; text=v.get('key') or (s['sub'][0].split('·')[0] if s['sub'] else s['screen'].split()[0]); text=text if len(text)<=10 or v.get('key') else text.split()[0]; label=v.get('key_label','')
 return f'<div class="mega-key"><strong>{txt(text)}</strong>'+ (f'<small>{txt(label)}</small>' if label else '')+'</div>'
def icon(kind):
 paths={'plan':'M18 14h44v58H18z M28 30h24 M28 42h24 M28 54h15','lab':'M30 10h20 M35 10v28L18 66q-4 8 8 8h28q12 0 8-8L45 38V10 M27 53h27','check':'M14 40l18 18 36-38','share':'M40 58V12 M22 30l18-18 18 18 M16 52v20h48V52','network':'M40 40L16 16 M40 40L64 16 M40 40L16 64 M40 40L64 64 M10 10h12v12H10z M58 10h12v12H58z M10 58h12v12H10z M58 58h12v12H58z'}
 return f'<svg viewBox="0 0 80 80" aria-hidden="true"><path d="{paths.get(kind,paths["network"])}"/></svg>'
def document_scene(s):
 cuts=[c for c in s.get('cuts',[]) if (DECK/f'assets/docs/{c}.png').exists()]
 if not cuts:return ''
 count=len(s['steps']); quotes=s.get('protected_quotes',[]); copy=s.get('cards') or quotes or s['sub'] or [s['screen']]
 panels=[]
 for i in range(count):
  cut=cuts[min(i,len(cuts)-1)]; conf=focusmap.get(cut,{});fs=conf.get('focuses',[{'x':.12,'y':.25,'w':.76,'h':.18}]);f=fs[min(i,len(fs)-1)]
  panels.append({'cut':cut,'focus':f,'scale':conf.get('scale',2.2)})
 out='<div class="document-theater" data-focus-config="'+e(json.dumps(panels))+'">'
 for cut in cuts:
  png=(DECK/f'assets/docs/{cut}.png').read_bytes();iw,ih=struct.unpack('>II',png[16:24]);h=864;w=h*iw/ih
  out+=f'<div class="document-page" data-cut="{cut}"><div class="document-camera" style="width:{w:.2f}px;height:{h:.2f}px;left:{(1010-w)/2:.2f}px;top:{(864-h)/2:.2f}px">{imageasset("assets/docs/"+cut+".png",docmeta.get(cut,cut))}<i class="document-highlight"></i></div></div>'
 out+='</div><div class="quote-stack">'
 for i in range(count):
  word=copy[min(i,len(copy)-1)];out+=f'<blockquote class="quote-card {"verbatim" if quotes else "commentary"}" data-quote="{i}"><p>{txt(word)}</p><small>{e(shortname(docmeta.get(panels[i]["cut"],panels[i]["cut"])))}</small></blockquote>'
 return out+'</div>'
def tablehtml(t,kind):
 if not t:return ''
 if not t.get('headers') and t.get('asset'):return imageasset(t['asset'],t.get('title',kind))
 headers=t.get('headers',[]);rows=t.get('rows',[])
 return '<table class="data-table '+kind+'"><thead><tr>'+''.join('<th>'+txt(x)+'</th>' for x in headers)+'</tr></thead><tbody>'+''.join('<tr>'+''.join('<td>'+txt(x)+'</td>' for x in (row.values() if isinstance(row,dict) else row))+'</tr>' for row in rows)+'</tbody></table>'
def general(s):
 scene=s['scene'];details=ev(s); v=verified.get(s['id'],{}); content=keyblock(s)
 if scene=='process':
  content+='<div class="process-map"><svg class="process-wire" viewBox="0 0 1600 300"><path class="travel-path" d="M100 70 H1500"/><path class="branch-wire" d="M430 70V230H1140V70 M800 70V230"/><circle class="travel-dot" r="12"/></svg><div class="process-nodes">'
  for i,node in enumerate(v['nodes']):content+=f'<article>{icon(node["icon"])}<h2>{txt(node["text"])}</h2><p>{txt(node.get("detail",""))}</p></article>'
  content+='</div><div class="process-branches">'+''.join('<div>'+txt(b)+'</div>' for b in v['branches'])+'</div></div>'
 elif scene=='prompt-cards':
  content+='<div class="prompt-fan">'
  for i,c in enumerate(details.get('cards',[])):content+=f'<article class="prompt-card" data-card="{i}">{imageasset(c.get("asset"),c.get("title","프롬프트 카드"))}<div class="prompt-card-title">{txt(c.get("title",""))}</div><div class="prompt-quote">{txt(c.get("quote",c.get("excerpt","")).split("\n")[0])}</div><i class="card-highlight"></i></article>'
  content+='</div>'
 elif scene=='version-path':
  content+='<div class="revision-pair">'
  for side in ['before','after']:
   c=details.get(side,{});content+=f'<figure class="revision-{side}">{imageasset(c.get("asset"),c.get("title",""))}<figcaption>{txt(c.get("title",""))}</figcaption></figure>'
  content+='<svg viewBox="0 0 1700 520" class="revision-connector"><path class="travel-path" d="M650 220C850 70 850 450 1050 250"/><circle class="travel-dot" r="9"/></svg></div><div class="revision-changes">'+''.join('<p>'+txt(c.get('text','') if isinstance(c,dict) else c)+'</p>' for c in details.get('changes',[])[:3])+'</div>'
 elif scene=='poster-route':
  content+='<figure class="poster-hero">'+imageasset('assets/docs/DOC16.png','공개수업 포스터')+'</figure><div class="poster-facts">'+''.join('<p>'+txt(f)+'</p>' for f in v['facts'])+'</div>'
 elif scene=='cue-route':
  content+='<div class="cue-window"><div class="cue-track">'
  for i,node in enumerate(details.get('nodes',[])):content+=f'<article class="cue-node"><span class="cue-dot"></span><h2>{txt(node.get("title",node.get("text","")))}</h2>{imageasset(node.get("asset"),"공동 큐시트 발췌")}<p>{txt(node.get("quote",node.get("detail","")))}</p></article>'
  content+='</div></div>'
 elif scene=='data-compare':
  content+='<div class="data-comparison"><figure class="before-table"><figcaption>정정 전 · 교사 준비자료</figcaption>'+tablehtml(details.get('before',{}),'before')+'</figure><figure class="after-table"><figcaption>정정 후 · 원자료 대조</figcaption>'+tablehtml(details.get('after',{}),'after')+'</figure><svg class="correction-arrow" viewBox="0 0 1000 100"><path d="M40 50 H900 m-30 -20 30 20 -30 20"/></svg></div><p class="data-note">'+txt(details.get('note',''))+'</p>'
 elif scene=='comparison':
  content+='<div class="comparison-pair">'
  for i,col in enumerate(details.get('columns',[])):content+=f'<article class="comparison-side"><h2>{txt(col.get("title",""))}</h2>{imageasset(col.get("asset"),"원자료 발췌")}<div class="comparison-items">'+''.join('<p class="sort-item">'+txt(x.get('text','') if isinstance(x,dict) else x)+'</p>' for x in col.get('items',[]))+'</div></article>'
  content+='</div><div class="classification">'+''.join('<span>'+txt(c.get('text',c.get('title','')) if isinstance(c,dict) else c)+'</span>' for c in details.get('categories',[]))+'</div>'
 elif scene=='purpose-matrix':
  content+='<div class="purpose-table"><div class="purpose-table-head"><span>사업 목적·심사 관점</span><span>확보한 실제 기록</span><span>남은 확인</span></div>'
  for i,r in enumerate(s['matrix_rows']):
   cut=['DOC20','DOC12','DOC11','DOC15','DOC17'][i];content+=f'<article class="purpose-row" data-row="{i}"><h2>{txt(r[0])}</h2><div class="evidence-chip">{imageasset("assets/docs/"+cut+".png",docmeta.get(cut,cut))}<p>{txt(r[2].lstrip("✓ "))}</p></div><p class="remaining">{txt(r[4])}</p><svg class="row-check" viewBox="0 0 60 60"><path d="M8 30 23 45 52 13"/></svg></article>'
  content+='</div><p class="matrix-complete">'+txt(v['final'])+'</p>'
 elif scene in ['photo-collage','timeline-photo']:
  ps=['P06','P09','P10'] if scene=='photo-collage' else ['P20','P21'];content+='<div class="photo-mosaic">'+''.join(f'<figure><img src="assets/photos/{a}.jpg" alt="실제 센서 탐구 사진"><figcaption>{"9월 14일 실험 파일" if scene=="photo-collage" else "교내 기후 탐구 자료"} · {a}</figcaption></figure>' for a in ps)+'</div>'
 elif scene=='sensor-chart': content+='<div class="charts">'+chart()+'</div>'
 elif scene=='asset-package':
  thumbs=['DOC11','FB01_prompt_01','DOC17','DOC09','DOC13','DOC12'];content+='<div class="asset-shelf">'+''.join(f'<article><span>{i+1:02}</span><h2>{txt(item)}</h2><div class="asset-icon">{icon(["plan","check","plan","lab","check","share"][i])}</div></article>' for i,item in enumerate(v['items']))+'</div>'
 elif s.get('cuts'):content+=document_scene(s)
 else:
  copy=s.get('protected_quotes') or s['sub'];content+='<div class="statement-scene">'+''.join('<article><h2>'+txt(t)+'</h2><div class="accent-line"></div></article>' for t in copy)+'</div>'
 return content
rows=[]
for s in slides:
 act=acts[s['act']];n=len(s['steps']);scene=s['scene'];g=re.match(r'(G\d+)',s['image']);imageid=g[1] if g else {'ki':'G02','seung':'G04','jeon':'G07','gyeol':'G09'}[act]
 bg=f'<img class="sig-bgimg concept-bg" src="assets/img/gen/{imageid}.png" alt="AI 생성 추상 이미지">'
 attrs=f'id="{s["id"]}" data-scene="{scene}" data-act="{act}" data-chapter="{act}" data-steps="{n}" data-motions="{e(json.dumps(s["motions"],ensure_ascii=False))}" style="--chapter:{data["meta"]["colors"][act]}"'
 attrs+=' '+ ' '.join(f'{e(k)}="{e(v)}"' for k,v in data.get('signature',{}).get(s['id'],{}).get('attrs',{}).items() if k!='data-act')
 if scene.startswith('sig-'):content=signature(s,bg)
 else:
  content=bg+f'<header class="slide-head"><p class="eyebrow">{s["act"]} · {e(data["meta"]["blocks"][s["block"]-1])}</p><h1 class="headline">{txt(s["screen"])}</h1><p class="subline">'+''.join(f'<span>{txt(v)}</span>' for v in s['sub'])+'</p></header>'+general(s)
  tags=s.get('purpose_tags',[]);content+=f'<footer class="source-line"><span>{txt(" / ".join(tags))}</span><span>{e(shortrefs(s))}</span></footer>'
 content+='<small class="ai-label">AI 생성 이미지</small>'
 notes='\n\n'.join(s['paras']); supplemental=ev(s)
 if supplemental:notes+='\n\n보완 근거 자료(원문 발췌 재배치 포함):\n'+json.dumps(supplemental,ensure_ascii=False,indent=2)
 content+=f'<aside class="notes">{e(notes)}\n\n출처: {e(refs(s))}</aside>'
 rows.append(f'<section class="slide dark scene-{scene}" {attrs}>{content}</section>')
page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+e(data['meta']['title'])+'</title><link rel="icon" href="data:,"><link rel="stylesheet" href="css/fonts.css"><link rel="stylesheet" href="css/research.css"><link rel="stylesheet" href="css/signature.css"><link rel="stylesheet" href="css/claude-fixes.css"></head><body><main class="stage">'+''.join(rows)+'<div class="hud"><span class="hud-chip"></span><span class="hud-count"></span><div class="bar"></div></div></main><aside class="notes-panel"></aside><script src="vendor/gsap.min.js"></script><script src="js/scenes.js"></script><script src="js/scenes-research.js"></script><script src="js/scenes-signature.js"></script><script src="js/deck.js"></script></body></html>'
(DECK/'index.html').write_text(page)
(DECK/'build/build_manifest.json').write_text(json.dumps({'source':'_orchestration/storyboard/story_data.json','sha256':hashlib.sha256(raw).hexdigest(),'slides':len(slides),'steps':sum(len(s['steps']) for s in slides),'images':[re.match(r'G\d+',s['image'])[0] for s in slides if re.match(r'G\d+',s['image'])]},ensure_ascii=False,indent=2))
print('Built',len(slides),'slides from',source)
