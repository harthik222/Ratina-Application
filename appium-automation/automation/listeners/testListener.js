const fs = require('fs');
const path = require('path');

function createAppiumListener(logsDir) {
  fs.mkdirSync(logsDir, { recursive: true });
  const logFile = path.join(logsDir, 'appium-execution.log');
  fs.writeFileSync(logFile, `=== Appium Android E2E Log (${new Date().toISOString()}) ===\n`);

  return {
    logFile,
    onFlowStart: (flow) => {
      const line = `[${new Date().toISOString()}] [START] ${flow}\n`;
      fs.appendFileSync(logFile, line);
      console.log(line.trim());
    },
    onFlowPass: (flow, ms) => {
      const line = `[${new Date().toISOString()}] [PASS] ${flow} (${ms}ms)\n`;
      fs.appendFileSync(logFile, line);
      console.log(line.trim());
    },
    onFlowFail: (flow, err) => {
      const line = `[${new Date().toISOString()}] [FAIL] ${flow}: ${err}\n`;
      fs.appendFileSync(logFile, line);
      console.error(line.trim());
    },
  };
}

module.exports = { createAppiumListener };
