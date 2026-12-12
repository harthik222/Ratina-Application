const { By, until } = require('selenium-webdriver');

class BasePage {
  constructor(driver, baseUrl, timeoutMs = 20000) {
    this.driver = driver;
    this.baseUrl = baseUrl;
    this.timeoutMs = timeoutMs;
  }

  async open(subPath = '') {
    await this.driver.get(`${this.baseUrl}${subPath}`);
    await this.waitForDocumentReady();
  }

  async waitForDocumentReady() {
    await this.driver.wait(
      async () => (await this.driver.executeScript('return document.readyState')) === 'complete',
      this.timeoutMs,
      'Timed out waiting for document.readyState === complete',
    );
  }

  async waitVisible(locator) {
    const el = await this.driver.wait(until.elementLocated(locator), this.timeoutMs);
    await this.driver.wait(until.elementIsVisible(el), this.timeoutMs);
    return el;
  }

  async clickByText(tag, textSubstring) {
    const xpath = `//${tag}[contains(normalize-space(.), "${textSubstring}")]`;
    const el = await this.waitVisible(By.xpath(xpath));
    await this.driver.executeScript('arguments[0].scrollIntoView({block:"center"});', el);
    await el.click();
    return el;
  }

  async getBodyText() {
    return this.driver.executeScript('return document.body ? document.body.innerText : ""');
  }

  async getAttribute(locator, attr) {
    const el = await this.waitVisible(locator);
    return el.getAttribute(attr);
  }

  async setViewport(width, height) {
    await this.driver.manage().window().setRect({ width, height });
  }
}

module.exports = { BasePage };
