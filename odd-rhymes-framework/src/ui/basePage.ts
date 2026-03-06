import { BrowserDriver } from './browserDriver';
import { ElementLocator } from '../types';
import { logger } from '../utils/logger';

export abstract class BasePage {
  protected readonly browser: BrowserDriver;
  protected abstract readonly path: string;
  protected abstract readonly pageTitle: string;

  constructor(browser: BrowserDriver) {
    this.browser = browser;
  }

  async open(): Promise<this> {
    await this.browser.navigateTo(this.path);
    logger.info(`Opened page: ${this.pageTitle} (${this.path})`);
    return this;
  }

  async getTitle(): Promise<string> {
    return this.browser.getTitle();
  }

  async getCurrentUrl(): Promise<string> {
    return this.browser.getCurrentUrl();
  }

  async isLoaded(): Promise<boolean> {
    const title = await this.getTitle();
    return title.toLowerCase().includes(this.pageTitle.toLowerCase());
  }

  protected async click(locator: ElementLocator): Promise<void> {
    await this.browser.click(locator);
  }

  protected async type(locator: ElementLocator, text: string): Promise<void> {
    await this.browser.type(locator, text);
  }

  protected async getText(locator: ElementLocator): Promise<string> {
    return this.browser.getText(locator);
  }

  protected async waitFor(locator: ElementLocator, timeoutMs?: number): Promise<void> {
    await this.browser.waitForElementVisible(locator, timeoutMs);
  }

  protected async isPresent(locator: ElementLocator): Promise<boolean> {
    return this.browser.isElementPresent(locator);
  }

  async takeScreenshot(): Promise<string> {
    return this.browser.takeScreenshot();
  }
}
