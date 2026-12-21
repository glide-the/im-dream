// [Input] Isolated Web origin, public user DTO and optional visible form login assertions.
// [Output] Intercepted refresh and profile responses for the Next Web UI with strict Bearer checks.
// [Pos] Playwright HTTP fixture. Native Cookie tests and authentication implementation stay separate.
// [Sync] 2026-12-18: Route UI journeys through the original Web OAuth consumer and session restoration.
import {expect, type BrowserContext, type Page, type Request} from '@playwright/test';
import type {BrowserUser} from '../../app/_dream/lib/browserSession';
import {STORAGE_KEYS} from '../../app/_dream/constants/storageKeys';

const refreshToken = 'ui-fixture-refresh';
const accessToken = 'ui-fixture-access';
export const webFixtureAuthorization = 'Bearer ' + accessToken;

export async function expectWebSession(request: Request) {
  const headers = await request.allHeaders();
  expect(headers.authorization).toBe(webFixtureAuthorization);
  expect(headers.cookie).toBeUndefined();
  expect(headers['x-ink-csrf']).toBeUndefined();
}

interface LoginOptions {
  loginPath: string;
  onLogin?: (request: Request) => void | Promise<void>;
}

// Install on the context when the journey includes a same-origin OAuth popup.
// A pre-authenticated page receives one handoff. Reloads must use Dream's saved credentials.
export async function installWebSession(
  scope: Page | BrowserContext, base: string, user: BrowserUser, login?: LoginOptions,
) {
  const origin = new URL(base).origin;
  let authenticated = !login;
  const handoff = JSON.stringify({refresh_token: refreshToken});
  if (login) {
    const target = new URL(login.loginPath, origin);
    if (target.origin !== origin) throw Error('Fixture login must return to the same origin');
    await scope.route(origin + '/auth/options', route => {
      expect(route.request().method()).toBe('GET');
      return route.fulfill({json: {
        password_action: origin + '/auth/dream/password', google_action: origin + '/auth/dream/google',
      }});
    });
    await scope.route(origin + '/auth/dream/password', async route => {
      const request = route.request();
      expect(request.isNavigationRequest()).toBe(true);
      expect(request.method()).toBe('POST');
      await login.onLogin?.(request);
      authenticated = true;
      await route.fulfill({contentType:'text/html', body: `<!doctype html><script>
        sessionStorage.setItem(${JSON.stringify(STORAGE_KEYS.WEB_OAUTH)}, ${JSON.stringify(handoff)});
        location.replace(${JSON.stringify(target.href)});
      </script>`});
    });
  } else {
    await scope.addInitScript(({origin, key, handoff}) => {
      if (location.origin !== origin || window !== window.top || localStorage.getItem(key)
          || sessionStorage.getItem('ui-fixture-handoff-consumed')) return;
      sessionStorage.setItem('ui-fixture-handoff-consumed', '1');
      sessionStorage.setItem(key, handoff);
    }, {origin, key: STORAGE_KEYS.WEB_OAUTH, handoff});
  }
  await scope.route(origin + '/auth/refresh', async route => {
    const request = route.request();
    expect(request.method()).toBe('POST');
    if (!authenticated) return route.fulfill({status:401, json:{}});
    expect(request.postDataJSON()).toEqual({refresh_token: refreshToken});
    return route.fulfill({json:{access_token: accessToken, refresh_token: refreshToken, expires_at: Date.UTC(2099, 0, 1)}});
  });
  await scope.route(origin + '/auth/session', async route => {
    expect(route.request().method()).toBe('GET');
    if (!authenticated) return route.fulfill({status:401, json:{}});
    await expectWebSession(route.request());
    return route.fulfill({json:{user}});
  });
}
