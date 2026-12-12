const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

function styleHeader(row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF047857' } };
}

async function generateAppiumExcelReports(results, excelDir) {
  fs.mkdirSync(excelDir, { recursive: true });

  const passed = results.filter((r) => r.status === 'PASS');
  const failed = results.filter((r) => r.status === 'FAIL');
  const skipped = results.filter((r) => r.status === 'SKIPPED');
  const total = results.length;
  const passPct = total ? ((passed.length / total) * 100).toFixed(2) : '0.00';

  const wb = new ExcelJS.Workbook();
  wb.creator = 'RetinaOCT Appium Automation';
  wb.created = new Date();

  const cols = [
    { header: 'Test ID', key: 'testId', width: 22 },
    { header: 'Module', key: 'module', width: 24 },
    { header: 'Test Name', key: 'testName', width: 56 },
    { header: 'Priority', key: 'priority', width: 12 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Execution Time (ms)', key: 'durationMs', width: 20 },
    { header: 'Actual Result', key: 'actualResult', width: 52 },
  ];

  // Sheet 1: Executed Test Cases
  const s1 = wb.addWorksheet('Executed Test Cases');
  s1.columns = cols;
  styleHeader(s1.getRow(1));
  results.forEach((r) => s1.addRow(r));

  // Sheet 2: Passed Tests
  const s2 = wb.addWorksheet('Passed Tests');
  s2.columns = cols.map((c) => ({ ...c }));
  styleHeader(s2.getRow(1));
  passed.forEach((r) => s2.addRow(r));

  // Sheet 3: Failed Tests
  const s3 = wb.addWorksheet('Failed Tests');
  s3.columns = [
    ...cols.map((c) => ({ ...c })),
    { header: 'Failure Reason', key: 'failureReason', width: 48 },
    { header: 'Screenshot', key: 'screenshotPath', width: 42 },
  ];
  styleHeader(s3.getRow(1));
  failed.forEach((r) => s3.addRow(r));

  // Sheet 4: Skipped Tests
  const s4 = wb.addWorksheet('Skipped Tests');
  s4.columns = cols.map((c) => ({ ...c }));
  styleHeader(s4.getRow(1));
  skipped.forEach((r) => s4.addRow(r));

  // Sheet 5: Execution Metrics
  const s5 = wb.addWorksheet('Execution Metrics');
  s5.columns = [
    { header: 'Metric', key: 'metric', width: 32 },
    { header: 'Value', key: 'value', width: 28 },
  ];
  styleHeader(s5.getRow(1));
  [
    { metric: 'Total Test Cases', value: total },
    { metric: 'Executed', value: total - skipped.length },
    { metric: 'Passed', value: passed.length },
    { metric: 'Failed', value: failed.length },
    { metric: 'Skipped', value: skipped.length },
    { metric: 'Pass Percentage', value: `${passPct}%` },
    { metric: 'Fail Percentage', value: `${(100 - Number(passPct)).toFixed(2)}%` },
  ].forEach((m) => s5.addRow(m));

  // Sheet 6: Defect Summary
  const s6 = wb.addWorksheet('Defect Summary');
  s6.columns = [
    { header: 'Test ID', key: 'testId', width: 22 },
    { header: 'Module', key: 'module', width: 24 },
    { header: 'Priority', key: 'priority', width: 12 },
    { header: 'Failure Reason', key: 'failureReason', width: 60 },
  ];
  styleHeader(s6.getRow(1));
  failed.forEach((f) => s6.addRow(f));

  // Sheet 7: Pass Rate Summary
  const s7 = wb.addWorksheet('Pass Rate Summary');
  s7.columns = [
    { header: 'Module', key: 'module', width: 26 },
    { header: 'Total', key: 'total', width: 12 },
    { header: 'Passed', key: 'passed', width: 12 },
    { header: 'Failed', key: 'failed', width: 12 },
    { header: 'Pass Rate (%)', key: 'passRate', width: 16 },
  ];
  styleHeader(s7.getRow(1));
  for (const mod of [...new Set(results.map((r) => r.module))]) {
    const rows = results.filter((r) => r.module === mod);
    const p = rows.filter((r) => r.status === 'PASS').length;
    s7.addRow({
      module: mod,
      total: rows.length,
      passed: p,
      failed: rows.length - p,
      passRate: ((p / rows.length) * 100).toFixed(2),
    });
  }

  await wb.xlsx.writeFile(path.join(excelDir, 'Automation_Test_Report.xlsx'));

  const writeSimple = async (fileName, sheetName, columns, rows) => {
    const w = new ExcelJS.Workbook();
    const ws = w.addWorksheet(sheetName);
    ws.columns = columns.map((c) => ({ ...c }));
    styleHeader(ws.getRow(1));
    rows.forEach((r) => ws.addRow(r));
    await w.xlsx.writeFile(path.join(excelDir, fileName));
  };

  await writeSimple('Passed_Test_Cases.xlsx', 'Passed', s2.columns, passed);
  await writeSimple('Failed_Test_Cases.xlsx', 'Failed', s3.columns, failed);
  await writeSimple(
    'Execution_Summary.xlsx',
    'Pass Rate Summary',
    s7.columns,
    s7.getSheetValues().slice(2).filter(Boolean).map((v) => ({
      module: v[1],
      total: v[2],
      passed: v[3],
      failed: v[4],
      passRate: v[5],
    })),
  );
}

module.exports = { generateAppiumExcelReports };
