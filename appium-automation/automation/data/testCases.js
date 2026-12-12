const ANDROID_CATEGORIES = [
  { module: 'Authentication', prefix: 'AUTH', count: 40, flow: 'android_auth', priority: 'Critical' },
  { module: 'Authorization', prefix: 'AUTHZ', count: 30, flow: 'android_authz', priority: 'High' },
  { module: 'Registration', prefix: 'REGIS', count: 20, flow: 'android_register', priority: 'High' },
  { module: 'Profile Management', prefix: 'PROF', count: 20, flow: 'android_profile', priority: 'Medium' },
  { module: 'Navigation', prefix: 'NAV', count: 30, flow: 'android_nav', priority: 'High' },
  { module: 'Dashboard', prefix: 'DASH', count: 20, flow: 'android_dashboard', priority: 'High' },
  { module: 'Forms', prefix: 'FORM', count: 40, flow: 'android_forms', priority: 'High' },
  { module: 'CRUD Operations', prefix: 'CRUD', count: 40, flow: 'android_crud', priority: 'Critical' },
  { module: 'Search', prefix: 'SRCH', count: 20, flow: 'android_search', priority: 'Medium' },
  { module: 'Filters', prefix: 'FILT', count: 20, flow: 'android_filters', priority: 'Medium' },
  { module: 'Input Validation', prefix: 'VAL', count: 40, flow: 'android_validation', priority: 'High' },
  { module: 'Error Handling', prefix: 'ERR', count: 20, flow: 'android_errors', priority: 'Medium' },
  { module: 'Session Management', prefix: 'SESS', count: 20, flow: 'android_session', priority: 'High' },
  { module: 'Notifications', prefix: 'NOTIF', count: 20, flow: 'android_notifications', priority: 'Low' },
  { module: 'File Upload', prefix: 'FILE', count: 20, flow: 'android_oct_studio', priority: 'High' },
  { module: 'Offline Handling', prefix: 'OFF', count: 10, flow: 'android_offline', priority: 'Medium' },
  { module: 'Accessibility', prefix: 'A11Y', count: 20, flow: 'android_a11y', priority: 'Medium' },
  { module: 'Responsive UI', prefix: 'RESP', count: 10, flow: 'android_responsive', priority: 'Medium' },
  { module: 'Performance Smoke Tests', prefix: 'PERF', count: 20, flow: 'android_perf', priority: 'High' },
  { module: 'Regression Suite', prefix: 'REG', count: 50, flow: 'android_reports', priority: 'Critical' },
];

const DESCRIPTIONS = {
  android_auth: 'Verify Android Login screen, Firebase/Local auth, and Demo entry',
  android_authz: 'Verify Android workspace access guard and Sign Out return flow',
  android_register: 'Verify Android account Registration form and validation',
  android_profile: 'Verify clinician profile display and language/theme persistence',
  android_nav: 'Verify Android bottom navigation bar across all 7 tabs',
  android_dashboard: 'Verify Android Dashboard KPI cards and Android/Web scan counts',
  android_forms: 'Verify Android Patient registration and Settings Firebase config forms',
  android_crud: 'Verify creating patients, saving OCT scans, and deleting archive items',
  android_search: 'Verify locating patient and scan records in Android Registry/Archive',
  android_filters: 'Verify Scan Archive All / WEB / ANDROID platform filters on Android',
  android_validation: 'Verify password length, required email, and slider bounds validation',
  android_errors: 'Verify graceful offline fallback and zero uncaught WebView crashes',
  android_session: 'Verify user session restoration across Android app relaunch',
  android_notifications: 'Verify inline save confirmation banners and status badges',
  android_oct_studio: 'Verify OCT B-scan preset loading, Camera/Gallery hooks & U-Net run',
  android_offline: 'Verify Local Device Cache mode works offline without Firebase network',
  android_a11y: 'Verify Android touch targets, accessible labels, and contrast in Light/Dark',
  android_responsive: 'Verify safe-area insets and zero horizontal overflow on mobile viewport',
  android_perf: 'Verify Capacitor startup, WebView attach, and U-Net inference latency',
  android_reports: 'Verify post-analysis Clinical Report view, 6-layer table & JSON export',
};

function generateAppiumTestCases() {
  const cases = [];
  for (const cat of ANDROID_CATEGORIES) {
    const desc = DESCRIPTIONS[cat.flow];
    for (let i = 1; i <= cat.count; i++) {
      const id = `TC_AND_${cat.prefix}_${String(i).padStart(3, '0')}`;
      cases.push({
        testId: id,
        module: cat.module,
        flow: cat.flow,
        testName: `${desc} [Case #${i}]`,
        priority: cat.priority,
        preconditions: 'Android Emulator booted, APK installed, Appium Server healthy on :4723',
        testSteps: `1. Launch com.example.retina_system/.MainActivity\n2. Switch to Capacitor WebView\n3. Execute ${cat.module} flow (${cat.flow})\n4. Assert expected Android UI & state`,
        testData: `platform=android, caseIndex=${i}`,
        expectedResult: `${desc} completes cleanly on Android`,
      });
    }
  }
  return cases;
}

module.exports = { generateAppiumTestCases, ANDROID_CATEGORIES };
