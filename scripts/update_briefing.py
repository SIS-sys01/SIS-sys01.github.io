#!/usr/bin/env python3
"""
KSIS Day (07:30 KST) / Night (18:00 KST) 자동 브리핑 수집기 v3
- Python 표준 라이브러리만 사용 (외부 패키지 불필요)
- 주요 기능:
  1) 한국 14개 주요 지역 날씨 (Open-Meteo 무료 API)
  2) 6대 주요 지표: 코스피·코스닥·원/달러·국제 금·나스닥·S&P500
  3) 코스피·코스닥 대표 10종목 상승/하락 현황
  4) 4대 자산별 핵심 등락 이슈: 국내증시 · 원/달러 환율 · 국제 금값 · 미국 S&P500/나스닥
  5) 국내 주요 공식 언론사 RSS 풀(연합뉴스·SBS·조선·동아·경향·전자신문) + 공신력 유튜브 6채널
  6) 교차 보도 클러스터링 + 중요도 점수 산정으로 '필독(mustRead)' 핵심 기사 최우선 배치
  7) 기사별 본문 핵심 요약(summaryPoints 2~3문장) 자동 추출
"""

import argparse
import datetime as dt
import email.utils
import html as html_lib
import json
import os
import re
import time
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

KST = dt.timezone(dt.timedelta(hours=9))
ROOT_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUTPUT_PATH = os.path.join(ROOT_DIR, "data", "briefing.json")

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
}

KR_REGIONS = [
    {"id": "seoul", "name": "서울", "lat": 37.5665, "lon": 126.9780},
    {"id": "gyeonggi", "name": "경기(수원)", "lat": 37.2636, "lon": 127.0286},
    {"id": "incheon", "name": "인천", "lat": 37.4563, "lon": 126.7052},
    {"id": "daejeon", "name": "대전", "lat": 36.3504, "lon": 127.3845},
    {"id": "sejong", "name": "세종", "lat": 36.4800, "lon": 127.2890},
    {"id": "daegu", "name": "대구", "lat": 35.8714, "lon": 128.6014},
    {"id": "busan", "name": "부산", "lat": 35.1796, "lon": 129.0756},
    {"id": "ulsan", "name": "울산", "lat": 35.5384, "lon": 129.3114},
    {"id": "gwangju", "name": "광주", "lat": 35.1595, "lon": 126.8526},
    {"id": "gangwon", "name": "강원(춘천)", "lat": 37.8813, "lon": 127.7298},
    {"id": "chungbuk", "name": "충청(청주)", "lat": 36.6424, "lon": 127.4890},
    {"id": "jeonbuk", "name": "전라(전주)", "lat": 35.8242, "lon": 127.1480},
    {"id": "gyeongnam", "name": "경상(창원)", "lat": 35.2280, "lon": 128.6811},
    {"id": "jeju", "name": "제주", "lat": 33.4996, "lon": 126.5312},
]

MARKET_SYMBOLS = [
    {"id": "kospi", "name": "코스피", "symbol": "^KS11", "unit": "", "decimals": 2, "ticker": True},
    {"id": "kosdaq", "name": "코스닥", "symbol": "^KQ11", "unit": "", "decimals": 2, "ticker": True},
    {"id": "usdkrw", "name": "원/달러", "symbol": "KRW=X", "unit": "원", "decimals": 1, "ticker": True},
    {"id": "gold", "name": "국제 금", "symbol": "GC=F", "unit": "$", "decimals": 1, "ticker": True},
    {"id": "nasdaq", "name": "나스닥", "symbol": "^IXIC", "unit": "", "decimals": 2, "ticker": False},
    {"id": "sp500", "name": "S&P 500", "symbol": "^GSPC", "unit": "", "decimals": 2, "ticker": False},
]

KR_STOCK_WATCH = [
    {"name": "삼성전자", "symbol": "005930.KS", "market": "KOSPI"},
    {"name": "SK하이닉스", "symbol": "000660.KS", "market": "KOSPI"},
    {"name": "LG에너지솔루션", "symbol": "373220.KS", "market": "KOSPI"},
    {"name": "현대차", "symbol": "005380.KS", "market": "KOSPI"},
    {"name": "NAVER", "symbol": "035420.KS", "market": "KOSPI"},
    {"name": "카카오", "symbol": "035720.KS", "market": "KOSPI"},
    {"name": "KB금융", "symbol": "105560.KS", "market": "KOSPI"},
    {"name": "셀트리온", "symbol": "068270.KS", "market": "KOSPI"},
    {"name": "알테오젠", "symbol": "196170.KQ", "market": "KOSDAQ"},
    {"name": "에코프로비엠", "symbol": "247540.KQ", "market": "KOSDAQ"},
]

# 신뢰할 수 있는 공영·통신·중도/진보·IT/경제 전문 언론사 직접 RSS (조중동 및 유사 보수지 기본 제외)
DIRECT_RSS_SOURCES = [
    {"source": "연합뉴스", "section": "general", "weight": 24, "url": "https://www.yna.co.kr/rss/news.xml"},
    {"source": "연합뉴스", "section": "finance", "weight": 25, "url": "https://www.yna.co.kr/rss/economy.xml"},
    {"source": "연합뉴스", "section": "finance", "weight": 25, "url": "https://www.yna.co.kr/rss/market.xml"},
    {"source": "연합뉴스", "section": "ai", "weight": 23, "url": "https://www.yna.co.kr/rss/industry.xml"},
    {"source": "연합뉴스", "section": "work", "weight": 22, "url": "https://www.yna.co.kr/rss/society.xml"},
    {"source": "연합뉴스", "section": "global", "weight": 22, "url": "https://www.yna.co.kr/rss/international.xml"},
    {"source": "SBS 뉴스", "section": "general", "weight": 22, "url": "https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=01&plink=RSSREADER"},
    {"source": "SBS 뉴스", "section": "finance", "weight": 22, "url": "https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=02&plink=RSSREADER"},
    {"source": "SBS 뉴스", "section": "work", "weight": 21, "url": "https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=03&plink=RSSREADER"},
    {"source": "SBS 뉴스", "section": "global", "weight": 20, "url": "https://news.sbs.co.kr/news/SectionRssFeed.do?sectionId=07&plink=RSSREADER"},
    {"source": "경향신문", "section": "finance", "weight": 21, "url": "https://www.khan.co.kr/rss/rssdata/economy_news.xml"},
    {"source": "경향신문", "section": "work", "weight": 21, "url": "https://www.khan.co.kr/rss/rssdata/society_news.xml"},
    {"source": "경향신문", "section": "general", "weight": 20, "url": "https://www.khan.co.kr/rss/rssdata/total_news.xml"},
    {"source": "경향신문", "section": "ai", "weight": 20, "url": "https://www.khan.co.kr/rss/rssdata/it_news.xml"},
    {"source": "한겨레", "section": "general", "weight": 21, "url": "https://www.hani.co.kr/rss/"},
    {"source": "한겨레", "section": "finance", "weight": 21, "url": "https://www.hani.co.kr/rss/economy/"},
    {"source": "한겨레", "section": "work", "weight": 21, "url": "https://www.hani.co.kr/rss/society/"},
    {"source": "한겨레", "section": "ai", "weight": 20, "url": "https://www.hani.co.kr/rss/science/"},
    {"source": "CBS 노컷뉴스", "section": "general", "weight": 19, "url": "https://rss.nocutnews.co.kr/nocutnews.xml"},
    {"source": "오마이뉴스", "section": "general", "weight": 18, "url": "https://rss.ohmynews.com/rss/ohmynews.xml"},
    {"source": "오마이뉴스", "section": "finance", "weight": 19, "url": "https://rss.ohmynews.com/rss/economy.xml"},
    {"source": "전자신문", "section": "ai", "weight": 21, "url": "https://rss.etnews.com/04.xml"},
    {"source": "전자신문", "section": "hub", "weight": 21, "url": "https://rss.etnews.com/03.xml"},
    {"source": "전자신문", "section": "finance", "weight": 19, "url": "https://rss.etnews.com/02.xml"},
    {"source": "전자신문", "section": "ai", "weight": 20, "url": "https://rss.etnews.com/Section901.xml"},
    {"source": "지디넷코리아", "section": "ai", "weight": 20, "url": "https://feeds.feedburner.com/zdkorea"},
    {"source": "블로터", "section": "hub", "weight": 20, "url": "https://www.bloter.net/rss/allArticle.xml"},
    {"source": "머니투데이", "section": "finance", "weight": 18, "url": "https://rss.mt.co.kr/mt_news.xml"},
    {"source": "이데일리", "section": "finance", "weight": 18, "url": "http://rss.edaily.co.kr/edaily_news.xml"},
]

# 메일 브리핑 구독자 맞춤 언론사 세트 전용 추가 RSS (홈페이지 기본 브리핑에는 절대 혼입되지 않음)
PRESET_EXTRA_RSS_SOURCES = [
    {"source": "조선일보", "section": "general", "weight": 22, "url": "https://www.chosun.com/arc/outboundfeeds/rss/?outputType=xml"},
    {"source": "조선일보", "section": "finance", "weight": 22, "url": "https://www.chosun.com/arc/outboundfeeds/rss/category/economy/?outputType=xml"},
    {"source": "조선일보", "section": "work", "weight": 21, "url": "https://www.chosun.com/arc/outboundfeeds/rss/category/national/?outputType=xml"},
    {"source": "조선일보", "section": "global", "weight": 20, "url": "https://www.chosun.com/arc/outboundfeeds/rss/category/international/?outputType=xml"},
    {"source": "동아일보", "section": "general", "weight": 22, "url": "https://rss.donga.com/total.xml"},
    {"source": "동아일보", "section": "finance", "weight": 22, "url": "https://rss.donga.com/economy.xml"},
    {"source": "동아일보", "section": "ai", "weight": 21, "url": "https://rss.donga.com/science.xml"},
    {"source": "동아일보", "section": "work", "weight": 21, "url": "https://rss.donga.com/national.xml"},
    {"source": "MBN", "section": "general", "weight": 19, "url": "https://www.mbn.co.kr/rss/"},
]

# Bing News 한국어 사이트 지정 보강 소스 (직접 RSS 미제공 방송·언론사 전용)
PRESET_BING_SOURCES = [
    {"source": "KBS 뉴스", "section": "general", "query": "site:news.kbs.co.kr 뉴스"},
    {"source": "KBS 뉴스", "section": "finance", "query": "site:news.kbs.co.kr 경제"},
    {"source": "YTN", "section": "general", "query": "site:ytn.co.kr 뉴스"},
    {"source": "YTN", "section": "finance", "query": "site:ytn.co.kr 경제"},
    {"source": "MBC 뉴스", "section": "general", "query": "site:imnews.imbc.com"},
    {"source": "중앙일보", "section": "general", "query": "site:joongang.co.kr 뉴스"},
    {"source": "중앙일보", "section": "finance", "query": "site:joongang.co.kr 경제"},
    {"source": "매일경제", "section": "finance", "query": "site:mk.co.kr 경제"},
    {"source": "매일경제", "section": "general", "query": "site:mk.co.kr 뉴스"},
    {"source": "한국경제", "section": "finance", "query": "site:hankyung.com 경제"},
    {"source": "한국경제", "section": "ai", "query": "site:hankyung.com IT"},
]

# 메일 브리핑 5종 언론사 세트 정의 (ksis_default는 홈페이지 기본 news 그대로 사용)
PRESS_PRESET_SPECS = {
    "econ_it": {
        "name": "경제 · 금융 · IT 집중형",
        "desc": "머니투데이·이데일리·전자신문·지디넷·블로터·한국경제·매일경제",
        "sources": {"머니투데이", "이데일리", "전자신문", "지디넷코리아", "블로터", "한국경제", "매일경제"},
    },
    "broadcast": {
        "name": "공영 · 종합방송 중심",
        "desc": "KBS·MBC·SBS·YTN·연합뉴스",
        "sources": {"KBS 뉴스", "MBC 뉴스", "SBS 뉴스", "YTN", "연합뉴스"},
    },
    "progressive": {
        "name": "진보 성향 매체 중심",
        "desc": "한겨레·경향신문·MBC·오마이뉴스·CBS 노컷뉴스",
        "sources": {"한겨레", "경향신문", "MBC 뉴스", "오마이뉴스", "CBS 노컷뉴스"},
    },
    "conservative": {
        "name": "보수 성향 매체 중심",
        "desc": "조선일보·중앙일보·동아일보·매일경제·한국경제",
        "sources": {"조선일보", "중앙일보", "동아일보", "매일경제", "한국경제", "MBN"},
    },
}

# 기본 제외 매체 (조선·중앙·동아 및 유사 보수 성향지 — 불가피한 대체 불가 이슈 제외 시 기본 배제)
EXCLUDED_OUTLETS = (
    "조선일보", "조선비즈", "tv조선", "월간조선", "주간조선", "chosun",
    "중앙일보", "중앙선데이", "joongang",
    "동아일보", "채널a", "스포츠동아", "donga",
    "문화일보", "세계일보", "국민일보",
    "한국경제", "한경", "hankyung", "매일경제", "매경", "mk.co.kr",
    "뉴데일리", "펜앤드마이크", "스카이데일리", "데일리안", "위키트리",
)

# 공영·지상파·통신·신뢰 경제/언론 공식 유튜브 채널 (9개 채널, 각 15편)
TRUSTED_YT_CHANNELS = [
    {"name": "MTN 머니투데이방송", "id": "UCaQREsefLy-W8ruWcJ7IDtg", "focus": "finance"},
    {"name": "삼프로TV", "id": "UChlv4GSd7OQl3js-jkLOnFA", "focus": "finance"},
    {"name": "KBS News", "id": "UCcQTRi69dsVYHN3exePtZ1A", "focus": "general"},
    {"name": "MBCNEWS", "id": "UCF4Wxdo3inmxP-Y59wXDsFw", "focus": "general"},
    {"name": "SBS 뉴스", "id": "UCkinYTS9IHqOEwR1Sze2JTw", "focus": "general"},
    {"name": "YTN", "id": "UChlgI3UHCOnwUGzWzbJ3H5w", "focus": "general"},
    {"name": "연합뉴스TV", "id": "UCTHCOPwqNfZ0uiKOvFyhGwg", "focus": "general"},
    {"name": "한겨레TV", "id": "UCw7ZbT9Js4Vru6HSEk1NHyw", "focus": "general"},
    {"name": "경향신문", "id": "UCHXvjavEtkPFJCfGlm0wTXw", "focus": "general"},
]

# 4대 자산별 핵심 등락 이슈 정의 (국내증시 · 원/달러 환율 · 국제 금값 · 미국 S&P500/나스닥)
ASSET_ISSUE_SPECS = [
    {
        "asset": "국내증시",
        "assetId": "kospi",
        "keywords": ["코스피", "코스닥", "국내증시", "유가증권", "외국인", "기관", "삼성전자", "SK하이닉스", "장 마감", "주식시장"],
        "must_any": ["코스피", "코스닥", "국내증시", "장 마감", "주가"],
        "gnews_query": "코스피 OR 코스닥 상승 하락 마감 이유",
    },
    {
        "asset": "원/달러 환율",
        "assetId": "usdkrw",
        "keywords": ["원/달러", "원·달러", "원달러", "환율", "외환시장", "달러화", "강달러", "약달러", "1,3", "1,4"],
        "must_any": ["환율", "원/달러", "원·달러", "원달러", "외환"],
        "gnews_query": "원달러 환율 상승 하락 이유 마감",
    },
    {
        "asset": "국제 금값",
        "assetId": "gold",
        "keywords": ["국제 금", "금값", "금 가격", "금시세", "금 선물", "온스당", "안전자산", "귀금속", "금 ETF"],
        "must_any": ["금값", "금 가격", "금 선물", "국제 금", "금시세", "온스"],
        "gnews_query": "국제 금값 상승 하락 이유 시세",
    },
    {
        "asset": "S&P 500 · 미 증시",
        "assetId": "sp500",
        "keywords": ["S&P", "S&P500", "나스닥", "뉴욕증시", "다우", "월가", "연준", "Fed", "FOMC", "미국 증시", "미 증시", "엔비디아", "테슬라"],
        "must_any": ["S&P", "나스닥", "뉴욕증시", "미 증시", "미국 증시", "다우", "월가"],
        "gnews_query": "S&P500 OR 뉴욕증시 OR 나스닥 상승 하락 마감",
    },
]

# 5대 인텔리전스 피드 탭별 분류 키워드 & 보조 Google News 쿼리
TAB_SPECS = {
    "hub": {
        "label": "Tactical Hub",
        "keywords": [
            "구글", "네이버", "카카오", "유튜브", "넷플릭스", "티빙", "웨이브", "OTT",
            "에이닷", "SKT", "KT", "플랫폼", "앱", "검색", "클라우드", "스트리밍", "포털",
            "잡코리아", "사람인", "인크루트", "메신저", "카카오톡", "제미나이", "오픈AI", "챗GPT", "클로드", "그록",
        ],
        "exclude": ["살인", "폭행", "성폭행", "불륜", "사망", "음주운전", "마약"],
        "gnews_query": "구글 OR 네이버 OR 카카오 OR 유튜브 OR 넷플릭스 OR 티빙 OR 웨이브 OR 에이닷",
        "video_quota": 6,
    },
    "ai": {
        "label": "AI · IT",
        "keywords": [
            "AI", "인공지능", "GPT", "챗GPT", "제미나이", "클로드", "오픈AI", "앤트로픽", "그록", "LLM",
            "에이전트", "반도체", "HBM", "엔비디아", "삼성전자", "하이닉스", "로봇", "자율주행", "양자",
            "클라우드", "데이터센터", "보안", "해킹", "개인정보", "스마트폰", "IT", "소프트웨어", "SW", "칩",
        ],
        "exclude": ["불륜", "살인", "폭행", "성폭행", "연예", "결혼"],
        "gnews_query": "인공지능 OR 제미나이 OR ChatGPT OR 클로드 OR 반도체 OR AI 에이전트",
        "video_quota": 6,
    },
    "work": {
        "label": "고용 · 취업 · 교육",
        "keywords": [
            "취업", "고용", "채용", "공채", "일자리", "구직", "실업", "근로", "노동", "임금", "최저임금",
            "퇴직", "연금", "정년", "직장", "청년", "중소기업", "중진공", "창업", "소상공인", "공공기관",
            "자격증", "국가자격", "국가기술자격", "큐넷", "직업훈련", "고용24", "NCS", "교육", "대학", "입시", "장학금",
        ],
        "exclude": ["불륜", "살인", "성폭행", "연예", "화보"],
        "gnews_query": "고용24 OR 취업 OR 채용 OR 국가기술자격 OR 직업훈련 OR 청년일자리 OR 중소기업 지원",
        "video_quota": 6,
    },
    "finance": {
        "label": "금융",
        "keywords": [
            "코스피", "코스닥", "증시", "주가", "주식", "상장", "ETF", "배당", "환율", "원/달러", "원·달러",
            "금값", "금리", "기준금리", "한국은행", "한은", "연준", "FOMC", "뉴욕증시", "나스닥", "S&P",
            "채권", "은행", "대출", "금융", "금감원", "외국인", "기관", "매도", "매수", "실적", "물가", "인플레",
        ],
        "exclude": ["불륜", "살인", "성폭행", "연예"],
        "gnews_query": "코스피 OR 원달러 환율 OR 국제 금값 OR S&P500 OR 기준금리 OR ETF",
        "video_quota": 6,
    },
    "headline": {
        "label": "주요 뉴스",
        "keywords": [
            "정부", "발표", "확정", "시행", "개편", "예산", "정책", "지원금", "복지", "세금", "연말정산",
            "물가", "생활", "교통", "지하철", "철도", "항공", "부동산", "아파트", "전세", "건강", "의료",
            "질병", "치매", "기상", "날씨", "한파", "폭설", "미세먼지", "소비자", "요금", "전기", "가스",
            "국회", "법안", "의무화", "단속", "주의보", "신청", "혜택", "환급",
        ],
        "exclude": ["불륜", "열애", "화보", "시구", "트로트", "예능", "드라마", "아이돌", "팬미팅"],
        "gnews_query": "생활경제 OR 물가 OR 지원금 OR 복지정책 OR 세금 OR 교통 OR 건강",
        "video_quota": 6,
    },
}

# 전 탭 공통 가십·클릭베이트·소모성 비난 기사 제외 (개최·협약·MOU는 중요 소식이 있을 수 있으므로 절대 일괄 금지하지 않음)
GLOBAL_GOSSIP_EXCLUDE = (
    "조롱", "역겹", "시끌", "발끈", "막말", "탄핵 규탄", "성토", "설전",
    "불륜", "열애", "화보", "시구", "트로트", "예능", "아이돌", "팬미팅",
    "살인", "폭행", "성폭행", "음주운전", "마약",
)

# 단순 행사 자축·홍보성 보도자료 가벼운 감점 (완전 차단이 아닌 후순위 배치)
SOFT_PR_PENALTY = (
    "성료", "성과보고회", "베타 오픈", "출격", "전담직", "브랜드 대상", "수상 영예", "선봬",
)

# 실생활·재테크·업무에 바로 도움이 되는 실용 핵심 키워드 (가산점)
PRACTICAL_UTILITY_KEYWORDS = (
    "신청", "지원금", "무료", "환급", "혜택", "인하", "요금", "개편", "시행", "의무화",
    "공고", "모집", "인턴", "채용", "자격증", "연말정산", "세금", "청약", "대출", "금리",
    "아파트값", "물가", "할인", "업데이트", "신규 기능", "출시", "보안", "주의보", "예방", "정책", "예산",
)

# 대한민국 공식 정책브리핑 보강 쿼리 (2026.07 직접 RSS 종료에 따른 Bing 공식 사이트 지정 수집)
POLICY_BRIEFING_QUERIES = [
    {"source": "정책브리핑", "section": "work", "query": "site:korea.kr 정책"},
    {"source": "정책브리핑", "section": "general", "query": "site:korea.kr 지원"},
]

# 무료 Gemini AI 편집장 설정 (Interactions API v1 — 하루 2회 호출로 무료 한도 내 초고속 안정 운영)
GEMINI_INTERACTIONS_URL = "https://generativelanguage.googleapis.com/v1/interactions"
GEMINI_EDITOR_MODELS = ["gemini-3.5-flash-lite", "gemini-4-hydrogen"]

# 중요도(필독) 가산 키워드
HIGH_IMPACT_KEYWORDS = [
    "속보", "확정", "발표", "시행", "개편", "급등", "급락", "돌파", "이탈", "최고치", "최저치", "최대",
    "기준금리", "한국은행", "연준", "FOMC", "관세", "환율", "금값", "S&P", "코스피", "코스닥",
    "역대", "대규모", "출시", "공개", "의무화", "지원금", "예산", "유출", "경고", "전망", "추진", "통합", "중단", "인상", "인하",
]

# KSIS 기본 추천 우선 가중치: 진보 성향(한겨레·경향·MBC·노컷·오마이) + 정부 정책브리핑 최우선
AUTHORITY_SCORE = {
    "정책브리핑": 26,
    "한겨레": 26,
    "경향신문": 26,
    "MBC 뉴스": 25,
    "MBC": 25,
    "CBS 노컷뉴스": 24,
    "오마이뉴스": 24,
    "연합뉴스": 23,
    "KBS 뉴스": 23,
    "KBS": 23,
    "YTN": 22,
    "SBS 뉴스": 21,
    "SBS": 21,
    "전자신문": 21,
    "지디넷코리아": 21,
    "블로터": 20,
    "머니투데이": 18,
    "이데일리": 18,
    "한국일보": 19,
    "조선일보": 20,
    "중앙일보": 20,
    "동아일보": 20,
    "한국경제": 19,
    "매일경제": 19,
    "MBN": 18,
}


def is_excluded_outlet(source: str, url: str = "") -> bool:
    hay = f"{source or ''} {url or ''}".lower()
    return any(bad in hay for bad in EXCLUDED_OUTLETS)

STOPWORDS = {
    "오늘", "내일", "올해", "내년", "지난", "이번", "관련", "대해", "위해", "통해", "따라", "위한",
    "기자", "뉴스", "속보", "단독", "종합", "영상", "사진", "포토", "브리핑", "발표", "진행", "예정",
    "한국", "국내", "미국", "서울", "정부", "시장", "기업", "업계", "최근", "현재", "이상", "이하",
}


def fetch_bytes(url: str, timeout: int = 10) -> bytes:
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return resp.read()


def wmo_to_korean(code: int):
    if code == 0:
        return ("맑음", "☀")
    if code in (1, 2):
        return ("구름 조금", "⛅")
    if code == 3:
        return ("흐림", "☁")
    if code in (45, 48):
        return ("안개", "🌫")
    if code in (51, 53, 55, 56, 57):
        return ("이슬비", "🌦")
    if code in (61, 63, 65, 66, 67, 80, 81, 82):
        return ("비", "🌧")
    if code in (71, 73, 75, 77, 85, 86):
        return ("눈", "❄")
    if code in (95, 96, 99):
        return ("뇌우", "⛈")
    return ("흐림", "☁")


def fetch_weather_all():
    lats = ",".join(str(r["lat"]) for r in KR_REGIONS)
    lons = ",".join(str(r["lon"]) for r in KR_REGIONS)
    url = (
        "https://api.open-meteo.com/v1/forecast"
        f"?latitude={lats}&longitude={lons}"
        "&current=temperature_2m,weather_code,relative_humidity_2m"
        "&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code"
        "&timezone=Asia%2FSeoul&forecast_days=2"
    )
    results = []
    try:
        raw = json.loads(fetch_bytes(url, timeout=15).decode("utf-8"))
        items = raw if isinstance(raw, list) else [raw]
        for region, data in zip(KR_REGIONS, items):
            cur = data.get("current", {})
            daily = data.get("daily", {})
            wcode = int(cur.get("weather_code", 0))
            cond, icon = wmo_to_korean(wcode)
            temp = cur.get("temperature_2m")
            tmin_list = daily.get("temperature_2m_min", [None])
            tmax_list = daily.get("temperature_2m_max", [None])
            rain_list = daily.get("precipitation_probability_max", [0])
            tomorrow_min = tmin_list[1] if len(tmin_list) > 1 else None
            tomorrow_max = tmax_list[1] if len(tmax_list) > 1 else None
            tomorrow_code = daily.get("weather_code", [wcode, wcode])
            tmrw_cond, tmrw_icon = wmo_to_korean(int(tomorrow_code[1] if len(tomorrow_code) > 1 else wcode))

            results.append({
                "id": region["id"],
                "name": region["name"],
                "temp": round(float(temp), 1) if temp is not None else None,
                "min": round(float(tmin_list[0]), 1) if tmin_list[0] is not None else None,
                "max": round(float(tmax_list[0]), 1) if tmax_list[0] is not None else None,
                "rain": int(rain_list[0] or 0),
                "humidity": int(cur.get("relative_humidity_2m") or 0),
                "condition": cond,
                "icon": icon,
                "tomorrow": {
                    "min": round(float(tomorrow_min), 1) if tomorrow_min is not None else None,
                    "max": round(float(tomorrow_max), 1) if tomorrow_max is not None else None,
                    "condition": tmrw_cond,
                    "icon": tmrw_icon,
                },
            })
    except Exception as exc:
        print(f"[WARN] Weather fetch failed: {exc}")
    return results


def fetch_yahoo_quote(symbol: str):
    sym_enc = urllib.parse.quote(symbol, safe="")
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{sym_enc}?interval=1d&range=15d"
    payload = json.loads(fetch_bytes(url, timeout=12).decode("utf-8"))
    res = payload["chart"]["result"][0]
    meta = res.get("meta", {})
    closes = [
        float(c) for c in res.get("indicators", {}).get("quote", [{}])[0].get("close", [])
        if c is not None
    ]
    price = meta.get("regularMarketPrice")
    if price is None and closes:
        price = closes[-1]

    prev = meta.get("previousClose") or meta.get("regularMarketPreviousClose")
    if prev is None and len(closes) >= 2:
        prev = closes[-2]
    elif prev is None:
        prev = meta.get("chartPreviousClose")

    if price is None or prev is None or prev == 0:
        return None
    diff = float(price) - float(prev)
    pct = (diff / float(prev)) * 100.0
    direction = "up" if diff > 1e-6 else ("down" if diff < -1e-6 else "flat")
    spark = closes[-8:]
    if not spark or abs(spark[-1] - float(price)) > 1e-4:
        spark = (spark + [float(price)])[-8:]
    return float(price), diff, pct, direction, spark


def fetch_markets():
    markets = []
    for item in MARKET_SYMBOLS:
        try:
            q = fetch_yahoo_quote(item["symbol"])
            if q:
                price, diff, pct, direction, spark = q
                markets.append({
                    "id": item["id"],
                    "name": item["name"],
                    "symbol": item["symbol"],
                    "price": round(price, item["decimals"]),
                    "diff": round(diff, item["decimals"]),
                    "pct": round(pct, 2),
                    "direction": direction,
                    "unit": item["unit"],
                    "decimals": item["decimals"],
                    "ticker": item["ticker"],
                    "spark": [round(v, item["decimals"]) for v in spark],
                })
                continue
        except Exception as exc:
            print(f"[WARN] Market {item['symbol']} fetch failed: {exc}")

        markets.append({
            "id": item["id"],
            "name": item["name"],
            "symbol": item["symbol"],
            "price": None,
            "diff": 0,
            "pct": 0,
            "direction": "flat",
            "unit": item["unit"],
            "decimals": item["decimals"],
            "ticker": item["ticker"],
            "spark": [],
        })
    return markets


def fetch_kr_stock_movers():
    rows = []
    for st in KR_STOCK_WATCH:
        try:
            q = fetch_yahoo_quote(st["symbol"])
            if q:
                price, diff, pct, direction, _ = q
                rows.append({
                    "name": st["name"],
                    "market": st["market"],
                    "price": int(round(price)),
                    "diff": int(round(diff)),
                    "pct": round(pct, 2),
                    "direction": direction,
                })
        except Exception as exc:
            print(f"[WARN] Stock {st['name']} failed: {exc}")

    gainers = sorted([r for r in rows if r["pct"] > 0], key=lambda x: x["pct"], reverse=True)[:4]
    losers = sorted([r for r in rows if r["pct"] < 0], key=lambda x: x["pct"])[:4]
    return {"gainers": gainers, "losers": losers}


def clean_article_text(raw: str) -> str:
    if not raw:
        return ""
    text = html_lib.unescape(raw)
    text = re.sub(r"<[^>]+>", " ", text)
    # 연합뉴스/언론사 바이라인 및 사진 캡션 제거
    text = re.sub(r"^\([가-힣a-zA-Z\s]+=연합뉴스\)\s*[가-힣\s]{2,12}(기자|특파원)?\s*=\s*", "", text)
    text = re.sub(r"^\[[^\]]{2,30}\]\s*", "", text)
    text = re.sub(r"▲[^.다요]{5,90}(?:있다|모습|장면|거리|청사|전경)", "", text)
    text = re.sub(r"※\s*", "", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text


def split_summary_points(text: str, title: str = "", max_points: int = 3):
    cleaned = clean_article_text(text)
    if not cleaned:
        return []
    # 제목 단순 반복 제거
    if title and cleaned.replace(" ", "") in (title.replace(" ", ""), f"{title}뉴스".replace(" ", "")):
        return []

    # 마침표/다./요. 기준으로 자연스럽게 문장 분리
    raw_sents = re.split(r"(?<=[.!?])\s+|(?<=다\.)\s*|(?<=요\.)\s*", cleaned)
    points = []
    seen = set()
    for s in raw_sents:
        s = s.strip(" \t\r\n·-•…")
        if len(s) < 16:
            continue
        if re.search(r"(무단전재|재배포 금지|저작권자|구독과 좋아요|tinyurl|고향드림|답례품|제보 문의|https?://)", s, re.I):
            continue
        # 잘린 말줄임 문장은 깔끔히 마무리
        if not s.endswith((".", "다", "요", "!", "?", "…")):
            s = s + "…"
        key = s[:25]
        if key in seen:
            continue
        seen.add(key)
        points.append(s[:170])
        if len(points) >= max_points:
            break

    if not points and len(cleaned) >= 24:
        snippet = cleaned[:200].rstrip()
        if not snippet.endswith((".", "다", "요", "…")):
            snippet += "…"
        points.append(snippet)
    return points


def extract_meta_and_paragraphs(url: str) -> str:
    """직접 언론사 기사 URL에서 og:description과 핵심 본문 첫 2~3문장을 안전하게 추출"""
    if not url or "news.google.com" in url:
        return ""
    try:
        raw_bytes = fetch_bytes(url, timeout=6)
        html_str = raw_bytes.decode("utf-8", errors="ignore")
        pieces = []

        # 1) og:description / meta description
        m_og = re.search(
            r'<meta[^>]+(?:property=["\']og:description["\']|name=["\']description["\'])[^>]+content=["\']([^"\']{30,600})["\']',
            html_str,
            re.I,
        )
        if not m_og:
            m_og = re.search(
                r'<meta[^>]+content=["\']([^"\']{30,600})["\'][^>]+(?:property=["\']og:description["\']|name=["\']description["\'])',
                html_str,
                re.I,
            )
        if m_og:
            pieces.append(clean_article_text(m_og.group(1)))

        # 2) 본문 <p> 태그에서 한국어 문장 2~3개 보강
        paragraphs = re.findall(r"<p[^>]*>(.*?)</p>", html_str, re.I | re.S)
        for p in paragraphs:
            txt = clean_article_text(p)
            if len(txt) < 35 or len(txt) > 360:
                continue
            if not re.search(r"[가-힣]{4,}", txt):
                continue
            if re.search(r"(무단전재|재배포|저작권|기자\s*=|이메일|구독|로그인|회원가입|쿠키|copyright|@)", txt, re.I):
                continue
            if txt not in pieces:
                pieces.append(txt)
            if len(" ".join(pieces)) >= 320 or len(pieces) >= 4:
                break

        return " ".join(pieces)
    except Exception:
        return ""


def enrich_article_summary(article: dict):
    """요약이 짧거나 1문장 이하인 기사에 대해 본문 핵심 문장을 보강"""
    pts = split_summary_points(article.get("summary", ""), article.get("title", ""), max_points=3)
    if len(pts) < 2 and article.get("url") and "news.google.com" not in article["url"]:
        extra = extract_meta_and_paragraphs(article["url"])
        if extra:
            combined = f"{article.get('summary', '')} {extra}".strip()
            new_pts = split_summary_points(combined, article.get("title", ""), max_points=3)
            if len(new_pts) > len(pts):
                pts = new_pts
                article["summary"] = " ".join(pts)
    if not pts:
        # 최후 안전장치: 제목 핵심 키워드 기반 요약
        pts = [f"{article.get('source', '공식 언론사')} 주요 보도: {article.get('title', '')}"]
    article["summaryPoints"] = pts
    article["summary"] = " ".join(pts)
    return article


def clean_news_title(raw_title: str):
    title = re.sub(r"\s+", " ", html_lib.unescape(raw_title or "")).strip()
    source = ""
    if " - " in title:
        parts = title.rsplit(" - ", 1)
        title = parts[0].strip()
        source = parts[1].strip()
    return title, source


def parse_pub_datetime(pub_date: str):
    if not pub_date:
        return None
    try:
        parsed = email.utils.parsedate_to_datetime(pub_date)
        return parsed.astimezone(KST) if parsed.tzinfo else parsed.replace(tzinfo=KST)
    except Exception:
        try:
            iso = pub_date.replace("Z", "+00:00")
            parsed = dt.datetime.fromisoformat(iso)
            return parsed.astimezone(KST) if parsed.tzinfo else parsed.replace(tzinfo=KST)
        except Exception:
            return None


def format_pub_time(pub_dt) -> str:
    if not pub_dt:
        return ""
    return pub_dt.strftime("%m/%d %H:%M")


TOKEN_SYNONYMS = {
    "한국은행": "한은",
    "미증시": "뉴욕증시",
    "미국증시": "뉴욕증시",
    "월가": "뉴욕증시",
    "코스피지수": "코스피",
    "인공지능": "ai",
    "원달러": "환율",
    "원·달러": "환율",
    "에이아이": "ai",
}


def tokenize_title(title: str):
    tokens = re.findall(r"[가-힣A-Za-z0-9]{2,}", title or "")
    out = set()
    for t in tokens:
        low = t.lower()
        low = TOKEN_SYNONYMS.get(low, low)
        if low not in STOPWORDS and not low.isdigit():
            out.add(low)
    return out


def fetch_policy_briefing_pool(now_kst: dt.datetime):
    """대한민국 정책브리핑(korea.kr) 공식 정부 지원·제도 변경 소식 수집"""
    pool = []
    seen_urls = set()
    for src in POLICY_BRIEFING_QUERIES:
        url = f"https://www.bing.com/news/search?q={urllib.parse.quote(src['query'])}&format=rss&mkt=ko-KR"
        try:
            xml_bytes = fetch_bytes(url, timeout=8)
            root = ET.fromstring(xml_bytes)
            for el in root.findall(".//item")[:12]:
                raw_title = (el.findtext("title") or "").strip()
                link = (el.findtext("link") or "").strip()
                pub = (el.findtext("pubDate") or "").strip()
                raw_desc = el.findtext("description") or ""
                title = re.sub(r"\s+", " ", html_lib.unescape(raw_title)).strip()
                if not title or not re.search(r"[가-힣]", title):
                    continue
                m_real = re.search(r"[?&]url=([^&]+)", link)
                if m_real:
                    link = urllib.parse.unquote(m_real.group(1))
                if not link or link in seen_urls:
                    continue
                seen_urls.add(link)
                pub_dt = parse_pub_datetime(pub)
                age_hours = max(0.0, (now_kst - pub_dt).total_seconds() / 3600.0) if pub_dt else 12.0
                pool.append({
                    "type": "article",
                    "title": title,
                    "source": src["source"],
                    "section": src["section"],
                    "url": link,
                    "summary": clean_article_text(raw_desc),
                    "time": format_pub_time(pub_dt),
                    "ageHours": round(age_hours, 2),
                    "tokens": tokenize_title(title),
                })
        except Exception as exc:
            print(f"[WARN] Policy Briefing '{src['query']}' failed: {exc}")
    return pool


def fetch_direct_rss_pool(now_kst: dt.datetime, sources=None):
    sources = sources if sources is not None else DIRECT_RSS_SOURCES
    pool = []
    seen_urls = set()
    for src in sources:
        try:
            xml_bytes = fetch_bytes(src["url"], timeout=9)
            root = ET.fromstring(xml_bytes)
            for el in root.findall(".//item")[:45]:
                raw_title = (el.findtext("title") or "").strip()
                link = (el.findtext("link") or "").strip()
                pub = (el.findtext("pubDate") or "").strip()
                raw_desc = el.findtext("description") or ""
                title = re.sub(r"\s+", " ", html_lib.unescape(raw_title)).strip()
                if not title or not link or link in seen_urls:
                    continue
                # 포토/부고/인사/운세/단순 공시 필터
                if re.search(r"^(\[포토\]|\[사진\]|\[부고\]|\[인사\]|\[게시판\]|\[동정\]|\[알림\]|\[오늘의 운세\]|\[사설\]|\[만평\])", title):
                    continue
                seen_urls.add(link)
                pub_dt = parse_pub_datetime(pub)
                age_hours = 12.0
                if pub_dt:
                    age_hours = max(0.0, (now_kst - pub_dt).total_seconds() / 3600.0)
                desc_clean = clean_article_text(raw_desc)
                pool.append({
                    "type": "article",
                    "title": title,
                    "source": src["source"],
                    "section": src["section"],
                    "url": link,
                    "summary": desc_clean,
                    "time": format_pub_time(pub_dt),
                    "ageHours": round(age_hours, 2),
                    "tokens": tokenize_title(title),
                })
        except Exception as exc:
            print(f"[WARN] Direct RSS '{src['source']}/{src['section']}' failed: {exc}")
    return pool


def fetch_preset_bing_pool(now_kst: dt.datetime):
    """직접 RSS가 막혀 있는 공영방송·주요 일간지용 Bing 한국어 사이트 지정 수집"""
    pool = []
    seen_urls = set()
    for src in PRESET_BING_SOURCES:
        url = f"https://www.bing.com/news/search?q={urllib.parse.quote(src['query'])}&format=rss&mkt=ko-KR"
        try:
            xml_bytes = fetch_bytes(url, timeout=8)
            root = ET.fromstring(xml_bytes)
            for el in root.findall(".//item")[:15]:
                raw_title = (el.findtext("title") or "").strip()
                link = (el.findtext("link") or "").strip()
                pub = (el.findtext("pubDate") or "").strip()
                raw_desc = el.findtext("description") or ""
                title = re.sub(r"\s+", " ", html_lib.unescape(raw_title)).strip()
                if not title or not re.search(r"[가-힣]", title):
                    continue
                m_real = re.search(r"[?&]url=([^&]+)", link)
                if m_real:
                    link = urllib.parse.unquote(m_real.group(1))
                if not link or link in seen_urls:
                    continue
                seen_urls.add(link)
                pub_dt = parse_pub_datetime(pub)
                age_hours = max(0.0, (now_kst - pub_dt).total_seconds() / 3600.0) if pub_dt else 12.0
                pool.append({
                    "type": "article",
                    "title": title,
                    "source": src["source"],
                    "section": src["section"],
                    "url": link,
                    "summary": clean_article_text(raw_desc),
                    "time": format_pub_time(pub_dt),
                    "ageHours": round(age_hours, 2),
                    "tokens": tokenize_title(title),
                })
        except Exception as exc:
            print(f"[WARN] Preset Bing '{src['source']}' failed: {exc}")
    return pool


def fetch_bing_news_query(query: str, max_items: int = 8, now_kst: dt.datetime = None):
    """Bing News 한국어 RSS 검색 — 실제 기사 요약(<description>) 제공 및 기본 제외 매체 필터"""
    now_kst = now_kst or dt.datetime.now(KST)
    url = f"https://www.bing.com/news/search?q={urllib.parse.quote(query)}&format=rss&mkt=ko-KR"
    preferred = []
    fallback_excluded = []
    try:
        xml_bytes = fetch_bytes(url, timeout=10)
        root = ET.fromstring(xml_bytes)
        seen = set()
        for el in root.findall(".//item"):
            raw_title = (el.findtext("title") or "").strip()
            link = (el.findtext("link") or "").strip()
            pub = (el.findtext("pubDate") or "").strip()
            raw_desc = el.findtext("description") or ""
            source_el = el.find("{http://www.bing.com/news/search}Source")
            source = (source_el.text or "").strip() if source_el is not None else ""
            title = re.sub(r"\s+", " ", html_lib.unescape(raw_title)).strip()
            if not title or title in seen:
                continue
            seen.add(title)
            m_real = re.search(r"[?&]url=([^&]+)", link)
            if m_real:
                link = urllib.parse.unquote(m_real.group(1))
            pub_dt = parse_pub_datetime(pub)
            age_hours = max(0.0, (now_kst - pub_dt).total_seconds() / 3600.0) if pub_dt else 12.0
            desc_clean = clean_article_text(raw_desc)
            if not source:
                m_src = re.match(r"^\[([^\]]{2,15})=", raw_desc)
                source = m_src.group(1) if m_src else "뉴스"
            entry = {
                "type": "article",
                "title": title,
                "source": source,
                "section": "bing",
                "url": link,
                "summary": desc_clean,
                "time": format_pub_time(pub_dt),
                "ageHours": round(age_hours, 2),
                "tokens": tokenize_title(title),
                "importance": AUTHORITY_SCORE.get(source, 16) + (12 if len(desc_clean) >= 60 else 0),
            }
            if is_excluded_outlet(source, link):
                fallback_excluded.append(entry)
            else:
                preferred.append(entry)
            if len(preferred) >= max_items:
                break
    except Exception as exc:
        print(f"[WARN] Bing News '{query[:25]}' failed: {exc}")
    # 선호 매체 결과가 있으면 그것만 반환, 정말 대체가 없을 때만 예외적으로 1건 허용
    return preferred if preferred else fallback_excluded[:1]


def fetch_gnews_query(query: str, max_items: int = 8, now_kst: dt.datetime = None):
    bing_items = fetch_bing_news_query(query, max_items=max_items, now_kst=now_kst)
    if bing_items:
        return bing_items
    now_kst = now_kst or dt.datetime.now(KST)
    url = f"https://news.google.com/rss/search?q={urllib.parse.quote(query)}&hl=ko&gl=KR&ceid=KR:ko"
    preferred = []
    fallback_excluded = []
    try:
        xml_bytes = fetch_bytes(url, timeout=10)
        root = ET.fromstring(xml_bytes)
        seen = set()
        for el in root.findall("./channel/item"):
            raw_title = (el.findtext("title") or "").strip()
            link = (el.findtext("link") or "").strip()
            pub = (el.findtext("pubDate") or "").strip()
            title, source = clean_news_title(raw_title)
            if not title or title in seen:
                continue
            seen.add(title)
            pub_dt = parse_pub_datetime(pub)
            age_hours = max(0.0, (now_kst - pub_dt).total_seconds() / 3600.0) if pub_dt else 18.0
            entry = {
                "type": "article",
                "title": title,
                "source": source or "뉴스",
                "section": "gnews",
                "url": link,
                "summary": "",
                "time": format_pub_time(pub_dt),
                "ageHours": round(age_hours, 2),
                "tokens": tokenize_title(title),
            }
            if is_excluded_outlet(source, link):
                fallback_excluded.append(entry)
            else:
                preferred.append(entry)
            if len(preferred) >= max_items:
                break
    except Exception as exc:
        print(f"[WARN] GNews fallback '{query[:25]}' failed: {exc}")
    return preferred if preferred else fallback_excluded[:1]


def compute_importance_scores(pool, slot: str = "day", prev_urls=None):
    """시간대별 목적(아침=전날+간밤 24h 종합 / 저녁=오늘 낮 11h 신규 중심) + 교차 보도·공신력 점수 산출"""
    prev_urls = set(prev_urls or [])
    token_sources = {}
    for item in pool:
        for tok in item["tokens"]:
            if len(tok) >= 2:
                token_sources.setdefault(tok, set()).add(item["source"])

    for item in pool:
        score = 0.0
        # 1) 매체 공신력
        score += AUTHORITY_SCORE.get(item["source"], 12)
        # 2) 교차 보도 (여러 언론사가 동시에 다루는 빅이슈 가산)
        hot_tokens = sum(1 for tok in item["tokens"] if len(token_sources.get(tok, set())) >= 2)
        very_hot = sum(1 for tok in item["tokens"] if len(token_sources.get(tok, set())) >= 3)
        score += min(hot_tokens * 4.5, 22.0) + min(very_hot * 5.0, 15.0)
        # 3) 임팩트 & 실생활 실용성 키워드 가산 + 단순 홍보성 가벼운 감점
        t_text = f"{item['title']} {item['summary']}"
        impact_hits = sum(1 for kw in HIGH_IMPACT_KEYWORDS if kw in t_text)
        score += min(impact_hits * 4.5, 22.0)

        utility_hits = sum(1 for kw in PRACTICAL_UTILITY_KEYWORDS if kw in t_text)
        score += min(utility_hits * 6.0, 24.0)

        if any(pr in item["title"] for pr in SOFT_PR_PENALTY):
            score -= 10.0

        # 4) 시간대별 맞춤 최신성 가중치
        age = item.get("ageHours", 18.0)
        if slot == "night":
            # 저녁 브리핑(18:00): 오늘 낮 동안(최근 약 11시간) 새로 발생한 소식을 최우선
            if age <= 11.5:
                score += 24.0
            elif age <= 16.0:
                score += 8.0
            else:
                score -= 10.0
            # 아침에 이미 실렸던 기사는 완전 제외하지 않고 가볍게만 감점 (큰 이슈는 재노출 허용)
            if item.get("url") in prev_urls:
                score -= 10.0
        else:
            # 아침 브리핑(07:30): 간밤(12시간) + 전날 하루(26시간) 종합 보고
            if age <= 12.0:
                score += 18.0
            elif age <= 26.0:
                score += 13.0
            elif age <= 36.0:
                score += 4.0
            else:
                score -= 12.0
            if re.search(r"(뉴욕증시|S&P|나스닥|연준|Fed|FOMC|국제 금|환율|달러)", item.get("title", ""), re.I):
                score += 4.0

        # 5) 실제 본문 요약 보유 가산
        if len(item.get("summary", "")) >= 60:
            score += 12.0
        item["importance"] = round(score, 1)


def is_similar_story(toks_a, toks_b) -> bool:
    if not toks_a or not toks_b:
        return False
    shared = toks_a & toks_b
    inter = len(shared)
    min_len = min(len(toks_a), len(toks_b))
    if inter >= 3:
        return True
    if inter >= 2 and min_len > 0:
        if (inter / min_len) >= 0.42:
            return True
        # 핵심 고유명사/주제어(2글자 이상 2개)가 겹치면 같은 사건으로 압축 (예: 한은+이전, 뉴욕증시+급등)
        if sum(1 for tok in shared if len(tok) >= 2) >= 2 and any(len(tok) >= 3 for tok in shared):
            return True
    return False


def pick_ranked_articles(
    pool,
    keywords,
    exclude,
    limit: int,
    preferred_sections=None,
    used_global_urls=None,
    used_story_tokens=None,
):
    preferred_sections = set(preferred_sections or [])
    used_global_urls = used_global_urls if used_global_urls is not None else set()
    used_story_tokens = list(used_story_tokens or [])
    all_exclude = list(exclude or []) + list(GLOBAL_GOSSIP_EXCLUDE)
    candidates = []

    for item in pool:
        if item["url"] in used_global_urls:
            continue
        title_low = item["title"].lower()
        body_low = f"{item['title']} {item['summary']}".lower()
        if any(ex.lower() in body_low for ex in all_exclude):
            continue
        kw_hits_title = sum(1 for k in keywords if k.lower() in title_low)
        kw_hits_body = sum(1 for k in keywords if k.lower() in body_low)
        if kw_hits_title == 0 and kw_hits_body < 2:
            continue
        rank_score = item["importance"] + kw_hits_title * 9.0 + min(kw_hits_body * 3.0, 12.0)
        if item.get("section") in preferred_sections:
            rank_score += 7.0
        candidates.append((rank_score, item))

    candidates.sort(key=lambda x: x[0], reverse=True)

    picked = []
    for _, item in candidates:
        if any(is_similar_story(item["tokens"], p["tokens"]) for p in picked):
            continue
        if any(is_similar_story(item["tokens"], prev_t) for prev_t in used_story_tokens):
            continue
        picked.append(item)
        if len(picked) >= limit:
            break
    return picked


def serialize_article(item: dict, must_read: bool = False, asset: str = None, asset_id: str = None):
    enrich_article_summary(item)
    out = {
        "type": "article",
        "title": item["title"],
        "source": item["source"],
        "url": item["url"],
        "summary": item["summary"],
        "summaryPoints": item["summaryPoints"],
        "time": item["time"],
        "mustRead": must_read,
    }
    if asset:
        out["asset"] = asset
    if asset_id:
        out["assetId"] = asset_id
    return out


def fetch_trusted_youtube_videos(now_kst: dt.datetime = None):
    now_kst = now_kst or dt.datetime.now(KST)
    ns = {
        "a": "http://www.w3.org/2005/Atom",
        "yt": "http://www.youtube.com/xml/schemas/2015",
        "media": "http://search.yahoo.com/mrss/",
    }
    videos = []
    for ch in TRUSTED_YT_CHANNELS:
        url = f"https://www.youtube.com/feeds/videos.xml?channel_id={ch['id']}"
        try:
            xml_bytes = fetch_bytes(url, timeout=10)
            root = ET.fromstring(xml_bytes)
            for entry in root.findall("a:entry", ns)[:15]:
                vid = (entry.findtext("yt:videoId", default="", namespaces=ns) or "").strip()
                title = re.sub(r"\s+", " ", entry.findtext("a:title", default="", namespaces=ns) or "").strip()
                pub = (entry.findtext("a:published", default="", namespaces=ns) or "").strip()
                desc_el = entry.find("media:group/media:description", ns)
                raw_desc = desc_el.text if desc_el is not None and desc_el.text else ""
                pts = split_summary_points(raw_desc, title, max_points=2)
                if not vid or not title:
                    continue
                if "#shorts" in title.lower():
                    continue
                pub_dt = parse_pub_datetime(pub)
                age_hours = max(0.0, (now_kst - pub_dt).total_seconds() / 3600.0) if pub_dt else 18.0
                videos.append({
                    "type": "video",
                    "videoId": vid,
                    "title": title,
                    "source": ch["name"],
                    "focus": ch["focus"],
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
                    "summary": " ".join(pts) if pts else f"{ch['name']} 공식 유튜브 채널의 최신 브리핑 영상입니다.",
                    "summaryPoints": pts,
                    "time": format_pub_time(pub_dt),
                    "ageHours": round(age_hours, 2),
                })
        except Exception as exc:
            print(f"[WARN] YouTube feed '{ch['name']}' failed: {exc}")
    return videos


def rank_videos_for_slot(all_videos, slot: str = "day", prev_video_ids=None):
    """아침(전날+간밤 24h) / 저녁(오늘 낮 11.5h 우선, 아침 중복은 가볍게만 후순위) 순으로 정렬"""
    prev_video_ids = set(prev_video_ids or [])

    def vid_score(v):
        age = v.get("ageHours", 18.0)
        sc = 0.0
        if slot == "night":
            sc += 20.0 if age <= 11.5 else (6.0 if age <= 18.0 else -6.0)
            if v["videoId"] in prev_video_ids:
                sc -= 8.0
        else:
            sc += 16.0 if age <= 12.0 else (12.0 if age <= 26.0 else -4.0)
        return sc - (age * 0.15)

    return sorted(all_videos, key=vid_score, reverse=True)


def pick_videos_for_tab(all_videos, tab_key: str, min_count: int = 4, max_count: int = 6):
    kw_map = {
        "hub": ["구글", "네이버", "유튜브", "넷플릭스", "티빙", "웨이브", "카카오", "SKT", "KT", "AI", "플랫폼", "스마일게이트", "애플", "메타", "앱", "모바일"],
        "ai": ["AI", "인공지능", "반도체", "자율주행", "테슬라", "엔비디아", "구글", "오픈AI", "삼성", "하이닉스", "로봇", "IT", "GPT", "기술", "우주", "데이터"],
        "work": ["취업", "고용", "채용", "일자리", "자격", "교육", "대학", "중소기업", "청년", "근로", "연금", "직장", "공공기관", "임금", "노조", "창업", "퇴직", "시험", "노동", "지방이전"],
        "finance": ["코스피", "코스닥", "증시", "주가", "환율", "금값", "금리", "외인", "연준", "배당", "ETF", "경제", "매도", "매수", "한은", "뉴욕증시", "S&P", "나스닥", "주식", "투자", "시장"],
        "headline": ["날씨", "기상", "물가", "생활", "복지", "지원", "교통", "건강", "세금", "부동산", "정부", "서울", "한국", "국회", "예산", "대한항공", "아시아나", "정책", "사회"],
    }
    kws = kw_map.get(tab_key, [])
    matched = []
    used_ids = set()

    # 1순위: 해당 탭 키워드 직접 일치
    for v in all_videos:
        if v["videoId"] in used_ids:
            continue
        if any(k.lower() in v["title"].lower() for k in kws):
            matched.append(v)
            used_ids.add(v["videoId"])
            if len(matched) >= max_count:
                return matched

    # 2순위: 금융/경제 탭은 경제 전문 채널(MTN·삼프로TV) 영상으로 우선 보충
    if tab_key in ("finance", "ai", "hub") and len(matched) < min_count:
        for v in all_videos:
            if v["focus"] == "finance" and v["videoId"] not in used_ids:
                matched.append(v)
                used_ids.add(v["videoId"])
                if len(matched) >= min_count:
                    return matched

    # 3순위: 모든 탭 최소 4편 이상 보장 (공영·지상파 최신 브리핑으로 보충)
    if len(matched) < min_count:
        for v in all_videos:
            if v["videoId"] not in used_ids:
                matched.append(v)
                used_ids.add(v["videoId"])
                if len(matched) >= min_count:
                    break
    return matched


def build_asset_market_issues(pool, all_videos, markets, now_kst: dt.datetime):
    """4대 핵심 자산(국내증시·원/달러 환율·국제 금값·S&P500/미 증시) 등락 이슈 1건씩 선별"""
    market_by_id = {m["id"]: m for m in markets}
    issues = []
    used_urls = set()

    for spec in ASSET_ISSUE_SPECS:
        best = None
        best_score = -1.0
        for item in pool:
            if item["url"] in used_urls:
                continue
            title_low = item["title"].lower()
            body_low = f"{item['title']} {item['summary']}".lower()
            if not any(m.lower() in title_low for m in spec["must_any"]):
                continue
            kw_hits = sum(1 for k in spec["keywords"] if k.lower() in body_low)
            move_bonus = 10.0 if re.search(r"(상승|하락|급등|급락|마감|돌파|이탈|강세|약세|최고|최저|이유|배경|여파)", title_low) else 0.0
            sc = item["importance"] + kw_hits * 5.0 + move_bonus
            if sc > best_score:
                best_score = sc
                best = item

        # 직접 RSS 풀에서 못 찾으면(예: 국제 금값 등) Google News 검색으로 즉시 보충
        if not best:
            time.sleep(1.0)
            g_items = fetch_gnews_query(spec["gnews_query"], max_items=5, now_kst=now_kst)
            if g_items:
                best = g_items[0]

        if best:
            used_urls.add(best["url"])
            ser = serialize_article(best, must_read=True, asset=spec["asset"], asset_id=spec["assetId"])
            m_info = market_by_id.get(spec["assetId"])
            if m_info and m_info.get("price") is not None:
                ser["assetDirection"] = m_info["direction"]
                ser["assetPct"] = m_info["pct"]
            issues.append(ser)

    return issues


def load_gemini_api_key() -> str:
    """GitHub Secrets 환경변수 또는 로컬 안전 보관함(D:\\Agent\\01_개인정보_및_설정\\studio.env)에서 API 키 로드"""
    env_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if env_key:
        return env_key
    vault_env = r"D:\Agent\01_개인정보_및_설정\studio.env"
    if os.path.exists(vault_env):
        try:
            with open(vault_env, "r", encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line.startswith("GEMINI_API_KEY="):
                        val = line.split("=", 1)[1].strip().strip('"').strip("'")
                        if val:
                            return val
        except Exception:
            pass
    return ""


def call_gemini_interactions_json(api_key: str, system_prompt: str, user_prompt: str, schema: dict):
    """Gemini Interactions API v1 (표준 라이브러리만 사용) — 구조화 JSON 출력 호출"""
    for model_name in GEMINI_EDITOR_MODELS:
        payload = {
            "model": model_name,
            "store": False,
            "system_instruction": system_prompt,
            "input": user_prompt,
            "response_format": {
                "type": "text",
                "mime_type": "application/json",
                "schema": schema,
            },
        }
        req = urllib.request.Request(
            GEMINI_INTERACTIONS_URL,
            data=json.dumps(payload, ensure_ascii=False).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "x-goog-api-key": api_key,
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                raw = json.loads(resp.read().decode("utf-8"))
            # Interactions API v1: steps[*].content[*].text 추출
            text_out = ""
            for step in raw.get("steps") or []:
                if step.get("type") == "model_output":
                    for part in step.get("content") or []:
                        if part.get("type") == "text" and part.get("text"):
                            text_out += part["text"]
            if not text_out and raw.get("outputs"):
                for out_item in raw.get("outputs") or []:
                    if out_item.get("type") == "text" and out_item.get("text"):
                        text_out += out_item["text"]
            if text_out:
                return json.loads(text_out), model_name
        except Exception as exc:
            print(f"[WARN] Gemini AI Editor ({model_name}) failed: {exc}")
    return None, None


def curate_tabs_with_gemini(candidates_by_tab: dict, slot: str):
    """무료 Gemini AI 편집장: 5대 탭 후보 기사 중 가장 실용·중요·비중복 7건씩 엄선 + 2줄 실전 요약"""
    api_key = load_gemini_api_key()
    if not api_key:
        return None, None

    id_to_item = {}
    prompt_lines = [
        f"브리핑 시간대: {'오전 07:30 Day (간밤+전날 종합)' if slot == 'day' else '저녁 18:00 Night (오늘 낮 핵심 종합)'}",
        "아래 5개 탭 후보 기사 목록에서 각 탭당 정확히 7건(후보가 적으면 가능한 최대 건수)을 엄선해 JSON으로 반환하세요.",
        "",
    ]

    cid = 1
    for tab_key, spec in TAB_SPECS.items():
        cands = candidates_by_tab.get(tab_key) or []
        prompt_lines.append(f"### [{tab_key}] {spec['label']}")
        for item in cands[:16]:
            tag = f"C{cid}"
            cid += 1
            id_to_item[tag] = item
            snip = (item.get("summary") or "")[:140].replace("\n", " ")
            tier_tag = "[보수·예외참고] " if item.get("isConservativeException") else ""
            prompt_lines.append(f"- {tag} | {tier_tag}({item['source']}) {item['title']} :: {snip}")
        prompt_lines.append("")

    system_prompt = (
        "당신은 한국 직장인·투자자·실무자를 위한 'KSIS 전략 브리핑' 수석 편집장입니다.\n"
        "선별 원칙:\n"
        "1. 매체 성향 원칙: 기본적으로 한겨레·경향신문·MBC·CBS 노컷뉴스·오마이뉴스 등 진보 성향 매체와 정책브리핑·연합뉴스·IT전문지 기사를 최우선으로 채택하세요.\n"
        "   - 단, '[보수·예외참고]' 표시가 붙은 보수·경제지 기사라도 선호 매체에 전혀 없는 매우 실용적이거나 꼭 알아야 할 핵심 정보일 때만 예외적으로 탭당 최대 1건 이내로 채택할 수 있습니다.\n"
        "   - 같은 이슈가 선호 매체에도 있다면 무조건 선호 매체 기사를 고르세요.\n"
        "2. 실용성·중요도·효율성 최우선: 내 지갑(금융·세금·부동산·물가), 업무·커리어(고용·채용·자격·정책), 일상 활용(AI·플랫폼 업데이트·보안)에 실질적으로 도움되는 기사를 최우선으로 고르세요.\n"
        "3. 단순 기업 홍보, 행사 성료 자랑, 가십·말싸움·정치 공방 기사는 과감히 제외하세요. 단, '개최·협약·MOU' 기사라도 정부 정책 발표, 대규모 채용/교육 박람회, 대형 AI·산업 협력처럼 알아둬야 할 실질적 가치가 있으면 적극 채택하세요.\n"
        "4. 중복 완전 금지: 같은 탭 안은 물론 5개 탭 전체에 걸쳐 동일한 사건·이슈는 가장 충실한 딱 1건만 선택하세요.\n"
        "5. 각 선택 기사마다 한국어 2문장 요약(points)을 작성하세요:\n"
        "   - 1번 문장: 핵심 사실·수치·일정 요약 (110자 이내)\n"
        "   - 2번 문장: 독자에게 어떤 영향이나 활용 포인트가 있는지 실용적 시사점 (110자 이내)\n"
        "   - 반드시 제공된 제목과 요약 내용에 근거해서만 쓰고, 없는 사실을 지어내지 마세요."
    )

    tab_item_schema = {
        "type": "array",
        "items": {
            "type": "object",
            "properties": {
                "id": {"type": "string", "description": "후보 기사 ID (예: C1)"},
                "points": {
                    "type": "array",
                    "items": {"type": "string"},
                    "description": "한국어 핵심 요약 2문장 [핵심 사실, 실용 포인트]",
                },
            },
            "required": ["id", "points"],
        },
    }
    response_schema = {
        "type": "object",
        "properties": {k: tab_item_schema for k in TAB_SPECS.keys()},
        "required": list(TAB_SPECS.keys()),
    }

    parsed, used_model = call_gemini_interactions_json(
        api_key=api_key,
        system_prompt=system_prompt,
        user_prompt="\n".join(prompt_lines),
        schema=response_schema,
    )
    if not isinstance(parsed, dict):
        return None, None

    curated = {}
    used_global_urls = set()
    for tab_key in TAB_SPECS.keys():
        picks = []
        conservative_count = 0
        for entry in parsed.get(tab_key) or []:
            tag = str(entry.get("id") or "").strip()
            item = id_to_item.get(tag)
            if not item or item["url"] in used_global_urls:
                continue
            # 보수·예외참고 기사는 탭당 최대 1건까지만 허용 (진보·공영 중심 원칙 유지)
            if item.get("isConservativeException"):
                if conservative_count >= 1:
                    continue
                conservative_count += 1
            used_global_urls.add(item["url"])
            cloned = dict(item)
            ai_pts = [str(p).strip()[:160] for p in (entry.get("points") or []) if str(p).strip()][:2]
            if ai_pts:
                cloned["aiSummaryPoints"] = ai_pts
            picks.append(cloned)
            if len(picks) >= 7:
                break
        curated[tab_key] = picks

    print(f"[INFO] Gemini AI Chief Editor ({used_model}) curated: " + str({k: len(v) for k, v in curated.items()}))
    return curated, used_model


def build_news_tabs(
    pool,
    all_videos,
    now_kst: dt.datetime,
    slot: str = "day",
    market_issue_tokens=None,
    extra_pool=None,
):
    """5대 탭별: 진보·공영·정책 중심 1차 후보 + 보수 예외참고 2건(AI 판단 전용) -> AI 편집장 엄선 -> 영상 결합"""
    news_out = {}
    section_map = {
        "hub": ["hub", "ai"],
        "ai": ["ai", "hub"],
        "work": ["work", "general", "finance"],
        "finance": ["finance", "global"],
        "headline": ["general", "work", "finance"],
    }

    conservative_pool = [
        it for it in (extra_pool or [])
        if it.get("source") in PRESS_PRESET_SPECS["conservative"]["sources"]
    ]

    # 1단계: 탭별 진보·공영 중심 후보군 확보 + AI 참고용 보수 예외 후보 최대 2건 별도 첨부
    candidates_by_tab = {}
    ai_candidates_by_tab = {}
    cand_used_urls = set()
    for key, spec in TAB_SPECS.items():
        cands = pick_ranked_articles(
            pool,
            keywords=spec["keywords"],
            exclude=spec["exclude"],
            limit=14,
            preferred_sections=section_map.get(key, []),
            used_global_urls=cand_used_urls,
        )
        if len(cands) < 6:
            time.sleep(0.6)
            g_extra = fetch_gnews_query(spec["gnews_query"], max_items=8, now_kst=now_kst)
            for g in g_extra:
                if g["url"] in cand_used_urls:
                    continue
                if any(is_similar_story(g["tokens"], p["tokens"]) for p in cands):
                    continue
                cands.append(g)
                if len(cands) >= 10:
                    break
        candidates_by_tab[key] = cands
        for c in cands[:4]:
            cand_used_urls.add(c["url"])

        # 보수 예외 참고 후보 (선호 매체와 주제가 겹치지 않는 상위 2건만 AI 편집장에게 제공)
        ai_list = list(cands[:13])
        if conservative_pool:
            exc_cands = pick_ranked_articles(
                conservative_pool,
                keywords=spec["keywords"],
                exclude=spec["exclude"],
                limit=2,
                preferred_sections=section_map.get(key, []),
                used_global_urls=cand_used_urls,
                used_story_tokens=[c["tokens"] for c in cands],
            )
            for ex_item in exc_cands:
                flagged = dict(ex_item)
                flagged["isConservativeException"] = True
                ai_list.append(flagged)
        ai_candidates_by_tab[key] = ai_list

    # 2단계: Gemini AI 편집장 호출 (API 키가 있을 때만 작동, 실패 시 자동 폴백)
    ai_curated, ai_model = curate_tabs_with_gemini(ai_candidates_by_tab, slot=slot)

    # 3단계: 최종 5대 탭 조립 (전역 중복 완전 제거 + 기사 5~10건 & 영상 4~10편 보장)
    used_global_urls = set()
    used_story_tokens = list(market_issue_tokens or [])

    for key, spec in TAB_SPECS.items():
        vids = pick_videos_for_tab(all_videos, key, min_count=4, max_count=spec.get("video_quota", 6))
        article_target = 7

        picked = []
        if ai_curated and ai_curated.get(key):
            for item in ai_curated[key]:
                if item["url"] in used_global_urls:
                    continue
                if any(is_similar_story(item["tokens"], prev_t) for prev_t in used_story_tokens):
                    continue
                picked.append(item)
                used_global_urls.add(item["url"])
                used_story_tokens.append(item["tokens"])
                if len(picked) >= article_target:
                    break

        # AI 미사용 또는 7건 미만 시 1차 정밀 거름망 후보로 자연스럽게 보충
        if len(picked) < article_target:
            for item in candidates_by_tab.get(key) or []:
                if item["url"] in used_global_urls:
                    continue
                if any(is_similar_story(item["tokens"], p["tokens"]) for p in picked):
                    continue
                if any(is_similar_story(item["tokens"], prev_t) for prev_t in used_story_tokens):
                    continue
                picked.append(item)
                used_global_urls.add(item["url"])
                used_story_tokens.append(item["tokens"])
                if len(picked) >= article_target:
                    break

        serialized_articles = []
        for p in picked[:10]:
            if p.get("aiSummaryPoints"):
                serialized_articles.append({
                    "type": "article",
                    "title": p["title"],
                    "source": p["source"],
                    "url": p["url"],
                    "summary": " ".join(p["aiSummaryPoints"]),
                    "summaryPoints": p["aiSummaryPoints"],
                    "time": p.get("time", ""),
                    "mustRead": False,
                })
            else:
                serialized_articles.append(serialize_article(p, must_read=False))

        news_out[key] = serialized_articles + vids[:10]

    return news_out, bool(ai_curated), ai_model


def extract_prev_ids(prev_snap):
    prev_urls = set()
    prev_vids = set()
    if not isinstance(prev_snap, dict):
        return prev_urls, prev_vids
    for it in prev_snap.get("marketIssues") or []:
        if it.get("url"):
            prev_urls.add(it["url"])
    for arr in (prev_snap.get("news") or {}).values():
        for it in arr or []:
            if it.get("type") == "video" and it.get("videoId"):
                prev_vids.add(it["videoId"])
            elif it.get("url"):
                prev_urls.add(it["url"])
    return prev_urls, prev_vids


def build_press_presets(base_pool, extra_pool, default_news):
    """메일 브리핑 구독자용 4개 추가 언론사 세트(경제IT/방송/진보/보수) 기사 꾸러미 생성"""
    combined = list(base_pool) + list(extra_pool)
    section_map = {
        "hub": ["hub", "ai"],
        "ai": ["ai", "hub"],
        "work": ["work", "general", "finance"],
        "finance": ["finance", "global"],
        "headline": ["general", "work", "finance"],
    }
    presets_out = {}

    for preset_id, spec in PRESS_PRESET_SPECS.items():
        allowed_sources = spec["sources"]
        sub_pool = [it for it in combined if it.get("source") in allowed_sources]
        used_urls = set()
        news_by_tab = {}

        for tab_key, tab_spec in TAB_SPECS.items():
            picked = pick_ranked_articles(
                sub_pool,
                keywords=tab_spec["keywords"],
                exclude=tab_spec["exclude"],
                limit=6,
                preferred_sections=section_map.get(tab_key, []),
                used_global_urls=used_urls,
            )

            # 주요뉴스/금융/고용은 해당 성향 언론사 풀에서 최신 주요 기사로 우선 보충
            if len(picked) < 5 and tab_key in ("headline", "finance", "work"):
                pref_secs = set(section_map.get(tab_key, []))
                ranked_sub = sorted(
                    sub_pool,
                    key=lambda x: (1 if x.get("section") in pref_secs else 0, x.get("importance", 0)),
                    reverse=True,
                )
                for item in ranked_sub:
                    if item["url"] in used_urls or any(item["url"] == p["url"] for p in picked):
                        continue
                    body_low = f"{item['title']} {item['summary']}".lower()
                    if any(ex.lower() in body_low for ex in (list(tab_spec["exclude"]) + list(GLOBAL_GOSSIP_EXCLUDE))):
                        continue
                    if any(is_similar_story(item["tokens"], p["tokens"]) for p in picked):
                        continue
                    picked.append(item)
                    if len(picked) >= 5:
                        break

            for p in picked:
                used_urls.add(p["url"])

            lite_list = [
                {
                    "type": "article",
                    "title": p["title"],
                    "source": p["source"],
                    "url": p["url"],
                    "time": p.get("time", ""),
                }
                for p in picked[:6]
            ]

            # 실무 특화 탭(Tactical Hub / AI·IT 등)에서 기사가 부족할 때만 기본 큐레이션 기사로 자연스럽게 채움
            if len(lite_list) < 5:
                existing_urls = {x["url"] for x in lite_list}
                for fallback in (default_news.get(tab_key) or []):
                    if fallback.get("type") == "video" or fallback.get("url") in existing_urls:
                        continue
                    lite_list.append({
                        "type": "article",
                        "title": fallback["title"],
                        "source": fallback["source"],
                        "url": fallback["url"],
                        "time": fallback.get("time", ""),
                    })
                    existing_urls.add(fallback["url"])
                    if len(lite_list) >= 5:
                        break

            news_by_tab[tab_key] = lite_list

        presets_out[preset_id] = {
            "name": spec["name"],
            "desc": spec["desc"],
            "news": news_by_tab,
        }

    return presets_out


def build_snapshot(slot: str, now_kst: dt.datetime, prev_snap=None):
    is_day = slot == "day"
    prev_urls, prev_vids = extract_prev_ids(prev_snap) if not is_day else (set(), set())

    markets = fetch_markets()
    movers = fetch_kr_stock_movers()
    pool = fetch_direct_rss_pool(now_kst) + fetch_policy_briefing_pool(now_kst)
    compute_importance_scores(pool, slot=slot, prev_urls=prev_urls)
    all_videos = rank_videos_for_slot(fetch_trusted_youtube_videos(now_kst), slot=slot, prev_video_ids=prev_vids)

    # 메일 브리핑 구독자용 추가 언론사 세트 + AI 예외 참고용 풀 먼저 수집
    extra_pool = fetch_direct_rss_pool(now_kst, sources=PRESET_EXTRA_RSS_SOURCES) + fetch_preset_bing_pool(now_kst)
    compute_importance_scores(extra_pool, slot=slot, prev_urls=prev_urls)

    market_issues = build_asset_market_issues(pool, all_videos, markets, now_kst)
    market_issue_tokens = [tokenize_title(m.get("title", "")) for m in market_issues]
    news_map, ai_curated, ai_model = build_news_tabs(
        pool,
        all_videos,
        now_kst,
        slot=slot,
        market_issue_tokens=market_issue_tokens,
        extra_pool=extra_pool,
    )

    press_presets = build_press_presets(pool, extra_pool, news_map)

    # JSON 직렬화 전 내부 계산용 ageHours 정리
    for arr in news_map.values():
        for it in arr:
            it.pop("ageHours", None)

    return {
        "slot": slot,
        "label": "Day Briefing · 07:30" if is_day else "Night Briefing · 18:00",
        "title": "오전 07:30 브리핑" if is_day else "저녁 18:00 브리핑",
        "aiCurated": ai_curated,
        "aiModel": ai_model or "",
        "summary": (
            "간밤의 글로벌 시장 흐름과 전날부터 이어진 소식, 오늘의 한국 날씨를 종합해 정리했습니다."
            if is_day
            else "오늘 낮 동안 있었던 국내외 소식과 마감된 증시·환율·금값 흐름, 내일 날씨를 종합해 정리했습니다."
        ),
        "updatedAt": now_kst.strftime("%Y-%m-%d %H:%M KST"),
        "dateLabel": now_kst.strftime("%Y년 %m월 %d일"),
        "weather": fetch_weather_all(),
        "markets": markets,
        "marketMovers": movers,
        "marketIssues": market_issues,
        "news": news_map,
        "pressPresets": press_presets,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--slot", choices=["auto", "day", "night", "both"], default="auto")
    args = parser.parse_args()

    now_kst = dt.datetime.now(KST)
    kst_hm = (now_kst.hour, now_kst.minute)
    if args.slot == "auto":
        target_slot = "day" if (7, 15) <= kst_hm < (17, 45) else "night"
    else:
        target_slot = args.slot

    existing = {}
    if os.path.exists(OUTPUT_PATH):
        try:
            with open(OUTPUT_PATH, "r", encoding="utf-8") as f:
                existing = json.load(f)
        except Exception:
            existing = {}

    if target_slot == "both":
        snap_day = build_snapshot("day", now_kst)
        snap_night = build_snapshot("night", now_kst, prev_snap=snap_day)
        data = {
            "latestSlot": "day" if (7, 30) <= kst_hm < (18, 0) else "night",
            "updatedAt": now_kst.strftime("%Y-%m-%d %H:%M KST"),
            "day": snap_day,
            "night": snap_night,
        }
    else:
        other = "night" if target_slot == "day" else "day"
        other_snap = existing.get(other)
        snap = build_snapshot(target_slot, now_kst, prev_snap=(existing.get("day") if target_slot == "night" else None))
        if not other_snap:
            other_snap = {
                **snap,
                "slot": other,
                "label": "Day Briefing · 07:30" if other == "day" else "Night Briefing · 18:00",
                "title": "오전 07:30 브리핑" if other == "day" else "저녁 18:00 브리핑",
            }
        data = {
            "latestSlot": target_slot,
            "updatedAt": now_kst.strftime("%Y-%m-%d %H:%M KST"),
            "day": snap if target_slot == "day" else other_snap,
            "night": snap if target_slot == "night" else other_snap,
        }

    os.makedirs(os.path.dirname(OUTPUT_PATH), exist_ok=True)
    with open(OUTPUT_PATH, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)

    active = data[data["latestSlot"]]
    print(f"OK saved {OUTPUT_PATH} (latestSlot={data['latestSlot']}, updatedAt={data['updatedAt']})")
    print("  Market Issues:", [(i.get("asset"), i["source"], i["title"][:36], len(i.get("summaryPoints", []))) for i in active["marketIssues"]])
    print("  News counts (articles / videos):", {
        k: f"{sum(1 for x in v if x['type']!='video')}A + {sum(1 for x in v if x['type']=='video')}V = {len(v)}"
        for k, v in active["news"].items()
    })


if __name__ == "__main__":
    main()
