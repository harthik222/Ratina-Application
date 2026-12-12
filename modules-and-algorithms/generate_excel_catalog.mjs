import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(path.join(__dirname, '..', 'security-and-load-testing', 'package.json'));
const ExcelJS = require('exceljs');

const catalog = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'modules-and-algorithms.json'), 'utf8'),
);

function styleHeader(row) {
  row.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  row.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0E7490' } };
}

async function main() {
  const wb = new ExcelJS.Workbook();
  wb.creator = 'RetinaOCT U-Net';
  wb.created = new Date();

  const s1 = wb.addWorksheet('Modules Used');
  s1.columns = [
    { header: 'Category', key: 'category', width: 26 },
    { header: 'Module / Package', key: 'name', width: 28 },
    { header: 'Version', key: 'version', width: 16 },
    { header: 'Purpose', key: 'purpose', width: 54 },
  ];
  styleHeader(s1.getRow(1));

  for (const [category, list] of Object.entries(catalog.modules)) {
    for (const item of list) {
      s1.addRow({ category, ...item });
    }
  }

  const s2 = wb.addWorksheet('Algorithms & Parameters');
  s2.columns = [
    { header: 'Algorithm ID', key: 'id', width: 14 },
    { header: 'Algorithm Name', key: 'name', width: 42 },
    { header: 'Pipeline Stage', key: 'stage', width: 24 },
    { header: 'Source File', key: 'sourceFile', width: 32 },
    { header: 'Formula / Parameters', key: 'details', width: 64 },
  ];
  styleHeader(s2.getRow(1));
  for (const alg of catalog.algorithms) {
    s2.addRow(alg);
  }

  const s3 = wb.addWorksheet('Retinal Layers & Ranges');
  s3.columns = [
    { header: 'Layer ID', key: 'id', width: 14 },
    { header: 'Anatomical Layer', key: 'name', width: 38 },
    { header: 'Normal Range (um)', key: 'range', width: 20 },
    { header: 'Color Hex', key: 'color', width: 14 },
    { header: 'Clinical Significance', key: 'note', width: 54 },
  ];
  styleHeader(s3.getRow(1));
  [
    { id: 'RNFL', name: 'Retinal Nerve Fiber Layer (ILM-RNFL)', range: '26 - 46 um', color: '#ef4444', note: 'Key biomarker for Glaucoma axonal loss.' },
    { id: 'GCL_IPL', name: 'Ganglion Cell + Inner Plexiform', range: '52 - 84 um', color: '#f59e0b', note: 'Early thinning indicates glaucomatous or neuro-retinal stress.' },
    { id: 'INL', name: 'Inner Nuclear Layer', range: '30 - 48 um', color: '#22c55e', note: 'Swelling/cysts often appear in Diabetic Macular Edema.' },
    { id: 'OPL_ONL', name: 'Outer Plexiform & Nuclear Layer', range: '64 - 102 um', color: '#06b6d4', note: 'Photoreceptor nuclei; distorted by intraretinal fluid.' },
    { id: 'IS_OS', name: 'Photoreceptor IS/OS Junction', range: '22 - 38 um', color: '#6366f1', note: 'Ellipsoid zone integrity reflects visual acuity potential.' },
    { id: 'RPE', name: 'Retinal Pigment Epithelium', range: '20 - 36 um', color: '#ec4899', note: 'Drusen elevation & disruption signal AMD progression.' },
  ].forEach((r) => s3.addRow(r));

  const outPath = path.join(__dirname, 'Modules_And_Algorithms_Report.xlsx');
  await wb.xlsx.writeFile(outPath);
  console.log('GENERATED_EXCEL=' + outPath);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
