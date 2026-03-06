import { BasePage } from './basePage';
import { BrowserDriver } from './browserDriver';
import { ElementLocator } from '../types';

const locators = {
  usernameInput: { strategy: 'id', value: 'username' } as ElementLocator,
  passwordInput: { strategy: 'id', value: 'password' } as ElementLocator,
  loginButton: { strategy: 'css', value: 'button[type="submit"]' } as ElementLocator,
  flashMessage: { strategy: 'id', value: 'flash' } as ElementLocator,
  logoutButton: { strategy: 'css', value: 'a[href="/logout"]' } as ElementLocator,
  secureAreaHeading: { strategy: 'css', value: 'h2' } as ElementLocator,
};

export class LoginPage extends BasePage {
  protected readonly path = '/login';
  protected readonly pageTitle = 'Login Page';

  constructor(browser: BrowserDriver) {
    super(browser);
  }

  async enterUsername(username: string): Promise<this> {
    await this.type(locators.usernameInput, username);
    return this;
  }

  async enterPassword(password: string): Promise<this> {
    await this.type(locators.passwordInput, password);
    return this;
  }

  async clickLogin(): Promise<this> {
    await this.click(locators.loginButton);
    return this;
  }

  async login(username: string, password: string): Promise<this> {
    await this.enterUsername(username);
    await this.enterPassword(password);
    await this.clickLogin();
    return this;
  }

  async getFlashMessage(): Promise<string> {
    await this.waitFor(locators.flashMessage);
    return this.getText(locators.flashMessage);
  }

  async isLoginSuccessful(): Promise<boolean> {
    const url = await this.getCurrentUrl();
    return url.includes('/secure');
  }

  async isLogoutButtonVisible(): Promise<boolean> {
    return this.isPresent(locators.logoutButton);
  }

  async logout(): Promise<void> {
    await this.click(locators.logoutButton);
  }

  async getSecureAreaHeading(): Promise<string> {
    return this.getText(locators.secureAreaHeading);
  }
}
