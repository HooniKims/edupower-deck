#!/usr/bin/env python3
"""REDESIGN_02: story_data.json is the sole editorial text source.
Asset registries supply paths only; sensor JSON supplies measured chart values.
"""
from pathlib import Path
import json, html, re, hashlib, unicodedata, shutil
ROOT=Path(__file__).resolve().parents[2]; DECK=ROOT/'deck'; O=ROOT/'_orchestration'
source=O/'storyboard/story_data.json'; raw=source.read_bytes(); data=json.loads(raw); slides=data['slides']
# Claude owns these source files; copy only, never rewrite them.
for name,target in [('signature.css','css'),('scenes-signature.js','js')]:
 shutil.copy2(O/'claude_signature'/name,DECK/target/name)
def e(x): return html.escape(str(x),quote=True)
def clean(x):
 return re.sub(r'(?:배점\s*)?\b(?:30\s*[/·]\s*30\s*[/·]\s*40|\d+\s*점)\b','',str(x)).translate(str.maketrans({'起':'01','承':'02','轉':'03','結':'04'}))
def txt(x): return e(clean(x)).replace('\n','<br>')
acts={'起':'ki','承':'seung','轉':'jeon','結':'gyeol','01':'ki','02':'seung','03':'jeon','04':'gyeol'}
actno={'ki':'01','seung':'02','jeon':'03','gyeol':'04'}
colors={'ki':'#1f5c5a','seung':'#6f7f62','jeon':'#e2725b','gyeol':'#d6a84a'}
(DECK/'css/fonts.css').write_text('@font-face{font-family:"Pretendard";src:url("../assets/fonts/PretendardVariable.woff2") format("woff2");font-weight:45 920;font-display:swap}\n')
LAYOUT=dict(zip([3,4,5,6,7,9,10,11,12,13,14,15,16,17,18,20,21,22,23,25,26,27,28,30,31,32,33,34,35],[15,7,16,3,12,2,6,17,9,4,2,11,13,8,10,15,7,11,18,1,19,13,5,6,14,11,3,12,16]))
PAPER={1:1,2:2,3:6,4:10,5:6,6:7,7:3,8:3,9:10,10:8,11:9,12:9,13:10,14:10,15:3,16:9,17:7,18:7,19:4,20:4,21:9,22:7,23:9,24:9,25:7,26:8,27:9,28:3,29:5,30:11,31:13,32:9,33:11,34:12,35:5,36:14}
def refs(s): return '\n'.join(r['path']+' · '+r.get('location','') for r in s.get('refs',[]))
def shortrefs(s): return ' / '.join(unicodedata.normalize('NFC',Path(r['path']).name)+' · '+r.get('location','').split(';')[0][:40] for r in s.get('refs',[])[:2])
def source_copy(s):return s.get('cards') or s.get('protected_quotes') or s.get('sub') or [s['screen']]
def corpus(s):return json.dumps(s,ensure_ascii=False)
def words(s,candidates,fallback=None):
 found=[c for c in candidates if c in corpus(s)]
 return found or fallback or source_copy(s)
def art(s,cls='',paper_id=None):
 path=f'assets/img/paper/PA{(PAPER[s["number"]] if paper_id is None else paper_id):02}.png'
 if (DECK/path).exists():return f'<img class="paper-art {cls}" src="{path}" alt="AI 생성 이미지">'
 return f'<div class="paper-art paper-placeholder {cls}" data-pending-asset="{path}" aria-label="AI 생성 이미지 자리"><i></i><i></i><i></i></div>'
def img(path,alt='',cls=''):
 return f'<img class="{cls}" src="{e(path)}" alt="{txt(alt)}">' if path and (DECK/path).exists() else ''
def docs(s):return [f'assets/docs/{c}.png' for c in s.get('cuts',[]) if (DECK/f'assets/docs/{c}.png').exists()]
def doc_images(s,cls=''):
 return ''.join('<figure class="document-sheet '+cls+'">'+img(p,Path(p).stem)+'</figure>' for p in docs(s))
def copy_items(values,tag='p',cls='motion-item motion-text'):
 return ''.join(f'<{tag} class="{cls}">{txt(v)}</{tag}>' for v in values)
def chart():
 records=json.loads((O/'research/sensor_data.json').read_text())['파일']; files=[r for r in records if r['모둠']=='1모둠']; out=[]
 for key,unit in [('온도_C','온도 °C'),('압력_kPa','압력 kPa')]:
  vals=[r[key] for f in files for r in f['측정값'] if r[key] is not None];lo=min(vals);hi=max(vals);tmax=max(f['통계']['시간_s']['최대'] for f in files);paths=[]
  for j,f in enumerate(files):
   coords=[(90+r['시간_s']/tmax*1410,220-(r[key]-lo)/max(hi-lo,.001)*175) for r in f['측정값'] if r[key] is not None]
   d='M'+' L'.join(f'{x:.2f},{y:.2f}' for x,y in coords)
   paths.append(f'<path class="chart-line" d="{d}" stroke="{["#1f5c5a","#e2725b"][j%2]}"/>')
  out.append(f'<div class="chart-panel"><h3>{unit} <b class="count" data-to="{hi:g}">{hi:g}</b></h3><svg viewBox="0 0 1600 270" role="img" aria-label="1모둠 {unit} 실측 그래프"><path class="axis" d="M90 30 V220 H1500"/><text x="0" y="48">{hi:g}</text><text x="0" y="220">{lo:g}</text><text x="90" y="260">0</text><text x="1390" y="260">{tmax:g}초</text>{"".join(paths)}</svg></div>')
 out.append('<p class="chart-key">'+'　'.join(f'<span>{e(f["조건"])} · {e(f["파일명"])}</span>' for f in files)+'</p>')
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
  paper_video='<video class="sig-bgvideo" src="assets/video/bg_PA01.mp4" muted loop playsinline preload="auto"></video>' if (DECK/'assets/video/bg_PA01.mp4').exists() else bg
  return paper_video+'<div class="sig-veil"></div><canvas class="sig-field"></canvas>'+f'<p class="sig-kicker">{f(".sig-kicker")}</p><h2 class="sig-question">{f(".sig-question")}</h2><h1 class="sig-title">'+''.join('<span class="l">'+txt(t)+'</span>' for t in lines)+f'</h1><p class="sig-sub">{f(".sig-sub")}</p><ul class="sig-team">{team}</ul>'
 if scene=='sig-chapter':return bg+f'<div class="sig-han"></div><p class="sig-act-en">{f(".sig-act-en")}</p><h2 class="sig-act-title">{f(".sig-act-title")}</h2><p class="sig-act-sub">{f(".sig-act-sub")}</p>'
 if scene=='sig-climax':return bg+f'<canvas class="sig-field"></canvas><div class="sig-sweep"></div><figure class="sig-quote"><blockquote data-to="{e(fields.get(".sig-quote blockquote data-to",""))}">{f(".sig-quote blockquote")}</blockquote><figcaption>{f(".sig-quote figcaption")}</figcaption></figure><div class="sig-evidence"><b>{f(".sig-evidence b")}</b><span>{f(".sig-evidence span")}</span></div><h2 class="sig-insight">{f(".sig-insight")}</h2><p class="sig-insight-sub">{f(".sig-insight-sub")}</p>'
 return bg+f'<canvas class="sig-field"></canvas><p class="sig-echo" data-from="{e(fields[".sig-echo data-from"])}" data-to="{e(fields[".sig-echo data-to"])}">{f(".sig-echo")}</p><h2 class="sig-final">{f(".sig-final")}</h2><p class="sig-thanks">{f(".sig-thanks")}</p><p class="sig-credits">{f(".sig-credits")}</p>'

def general(s):
 n=s['number'];typ=LAYOUT[n];cp=source_copy(s);key=s.get('key',s['screen']);body='';extra=''
 if typ==1:
  body='<div class="text-zone kinetic-copy">'+copy_items([key]+cp[:2],cls='motion-item motion-text kinetic-line')+'</div>'
 elif typ==2:
  media=''.join(f'<div class="document-page motion-item" data-page="{i}"><div class="document-camera">{img(p,Path(p).stem)}<i class="document-highlight"></i></div></div>' for i,p in enumerate(docs(s)))
  body='<div class="media-zone document-theater">'+media+'</div><div class="text-zone quote-stack">'+copy_items(cp,tag='blockquote',cls='quote-card motion-item motion-text')+'</div>'
 elif typ==3:
  media=img('assets/photos/P06.jpg',s['sub'][-1]) if n==6 else doc_images(s)
  body='<div class="media-zone split-media">'+media+'</div><div class="text-zone split-copy">'+copy_items(cp,cls='motion-item motion-text split-line')+'</div>'
 elif typ==4:
  match=re.search(r'\d+',str(key));number=match[0] if match else '0'
  labels=words(s,['직무연수','센서 기초·심화 실습','연구팀 회의'])
  body='<div class="text-zone number-stage"><strong class="count" data-to="'+number+'">'+number+'</strong><span class="number-unit">'+txt(str(key).replace(number,''))+'</span>'+''.join(f'<p class="orbit-label motion-item" data-orbit="{i}">{txt(v)}</p>' for i,v in enumerate(labels))+'</div>'
 elif typ==5:
  body='<div class="text-zone marquee-copy"><h2 class="motion-text">'+txt(key)+'</h2>'+copy_items(cp[:2])+'</div><div class="media-zone marquee-window">'
  for i in range(2):body+='<div class="marquee-track">'+''.join('<figure>'+img(p,Path(p).stem)+'</figure>' for p in (docs(s)*4))+'</div>'
  body+='</div>'
 elif typ==6:
  vals=words(s,['학생이 먼저','AI의 도움','원자료와 대조']) if n==10 else [x for v in s['sub'] for x in v.split('·')]
  body='<div class="text-zone card-grid '+('fan' if n==10 else 'six')+'">'+''.join(f'<article class="paper-card motion-item"><span class="card-number">{i+1:02}</span><h2 class="motion-text">{txt(v)}</h2><div class="card-rule"></div></article>' for i,v in enumerate(vals))+'</div>'
 elif typ==7:
  vals=words(s,['공모','연구 실천','중간점검','결과보고와 발표','결과 공유']) if n==4 else words(s,['5조','1조','4조','공공데이터','실천 메모'])
  extra=' vertical' if n==21 else ''
  path='M76 55V535' if n==21 else 'M100 130H1510'
  body=f'<div class="text-zone timeline-window"><svg class="timeline-line" viewBox="0 0 {"1650 600" if n==21 else "1650 400"}"><path class="travel-path" d="{path}"/><circle class="travel-dot" r="8"/></svg><div class="timeline-track">'+''.join(f'<article class="timeline-node motion-item"><span>{i+1:02}</span><h2 class="motion-text">{txt(v)}</h2></article>' for i,v in enumerate(vals))+'</div>'
  if n==4:body+='<div class="timeline-branches">'+copy_items(words(s,['수업 협의','교차컨설팅','공개수업']),cls='motion-item')+'</div>'
  body+='</div>'
  if n==21:body+='<div class="media-zone cue-documents">'+''.join(img(f'assets/docs/FB01_s21_node{i}.png',s['sub'][0]) for i in range(1,4))+'</div>'
 elif typ==8:
  # Claude QA: 생성 영상·이미지 칸은 맨 앞(마지막 단계에서 펼쳐지는 칸은 실제 사진 P10), 'AI 생성' 표기 부착
  videos=[p for p in [DECK/'assets/video/cv01_condense.mp4'] if p.exists()]
  poster=' poster="assets/img/paper/PA01.png"' if (DECK/'assets/img/paper/PA01.png').exists() else ''
  ailabel='<figcaption class="ai-tag">AI 생성 영상 · 응결 은유</figcaption>'
  body='<div class="media-zone mosaic-grid">'+(('<figure class="mosaic-item motion-item content-video-frame"><video muted loop playsinline autoplay preload="metadata"'+poster+' src="'+str(videos[0].relative_to(DECK))+'"></video>'+ailabel+'</figure>') if videos else '<figure class="mosaic-item motion-item content-video-frame" data-pending-video="assets/video/cv01_condense.mp4">'+art(s,paper_id=1)+ailabel+'</figure>')
  body+=''.join('<figure class="mosaic-item motion-item">'+img(f'assets/photos/{p}.jpg',s['sub'][-1])+'</figure>' for p in ['P06','P09','P10'])
  body+='</div><div class="text-zone mosaic-caption">'+copy_items(s['sub'])+'</div>'
 elif typ==9:
  body='<div class="text-zone spotlight-copy"><div class="spotlight-disc"></div><blockquote class="motion-text">'+txt((s.get('protected_quotes') or cp)[0])+'</blockquote></div>'
 elif typ==10:
  body='<div class="media-zone charts">'+chart()+'</div>'
 elif typ==11:
  if n==15:before,after=s['sub'][:2];paths=['assets/docs/FB01_s15_before.png','assets/docs/FB01_s15_after.png']
  elif n==22:before,after=words(s,['월별 값이 한 칸씩 밀려','원자료와 다시 대조'])[:2];paths=['assets/docs/FB01_s22_before.png','assets/docs/FB01_s22_after.png']
  else:
   before,after=words(s,['질문을 읽는 경험','스스로 묻는 경험'],s['cards'][:2])[:2];paths=docs(s)
  body='<div class="text-zone morph-copy"><h2 class="morph-before motion-text">'+txt(before)+'</h2><svg class="morph-arrow" viewBox="0 0 300 90"><path d="M10 45H275 M245 15L275 45L245 75"/></svg><h2 class="morph-after motion-text">'+txt(after)+'</h2></div><div class="media-zone morph-media">'+''.join('<figure class="motion-item">'+img(p,Path(p).stem)+'</figure>' for p in paths)+'</div>'
 elif typ==12:
  vals=words(s,['강미선','이강실','김형훈','학생']) if n==7 else words(s,['미국 학교','교실','질문','답신'])
  extra=' exchange' if n==34 else ''
  body='<div class="text-zone network-stage"><svg class="network-wires" viewBox="0 0 1712 680"><path class="network-line" d="M300 140Q856 40 1410 140 M300 140L856 550 M1410 140L856 550 M856 140V550"/><circle class="network-dot" r="10"/></svg>'+''.join(f'<article class="network-node motion-item" data-node="{i}"><span class="motion-text">{txt(v)}</span></article>' for i,v in enumerate(vals))+'</div>'
 elif typ==13:
  cp=s.get('protected_quotes') or s.get('cards') or [s['paras'][0]]
  body='<div class="text-zone reading-copy">'+copy_items(cp,cls='motion-item motion-text')+'</div>'
 elif typ==14:
  body='<div class="text-zone matrix-table">'
  for i,row in enumerate(s['matrix_rows']):
   body+=f'<article class="matrix-row motion-item"><h2>{txt(row[0])}</h2><div class="evidence-chip">{txt(row[2].lstrip("✓ "))}</div><svg class="row-check" viewBox="0 0 60 60"><path d="M8 30 23 45 52 13"/></svg></article>'
  body+='</div>'
 elif typ==15:
  vals=words(s,['학교교육의 질','교원전문성']) if n==3 else [key]
  pa=f'assets/img/paper/PA{PAPER[n]:02}.png';style=f' style="--mask-art:url(../{pa})"' if (DECK/pa).exists() else ''
  mask_video=''
  if n==20 and (DECK/'assets/video/cv02_stage.mp4').exists():
   poster=' poster="assets/img/paper/PA04.png"' if (DECK/'assets/img/paper/PA04.png').exists() else ''
   mask_video=f'<video class="mask-video" data-mask-text="{txt(key)}" src="assets/video/cv02_stage.mp4"{poster} muted loop playsinline preload="metadata" aria-hidden="true"></video>'
  masked_words=copy_items(vals,cls='mask-word motion-item motion-text')
  if mask_video:masked_words=masked_words.replace('</p>',mask_video+'</p>',1)
  body='<div class="text-zone mask-copy"'+style+'>'+masked_words+'</div><div class="media-zone mask-evidence">'+doc_images(s)+'</div>'
  if n==20:body+='<div class="text-zone mask-labels">'+copy_items(words(s,['꿈마루관','3학년 1반','1학년 2반']))+'</div>'
 elif typ==16:
  vals=s['screen'].split(', ') if n==5 else s.get('cards',cp)
  body='<div class="text-zone stack-copy">'+copy_items(vals,cls='stack-line motion-item motion-text')+'</div>'
 elif typ==17:
  vals=words(s,['3학년 설명','1학년 질문','질문 시간을 수업 안에'])
  body='<div class="text-zone chat-stage">'+''.join(f'<article class="chat-bubble motion-item"><i class="typing-dot"></i><i class="typing-dot"></i><i class="typing-dot"></i><p class="motion-text">{txt(v)}</p></article>' for v in vals)+'</div>'
 elif typ==18:
  vals=words(s,['확인한 사실','아직 알 수 없는 이유'])
  body='<div class="text-zone sort-stage">'+''.join('<section class="sort-bin"><h2>'+txt(v)+'</h2><p class="sort-item motion-item">'+txt(s['sub'][i])+'</p></section>' for i,v in enumerate(vals))+'</div>'
 elif typ==19:
  path=docs(s)[0] if docs(s) else ''
  body='<div class="media-zone loupe-stage">'+img(path,s['sub'][0],'loupe-source')+f'<div class="loupe-lens" style="background-image:url({path})"></div></div><div class="text-zone loupe-notes">'+copy_items(cp)+'</div>'
 return f'<div class="layout-body t{typ}-{ {1:"kinetic",2:"camera",3:"split",4:"number",5:"marquee",6:"cards",7:"timeline",8:"mosaic",9:"quote",10:"chart",11:"morph",12:"network",13:"reading",14:"matrix",15:"mask",16:"stack",17:"chat",18:"sort",19:"loupe"}[typ]}{extra}">{body}</div>'

# Coordinates describe clipped content envelopes, not a claim about browser glyph metrics.
ZONE={
 1:[('text','kinetic-copy',104,280,1712,680)],
 2:[('media','document-theater',104,120,990,830),('text','quote-stack',1150,370,666,580)],
 3:[('media','split-media',104,120,900,830),('text','split-copy',1080,380,736,570)],
 4:[('text','number-stage',104,280,1712,680)],
 5:[('text','marquee-copy',104,280,1712,300),('media','marquee-window',104,620,1712,340)],
 6:[('text','card-grid',104,280,1712,680)],
 7:[('text','timeline-window',104,280,1712,680)],
 8:[('media','mosaic-grid',104,280,1712,570),('text','mosaic-caption',104,875,1712,85)],
 9:[('text','spotlight-copy',104,280,1712,680)],
 10:[('media','charts',104,280,1712,680)],
 11:[('text','morph-copy',104,280,1712,200),('media','morph-media',104,520,1712,440)],
 12:[('text','network-stage',104,280,1712,680)],
 13:[('text','reading-copy',104,280,1712,680)],
 14:[('text','matrix-table',104,280,1712,680)],
 15:[('text','mask-copy',104,200,1712,660),('media','mask-evidence',104,865,1712,95)],
 16:[('text','stack-copy',104,280,1712,680)],
 17:[('text','chat-stage',104,280,1712,680)],
 18:[('text','sort-stage',104,280,1712,680)],
 19:[('media','loupe-stage',104,280,1000,680),('text','loupe-notes',1160,280,656,680)]}
rows=[];zones=[]
for s in slides:
 n=s['number'];act=acts[s['act']];scene=s['scene'];count=len(s['steps']);typ=LAYOUT.get(n)
 attrs=f'id="{s["id"]}" data-scene="{scene}" data-act="{act}" data-chapter="{act}" data-steps="{count}" style="--chapter:{colors[act]}"'
 attrs+=' '+ ' '.join(f'{e(k)}="{e(v)}"' for k,v in data.get('signature',{}).get(s['id'],{}).get('attrs',{}).items() if k!='data-act')
 kind=['flow','network','mesh','wave'][(n-1)%4];videoid=1 if n==1 else 14 if n==36 else {'ki':2,'seung':3,'jeon':4,'gyeol':5}[act];vp=f'assets/video/bg_PA{videoid:02}.mp4'
 video=f' data-video="{vp}"' if (n%2==0 or (scene.startswith('sig-') and n!=1)) and (DECK/vp).exists() else ''
 poster=vp.replace('.mp4','.jpg')
 if video and (DECK/poster).exists():video+=f' data-poster="{poster}"'
 if n==21:
  video=' data-video="assets/video/cv02_stage.mp4"' if (DECK/'assets/video/cv02_stage.mp4').exists() else (' data-poster="assets/img/paper/PA04.png"' if (DECK/'assets/img/paper/PA04.png').exists() else '')
 bg=f'<div class="bg-motion" data-kind="{kind}"{video} aria-hidden="true"></div>'
 if scene.startswith('sig-'):
  content=bg+signature(s,art(s,'sig-bgimg concept-bg'))
 else:
  attrs+=f' data-layout="T{typ}"'
  title=key=s.get('key',s['screen']) if typ in [2,3] else s['screen']
  content=bg+f'<header class="slide-head"><p class="eyebrow">{actno[act]} · {txt(data["meta"]["blocks"][s["block"]-1])}</p><h1 class="headline">{txt(title)}</h1></header>'+general(s)
  content+=f'<footer class="source-line">{txt(shortrefs(s))}</footer>'
  z=ZONE[typ].copy()
  if n==21:z=[('text','timeline-window',104,280,750,680),('media','cue-documents',920,280,896,680)]
  if n==20:z=[('text','mask-copy',104,220,1000,500),('text','mask-labels',1150,280,666,440),('media','mask-evidence',104,760,1712,200)]
  head=(1150,64,666,270) if typ==2 else (1080,64,736,280) if typ==3 else (104,64,1712,200) if typ!=15 else (104,64,1712,130)
  zones.append({'id':s['id'],'layout':f'T{typ}','bounds':[1920,1080],'zones':[{'kind':'text','selector':'.slide-head','rect':head}]+[{'kind':k,'selector':'.'+cl,'rect':[x,y,w,h]} for k,cl,x,y,w,h in z]+[{'kind':'text','selector':'.source-line','rect':[104,990,1712,48]}]})
 content+='<small class="ai-label">AI 생성 이미지</small>'
 content+=f'<aside class="notes">{txt(chr(10).join(s["paras"]))}\n\n출처: {txt(refs(s))}</aside>'
 rows.append(f'<section class="slide scene-{scene}" {attrs}>{content}</section>')
page='<!doctype html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+txt(data['meta']['title'])+'</title><link rel="icon" href="data:,"><link rel="stylesheet" href="css/fonts.css"><link rel="stylesheet" href="css/research.css"><link rel="stylesheet" href="css/bg-motion.css"><link rel="stylesheet" href="css/signature.css"><link rel="stylesheet" href="css/claude-fixes.css"></head><body><main class="stage">'+''.join(rows)+'<div class="hud"><span class="hud-chip"></span><span class="hud-count"></span><div class="bar"></div></div></main><aside class="notes-panel"></aside><script src="vendor/gsap.min.js"></script><script src="js/scenes.js"></script><script src="js/scenes-research.js"></script><script src="js/scenes-signature.js"></script><script src="js/claude-s03.js"></script><script src="js/claude-s04.js"></script><script src="js/claude-s07.js"></script><script src="js/claude-docfocus.js"></script><script src="js/codex-s22.js"></script><script src="js/codex-s28.js"></script><script src="js/codex-s32.js"></script><script src="js/codex-s34.js"></script><script src="js/bg-motion.js"></script><script src="js/deck.js"></script></body></html>'
DISPLAY_RENAME={'01_가산점부여계획_강서양천교육지원청_2026.pdf':'강서양천교육지원청 학교교육력 제고 계획(2026)'}
for _a,_b in DISPLAY_RENAME.items(): page=page.replace(_a,_b)
(DECK/'index.html').write_text(page)
(DECK/'build/layout_zones.json').write_text(json.dumps({'design':'REDESIGN_02','coordinateSpace':'1920x1080','enforcement':'All named zones clip overflow; masks and lens stay inside their media envelopes. Backgrounds excluded.','slides':zones},ensure_ascii=False,indent=2))
(DECK/'build/build_manifest.json').write_text(json.dumps({'design':'REDESIGN_02','source':'_orchestration/storyboard/story_data.json','sha256':hashlib.sha256(raw).hexdigest(),'slides':len(slides),'steps':sum(len(s['steps']) for s in slides),'layouts':{s['id']:f'T{LAYOUT[s["number"]]}' for s in slides if s['number'] in LAYOUT},'pendingContentVideos':{name:{'slides':ids,'fallback':fallback} for name,ids,fallback in [('cv01_condense.mp4',['s17'],'assets/img/paper/PA01.png'),('cv02_stage.mp4',['s20','s21'],'assets/img/paper/PA04.png')] if not (DECK/'assets/video'/name).exists()},'pendingPaper':[f'PA{i:02}' for i in range(1,15) if not (DECK/f'assets/img/paper/PA{i:02}.png').exists()]},ensure_ascii=False,indent=2))
print('Built',len(slides),'slides — REDESIGN_02')
