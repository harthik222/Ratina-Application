const { By } = require('selenium-webdriver');
const { BasePage } = require('./BasePage');

class WorkspacePages extends BasePage {
  async navigateToTab(label) {
    const xpath = `//aside//button[contains(normalize-space(.), "${label}")] | //nav//button[contains(normalize-space(.), "${label}")]`;
    const btn = await this.waitVisible(By.xpath(xpath));
    await btn.click();
  }

  async waitDashboardLoaded() {
    await this.waitVisible(By.xpath('//h2[contains(., "Welcome")]'));
  }

  async runPresetSegmentation(presetLabel = 'Diabetic Retinopathy') {
    await this.clickByText('button', presetLabel);
  }

  async runFullSegmentation() {
    await this.clickByText('button', 'Run Enhanced U-Net Segmentation');
  }

  async saveScanToDb() {
    await this.clickByText('button', 'Save to Shared DB');
  }

  async registerPatient({ fullName, age = '58', notes = 'Selenium E2E test patient' }) {
    await this.clickByText('button', 'Register Patient');
    const nameInput = await this.waitVisible(By.css('input[placeholder*="Karthik"]'));
    await nameInput.clear();
    await nameInput.sendKeys(fullName);

    const ageInput = await this.waitVisible(By.css('input[type="number"]'));
    await ageInput.clear();
    await ageInput.sendKeys(String(age));

    const notesInput = await this.waitVisible(By.css('input[placeholder*="Optional OCT"]'));
    await notesInput.clear();
    await notesInput.sendKeys(notes);

    await this.clickByText('button', 'Save Patient');
  }

  async filterArchive(platformFilter) {
    await this.clickByText('button', platformFilter);
  }
}

module.exports = { WorkspacePages };
