#!/usr/bin/env python3
"""
KSIS Day (07:00 KST) / Night (18:00 KST) 자동 브리핑 수집기 v2
- Python 표준 라이브러리만 사용 (외부 패키지 불필요)
- 수집 항목:
  1) 한국 14개 주요 지역 날씨 (Open-Meteo 무료 API)
  2) 6대 주요 지표: 코스피·코스닥·원/달러·국제 금·나스닥·S&P500
  3) 코스피·코스닥 대표 종목 상승/하락 현황 + 증시 핵심 이슈
  4) 5대 인텔리전스 피드 (각 탭 6~8개, 5~10개 유지):
     Tactical Hub -> AI · IT -> 고용 · 취업 · 교육 -> 금융 -> 주요 뉴스
     (언론사 기사 + KBS/MBC/SBS/YTN/연합뉴스TV/한국경제TV 공식 유튜브 영상 포함)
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
    "User-Agent": "Mozilla/5.0 (compatible; KSIS-Briefing-Bot/2.0; +https://sis-sys01.github.io/)"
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

# 코스피·코스닥 핵심 대표 종목 (상승/하락 흐름 파악용)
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

# 공신력 있는 공식 언론사·경제방송 유튜브 채널
TRUSTED_YT_CHANNELS = [
    {"name": "한국경제TV", "id": "UCF8AeLlUbEpKju6v1H6p8Eg", "focus": "finance"},
    {"name": "YTN", "id": "UChlgI3UHCOnwUGzWzbJ3H5w", "focus": "general"},
    {"name": "KBS News", "id": "UCcQTRi69dsVYHN3exePtZ1A", "focus": "general"},
    {"name": "SBS 뉴스", "id": "UCkinYTS9IHqOEwR1Sze2JTw", "focus": "general"},
    {"name": "연합뉴스TV", "id": "UCTHCOPwqNfZ0uiKOvFyhGwg", "focus": "general"},
    {"name": "MBCNEWS", "id": "UCF4Wxdo3inmxP-Y59wXDsFw", "focus": "general"},
]

# 뉴스 5대 섹터 순서: Tactical Hub -> AI · IT -> 고용 · 취업 · 교육 -> 금융 -> 주요 뉴스(실용)
NEWS_FEEDS = {
    "hub": {
        "label": "Tactical Hub",
        "url": "https://news.google.com/rss/search?q="
        + urllib.parse.quote(
            "구글 OR 네이버 OR 에이닷 OR 이음큐브 OR 톡톡박사 OR 모두의AI OR 유튜브 OR 넷플릭스 OR 티빙 OR 웨이브 OR 사람인 OR 잡코리아"
        )
        + "&hl=ko&gl=KR&ceid=KR:ko",
    },
    "ai": {
        "label": "AI · IT",
        "url": "https://news.google.com/rss/search?q="
        + urllib.parse.quote("인공지능 OR 제미나이 OR ChatGPT OR 클로드 OR 그록 OR 반도체 OR IT 신기술")
        + "&hl=ko&gl=KR&ceid=KR:ko",
    },
    "work": {
        "label": "고용 · 취업 · 교육",
        "url": "https://news.google.com/rss/search?q="
        + urllib.parse.quote("고용24 OR 취업 OR 국가기술자격 OR 큐넷 OR 직업훈련 OR NCS OR 평생교육 OR 중소벤처기업진흥공단")
        + "&hl=ko&gl=KR&ceid=KR:ko",
    },
    "finance": {
        "label": "금융",
        "url": "https://news.google.com/rss/search?q="
        + urllib.parse.quote("코스피 OR 코스닥 OR 원달러 환율 OR 금값 OR 미국증시 OR 금리 OR ETF")
        + "&hl=ko&gl=KR&ceid=KR:ko",
    },
    "headline": {
        "label": "주요 뉴스",
        "url": "https://news.google.com/rss/search?q="
        + urllib.parse.quote("생활경제 OR 물가 OR 지원금 OR 복지정책 OR 세금 OR 교통 OR 건강정보")
        + "&hl=ko&gl=KR&ceid=KR:ko",
    },
}


def fetch_bytes(url: str, timeout: int = 12) -> bytes:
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
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{sym_enc}?interval=1d&range=5d"
    payload = json.loads(fetch_bytes(url, timeout=12).decode("utf-8"))
    res = payload["chart"]["result"][0]
    meta = res.get("meta", {})
    closes = [
        c for c in res.get("indicators", {}).get("quote", [{}])[0].get("close", [])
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
    return float(price), diff, pct, direction


def fetch_markets():
    markets = []
    for item in MARKET_SYMBOLS:
        try:
            q = fetch_yahoo_quote(item["symbol"])
            if q:
                price, diff, pct, direction = q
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
        })
    return markets


def fetch_kr_stock_movers():
    rows = []
    for st in KR_STOCK_WATCH:
        try:
            q = fetch_yahoo_quote(st["symbol"])
            if q:
                price, diff, pct, direction = q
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


def clean_html_text(raw: str) -> str:
    if not raw:
        return ""
    text = html_lib.unescape(raw)
    text = re.sub(r"<[^>]+>", " ", text)
    text = re.sub(r"\s+", " ", text).strip()
    return text[:260]


def clean_news_title(raw_title: str):
    title = re.sub(r"\s+", " ", raw_title or "").strip()
    source = ""
    if " - " in title:
        parts = title.rsplit(" - ", 1)
        title = parts[0].strip()
        source = parts[1].strip()
    return title, source


def format_pub_time(pub_date: str) -> str:
    if not pub_date:
        return ""
    try:
        parsed = email.utils.parsedate_to_datetime(pub_date)
        return parsed.astimezone(KST).strftime("%m/%d %H:%M")
    except Exception:
        try:
            iso = pub_date.replace("Z", "+00:00")
            parsed = dt.datetime.fromisoformat(iso)
            return parsed.astimezone(KST).strftime("%m/%d %H:%M")
        except Exception:
            return ""


def fetch_trusted_youtube_videos():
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
            for entry in root.findall("a:entry", ns)[:8]:
                vid = (entry.findtext("yt:videoId", default="", namespaces=ns) or "").strip()
                title = re.sub(r"\s+", " ", entry.findtext("a:title", default="", namespaces=ns) or "").strip()
                pub = (entry.findtext("a:published", default="", namespaces=ns) or "").strip()
                desc_el = entry.find("media:group/media:description", ns)
                summary = clean_html_text(desc_el.text if desc_el is not None and desc_el.text else "")
                if not vid or not title:
                    continue
                # 쇼츠/단순 생방송 스트림 중복 최소화
                if "#shorts" in title.lower():
                    continue
                videos.append({
                    "type": "video",
                    "videoId": vid,
                    "title": title,
                    "source": ch["name"],
                    "focus": ch["focus"],
                    "url": f"https://www.youtube.com/watch?v={vid}",
                    "thumbnail": f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg",
                    "summary": summary or f"{ch['name']} 공식 유튜브 채널의 최신 뉴스 브리핑 영상입니다.",
                    "time": format_pub_time(pub),
                })
        except Exception as exc:
            print(f"[WARN] YouTube feed '{ch['name']}' failed: {exc}")
    return videos


def pick_videos_for_tab(all_videos, tab_key: str, max_count: int):
    kw_map = {
        "hub": ["구글", "네이버", "유튜브", "넷플릭스", "티빙", "웨이브", "카카오", "SKT", "KT", "AI", "플랫폼"],
        "ai": ["AI", "인공지능", "반도체", "자율주행", "테슬라", "엔비디아", "구글", "오픈AI", "삼성", "하이닉스", "로봇", "IT"],
        "work": ["취업", "고용", "채용", "일자리", "자격", "교육", "대학", "중소기업", "청년", "근로", "연금", "직장"],
        "finance": ["코스피", "코스닥", "증시", "주가", "환율", "금값", "금리", "외인", "연준", "배당", "ETF", "경제", "매도", "매수"],
        "headline": ["날씨", "기상", "물가", "생활", "복지", "지원", "교통", "건강", "세금", "부동산", "정부", "서울", "한국"],
    }
    kws = kw_map.get(tab_key, [])
    matched = []
    used_ids = set()

    # finance 탭은 한국경제TV 최우선
    if tab_key == "finance":
        for v in all_videos:
            if v["focus"] == "finance" and v["videoId"] not in used_ids:
                matched.append(v)
                used_ids.add(v["videoId"])
                if len(matched) >= max_count:
                    return matched

    for v in all_videos:
        if v["videoId"] in used_ids:
            continue
        if any(k.lower() in v["title"].lower() for k in kws):
            matched.append(v)
            used_ids.add(v["videoId"])
            if len(matched) >= max_count:
                return matched

    # 주요 뉴스 탭은 공신력 있는 언론사 최신 영상으로 보충
    if tab_key in ("headline", "finance") and len(matched) < max_count:
        for v in all_videos:
            if v["videoId"] not in used_ids:
                matched.append(v)
                used_ids.add(v["videoId"])
                if len(matched) >= max_count:
                    break
    return matched


def fetch_news_all(all_videos, target_total: int = 8):
    news_out = {}
    fallback_urls = {
        "hub": "https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=ko&gl=KR&ceid=KR:ko",
        "ai": "https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=ko&gl=KR&ceid=KR:ko",
        "work": "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=ko&gl=KR&ceid=KR:ko",
        "finance": "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=ko&gl=KR&ceid=KR:ko",
        "headline": "https://news.google.com/rss/headlines/section/topic/HEALTH?hl=ko&gl=KR&ceid=KR:ko",
    }
    video_quota = {
        "hub": 2,
        "ai": 2,
        "work": 2,
        "finance": 3,
        "headline": 3,
    }

    for idx, (key, cfg) in enumerate(NEWS_FEEDS.items()):
        if idx > 0:
            time.sleep(1.3)

        picked_vids = pick_videos_for_tab(all_videos, key, video_quota.get(key, 2))
        article_limit = max(5, target_total - len(picked_vids))

        articles = []
        urls_to_try = [cfg["url"]]
        if key in fallback_urls:
            urls_to_try.append(fallback_urls[key])

        for try_url in urls_to_try:
            try:
                xml_bytes = fetch_bytes(try_url, timeout=12)
                root = ET.fromstring(xml_bytes)
                seen = set()
                for el in root.findall("./channel/item"):
                    raw_title = (el.findtext("title") or "").strip()
                    link = (el.findtext("link") or "").strip()
                    pub = (el.findtext("pubDate") or "").strip()
                    desc = clean_html_text(el.findtext("description") or "")
                    title, source = clean_news_title(raw_title)
                    if not title or title in seen:
                        continue
                    seen.add(title)
                    if desc == title or len(desc) < 12:
                        desc = f"{source or '언론사'}에서 보도한 '{title}' 관련 최신 기사입니다."
                    articles.append({
                        "type": "article",
                        "title": title,
                        "source": source or "뉴스",
                        "url": link,
                        "summary": desc,
                        "time": format_pub_time(pub),
                    })
                    if len(articles) >= article_limit:
                        break
                if articles:
                    break
            except Exception as exc:
                print(f"[WARN] News feed '{key}' failed: {exc}")
                time.sleep(1.3)

        # 영상과 기사를 보기 좋게 교차 배치 (총 5~10개, 기본 8개)
        combined = []
        vi, ai = 0, 0
        while len(combined) < target_total and (vi < len(picked_vids) or ai < len(articles)):
            if ai < len(articles):
                combined.append(articles[ai])
                ai += 1
            if len(combined) < target_total and ai < len(articles):
                combined.append(articles[ai])
                ai += 1
            if len(combined) < target_total and vi < len(picked_vids):
                combined.append(picked_vids[vi])
                vi += 1

        news_out[key] = combined[:10]
    return news_out


def build_snapshot(slot: str, now_kst: dt.datetime):
    is_day = slot == "day"
    all_videos = fetch_trusted_youtube_videos()
    news_map = fetch_news_all(all_videos, target_total=8)
    movers = fetch_kr_stock_movers()
    # 오늘의 증시 핵심 이슈 (금융 탭 상위 3개 추출 — 한국경제TV 영상 포함!)
    market_issues = news_map.get("finance", [])[:3]

    return {
        "slot": slot,
        "label": "Day Briefing · 07:00" if is_day else "Night Briefing · 18:00",
        "title": "오전 07:00 전략 브리핑" if is_day else "저녁 18:00 마감 브리핑",
        "summary": (
            "오늘 하루를 시작하기 전 한국 날씨, 증시 주요 종목 흐름·핵심 이슈, 공식 언론사 브리핑을 정리했습니다."
            if is_day
            else "하루를 마무리하며 한국 증시 대표 종목 등락·핵심 이슈, 내일 날씨, 공식 언론사 브리핑을 정리했습니다."
        ),
        "updatedAt": now_kst.strftime("%Y-%m-%d %H:%M KST"),
        "dateLabel": now_kst.strftime("%Y년 %m월 %d일"),
        "weather": fetch_weather_all(),
        "markets": fetch_markets(),
        "marketMovers": movers,
        "marketIssues": market_issues,
        "news": news_map,
    }


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--slot", choices=["auto", "day", "night", "both"], default="auto")
    args = parser.parse_args()

    now_kst = dt.datetime.now(KST)
    if args.slot == "auto":
        target_slot = "day" if 7 <= now_kst.hour < 18 else "night"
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
        snap_night = {
            **snap_day,
            "slot": "night",
            "label": "Night Briefing · 18:00",
            "title": "저녁 18:00 마감 브리핑",
            "summary": "하루를 마무리하며 한국 증시 대표 종목 등락·핵심 이슈, 내일 날씨, 공식 언론사 브리핑을 정리했습니다.",
        }
        data = {
            "latestSlot": "day" if 7 <= now_kst.hour < 18 else "night",
            "updatedAt": now_kst.strftime("%Y-%m-%d %H:%M KST"),
            "day": snap_day,
            "night": snap_night,
        }
    else:
        snap = build_snapshot(target_slot, now_kst)
        other = "night" if target_slot == "day" else "day"
        other_snap = existing.get(other)
        if not other_snap:
            other_snap = {
                **snap,
                "slot": other,
                "label": "Day Briefing · 07:00" if other == "day" else "Night Briefing · 18:00",
                "title": "오전 07:00 전략 브리핑" if other == "day" else "저녁 18:00 마감 브리핑",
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
    print("  Gainers:", [(g["name"], g["pct"]) for g in active["marketMovers"]["gainers"]])
    print("  Losers :", [(l["name"], l["pct"]) for l in active["marketMovers"]["losers"]])
    print("  News counts (total / videos):", {
        k: f"{len(v)} ({sum(1 for x in v if x['type']=='video')} YT)"
        for k, v in active["news"].items()
    })


if __name__ == "__main__":
    main()
