const CATEGORY_SPECS = [
  { module: 'Authentication', prefix: 'AUTH', count: 40, flow: 'auth_login', priority: 'High' },
  { module: 'Authorization', prefix: 'AUTHZ', count: 40, flow: 'auth_guard', priority: 'High' },
  { module: 'Navigation', prefix: 'NAV', count: 30, flow: 'navigation', priority: 'High' },
  { module: 'UI Validation', prefix: 'UI', count: 50, flow: 'landing_ui', priority: 'Medium' },
  { module: 'Forms', prefix: 'FORM', count: 50, flow: 'forms_patient', priority: 'High' },
  { module: 'CRUD Operations', prefix: 'CRUD', count: 50, flow: 'crud_scans', priority: 'Critical' },
  { module: 'Input Validation', prefix: 'VAL', count: 40, flow: 'validation', priority: 'High' },
  { module: 'Error Handling', prefix: 'ERR', count: 20, flow: 'error_handling', priority: 'Medium' },
  { module: 'Session Management', prefix: 'SESS', count: 20, flow: 'session', priority: 'High' },
  { module: 'File Upload', prefix: 'FILE', count: 20, flow: 'oct_studio', priority: 'High' },
  { module: 'Accessibility', prefix: 'A11Y', count: 20, flow: 'accessibility', priority: 'Medium' },
  { module: 'Responsive Design', prefix: 'RESP', count: 20, flow: 'responsive', priority: 'Medium' },
  { module: 'Performance Smoke Tests', prefix: 'PERF', count: 20, flow: 'performance', priority: 'High' },
  { module: 'Regression', prefix: 'REG', count: 50, flow: 'regression_reports', priority: 'Critical' },
];

const SCENARIO_TEMPLATES = {
  auth_login: [
    'Verify Login form renders email and password fields',
    'Verify Sign In button state and submission',
    'Verify invalid credentials validation message',
    'Verify Demo Guest workspace login flow',
  ],
  auth_guard: [
    'Verify workspace routes require active session or demo entry',
    'Verify Sign Out returns user cleanly to Landing page',
    'Verify role badge displays clinician role after sign in',
    'Verify session switch between Login and Register tabs',
  ],
  navigation: [
    'Verify Dashboard tab navigation renders KPI cards',
    'Verify OCT Studio tab navigation renders acquisition panel',
    'Verify Reports tab navigation renders diagnostic report',
    'Verify Patients, Archive, Benchmarks, and Settings navigation',
  ],
  landing_ui: [
    'Verify hero headline and SIMATS Engineering badge render',
    'Verify 6 retinal layer legend chips display accurate colors',
    'Verify Dark and Light Clinical theme toggle updates DOM',
    'Verify multilingual selector translates UI strings dynamically',
  ],
  forms_patient: [
    'Verify Patient registration form opens and accepts inputs',
    'Verify age numeric bounds and sex selector options',
    'Verify primary condition and target eye OD/OS/OU selection',
    'Verify Settings Firebase configuration inputs accept values',
  ],
  crud_scans: [
    'Verify creating a patient record updates shared registry list',
    'Verify running U-Net segmentation produces 4 visual outputs',
    'Verify saving OCT scan persists record to Scan Archive',
    'Verify deleting OCT scan removes record from Scan Archive',
  ],
  validation: [
    'Verify registration rejects password shorter than 6 chars',
    'Verify registration rejects mismatched confirm password',
    'Verify required email field blocks empty login submission',
    'Verify speckle strength range slider clamps between 0.1 and 1.0',
  ],
  error_handling: [
    'Verify Firebase offline cache fallback handles missing cloud keys',
    'Verify Python U-Net endpoint fallback uses built-in JS engine',
    'Verify empty scan archive renders friendly placeholder message',
    'Verify zero uncaught page errors during route transitions',
  ],
  session: [
    'Verify active demo session persists across tab switches',
    'Verify language preference persists in localStorage',
    'Verify theme preference persists across page reload',
    'Verify Sign Out clears active user session cleanly',
  ],
  oct_studio: [
    'Verify Healthy Macula preset generates OCT B-scan and segments',
    'Verify Diabetic Retinopathy preset detects edema thickening',
    'Verify AMD Drusen preset segments RPE undulation',
    'Verify Glaucoma preset detects RNFL thinning',
  ],
  accessibility: [
    'Verify main heading hierarchy (h1/h2) and semantic landmarks',
    'Verify interactive buttons have accessible text or aria-label',
    'Verify form inputs have visible labels and focus states',
    'Verify images in OCT viewer include descriptive alt text',
  ],
  responsive: [
    'Verify mobile viewport (390x844) displays bottom tab navigation',
    'Verify tablet viewport (768x1024) renders multi-column cards',
    'Verify desktop viewport (1440x900) displays left sidebar rail',
    'Verify horizontal overflow does not break layout on mobile',
  ],
  performance: [
    'Verify initial Landing page load completes under threshold',
    'Verify DOM interactive and first paint timing metrics',
    'Verify client-side OCT U-Net segmentation executes under 1s',
    'Verify tab switching transitions complete without frame stall',
  ],
  regression_reports: [
    'Verify Clinical Report view opens automatically after analysis',
    'Verify 6-layer thickness diagnostic table displays µm ranges',
    'Verify U-Net Dice, IoU, Accuracy, Precision, Recall, F1 display',
    'Verify Print/PDF and JSON Export buttons render on Reports view',
  ],
};

function generateSeleniumTestCases() {
  const cases = [];
  for (const spec of CATEGORY_SPECS) {
    const templates = SCENARIO_TEMPLATES[spec.flow];
    for (let i = 1; i <= spec.count; i++) {
      const idNum = String(i).padStart(3, '0');
      const tpl = templates[(i - 1) % templates.length];
      cases.push({
        testId: `TC_SEL_${spec.prefix}_${idNum}`,
        module: spec.module,
        flow: spec.flow,
        testName: `${tpl} [Case #${i}]`,
        priority: spec.priority,
        preconditions: 'Live GitHub Pages deployment accessible at BASE_URL',
        testSteps: `1. Open BASE_URL\n2. Execute ${spec.module} flow (${spec.flow})\n3. Assert expected DOM & metric state`,
        expectedResult: `${tpl} succeeds without console or assertion errors`,
      });
    }
  }
  return cases;
}

module.exports = { generateSeleniumTestCases, CATEGORY_SPECS };
