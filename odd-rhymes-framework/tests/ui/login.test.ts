import { BrowserDriver } from '../../src/ui/browserDriver';
import { LoginPage } from '../../src/ui/pages/loginPage';

/**
 * NOTE: These tests require Chrome/ChromeDriver installed.
 * Set HEADLESS=true in .env to run without a visible browser.
 * Run with: npm run test:ui
 */
describe('Login Page — UI Tests @smoke @ui', () => {
  let browser: BrowserDriver;
  let loginPage: LoginPage;

  beforeEach(async () => {
    browser = new BrowserDriver();
    await browser.init();
    loginPage = new LoginPage(browser);
    await loginPage.open();
  });

  afterEach(async () => {
    await browser.quit();
  });

  // ── Positive Tests ─────────────────────────────────────────

  it('should display login form on page load', async () => {
    const title = await loginPage.getTitle();
    expect(title.toLowerCase()).toContain('login');
  });

  it('should login successfully with valid credentials @smoke', async () => {
    await loginPage.login('tomsmith', 'SuperSecretPassword!');

    const isLoggedIn = await loginPage.isLoginSuccessful();
    expect(isLoggedIn).toBe(true);

    const logoutVisible = await loginPage.isLogoutButtonVisible();
    expect(logoutVisible).toBe(true);
  });

  it('should display secure area heading after login', async () => {
    await loginPage.login('tomsmith', 'SuperSecretPassword!');

    const heading = await loginPage.getSecureAreaHeading();
    expect(heading.toLowerCase()).toContain('secure');
  });

  it('should log out successfully after login @regression', async () => {
    await loginPage.login('tomsmith', 'SuperSecretPassword!');
    await loginPage.logout();

    const url = await loginPage.getCurrentUrl();
    expect(url).toContain('/login');
  });

  // ── Negative Tests ─────────────────────────────────────────

  it('should show error with invalid password @regression', async () => {
    await loginPage.login('tomsmith', 'wrongpassword');

    const flash = await loginPage.getFlashMessage();
    expect(flash.toLowerCase()).toContain('invalid');
  });

  it('should show error with invalid username @regression', async () => {
    await loginPage.login('invaliduser', 'SuperSecretPassword!');

    const flash = await loginPage.getFlashMessage();
    expect(flash.toLowerCase()).toContain('invalid');
  });

  it('should remain on login page after failed login', async () => {
    await loginPage.login('wrong', 'wrong');

    const isLoggedIn = await loginPage.isLoginSuccessful();
    expect(isLoggedIn).toBe(false);
  });
});
