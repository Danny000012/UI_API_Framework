import {
  Builder,
  WebDriver,
  By,
  until,
  WebElement,
  ThenableWebDriver,
} from 'selenium-webdriver';
import { Options as ChromeOptions } from 'selenium-webdriver/chrome';
import { Options as FirefoxOptions } from 'selenium-webdriver/firefox';
import { config } from '../config/environment';
import { logger } from '../utils/logger';
import { ElementLocator } from '../types';

export class BrowserDriver {
  private driver!: WebDriver;

  async init(): Promise<void> {
    logger.info(`Initialising ${config.ui.browser} (headless: ${config.ui.headless})`);

    let builder: ThenableWebDriver;

    switch (config.ui.browser) {
      case 'firefox': {
        const ffOptions = new FirefoxOptions();
        if (config.ui.headless) ffOptions.addArguments('--headless');
        builder = new Builder().forBrowser('firefox').setFirefoxOptions(ffOptions).build();
        break;
      }
      default: {
        const chromeOptions = new ChromeOptions();
        if (config.ui.headless) {
          chromeOptions.addArguments(
            '--headless=new',
            '--no-sandbox',
            '--disable-dev-shm-usage',
            '--disable-gpu',
            '--window-size=1920,1080'
          );
        }
        builder = new Builder().forBrowser('chrome').setChromeOptions(chromeOptions).build();
      }
    }

    this.driver = await builder;
    await this.driver.manage().setTimeouts({
      implicit: config.ui.implicitWait,
      pageLoad: config.ui.pageLoadTimeout,
    });
    await this.driver.manage().window().maximize();
    logger.info('Browser initialised successfully');
  }

  async quit(): Promise<void> {
    if (this.driver) {
      await this.driver.quit();
      logger.info('Browser closed');
    }
  }

  // ── Navigation ─────────────────────────────────────────────

  async navigateTo(path = ''): Promise<void> {
    const url = `${config.ui.baseUrl}${path}`;
    logger.info(`Navigating to: ${url}`);
    await this.driver.get(url);
  }

  async getTitle(): Promise<string> {
    return this.driver.getTitle();
  }

  async getCurrentUrl(): Promise<string> {
    return this.driver.getCurrentUrl();
  }

  // ── Element Interaction ────────────────────────────────────

  private resolveLocator(locator: ElementLocator) {
    switch (locator.strategy) {
      case 'id': return By.id(locator.value);
      case 'css': return By.css(locator.value);
      case 'xpath': return By.xpath(locator.value);
      case 'name': return By.name(locator.value);
      case 'className': return By.className(locator.value);
      case 'tagName': return By.tagName(locator.value);
    }
  }

  async findElement(locator: ElementLocator): Promise<WebElement> {
    logger.debug(`Finding element: ${locator.strategy}="${locator.value}"`);
    return this.driver.findElement(this.resolveLocator(locator));
  }

  async findElements(locator: ElementLocator): Promise<WebElement[]> {
    return this.driver.findElements(this.resolveLocator(locator));
  }

  async click(locator: ElementLocator): Promise<void> {
    const el = await this.findElement(locator);
    await el.click();
    logger.debug(`Clicked: ${locator.strategy}="${locator.value}"`);
  }

  async type(locator: ElementLocator, text: string): Promise<void> {
    const el = await this.findElement(locator);
    await el.clear();
    await el.sendKeys(text);
    logger.debug(`Typed "${text}" into: ${locator.value}`);
  }

  async getText(locator: ElementLocator): Promise<string> {
    const el = await this.findElement(locator);
    return el.getText();
  }

  async getAttribute(locator: ElementLocator, attribute: string): Promise<string | null> {
    const el = await this.findElement(locator);
    return el.getAttribute(attribute);
  }

  // ── Waits ──────────────────────────────────────────────────

  async waitForElement(locator: ElementLocator, timeoutMs = 10000): Promise<WebElement> {
    logger.debug(`Waiting for element: ${locator.value} (timeout: ${timeoutMs}ms)`);
    return this.driver.wait(
      until.elementLocated(this.resolveLocator(locator)),
      timeoutMs
    );
  }

  async waitForElementVisible(locator: ElementLocator, timeoutMs = 10000): Promise<void> {
    const el = await this.waitForElement(locator, timeoutMs);
    await this.driver.wait(until.elementIsVisible(el), timeoutMs);
  }

  async waitForUrl(urlFragment: string, timeoutMs = 10000): Promise<void> {
    await this.driver.wait(until.urlContains(urlFragment), timeoutMs);
  }

  async waitForTitle(titleFragment: string, timeoutMs = 10000): Promise<void> {
    await this.driver.wait(until.titleContains(titleFragment), timeoutMs);
  }

  // ── Screenshots ────────────────────────────────────────────

  async takeScreenshot(): Promise<string> {
    return this.driver.takeScreenshot();
  }

  async isElementPresent(locator: ElementLocator): Promise<boolean> {
    const elements = await this.findElements(locator);
    return elements.length > 0;
  }

  getDriver(): WebDriver {
    return this.driver;
  }
}
