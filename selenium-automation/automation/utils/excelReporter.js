const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');

function styleHeader(row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0E7490' } };
  row.alignment = { vertical: 'middle', horizontal: 'left' };
}

async function generateExcelReports(results, excelDir) {
  fs.mkdirSync(excelDir, { recursive: true });

  const passed = results.filter((r) => r.status === 'PASS');
  const failed = results.filter((r) => r.status === 'FAIL');
  const skipped = results.filter((r) => r.status === 'SKIPPED');

  // 1. Main Automation_Test_Report.xlsx (6 Sheets)
  const wb = new ExcelJS.Workbook();
  wb.creator = 'RetinaOCT Selenium Automation';
  wb.created = new Date();

  const sheet1 = wb.addWorksheet('Executed Test Cases');
  sheet1.columns = [
    { header: 'Test ID', key: 'testId', width: 22 },
    { header: 'Module', key: 'module', width: 24 },
    { header: 'Test Name', key: 'testName', width: 56 },
    { header: 'Status', key: 'status', width: 12 },
    { header: 'Execution Time (ms)', key: 'durationMs', width: 20 },
    { header: 'Priority', key: 'priority', width: 14 },
    { header: 'Actual Result', key: 'actualResult', width: 52 },
  ];
  styleHeader(sheet1.getRow(1));
  results.forEach((r) => sheet1.addRow(r));

  const sheet2 = wb.addWorksheet('Passed Tests');
  sheet2.columns = sheet1.columns.map((c) => ({ ...c }));
  styleHeader(sheet2.getRow(1));
  passed.forEach((r) => sheet2.addRow(r));

  const sheet3 = wb.addWorksheet('Failed Tests');
  sheet3.columns = [
    ...sheet1.columns.map((c) => ({ ...c })),
    { header: 'Failure Reason', key: 'failureReason', width: 48 },
    { header: 'Screenshot', key: 'screenshotPath', width: 42 },
  ];
  styleHeader(sheet3.getRow(1));
  failed.forEach((r) => sheet3.addRow(r));

  const sheet4 = wb.addWorksheet('Skipped Tests');
  sheet4.columns = sheet1.columns.map((c) => ({ ...c }));
  styleHeader(sheet4.getRow(1));
  skipped.forEach((r) => sheet4.addRow(r));

  const sheet5 = wb.addWorksheet('Execution Metrics');
  sheet5.columns = [
    { header: 'Metric', key: 'metric', width: 32 },
    { header: 'Value', key: 'value', width: 28 },
  ];
  styleHeader(sheet5.getRow(1));
  const total = results.length;
  const passPct = total ? ((passed.length / total) * 100).toFixed(2) : '0.00';
  const totalMs = results.reduce((s, r) => s + r.durationMs, 0);
  [
    { metric: 'Total Test Cases', value: total },
    { metric: 'Passed', value: passed.length },
    { metric: 'Failed', value: failed.length },
    { metric: 'Skipped', value: skipped.length },
    { metric: 'Pass Percentage', value: `${passPct}%` },
    { metric: 'Total Execution Duration (ms)', value: totalMs },
  ].forEach((m) => sheet5.addRow(m));

  const sheet6 = wb.addWorksheet('Defect Summary');
  sheet6.columns = [
    { header: 'Module', key: 'module', width: 28 },
    { header: 'Total', key: 'total', width: 12 },
    { header: 'Passed', key: 'passed', width: 12 },
    { header: 'Failed', key: 'failed', width: 12 },
    { header: 'Pass Rate (%)', key: 'passRate', width: 16 },
  ];
  styleHeader(sheet6.getRow(1));

  const modules = [...new Set(results.map((r) => r.module))];
  for (const mod of modules) {
    const modRows = results.filter((r) => r.module === mod);
    const modPass = modRows.filter((r) => r.status === 'PASS').length;
    const modFail = modRows.filter((r) => r.status === 'FAIL').length;
    sheet6.addRow({
      module: mod,
      total: modRows.length,
      passed: modPass,
      failed: modFail,
      passRate: ((modPass / modRows.length) * 100).toFixed(2),
    });
  }

  await wb.xlsx.writeFile(path.join(excelDir, 'Automation_Test_Report.xlsx'));

  // 2. Passed_Test_Cases.xlsx
  const wbPass = new ExcelJS.Workbook();
  const wsPass = wbPass.addWorksheet('Passed Test Cases');
  wsPass.columns = sheet2.columns.map((c) => ({ ...c }));
  styleHeader(wsPass.getRow(1));
  passed.forEach((r) => wsPass.addRow(r));
  await wbPass.xlsx.writeFile(path.join(excelDir, 'Passed_Test_Cases.xlsx'));

  // 3. Failed_Test_Cases.xlsx
  const wbFail = new ExcelJS.Workbook();
  const wsFail = wbFail.addWorksheet('Failed Test Cases');
  wsFail.columns = sheet3.columns.map((c) => ({ ...c }));
  styleHeader(wsFail.getRow(1));
  failed.forEach((r) => wsFail.addRow(r));
  await wbFail.xlsx.writeFile(path.join(excelDir, 'Failed_Test_Cases.xlsx'));

  // 4. Summary_Report.xlsx
  const wbSum = new ExcelJS.Workbook();
  const wsSum = wbSum.addWorksheet('Summary');
  wsSum.columns = sheet5.columns.map((c) => ({ ...c }));
  styleHeader(wsSum.getRow(1));
  sheet5.eachRow((row, idx) => {
    if (idx > 1) wsSum.addRow({ metric: row.getCell(1).value, value: row.getCell(2).value });
  });
  await wbSum.xlsx.writeFile(path.join(excelDir, 'Summary_Report.xlsx'));
}

module.exports = { generateExcelReports };
