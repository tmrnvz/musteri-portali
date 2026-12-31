const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../assets/js/script.js'), 'utf8');
function extractFunction(name) {
  const start = source.indexOf('const ' + name + ' = ');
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

function makeStatusContext(accounts, { profileId = '0123456789abcdef01234567', saved = {}, healthOk = true, statusOk = true } = {}) {
  const platforms = ['instagram','googlebusiness','youtube','twitter','facebook','pinterest','linkedin','tiktok'];
  const requests = [];
  const makeClassList = () => { const classes = new Set(); return { add: (...names) => names.forEach(n=>classes.add(n)), remove: (...names) => names.forEach(n=>classes.delete(n)), contains: n=>classes.has(n) }; };
  const status = Object.fromEntries(platforms.map(p=>[p,{textContent:'CONNECTED',classList:makeClassList()}]));
  const buttons = platforms.map(p=>({dataset:{platform:p},classList:makeClassList(),parentElement:{style:{}}}));
  const alertBar = { style: {}, innerHTML:'' };
  const context = {
    state:{lateProfileId:null,latePlatformIds:{},userPackage:'grow_core'},
    document:{querySelectorAll: selector=>selector === '.platform-connect-btn' ? buttons : Object.values(status),
      getElementById:id=>id === 'global-alert-bar' ? alertBar : status[id.replace('status-','')]},
    getAuthHeaders:()=>({}), localStorage:{getItem:()=> 'test-token'},
    LATE_GET_STATUS_URL:'https://example.invalid/status',
    console:{error(){}},
    async fetch(url,options) {
      requests.push({url,body:options.body,cache:options.cache});
      if(url.endsWith('/status')) return {ok:statusOk,json:async()=>({lateProfileId:profileId,platforms:Object.fromEntries(Object.entries(saved).map(([p,id])=>[p,{id}]))})};
      return {ok:healthOk,json:async()=>({accounts,hasIssues:true,failedPlatforms:['INSTAGRAM']})};
    }
  };
  vm.createContext(context);
  vm.runInContext(['getPlatformConnectionState','extractLateAccounts','renderConnectionStatus','runSystemHealthCheck'].map(extractFunction).join('\n')+'\nglobalThis.render=renderConnectionStatus; globalThis.health=runSystemHealthCheck;',context);
  return {context,requests,status,buttons,alertBar};
}

const acct = (platform, _id, isActive, needsReconnection, tokenExpiresAt) => ({platform,_id,isActive,needsReconnection,tokenExpiresAt});
test('renders API flags instead of expiry dates, with matching saved IDs and consistent alert', async()=>{
  const fixture = makeStatusContext([
    acct('instagram','ig',false,true,'2099-01-01'),
    acct('googlebusiness','gb',true,false,'2000-01-01'),
    acct('youtube','wrong-yt',false,true,'2099-01-01'),
    acct('youtube','yt',true,false,'2000-01-01'),
    acct('twitter','tw',true,true,'2099-01-01')
  ],{saved:{instagram:'ig',googlebusiness:'gb',youtube:'yt',twitter:'tw'}});
  await fixture.context.render();
  await fixture.context.health();
  assert.equal(fixture.status.instagram.textContent,'NEEDS RECONNECT');
  assert.equal(fixture.status.googlebusiness.textContent,'CONNECTED');
  assert.equal(fixture.status.youtube.textContent,'CONNECTED');
  assert.equal(fixture.status.twitter.textContent,'NEEDS RECONNECT');
  assert.equal(fixture.status.facebook.textContent,'NOT CONNECTED');
  assert.match(fixture.alertBar.innerHTML,/INSTAGRAM, TWITTER/);
  assert.doesNotMatch(fixture.alertBar.innerHTML,/YOUTUBE/);
});
test('ambiguous or mismatched account ID does not show a misleading green status',async()=>{
  const f=makeStatusContext([acct('youtube','a',true,false),acct('youtube','b',true,false),acct('instagram','old',true,false),acct('facebook','fb',undefined,undefined)],{saved:{instagram:'missing'}});
  await f.context.render();
  for(const p of ['youtube','instagram','facebook']) assert.equal(f.status[p].textContent,'STATUS UNAVAILABLE');
});
test('missing profile never calls health API and statuses are unavailable',async()=>{
  const f=makeStatusContext([],{profileId:null});
  await f.context.render();
  await f.context.health();
  assert.equal(f.requests.length,1);
  assert.equal(f.status.instagram.textContent,'STATUS UNAVAILABLE');
});
test('failed health request does not claim accounts are disconnected or connected',async()=>{
  const f=makeStatusContext([],{healthOk:false});
  await f.context.render();
  assert.equal(f.status.instagram.textContent,'STATUS UNAVAILABLE');
});
test('empty successful accounts response correctly shows NOT CONNECTED',async()=>{
  const f=makeStatusContext([]);
  await f.context.render();
  assert.equal(f.status.instagram.textContent,'NOT CONNECTED');
});


test('connection status GET explicitly bypasses browser cache', async()=>{
  const f=makeStatusContext([]);
  await f.context.render();
  const request=f.requests.find(r=>r.url.endsWith('/status'));
  assert.equal(request.cache,'no-store');
});

test('portal entry point versions all three local JavaScript and CSS assets',()=>{
  const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
  const urls=['assets/css/style.css','assets/css/late-styles.css','assets/js/script.js'];
  const versions=urls.map(url=>{
    const start=html.indexOf(url+'?v=');
    assert.notEqual(start,-1);
    return html.slice(start+url.length+3).split('"')[0];
  });
  for(const version of versions) assert.match(version,/^[A-Za-z0-9._-]+$/);
  assert.equal(new Set(versions).size,1);
});
