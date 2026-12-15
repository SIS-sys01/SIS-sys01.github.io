/* ==========================================================================
   KSIS 홈페이지 데이터 파일 (비전공자도 쉽게 수정 가능한 설정 파일)
   --------------------------------------------------------------------------
   - Made by SIS: MADE_BY_SIS 배열에 앱을 추가하세요. (4개 이상이면 자동 '··· 더보기' 활성화!)
   - Go to Site : GOSITE_CATEGORIES 배열 순서대로 탭과 섹션이 표시됩니다.
   ========================================================================== */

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
    defaultOpen: true, // 처음부터 펼쳐짐
    items: [
      {
        name: 'Google',
        koName: '구글',
        url: 'https://www.google.com',
        domain: 'google.com',
        iconHost: 'www.google.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.googlequicksearchbox',
        desc: '글로벌 정보 검색 및 구글 워크스페이스 허브',
        accent: '#4285f4',
        monogram: 'G',
        subApps: [
          { name: 'Gmail', desc: '이메일·계정 연동', url: 'https://mail.google.com', iconHost: 'mail.google.com' },
          { name: 'Drive', desc: '클라우드 저장소', url: 'https://drive.google.com', iconHost: 'drive.google.com' },
          { name: '지도', desc: '전세계 길찾기', url: 'https://maps.google.com', iconHost: 'maps.google.com' },
          { name: '번역', desc: '실시간 다국어', url: 'https://translate.google.com', iconHost: 'translate.google.com' },
          { name: '캘린더', desc: '일정·알림 관리', url: 'https://calendar.google.com', iconHost: 'calendar.google.com' }
        ]
      },
      {
        name: 'Naver',
        koName: '네이버',
        url: 'https://www.naver.com',
        domain: 'naver.com',
        iconHost: 'www.naver.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.nhn.android.search',
        desc: '국내 뉴스·지식·생활 서비스 통합 허브',
        accent: '#03c75a',
        monogram: 'N',
        subApps: [
          {
            name: '메일',
            desc: '네이버 이메일',
            url: 'https://mail.naver.com',
            customSvg:
              '<svg class="sub-app-icon" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="5" fill="#03c75a"/><path d="M5 8.2 12 13l7-4.8M6 7.5h12a1 1 0 0 1 1 1v7a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1Z" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          },
          { name: '지도', desc: '국내 길·맛집', url: 'https://map.naver.com', iconHost: 'map.naver.com' },
          {
            name: '블로그',
            desc: '후기·정보 기록',
            url: 'https://section.blog.naver.com',
            customSvg:
              '<svg class="sub-app-icon" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="5" fill="#03c75a"/><path d="M7.5 16.5 15.8 8.2a1.7 1.7 0 0 1 2.4 2.4l-8.3 8.3-3.1.7.7-3.1Z" stroke="#fff" stroke-width="1.7" stroke-linejoin="round"/></svg>'
          },
          {
            name: '카페',
            desc: '관심사 커뮤니티',
            url: 'https://section.cafe.naver.com',
            customSvg:
              '<svg class="sub-app-icon" viewBox="0 0 24 24" fill="none"><rect width="24" height="24" rx="5" fill="#03c75a"/><path d="M6.5 9.5h8.5v4.5a3.5 3.5 0 0 1-3.5 3.5H10A3.5 3.5 0 0 1 6.5 14V9.5Zm8.5 1h1.7a1.8 1.8 0 0 1 0 3.6H15" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          },
          { name: '쇼핑', desc: '최저가·상품', url: 'https://shopping.naver.com', iconHost: 'shopping.naver.com' }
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
    defaultOpen: true, // 처음부터 펼쳐짐
    items: [
      {
        name: 'Gemini',
        koName: '제미나이',
        url: 'https://gemini.google.com',
        domain: 'gemini.google.com',
        iconHost: 'gemini.google.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.apps.bard',
        desc: 'Google 멀티모달 AI 어시스턴트',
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
        desc: 'Anthropic 정교한 글쓰기·분석 AI',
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
        desc: 'OpenAI 대화형 AI 에이전트',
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
        desc: 'xAI 실시간 웹·X 연동 대화형 AI',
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
        desc: '대한민국 대국민 AI 서비스 공식 누리집',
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
        desc: 'SKT 대국민 AI (웹·전화 1532-1000)',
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
        desc: 'KT 컨소시엄 대국민 AI 서비스 웹 접속',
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
        desc: '카카오 대국민 AI (PC 웹·카톡 연동)',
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
    defaultOpen: false, // 처음에는 접힘 -> 클릭 시 펼침
    items: [
      {
        name: '고용24',
        koName: '통합 고용포털',
        url: 'https://www.work24.go.kr',
        domain: 'work24.go.kr',
        iconHost: 'www.work24.go.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.or.keis.mo',
        desc: '구인·구직·실업급여·직업훈련 통합 서비스',
        accent: '#2563eb',
        monogram: '24'
      },
      {
        name: '워크넷',
        koName: '고용·취업정보',
        url: 'https://www.work.go.kr',
        domain: 'work.go.kr',
        iconHost: 'www.work.go.kr',
        desc: '일자리 검색·직업심리검사·채용정보 포털',
        accent: '#0ea5e9',
        monogram: 'WN'
      },
      {
        name: 'NCS',
        koName: '국가직무능력표준',
        url: 'https://www.ncs.go.kr',
        domain: 'ncs.go.kr',
        iconHost: 'www.ncs.go.kr',
        desc: 'NCS 학습모듈 및 직무능력표준 공식 포털',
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
        desc: '국가기술자격 시험 일정·원서접수 공식 포털',
        accent: '#14b8a6',
        monogram: 'QN'
      },
      {
        name: '씨큐넷',
        koName: 'CQ-Net 과정평가형',
        url: 'https://c.q-net.or.kr',
        domain: 'c.q-net.or.kr',
        iconHost: 'www.q-net.or.kr',
        desc: '과정평가형·일학습병행 자격 공식 포털',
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
        desc: '국내 대표 기업 채용 공고·이력서 플랫폼',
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
        desc: '취업·이직·기업 연봉 및 채용 정보 플랫폼',
        accent: '#1d4ed8',
        monogram: 'JK'
      }
    ]
  },
  {
    id: 'video',
    title: '영상',
    enTitle: 'MEDIA & STREAMING',
    badge: 'VIDEO',
    featured: false,
    defaultOpen: false, // 처음에는 접힘 -> 클릭 시 펼침
    items: [
      {
        name: 'YouTube',
        koName: '유튜브',
        url: 'https://www.youtube.com',
        domain: 'youtube.com',
        iconHost: 'www.youtube.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.google.android.youtube',
        desc: '영상 스트리밍·정보·음악 채널',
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
        desc: '글로벌 시리즈·영화 스트리밍',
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
        desc: '국내 드라마·예능·스포츠 OTT',
        accent: '#ff153c',
        monogram: 'TV',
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
    defaultOpen: false, // 처음에는 접힘 -> 클릭 시 펼침
    items: [
      {
        name: 'Warframe',
        koName: '워프레임',
        url: 'https://www.warframe.com/ko',
        domain: 'warframe.com/ko',
        iconHost: 'www.warframe.com',
        playUrl: 'https://play.google.com/store/apps/details?id=com.digitalextremes.warframenexus',
        desc: 'SF 우주 액션 RPG 공식 홈페이지',
        accent: '#60a5fa',
        monogram: 'WF'
      },
      {
        name: 'Cyphers',
        koName: '사이퍼즈',
        url: 'https://cyphers.nexon.com',
        domain: 'cyphers.nexon.com',
        iconHost: 'cyphers.nexon.com',
        desc: '3D 팀 액션 대전 게임 공식 홈페이지',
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
    defaultOpen: false, // 처음에는 접힘 -> 클릭 시 펼침
    items: [
      {
        name: '드론원스탑',
        koName: '드론 민원포털',
        url: 'https://drone.onestop.go.kr',
        domain: 'drone.onestop.go.kr',
        playUrl: 'https://play.google.com/store/apps/details?id=kr.go.drone.onestop',
        customSvg:
          '<svg viewBox="0 0 32 32" fill="none" width="28" height="28"><circle cx="8" cy="8" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="24" cy="8" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="8" cy="24" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="24" cy="24" r="4" stroke="#0284c7" stroke-width="2"/><path d="M11 11l10 10M21 11L11 21" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/><rect x="12.5" y="12.5" width="7" height="7" rx="2" fill="#0ea5e9" stroke="#0f172a" stroke-width="1.6"/></svg>',
        desc: '드론 비행승인·항공촬영 허가 공식 포털',
        accent: '#22d3ee',
        monogram: 'DR'
      }
    ]
  }
];
