#!/usr/bin/env python3
"""
KSIS Day (07:00 KST) / Night (18:00 KST) 자동 브리핑 수집기
- 외부 라이브러리 없이 Python 표준 라이브러리만 사용
- 수집 항목:
  1) 한국 14개 주요 지역 날씨 (Open-Meteo 무료 API)
  2) 코스피·코스닥·환율·금값·나스닥·S&P500 전일 대비 등락 (Yahoo Finance 공개 차트)
  3) 주요 뉴스 · AI/IT · 고용/취업 · Tactical Hub 등록 서비스 소식 (게임·기타 제외, Google News KR RSS)
"""

import argparse
import datetime as dt
import email.utils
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
    "User-Agent": "Mozilla/5.0 (compatible; KSIS-Briefing-Bot/1.0; +https://sis-sys01.github.io/)"
}

# 한국 주요 14개 권역 좌표 (홈페이지 전환 + 이메일 구독자 맞춤 지역 날씨용)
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
        + urllib.parse.quote("인공지능 OR 제미나이 OR ChatGPT OR 클로드 OR 그록 OR IT 신기술")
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


def fetch_markets():
    markets = []
    for item in MARKET_SYMBOLS:
        sym_enc = urllib.parse.quote(item["symbol"], safe="")
        url = f"https://query1.finance.yahoo.com/v8/finance/chart/{sym_enc}?interval=1d&range=5d"
        try:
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

            # 전일 종가(previousClose) 우선, 없으면 일봉 배열에서 직전 거래일 종가 사용
            prev = meta.get("previousClose") or meta.get("regularMarketPreviousClose")
            if prev is None and len(closes) >= 2:
                # 최신 일봉이 오늘/현재가와 같으면 직전 일봉(closes[-2])을 전일 종가로 사용
                prev = closes[-2]
            elif prev is None:
                prev = meta.get("chartPreviousClose")

            if price is not None and prev is not None and prev != 0:
                diff = price - prev
                pct = (diff / prev) * 100.0
                direction = "up" if diff > 1e-6 else ("down" if diff < -1e-6 else "flat")
                markets.append({
                    "id": item["id"],
                    "name": item["name"],
                    "symbol": item["symbol"],
                    "price": round(float(price), item["decimals"]),
                    "diff": round(float(diff), item["decimals"]),
                    "pct": round(float(pct), 2),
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
        kst_dt = parsed.astimezone(KST)
        return kst_dt.strftime("%m/%d %H:%M")
    except Exception:
        return ""


def fetch_news_all(limit: int = 5):
    news_out = {}
    fallback_urls = {
        "hub": "https://news.google.com/rss/headlines/section/topic/TECHNOLOGY?hl=ko&gl=KR&ceid=KR:ko",
        "ai": "https://news.google.com/rss/headlines/section/topic/SCIENCE?hl=ko&gl=KR&ceid=KR:ko",
        "work": "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=ko&gl=KR&ceid=KR:ko",
        "finance": "https://news.google.com/rss/headlines/section/topic/BUSINESS?hl=ko&gl=KR&ceid=KR:ko",
        "headline": "https://news.google.com/rss/headlines/section/topic/HEALTH?hl=ko&gl=KR&ceid=KR:ko",
    }
    for idx, (key, cfg) in enumerate(NEWS_FEEDS.items()):
        if idx > 0:
            time.sleep(1.5)
        items = []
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
                    title, source = clean_news_title(raw_title)
                    if not title or title in seen:
                        continue
                    seen.add(title)
                    items.append({
                        "title": title,
                        "source": source or "뉴스",
                        "url": link,
                        "time": format_pub_time(pub),
                    })
                    if len(items) >= limit:
                        break
                if items:
                    break
            except Exception as exc:
                print(f"[WARN] News feed '{key}' ({try_url[:48]}...) failed: {exc}")
                time.sleep(1.5)
        news_out[key] = items
    return news_out


def build_snapshot(slot: str, now_kst: dt.datetime):
    is_day = slot == "day"
    return {
        "slot": slot,
        "label": "Day Briefing · 07:00" if is_day else "Night Briefing · 18:00",
        "title": "오전 07:00 전략 브리핑" if is_day else "저녁 18:00 마감 브리핑",
        "summary": (
            "오늘 하루를 시작하기 전 한국 날씨, 글로벌·국내 핵심 금융 지표, 주요·AI·고용·Tactical Hub 소식을 정리했습니다."
            if is_day
            else "하루를 마무리하며 한국 증시·환율·금값 마감 흐름, 내일 날씨, 오후 주요·AI·고용·Tactical Hub 소식을 정리했습니다."
        ),
        "updatedAt": now_kst.strftime("%Y-%m-%d %H:%M KST"),
        "dateLabel": now_kst.strftime("%Y년 %m월 %d일"),
        "weather": fetch_weather_all(),
        "markets": fetch_markets(),
        "news": fetch_news_all(limit=5),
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
            "summary": "하루를 마무리하며 한국 증시·환율·금값 마감 흐름, 내일 날씨, 오후 주요·AI·고용·Tactical Hub 소식을 정리했습니다.",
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
    print(f"  Weather regions: {len(active['weather'])} (Seoul: {active['weather'][0] if active['weather'] else 'none'})")
    print("  Markets:")
    for m in active["markets"]:
        print(f"    - {m['name']}: {m['price']} ({m['direction']} {m['pct']}%)")
    print("  News counts:", {k: len(v) for k, v in active["news"].items()})


if __name__ == "__main__":
    main()
