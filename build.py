"""
바가지 판독기 브리핑 슬라이드 생성기 — 내용은 이 파일의 데이터만 고치면 됩니다.
    python3.12 build.py   →  index.html, js/diagrams.js 재생성
디자인과 구조는 creepereye1204/PPT를 따랐습니다.
"""
import html
from pathlib import Path

ROOT = Path(__file__).parent
esc = lambda s: html.escape(s, quote=False)
TITLE = '바가지 판독기 — 외국인 관광객 택시 요금 확인'
HUD = '바가지 판독기 · 서울관광 공모전 본선'

AGENDA = [
    ('01', '문제', '신고는 들어오는데, 검증이 안 된다'),
    ('02', '해결', '검증 가능한 신고로 바꾼다'),
    ('03', '구조', '아키텍처와 역할 분리'),
    ('04', '판정', '정상 요금 상한과 3등급'),
    ('05', '인수 · 운영', '재단이 바로 받아 쓰는 구조'),
    ('06', '기술 · 보안', '실시간 연동 · MCP · 개인정보'),
    ('07', '본선 계획', '평가 기준 대응과 24시간'),
]


def ul(items, cls='bullets small', frag=False):
    fc = ' class="fragment"' if frag else ''
    return f'<ul class="{cls}">' + ''.join(f'<li{fc}>{x}</li>' for x in items) + '</ul>'


def cards(items):
    return '<div class="concepts">' + ''.join(
        f'<div class="concept"><h4>{esc(n)}</h4><p>{esc(d)}</p></div>' for n, d in items) + '</div>'


def slide(body, bg, cls=''):
    c = f'slide {cls}'.strip()
    return f'\n    <section class="{c}" data-bg="{bg}">\n{body}\n    </section>\n'


def head(eyebrow, title, tag=''):
    t = f'<p class="tagline">{tag}</p>' if tag else ''
    wm = ''
    if eyebrow.startswith('<span class="watermark">'):
        end = eyebrow.index('</span>') + len('</span>')
        wm, eyebrow = f'      {eyebrow[:end]}\n', eyebrow[end:]
    return f'{wm}      <p class="eyebrow">{eyebrow}</p>\n      <h2>{title}</h2>{t}'


def diagram(eyebrow, title, name, caption, bg):
    return slide(f'{head(eyebrow, title)}\n      <div class="diagram" data-diagram="{name}"></div>\n      <p class="code-caption">{caption}</p>', bg, 'dense')


def two(eyebrow, title, left, right, bg, lt='', rt=''):
    return slide(f'''{head(eyebrow, title)}
      <div class="two-col">
        <div class="card pro"><h3>{lt}</h3>{left}</div>
        <div class="card con"><h3>{rt}</h3>{right}</div>
      </div>''', bg, 'dense')


def table(eyebrow, title, cols, rows, bg, caption=''):
    th = ''.join(f'<th>{c}</th>' for c in cols)
    tr = ''.join('<tr>' + ''.join(f'<td>{c}</td>' for c in r) + '</tr>' for r in rows)
    cap = f'\n      <p class="code-caption">{caption}</p>' if caption else ''
    return slide(f'''{head(eyebrow, title)}
      <table class="dtable plain">
        <thead><tr>{th}</tr></thead>
        <tbody>{tr}</tbody>
      </table>{cap}''', bg, 'dense')


QR = ''

S = []

# ---------------------------------------------------------------- 표지 · 목차
S.append(slide(f'''      <div class="hero3d" data-hero3d></div>
      <p class="eyebrow">서울관광 공모전 본선 · 2026.12</p>
      <h1>바가지 판독기<br><span class="gradient-text">검증 가능한 택시 신고</span></h1>
      <p class="lead">외국인 관광객의 택시 영수증을, 담당 공무원이 검산할 수 있는 신고서로</p>
{QR}''', 'neural', 'center'))

S.append(slide(f'''      <p class="eyebrow">Agenda</p>
      <h2>오늘 이야기할 것</h2>
      <ol class="agenda compact">
{''.join(f'        <li><span class="num">{n}</span><span class="title">{t}</span><span class="desc">{d}</span></li>' for n, t, d in AGENDA)}
      </ol>''', 'aurora', 'dense'))

# ---------------------------------------------------------------- 01 문제
S.append(diagram('<span class="watermark">01</span>01 · 문제', '신고 6,481건, 처분은 204건',
    'funnel', '서울시 외국인 관광객 택시 부당요금 신고 2021~2026.8 · 파이낸셜뉴스 2026.10.18', 'flow'))

S.append(slide(f'''{head('01 · 실제 사례', '보도된 바가지', '피해는 크고, 패턴은 반복된다')}
      {cards([
          ('명동 → 김포공항 48만원', '평소 요금의 약 16배 (코리아중앙데일리)'),
          ('서울 동부 → 인천공항 약 69만원', '대만 관광객 사례 (Korea Times 2026.07.02)'),
          ('시계할증 부당 적용 84%', '서울→인천공항 적발 건 중 비율 (서울시, 2022)'),
          ('\'기타\' 종결 60.7%', '2023년 38.8% → 2026년 8월 60.7%로 계속 상승'),
      ])}''', 'grid'))

S.append(slide('''      <p class="eyebrow">01 · 핵심 관찰</p>
      <h1><span class="gradient-text">병목은 접수가 아니라<br>검증이다</span></h1>
      <p class="lead">신고에 경로 · 정상 요금 · 할증 근거가 없어서 담당자가 위반을 확인하지 못한다</p>''', 'pulse', 'center'))

# ---------------------------------------------------------------- 02 해결
S.append(slide(f'''      <span class="watermark">02</span>
{head('02 · 해결', '신고를 \'검증 가능한 신고\'로 만든다', '관광객이 영수증과 승하차 장소만 올리면')}
      {ul([
          '<b>① 영수증 읽기</b> — AI가 금액 · 승하차 시각 · 할증 표시를 읽고, 관광객이 확인 · 수정',
          '<b>② 실제 경로 조회</b> — 카카오 도로 경로로 거리 · 시간 · 통행료',
          '<b>③ 정상 요금 상한 계산</b> — 서울시 요금표로 코드가 계산, 비율과 할증 규칙으로 3등급',
          '<b>④ 한국어 신고서</b> — 계산식이 숫자 그대로 담겨 담당자는 검산만 하면 된다',
      ], 'bullets mid', True)}''', 'flow'))

# ---------------------------------------------------------------- 03 구조
S.append(diagram('<span class="watermark">03</span>03 · 아키텍처', '영수증 한 장이 신고서가 되기까지', 'arch',
    '점선 = AI (읽기 · 풀어 쓰기만) · 분홍 = 판정 (요금 엔진, AI 관여 없음) · 결과는 관광객 · 담당자 · 재단 세 곳으로', 'neural'))

S.append(two('03 · 역할 분리', 'AI는 읽고 설명만, 판정은 코드가',
    ul(['영수증 사진에서 필드 추출 (JSON 스키마 강제)', '판정 결과를 관광객 언어로 풀어 쓰기',
        '출력은 검증 후 실패하면 고정 템플릿으로 대체']),
    ul(['요금 상한 계산 · 비율 비교 · 할증 규칙 검사', '순수 함수 — 같은 입력이면 언제나 같은 판정',
        '한국어 신고서는 템플릿 (AI 미사용)']),
    'grid', 'AI가 하는 일', '코드가 하는 일'))

# ---------------------------------------------------------------- 04 판정
S.append(diagram('<span class="watermark">04</span>04 · 판정', '명동 → 김포공항 48만원을 계산하면', 'formula',
    '시간요금과 거리요금을 전 구간에 모두 더해 실제 미터기보다 높게 잡은 보수적 상한 · 경로 수치는 예시 가정값', 'pulse'))

S.append(diagram('04 · 3등급', '정상 · 확인 필요 · 명백한 초과', 'grades',
    '"사기" 같은 단정 표현은 쓰지 않는다 · 최고 등급도 "명백한 초과"까지 · 최종 판단은 담당 기관', 'flow'))

S.append(slide(f'''{head('04 · 오판 방지', '성실한 기사가 억울하지 않게', '오고발률 0%를 합격선으로 둔다')}
      {cards([
          ('넉넉한 상한', '우회 1.2배 허용, 시간 · 거리요금 동시 합산, 반올림 여유'),
          ('미확정 규칙은 기사 쪽으로', '할증 상한 등 불확실한 값은 상한이 커지는 쪽으로 설정'),
          ('관광객 확인 단계', '읽은 값을 관광객이 고친 뒤에야 판정'),
          ('외부 장애 시 보류', '경로를 못 구하면 추측하지 않고 "판정 불가"'),
      ])}''', 'grid'))

# ---------------------------------------------------------------- 05 인수 · 운영
S.append(slide(f'''      <span class="watermark">05</span>
{head('05 · 인수 구조', '재단은 접점과 데이터, 처분은 서울시 · 구청', '기존 업무에 끼워 넣는다')}
      {cards([
          ('관광객 접점', 'Visit Seoul · 관광안내소 · 관광플라자에서 링크 · QR로 배포'),
          ('1330 · 120 연계', '결과 화면 "도움받을 곳"에 관광통역안내전화 · 다산콜재단'),
          ('증빙 패키지', '계산식이 담긴 신고서를 담당 기관에 그대로 전달'),
          ('관광불편 데이터', '구간 · 시간대 · 자치구 집계를 CSV로'),
      ])}''', 'flow'))

S.append(slide(f'''{head('05 · 재단 대시보드', '어디서, 언제 바가지가 몰리나', '개인정보 없이 집계만')}
      {ul([
          '<b>시간대별</b> 등급 분포 — 심야 · 공항 시간대 집중 여부',
          '<b>자치구 · 구간별</b> 명백한 초과 건수와 최대 배수',
          '<b>최근 케이스</b> — 방금 들어온 신고가 맨 위에',
          '<b>CSV 내보내기</b> — 관광불편 데이터 연계 (토큰 필요)',
          '저장하지 않는 것: 영수증 이미지 · 차량번호 · 카드번호 · 전화번호 · 정밀 좌표',
      ], 'bullets mid', True)}''', 'grid'))

S.append(slide(f'''{head('05 · 운영', '코드 수정 없이 운영한다', '서버 1대 · 컨테이너 1개')}
      {cards([
          ('요금표 = 설정 파일', '요금이 바뀌면 숫자와 버전만 고치고 재시작 · 신고서에 요금표 버전이 찍힌다'),
          ('운영비', '건당 LLM 2회 + 카카오 2~3회 + MCP 1회 · 판정 자체는 무료'),
          ('운영 문서', '배포 · 키 교체 · 요금표 갱신 · 백업 · 장애 대응'),
          ('라이선스', 'MIT · 평가셋 영수증은 합성 이미지'),
      ])}''', 'flow'))

# ---------------------------------------------------------------- 06 기술 · 보안
S.append(table('<span class="watermark">06</span>06 · 기술 활용', '실시간 외부 데이터와 AI를 제자리에',
    ['기술', '쓰는 곳', '시연에서 보이는 것'],
    [['카카오 로컬 · 모빌리티', '장소 검색, 실제 도로 경로', '결과 카드 "데이터 출처: live"'],
     ['서울관광 MCP', '도착지 기준 "도움받을 곳"', '출처 표기 + 호출 상태'],
     ['멀티모달 OCR', '영수증 사진 → 필드 + 신뢰도', '흐린 칸 노란색 표시'],
     ['역할 분리', 'AI = 읽기 · 설명, 코드 = 판정', '역할 배지 · 계산식 펼치기']],
    'neural'))

S.append(slide(f'''{head('06 · 보안 · 안정성', '개인정보 · 인젝션 · 장애', '')}
      {cards([
          ('개인정보', '원본 이미지는 메모리에서만 읽고 폐기 · 카드 · 전화번호 자동 마스킹'),
          ('프롬프트 인젝션', '영수증 속 글자는 지시가 아닌 데이터 · JSON 스키마 · AI는 등급을 못 바꾼다'),
          ('키 관리', '서버 환경변수에만 · 화면 · 로그 · 응답에 없음'),
          ('장애 대응', '경로는 실측 캐시 · 사진 인식 실패 시 직접 입력 · 설명 실패 시 템플릿'),
          ('요청 제한', 'IP당 분당 한도 · 크기 · 형식 제한'),
          ('결정성', '같은 입력 = 같은 판정 · 입력 해시 저장'),
      ])}''', 'grid'))

# ---------------------------------------------------------------- 07 본선
S.append(table('<span class="watermark">07</span>07 · 평가 기준', '100점을 이렇게 채운다',
    ['항목', '배점', '대응'],
    [['실제 구동 · 완성도', '35', '배포 URL 하나로 업로드 → 판정 → 신고서 → 대시보드 · 외부 장애 폴백 · 백업 영상'],
     ['인수 적합성', '30', '재단 접점 · 1330 · 120 연계 · 설정 파일 요금표 · 운영 문서 · 라이선스'],
     ['기술 활용도', '20', '카카오 실시간 · 서울관광 MCP · 멀티모달 OCR · 역할 분리 화면'],
     ['보안 · 안정성', '15', '마스킹 · 이미지 폐기 · 인젝션 방어 · 키 관리 · 결정성 · 오판 방지']],
    'aurora'))

S.append(diagram('07 · 본선 24시간', '문서로 설계하고, 현장에서 만든다', 'day',
    '하네스 문서(규칙 · 요금 규칙 · API · 평가 기준) → 에이전트 루프가 단위별로 구현 · 테스트 · 검사 → 배포 → 리허설', 'pulse'))

S.append(slide(f'''      <p class="eyebrow">Next</p>
      <h1><span class="gradient-text">신고가 처분으로<br>이어지게</span></h1>
      <p class="lead">관광객은 30초 확인, 담당자는 3분 검산</p>
{QR}''', 'pulse', 'center'))

# ---------------------------------------------------------------- 브리핑용 7장
SUMMARY = slide(f'''{head('요약', '재단이 받아서 바로 쓰는 구조', '인수 · 기술 · 보안')}
      {cards([
          ('재단 역할', '관광객 접점에서 배포 · 1330 · 120 연계 · 처분은 서울시 · 구청'),
          ('관광불편 데이터', '구간 · 시간대 · 자치구 집계 대시보드와 CSV'),
          ('코드 수정 없는 운영', '요금표는 설정 파일 · 신고서에 요금표 버전이 찍힌다'),
          ('실시간 연동', '카카오 도로 경로 · 서울관광 MCP · 멀티모달 OCR'),
          ('개인정보', '이미지는 읽고 폐기 · 카드 · 전화번호 마스킹 · 차량번호 미저장'),
          ('오판 방지', '넉넉한 상한 · 같은 입력 = 같은 판정 · 단정 표현 금지'),
      ])}''', 'grid')
# 표지 · 문제 · 해결 · 아키텍처 · 판정 예시 · 요약 · 마무리
S = [S[0], S[2], S[5], S[6], S[8], SUMMARY, S[18]]

HEAD = f'''<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>{TITLE}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@400;600;700;800&family=JetBrains+Mono:wght@400;600&display=swap" />
  <link rel="stylesheet" href="css/style.css" />
</head>
<!-- 이 파일은 build.py 가 생성합니다. 내용 수정은 build.py 에서 하고 `python3.12 build.py` 실행 -->
<body>
  <canvas id="bg"></canvas>
  <div class="vignette"></div>

  <main class="stage" id="stage">
'''

FOOT = f'''
  </main>

  <div class="hud">
    <span class="hud-title">{HUD}</span>
    <span class="counter" id="counter"></span>
  </div>
  <div class="progress"><span id="progress"></span></div>


  <script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.5/gsap.min.js"></script>
  <script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script>
  <script src="js/backgrounds.js"></script>
  <script src="js/diagrams.js"></script>
  <script src="js/hero3d.js"></script>
  <script src="js/deck.js"></script>
  <script src="js/cursor.js"></script>
</body>
</html>
'''

if __name__ == '__main__':
    body = ''.join(S)
    (ROOT / 'index.html').write_text(HEAD + body + FOOT, encoding='utf-8')
    js = ROOT / 'js'
    parts = [js / '_diag_head.js', js / '_diag_body.js', js / '_diag_tail.js']
    if all(p.exists() for p in parts):
        (js / 'diagrams.js').write_text(''.join(p.read_text(encoding='utf-8') for p in parts), encoding='utf-8')
    print('slides:', body.count('<section'))
