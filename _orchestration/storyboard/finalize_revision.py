from pathlib import Path
import json,math
p=Path('_orchestration/storyboard/story_data.json');d=json.loads(p.read_text());ss=d['slides']
ss[13]['paras'][1]='저는 회의록과 전사를 따라 준비 과정을 다시 읽었습니다.'
ss[20]['paras'][2]='발표 준비와 현장 운영은 학생이 설명하고 청중이 질문할 시간을 확보하는 쪽으로 정리했습니다.'
ss[21]['paras'][2]='교사도 자신이 제시하는 표의 월과 단위를 다시 살펴야 했습니다.'
s=ss[30];s['matrix_rows'][1][2]='✓ B3 전원 15시간 이수 기재 / S1 7/21 도구 연수·9/7 센서 실험 논의·9/9~11 교차컨설팅 / 지도안 수정·KMS21 코티칭';s['matrix_rows'][1][3]='보고서 기재·설계 문서·교사 성찰 확인';s['paras'][1]='교원전문성에서는 보고서에 전원 15시간 이수가 기록됐고, 연수와 센서 실험 논의, 교차컨설팅을 거쳐 지도안을 고쳤습니다. 이 체크는 근거가 있다는 뜻입니다.'
s['refs'] += [dict(id=i,path=d['sources'][i],location=l) for i,l in [('B3','1~2쪽 전원 15시간 이수 기재; 이수증 미확인'),('S1','1~2쪽 7/21·9/7·9/9~11 활동 기록')]]
s['risk']=s['risk'].replace('연수 이수증 미확인 날짜를 완료 성과로 추가하지 않는다.','연수 15시간은 B3 보고서 기재이며 이수증 미확인. 7/21·9/7·9/9~11은 S1 운영 기록 범위로 표시한다.')
q=d['qa'][5];q['answer']+=' 24장의 0.1℃ 안팎은 강미선 성찰 기재값으로, 이 CSV의 재계산 확정값과 구분합니다.';q['refs'].append(dict(id='KMS21',path=d['sources']['KMS21'],location='배운 내용'))
for s in ss:
 s['spoken_chars']=sum(map(len,s['paras']));s['speech_seconds_at_300']=round(s['spoken_chars']/5,1)
 for i,p0 in enumerate(s['paras']):s['steps'][i]['text']=p0
for b,budget in enumerate([240,360,540,420,240],1):
 g=[s for s in ss if s['block']==b]
 for s in g:s['seconds']=math.ceil(s['spoken_chars']/5)
 remain=budget-sum(s['seconds'] for s in g);assert remain>=0
 order=sorted(g,key=lambda s:0 if s['scene'].startswith('sig') else 1)
 for i in range(remain):order[i%len(order)]['seconds']+=1
 for s in g:s['pause_control_seconds']=round(s['seconds']-s['speech_seconds_at_300'],1)
p.write_text(json.dumps(d,ensure_ascii=False,indent=2))
print(sum(s['spoken_chars'] for s in ss))
