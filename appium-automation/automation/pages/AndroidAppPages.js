class AndroidBasePage {
  constructor(driver) {
    this.driver = driver;
  }

  async waitForReady(timeoutMs = 20000) {
    await this.driver.waitUntil(
      async () => (await this.driver.execute(() => document.readyState)) === 'complete',
      { timeout: timeoutMs, timeoutMsg: 'Android WebView did not reach readyState=complete' },
    );
  }

  async clickButtonContaining(text) {
    const btn = await this.driver.$(`//button[contains(normalize-space(.), "${text}")]`);
    await btn.waitForDisplayed({ timeout: 15000 });
    await btn.scrollIntoView();
    await btn.click();
  }

  async getBodyText() {
    return this.driver.execute(() => (document.body ? document.body.innerText : ''));
  }
}

class AndroidAppPages extends AndroidBasePage {
  async waitForLanding() {
    await this.waitForReady();
    const h1 = await this.driver.$('h1');
    await h1.waitForDisplayed({ timeout: 15000 });
    return h1.getText();
  }

  async launchDemo() {
    await this.clickButtonContaining('Launch Demo Workspace');
    const welcome = await this.driver.$('//h2[contains(., "Welcome")]');
    await welcome.waitForDisplayed({ timeout: 15000 });
  }

  async openMobileTab(shortLabel) {
    const tab = await this.driver.$(`//nav//button[contains(normalize-space(.), "${shortLabel}")]`);
    await tab.waitForDisplayed({ timeout: 10000 });
    await tab.click();
  }

  async runOctSegmentation() {
    await this.openMobileTab('Studio');
    await this.clickButtonContaining('Run Enhanced U-Net Segmentation');
    const reportHeader = await this.driver.$(
      '//h2[contains(., "OCT Retinal Layer Segmentation Report")]',
    );
    await reportHeader.waitForDisplayed({ timeout: 20000 });
  }

  async toggleThemeFromSettings() {
    await this.openMobileTab('Settings');
    await this.clickButtonContaining('Light Clinical');
    return this.driver.execute(() => document.documentElement.getAttribute('data-theme'));
  }
}

module.exports = { AndroidBasePage, AndroidAppPages };
