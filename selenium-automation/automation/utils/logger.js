const fs = require('fs');
const path = require('path');

function createLogger(logsDir, fileName = 'selenium-execution.log') {
  fs.mkdirSync(logsDir, { recursive: true });
  const logFile = path.join(logsDir, fileName);
  fs.writeFileSync(logFile, `=== Selenium E2E Execution Log (${new Date().toISOString()}) ===\n`);

  function write(level, message) {
    const line = `[${new Date().toISOString()}] [${level}] ${message}\n`;
    fs.appendFileSync(logFile, line);
    if (level === 'ERROR') {
      console.error(line.trim());
    } else {
      console.log(line.trim());
    }
  }

  return {
    logFile,
    info: (msg) => write('INFO', msg),
    warn: (msg) => write('WARN', msg),
    error: (msg) => write('ERROR', msg),
  };
}

module.exports = { createLogger };
