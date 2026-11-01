from pathlib import Path
import json,math
p=Path('_orchestration/storyboard/story_data.json');d=json.loads(p.read_text());ss=d['slides']
ss[24]['paras'][2]='학생의 성장률은 제시하지 않겠습니다. 어떤 활동과 기록이 남았는지 보여 드리겠습니다. 다음 평가에서는 정성 관찰과 실물 자료를 함께 모으겠습니다.'
ss[31]['paras'][1]='질문 예시는 출발을 돕습니다. 다음에는 학생이 무엇을 더 알고 싶어 했는지 남기겠습니다.'
ss[31]['paras'][2]='대표 학생의 말과 각자의 질문·메모를 함께 읽어, 말로 참여하기 어려운 학생의 생각도 살피겠습니다. 각자의 질문을 다음 시간에 다시 읽겠습니다.'
ss[2]['paras'][2]+=' 사업의 두 목적을 기준으로 준비 과정과 수업 뒤 기록을 함께 살피겠습니다. 결과를 정리할 때도 이 두 목적에 다시 돌아오겠습니다.'
for s in ss:
 s['spoken_chars']=sum(map(len,s['paras']));s['speech_seconds_at_300']=round(s['spoken_chars']/5,1)
 for i,t in enumerate(s['paras']):s['steps'][i]['text']=t
for b,budget in enumerate([240,360,540,420,240],1):
 g=[s for s in ss if s['block']==b]
 for s in g:s['seconds']=math.ceil(s['spoken_chars']/5+1)
 left=budget-sum(s['seconds'] for s in g);assert left>=0,(b,left)
 for i in range(left):g[i%len(g)]['seconds']+=1
 for s in g:s['pause_control_seconds']=round(s['seconds']-s['speech_seconds_at_300'],1)
p.write_text(json.dumps(d,ensure_ascii=False,indent=2));print(sum(s['spoken_chars'] for s in ss),min(s['pause_control_seconds'] for s in ss))
p=Path('_orchestration/storyboard/render_story.py');s=p.read_text()
s=s.replace('.next{font-size:11pt;font-weight:700;margin-top:5mm}', '.next{font-size:11pt;font-weight:700;margin-top:5mm;clear:both;break-inside:avoid}.production{break-before:page;padding-top:2mm}.production .risk{break-inside:avoid}.production h2{font-size:20pt}')
old="+(f'<p class=\"risk\">제작 메모: {esc(s[\"risk\"])}</p>' if s['risk'] else '')+htmlrefs(s)+'</section>'"
new="+(f'<p class=\"risk\">제작 메모: {esc(s[\"risk\"])}</p>' if s['risk'] and s['number']!=31 else '')+(htmlrefs(s) if s['number']!=31 else '')+'</section>'\n if s['number']==31:body+='<section class=\"production\"><h2>31장 제작메모·출처(낭독 제외)</h2>'+f'<p class=\"risk\">{esc(s[\"risk\"])}</p>'+htmlrefs(s)+'</section>'"
assert old in s;s=s.replace(old,new);p.write_text(s)
