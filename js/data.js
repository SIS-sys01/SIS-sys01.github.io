/* ==========================================================================
   KSIS 홈페이지 데이터 파일 (비전공자도 쉽게 수정 가능한 설정 파일)
   --------------------------------------------------------------------------
   - BRIEFING_SUBSCRIBE_ENDPOINT: Google Apps Script 웹 앱 주소를 붙여넣으면
     홈페이지의 '매일 브리핑 메일 구독' 폼이 즉시 비공개 구글 시트와 자동 연결됩니다.
   - Made by SIS : MADE_BY_SIS 배열에 앱을 추가하세요. (4개 이상이면 자동 '··· 더보기' 활성화!)
   - Tactical Hub: GOSITE_CATEGORIES 배열 순서대로 탭과 섹션이 표시됩니다.
   ========================================================================== */

const BRIEFING_SUBSCRIBE_ENDPOINT =
  'https://script.google.com/macros/s/AKfycbxI8xX03dU5rU12VkjxVIRLZ6qZzgGnDt8y66j0OEFYMZlRcGjZr04GmkFrBpBMeM3nBQ/exec';

const MADE_BY_SIS = [
  {
    id: 'gymtimer',
    code: 'APP-01',
    name: 'GymTimer',
    subtitle: '스마트 운동 인터벌 & 카운트 타이머',
    status: 'ACTIVE',
    platform: 'Flutter · Android',
    description:
      '운동·휴식 스와이프 전환, 반복 횟수 자동 카운트, 터치 잠금, 유튜브 분할 화면과 프리셋 저장을 지원하는 집중형 운동 타이머입니다.',
    tags: ['Timer Switch', 'Royal Set', 'YouTube 분할', 'Preset'],
    details: {
      modes: [
        {
          title: 'Timer Switch (인터벌 타이머)',
          desc: '운동·휴식 30초~600초(30초 단위) 조절, 전체 30분~180분 또는 세트 1~100회 설정, 숫자 영역 우측 스와이프로 단계 즉시 전환, 종료 10초 전 배경 맥동 경고'
        },
        {
          title: 'Royal Set (반복 횟수 카운트)',
          desc: 'READY 준비(5~30초) 대기 후 설정 간격(1~60초)마다 목표 횟수(5~100회)를 자동으로 카운트해 운동 리듬 유지'
        }
      ],
      highlights: [
        '숫자 영역 상·하 스와이프로 운동 중 화면 터치 잠금 ON/OFF',
        '유튜브 서치 분할 화면 및 즐겨찾기 슬롯 길게 눌러 저장·관리',
        '자주 쓰는 운동 루틴을 PRESET으로 저장해 1초 만에 불러오기',
        '오디오 덕킹(알림음 재생 시 배경음악 볼륨 자동 조절) 지원'
      ],
      releaseNote: '안드로이드 앱 배포·스토어 등록 준비 중 (추후 다운로드 링크 연결 예정)',
      links: []
    }
  },
  {
    id: 'career-radar',
    code: 'SIS-02',
    name: 'Career Radar',
    subtitle: '검증 채용 · 국민내일배움카드 국비훈련 레이더',
    status: 'LIVE',
    platform: 'Web · KSIS 관제',
    actionModal: 'career',
    description:
      '마감 여부를 확인한 직업상담·HR·행정 채용 공고와 국민내일배움카드 국비훈련 과정을 지역·조건 필터와 깔끔한 표 형식으로 한눈에 탐색하는 관제 도구입니다.',
    tags: ['마감 검증', '학력·경력무관', '국민내일배움카드', '지역 필터'],
    details: {
      modes: [],
      highlights: [],
      releaseNote: 'KSIS 상단 버튼 또는 아래 버튼에서 바로 열 수 있습니다.',
      links: []
    }
  }
];

/* Go to Site 순서: 주요 포털 -> AI -> 업무 -> 영상 -> 게임 -> 기타 */
const GOSITE_CATEGORIES = [
  {
    id: 'portal',
    title: '주요 포털',
    enTitle: 'PRIMARY PORTALS',
    badge: 'MAIN',
    featured: true,
    defaultOpen: false,
    items: [
      {
        name: 'Google',
        koName: '구글',
        url: 'https://www.google.com',
        domain: 'google.com',
        iconHost: 'www.google.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.googlequicksearchbox',
        desc: '전 세계 웹·학술·이미지 검색에 가장 강하며, Gmail·드라이브·유튜브 등 구글 서비스의 중심 허브',
        accent: '#4285f4',
        monogram: 'G',
        subApps: [
          { name: 'Gmail', url: 'https://mail.google.com', iconHost: 'mail.google.com', playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.gm' },
          { name: 'Drive', url: 'https://drive.google.com', iconHost: 'drive.google.com', playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.docs' },
          { name: '지도', url: 'https://maps.google.com', iconHost: 'maps.google.com', playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.maps' },
          { name: '번역', url: 'https://translate.google.com', iconHost: 'translate.google.com', playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.translate' },
          { name: '캘린더', url: 'https://calendar.google.com', iconHost: 'calendar.google.com', playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.calendar' }
        ]
      },
      {
        name: 'Naver',
        koName: '네이버',
        url: 'https://www.naver.com',
        domain: 'naver.com',
        iconHost: 'www.naver.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.nhn.android.search',
        desc: '국내 뉴스·블로그 후기·카페·지도·쇼핑까지 한국 생활 정보 검색에 가장 최적화된 포털',
        accent: '#03c75a',
        monogram: 'N',
        subApps: [
          {
            name: '메일',
            url: 'https://mail.naver.com',
            playUrl: 'https://play.google.com/store/apps/details?id=com.nhn.android.mail',
            customSvg:
              '<svg class="sub-app-icon" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="5" fill="#03c75a"/><path d="M5 8.2 12 13l7-4.8M6 7.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          },
          { name: '지도', url: 'https://map.naver.com', iconHost: 'map.naver.com', playUrl: 'https://play.google.com/store/apps/details?id=com.nhn.android.nmap' },
          {
            name: '블로그',
            url: 'https://section.blog.naver.com',
            playUrl: 'https://play.google.com/store/apps/details?id=com.nhn.android.blog',
            customSvg:
              '<svg class="sub-app-icon" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="5" fill="#03c75a"/><path d="M7.5 16.5 15.8 8.2a1.7 1.7 0 0 1 2.4 2.4l-8.3 8.3-3.1.7.7-3.1Z" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>'
          },
          {
            name: '카페',
            url: 'https://section.cafe.naver.com',
            playUrl: 'https://play.google.com/store/apps/details?id=com.nhn.android.navercafe',
            customSvg:
              '<svg class="sub-app-icon" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="5" fill="#03c75a"/><path d="M6.5 9.5h8.5v4.5a3.5 3.5 0 0 1-3.5 3.5H10A3.5 3.5 0 0 1 6.5 14V9.5Zm8.5 1h1.7a1.8 1.8 0 0 1 0 3.6H15" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          },
          { name: '쇼핑', url: 'https://shopping.naver.com', iconHost: 'shopping.naver.com', playUrl: 'https://play.google.com/store/apps/details?id=com.navercorp.navershopping' }
        ]
      }
    ]
  },
  {
    id: 'ai',
    title: 'AI',
    enTitle: 'ARTIFICIAL INTELLIGENCE',
    badge: 'AI',
    featured: false,
    defaultOpen: false,
    items: [
      {
        name: 'Gemini',
        koName: '제미나이',
        url: 'https://gemini.google.com',
        domain: 'gemini.google.com',
        iconHost: 'gemini.google.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.bard',
        desc: '구글 검색·유튜브·드라이브와 실시간 연동되며 이미지·영상·방대한 자료 분석에 강점',
        accent: '#38bdf8',
        monogram: 'GM',
        meta: { country: '미국', signup: '구글 즉시', price: '무료 / 유료' }
      },
      {
        name: 'Claude',
        koName: '클로드',
        url: 'https://claude.ai',
        domain: 'claude.ai',
        iconHost: 'claude.ai',
        playUrl: 'https://play.google.com/store/apps/details?id=com.anthropic.claude',
        desc: '자연스러운 한국어 문장력, 긴 문서 정리, 정교한 코딩과 논리적 분석에 특히 뛰어남',
        accent: '#d97757',
        monogram: 'CL',
        meta: { country: '미국', signup: '간편 가입', price: '무료 / 유료' }
      },
      {
        name: 'ChatGPT',
        koName: '챗GPT',
        url: 'https://chatgpt.com',
        domain: 'chatgpt.com',
        iconHost: 'chatgpt.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.openai.chatgpt',
        desc: '일상 질문·아이디어 회의·이미지 생성·음성 대화까지 가장 다재다능한 대표 범용 AI',
        accent: '#10a37f',
        monogram: 'GP',
        meta: { country: '미국', signup: '간편 가입', price: '무료 / 유료' }
      },
      {
        name: 'Grok',
        koName: '그록',
        url: 'https://grok.com',
        domain: 'grok.com',
        iconHost: 'grok.com',
        playUrl: 'https://play.google.com/store/apps/details?id=ai.x.grok',
        desc: 'xAI 개발 — 실시간 X(트위터)·최신 이슈 반영이 빠르고 직관적·솔직한 답변이 특징',
        accent: '#e2e8f0',
        monogram: 'GK',
        meta: { country: '미국', signup: '간편 가입', price: '무료 / 유료' }
      },
      {
        name: '모두의 AI',
        koName: '대국민 AI 포털',
        url: 'https://ai4all.go.kr',
        domain: 'ai4all.go.kr',
        iconHost: 'ai4all.go.kr',
        desc: '정부·민간이 함께 제공하는 대국민 무료 AI 통합 안내 및 참여 서비스 연결 공식 포털',
        accent: '#3b82f6',
        monogram: 'AI',
        meta: { country: '한국', signup: '간편 인증', price: '무료(공공)' }
      },
      {
        name: '에이닷올',
        koName: 'SKT A.ll',
        url: 'https://adot.ai',
        domain: 'adot.ai',
        iconHost: 'adot.ai',
        playUrl: 'https://play.google.com/store/apps/details?id=com.skt.nugu.apollo',
        desc: 'SKT 대국민 AI — 통화 요약·일정 비서 강점, 앱 설치 없이 전화(1532-1000)로도 이용',
        accent: '#6366f1',
        monogram: 'A.',
        meta: { country: '한국', signup: '간편·무가입', price: '무료(공공)' }
      },
      {
        name: '이음큐브',
        koName: 'KT 이음큐브',
        url: 'https://ai.daum.net/moai',
        domain: 'ai.daum.net/moai',
        iconHost: 'daum.net',
        playUrl: 'https://play.google.com/store/apps/details?id=net.daum.moai',
        desc: 'KT 대국민 AI — 생활 정보·민원 안내 특화, 다음(Daum)·지니TV·전화(100번) 연동 지원',
        accent: '#ef4444',
        monogram: 'EC',
        meta: { country: '한국', signup: '간편 로그인', price: '무료(공공)' }
      },
      {
        name: '톡톡박사',
        koName: '카카오톡 AI',
        url: 'https://ai4all.kakao.com',
        domain: 'ai4all.kakao.com',
        iconHost: 'kakaocorp.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.kakao.talk',
        desc: '카카오 대국민 AI — 카카오톡 안에서 대화하듯 일상 검색·KTX 예매·정부 지원제도 안내',
        accent: '#fee500',
        monogram: 'KK',
        meta: { country: '한국', signup: '카톡 즉시', price: '무료(공공)' }
      }
    ]
  },
  {
    id: 'work',
    title: '업무',
    enTitle: 'EMPLOYMENT & CAREER',
    badge: 'WORK',
    featured: false,
    defaultOpen: false,
    items: [
      {
        name: '고용24',
        koName: '통합 고용포털',
        url: 'https://www.work24.go.kr',
        domain: 'work24.go.kr',
        iconHost: 'www.work24.go.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.or.keis.mo',
        desc: '워크넷·고용보험·직업훈련(HRD-Net)을 하나로 묶어 실업급여·내일배움카드까지 처리',
        accent: '#2563eb',
        monogram: '24'
      },
      {
        name: '워크넷',
        koName: '고용·취업정보',
        url: 'https://www.work.go.kr',
        domain: 'work.go.kr',
        iconHost: 'www.work.go.kr',
        desc: '검증된 일자리 검색과 무료 직업심리검사, 진로·취업 지원 정보를 제공하는 공공 포털',
        accent: '#0ea5e9',
        monogram: 'WN'
      },
      {
        name: 'NCS',
        koName: '국가직무능력표준',
        url: 'https://www.ncs.go.kr',
        domain: 'ncs.go.kr',
        iconHost: 'www.ncs.go.kr',
        desc: '직업상담사 등 국가직무능력표준(NCS) 공식 학습모듈 원문 열람 및 평가 기준 확인',
        accent: '#6366f1',
        monogram: 'NC'
      },
      {
        name: '큐넷',
        koName: 'Q-Net 국가자격',
        url: 'https://www.q-net.or.kr',
        domain: 'q-net.or.kr',
        iconHost: 'www.q-net.or.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.or.hrdkorea.qnet.mqnet',
        desc: '국가기술·전문자격 시험 일정 조회, 원서 접수, 합격 발표 및 모바일 자격증 발급',
        accent: '#14b8a6',
        monogram: 'QN'
      },
      {
        name: '씨큐넷',
        koName: 'CQ-Net 과정평가형',
        url: 'https://c.q-net.or.kr',
        domain: 'c.q-net.or.kr',
        customSvg:
          '<svg viewBox="0 0 36 36" fill="none" width="34" height="34"><rect width="36" height="36" rx="8" fill="#0e7490"/><path d="M14.5 14.5a5 5 0 1 0 0 7" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round"/><circle cx="22.8" cy="18" r="4.8" stroke="#bae6fd" stroke-width="2.3"/><path d="M25.5 21 28.5 24" stroke="#38bdf8" stroke-width="2.3" stroke-linecap="round"/><circle cx="28" cy="9" r="3" fill="#34d399"/></svg>',
        desc: '과정평가형 국가기술자격·일학습병행 교육과정 검색과 내부·외부평가 공식 안내',
        accent: '#06b6d4',
        monogram: 'CQ'
      },
      {
        name: '사람인',
        koName: '채용·커리어',
        url: 'https://www.saramin.co.kr',
        domain: 'saramin.co.kr',
        iconHost: 'www.saramin.co.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.co.saramin.brandapp',
        desc: 'AI 맞춤 채용 추천, 기업 리뷰·연봉 조회, 모의면접과 이력서 관리에 강한 채용 플랫폼',
        accent: '#3b82f6',
        monogram: 'SR'
      },
      {
        name: '잡코리아',
        koName: '취업·이직',
        url: 'https://www.jobkorea.co.kr',
        domain: 'jobkorea.co.kr',
        iconHost: 'www.jobkorea.co.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=com.jobkorea.app',
        desc: '공채 달력, 원픽 맞춤 추천, 합격 자소서와 기업 분석 자료가 풍부한 국내 취업 플랫폼',
        accent: '#1d4ed8',
        monogram: 'JK'
      },
      {
        name: '인크루트',
        koName: 'Incruit 채용',
        url: 'https://www.incruit.com',
        domain: 'incruit.com',
        iconHost: 'www.incruit.com',
        playUrl: 'https://play.google.com/store/apps/details?id=incruit.app',
        desc: '대기업·공기업 공채 속보, 이력서·자소서 무료 도구 및 직무 적성검사 정보에 강한 취업 포털',
        accent: '#f97316',
        monogram: 'IC'
      },
      {
        name: 'KOSME',
        koName: '중소벤처기업진흥공단',
        url: 'https://www.kosmes.or.kr',
        domain: 'kosmes.or.kr',
        customSvg:
          '<svg viewBox="0 0 36 36" fill="none" width="34" height="34"><rect width="36" height="36" rx="8" fill="#004c97"/><path d="M8 22.5 16.5 11h4.2L14 20.2h5.2L25.5 11H29l-7.2 11.5h-4.4l2.4-3.7H12.2l-1.5 3.7H8Z" fill="#38bdf8"/><path d="M9 26.5h18" stroke="#ffffff" stroke-width="2" stroke-linecap="round"/><circle cx="27" cy="11.5" r="2.3" fill="#ffffff"/></svg>',
        desc: '중소·벤처기업 정책자금 융자, 창업·수출 지원, 기업 연수 및 내일채움공제 공식 공공 포털',
        accent: '#0284c7',
        monogram: 'KM'
      }
    ]
  },
  {
    id: 'stock',
    title: '주식',
    enTitle: 'STOCKS & OFFICIAL FINANCE',
    badge: 'STOCK',
    featured: false,
    defaultOpen: false,
    items: [
      {
        name: 'KRX 정보데이터',
        koName: '한국거래소 공식',
        url: 'https://data.krx.co.kr',
        domain: 'data.krx.co.kr',
        customSvg:
          '<svg viewBox="0 0 36 36" fill="none" width="34" height="34"><rect width="36" height="36" rx="8" fill="#0b3b75"/><rect x="8" y="20" width="4" height="8" rx="1" fill="#38bdf8"/><rect x="14.5" y="15" width="4" height="13" rx="1" fill="#60a5fa"/><rect x="21" y="10" width="4" height="18" rx="1" fill="#f59e0b"/><path d="M8.5 15.5 15 11.5 20.5 13 27.5 8" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        desc: '한국거래소 공식 포털 — 코스피·코스닥 지수, 종목 시세, 외국인·기관 수급 및 공매도 원천 데이터',
        accent: '#0284c7',
        monogram: 'KRX'
      },
      {
        name: 'DART 전자공시',
        koName: '금융감독원 공식',
        url: 'https://dart.fss.or.kr',
        domain: 'dart.fss.or.kr',
        customSvg:
          '<svg viewBox="0 0 36 36" fill="none" width="34" height="34"><rect width="36" height="36" rx="8" fill="#1d4ed8"/><rect x="10" y="8" width="16" height="20" rx="2.5" stroke="#ffffff" stroke-width="2"/><path d="M14 14h8M14 18.5h8M14 23h5" stroke="#bae6fd" stroke-width="1.9" stroke-linecap="round"/><circle cx="24.5" cy="23.5" r="4" fill="#38bdf8"/><path d="m22.8 23.5 1.2 1.2 2.4-2.4" stroke="#0b1528" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        desc: '금융감독원 공식 공시 시스템 — 상장사 사업보고서, 분기 실적, 재무제표 및 주요 공시 원문 조회',
        accent: '#2563eb',
        monogram: 'DT'
      },
      {
        name: 'SEIBro 세이브로',
        koName: '한국예탁결제원 공식',
        url: 'https://seibro.or.kr',
        domain: 'seibro.or.kr',
        iconHost: 'seibro.or.kr',
        desc: '한국예탁결제원 증권정보 포털 — 배당금·배당락 일정, 해외주식(서학개미) 순매수·보관금액 통계',
        accent: '#0ea5e9',
        monogram: 'SB'
      },
      {
        name: '네이버 페이 증권',
        koName: '국내·해외 시세',
        url: 'https://finance.naver.com',
        domain: 'finance.naver.com',
        customSvg:
          '<svg viewBox="0 0 36 36" fill="none" width="34" height="34"><rect width="36" height="36" rx="8" fill="#03c75a"/><path d="M10.5 25V11h4.2l6.6 9.3V11h4.2v14h-4.2l-6.6-9.3V25h-4.2Z" fill="#ffffff"/><path d="M23.5 9.5 27.5 6m0 0h-3m3 0v3" stroke="#fef08a" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
        desc: '국내·미국 실시간 주가, 업종별 시황, 종목 뉴스, 컨센서스 및 재무 차트를 가장 빠르게 확인',
        accent: '#03c75a',
        monogram: 'NF'
      },
      {
        name: '인베스팅닷컴',
        koName: 'Investing.com',
        url: 'https://kr.investing.com',
        domain: 'kr.investing.com',
        iconHost: 'kr.investing.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.fusionmedia.investing',
        desc: '미국·글로벌 주가지수, 나스닥 선물, 원·달러 환율, 원자재 및 주요 경제지표 캘린더 실시간 제공',
        accent: '#f97316',
        monogram: 'IV'
      },
      {
        name: '트레이딩뷰',
        koName: 'TradingView',
        url: 'https://kr.tradingview.com',
        domain: 'kr.tradingview.com',
        iconHost: 'kr.tradingview.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.tradingview.tradingviewapp',
        desc: '글로벌 표준 전문가급 실시간 차트 — 국내·미국 주식, ETF, 지수 기술적 보조지표 분석 특화',
        accent: '#38bdf8',
        monogram: 'TV'
      },
      {
        name: '야후 파이낸스',
        koName: 'Yahoo Finance',
        url: 'https://finance.yahoo.com',
        domain: 'finance.yahoo.com',
        iconHost: 'finance.yahoo.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.yahoo.mobile.client.android.finance',
        desc: '미국 주식 실적 발표, 애널리스트 목표 주가, 기업 재무제표 및 글로벌 금융 뉴스 대표 포털',
        accent: '#7c3aed',
        monogram: 'YF'
      }
    ]
  },
  {
    id: 'video',
    title: '영상',
    enTitle: 'MEDIA & STREAMING',
    badge: 'VIDEO',
    featured: false,
    defaultOpen: false,
    items: [
      {
        name: 'YouTube',
        koName: '유튜브',
        url: 'https://www.youtube.com',
        domain: 'youtube.com',
        iconHost: 'www.youtube.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.youtube',
        desc: '강의·뉴스·음악·쇼츠까지 전 세계 최대 영상 플랫폼 (프리미엄 구독 시 광고 제거·백그라운드)',
        accent: '#ff0033',
        monogram: 'YT',
        meta: { country: '미국', signup: '구글 즉시', price: '무료 / 유료' }
      },
      {
        name: 'Netflix',
        koName: '넷플릭스',
        url: 'https://www.netflix.com',
        domain: 'netflix.com',
        iconHost: 'www.netflix.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.netflix.mediaclient',
        desc: '자체 제작 오리지널 시리즈·글로벌 영화·다큐멘터리 라인업이 가장 풍부한 정액제 OTT',
        accent: '#e50914',
        monogram: 'NF',
        meta: { country: '미국', signup: '빠른 가입', price: '유료 구독' }
      },
      {
        name: 'TVING',
        koName: '티빙',
        url: 'https://www.tving.com',
        domain: 'tving.com',
        iconHost: 'www.tving.com',
        playUrl: 'https://play.google.com/store/apps/details?id=net.cj.cjhv.gs.tving',
        desc: 'tvN·JTBC 등 국내 인기 드라마·예능 다시보기와 KBO 프로야구 생중계에 특화된 국내 OTT',
        accent: '#ff153c',
        monogram: 'TV',
        meta: { country: '한국', signup: 'SNS 간편', price: '유료 구독' }
      },
      {
        name: 'Wavve',
        koName: '웨이브',
        url: 'https://www.wavve.com',
        domain: 'wavve.com',
        customSvg:
          '<svg viewBox="0 0 36 36" fill="none" width="34" height="34"><rect width="36" height="36" rx="8" fill="#1351f9"/><path d="M7 13.5 11.4 24h2.8l3.8-8.2L21.8 24h2.8L29 13.5h-3.4l-2.5 6.4-3.3-6.4h-3.6l-3.3 6.4-2.5-6.4H7Z" fill="#ffffff"/><path d="M9.5 27.2c3-1.4 5.5-1.4 8.5 0s5.5 1.4 8.5 0" stroke="#7dd3fc" stroke-width="1.8" stroke-linecap="round"/></svg>',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.co.captv.pooqV2',
        desc: 'KBS·MBC·SBS 지상파 실시간 TV·다시보기와 국내 오리지널·해외 시리즈가 풍부한 국내 OTT',
        accent: '#1351f9',
        monogram: 'WV',
        meta: { country: '한국', signup: 'SNS 간편', price: '유료 구독' }
      }
    ]
  },
  {
    id: 'game',
    title: '게임',
    enTitle: 'GAMING',
    badge: 'GAME',
    featured: false,
    defaultOpen: false,
    items: [
      {
        name: 'Warframe',
        koName: '워프레임',
        url: 'https://www.warframe.com/ko',
        domain: 'warframe.com/ko',
        iconHost: 'www.warframe.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.digitalextremes.warframenexus',
        desc: '우주 SF 협동 액션 RPG — 무료 플레이, 스피디한 파쿠르 전투와 방대한 장비 파밍이 특징',
        accent: '#60a5fa',
        monogram: 'WF'
      },
      {
        name: 'Cyphers',
        koName: '사이퍼즈',
        url: 'https://cyphers.nexon.com',
        domain: 'cyphers.nexon.com',
        iconHost: 'cyphers.nexon.com',
        desc: '능력자 5:5 팀 대전 3D 액션 게임 — 개성 넘치는 캐릭터 스킬과 박진감 있는 한타 전투',
        accent: '#a855f7',
        monogram: 'CY'
      }
    ]
  },
  {
    id: 'etc',
    title: '기타',
    enTitle: 'UTILITIES & ETC',
    badge: 'ETC',
    featured: false,
    defaultOpen: false,
    items: [
      {
        name: '드론원스탑',
        koName: '드론 민원포털',
        url: 'https://drone.onestop.go.kr',
        domain: 'drone.onestop.go.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.go.drone.onestop',
        customSvg:
          '<svg viewBox="0 0 32 32" fill="none" width="28" height="28"><circle cx="8" cy="8" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="24" cy="8" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="8" cy="24" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="24" cy="24" r="4" stroke="#0284c7" stroke-width="2"/><path d="M11 11l10 10M21 11L11 21" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/><rect x="12.5" y="12.5" width="7" height="7" rx="2" fill="#0ea5e9" stroke="#0f172a" stroke-width="1.6"/></svg>',
        desc: '드론 기체 신고, 비행승인, 항공촬영 허가 신청 및 비행금지구역 공역 조회 공식 포털',
        accent: '#22d3ee',
        monogram: 'DR'
      }
    ]
  }
];
