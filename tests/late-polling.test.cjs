const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/script.js'), 'utf8');
function extractFunction(name) {
  const start = source.indexOf('const ' + name + ' = async');
  assert.notEqual(start, -1);
  const end = source.indexOf('\n};', start);
  assert.notEqual(end, -1);
  return source.slice(start, end + 3);
}

for (const scenario of [
  { name: 'loads the profile before requesting an account snapshot', profileId: '69c5becb6cb7b8cf4ca23db2', expectedRequests: 1 },
  { name: 'does not poll with a missing profile', profileId: null, expectedRequests: 0 },
  { name: 'does not poll with a malformed profile', profileId: 'null', expectedRequests: 0 },
]) {
  test(scenario.name, async () => {
    const events = [];
    const requests = [];
    const state = { lateProfileId: null };
    const panel = { style: {}, querySelector: () => null, appendChild() {} };
    const context = {
      state,
      localStorage: { getItem: () => 'test-token' },
      parseJwt: () => ({ planId: 'publish_start', userId: 1 }),
      document: { getElementById: () => null, querySelector: () => null, createElement: () => ({}) },
      welcomeMessage: {},
      console: { error() {} },
      getAuthHeaders: () => ({ Authorization: 'Bearer test-token' }),
      LATE_POLLING_URL: 'https://example.invalid/polling',
      async renderConnectionStatus() {
        events.push('profile:start');
        await Promise.resolve();
        state.lateProfileId = scenario.profileId;
        events.push('profile:ready');
      },
      runSystemHealthCheck() {},
      fetchAndRenderPlatforms() {},
      async fetch(url, options) {
        events.push('polling');
        requests.push(JSON.parse(options.body));
        return { ok: true, text: async () => JSON.stringify({ accounts: [] }) };
      },
    };
    for (const name of ['loginSection', 'customerPanel', 'onboardingSection', 'pendingActivationSection', 'postFormSection', 'approvalPortalSection', 'connectPageSection', 'adPlatformsSection', 'metaAdFormSection']) context[name] = panel;
    vm.createContext(context);
    vm.runInContext(extractFunction('getLateStatusSnapshot') + '\n' + extractFunction('routeUserByRole') + '\nglobalThis.runRoute = routeUserByRole;', context);
    await context.runRoute('published', 'Test');
    assert.equal(requests.length, scenario.expectedRequests);
    if (scenario.expectedRequests) {
      assert.equal(requests[0].lateProfileId, scenario.profileId);
      assert.ok(events.indexOf('profile:ready') < events.indexOf('polling'));
    }
  });
}
