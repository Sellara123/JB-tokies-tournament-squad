// Statistik Google Analytics untuk panel admin. Aktifkan Services > "Google Analytics Data API".
const GA_PROPERTY = 'ISI_PROPERTY_ID';   // angka, dari Admin > Property settings
const FB_PROJECT = 'jb-tokies-squad-tour-2027';
function gaStats_(idToken) {
  // Firestore memvalidasi token; dokumen admins hanya terbaca oleh admin itu sendiri.
  const part = idToken.split('.')[1];
  const email = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(part + '==='.slice((part.length + 3) % 4))).getDataAsString()).email.toLowerCase();
  const res = UrlFetchApp.fetch('https://firestore.googleapis.com/v1/projects/' + FB_PROJECT + '/databases/(default)/documents/admins/' + encodeURIComponent(email), { headers: { Authorization: 'Bearer ' + idToken }, muteHttpExceptions: true });
  if (res.getResponseCode() !== 200) return { ok: false, error: 'Bukan admin.' };
  const run = (dim, metrics, days) => (AnalyticsData.Properties.runReport({ dateRanges: [{ startDate: days, endDate: 'today' }], dimensions: dim ? [{ name: dim }] : [], metrics: metrics.map(n => ({ name: n })), limit: 30 }, 'properties/' + GA_PROPERTY).rows || [])
    .map(r => [r.dimensionValues ? r.dimensionValues[0].value : ''].concat(r.metricValues.map(v => v.value)));
  const M = ['activeUsers', 'sessions', 'screenPageViews'];
  return { ok: true, today: run(null, M, 'today'), month: run(null, M, '30daysAgo'), countries: run('country', ['activeUsers'], '30daysAgo'), pages: run('pagePath', ['screenPageViews'], '30daysAgo') };
}
