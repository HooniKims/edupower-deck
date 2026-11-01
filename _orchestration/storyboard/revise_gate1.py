from pathlib import Path
import json,math,unicodedata as U
S=Path('_orchestration/storyboard');d=json.loads((S/'story_data.json').read_text());ss=d['slides']
purpose=['각종 연구 및 교육정책 추진사업에 교원들의 적극적인 참여를 유도하여 학교교육의 질적 수준 향상에 기여','학교교육력 제고 방안 연구 및 실천 활성화로 교원전문성 신장']
kms=next(p for p in Path(d['sources']['B1']).parents[1].rglob('*.hwp') if '9월21일_강미선' in U.normalize('NFC',p.name))
d['sources']['KMS21']=str(kms)
ref=lambda i,loc:dict(id=i,path=d['sources'][i],location=loc)
kr=ref('KMS21','배운 내용·지도 방법·개선해야 할 점; HWP 원본, 동명 HWPX 제외')
s=ss[2];s.update(title='두 가지 목적을 약속합니다',screen='학교교육의 질, 교원의 전문성',sub=['목적 나','목적 다'],visual='DOC01 목적 나·다 원문을 한 번에 하나씩 대형 표시. 긴 나항은 원문 그대로 3줄로 나누고 다항 전환 때 교체한다. 두 문장을 동시 축소하지 않는다.',paras=['학교교육력 제고가 지향하는 두 가지 목적입니다. 첫째, “'+purpose[0]+'”입니다.','둘째, “'+purpose[1]+'”입니다. 오늘 이 두 가지를 우리가 어떻게 이뤘는지 보여 드리겠습니다.','저희는 학생이 자기 자료로 설명을 고치고, 교사가 그 수업을 함께 설계하는 일로 답하려 했습니다.'],cues=['목적 나 원문 확대','목적 다 원문으로 교체','오늘의 약속'],protected_quotes=purpose)
s=ss[23];s.update(title='원자료를 열자 결론이 달라졌습니다',screen='후배의 말로 다시 설명할 때',sub=['개념이 정말 자기 것인지 드러났다','강미선의 9월 21일 성찰 기록'],visual='시그니처 4단계. 처음 결론→data-to 수정 결론과 교사 기록 수치→깨달음→자기 것 하이라이트. 교사 성찰에 기록된 학생 결론이며 녹취 직접 인용 아님.',refs=[kr],cuts=['DOC20'],paras=['강미선 선생님의 성찰에 남은 처음 결론은 “연기가 많을수록 흐려진다”였습니다.','원자료로 조건별 온도 폭을 다시 비교한 뒤 “온도는 비슷하게 떨어졌는데 흐림만 달랐다”로 정교해졌다고 적었습니다. 0.1도 안팎은 성찰 기재값입니다.','이어 후배의 말로 다시 설명하는 과정에서 자기 개념이 정말 자기 것인지 드러났다고 적었습니다. 청중과 개념 확인이 만나는 대목입니다.','과학은 내용의 정확성을, 국어는 사회와 시간을 맡고 판단은 학생에게 남겼다는 기록입니다. 함께 수업한 이유입니다.'],cues=['처음 결론','수정 결론과 성찰 기재값','교사 성찰에서 읽은 깨달음','자기 것 하이라이트'],protected_quotes=['연기가 많을수록 흐려진다','온도는 비슷하게 떨어졌는데 흐림만 달랐다'],risk='KMS21 HWP 원문 확인. 같은 이름 HWPX는 9/9 복사본이라 사용 금지. 0.1℃ 안팎은 교사 성찰 기재값이며 현재 12 CSV 재계산 확정값 아님. 학생 녹취나 김형훈의 당시 발화로 소개하지 않는다. KMS21은 1교시·대표 3+추가 2모둠, C5는 2교시·3모둠으로 기록되어 시간·집계 범위 확인 필요.')
d['signature']['s24']=dict(scene='sig-climax',steps=4,attrs={},fields={'.sig-quote blockquote':'“연기가 많을수록 흐려진다”','.sig-quote blockquote data-to':'“온도는 비슷하게 떨어졌는데 흐림만 달랐다”','.sig-quote figcaption':'강미선 자기수업성찰(2026. 9. 21.)에 기록된 학생 결론 · 녹취 인용 아님','.sig-evidence b':'0.1℃ 안팎','.sig-evidence span':'조건별 온도 폭 차이 · 교사 성찰 기재값, 현재 CSV 재계산값 아님','.sig-insight':'후배의 말로 다시 설명할 때,<br>개념이 정말 <em>자기 것</em>인지 드러났다','.sig-insight-sub':'내용의 정확성은 과학이, 사회와 시간은 국어가, 판단은 학생에게'},intent='강미선 성찰의 결론 수정 기록을 보여 준 뒤 김형훈이 청중과 개념 검증의 관계를 읽는 장면. 깨달음·역할 문구는 성찰 원문에서 축약한 화면 후보다.',sources=[kr],image='G08 깨달음 추상 배경',status='감독 지시에 따른 성찰 근거 확정 후보')
rows=[
['목적 나',purpose[0],'✓ 결론 수정·학년 간 검증: KMS21 / 지역 공공데이터 대조: C1','교사 성찰·준비 자료 확인','수업 전후 학생별 변화 측정'],
['목적 다',purpose[1],'✓ 지도안 수정·교차컨설팅·코티칭 역할: C4·C5·KMS21','문서와 교사 성찰 확인','개별 연수 이수증·장기 변화 확인'],
['참신성·적절성','내용의 참신성·적절성 30','✓ 센서·AI·학년 간 검증 설계: L3·C4·KMS21','설계 문서·수업 성찰 확인','국제 교류 영상·회신 실물'],
['방법의 타당성','방법의 타당성 30','✓ 학생 먼저 쓰기→AI→원자료: L3·KMS21 / 컨설팅: DOC15','설계 순서·교사 관찰 확인','학생별 수정 과정 대조'],
['효과성·일반화','연구 결과물의 효과성·일반화 40','✓ 지도안·카드·활동지·큐시트·CSV·대조표: C4·L3·C1·DOC17','파일 실물 확보','타교 적용·반복 효과 확인']]
s=ss[30];s.update(title='목적 달성 매트릭스',scene='purpose-matrix',screen='기록으로 확인한 변화',sub=['체크 = 근거 확보','효과의 인과 검증·심사 점수 뜻 아님'],visual='5행 전체 명세는 제작문서에 보관. 화면은 왼쪽 5개 행 제목만 작게 유지하고 현재 행의 확보 근거·수준·남은 것 3칸만 확대. 단계마다 한 행에 체크 후 다음 행으로 초점 이동. 작은 5행 본문 표를 한꺼번에 읽히지 않는다.',hook='0~1.5초 두 목적에서 다섯 행으로 펼친 뒤 목적 나 한 행만 확대.',paras=['처음 약속한 두 목적과 세 심사 관점으로 돌아왔습니다. 학교교육의 질에서는 원자료로 결론을 고친 기록과 학년 간 검증 수업을 확보했습니다. 학생별 전후 변화는 더 살펴야 합니다.','교원전문성에서는 지도안을 함께 고치고 컨설팅을 반영한 문서, 코티칭 역할을 나눈 성찰이 남았습니다. 이 체크는 근거가 있다는 뜻입니다.','참신성과 적절성은 센서와 AI를 학년 간 설명과 검증으로 묶은 설계에서 살폈습니다. 국제 교류는 보고서 기록과 실행 자료를 더 대조하겠습니다.','방법의 타당성은 학생이 먼저 쓰고, AI를 거쳐 원자료와 대조하는 순서에서 확인했습니다. 각 학생이 설명을 어떻게 고쳤는지도 남겨야 합니다.','효과성과 일반화에서는 지도안과 카드, 활동지와 데이터를 확보했습니다. 다른 학교에서의 적용과 반복 효과는 남은 과제입니다. 확보한 기록과 더 확인할 것을 함께 놓았습니다.'],cues=['목적 나 행','목적 다 행','참신성·적절성 행','방법의 타당성 행','효과성·일반화 행'],risk='체크는 증거 존재 표시이며 인과 효과 검증·심사 점수 획득을 뜻하지 않는다. 목적 나·다 전체 원문은 윤문 금지. 연수 이수증 미확인 날짜를 완료 성과로 추가하지 않는다.',refs=[ref('B1','2쪽 목적 나·다, 7쪽 심사 기준'),kr,ref('L3','카드 0~5'),ref('C4','공동 큐시트'),ref('C1','공공데이터 정정 대조')],cuts=['DOC01','DOC02'],matrix_rows=rows,protected_quotes=[])
s=ss[34];s['paras'][1]='다른 교실에는 자료 한 묶음을 두 교과가 함께 읽고 질문할 시간을 붙이는 방법을 제안합니다. 적용한 교사가 무엇을 바꿨는지도 남기고 싶습니다.';s['visual']+=' 적용 제안 도식은 빈 자료 한 묶음과 두 교과로 제한.'
for s in ss:
 if s['block'] in (2,3):
  if s['number'] in (8,12,14,15,16,21):tag='목적 다 · 교원전문성 / 방법의 타당성'
  else:tag='목적 나 · 수업의 질 / '+('참신성·적절성' if s['number'] in (13,17,19,20) else '방법의 타당성')
  s['purpose_tags']=tag.split(' / ')
# 질의응답의 미확정 클라이맥스 항목도 근거 확정에 맞춰 수정
for q in d['qa']:
 if '학생 질문' in q['question'] or '직접 인용' in q['question']:
  q.update(answer='24장 두 결론은 강미선 선생님의 9월 21일 HWP 자기수업성찰에 기록된 문장입니다. 실제 수업 녹취의 직접 인용은 아닙니다. 0.1℃ 안팎도 교사 성찰 기재값이며 현재 확보한 CSV를 다시 계산해 확정한 값으로 제시하지 않습니다.',refs=[kr],location='KMS21 배운 내용')
for s in ss:
 s['spoken_chars']=sum(map(len,s['paras']));s['speech_seconds_at_300']=round(s['spoken_chars']/5,1);s['internal_clicks']=len(s['paras'])-1
 s['steps']=[dict(index=i,cue='[진입]' if i==0 else '[클릭]',action=s['cues'][i],text=p,delivery='[쉼 1초]' if i==0 else '[강조: '+s['screen']+']') for i,p in enumerate(s['paras'])]
for b,budget in enumerate([240,360,540,420,240],1):
 group=[s for s in ss if s['block']==b]
 for s in group:s['seconds']=math.ceil(s['spoken_chars']/5)
 left=budget-sum(s['seconds'] for s in group)
 assert left>=0,(b,left)
 ordered=sorted(group,key=lambda s:0 if s['scene'].startswith('sig') else 1)
 for i in range(left):ordered[i%len(ordered)]['seconds']+=1
 for s in group:s['pause_control_seconds']=round(s['seconds']-s['speech_seconds_at_300'],1)
(S/'story_data.json').write_text(json.dumps(d,ensure_ascii=False,indent=2))
print('본문',sum(s['spoken_chars'] for s in ss))
