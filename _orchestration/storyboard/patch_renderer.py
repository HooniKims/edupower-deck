from pathlib import Path
p=Path('_orchestration/storyboard/render_story.py');s=p.read_text()
s=s.replace('BRIEF 8~13절','BRIEF 8~15절')
a=s.index('1. `s24 sig-climax`');b=s.index('\n2. 학생 얼굴',a)
s=s[:a]+'1. `s24 sig-climax`는 KMS21 강미선 9월 21일 HWP 성찰의 결론 수정 기록으로 확정 후보를 작성했다. 4단계 계약을 따른다. 학생 녹취 인용이 아니며 0.1℃ 안팎은 교사 성찰 기재값이다. 동명 HWPX는 9/9 복사본이라 제외했다.'+s[b:]
s=s.replace('아래 속성과 문구는 GATE 1에서 검토할 후보이며 s24 첫 인용만 미확정이다.','아래 속성과 문구는 GATE 1에서 검토할 후보다. s24는 교사 성찰에 기록된 결론을 사용한다.')
s=s.replace('GATE 1 검토용이다. s24는 교사 성찰 대안 채택을 전제로 쓴 후보 원고이며 감독 결정이 필요하다. 화면에 미확보 학생 발화를 넣지 않는다.','GATE 1 검토용이다. s24는 강미선 9월 21일 HWP 성찰에 기록된 결론 수정 장면이다. 실제 녹취 인용이나 현재 CSV 재계산 결과로 소개하지 않는다.')
s=s.replace('24장 클라이맥스는 교사 성찰 대안의 후보 원고입니다. 실제 학생 질문은 미확보이며 감독 결정 전에는 확정하지 않습니다.','24장 클라이맥스는 강미선의 HWP 성찰 기록에 근거합니다. 인용 결론과 수치는 교사 기록이며 녹취·현재 CSV 재계산값과 구분합니다.')
s=s.replace("if s['risk']:md+=", "if s.get('purpose_tags'):md+='- 하단 목적·심사 태그: '+' / '.join(s['purpose_tags'])+'\\n'\n if s.get('matrix_rows'):\n  md+='\\n**매트릭스 전체 제작 명세(화면은 한 행씩 초점)**\\n\\n| 행 | 보호 원문·심사 관점 | 확보 근거 | 수준 | 남은 것 |\\n|---|---|---|---|---|\\n'\n  for row in s['matrix_rows']:md+='| '+' | '.join(row)+' |\\n'\n if s['risk']:md+=")
s=s.replace('<blockquote>{esc(f[".sig-quote blockquote"])}</blockquote>','<blockquote data-to="{esc(f[".sig-quote blockquote data-to"])}">{esc(f[".sig-quote blockquote"])}</blockquote>')
s=s.replace('</figcaption></figure><h2 class="sig-insight">','</figcaption></figure><div class="sig-evidence"><b>{esc(f[".sig-evidence b"])}</b><span>{esc(f[".sig-evidence span"])}</span></div><h2 class="sig-insight">')
s=s.replace('<!-- GATE 1 후보. s24 실제 학생 질문은 미확정. 덱 연결 금지. -->','<!-- GATE 1 후보. s24 KMS21 교사 성찰 근거 4단계. 덱 연결 금지. -->')
p.write_text(s)
p=Path('_orchestration/storyboard/validate_story.py');s=p.read_text().replace("'sig-climax 실제 학생 질문 원문 또는 교사 성찰 대안 채택',", "'KMS21과 C5의 수업 시간·모둠 집계 범위 차이',")
s=s.replace("total=sum(s['spoken_chars'] for s in ss)","""kms=(O/'research/kms_0921_reflection.md').read_text()
for q in ss[23]['protected_quotes']:
 if q not in kms:errors.append('KMS21 보호 인용 누락')
if d['signature']['s24']['steps']!=4:errors.append('climax 4단계 계약 위반')
if len(ss[30].get('matrix_rows',[]))!=5:errors.append('목적 매트릭스 5행 아님')
for s in ss:
 if s['block'] in (2,3) and not s.get('purpose_tags'):errors.append(s['id']+' 목적 태그 없음')
total=sum(s['spoken_chars'] for s in ss)""")
p.write_text(s)
