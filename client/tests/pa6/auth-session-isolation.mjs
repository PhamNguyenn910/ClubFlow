// PA#6, F2 (sign-in and roles): sign-in, role guards, sign-out, and what happens to each window
// when several accounts are signed in at the same time. See README.md beside this file.
//
// The built front end (client/dist behind `vite preview`) runs against the real Express app on a
// real PostgreSQL: this script serves the app of server/src itself on port 3001, in a schema of
// its own that it drops at the end. No mock, no token written into the browser's storage, no
// change to the tables a developer uses. Every assertion is about what a user sees or what the
// server receives; none of them says where the front end has to keep its session.
//
//   official  AUTH-01 to AUTH-07 and AUTH-11a: what the PA#6 rubric asks of F2. One browser
//             context per account, as three separate browser profiles would be.
//   shared    AUTH-08 to AUTH-10 and AUTH-11b: a quality goal of the team, not a line of the
//             rubric. Three windows of one browser context, one account in each.
//
// Exit code: 0 all passed; 1 an assertion failed; 2 BLOCKED, the environment is not ready and
// nothing is said about the product.
import http from 'node:http';
import { randomBytes } from 'node:crypto';

const only = process.argv[2] ?? null;
const GROUPS = {
  official:
    'PA#6 requirement F2: each role in its own signed-in window (one browser context per account)',
  shared: 'Team quality goal: three accounts in three windows of one browser context',
};
let interrupted = false; // by Ctrl+C
const never = new Promise(() => {}); // where the rest of the script waits once it is interrupted
const cleanups = []; // the disposable schema, the server, the browser: last made, first removed
async function cleanUp() {
  for (const fn of cleanups.splice(0).reverse()) await fn();
}
async function blocked(reason) {
  if (interrupted) await never; // interrupt() reports it and removes what was made
  console.error(`BLOCKED  ${reason}`);
  await cleanUp().catch((error) => console.error(`cleanup: ${error.message}`));
  process.exit(2);
}
/** Ctrl+C: nothing more is reported, and the schema does not wait for the browser to be dropped. */
async function interrupt() {
  if (interrupted) return;
  interrupted = true;
  console.error('BLOCKED  interrupted before the end');
  await Promise.allSettled(cleanups.splice(0).map((fn) => fn()));
  process.exit(2);
}
if (only && !GROUPS[only])
  await blocked(`unknown group "${only}": use official or shared, or leave it out`);

// ---- the parts the repository already has: the browser helpers and the server's test fixture
let lib;
let ready;
try {
  lib = await import('../browser/lib.mjs');
  ({ ready } = await import('../../../server/testing/schedule.js'));
} catch (error) {
  await blocked(
    `dependencies are missing (npm ci at the root and in server/): ${error.message.split('\n')[0]}`,
  );
}
const { API, APP, check, equal, expect, finish, newContext, say, shutdown, signIn, startApp } = lib;

const THREE = ['exec', 'studentA', 'int-content'];
const ROLES = {
  exec: {
    label: 'Executive',
    home: '/executive',
    link: 'Applications',
    list: '/executive/applications',
    api: '/api/applications',
    idOf: (item) => item.id,
  },
  studentA: {
    label: 'Applicant',
    home: '/applicant',
    link: 'My applications',
    list: '/applicant/applications',
    api: '/api/my/applications',
    idOf: (item) => item.id,
  },
  'int-content': {
    label: 'Interviewer',
    home: '/interviewer',
    link: 'My interviews',
    list: '/interviewer/interviews',
    api: '/api/interviews',
    idOf: (item) => item.applicationId,
  },
};
const TURNED_AWAY = 'This screen is not available to your account';
const people = {}; // account name -> { user, authorization, ids }: read from the real API before the browser starts
const received = []; // "GET /api/..." lines of the requests that reached Express

// ---- the environment: the real server in a disposable schema, then the built front end
const answers = (url) =>
  fetch(url).then(
    () => true,
    () => false,
  );
async function apiGet(path, authorization) {
  const response = await fetch(API + path, {
    headers: authorization ? { Authorization: authorization } : {},
  });
  return { status: response.status, body: await response.json() };
}
async function prepare() {
  if (!process.env.DATABASE_URL)
    throw new Error('DATABASE_URL is not set (see README.md beside this file)');
  process.env.JWT_SECRET ||= randomBytes(32).toString('hex'); // the fixture signs with a secret of its own
  if (await answers(`${API}/api/campaign`))
    throw new Error('port 3001 is in use: stop the server or the mock that answers there');
  if (!process.env.APP_URL && (await answers(APP)))
    throw new Error(
      `${APP} already answers: stop that preview, or name it with APP_URL to test it`,
    );

  // Six confirmed interviews, prepared through the API by the server's own test helper, so that
  // each of the three roles has records only it can read.
  const { app, call } = await ready({ after: (fn) => cleanups.push(fn) });
  await call('post', 'schedule/confirm').expect(200);
  const server = http.createServer((req, res) => {
    received.push(`${req.method} ${req.url.split('?')[0]}`);
    app(req, res);
  });
  await new Promise((resolve, reject) =>
    server.once('error', reject).listen(3001, '127.0.0.1', resolve),
  );
  cleanups.push(
    () =>
      new Promise((resolve) => {
        server.close(resolve);
        server.closeAllConnections();
      }),
  );

  for (const name of [...THREE, 'studentB', 'int-comms']) {
    const [email, password] = lib.ACCOUNTS[name];
    const response = await fetch(`${API}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    const { token, user } = await response.json();
    if (token?.split('.').length !== 3)
      throw new Error(
        `${name}: port 3001 did not answer the sign-in with a signed JWT, so it is not the real server`,
      );
    people[name] = { user, authorization: `Bearer ${token}` };
  }
  for (const name of THREE) {
    const { body } = await apiGet(ROLES[name].api, people[name].authorization);
    people[name].ids = body.items.map(ROLES[name].idOf);
    if (!people[name].ids.length) throw new Error(`${name} has no record in the prepared data`);
  }

  cleanups.push(shutdown);
  await startApp();
  const before = received.length;
  const context = await newContext();
  const page = await context.newPage();
  await page.goto(APP);
  await page.locator('li.position').first().waitFor();
  if (!received.slice(before).includes('GET /api/campaign'))
    throw new Error(`${APP} does not send its /api requests to the server of this script`);
  await context.close();
}

// ---- one window and what can be observed in it
/** A page and every /api request it sent: { path, status, authorization }. The header is compared, never printed. */
async function openWindow(context) {
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  const sent = [];
  page.on('response', (response) => {
    const { pathname } = new URL(response.url());
    if (pathname.startsWith('/api/'))
      sent.push({
        path: pathname,
        status: response.status(),
        authorization: response.request().headers().authorization ?? null,
      });
  });
  return { page, sent };
}
/** A window whose document was just loaded: the screen stands and no request is out. */
async function settled({ page }) {
  await page.locator('h1').waitFor();
  await page.waitForLoadState('networkidle');
}
async function visit(win, path) {
  await win.page.goto(APP + path);
  await settled(win);
}
async function reload(win) {
  await win.page.reload();
  await settled(win);
}
const addressOf = ({ page }) => page.url().slice(APP.length);
const heading = ({ page }) => page.locator('h1').innerText();
const press = ({ page }, name) =>
  page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name, exact: true }).click();
const signOut = ({ page }) => page.getByRole('button', { name: 'Sign out', exact: true }).click();

/** The account the header of the page names, checked against its role; 'nobody' when signed out. */
async function shownAccount({ page }) {
  if (!(await page.locator('.account-name').count())) return 'nobody';
  const fullName = await page.locator('.account-name').textContent();
  const role = (await page.locator('.account-role').textContent()).toLowerCase();
  const found = Object.keys(people).find((name) => people[name].user.fullName === fullName);
  return found && people[found].user.role === role ? found : `unknown (${fullName}, ${role})`;
}
const known = new Map(); // Authorization header -> the account the server says it belongs to
/** Who the server takes the window for: GET /api/auth/me with the header of its last signed request. */
async function apiAccount({ sent }) {
  const last = sent.filter((r) => r.authorization).at(-1);
  if (!last) return 'nobody';
  if (!known.has(last.authorization)) {
    const { status, body } = await apiGet('/api/auth/me', last.authorization);
    known.set(
      last.authorization,
      Object.keys(people).find((name) => people[name].user.id === body.id) ??
        `refused with ${status}`,
    );
  }
  return known.get(last.authorization);
}
/** The ids of the records the list of the account's own screen links to. */
async function listedIds({ page }, name) {
  const links = page.locator(`main a[href^="${ROLES[name].list}/"]`);
  await links.first().waitFor();
  return links.evaluateAll((list) => list.map((a) => new URL(a.href).pathname.split('/').pop()));
}
/** Opens the account's own list with the link of the navigation (no page load) and checks whose records it shows. */
async function openOwnList(win, name) {
  const from = win.sent.length;
  const answered = win.page.waitForResponse((r) => new URL(r.url()).pathname === ROLES[name].api);
  await press(win, ROLES[name].link);
  await answered;
  equal(await listedIds(win, name), people[name].ids, `the records on the screen of ${name}`);
  equal(
    await apiAccount({ sent: win.sent.slice(from).filter((r) => r.path === ROLES[name].api) }),
    name,
    `the account that asked for the records of ${name}`,
  );
}
/** What went wrong in a window, for the message of a failed assertion. */
const describe = async (win) =>
  `${await shownAccount(win)} at ${addressOf(win)} ("${await heading(win)}")`;

/**
 * One window per account, all three opened on the sign-in form before anybody has signed in, then
 * signed in one after the other through the form. window.open is not used, so no window starts
 * with a copy of another one's session.
 */
async function threeWindows(context) {
  const windows = {};
  for (const name of THREE) {
    windows[name] = await openWindow(context);
    await visit(windows[name], '/login');
  }
  for (const name of THREE) await signIn(windows[name].page, name, null);
  return windows;
}
/** { exec: 'exec', ... }: the account each window shows. */
async function shownIn(windows) {
  const shown = {};
  for (const name of THREE) shown[name] = await shownAccount(windows[name]);
  return shown;
}
const OWN = Object.fromEntries(THREE.map((name) => [name, name]));

// ---- reporting: check() of lib.mjs prints PASS or FAIL; the group totals are kept here
const totals = { official: { passed: 0, failed: [] }, shared: { passed: 0, failed: [] } };
async function test(group, id, name, fn) {
  if (only && only !== group) return;
  if (interrupted) await never;
  await check(`${id} ${name}`, async () => {
    const contexts = [];
    try {
      const note = await fn(async () => {
        contexts.push(await newContext());
        return contexts.at(-1);
      });
      totals[group].passed += 1;
      return note;
    } catch (error) {
      if (interrupted) await never; // the browser was closed under the test: not a result
      totals[group].failed.push(id);
      throw error;
    } finally {
      for (const context of contexts) await context.close();
    }
  });
}
function heads(group) {
  if (only && only !== group) return;
  say('');
  say(GROUPS[group]);
}

process.on('SIGINT', interrupt);
try {
  await prepare();
} catch (error) {
  await blocked(error.message.split('\n')[0]);
}
say(
  `PA#6 F2: sign-in, roles and concurrent sessions. App: ${APP}; API: the Express app of server/src on PostgreSQL, in a disposable schema. ${new Date().toISOString()}`,
);

// ================================================================ official
heads('official');

for (const [i, name] of THREE.entries()) {
  const role = ROLES[name];
  await test(
    'official',
    `AUTH-0${i + 1}`,
    `${role.label} signs in, lands on the home of that role, reads its own records, and is the same person after a reload`,
    async (context) => {
      const win = await openWindow(await context());
      await signIn(win.page, name);
      equal(
        [addressOf(win), await shownAccount(win)],
        [role.home, name],
        'after sign-in: address and account',
      );
      const links = await win.page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link')
        .evaluateAll((list) => list.map((a) => new URL(a.href).pathname));
      equal(
        links.filter(
          (path) => path !== '/' && path !== role.home && !path.startsWith(`${role.home}/`),
        ),
        [],
        'links of the navigation to screens of another role',
      );
      await openOwnList(win, name);
      await reload(win);
      equal(
        [addressOf(win), await shownAccount(win), await apiAccount(win)],
        [role.list, name, name],
        'after a reload: address, account shown, account of the requests',
      );
      equal(await listedIds(win, name), people[name].ids, 'the records after a reload');
      return `${people[name].ids.length} records: ${people[name].ids.join(', ')}`;
    },
  );
}

await test(
  'official',
  'AUTH-04',
  'a protected address opened signed out goes to sign-in, asks for no protected data, and comes back to exactly that address',
  async (context) => {
    for (const [name, address] of [
      ['exec', '/executive/applications?status=shortlisted'],
      ['studentA', '/applicant/applications/A01'],
      ['int-content', '/interviewer/interviews/A01'],
    ]) {
      const win = await openWindow(await context());
      await visit(win, address);
      equal(
        [addressOf(win), await shownAccount(win)],
        [`/login?returnTo=${encodeURIComponent(address)}`, 'nobody'],
        `${address} signed out`,
      );
      equal(
        win.sent.map((r) => r.path),
        [],
        `requests sent for ${address} while signed out`,
      );
      await signIn(win.page, name, null);
      equal([addressOf(win), await shownAccount(win)], [address, name], 'after sign-in');
      await win.page.waitForFunction(
        (text) => document.querySelector('main').innerText.includes(text),
        people[name].ids[0],
      );
    }
  },
);

await test(
  'official',
  'AUTH-05',
  'Sign out ends the session: Back, a reload and the old address all lead to sign-in, and nothing is requested with the old token',
  async (context) => {
    for (const name of THREE) {
      const win = await openWindow(await context());
      await signIn(win.page, name);
      await openOwnList(win, name);
      await signOut(win);
      await win.page.waitForURL(`${APP}/`);
      equal(await shownAccount(win), 'nobody', `${name}: account shown after Sign out`);
      const from = win.sent.length;
      const wanted = [`/login?returnTo=${encodeURIComponent(ROLES[name].list)}`, 'nobody', 0];
      const state = async () => [
        addressOf(win),
        await shownAccount(win),
        await win.page.locator(`main a[href^="${ROLES[name].list}/"]`).count(),
      ];
      await win.page.goBack();
      await win.page.waitForURL((url) => url.pathname === '/login');
      equal(await state(), wanted, `${name}: Back`);
      await reload(win);
      equal(await state(), wanted, `${name}: a reload`);
      await visit(win, ROLES[name].list);
      equal(await state(), wanted, `${name}: the old address`);
      equal(
        win.sent
          .slice(from)
          .filter((r) => r.authorization)
          .map((r) => r.path),
        [],
        `${name}: requests with a token after Sign out`,
      );
    }
  },
);

await test(
  'official',
  'AUTH-06',
  'a screen or a record of somebody else is refused and the session is kept, in the front end and by the server',
  async (context) => {
    const notes = [];
    // the screens of the other roles
    for (const name of THREE) {
      const win = await openWindow(await context());
      await signIn(win.page, name);
      for (const other of THREE.filter((x) => x !== name)) {
        const from = win.sent.length;
        await visit(win, ROLES[other].list);
        equal(
          [await heading(win), addressOf(win), await shownAccount(win)],
          [TURNED_AWAY, ROLES[other].list, name],
          `${name} at a screen of ${other}`,
        );
        equal(
          win.sent.slice(from).filter((r) => r.path === ROLES[other].api).length,
          0,
          `${name}: requests for the records of ${other}`,
        );
        // the server's own answer to the same account; server/test covers every endpoint and method
        const refused = await apiGet(ROLES[other].api, people[name].authorization);
        equal(
          [refused.status, refused.body.error?.code],
          [403, 'FORBIDDEN'],
          `the server to ${name} at ${ROLES[other].api}`,
        );
      }
      await openOwnList(win, name);
    }
    // signing in with the wrong role for the address asked for
    const wrong = await openWindow(await context());
    await visit(wrong, ROLES.exec.list);
    await signIn(wrong.page, 'studentA', null);
    equal(
      [await heading(wrong), await shownAccount(wrong)],
      [TURNED_AWAY, 'studentA'],
      'an Applicant who signs in for an Executive address',
    );
    // a record of another person of the same role: here the 403 comes from the server
    for (const [name, address, api, own] of [
      [
        'studentB',
        '/applicant/applications/A01',
        '/api/my/applications/A01',
        '/applicant/applications',
      ],
      [
        'int-comms',
        '/interviewer/interviews/A01',
        '/api/interviews/A01',
        '/interviewer/interviews',
      ],
    ]) {
      const win = await openWindow(await context());
      await signIn(win.page, name);
      await visit(win, address);
      equal(
        win.sent.filter((r) => r.path === api).map((r) => r.status),
        [403],
        `the server to ${name} at ${api}`,
      );
      equal(await shownAccount(win), name, `${name} after the 403`);
      await visit(win, own);
      await reload(win);
      equal(
        [addressOf(win), await shownAccount(win), await apiAccount(win)],
        [own, name, name],
        `${name} at the own list, reloaded after the 403`,
      );
      notes.push(`${name} ${api}: 403, still signed in`);
    }
    return notes.join('; ');
  },
);

await test(
  'official',
  'AUTH-07',
  'three accounts in three separate browser contexts work at the same time, survive a reload each, and one Sign out does not touch the other two',
  async (context) => {
    const windows = {};
    for (const name of THREE) {
      windows[name] = await openWindow(await context());
      await signIn(windows[name].page, name);
    }
    equal(await shownIn(windows), OWN, 'the account of each window, all three signed in');
    for (const name of THREE) await openOwnList(windows[name], name);
    for (const name of THREE) await reload(windows[name]);
    equal(await shownIn(windows), OWN, 'the account of each window after its reload');
    for (const name of THREE) {
      equal(await apiAccount(windows[name]), name, `the account of the requests of ${name}`);
      await press(windows[name], 'Home');
      await windows[name].page.waitForURL(`${APP}${ROLES[name].home}`);
      await openOwnList(windows[name], name);
    }
    await signOut(windows.studentA);
    await windows.studentA.page.waitForURL(`${APP}/`);
    for (const name of ['exec', 'int-content']) {
      await reload(windows[name]);
      equal(
        [addressOf(windows[name]), await listedIds(windows[name], name)],
        [ROLES[name].list, people[name].ids],
        `${name} after the Sign out of studentA and a reload`,
      );
    }
    equal(
      await shownIn(windows),
      { ...OWN, studentA: 'nobody' },
      'the account of each window at the end',
    );
  },
);

await test(
  'official',
  'AUTH-11a',
  'separate contexts: every screen of the role opened from the navigation and reloaded, then three reloads in a row: same address, same account, no 401 and no 403',
  async (context) => {
    const notes = [];
    for (const name of THREE) {
      const win = await openWindow(await context());
      await signIn(win.page, name);
      const { home } = ROLES[name];
      const areas = await win.page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link')
        .evaluateAll(
          (list, prefix) =>
            list
              .map((a) => [a.textContent, new URL(a.href).pathname])
              .filter(([, path]) => path.startsWith(prefix)),
          home,
        );
      for (const [link, path] of areas) {
        await press(win, link);
        await win.page.waitForURL(APP + path);
        await reload(win);
        equal(
          [addressOf(win), await shownAccount(win), (await heading(win)) === TURNED_AWAY],
          [path, name, false],
          `${name}: ${link}, reloaded`,
        );
      }
      for (let i = 1; i <= 3; i += 1) {
        await reload(win);
        equal(
          [addressOf(win), await shownAccount(win), await apiAccount(win)],
          [areas.at(-1)[1], name, name],
          `${name}: reload ${i} in a row`,
        );
      }
      equal(
        win.sent.filter((r) => [401, 403].includes(r.status)).map((r) => `${r.path} ${r.status}`),
        [],
        `${name}: refused requests`,
      );
      notes.push(`${name}: ${areas.length} screens`);
    }
    return notes.join('; ');
  },
);

// ================================================================ shared
heads('shared');

await test(
  'shared',
  'AUTH-08a',
  'one context: three accounts sign in, one per window; until a reload each window keeps its account, its records and the account of its requests',
  async (context) => {
    const windows = await threeWindows(await context());
    equal(await shownIn(windows), OWN, 'the account of each window after the last sign-in');
    for (const name of THREE) await openOwnList(windows[name], name);
    equal(await shownIn(windows), OWN, 'the account of each window after moving inside the app');
  },
);

await test(
  'shared',
  'AUTH-08b',
  'one context: each window is still signed in as its own account after it is reloaded',
  async (context) => {
    const windows = await threeWindows(await context());
    for (const name of THREE) await openOwnList(windows[name], name);
    const seen = [];
    for (const name of THREE) {
      await reload(windows[name]);
      seen.push(`window of ${name}: ${await describe(windows[name])}`);
    }
    const shown = await shownIn(windows);
    expect(
      JSON.stringify(shown) === JSON.stringify(OWN),
      `after one reload each, a window shows another account\n${seen.join('\n')}`,
    );
  },
);

await test(
  'shared',
  'AUTH-09a',
  'one context: Sign out in one window leaves the other two signed in while they stay open',
  async (context) => {
    const windows = await threeWindows(await context());
    await signOut(windows.studentA);
    await windows.studentA.page.waitForURL(`${APP}/`);
    for (const name of ['exec', 'int-content']) await openOwnList(windows[name], name);
    equal(
      await shownIn(windows),
      { ...OWN, studentA: 'nobody' },
      'the account of each window after the Sign out of studentA',
    );
  },
);

await test(
  'shared',
  'AUTH-09b',
  'one context: after Sign out in one window, the other two are still signed in when they are reloaded',
  async (context) => {
    const windows = await threeWindows(await context());
    for (const name of THREE) await openOwnList(windows[name], name);
    await signOut(windows.studentA);
    await windows.studentA.page.waitForURL(`${APP}/`);
    const seen = [];
    for (const name of THREE) {
      await reload(windows[name]);
      seen.push(`window of ${name}: ${await describe(windows[name])}`);
    }
    const shown = await shownIn(windows);
    expect(
      JSON.stringify(shown) === JSON.stringify({ ...OWN, studentA: 'nobody' }),
      `after the Sign out of studentA and one reload each, another session is gone or changed\n${seen.join('\n')}`,
    );
  },
);

await test(
  'shared',
  'AUTH-10',
  'one context: the account a window shows is always the account the server takes its requests for, before and after reloads and a Sign out elsewhere',
  async (context) => {
    const windows = await threeWindows(await context());
    const steps = [];
    const compare = async (step) => {
      for (const name of THREE) {
        const win = windows[name];
        const shown = await shownAccount(win);
        equal(
          shown === 'nobody' ? 'nobody' : await apiAccount(win),
          shown,
          `${step}, window of ${name}: account of the requests against the account shown`,
        );
      }
      const shown = await shownIn(windows);
      steps.push(`${step}: ${THREE.map((name) => shown[name]).join(' / ')}`);
    };
    for (const name of THREE) await openOwnList(windows[name], name);
    await compare('signed in');
    for (const name of THREE) await reload(windows[name]);
    await compare('reloaded');
    await signOut(windows['int-content']);
    await windows['int-content'].page.waitForURL(`${APP}/`);
    await compare('Sign out in the third window');
    for (const name of THREE) await reload(windows[name]);
    await compare('reloaded again');
    return `windows of ${THREE.join(' / ')}. ${steps.join('; ')}`;
  },
);

await test(
  'shared',
  'AUTH-11b',
  'one context: two rounds of opening the own list and reloading it, window after window: nobody is turned away from the own screen',
  async (context) => {
    const windows = await threeWindows(await context());
    const wrong = [];
    for (let round = 1; round <= 2; round += 1) {
      for (const name of THREE) {
        const win = windows[name];
        if (round === 1) await openOwnList(win, name);
        await reload(win);
        const ok =
          (await shownAccount(win)) === name &&
          addressOf(win) === ROLES[name].list &&
          (await heading(win)) !== TURNED_AWAY;
        if (!ok) wrong.push(`round ${round}, window of ${name}: ${await describe(win)}`);
      }
    }
    expect(
      !wrong.length,
      `${wrong.length} of 6 reloads did not come back to the own screen of the window\n${wrong.join('\n')}`,
    );
  },
);

// Diagnostic only: what a window meets when it is opened after somebody signed in. Whether it
// should start signed in or signed out is a product decision, so nothing is asserted here.
async function windowOpenedLater() {
  const context = await newContext();
  const first = await openWindow(context);
  await signIn(first.page, 'exec');
  const second = await openWindow(context);
  await visit(second, '/login');
  const note = await describe(second);
  await context.close();
  return note;
}
if (only !== 'official') {
  const note = await windowOpenedLater().catch((error) =>
    interrupted ? never : `not observed: ${error.message.split('\n')[0]}`,
  );
  say(
    `INFO  a window opened at /login after exec signed in elsewhere in the same context: ${note}`,
  );
}

say('');
for (const [group, { passed, failed }] of Object.entries(totals)) {
  if (!only || only === group)
    say(
      `${group}: ${passed} passed, ${failed.length} failed${failed.length ? ` (${failed.join(', ')})` : ''}`,
    );
}
await cleanUp();
await finish('auth-session-isolation.txt');
