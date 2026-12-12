const { By } = require('selenium-webdriver');
const { BasePage } = require('./BasePage');

class AuthPage extends BasePage {
  async fillRegistration({ fullName, email, password, confirmPassword, institution }) {
    const nameInput = await this.waitVisible(By.css('input[placeholder="Dr. Peyala Harthik"]'));
    await nameInput.clear();
    await nameInput.sendKeys(fullName);

    const emailInput = await this.waitVisible(By.css('input[type="email"]'));
    await emailInput.clear();
    await emailInput.sendKeys(email);

    const pwInputs = await this.driver.findElements(By.css('input[type="password"]'));
    if (pwInputs[0]) {
      await pwInputs[0].clear();
      await pwInputs[0].sendKeys(password);
    }
    if (pwInputs[1]) {
      await pwInputs[1].clear();
      await pwInputs[1].sendKeys(confirmPassword ?? password);
    }

    if (institution) {
      const instInputs = await this.driver.findElements(By.css('input[type="text"]'));
      if (instInputs[1]) {
        await instInputs[1].clear();
        await instInputs[1].sendKeys(institution);
      }
    }
  }

  async fillLogin({ email, password }) {
    const emailInput = await this.waitVisible(By.css('input[type="email"]'));
    await emailInput.clear();
    await emailInput.sendKeys(email);

    const pwInput = await this.waitVisible(By.css('input[type="password"]'));
    await pwInput.clear();
    await pwInput.sendKeys(password);
  }

  async submit() {
    const btn = await this.waitVisible(By.css('button[type="submit"]'));
    await btn.click();
  }

  async clickContinueDemo() {
    await this.clickByText('button', 'Continue as Guest');
  }
}

module.exports = { AuthPage };
