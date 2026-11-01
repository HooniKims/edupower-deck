from pathlib import Path
import json,html,re,unicodedata as U,hashlib,collections
R=Path.cwd(); O=R/'_orchestration'; S=O/'storyboard'; P=O/'script';d=json.loads((S/'story_data.json').read_text());slides=d['slides']
def esc(x):return html.escape(str(x),quote=True)
def mdref(r):return f"[{r['id']} · {U.normalize('NFC',Path(r['path']).name)}](<{r['path']}>) {r.get('location','')}"
def timefmt(s):return f'{int(s)//60:02}:{int(s)%60:02}'
def mdsteps(s):return '\n\n'.join(f"{p['cue']} {p['index']+1}/{len(s['steps'])}: {p['action']} {p['delivery']}\n\n{p['text']}" for p in s['steps'])
def htmlsteps(s):return ''.join(f'<div class="step" data-step="{p["index"]}"><p class="cue">{esc(p["cue"])} {p["index"]+1}/{len(s["steps"])} · {esc(p["action"])} <span>{esc(p["delivery"])}</span></p><p class="speech">{esc(p["text"])}</p></div>' for p in s['steps'])
def htmlrefs(s):return '<ul class="sources">'+''.join(f'<li><a href="{esc(r["path"])}">{esc(r["id"]+" · "+U.normalize("NFC",Path(r["path"]).name))}</a> {esc(r.get("location",""))}</li>' for r in s['refs'])+'</ul>'
# 사진·실측 등 실제 입력 파일도 원고 데이터에 기록한다.
photos=json.loads((O/'research/photos.json').read_text());photo_paths={int(x['번호']):x['경로'] for x in photos}
for s in slides:
 s['assets']=[]
 for cut in s['cuts']:
  existing=R/'deck/assets/docs'/f'{cut}.png'
  internal=O/'research/doc_previews'/f'{cut}.png'
  s['assets'].append(dict(id=cut,path=str(existing if existing.exists() else internal) if (existing.exists() or internal.exists()) else '',status='렌더링됨, 크롭·가림 전' if existing.exists() or internal.exists() else '원문 확인, 문서 컷 렌더링 후속'))
 if s['number']==13:s['assets'].append(dict(id='P20',path=photo_paths[20],status='원본 읽기 전용, 발표 사본 후속'))
 if s['number']==17:
  s['assets'] += [dict(id=f'P{n:02}',path=photo_paths[n],status='얼굴 없는 후보, 화면·이름 재확인') for n in (6,9,10)]
 if s['number']==18:
  ss=json.loads((O/'research/sensor_data.json').read_text())['파일'];s['assets'] += [dict(id=x['파일명'],path=x['파일'],status='실측, 내부 날짜 2026/09/14') for x in ss if x['모둠']=='1모둠']
(S/'story_data.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
total=sum(s['spoken_chars'] for s in slides); speech=total/5; cumulative=0
intro=f'''# 30분 발표 스토리보드

GATE 1 검토 초안. 발표자: 국어 교사 김형훈. BRIEF 8~15절과 Claude 시그니처 계약을 적용했다. 36장, 5블록, 총 30분이다. 병 속 구름은 진행 블록의 한 사례이며 중심은 융합수업의 목적·목표·지향점이다.

원고 기준 파일은 `storyboard/story_data.json`이다. `render_story.py`가 이 파일에서 스토리보드의 노트, 발표대본 MD·HTML, `script/notes_fragments.html`을 생성한다. 원고 수정은 JSON에 하고 생성물을 다시 만든다. `build_story.py`는 초안과 윤문 이력을 재현하는 도구이므로 감독 수정 후 무심코 다시 실행하지 않는다.

본문 원고는 공백·문장부호 포함 **{total:,}자**다. 제목·클릭 큐·출처·Q&A는 제외했다. 300자/분으로 약 {speech/60:.2f}분이며 쉼·클릭·자료 읽기에 {1800-speech:.1f}초를 배정했다. 실제 발화 속도는 리허설로 확인해야 한다. 장별 시간은 낭독 추정치와 조작 여유를 함께 적었다. 10분 축약 경로는 BRIEF 8절에 따라 필수 범위에서 제외했다.

## GATE 1에서 정할 내용

1. `s24 sig-climax`는 KMS21 강미선 9월 21일 HWP 성찰의 결론 수정 기록으로 확정 후보를 작성했다. 4단계 계약을 따른다. 학생 녹취 인용이 아니며 0.1℃ 안팎은 교사 성찰 기재값이다. 동명 HWPX는 9/9 복사본이라 제외했다.
2. 학생 얼굴 사진 15개·정상 영상 1개의 공개 판단, DOC17·18 이름 가림, 문서의 연락처·직인 크롭이 남았다. 선택한 실험 사진 P06·09·10은 얼굴 없는 우선 후보지만 최종 크롭을 확인한다.
3. C5 HWPX 성찰의 DOC19 문서 컷은 텍스트 확인만 완료했다. 원문 이미지 렌더링은 후속 작업이다. 변환 전에는 출처를 붙인 정확한 텍스트 인용을 사용한다.
4. 9/10·9/14·9/17 날짜 관계, 2차 보고서 보완 이력, 국제 교류 영상·회신 실물, 실제 학생 발화·전후 비교는 미확인 목록을 유지한다. 성과 수치나 감정 장면을 새로 만들지 않는다.
5. 시그니처 4종은 Claude가 구현한 계약을 따른다. builder는 마크업·자료·로드만 연결한다. 오프닝 영상은 별도 담당이며 이 초안은 영상 없이도 성립한다. Phase 3 제작과 Phase 5 라이브 배포는 시작하지 않았다.

## 블록과 시간

| 블록 | 내용 | 장 | 시간 | 말할 본문 |
|---|---|---|---:|---:|
'''
for b,name in enumerate(d['meta']['blocks'],1):
 ss=[s for s in slides if s['block']==b];intro+=f"| {b} | {name} | {ss[0]['number']}~{ss[-1]['number']} | {sum(x['seconds'] for x in ss)//60}분 | {sum(x['spoken_chars'] for x in ss):,}자 |\n"
intro+='''
## 장면 공통 기준

Paperlogy 100~900을 쓴다. 시그니처의 폰트 패밀리는 정확히 `Paperlogy`다. 막 강조색은 起 `#7c9bff`, 承 `#33e1d0`, 轉 `#f4ff6a`, 結 `#ffb35c`다. 밝은 바탕의 본문은 `#102D3E`로 둔다.

각 장 첫 1~2초에 대형 문구나 짧은 동작으로 시선을 모은 뒤 읽는 상태에서 멈춘다. 핵심 문장 하나와 보조 2~3개 이내다. 원문 문서도 한 번에 전체 쪽을 읽게 하지 않고 필요한 구간을 확대한다. 출처는 고정한다. 직접 인용의 글자·수치에는 Text Scramble을 쓰지 않는다. 장 이탈 때 타임라인·루프를 정리한다.

일반 장면의 등장 기본값은 0.65초 `power3.out`, 문서 줌인은 0.8초 `power2.inOut`, 밑줄은 0.6초 `none`, 실측 선은 1.4초 `none`이다. Count-up은 최종값과 단위를 고정 라벨로 남긴다. 그래프 점 좌표는 원자료를 사용하고 결측을 보간하지 않는다. Spring·Bounce는 데이터 모티프에만 쓴다. Marquee는 자료 갈래 라벨만 움직이고 월·수치·출처는 고정한다. 실제 시그니처 동작은 Claude 파일을 우선한다.

`steps[0]`은 진입 시 자동 실행하는 첫 단계다. 장 안의 [클릭]은 그 뒤 단계로 이동한다. 다음 장 이동 클릭은 내부 단계 수에 넣지 않는다. 모션 감소 설정에서는 같은 정보 순서로 최종 상태를 즉시 보여 준다. 실제 덱과의 1:1 일치는 Phase 4에서 확인한다.

## 전체 순서

| 장 | 누적 시각 | 막·블록 | 제목 | 시간 | 단계/내부 클릭 |
|---|---|---|---|---:|---|
'''
for s in slides:
 s['start_seconds']=cumulative;intro+=f"| {s['number']:02} | {timefmt(cumulative)}~{timefmt(cumulative+s['seconds'])} | {s['act']} · {s['block']} | {s['title']} | {s['seconds']}초 | {len(s['steps'])}/{s['internal_clicks']} |\n";cumulative+=s['seconds']
md=intro+'\n## 장별 명세\n'
for s in slides:
 md+=f"\n### {s['number']:02}. {s['title']} (`{s['id']}`)\n\n"
 md+=f"- 막·블록: {s['act']} / {s['block']} {d['meta']['blocks'][s['block']-1]}\n- 장면: `{s['scene']}` · {len(s['steps'])}단계 · 내부 클릭 {s['internal_clicks']}회\n- 시간: {s['seconds']}초 (본문 {s['spoken_chars']}자, 낭독 {s['speech_seconds_at_300']}초 + 쉼·조작 {s['pause_control_seconds']}초)\n- 화면 핵심: **{s['screen']}**\n- 화면 보조: {' / '.join(s['sub'])}\n- 첫 1~2초 훅: {s['hook']}\n- 비주얼: {s['visual']}\n- 모션 용어: {', '.join(s['motions'])}\n- 생성 이미지: {s['image']}\n- 모션 감소: {s['reduced_motion']}\n"
 if s['assets']:md+='- 사용 파일: '+ '; '.join(f"`{a['id']}`: `{a['path']}` ({a['status']})" for a in s['assets'])+'\n'
 md+='- 출처: '+'; '.join(mdref(r) for r in s['refs'])+'\n'
 if s.get('purpose_tags'):md+='- 하단 목적·심사 태그: '+' / '.join(s['purpose_tags'])+'\n'
 if s.get('matrix_rows'):
  md+='\n**매트릭스 전체 제작 명세(화면은 한 행씩 초점)**\n\n| 행 | 보호 원문·심사 관점 | 확보 근거 | 수준 | 남은 것 |\n|---|---|---|---|---|\n'
  for row in s['matrix_rows']:md+='| '+' | '.join(row)+' |\n'
 if s['risk']:md+='- 제작·검토 메모: '+s['risk']+'\n'
 md+='\n**발표자 노트 원고**\n\n'+mdsteps(s)+'\n'
md+='\n## 시그니처 문구·속성 확정 후보\n\n클래스와 구조는 `claude_signature/CONTRACT.md` 그대로 유지한다. 아래 속성과 문구는 GATE 1에서 검토할 후보다. s24는 교사 성찰에 기록된 결론을 사용한다. 네 막 표지도 각각 한 장으로 편성했다. 실제 마크업 후보는 `signature_markup_candidates.html`에 따로 보관한다. 덱에 연결하지 않았다.\n'
for sid,v in d['signature'].items():
 md+=f"\n### {sid} · {v['scene']}\n\n의도: {v['intent']}\n\n"
 md+='| 선택자·속성 | 문구·값 |\n|---|---|\n'
 for k,x in {**v['attrs'],**v['fields']}.items():md+=f'| `{k}` | {x.replace("|","&#124;")} |\n'
 md+=f"\n총 {v['steps']}단계(진입 포함). 배경: {v['image']}. 출처: "+'; '.join(mdref(r) for r in v['sources'])+'\n'
 if 'alternative'in v:
  md+='\n교사 성찰 대안(감독 결정 전):\n\n'
  for k,x in v['alternative'].items():md+=f'- `{k}`: {x}\n'
md+='\n## Phase 3 이미지 계획\n\n현재 생성한 이미지는 없다. 아래 12개는 막·개념 배경이며 실제 문서·학생·학교·데이터를 모사하지 않는다. 생성 이미지 표시를 붙이고 증거 컷 뒤에서는 낮은 대비로만 쓴다.\n\n| 코드 | 장 | 용도 |\n|---|---|---|\n'
for s in slides:
 if s['image']!='없음':md+=f"| {s['image'].split()[0]} | {s['number']} | {s['image']} |\n"
motions=sorted(set(m for s in slides for m in s['motions']))
md+=f'\n## 모션 사용 계획\n\n{len(motions)}개 용어를 장별로 배정했다. 이는 설계상의 배정이며 실제 사용 확인은 Phase 4 과제다. Easing과 Duration·Delay는 독립 효과로 부풀리지 않고 대상 동작을 확인한다.\n\n| 용어 | 장 |\n|---|---|\n'
for m in motions:md+=f"| {m} | {', '.join(str(s['number']) for s in slides if m in s['motions'])} |\n"
(S/'storyboard.md').write_text(md)
# 인쇄 원고
script=f'''# 발표대본 초안

발표자: 국어 교사 김형훈 · 36장 · 30분 · 본문 {total:,}자

GATE 1 검토용이다. s24는 강미선 9월 21일 HWP 성찰에 기록된 결론 수정 장면이다. 실제 녹취 인용이나 현재 CSV 재계산 결과로 소개하지 않는다.

[진입]은 자동 첫 단계, [클릭]은 장 안의 다음 단계다. [쉼]·[강조]는 읽지 않는 지시다. 출처와 제작 메모도 낭독하지 않는다. 장 전환 클릭은 각 장 끝에서 한다. 본문·노트는 `story_data.json`의 같은 원문이다. 10분 축약은 필수 아님.
'''
for s in slides:
 script+=f"\n## {s['number']:02}. {s['title']}\n\n{s['act']} · 블록 {s['block']} · {timefmt(s['start_seconds'])}~{timefmt(s['start_seconds']+s['seconds'])} · {s['spoken_chars']}자 · 낭독 {s['speech_seconds_at_300']}초 + 쉼·조작 {s['pause_control_seconds']}초\n\n"+mdsteps(s)+'\n\n[다음 장]'+('\n\n제작 메모: '+s['risk'] if s['risk'] else '')+'\n\n출처: '+'; '.join(mdref(r) for r in s['refs'])+'\n'
script+='\n## 예상 질의응답\n\n본 발표 30분과 별도다.\n'
for i,q in enumerate(d['qa'],1):script+=f"\n### {i}. {q['question']}\n\n{q['answer']}\n\n근거: "+'; '.join(mdref(r) for r in q['refs'])+' '+q['location']+'\n'
(P/'발표대본.md').write_text(script)
font_faces='\n'.join(f'@font-face{{font-family:Paperlogy;font-style:normal;font-weight:{i*100};src:url("../../deck/assets/fonts/Paperlogy-{i}{n}.woff2") format("woff2");}}' for i,n in enumerate(['Thin','ExtraLight','Light','Regular','Medium','SemiBold','Bold','ExtraBold','Black'],1))
css=font_faces+'''\n@page{size:A4;margin:16mm 17mm;}*{box-sizing:border-box}body{font-family:Paperlogy,sans-serif;font-weight:500;font-size:17pt;line-height:1.65;color:#142b3a;margin:0;word-break:keep-all}main{max-width:185mm;margin:auto}h1{font-size:28pt;line-height:1.35}h2{font-size:23pt;line-height:1.35;margin:0 0 8mm;font-weight:800}h3{font-size:19pt;break-after:avoid}.qa article{break-inside:avoid;page-break-inside:avoid}.cover,.scene,.qa{break-before:page;padding-top:2mm}.cover{break-before:auto}.meta{font-size:11pt;color:#405866;line-height:1.5}.cue{font-size:12pt;font-weight:700;color:#005b6c;margin:6mm 0 2mm;break-after:avoid}.cue span{font-weight:400;color:#526574}.speech{margin:0 0 4mm;orphans:3;widows:3}.step{break-inside:avoid}.sources{font-size:9pt;line-height:1.45;padding-left:4mm;overflow-wrap:anywhere;word-break:break-all}.sources li{margin-bottom:2mm}.risk{font-size:10pt;line-height:1.5;background:#fff6df;padding:3mm}.next{font-size:11pt;font-weight:700;margin-top:5mm;clear:both;break-inside:avoid}.production{break-before:page;padding-top:2mm}.production .risk{break-inside:avoid}.production h2{font-size:20pt}a{color:inherit;text-decoration:none}@media screen{body{background:#eef1f4}main{background:#fff;padding:15mm;max-width:220mm}.scene,.qa{border-top:1px solid #c6ced5;margin-top:16mm;padding-top:12mm}}'''
body=f'<section class="cover"><h1>발표대본 초안</h1><h2>국어 교사가 왜<br>데이터 수업을?</h2><p>국어 교사 김형훈<br>등촌중학교 연구 4팀</p><p class="meta">36장 · 30분 · 말할 본문 {total:,}자<br>GATE 1 검토용 · 실제 리허설 전</p><p class="risk">24장 클라이맥스는 강미선의 HWP 성찰 기록에 근거합니다. 인용 결론과 수치는 교사 기록이며 녹취·현재 CSV 재계산값과 구분합니다.</p><p class="meta">[진입]은 자동 첫 단계입니다. [클릭]은 내부 단계 이동입니다. 쉼·강조·출처·제작 메모는 읽지 않습니다. 문구와 노트는 같은 원문에서 생성했습니다.</p></section>'
notes=[]
for s in slides:
 notebody=htmlsteps(s)+htmlrefs(s)
 notes.append(f'<aside class="notes" data-slide-id="{s["id"]}" data-source="story_data.json">{notebody}</aside>')
 body+=f'<section class="scene" id="{s["id"]}"><h2>{s["number"]:02}. {esc(s["title"])}</h2><p class="meta">{s["act"]} · 블록 {s["block"]} · {timefmt(s["start_seconds"])}~{timefmt(s["start_seconds"]+s["seconds"])}<br>본문 {s["spoken_chars"]}자 · 낭독 {s["speech_seconds_at_300"]}초 + 쉼·조작 {s["pause_control_seconds"]}초</p>'+htmlsteps(s)+'<p class="next">[다음 장]</p>'+(f'<p class="risk">제작 메모: {esc(s["risk"])}</p>' if s['risk'] and s['number']!=31 else '')+(htmlrefs(s) if s['number']!=31 else '')+'</section>'
 if s['number']==31:body+='<section class="production"><h2>31장 제작메모·출처(낭독 제외)</h2>'+f'<p class="risk">{esc(s["risk"])}</p>'+htmlrefs(s)+'</section>'
body+='<section class="qa"><h2>예상 질의응답</h2><p class="meta">본 발표 30분과 별도입니다.</p>'
for i,q in enumerate(d['qa'],1):body+=f'<article><h3>{i}. {esc(q["question"])}</h3><p>{esc(q["answer"])}</p><p class="meta">{esc(q["location"])}</p>{htmlrefs(q)}</article>'
body+='</section>'
(P/'발표대본.html').write_text('<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>30분 발표대본 초안</title><style>'+css+'</style></head><body><main>'+body+'</main></body></html>')
(P/'notes_fragments.html').write_text('\n'.join(notes))
# 계약 구조의 마크업 후보, 검토 파일에만 저장
sigmarks=[]
for sid,v in d['signature'].items():
 s=next(x for x in slides if x['id']==sid);f=v['fields']; attrs=' '.join(f'{k}="{esc(x)}"' for k,x in v['attrs'].items());mark=f'<section class="slide dark" id="{sid}" data-scene="{v["scene"]}" {attrs}>'
 if v['scene']=='sig-opening':
  mark+='<canvas class="sig-field"></canvas>'+f'<p class="sig-kicker">{esc(f[".sig-kicker"])}</p><h2 class="sig-question">{esc(f[".sig-question"])}</h2><h1 class="sig-title"><span class="l thin">AI 디지털 기반</span><span class="l"><em>글로벌 데이터 사이언스</em>를 활용한</span><span class="l">중3 융합 교육과정 모델 개발</span></h1><p class="sig-sub">{esc(f[".sig-sub"])}</p><ul class="sig-team"><li class="school">등촌중학교</li><li>강미선<small>과학</small></li><li>이강실<small>과학</small></li><li>김형훈<small>국어·정보</small></li></ul>'
 elif v['scene']=='sig-chapter':
  mark+='<div class="sig-han"></div>'+''.join(f'<{tag} class="{cl}">{esc(f["."+cl])}</{tag}>' for tag,cl in [('p','sig-act-en'),('h2','sig-act-title'),('p','sig-act-sub')])
 elif v['scene']=='sig-climax':
  mark+='<canvas class="sig-field"></canvas><div class="sig-sweep"></div>'+f'<figure class="sig-quote"><blockquote data-to="{esc(f[".sig-quote blockquote data-to"])}">{esc(f[".sig-quote blockquote"])}</blockquote><figcaption>{esc(f[".sig-quote figcaption"])}</figcaption></figure><div class="sig-evidence"><b>{esc(f[".sig-evidence b"])}</b><span>{esc(f[".sig-evidence span"])}</span></div><h2 class="sig-insight">{f[".sig-insight"]}</h2><p class="sig-insight-sub">{esc(f[".sig-insight-sub"])}</p>'
 else:
  mark+='<canvas class="sig-field"></canvas>'+f'<p class="sig-echo" data-from="{esc(f[".sig-echo data-from"])}" data-to="{esc(f[".sig-echo data-to"])}">{esc(f[".sig-echo"])}</p><h2 class="sig-final">{f[".sig-final"]}</h2><p class="sig-thanks">{esc(f[".sig-thanks"])}</p><p class="sig-credits">{esc(f[".sig-credits"])}</p>'
 mark+=f'<aside class="notes">{htmlsteps(s)}{htmlrefs(s)}</aside></section>';sigmarks.append(mark)
(S/'signature_markup_candidates.html').write_text('<!-- GATE 1 후보. s24 KMS21 교사 성찰 근거 4단계. 덱 연결 금지. -->\n'+'\n'.join(sigmarks))
# 누적 시각·자산을 포함한 기준 데이터를 다시 저장
(S/'story_data.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
print('산출물 생성',total,'자',len(slides),'장',len(motions),'모션용어')
