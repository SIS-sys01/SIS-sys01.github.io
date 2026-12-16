/**
 * ============================================================================
 * KSIS Day (07:30) / Night (18:00) 맞춤 지역 브리핑 자동 메일 발송 스크립트
 * ----------------------------------------------------------------------------
 * 사용 위치: 본인 비공개 Google 스프레드시트 -> 확장 프로그램 -> Apps Script
 * - 시트 이름: "Subscribers" (없으면 자동 생성)
 * - 컬럼: [등록일시, 이름, 이메일, 지역코드, 지역명, 수신시간대(day/night/both), 상태(ACTIVE/UNSUB)]
 * ============================================================================
 */

const BRIEFING_JSON_URL = 'https://sis-sys01.github.io/data/briefing.json';
const SITE_HOME_URL = 'https://sis-sys01.github.io/';
const SHEET_NAME = 'Subscribers';

function getSubscriberSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) {
    // 첫 번째 시트에 이미 헤더('등록일시')가 있으면 그 시트를 그대로 'Subscribers'로 이름 변경해 사용
    const first = ss.getSheets()[0];
    if (first && String(first.getRange('A1').getValue()).trim() === '등록일시') {
      first.setName(SHEET_NAME);
      sheet = first;
    } else {
      sheet = ss.insertSheet(SHEET_NAME);
      sheet.appendRow(['등록일시', '이름', '이메일', '지역코드', '지역명', '수신시간대', '상태']);
    }
  }
  return sheet;
}

/**
 * 1) 홈페이지에서 구독 신청(POST)을 받아 비공개 시트에 안전하게 저장
 */
function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents || '{}');
    const name = String(payload.name || '').trim().slice(0, 30);
    const email = String(payload.email || '').trim().toLowerCase();
    const regionId = String(payload.regionId || 'seoul').trim();
    const regionName = String(payload.regionName || '서울').trim();
    const schedule = String(payload.schedule || 'both').trim();

    if (!name || !email || email.indexOf('@') === -1) {
      return ContentService.createTextOutput(JSON.stringify({ ok: false, error: 'invalid' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    const sheet = getSubscriberSheet();
    const rows = sheet.getDataRange().getValues();
    const nowStr = Utilities.formatDate(new Date(), 'Asia/Seoul', 'yyyy-MM-dd HH:mm:ss');

    // 기존 동일 이메일이 있으면 정보 갱신 + 재활성화
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][2]).trim().toLowerCase() === email) {
        sheet.getRange(i + 1, 1, 1, 7).setValues([[nowStr, name, email, regionId, regionName, schedule, 'ACTIVE']]);
        return ContentService.createTextOutput(JSON.stringify({ ok: true, updated: true }))
          .setMimeType(ContentService.MimeType.JSON);
      }
    }

    sheet.appendRow([nowStr, name, email, regionId, regionName, schedule, 'ACTIVE']);
    return ContentService.createTextOutput(JSON.stringify({ ok: true, created: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * 2) 이메일 하단 '구독 취소' 링크 클릭(GET ?unsubscribe=email) 처리
 */
function doGet(e) {
  const unsub = (e && e.parameter && e.parameter.unsubscribe || '').trim().toLowerCase();
  if (unsub) {
    const sheet = getSubscriberSheet();
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (String(rows[i][2]).trim().toLowerCase() === unsub) {
        sheet.getRange(i + 1, 7).setValue('UNSUB');
      }
    }
    return HtmlService.createHtmlOutput(
      '<div style="font-family:sans-serif;padding:40px;text-align:center;">' +
      '<h2>KSIS 브리핑 메일 구독이 정상 해지되었습니다.</h2>' +
      '<p>언제든 <a href="' + SITE_HOME_URL + '">KSIS 홈페이지</a>에서 다시 신청하실 수 있습니다.</p></div>'
    );
  }
  return ContentService.createTextOutput('KSIS Briefing Mail Service Ready');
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
  // 기존 중복 트리거 정리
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
  const rows = sheet.getDataRange().getValues();
  const webAppUrl = ScriptApp.getService().getUrl() || '';

  for (let i = 1; i < rows.length; i++) {
    const [, name, email, regionId, regionName, schedule, status] = rows[i];
    if (status !== 'ACTIVE' || !email) continue;
    if (schedule !== 'both' && schedule !== slot) continue;

    const weather = (snap.weather || []).find((w) => w.id === regionId) || (snap.weather && snap.weather[0]);
    const subjectPrefix = slot === 'day' ? '☀ [KSIS Day 07:30]' : '🌙 [KSIS Night 18:00]';
    const subject = `${subjectPrefix} ${name}님의 ${weather ? weather.name : regionName} 맞춤 브리핑 (${snap.dateLabel})`;
    const htmlBody = buildBriefingHtml(name, snap, weather, email, webAppUrl);

    try {
      MailApp.sendEmail({
        to: email,
        subject: subject,
        htmlBody: htmlBody,
        name: 'KSIS Strategic Briefing'
      });
    } catch (err) {
      Logger.log('Send failed for ' + email + ': ' + err);
    }
  }
}

function buildBriefingHtml(name, snap, w, email, webAppUrl) {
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
      return `<div style="padding:10px 12px;margin:6px 0;background:#0b1222;border:1px solid #1e3a5f;border-radius:10px;">
        <div style="font-size:11px;color:#38bdf8;font-weight:bold;">${it.asset || '시장 브리핑'} · ${it.source}</div>
        <div style="margin-top:3px;"><a href="${it.url}" style="color:#f8fafc;font-weight:bold;text-decoration:none;font-size:13px;">${it.title}</a></div>
        ${summary ? `<div style="margin-top:4px;color:#94a3b8;font-size:12px;line-height:1.5;">${summary}</div>` : ''}
      </div>`;
    })
    .join('');

  const newsHtml = sectionLabels
    .map(([key, label]) => {
      const raw = (snap.news && snap.news[key]) || [];
      const articles = raw.filter((x) => x.type !== 'video').slice(0, 6);
      if (articles.length === 0) return '';
      const li = articles
        .map((n) => `<li style="margin:6px 0;"><a href="${n.url}" style="color:#7dd3fc;text-decoration:none;">${n.title}</a> <span style="color:#64748b;font-size:12px;">(${n.source})</span></li>`)
        .join('');
      return `<h3 style="color:#38bdf8;font-size:14px;margin:18px 0 6px;">▸ ${label}</h3><ul style="padding-left:18px;margin:0;color:#cbd5e1;font-size:13px;line-height:1.6;">${li}</ul>`;
    })
    .join('');

  const weatherHtml = w
    ? `<div style="background:#0f172a;border:1px solid #1e3a5f;border-radius:12px;padding:14px 16px;margin:14px 0;">
         <div style="color:#7dd3fc;font-size:12px;font-weight:bold;">01 // 기상 현황 · 대한민국 ${w.name}</div>
         <div style="color:#ffffff;font-size:20px;font-weight:bold;margin-top:4px;">${w.icon} ${w.temp}°C · ${w.condition}</div>
         <div style="color:#94a3b8;font-size:12px;margin-top:4px;">최저 ${w.min}° / 최고 ${w.max}° · 강수확률 ${w.rain}% · 습도 ${w.humidity}%</div>
       </div>`
    : '';

  const unsubLink = webAppUrl
    ? `<a href="${webAppUrl}?unsubscribe=${encodeURIComponent(email)}" style="color:#64748b;">구독 해지하기</a>`
    : '';

  return `
    <div style="max-width:620px;margin:0 auto;background:#050912;color:#f1f5f9;font-family:'Malgun Gothic',sans-serif;padding:24px;border-radius:16px;border:1px solid #1e293b;">
      <div style="font-size:11px;color:#38bdf8;letter-spacing:2px;">KSIS · ORBITAL SITUATION ROOM BRIEFING</div>
      <h2 style="margin:6px 0 4px;color:#ffffff;">${snap.title}</h2>
      <p style="margin:0 0 12px;color:#94a3b8;font-size:13px;">${name}님, 안녕하세요! ${snap.updatedAt} 기준 브리핑 보고서입니다.</p>
      ${weatherHtml}
      <h3 style="color:#38bdf8;font-size:14px;margin:18px 0 8px;">02 // 금융 지표 · 전일 대비</h3>
      <table style="width:100%;border-collapse:collapse;background:#0b1222;border-radius:10px;overflow:hidden;font-size:13px;">
        ${marketRows}
      </table>
      ${issueHtml ? `<h3 style="color:#38bdf8;font-size:14px;margin:18px 0 8px;">▸ 증시 · 환율 · 국제 금 · S&P500 브리핑</h3>${issueHtml}` : ''}
      <h3 style="color:#38bdf8;font-size:14px;margin:20px 0 4px;">03 // 분야별 언론사 브리핑</h3>
      ${newsHtml}
      <div style="margin-top:24px;padding-top:14px;border-top:1px solid #1e293b;text-align:center;font-size:12px;color:#64748b;">
        <a href="${SITE_HOME_URL}" style="display:inline-block;padding:10px 18px;background:#0284c7;color:#ffffff;text-decoration:none;border-radius:8px;font-weight:bold;margin-bottom:10px;">KSIS 관제실 바로 열기</a><br/>
        ${unsubLink}
      </div>
    </div>
  `;
}
