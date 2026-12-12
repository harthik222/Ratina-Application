const { By } = require('selenium-webdriver');
const { BasePage } = require('./BasePage');

class LandingPage extends BasePage {
  async waitLoaded() {
    await this.waitVisible(By.xpath('//h1'));
  }

  async getHeadlineText() {
    const h1 = await this.waitVisible(By.xpath('//h1'));
    return h1.getText();
  }

  async switchLanguage(langCode) {
    const sel = await this.waitVisible(By.css('select[aria-label="Language"]'));
    const opt = await sel.findElement(By.css(`option[value="${langCode}"]`));
    await opt.click();
  }

  async toggleTheme() {
    const btn = await this.waitVisible(By.css('button[aria-label="Toggle theme"]'));
    await btn.click();
  }

  async getResolvedTheme() {
    return this.driver.executeScript('return document.documentElement.getAttribute("data-theme")');
  }

  async clickLaunchDemo() {
    await this.clickByText('button', 'Launch Demo Workspace');
  }

  async clickSignIn() {
    await this.clickByText('button', 'Sign In');
  }

  async clickCreateAccount() {
    await this.clickByText('button', 'Create Account');
  }
}

module.exports = { LandingPage };
