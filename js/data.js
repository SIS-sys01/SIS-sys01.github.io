/* ==========================================================================
   KSIS 홈페이지 데이터 파일 (비전공자도 쉽게 수정 가능한 설정 파일)
   --------------------------------------------------------------------------
   - Made by SIS에 새 앱을 추가하려면 MADE_BY_SIS 배열에 항목을 추가하세요.
   - Go to Site에 새 사이트를 추가하려면 GOSITE_CATEGORIES 안의 items에 추가하세요.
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
    tags: ['Timer Switch', 'Royal Set', 'YouTube 분할', 'Preset']
  }
];

const GOSITE_CATEGORIES = [
  {
    id: 'portal',
    title: '주요 포털',
    enTitle: 'PRIMARY PORTALS',
    badge: 'MAIN',
    featured: true,
    items: [
      {
        name: 'Google',
        koName: '구글',
        url: 'https://www.google.com',
        domain: 'google.com',
        iconHost: 'www.google.com',
        desc: '글로벌 정보 검색 및 웹 탐색의 시작점',
        accent: '#4285f4',
        monogram: 'G'
      },
      {
        name: 'Naver',
        koName: '네이버',
        url: 'https://www.naver.com',
        domain: 'naver.com',
        iconHost: 'www.naver.com',
        desc: '국내 뉴스·지식·생활 정보 통합 포털',
        accent: '#03c75a',
        monogram: 'N'
      }
    ]
  },
  {
    id: 'video',
    title: '영상',
    enTitle: 'MEDIA & STREAMING',
    badge: 'VIDEO',
    featured: false,
    items: [
      {
        name: 'YouTube',
        koName: '유튜브',
        url: 'https://www.youtube.com',
        domain: 'youtube.com',
        iconHost: 'www.youtube.com',
        desc: '영상 스트리밍·정보·음악 채널',
        accent: '#ff0033',
        monogram: 'YT'
      },
      {
        name: 'Netflix',
        koName: '넷플릭스',
        url: 'https://www.netflix.com',
        domain: 'netflix.com',
        iconHost: 'www.netflix.com',
        desc: '글로벌 시리즈·영화 스트리밍',
        accent: '#e50914',
        monogram: 'NF'
      },
      {
        name: 'TVING',
        koName: '티빙',
        url: 'https://www.tving.com',
        domain: 'tving.com',
        iconHost: 'www.tving.com',
        desc: '국내 드라마·예능·스포츠 OTT',
        accent: '#ff153c',
        monogram: 'TV'
      }
    ]
  },
  {
    id: 'ai',
    title: 'AI',
    enTitle: 'ARTIFICIAL INTELLIGENCE',
    badge: 'AI',
    featured: false,
    items: [
      {
        name: 'Gemini',
        koName: '제미나이',
        url: 'https://gemini.google.com',
        domain: 'gemini.google.com',
        iconHost: 'gemini.google.com',
        desc: 'Google 멀티모달 AI 어시스턴트',
        accent: '#38bdf8',
        monogram: 'GM'
      },
      {
        name: 'Claude',
        koName: '클로드',
        url: 'https://claude.ai',
        domain: 'claude.ai',
        iconHost: 'claude.ai',
        desc: 'Anthropic 정교한 글쓰기·분석 AI',
        accent: '#d97757',
        monogram: 'CL'
      },
      {
        name: 'ChatGPT',
        koName: '챗GPT',
        url: 'https://chatgpt.com',
        domain: 'chatgpt.com',
        iconHost: 'chatgpt.com',
        desc: 'OpenAI 대화형 AI 에이전트',
        accent: '#10a37f',
        monogram: 'GP'
      },
      {
        name: '모두의 AI',
        koName: '대국민 AI 포털',
        url: 'https://ai4all.go.kr',
        domain: 'ai4all.go.kr',
        iconHost: 'ai4all.go.kr',
        desc: '대한민국 대국민 AI 서비스 공식 누리집',
        accent: '#3b82f6',
        monogram: 'AI'
      },
      {
        name: '이음큐브',
        koName: 'KT 이음큐브',
        url: 'https://ai.daum.net/moai',
        domain: 'ai.daum.net/moai',
        iconHost: 'daum.net',
        desc: 'KT 컨소시엄 대국민 AI 서비스 웹 접속',
        accent: '#ef4444',
        monogram: 'EC'
      },
      {
        name: '톡톡박사',
        koName: '카카오톡 AI',
        url: 'https://ai4all.kakao.com',
        domain: 'ai4all.kakao.com',
        iconHost: 'kakaocorp.com',
        desc: '카카오 대국민 AI (PC 웹·카톡 연동)',
        accent: '#fee500',
        monogram: 'KK'
      }
    ]
  },
  {
    id: 'game',
    title: '게임',
    enTitle: 'GAMING',
    badge: 'GAME',
    featured: false,
    items: [
      {
        name: 'Warframe',
        koName: '워프레임',
        url: 'https://www.warframe.com/ko',
        domain: 'warframe.com/ko',
        iconHost: 'www.warframe.com',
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
    items: [
      {
        name: '드론원스탑',
        koName: '드론 민원포털',
        url: 'https://drone.onestop.go.kr',
        domain: 'drone.onestop.go.kr',
        customSvg:
          '<svg viewBox="0 0 32 32" fill="none" width="28" height="28"><circle cx="8" cy="8" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="24" cy="8" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="8" cy="24" r="4" stroke="#0284c7" stroke-width="2"/><circle cx="24" cy="24" r="4" stroke="#0284c7" stroke-width="2"/><path d="M11 11l10 10M21 11L11 21" stroke="#0f172a" stroke-width="2.2" stroke-linecap="round"/><rect x="12.5" y="12.5" width="7" height="7" rx="2" fill="#0ea5e9" stroke="#0f172a" stroke-width="1.6"/></svg>',
        desc: '드론 비행승인·항공촬영 허가 공식 포털',
        accent: '#22d3ee',
        monogram: 'DR'
      }
    ]
  }
];
