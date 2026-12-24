/**
 * ============================================================================
 * KSIS Day (07:30) / Night (18:00) 맞춤 지역 브리핑 자동 메일 발송 & 열람 추적 스크립트 v2
 * ----------------------------------------------------------------------------
 * 사용 위치: 본인 비공개 Google 스프레드시트 -> 확장 프로그램 -> Apps Script
 * - 시트 이름: "Subscribers" (첫 시트 헤더가 '등록일시'면 자동 재사용)
 * - 11개 컬럼 자동 관리:
 *   [1]등록일시 [2]이름 [3]이메일 [4]지역코드 [5]지역명 [6]수신시간대
 *   [7]상태(ACTIVE / UNSUB / AUTO_UNSUB)
 *   [8]최근발송일시 [9]최근열람일시 [10]연속미열람 [11]누적열람
 *
 * [3중 열람 확인 & 장기 미열람 자동 구독 해지 시스템]
 *  1) 메일 열람 자동 감지 (1x1 투명 추적 픽셀)
 *  2) 메일 안 기사·관제실·계속보기 버튼 클릭 감지 (가장 확실한 확인)
 *  3) 연속 미열람이 MAX_UNOPENED_STREAK 회에 도달하면 자동 해지(AUTO_UNSUB)
 *     - 해지 WARN_BEFORE_UNSUB 회 전부터 메일 상단에 사전 안내 & [계속 받아보기] 버튼 표시
 *     - 자동 해지 시 정중한 마지막 안내 메일 1통 + [원클릭 다시 구독하기] 버튼 발송
 * ============================================================================
 */

const BRIEFING_JSON_URL = 'https://sis-sys01.github.io/data/briefing.json';
const SITE_HOME_URL = 'https://sis-sys01.github.io/';
const SITE_REDIRECT_URL = 'https://sis-sys01.github.io/go.html';
// 시간 예약(트리거) 실행 시 ScriptApp.getService().getUrl()이 /dev를 반환하는 구글 버그 방지용 정식 /exec 주소
const DEPLOYED_WEB_APP_URL =
  'https://script.google.com/macros/s/AKfycbxI8xX03dU5rU12VkjxVIRLZ6qZzgGnDt8y66j0OEFYMZlRcGjZr04GmkFrBpBMeM3nBQ/exec';
const SHEET_NAME = 'Subscribers';

function getActiveWebAppUrl() {
  try {
    const u = ScriptApp.getService().getUrl() || '';
    if (u && /\/exec(\?|$)/.test(u)) return u;
  } catch (err) {
    Logger.log('getService().getUrl() fallback: ' + err);
  }
  return DEPLOYED_WEB_APP_URL;
}

// ★ 자동 구독 해지 기준 설정: 구독자 유형에 맞춰 정확히 '2주(14일)' 연속 미열람 시 자동 해지
// - Day+Night(하루 2회) 구독자: 28회 연속 미열람 = 14일 (해지 4회 전 = 2일 전부터 사전 안내)
// - Day만 / Night만(하루 1회) 구독자: 14회 연속 미열람 = 14일 (해지 2회 전 = 2일 전부터 사전 안내)
const AUTO_UNSUB_DAYS = 14;
const WARN_BEFORE_DAYS = 2;

function getUnsubLimits(schedule) {
  const perDay = schedule === 'both' ? 2 : 1;
  return {
    maxStreak: AUTO_UNSUB_DAYS * perDay,
    warnBefore: WARN_BEFORE_DAYS * perDay
  };
}

const SHEET_HEADERS = [
  '등록일시',
  '이름',
  '이메일',
  '지역코드',
  '지역명',
  '수신시간대',
  '상태',
  '최근발송일시',
  '최근열람일시',
  '연속미열람',
  '누적열람',
  '언론사성향'
];

const PRESS_PRESET_LABELS = {
  ksis_default: '기본 추천',
  econ_it: '경제 · 금융 · IT 집중형',
  broadcast: '공영 · 종합방송 중심',
  progressive: '진보 성향 매체 중심',
  conservative: '보수 성향 매체 중심'
};

function normalizePressPreset(raw) {
  const key = String(raw || '').trim();
  return PRESS_PRESET_LABELS[key] ? key : 'ksis_default';
}

function nowKstString() {
  return Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');
}

function getSubscriberSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    const first = ss.getSheets()[0];
    if (first && String(first.getRange('A1').getValue()).trim() === '등록일시') {
      first.setName(SHEET_NAME);
      sheet = first;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(SHEET_HEADERS);
    }
  }
  // 기존 7컬럼 시트라면 8~11번째 열람 추적 컬럼 헤더를 자동으로 이어 붙임
  const headerRange = sheet.getRange(1, 1, 1, SHEET_HEADERS.length);
  const currentHeaders = headerRange.getValues()[0];
  let needsHeaderUpdate = false;
  for (let c = 0; c < SHEET_HEADERS.length; c++) {
    if (String(currentHeaders[c] || '').trim() !== SHEET_HEADERS[c]) {
      currentHeaders[c] = SHEET_HEADERS[c];
      needsHeaderUpdate = true;
    }
  }
  if (needsHeaderUpdate) {
    headerRange.setValues([currentHeaders]);
  }
  return sheet;
}

/**
 * 이메일로 구독자 행 번호(1-based) 찾기 (없으면 -1)
 */
function findSubscriberRowIndex(sheet, email) {
  const target = String(email || '').trim().toLowerCase();
  if (!target) return -1;
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return -1;
  const emails = sheet.getRange(2, 3, lastRow - 1, 1).getValues();
  for (let i = 0; i < emails.length; i++) {
    if (String(emails[i][0] || '').trim().toLowerCase() === target) {
      return i + 2;
    }
  }
  return -1;
}

/**
 * 열람 또는 클릭 확인 기록 -> 연속미열람 0으로 리셋 + 최근열람일시 갱신 + 누적열람 +1
 */
function recordEngagement(email) {
  const sheet = getSubscriberSheet();
  const rowIdx = findSubscriberRowIndex(sheet, email);
  if (rowIdx === -1) return false;

  const nowStr = nowKstString();
  const curTotal = Number(sheet.getRange(rowIdx, 11).getValue() || 0);
  // [9]최근열람일시, [10]연속미열람=0, [11]누적열람+1
  sheet.getRange(rowIdx, 9, 1, 3).setValues([[nowStr, 0, curTotal + 1]]);
  return true;
}

/**
 * 1) 홈페이지에서 구독 신청(POST)을 받아 비공개 시트에 안전하게 저장
 */
function doPost(e) {
  try {
    const payload = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    const name = String(payload.name || '').trim().slice(0, 30);
    const email = String(payload.email || '').trim().toLowerCase();
    const regionId = String(payload.regionId || 'seoul').trim();
    const regionName = String(payload.regionName || '서울').trim();
    const schedule = String(payload.schedule || 'both').trim();
    const pressPreset = normalizePressPreset(payload.pressPreset);

    if (!name || !email || email.indexOf('@') === -1) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'invalid' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = getSubscriberSheet();
    const nowStr = nowKstString();
    const existingRow = findSubscriberRowIndex(sheet, email);

    if (existingRow !== -1) {
      // 기존 구독자 재신청 시 같은 행만 갱신 (중복 행 생성 불가) + ACTIVE 복구 + 연속미열람 0 리셋
      const prevTotal = Number(sheet.getRange(existingRow, 11).getValue() || 0);
      sheet
        .getRange(existingRow, 1, 1, 12)
        .setValues([[nowStr, name, email, regionId, regionName, schedule, 'ACTIVE', '', nowStr, 0, prevTotal, pressPreset]]);
      return ContentService.createTextOutput(JSON.stringify({ ok: true, updated: true, pressPreset: pressPreset }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    sheet.appendRow([nowStr, name, email, regionId, regionName, schedule, 'ACTIVE', '', '', 0, 0, pressPreset]);
    return ContentService.createTextOutput(JSON.stringify({ ok: true, created: true, pressPreset: pressPreset }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 2) GET 요청 통합 처리:
 *    - ?open=이메일          : 메일 열람 자동 감지 (1x1 투명 픽셀)
 *    - ?keep=이메일          : '계속 받아보기' 확인 버튼 클릭
 *    - ?click=이메일&to=URL  : 기사/관제실 링크 클릭 감지 후 원문 즉시 이동
 *    - ?unsubscribe=이메일   : 구독 취소 처리
 *    - ?resubscribe=이메일   : 자동 해지 후 원클릭 재구독 처리
 */
function doGet(e) {
  const params = (e && e.parameter) || {};

  // A-00. KSIS 홈페이지 은은한 방문자 카운터 (?visit=1&hit=1|0) — 외부 추적기 없이 자체 비공개 속성 저장
  if (params.visit) {
    const lock = LockService.getScriptLock();
    try {
      lock.tryLock(3000);
      const props = PropertiesService.getScriptProperties();
      const todayKst = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd');
      const savedDate = props.getProperty('KSIS_VISITOR_DATE') || '';
      let todayCnt = savedDate === todayKst ? Number(props.getProperty('KSIS_VISITOR_TODAY') || 0) : 0;
      let totalCnt = Number(props.getProperty('KSIS_VISITOR_TOTAL') || 0);
      if (String(params.hit) === '1') {
        todayCnt += 1;
        totalCnt += 1;
        props.setProperties({
          KSIS_VISITOR_DATE: todayKst,
          KSIS_VISITOR_TODAY: String(todayCnt),
          KSIS_VISITOR_TOTAL: String(totalCnt)
        });
      } else if (savedDate !== todayKst) {
        props.setProperties({
          KSIS_VISITOR_DATE: todayKst,
          KSIS_VISITOR_TODAY: String(todayCnt)
        });
      }
      return ContentService.createTextOutput(
        JSON.stringify({ ok: true, today: todayCnt, total: totalCnt, date: todayKst })
      ).setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
        .setMimeType(ContentService.MimeType.JSON);
    } finally {
      try { lock.releaseLock(); } catch (_) {}
    }
  }

  // A-01. KSIS AI 커리어 비서 (?ai=career&q=...&ctx=...) — 스크립트 속성 GEMINI_API_KEY 사용
  if (params.ai === 'career') {
    try {
      const q = String(params.q || '').trim().slice(0, 200);
      const ctxRaw = String(params.ctx || '').slice(0, 1000);
      const aiRes = handleCareerAiAssistant(q, ctxRaw);
      return ContentService.createTextOutput(JSON.stringify(aiRes))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  // A-0. KSIS 통합 취업·훈련 레이더 실시간 검색 API (?radar=jobs|trainings&q=...&regions=...&exps=...)
  if (params.radar) {
    try {
      const mode = String(params.radar || 'jobs').trim().toLowerCase();
      const q = String(params.q || '').trim().slice(0, 60);
      const regions = String(params.regions || '').split(',').map((s) => s.trim()).filter(Boolean);
      const exps = String(params.exps || '').split(',').map((s) => s.trim()).filter(Boolean);
      const result = mode === 'trainings'
        ? searchLiveTrainings(q, regions)
        : searchLiveJobs(q, regions, exps);
      return ContentService.createTextOutput(JSON.stringify(result))
        .setMimeType(ContentService.MimeType.JSON);
    } catch (err) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err), items: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }
  }

  // A. 메일 열람 자동 감지 (1x1 투명 픽셀)
  if (params.open) {
    try {
      recordEngagement(params.open);
    } catch (err) {
      Logger.log('Open track error: ' + err);
    }
    return ContentService.createTextOutput(
      '<svg xmlns="http://www.w3.org/2000/svg" width="1" height="1"></svg>'
    ).setMimeType(ContentService.MimeType.XML);
  }

  // B. (구 메일 호환용) 메일 내 링크 클릭 감지 — Apps Script iframe 보안 차단 방지를 위해 target="_top" 버튼 제공
  if (params.click && params.to) {
    try {
      recordEngagement(params.click);
    } catch (err) {
      Logger.log('Click track error: ' + err);
    }
    const rawTo = String(params.to || '').trim();
    const safeUrl = /^https?:\/\//i.test(rawTo) ? rawTo : SITE_HOME_URL;
    return HtmlService.createHtmlOutput(
      '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
      '<title>KSIS · 기사 이동</title></head>' +
      '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#04070f;color:#f1f5f9;font-family:\'Malgun Gothic\',sans-serif;padding:24px;">' +
      '<div style="max-width:440px;width:100%;background:#0a1326;border:1px solid #1e3a5f;border-radius:16px;padding:30px 24px;text-align:center;">' +
      '<div style="font-size:11px;letter-spacing:2px;color:#38bdf8;margin-bottom:10px;">KSIS · ORBITAL LINK</div>' +
      '<h2 style="margin:0 0 12px;font-size:18px;color:#ffffff;">원문 기사로 이동합니다</h2>' +
      '<p style="margin:0 0 20px;font-size:13px;color:#94a3b8;line-height:1.6;">아래 버튼을 누르면 원문 기사가 새 창으로 바로 열립니다.</p>' +
      '<a href="' + escapeHtmlAttr(safeUrl) + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:12px 22px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:14px;">원문 기사 새 창으로 열기 ↗</a>' +
      '</div>' +
      '</body></html>'
    ).setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  }

  // C. '계속 받아보기 (구독 유지)' 확인 버튼 클릭
  if (params.keep) {
    const email = String(params.keep).trim().toLowerCase();
    const sheet = getSubscriberSheet();
    const rowIdx = findSubscriberRowIndex(sheet, email);
    if (rowIdx !== -1) {
      sheet.getRange(rowIdx, 7).setValue('ACTIVE');
      recordEngagement(email);
    }
    return buildStatusPageHtml(
      '✓ KSIS 브리핑 구독 유지가 확인되었습니다!',
      '열람 기록이 정상 반영되어 앞으로도 매일 오전 07:30 · 저녁 18:00에 브리핑을 계속 받아보실 수 있습니다.'
    );
  }

  // D. 원클릭 다시 구독하기 (자동 해지 복구)
  if (params.resubscribe) {
    const email = String(params.resubscribe).trim().toLowerCase();
    const sheet = getSubscriberSheet();
    const rowIdx = findSubscriberRowIndex(sheet, email);
    if (rowIdx !== -1) {
      sheet.getRange(rowIdx, 7).setValue('ACTIVE');
      recordEngagement(email);
    }
    return buildStatusPageHtml(
      '🎉 KSIS 브리핑 재구독이 완료되었습니다!',
      '다음 브리핑 시간(07:30 / 18:00)부터 다시 정상 발송됩니다.'
    );
  }

  // E. 구독 해지 처리
  if (params.unsubscribe) {
    const unsub = String(params.unsubscribe).trim().toLowerCase();
    const sheet = getSubscriberSheet();
    const rowIdx = findSubscriberRowIndex(sheet, unsub);
    if (rowIdx !== -1) {
      sheet.getRange(rowIdx, 7).setValue('UNSUB');
    }
    return buildStatusPageHtml(
      'KSIS 브리핑 메일 구독이 해지되었습니다.',
      '그동안 이용해 주셔서 감사합니다. 언제든 KSIS 홈페이지에서 다시 신청하실 수 있습니다.'
    );
  }

  return ContentService.createTextOutput('KSIS Briefing Mail Service Ready');
}

function buildStatusPageHtml(title, message) {
  return HtmlService.createHtmlOutput(
    '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    '<title>KSIS Briefing</title></head>' +
    '<body style="margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#04070f;color:#f1f5f9;font-family:\'Malgun Gothic\',sans-serif;padding:24px;">' +
    '<div style="max-width:460px;width:100%;background:#0a1326;border:1px solid #1e3a5f;border-radius:16px;padding:32px 26px;text-align:center;">' +
    '<div style="font-size:11px;letter-spacing:2px;color:#38bdf8;margin-bottom:10px;">KSIS · ORBITAL BRIEFING</div>' +
    '<h2 style="margin:0 0 12px;font-size:20px;color:#ffffff;">' + title + '</h2>' +
    '<p style="margin:0 0 22px;font-size:14px;line-height:1.6;color:#94a3b8;">' + message + '</p>' +
    '<a href="' + SITE_HOME_URL + '" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:11px 20px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:14px;">KSIS 홈페이지로 이동 ↗</a>' +
    '</div></body></html>'
  );
}

function escapeHtmlAttr(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function decodeHtmlEntities(str) {
  return String(str || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

const WORK24_REGION_CODES = {
  '서울': '11000',
  '부산': '26000',
  '대구': '27000',
  '인천': '28000',
  '광주': '29000',
  '대전': '30000',
  '울산': '31000',
  '세종': '36110',
  '경기': '41000',
  '강원': '51000',
  '충북': '43000',
  '충남': '44000',
  '전북': '52000',
  '전남': '46000',
  '경북': '47000',
  '경남': '48000',
  '제주': '50000'
};

const JOBKOREA_REGION_CODES = {
  '서울': 'I000',
  '경기': 'B000',
  '인천': 'K000',
  '대전': 'G000',
  '세종': '1000',
  '충남': 'O000',
  '충북': 'P000',
  '광주': 'E000',
  '전남': 'L000',
  '전북': 'M000',
  '대구': 'F000',
  '경북': 'D000',
  '부산': 'H000',
  '울산': 'J000',
  '경남': 'C000',
  '강원': 'A000',
  '제주': 'N000'
};

const SARAMIN_REGION_CODES = {
  '서울': '101000',
  '경기': '102000',
  '광주': '103000',
  '대구': '104000',
  '대전': '105000',
  '부산': '106000',
  '울산': '107000',
  '인천': '108000',
  '강원': '109000',
  '경남': '110000',
  '경북': '111000',
  '전남': '112000',
  '전북': '113000',
  '충북': '114000',
  '충남': '115000',
  '제주': '116000',
  '세종': '118000'
};

function buildWork24JobsReq(cleanQ, regions, exps) {
  const parts = [
    'keywordWantedTitle=Y',
    'keywordBusiNm=Y',
    'keywordJobCont=Y',
    'keywordStaAreaNm=Y',
    'sortField=DATE',
    'sortOrderBy=DESC'
  ];
  if (cleanQ) {
    parts.push('srcKeyword=' + encodeURIComponent(cleanQ));
    parts.push('keyword=' + encodeURIComponent(cleanQ));
  }
  const wLocs = (regions || []).map((r) => WORK24_REGION_CODES[r]).filter(Boolean);
  if (wLocs.length > 0) parts.push('region=' + wLocs.join(','));
  const wCareers = [];
  if ((exps || []).indexOf('신입') !== -1) wCareers.push('N');
  if ((exps || []).indexOf('경력') !== -1) wCareers.push('E');
  if (wCareers.length > 0) parts.push('careerTypes=' + wCareers.join(','));
  const wEdus = [];
  if ((exps || []).indexOf('학력무관') !== -1) wEdus.push('00');
  if ((exps || []).indexOf('고졸') !== -1) wEdus.push('03');
  if ((exps || []).indexOf('초대졸') !== -1) wEdus.push('04');
  if ((exps || []).indexOf('대졸') !== -1) wEdus.push('05');
  if (wEdus.length > 0) parts.push('education=' + wEdus.join(','));
  if ((exps || []).indexOf('정규직') !== -1) parts.push('empTpGbcd=10');

  return {
    url: 'https://www.work24.go.kr/wk/a/b/1200/retriveDtlEmpSrchList.do?' + parts.join('&'),
    muteHttpExceptions: true,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'ko-KR,ko;q=0.9'
    }
  };
}

function fetchWork24Jobs(cleanQ, regions, exps, limit, preResp) {
  const items = [];
  try {
    const resp = preResp || UrlFetchApp.fetch(buildWork24JobsReq(cleanQ, regions, exps));
    if (!resp || resp.getResponseCode() !== 200) return items;

    const html = resp.getContentText('UTF-8');
    const chunks = html.split(/id="list\d+"/).slice(1, limit + 6);
    for (let i = 0; i < chunks.length && items.length < limit; i++) {
      const row = chunks[i].split('</tr>')[0] || '';
      const mAuth = row.match(/href="(\/wk\/a\/b\/1500\/empDetailAuthView\.do[^"]+)"[^>]*>([\s\S]*?)<\/a>/);
      const mCorp = row.match(/title="새창 열림">([\s\S]*?)<\/a>/);
      if (!mAuth) continue;

      const noScript = row.replace(/<script[\s\S]*?<\/script>/gi, '');
      const tds = [];
      const tdRegex = /<td[^>]*>([\s\S]*?)<\/td>/gi;
      let mTd;
      while ((mTd = tdRegex.exec(noScript)) !== null) {
        tds.push(decodeHtmlEntities(mTd[1]));
      }

      const company = mCorp ? decodeHtmlEntities(mCorp[1]) : '고용24 구인기업';
      const title = decodeHtmlEntities(mAuth[2]);
      const fullUrl = 'https://www.work24.go.kr' + mAuth[1].replace(/&amp;/g, '&');
      const condRaw = tds.length >= 2 ? tds[1] : '';
      const dateRaw = tds.length >= 3 ? tds[2] : '';
      const mReg = dateRaw.match(/등록일\s*:\s*(\d{4}-\d{2}-\d{2})/);
      const mClose = dateRaw.match(/마감일\s*:\s*([0-9\-채용시까지\s]+)/);
      const deadline = mClose ? mClose[1].trim() : (dateRaw.indexOf('채용시') !== -1 ? '채용 시까지' : '상세 확인');

      items.push({
        source: '고용24',
        company: company,
        title: title,
        condition: condRaw.slice(0, 120),
        deadline: deadline,
        postedDate: mReg ? mReg[1] : '',
        url: fullUrl
      });
    }
  } catch (err) {
    Logger.log('Work24 fetch error: ' + err);
  }
  return items;
}

function buildGoJobsReq(cleanQ, regions) {
  const physRegions = (regions || []).filter((r) => r !== '온라인');
  const parts = ['menuNo=401'];
  if (cleanQ) parts.push('searchKeyword=' + encodeURIComponent(cleanQ));
  if (physRegions.length === 1) parts.push('searchWorkareaname=' + encodeURIComponent(physRegions[0]));
  return {
    url: 'https://www.gojobs.go.kr/apmList.do?' + parts.join('&'),
    muteHttpExceptions: true,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36'
    }
  };
}

function fetchGoJobs(cleanQ, regions, limit, preResp) {
  const items = [];
  const allFallback = [];
  try {
    const physRegions = (regions || []).filter((r) => r !== '온라인');
    const resp = preResp || UrlFetchApp.fetch(buildGoJobsReq(cleanQ, regions));
    if (!resp || resp.getResponseCode() !== 200) return items;

    const html = resp.getContentText('UTF-8');
    const tbM = html.match(/<tbody[^>]*>([\s\S]*?)<\/tbody>/i);
    if (!tbM) return items;

    const trs = tbM[1].split(/<tr[^>]*>/i).slice(1);
    for (let i = 0; i < trs.length && allFallback.length < limit; i++) {
      const tr = trs[i];
      const mFn = tr.match(/fn_apmView\(\s*'[^']*'\s*,\s*'(\d+)'\s*\)[^>]*>([\s\S]*?)<\/a>/i);
      if (!mFn) continue;
      const empmnsn = mFn[1];
      const title = decodeHtmlEntities(mFn[2]);
      const tds = [];
      const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
      let mt;
      while ((mt = tdRe.exec(tr)) !== null) tds.push(decodeHtmlEntities(mt[1]));

      const company = tds.length >= 3 ? tds[2] : '국가·지자체 기관';
      // 이미 마감된 '합격자 발표' 공고(최종합격자·서류전형 합격자·추가합격자)만 정밀 제외
      if (/합격자/.test(title)) continue;
      const regDateRaw = tds.length >= 4 ? tds[3] : '';
      const mRegGo = regDateRaw.match(/(\d{4})[.\-](\d{2})[.\-](\d{2})/);
      const deadline = tds.length >= 5 ? tds[4] : '상세 확인';
      const entry = {
        source: '나라일터',
        company: company,
        title: title,
        condition: '국가·지자체 공공채용 · ' + company,
        deadline: deadline,
        postedDate: mRegGo ? mRegGo[1] + '-' + mRegGo[2] + '-' + mRegGo[3] : '',
        url: 'https://www.gojobs.go.kr/apmView.do?empmnsn=' + empmnsn + '&menuNo=401'
      };
      const hay = company + ' ' + title;
      const ALL_REGIONS = ['서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
      if (physRegions.length === 0 || physRegions.some((r) => hay.indexOf(r) !== -1)) {
        items.push(entry);
      } else {
        // 선택한 지역 외 다른 시·도가 명시된 타지역 공고는 폴백에서도 차단
        const hasOtherRegion = ALL_REGIONS.some((r) => physRegions.indexOf(r) === -1 && hay.indexOf(r) !== -1);
        if (!hasOtherRegion) allFallback.push(entry);
      }
    }
  } catch (err) {
    Logger.log('GoJobs fetch error: ' + err);
  }
  // 기관명에 시·도명이 없는 중앙부처 공고가 많으므로, 지역 필터 결과가 0건이면 해당 검색어 전국 공공채용 표시
  return items.length > 0 ? items.slice(0, limit) : allFallback.slice(0, limit);
}

function buildJobAlioReq(cleanQ) {
  return {
    url: 'https://job.alio.go.kr/recruit.do',
    method: 'post',
    payload: {
      pageNo: '1',
      search_type: '',
      keyword: cleanQ || ''
    },
    muteHttpExceptions: true,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36'
    }
  };
}

function fetchJobAlioJobs(cleanQ, regions, limit, preResp) {
  const items = [];
  const allFallback = [];
  try {
    const physRegions = (regions || []).filter((r) => r !== '온라인');
    const resp = preResp || UrlFetchApp.fetch(buildJobAlioReq(cleanQ));
    if (!resp || resp.getResponseCode() !== 200) return items;

    const html = resp.getContentText('UTF-8');
    const trList = html.split(/<tr[^>]*>/i).filter((t) => /recruitview\.do\?idx=\d+/i.test(t));
    for (let i = 0; i < trList.length && allFallback.length < limit; i++) {
      const tr = trList[i].split(/<\/tr>/i)[0];
      const mUrl = tr.match(/recruitview\.do\?idx=(\d+)[^>]*>([\s\S]*?)<\/a>/i);
      if (!mUrl) continue;
      const idx = mUrl[1];
      const title = decodeHtmlEntities(mUrl[2]);
      const tds = [];
      const tdRe = /<td[^>]*>([\s\S]*?)<\/td>/gi;
      let mt;
      while ((mt = tdRe.exec(tr)) !== null) tds.push(decodeHtmlEntities(mt[1]));

      // 잡알리오 공식 컬럼: [2]제목, [3]기관명, [4]근무지, [5]고용형태, [6]등록일, [7]마감일/D-day
      const company = tds.length >= 4 && tds[3] ? tds[3] : '공공기관';
      const regionTxt = tds.length >= 5 ? tds[4] : '';
      const empType = tds.length >= 6 ? tds[5] : '';
      const regAlioRaw = tds.length >= 7 ? tds[6] : '';
      const mRegAlio = regAlioRaw.match(/(\d{4})[.\-](\d{2})[.\-](\d{2})/);
      const deadlineTxt = tds.length >= 8 && tds[7] ? tds[7] : '상세 확인';
      const condParts = ['공공기관 채용'];
      if (regionTxt) condParts.push(regionTxt);
      if (empType) condParts.push(empType);
      const entry = {
        source: '잡알리오',
        company: company,
        title: title,
        condition: condParts.join(' · ').slice(0, 100),
        deadline: deadlineTxt,
        postedDate: mRegAlio ? mRegAlio[1] + '-' + mRegAlio[2] + '-' + mRegAlio[3] : '',
        url: 'https://job.alio.go.kr/recruitview.do?idx=' + idx
      };
      const hay = company + ' ' + title + ' ' + regionTxt;
      const ALL_REGIONS = ['서울', '경기', '인천', '부산', '대구', '대전', '광주', '울산', '세종', '강원', '충북', '충남', '전북', '전남', '경북', '경남', '제주'];
      if (physRegions.length === 0 || physRegions.some((r) => hay.indexOf(r) !== -1)) {
        items.push(entry);
      } else {
        // 선택한 지역 외 부산·대구 등 타지역이 명시된 공고는 혼입 차단
        const hasOtherRegion = ALL_REGIONS.some((r) => physRegions.indexOf(r) === -1 && hay.indexOf(r) !== -1);
        if (!hasOtherRegion) allFallback.push(entry);
      }
    }
  } catch (err) {
    Logger.log('JobAlio fetch error: ' + err);
  }
  return items.length > 0 ? items.slice(0, limit) : allFallback.slice(0, limit);
}

// 잡플러스(job.cleaneye.go.kr)는 해외 Apps Script 서버 접속을 60초간 차단하여 제외하고
// 100% 초고속 정상 응답 4대 채널(고용24 · 나라일터 · 잡알리오 · 사람인)만 유지합니다.

function buildSaraminReq(cleanQ, regions, exps) {
  const locCodes = (regions || []).map((r) => SARAMIN_REGION_CODES[r]).filter(Boolean);
  const parts = ['searchType=search', 'sort=RD'];
  if (cleanQ) parts.push('searchword=' + encodeURIComponent(cleanQ));
  if (locCodes.length > 0) parts.push('loc_mcd=' + locCodes.join(','));
  const expCodes = [];
  if ((exps || []).indexOf('신입') !== -1) expCodes.push('1');
  if ((exps || []).indexOf('경력') !== -1) expCodes.push('2');
  if (expCodes.length > 0) parts.push('exp_cd=' + expCodes.join(','));
  if ((exps || []).indexOf('학력무관') !== -1) parts.push('edu_none=y');
  const eduCodes = [];
  if ((exps || []).indexOf('고졸') !== -1) eduCodes.push('1');
  if ((exps || []).indexOf('초대졸') !== -1) eduCodes.push('2');
  if ((exps || []).indexOf('대졸') !== -1) eduCodes.push('3');
  if (eduCodes.length > 0) parts.push('edu_lv=' + eduCodes.join(','));
  const jobTypes = [];
  if ((exps || []).indexOf('정규직') !== -1) jobTypes.push('1');
  if ((exps || []).indexOf('계약직') !== -1) jobTypes.push('2');
  if (jobTypes.length > 0) parts.push('job_type=' + jobTypes.join(','));
  if ((regions || []).indexOf('온라인') !== -1 || (exps || []).indexOf('재택') !== -1) {
    parts.push('is_remote=y');
  }
  return {
    url: 'https://www.saramin.co.kr/zf_user/search/recruit?' + parts.join('&'),
    muteHttpExceptions: true,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'ko-KR,ko;q=0.9'
    }
  };
}

function fetchSaraminJobs(cleanQ, regions, exps, limit, preResp) {
  const items = [];
  try {
    const resp = preResp || UrlFetchApp.fetch(buildSaraminReq(cleanQ, regions, exps));
    if (!resp || resp.getResponseCode() !== 200) return items;

    const html = resp.getContentText('UTF-8');
    const blocks = html.split('class="item_recruit"').slice(1, limit + 6);
    for (let i = 0; i < blocks.length && items.length < limit; i++) {
      const b = blocks[i];
      const mTitle = b.match(/job_tit[\s\S]*?<a[^>]*title="([^"]+)"[^>]*href="([^"]+)"/);
      const mCorp = b.match(/corp_name[\s\S]*?<a[^>]*>([\s\S]*?)<\/a>/);
      const mCond = b.match(/job_condition">([\s\S]*?)<\/div>/);
      const mDate = b.match(/class="date">([^<]+)</);
      const mRegSr = b.match(/(?:등록일|수정일)\s*(\d{2})\/(\d{2})\/(\d{2})/);
      if (!mTitle) continue;
      const rawHref = (mTitle[2] || '').replace(/&amp;/g, '&');
      const mRecIdx = rawHref.match(/rec_idx=(\d+)/i);
      const cleanSaraminUrl = mRecIdx
        ? 'https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=' + mRecIdx[1]
        : rawHref.indexOf('http') === 0
          ? rawHref
          : 'https://www.saramin.co.kr' + rawHref;
      items.push({
        source: '사람인',
        company: mCorp ? decodeHtmlEntities(mCorp[1]) : '기업명 확인',
        title: decodeHtmlEntities(mTitle[1]),
        condition: mCond ? decodeHtmlEntities(mCond[1]).slice(0, 110) : '',
        deadline: mDate ? decodeHtmlEntities(mDate[1]) : '채용 시',
        postedDate: mRegSr ? '20' + mRegSr[1] + '-' + mRegSr[2] + '-' + mRegSr[3] : '',
        url: cleanSaraminUrl
      });
    }
  } catch (err) {
    Logger.log('Saramin fetch error: ' + err);
  }
  return items;
}

function scoreLiveJobItem(item, cleanQ, regions, exps) {
  let sc = 0;
  const titleLow = String(item.title || '').toLowerCase();
  const bodyLow = (String(item.company || '') + ' ' + titleLow + ' ' + String(item.condition || '')).toLowerCase();
  const qTokens = String(cleanQ || '').toLowerCase().split(/\s+/).filter((t) => t.length >= 2);

  // 1) 검색어 정확 일치 (가장 큰 가중치)
  if (cleanQ && titleLow.indexOf(cleanQ.toLowerCase()) !== -1) sc += 32;
  for (let i = 0; i < qTokens.length; i++) {
    if (titleLow.indexOf(qTokens[i]) !== -1) sc += 12;
    else if (bodyLow.indexOf(qTokens[i]) !== -1) sc += 5;
  }
  // 2) 공신력 및 실용 정보 명시(급여·근무조건) — 공공·민간 균형 정렬
  if (item.source === '고용24') sc += 22;
  else if (item.source === '나라일터' || item.source === '잡알리오' || item.source === '잡플러스') sc += 19;
  else sc += 10;

  if (/(연봉|월급|만원|시급|원)/.test(item.condition || '')) sc += 14;
  if (/(정규직|주5일|경력무관|학력무관)/.test(item.condition || '')) sc += 6;

  // 3) 선택한 지역·조건 매칭
  for (let i = 0; i < (regions || []).length; i++) {
    if (regions[i] && bodyLow.indexOf(regions[i].toLowerCase()) !== -1) sc += 10;
  }
  for (let i = 0; i < (exps || []).length; i++) {
    const ex = exps[i];
    if (!ex) continue;
    if (ex === '고졸' && /(고졸|고등학교|학력무관)/.test(bodyLow)) sc += 12;
    else if (ex === '초대졸' && /(초대졸|전문대|2,3년|학력무관)/.test(bodyLow)) sc += 12;
    else if (ex === '대졸' && /(대졸|4년제|석사|박사|학력무관)/.test(bodyLow)) sc += 12;
    else if (ex === '경력' && /경력/.test(bodyLow)) sc += 10;
    else if (bodyLow.indexOf(ex.toLowerCase()) !== -1) sc += 10;
  }
  return sc;
}

function parseIsoDateNum(str) {
  const m = String(str || '').match(/(\d{4})[.\-](\d{2})[.\-](\d{2})/);
  return m ? Number(m[1] + m[2] + m[3]) : 0;
}

/**
 * 실시간 채용 공고 4대 통합 스캔: 고용24 · 나라일터 · 잡알리오 · 사람인
 * - 4개 채널을 UrlFetchApp.fetchAll로 동시(병렬) 조회해 응답 속도 3~4배 단축!
 * - 분류(출처)와 무관하게 오직 실제 등록일(postedDate) 내림차순으로 순수 최신순 정렬
 */
function searchLiveJobs(query, regions, exps) {
  const cleanQ = String(query || '').trim();
  let resps = [null, null, null, null];
  try {
    resps = UrlFetchApp.fetchAll([
      buildWork24JobsReq(cleanQ, regions, exps),
      buildGoJobsReq(cleanQ, regions),
      buildJobAlioReq(cleanQ),
      buildSaraminReq(cleanQ, regions, exps)
    ]);
  } catch (err) {
    Logger.log('Parallel fetchAll fallback: ' + err);
  }

  const w24 = fetchWork24Jobs(cleanQ, regions, exps, 16, resps[0]);
  const goj = fetchGoJobs(cleanQ, regions, 14, resps[1]);
  const alio = fetchJobAlioJobs(cleanQ, regions, 14, resps[2]);
  const sr = fetchSaraminJobs(cleanQ, regions, exps, 18, resps[3]);

  const sortByRealDate = (arr) =>
    arr.slice().sort((a, b) => parseIsoDateNum(b.postedDate) - parseIsoDateNum(a.postedDate));

  const bySource = {
    '고용24': sortByRealDate(w24),
    '나라일터': sortByRealDate(goj),
    '잡알리오': sortByRealDate(alio),
    '사람인': sortByRealDate(sr)
  };

  // 전체 최신순: 출처 구분 없이 100% 실제 등록일(postedDate) 내림차순 정렬 (동일 날짜만 채널 교차)
  const merged = [];
  const seenKeys = {};
  const orderedSources = [bySource['고용24'], bySource['나라일터'], bySource['잡알리오'], bySource['사람인']];
  for (let s = 0; s < orderedSources.length; s++) {
    const arr = orderedSources[s];
    for (let i = 0; i < arr.length; i++) {
      const it = arr[i];
      const key = (it.company + '|' + it.title).replace(/[^가-힣a-zA-Z0-9]/g, '').toLowerCase().slice(0, 28);
      if (seenKeys[key]) continue;
      seenKeys[key] = true;
      merged.push({
        source: it.source,
        company: it.company,
        title: it.title,
        condition: it.condition,
        deadline: it.deadline,
        postedDate: it.postedDate || '',
        url: it.url,
        _dateNum: parseIsoDateNum(it.postedDate),
        _rank: i,
        _srcOrd: s
      });
    }
  }
  merged.sort((a, b) => {
    if (b._dateNum !== a._dateNum) return b._dateNum - a._dateNum;
    if (a._rank !== b._rank) return a._rank - b._rank;
    return a._srcOrd - b._srcOrd;
  });
  const latestAll = merged.slice(0, 36).map((x) => {
    delete x._dateNum;
    delete x._rank;
    delete x._srcOrd;
    return x;
  });

  return {
    ok: true,
    mode: 'jobs',
    query: cleanQ,
    count: latestAll.length,
    sourceCounts: {
      '고용24': w24.length,
      '나라일터': goj.length,
      '잡알리오': alio.length,
      '사람인': sr.length
    },
    items: latestAll,
    bySource: bySource
  };
}

function buildWork24HrdReq(cleanQ, onlineOnly) {
  const parts = ['keywordType=1'];
  if (cleanQ) parts.push('keyword=' + encodeURIComponent(cleanQ));
  if (onlineOnly) {
    parts.push('crseTracseSe=C0105');
    parts.push('traingMthCd=M1002');
  }
  return {
    url: 'https://www.work24.go.kr/hr/a/a/1100/trnnCrsInf.do?' + parts.join('&'),
    muteHttpExceptions: true,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
      'Accept-Language': 'ko-KR,ko;q=0.9'
    }
  };
}

function fetchWork24HrdCourses(cleanQ, regions, onlineOnly, limit, preResp) {
  const items = [];
  try {
    const resp = preResp || UrlFetchApp.fetch(buildWork24HrdReq(cleanQ, onlineOnly));
    if (!resp || resp.getResponseCode() !== 200) return items;

    const html = resp.getContentText('UTF-8');
    const physRegions = (regions || []).filter((r) => r !== '온라인');
    const blocks = html.split('data-tracseid="').slice(1);
    const seen = {};

    for (let i = 0; i < blocks.length && items.length < limit; i++) {
      const b = blocks[i];
      const id = b.slice(0, b.indexOf('"'));
      if (!/^AIG\d+/.test(id)) continue;
      const mTme = b.match(/data-tracsetme="(\d+)"/);
      const tme = mTme ? mTme[1] : '1';
      const uniq = id + '_' + tme;
      if (seen[uniq]) continue;

      const mFn = b.match(/fn_viewTrainstInfo\('([^']+)','([^']+)','([^']+)','([^']+)'\)/);
      const mOrg = b.match(/fn_viewTrainstInfo[^>]+>([\s\S]*?)<\/a>/);
      const mTitle = b.match(/fn_viewTracseDetail[^>]+>([\s\S]*?)<\/a>|class="t3_sb[^"]*"[^>]*>([\s\S]*?)<\/a>/);
      if (!mTitle) continue;

      const org = mOrg ? decodeHtmlEntities(mOrg[1]) : '국민내일배움카드 기관';
      const title = decodeHtmlEntities(mTitle[1] || mTitle[2]);
      const mDate = b.match(/(\d{4}-\d{2}-\d{2})\s*~\s*(\d{4}-\d{2}-\d{2})/);
      const period = mDate ? mDate[1] + ' ~ ' + mDate[2] : '일정 상세확인';
      const mWon = b.match(/([0-9,]+원)/);
      const costStr = mWon ? ' · 자비/수강료 ' + mWon[1] : '';

      // 오프라인 지역 필터(선택 시 해당 지역 포함 우선)
      const hay = org + ' ' + title + ' ' + b.slice(0, 1200);
      if (!onlineOnly && physRegions.length > 0 && !physRegions.some((r) => hay.indexOf(r) !== -1)) {
        continue;
      }

      const instId = mFn ? mFn[3] : '';
      const crsSe = mFn ? mFn[4] : (onlineOnly ? 'C0105' : 'C0061');
      const detUrl =
        'https://www.work24.go.kr/hr/a/a/3100/selectTracseDetl.do?tracseId=' +
        encodeURIComponent(id) +
        '&tracseTme=' +
        encodeURIComponent(tme) +
        '&crseTracseSe=' +
        encodeURIComponent(crsSe) +
        (instId ? '&trainstCstmrId=' + encodeURIComponent(instId) : '');

      seen[uniq] = true;
      items.push({
        source: onlineOnly ? 'K-디지털 온라인' : '고용24 국비',
        company: org + ' (' + tme + '회차)',
        title: title,
        condition: period + costStr,
        deadline: mDate ? '개강 ' + mDate[1].slice(5) : '모집중',
        startDate: mDate ? mDate[1] : '',
        url: detUrl
      });
    }
  } catch (err) {
    Logger.log('Work24 HRD fetch error: ' + err);
  }
  return items;
}

/**
 * 실시간 국비훈련 · 자격 통합 스캔 (고용24 국비 + K-디지털 온라인 병렬 고속 조회)
 * - UrlFetchApp.fetchAll로 2개 채널 동시 조회 + 이미 받은 응답 재사용으로 추가 대기 0초!
 */
function searchLiveTrainings(query, regions) {
  const cleanQ = String(query || '').trim();
  let resps = [null, null];
  try {
    resps = UrlFetchApp.fetchAll([
      buildWork24HrdReq(cleanQ, false),
      buildWork24HrdReq(cleanQ, true)
    ]);
  } catch (err) {
    Logger.log('Parallel HRD fetchAll fallback: ' + err);
  }

  const hrdItems = fetchWork24HrdCourses(cleanQ, regions, false, 15, resps[0]);
  const kdigItems = fetchWork24HrdCourses(cleanQ, [], true, 12, resps[1]);

  // 지역 필터로 오프라인 결과가 적으면 이미 받아둔 응답(resps[0])을 재사용해 추가 요청 없이 전국 완화
  const finalHrd =
    hrdItems.length > 0 ? hrdItems : fetchWork24HrdCourses(cleanQ, [], false, 12, resps[0]);

  const bySource = {
    '고용24 국비': finalHrd,
    'K-디지털 온라인': kdigItems
  };

  const merged = [];
  const seen = {};
  const allArrs = [finalHrd, kdigItems];
  for (let a = 0; a < allArrs.length; a++) {
    for (let i = 0; i < allArrs[a].length; i++) {
      const it = allArrs[a][i];
      if (seen[it.url]) continue;
      seen[it.url] = true;
      merged.push({
        ...it,
        _startNum: parseIsoDateNum(it.startDate) || 99999999,
        _rank: i
      });
    }
  }
  // 가장 최근·가까운 개강일 순으로 정렬 (최신 개강 과정 우선)
  merged.sort((a, b) => {
    if (a._startNum !== b._startNum) return a._startNum - b._startNum;
    return a._rank - b._rank;
  });
  const latestAll = merged.slice(0, 24).map((x) => {
    delete x._startNum;
    delete x._rank;
    return x;
  });

  return {
    ok: true,
    mode: 'trainings',
    query: cleanQ,
    count: latestAll.length,
    sourceCounts: {
      '고용24 국비': finalHrd.length,
      'K-디지털 온라인': kdigItems.length
    },
    items: latestAll,
    bySource: bySource
  };
}

/**
 * KSIS AI 커리어 비서 — 스크립트 속성 GEMINI_API_KEY 사용 (하드코딩 금지)
 * - Gemini Interactions API v1 (gemini-3.5-flash-lite 우선, gemini-4-hydrogen 폴백)
 */
function handleCareerAiAssistant(question, ctxRaw) {
  const apiKey = PropertiesService.getScriptProperties().getProperty('GEMINI_API_KEY');
  if (!apiKey) {
    return { ok: false, reason: 'NO_GEMINI_KEY' };
  }
  let ctx = {};
  try {
    ctx = JSON.parse(ctxRaw || '{}') || {};
  } catch (_) {}

  const prompt =
    '너는 대한민국 취업·국비훈련 전문 "KSIS AI 커리어 비서"다. 비전공자도 이해하기 쉽게 친절하고 실용적인 한국어로 4~6줄 이내로 핵심만 답하라.\n' +
    '반드시 아래 JSON 형식으로만 응답하라:\n' +
    '{"reply":"답변 본문(줄바꿈은 \\n 사용, 마크다운 기호 없이 깔끔하게)","keywords":["바로 스캔할 추천 검색어 2~4개"]}\n\n' +
    '[현재 화면 상태]\n' +
    '- 탭: ' + (ctx.tab === 'trainings' ? '국비훈련·자격' : '채용 통합') + '\n' +
    '- 검색어: ' + (ctx.keyword || '미입력') + ' / 지역: ' + (ctx.region || '전국 전체') + ' / 조건: ' + (ctx.cond || '조건 전체') + '\n' +
    (ctx.focus ? '- 선택한 공고: ' + ctx.focus + '\n' : '') +
    (ctx.scanned ? '- 현재 스캔된 상위 공고: ' + ctx.scanned + '\n' : '') +
    '\n[사용자 질문]\n' + question;

  const models = ['gemini-3.5-flash-lite', 'gemini-4-hydrogen'];
  for (let i = 0; i < models.length; i++) {
    try {
      const resp = UrlFetchApp.fetch('https://generativelanguage.googleapis.com/v1/interactions', {
        method: 'post',
        contentType: 'application/json',
        muteHttpExceptions: true,
        headers: { 'x-goog-api-key': apiKey },
        payload: JSON.stringify({
          model: models[i],
          store: false,
          input: prompt
        })
      });
      if (resp.getResponseCode() !== 200) continue;
      const body = JSON.parse(resp.getContentText('UTF-8'));
      let rawTxt = '';
      // Interactions API v1: steps[*].content[*].text 추출
      const steps = (body && body.steps) || [];
      for (let s = 0; s < steps.length; s++) {
        const st = steps[s];
        if (!st || !Array.isArray(st.content)) continue;
        for (let p = 0; p < st.content.length; p++) {
          if (st.content[p] && st.content[p].type === 'text' && st.content[p].text) {
            rawTxt += st.content[p].text;
          }
        }
      }
      // 호환 폴백: outputs[*].text
      if (!rawTxt) {
        const outs = (body && body.outputs) || [];
        for (let k = 0; k < outs.length; k++) {
          if (outs[k] && outs[k].type === 'text' && outs[k].text) {
            rawTxt += outs[k].text;
          }
        }
      }
      const cleaned = rawTxt.replace(/```json|```/gi, '').trim();
      const mObj = cleaned.match(/\{[\s\S]*\}/);
      if (mObj) {
        const parsed = JSON.parse(mObj[0]);
        if (parsed && parsed.reply) {
          return {
            ok: true,
            model: models[i],
            reply: String(parsed.reply).trim(),
            keywords: Array.isArray(parsed.keywords) ? parsed.keywords.slice(0, 4) : []
          };
        }
      }
      if (cleaned) {
        return { ok: true, model: models[i], reply: cleaned.slice(0, 600), keywords: [] };
      }
    } catch (err) {
      Logger.log('Career AI error (' + models[i] + '): ' + err);
    }
  }
  return { ok: false, reason: 'AI_UNAVAILABLE' };
}

/**
 * 3) 매일 오전 07:30 KST 트리거용 함수
 */
function sendDayBriefing() {
  sendBriefingEmails('day');
}

/**
 * 4) 매일 저녁 18:00 KST 트리거용 함수
 */
function sendNightBriefing() {
  sendBriefingEmails('night');
}

/**
 * 5) 원클릭 자동 예약 설치 함수 (1회만 실행하면 매일 07:30 / 18:00 KST 자동 발송 등록!)
 */
function installDailyTriggers() {
  ScriptApp.getProjectTriggers().forEach((tr) => {
    const fn = tr.getHandlerFunction();
    if (fn === 'sendDayBriefing' || fn === 'sendNightBriefing') {
      ScriptApp.deleteTrigger(tr);
    }
  });
  ScriptApp.newTrigger('sendDayBriefing')
    .timeBased()
    .everyDays(1)
    .atHour(7)
    .nearMinute(30)
    .inTimezone('Asia/Seoul')
    .create();
  ScriptApp.newTrigger('sendNightBriefing')
    .timeBased()
    .everyDays(1)
    .atHour(18)
    .nearMinute(0)
    .inTimezone('Asia/Seoul')
    .create();
  Logger.log('KSIS 매일 07:30(Day) & 18:00(Night) KST 자동 발송 트리거가 등록되었습니다.');
}

function sendBriefingEmails(slot) {
  const resp = UrlFetchApp.fetch(BRIEFING_JSON_URL + '?t=' + Date.now(), { muteHttpExceptions: true });
  if (resp.getResponseCode() !== 200) {
    Logger.log('Failed to load briefing.json: ' + resp.getResponseCode());
    return;
  }
  const data = JSON.parse(resp.getContentText('UTF-8'));
  const snap = data[slot] || data[data.latestSlot];
  if (!snap) return;

  const sheet = getSubscriberSheet();
  const lastRow = sheet.getLastRow();
  if (lastRow < 2) return;

  const rows = sheet.getRange(2, 1, lastRow - 1, SHEET_HEADERS.length).getValues();
  const webAppUrl = getActiveWebAppUrl();
  const nowStr = nowKstString();
  // 혹시 수동 편집으로 시트에 같은 이메일이 중복되어 있더라도 1회차에 2통 발송되는 것을 원천 차단
  const sentEmails = {};

  for (let i = 0; i < rows.length; i++) {
    const rowIdx = i + 2;
    const [, name, emailRaw, regionId, regionName, schedule, status, , , streakRaw, , pressPresetRaw] = rows[i];
    const email = String(emailRaw || '').trim().toLowerCase();
    if (status !== 'ACTIVE' || !email) continue;
    if (schedule !== 'both' && schedule !== slot) continue;
    if (sentEmails[email]) continue;
    sentEmails[email] = true;

    const pressPreset = normalizePressPreset(pressPresetRaw);
    const currentStreak = Number(streakRaw || 0);
    const limits = getUnsubLimits(schedule);

    // ★ 연속 미열람이 2주(14일) 기준(하루 2회=28회 / 하루 1회=14회) 이상이면 자동 구독 해지(AUTO_UNSUB)
    if (currentStreak >= limits.maxStreak) {
      sheet.getRange(rowIdx, 7).setValue('AUTO_UNSUB');
      sheet.getRange(rowIdx, 8).setValue(nowStr);
      try {
        MailApp.sendEmail({
          to: email,
          subject: `[KSIS 브리핑] ${name}님, 2주간 미확인으로 정기 메일 발송이 자동 중단되었습니다`,
          htmlBody: buildAutoUnsubHtml(name, email, webAppUrl, limits.maxStreak),
          name: 'KSIS Strategic Briefing'
        });
      } catch (err) {
        Logger.log('Auto-unsub notice failed for ' + email + ': ' + err);
      }
      continue;
    }

    // 발송 시 연속미열람 +1 증가 (상대방이 메일을 열거나 링크를 클릭하면 즉시 0으로 리셋됨!)
    const nextStreak = currentStreak + 1;
    const remainingBeforeAutoUnsub = limits.maxStreak - currentStreak;
    const showWarningBanner = remainingBeforeAutoUnsub <= limits.warnBefore;

    const weather = (snap.weather || []).find((w) => w.id === regionId) || (snap.weather && snap.weather[0]);
    const subjectPrefix = slot === 'day' ? '☀ [KSIS Day 07:30]' : '🌙 [KSIS Night 18:00]';
    const subject = `${subjectPrefix} ${name}님의 ${weather ? weather.name : regionName} 맞춤 브리핑 (${snap.dateLabel})`;
    const htmlBody = buildBriefingHtml(
      name,
      snap,
      weather,
      email,
      webAppUrl,
      showWarningBanner,
      remainingBeforeAutoUnsub,
      pressPreset
    );

    try {
      MailApp.sendEmail({
        to: email,
        subject: subject,
        htmlBody: htmlBody,
        name: 'KSIS Strategic Briefing'
      });
      // [8]최근발송일시 갱신, [10]연속미열람 +1
      sheet.getRange(rowIdx, 8).setValue(nowStr);
      sheet.getRange(rowIdx, 10).setValue(nextStreak);
    } catch (err) {
      Logger.log('Send failed for ' + email + ': ' + err);
    }
  }
}

function sanitizeArticleUrl(targetUrl) {
  // 메일 내 기사 링크는 어떤 메일 앱/보안 필터에서도 100% 바로 열리도록 중간 경유 없이 언론사 원문 직통 URL 사용!
  const raw = String(targetUrl || '').trim();
  return /^https?:\/\//i.test(raw) ? raw : SITE_HOME_URL;
}

function wrapTrackedLink(webAppUrl, email, targetUrl) {
  if (!targetUrl) return SITE_HOME_URL;
  return `${SITE_REDIRECT_URL}?e=${encodeURIComponent(email)}&u=${encodeURIComponent(targetUrl)}`;
}

function buildAutoUnsubHtml(name, email, webAppUrl, maxStreak) {
  const resubUrl = `${SITE_REDIRECT_URL}?action=resubscribe&e=${encodeURIComponent(email)}`;
  return `
    <div style="max-width:560px;margin:0 auto;background:#050912;color:#f1f5f9;font-family:'Malgun Gothic',sans-serif;padding:28px 24px;border-radius:16px;border:1px solid #1e293b;">
      <div style="font-size:11px;color:#38bdf8;letter-spacing:2px;">KSIS · ORBITAL BRIEFING</div>
      <h2 style="margin:8px 0 10px;color:#ffffff;font-size:19px;">정기 브리핑 발송이 자동 중단되었습니다</h2>
      <p style="margin:0 0 14px;color:#cbd5e1;font-size:14px;line-height:1.65;">
        ${name}님, 안녕하세요. 최근 <strong>약 2주(${maxStreak}회 연속)</strong> 동안 KSIS 브리핑 메일 열람이 확인되지 않아,
        불필요한 메일이 쌓이지 않도록 정기 발송을 자동으로 중단했습니다.
      </p>
      <p style="margin:0 0 20px;color:#94a3b8;font-size:13px;line-height:1.6;">
        다시 받아보고 싶으실 때는 아래 버튼만 한 번 누르시면 즉시 재개됩니다.
      </p>
      <div style="text-align:center;margin:20px 0;">
        <a href="${resubUrl}" style="display:inline-block;padding:12px 22px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:10px;font-weight:bold;font-size:14px;">↻ KSIS 브리핑 다시 구독하기</a>
      </div>
      <div style="margin-top:18px;padding-top:12px;border-top:1px solid #1e293b;text-align:center;font-size:12px;color:#64748b;">
        <a href="${SITE_HOME_URL}" style="color:#7dd3fc;text-decoration:none;">KSIS 홈페이지 방문하기</a>
      </div>
    </div>
  `;
}

function buildBriefingHtml(name, snap, w, email, webAppUrl, showWarningBanner, remainingCount, pressPreset) {
  const presetKey = normalizePressPreset(pressPreset);
  const isDefaultMerit = presetKey === 'ksis_default';
  const presetLabel = PRESS_PRESET_LABELS[presetKey] || '기본 추천';
  const presetObj = !isDefaultMerit && snap.pressPresets ? snap.pressPresets[presetKey] : null;
  const activeNewsMap = (presetObj && presetObj.news) || snap.news || {};

  // 메일 내 확인·해지 버튼도 Apps Script 보안 차단 없이 100% 열리도록 KSIS 전용 go.html 경유
  const keepUrl = `${SITE_REDIRECT_URL}?action=keep&e=${encodeURIComponent(email)}`;
  const unsubUrl = `${SITE_REDIRECT_URL}?action=unsubscribe&e=${encodeURIComponent(email)}`;
  const openPixel = webAppUrl
    ? `<img src="${webAppUrl}?open=${encodeURIComponent(email)}&t=${Date.now()}" width="1" height="1" alt="" style="display:block;width:1px;height:1px;opacity:0;border:0;" />`
    : '';

  const warningHtml = showWarningBanner
    ? `<div style="background:#1c1917;border:1px solid #f59e0b;border-radius:12px;padding:12px 14px;margin:12px 0;font-size:13px;line-height:1.55;color:#fde68a;">
         <strong>⏳ 구독 유지 안내:</strong> 최근 메일 확인 기록이 없어 <strong>${remainingCount}회 더 미확인 시</strong> 자동 구독 해지됩니다.
         계속 받아보시려면 아래 버튼을 한 번 눌러주세요!
         <div style="margin-top:8px;">
           <a href="${keepUrl}" style="display:inline-block;padding:7px 14px;background:#f59e0b;color:#111827;text-decoration:none;border-radius:8px;font-weight:bold;font-size:12px;">✓ 계속 받아보기 (구독 유지)</a>
         </div>
       </div>`
    : '';

  const marketRows = (snap.markets || [])
    .map((m) => {
      const color = m.direction === 'up' ? '#e11d48' : m.direction === 'down' ? '#2563eb' : '#64748b';
      const arrow = m.direction === 'up' ? '▲' : m.direction === 'down' ? '▼' : '-';
      const price = m.unit === '$' ? '$' + m.price : m.price + (m.unit || '');
      return `<tr>
        <td style="padding:8px 10px;border-bottom:1px solid #1e293b;color:#e2e8f0;font-weight:bold;">${m.name}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #1e293b;color:#ffffff;text-align:right;font-family:monospace;">${price}</td>
        <td style="padding:8px 10px;border-bottom:1px solid #1e293b;color:${color};text-align:right;font-family:monospace;font-weight:bold;">${arrow} ${m.pct}%</td>
      </tr>`;
    })
    .join('');

  const sectionLabels = [
    ['hub', 'Tactical Hub'],
    ['ai', 'AI · IT'],
    ['work', '고용 · 취업 · 교육'],
    ['finance', '금융'],
    ['headline', '주요 뉴스']
  ];

  const issueHtml = (snap.marketIssues || [])
    .map((it) => {
      const summary = (it.summaryPoints && it.summaryPoints[0]) || it.summary || '';
      const directUrl = escapeHtmlAttr(sanitizeArticleUrl(it.url));
      return `<div style="padding:10px 12px;margin:6px 0;background:#0b1222;border:1px solid #1e3a5f;border-radius:10px;">
        <div style="font-size:11px;color:#38bdf8;font-weight:bold;">${it.asset || '시장 브리핑'} · ${it.source}</div>
        <div style="margin-top:3px;"><a href="${directUrl}" target="_blank" rel="noopener noreferrer" style="color:#f8fafc;font-weight:bold;text-decoration:none;font-size:13px;">${it.title}</a></div>
        ${summary ? `<div style="margin-top:4px;color:#94a3b8;font-size:12px;line-height:1.5;">${summary}</div>` : ''}
      </div>`;
    })
    .join('');

  const newsHtml = sectionLabels
    .map(([key, label]) => {
      const raw = (activeNewsMap && activeNewsMap[key]) || (snap.news && snap.news[key]) || [];
      const articles = raw.filter((x) => x.type !== 'video').slice(0, 6);
      if (articles.length === 0) return '';

      if (isDefaultMerit) {
        // ★ KSIS 기본 추천 전용 메리트: Gmail PC/모바일 호환 인라인 카드 + AI 2줄 핵심 요약
        const cards = articles
          .map((n) => {
            const directUrl = escapeHtmlAttr(sanitizeArticleUrl(n.url));
            const pts = Array.isArray(n.summaryPoints) && n.summaryPoints.length
              ? n.summaryPoints.slice(0, 2)
              : n.summary
                ? [n.summary]
                : [];
            const ptsHtml = pts
              .map(
                (pt) =>
                  `<div style="margin-top:4px;font-size:12px;line-height:1.55;color:#cbd5e1;"><span style="color:#38bdf8;font-weight:bold;">·</span> ${escapeHtmlAttr(pt)}</div>`
              )
              .join('');
            return `<div style="padding:10px 12px;margin:7px 0;background:#0b1222;border:1px solid #1e293b;border-radius:10px;">
              <div style="font-size:13px;line-height:1.45;">
                <a href="${directUrl}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;font-weight:bold;text-decoration:none;">${escapeHtmlAttr(n.title)}</a>
                <span style="color:#64748b;font-size:11px;margin-left:4px;">(${escapeHtmlAttr(n.source)})</span>
              </div>
              ${ptsHtml}
            </div>`;
          })
          .join('');
        return `<h3 style="color:#38bdf8;font-size:14px;margin:18px 0 6px;">▸ ${label}</h3>${cards}`;
      }

      const li = articles
        .map((n) => {
          const directUrl = escapeHtmlAttr(sanitizeArticleUrl(n.url));
          return `<li style="margin:6px 0;"><a href="${directUrl}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;text-decoration:none;">${escapeHtmlAttr(n.title)}</a> <span style="color:#64748b;font-size:12px;">(${escapeHtmlAttr(n.source)})</span></li>`;
        })
        .join('');
      return `<h3 style="color:#38bdf8;font-size:14px;margin:18px 0 6px;">▸ ${label}</h3><ul style="padding-left:18px;margin:0;color:#cbd5e1;font-size:13px;line-height:1.6;">${li}</ul>`;
    })
    .join('');

  const meritBannerHtml = isDefaultMerit
    ? `<div style="display:inline-block;margin:0 0 10px;padding:5px 11px;background:#0c1e38;border:1px solid #38bdf8;border-radius:999px;font-size:11px;color:#bae6fd;">★ ${presetLabel} · AI 편집장 엄선 + 2줄 핵심 요약 적용 중</div>`
    : `<div style="display:inline-block;margin:0 0 8px;padding:4px 10px;background:#0f172a;border:1px solid #1e3a5f;border-radius:999px;font-size:11px;color:#7dd3fc;">📰 선택 언론사: ${presetLabel}</div>
       <div style="margin:0 0 10px;padding:8px 12px;background:#0b1529;border:1px solid #1e3a5f;border-radius:10px;font-size:11px;line-height:1.5;color:#94a3b8;">
         💡 <strong style="color:#bae6fd;">기본 추천</strong>을 선택하시면 AI 편집장이 엄선한 실용 기사 + <strong style="color:#e2e8f0;">2줄 핵심 요약</strong>까지 메일 본문에서 바로 보실 수 있습니다.
       </div>`;

  const weatherHtml = w
    ? `<div style="background:#0f172a;border:1px solid #1e3a5f;border-radius:12px;padding:14px 16px;margin:14px 0;">
         <div style="color:#7dd3fc;font-size:12px;font-weight:bold;">01 // 기상 현황 · 대한민국 ${w.name}</div>
         <div style="color:#ffffff;font-size:20px;font-weight:bold;margin-top:4px;">${w.icon} ${w.temp}°C · ${w.condition}</div>
         <div style="color:#94a3b8;font-size:12px;margin-top:4px;">최저 ${w.min}° / 최고 ${w.max}° · 강수확률 ${w.rain}% · 습도 ${w.humidity}%</div>
       </div>`
    : '';

  const homeTrackedUrl = wrapTrackedLink(webAppUrl, email, SITE_HOME_URL);
  const isNightSlot = snap.slot === 'night' || /night|나이트/i.test(String(snap.title || ''));
  const motionBannerUrl = isNightSlot
    ? 'https://sis-sys01.github.io/assets/ksis-night-briefing-banner.gif'
    : 'https://sis-sys01.github.io/assets/ksis-day-briefing-banner.gif';
  const motionBannerAlt = isNightSlot ? 'KSIS NIGHT BRIEFING 18:00 KST' : 'KSIS DAY BRIEFING 07:30 KST';

  return `
    <div style="max-width:620px;margin:0 auto;background:#050912;color:#f1f5f9;font-family:'Malgun Gothic',sans-serif;padding:24px;border-radius:16px;border:1px solid #1e293b;">
      <a href="${homeTrackedUrl}" target="_blank" rel="noopener noreferrer" style="display:block;margin:0 0 14px;text-decoration:none;">
        <img src="${motionBannerUrl}" alt="${motionBannerAlt}" width="572" style="width:100%;max-width:572px;height:auto;display:block;border-radius:12px;border:1px solid #1e3a5f;" />
      </a>
      <h2 style="margin:4px 0 4px;color:#ffffff;">${snap.title}</h2>
      <p style="margin:0 0 8px;color:#94a3b8;font-size:13px;">${name}님, 안녕하세요! ${snap.updatedAt} 기준 브리핑 보고서입니다.</p>
      ${meritBannerHtml}
      ${warningHtml}
      ${weatherHtml}
      <h3 style="color:#38bdf8;font-size:14px;margin:18px 0 8px;">02 // 금융 지표 · 전일 대비</h3>
      <table style="width:100%;border-collapse:collapse;background:#0b1222;border-radius:10px;overflow:hidden;font-size:13px;">
        ${marketRows}
      </table>
      ${issueHtml ? `<h3 style="color:#38bdf8;font-size:14px;margin:18px 0 8px;">▸ 증시 · 환율 · 국제 금 · S&P500 브리핑</h3>${issueHtml}` : ''}
      <h3 style="color:#38bdf8;font-size:14px;margin:20px 0 4px;">03 // 분야별 언론사 브리핑 (${presetLabel})</h3>
      ${newsHtml}
      <div style="margin-top:24px;padding-top:16px;border-top:1px solid #1e293b;text-align:center;font-size:12px;color:#64748b;">
        <a href="${homeTrackedUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 18px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;margin:0 4px 10px;">KSIS 관제실 바로 열기</a>
        <a href="${keepUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:10px 14px;background:#0f172a;color:#7dd3fc;border:1px solid #1e3a5f;text-decoration:none;border-radius:8px;font-weight:bold;margin:0 4px 10px;">✓ 잘 보고 있습니다</a>
        <div style="margin:8px 0 10px;font-size:11px;color:#94a3b8;line-height:1.5;">
          지역·시간대·언론사 묶음을 바꾸고 싶으시면 <a href="${SITE_HOME_URL}" target="_blank" rel="noopener noreferrer" style="color:#7dd3fc;text-decoration:underline;">KSIS 홈페이지</a> [메일 브리핑]에서 같은 이메일로 다시 신청해 주세요.
        </div>
        ${unsubUrl ? `<a href="${unsubUrl}" target="_blank" rel="noopener noreferrer" style="color:#64748b;">구독 해지하기</a>` : ''}
      </div>
      ${openPixel}
    </div>
  `;
}

/**
 * ============================================================================
 * GitHub Actions 브리핑 수집 워크플로우 원격 트리거 (절대 삭제 금지)
 * - 프로젝트 설정 -> 스크립트 속성 'GITHUB_TOKEN' 사용 (하드코딩 금지)
 * - 시간 기반 트리거 연결:
 *   · triggerDayBriefingUpdate   (매일 오전 6~7시)
 *   · triggerNightBriefingUpdate (매일 오후 4~5시)
 *   · sendDayBriefing            (매일 오전 7시 23분경)
 *   · sendNightBriefing          (매일 오후 6시 6분경)
 * ============================================================================
 */
function triggerBriefingWorkflow(slot) {
  const token = PropertiesService.getScriptProperties().getProperty('GITHUB_TOKEN');
  if (!token) {
    throw new Error('스크립트 속성(GITHUB_TOKEN)이 설정되어 있지 않습니다.');
  }
  const targetSlot = slot === 'day' || slot === 'night' || slot === 'both' ? slot : 'auto';
  const url =
    'https://api.github.com/repos/SIS-sys01/SIS-sys01.github.io/actions/workflows/briefing.yml/dispatches';
  const resp = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    muteHttpExceptions: true,
    headers: {
      Authorization: 'Bearer ' + token,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'KSIS-Apps-Script'
    },
    payload: JSON.stringify({
      ref: 'main',
      inputs: {
        slot: targetSlot
      }
    })
  });
  const code = resp.getResponseCode();
  if (code < 200 || code >= 300) {
    throw new Error('GitHub workflow_dispatch 실패 (' + code + '): ' + resp.getContentText());
  }
  Logger.log('KSIS briefing workflow triggered (' + targetSlot + '): HTTP ' + code);
  return { ok: true, slot: targetSlot, status: code };
}

function triggerDayBriefingUpdate() {
  return triggerBriefingWorkflow('day');
}

function triggerNightBriefingUpdate() {
  return triggerBriefingWorkflow('night');
}
