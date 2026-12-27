// test-update.js: Stage 5, the update check and the config-block swap (no network, fake clock).

const latestR3 = { release: 'r3', date: '2026-12-01', url: 'https://example.test/releases/r3/index.html', notes: 'https://example.test/notes/r3' };

// Runs fn with Update's storage, requests, clock, release and maintainer rule faked.
// fn gets { calls, clock }: the URLs requested, and a clock to move ({ now } in ms).
const withFakeUpdate = async ( { release = 'r2', maintainer = true, answer = () => new Response( JSON.stringify( latestR3 ) ) }, fn ) => {
  const saved = [ 'storage', 'request', 'clock', 'release', 'isMaintainer', 'ownSource', 'save' ].reduce( ( all, key ) => ( { ...all, [ key ]: Update[ key ] } ), {} );
  const store = new Map();
  const calls = [];
  const clock = { now: 0 };
  Object.assign( Update, {
    storage: () => ( { getItem: ( key ) => store.get( key ) ?? null, setItem: ( key, value ) => store.set( key, value ) } ),
    request: async ( url ) => { calls.push( url ); return answer( url ); },
    clock: () => clock.now,
    release: () => release,
    isMaintainer: () => maintainer,
  } );
  state.latest = null;
  try { return await fn( { calls, clock } ); } finally { Object.assign( Update, saved ); state.latest = null; }
};

// ── The check ──

test( 'update: release numbers compare as numbers, so r9 < r10', () => {
  assertEqual( [ Update.isNewer( 'r10', 'r9' ), Update.isNewer( 'r9', 'r10' ), Update.isNewer( 'r2', 'r2' ) ], [ true, false, false ] );
  assertEqual( [ Update.number( 'r12' ), Update.number( 'dev' ), Update.number( '' ) ], [ 12, 0, 0 ] );
} );

test( 'update: only likely maintainers are told (file://, or a saved token)', () => {
  assertEqual( [ Update.isMaintainer( 'file:', '' ), Update.isMaintainer( 'https:', '' ), Update.isMaintainer( 'https:', 'token' ) ], [ true, false, true ] );
} );

test( 'update: checks at most once a day, and remembers the answer', () => withFakeUpdate( {}, async ( { calls, clock } ) => {
  const seen = [];
  const listener = ( latest ) => seen.push( latest.release );
  Events.on( 'update-available', listener );
  const first = await Update.check();
  clock.now = Update.DAY - 1;
  const sameDay = await Update.check();
  clock.now = Update.DAY;
  await Update.check();
  Events.off( 'update-available', listener );
  assertEqual( [ first.release, sameDay.release ], [ 'r3', 'r3' ] );
  assertEqual( calls.length, 2, 'fetched on the first load and a day later only:' );
  assertEqual( calls[ 0 ], CONFIG.updateUrl );
  assertEqual( seen, [ 'r3', 'r3', 'r3' ] );
  assertEqual( state.release, 'r2' );
} ) );

test( 'update: nothing for the dev page, a reader, checkForUpdates off, or the same release', async () => {
  const quiet = async ( options, config = CONFIG ) => withFakeUpdate( options, async ( { calls } ) => [ await Update.check( config ), calls.length ] );
  assertEqual( await quiet( { release: 'dev' } ), [ null, 0 ] );
  assertEqual( await quiet( { maintainer: false } ), [ null, 0 ] );
  assertEqual( await quiet( {}, { ...CONFIG, checkForUpdates: false } ), [ null, 0 ] );
  assertEqual( await quiet( { release: 'r3' } ), [ null, 1 ] );
} );

test( 'update: failures are silent', async () => {
  const failing = async ( answer ) => withFakeUpdate( { answer }, () => Update.check() );
  assertEqual( await failing( () => { throw new TypeError( 'Failed to fetch' ); } ), null );
  assertEqual( await failing( () => new Response( 'Not found', { status: 404 } ) ), null );
  assertEqual( await failing( () => new Response( '{ "release": "nonsense" }' ) ), null );
} );

test( 'update: a failed check is not counted, so the next load tries again', async () => {
  let online = false;
  const answer = () => ( online ? new Response( JSON.stringify( latestR3 ) ) : new Response( 'Not found', { status: 404 } ) );
  await withFakeUpdate( { answer }, async ( { calls, clock } ) => {
    assertEqual( [ await Update.check(), await Update.check(), calls.length ], [ null, null, 2 ], 'each load asks again after a failure:' );
    online = true;
    assertEqual( [ ( await Update.check() ).release, calls.length ], [ 'r3', 3 ] );
    online = false;
    clock.now = Update.DAY;
    assertEqual( [ ( await Update.check() ).release, calls.length ], [ 'r3', 4 ], 'a later failure keeps the remembered answer:' );
  } );
} );

// ── The swap ──

const block = ( settings ) => `<!-- TOOTOO-CONFIG-START: your settings. Updates carry this block forward unchanged. -->\r\n<script>\r\n`
  + `window.TOOTOO_CONFIG = {\r\n${ settings }\r\n};\r\n</script>\r\n<!-- TOOTOO-CONFIG-END -->`;
const page = ( release, settings, body ) => `<!doctype html>\r\n<head>\r\n<meta name="tootoo-release" content="${ release }">\r\n${ block( settings ) }\r\n</head>\r\n<body>${ body }</body>\r\n`;

test( 'update: the swap keeps this page\'s block byte for byte', () => {
  const ownSettings = "  owner: 'theo-armour', // mine\r\n  faviconLetters: 'SB',    // a retired key\r\n  subtitle: 'Café ☕ 日本語 — “quoted”',\r\n  subtitle: 'twice',";
  const own = page( 'r2', ownSettings, 'old body' );
  const fresh = page( 'r3', "  // owner: '',", 'new body' );
  const merged = Update.swap( fresh, own );
  assertEqual( merged, page( 'r3', ownSettings, 'new body' ) );
  assert( merged.includes( block( ownSettings ) ), 'the block is unchanged' );
  assert( ! merged.includes( 'old body' ) && merged.includes( 'content="r3"' ), 'everything else is the new release' );
} );

test( 'update: a missing or doubled marker is a clear error', () => {
  const good = page( 'r3', '', '' );
  assertThrows( () => Update.swap( good, '<html>no block</html>' ), /This page needs each config marker exactly once; found START 0/ );
  assertThrows( () => Update.swap( good + block( '' ), good ), /The new release needs each config marker exactly once; found START 2/ );
  assertThrows( () => Update.swap( good.replace( '<!-- TOOTOO-CONFIG-END -->', '' ), good ), /END 0/ );
  const backwards = '<!-- TOOTOO-CONFIG-END --> … <!-- TOOTOO-CONFIG-START: x -->';
  assertThrows( () => Update.swap( good, backwards ), /END marker comes before START/ );
} );

test( 'update: src/index.html has one block, and swapping it into itself changes nothing', async () => {
  const text = await ( await fetch( '../src/index.html' ) ).text();
  assertEqual( Update.swap( text, text ), text );
  assert( Update.blockOf( text, 'src/index.html' ).block.includes( 'window.TOOTOO_CONFIG' ), 'the block holds the config' );
} );

test( 'update: the new file\'s title and description are the install\'s own (SPEC §6 Page head and About)', async () => {
  const text = await ( await fetch( '../src/index.html' ) ).text();
  const own = { appName: 'Tom & "Jerry" <b>', description: 'My $1 family history & "more"' };
  const doc = new DOMParser().parseFromString( Update.withHead( text, own ), 'text/html' );
  assertEqual( doc.title, own.appName );
  assertEqual( doc.querySelectorAll( 'meta[name="description"]' ).length, 1, 'descriptions:' );
  assertEqual( doc.querySelector( 'meta[name="description"]' ).content, own.description );
  assertEqual( Update.blockOf( Update.withHead( text, own ), 'after' ).block, Update.blockOf( text, 'before' ).block, 'the block is untouched:' );
  assertEqual( Update.withHead( text, {} ), text, 'no settings: TooToo\'s own stay' );
  assert( Update.withHead( text, { appName: 'Pages' } ).includes( 'content="Content brought to you by TooToo' ), 'a name alone leaves the description' );
} );

test( 'update: the block rebuilt from the DOM matches the source (with LF line ends)', () => {
  const settings = "  owner: 'a', // note\n  appName: 'Pages'";
  const lfBlock = block( settings ).replace( /\r\n/g, '\n' );
  const doc = new DOMParser().parseFromString( `<!doctype html><html><head><title>x</title>\n${ lfBlock }\n<script>other()</script></head><body></body></html>`, 'text/html' );
  assertEqual( Update.blockFromDom( doc ), lfBlock );
  assertEqual( Update.blockFromDom( new DOMParser().parseFromString( '<p>no block</p>', 'text/html' ) ), '' );
} );

// ── The notice and the download ──

test( 'update: the notice offers the download, and the download carries the block', () => withFakeUpdate( {
  answer: () => new Response( page( 'r3', "  // owner: '',", 'new body' ) ),
}, async ( { calls } ) => {
  const own = page( 'r2', "  owner: 'theo-armour',", 'old body' );
  const saved = [];
  Update.ownSource = async () => own;
  Update.save = ( blob, name ) => saved.push( { blob, name } );
  const notice = document.createElement( 'section' );
  notice.hidden = true;
  const unmount = Update.mount( notice );
  state.latest = latestR3;
  Events.emit( 'update-available', latestR3 );
  assert( ! notice.hidden && notice.textContent.includes( 'TooToo r3 available' ), notice.textContent );
  assertEqual( notice.querySelector( 'a' ).href, latestR3.notes );
  notice.querySelector( '[data-action=download-update]' ).click();
  await waitFor( () => saved.length );
  assertEqual( calls.includes( latestR3.url ), true );
  assertEqual( saved[ 0 ].name, 'index.html' );
  assertEqual( await saved[ 0 ].blob.text(), page( 'r3', "  owner: 'theo-armour',", 'new body' ) );

  // A page without a block can't be swapped: the notice says how to do it by hand.
  Update.ownSource = async () => '<html>no block</html>';
  notice.querySelector( '[data-action=download-update]' ).click();
  await waitFor( () => notice.textContent.includes( 'by hand' ) );
  unmount();
} ) );

// ── Get TooToo for your repo (SPEC §6) ──

// The settings a built page would run with: its block's script, run against a stand-in window.
const settingsOf = ( pageText ) => {
  const doc = new DOMParser().parseFromString( pageText, 'text/html' );
  const script = [ ...doc.querySelectorAll( 'script' ) ].find( ( node ) => node.textContent.includes( 'TOOTOO_CONFIG' ) );
  const win = {};
  new Function( 'window', script.textContent )( win );
  return { doc, settings: win.TOOTOO_CONFIG };
};

test( 'get: the built file holds what was typed, however awkward, and nothing else changes', async () => {
  const text = await ( await fetch( '../src/index.html' ) ).text();
  const answers = { appName: 'Tom\'s "Café" \\ </script><!-- ${ x } `y`', description: 'A & B </SCRIPT>   日本語', owner: 'theo-armour', repo: 'My Repo!' };
  const built = Get.build( text, answers );
  const { doc, settings } = settingsOf( built );
  assertEqual( settings, { owner: 'theo-armour', repo: 'My Repo!', appName: answers.appName, description: answers.description, storagePrefix: 'my-repo' } );
  assertEqual( [ doc.title, doc.querySelector( 'meta[name="description"]' ).content ], [ answers.appName, answers.description ], 'the head:' );
  assertEqual( [ Update.count( built, Update.START ), Update.count( built, Update.END ) ], [ 1, 1 ], 'one block:' );
  const rest = ( page ) => { const block = Update.blockOf( page, 'page' ); return page.slice( block.end ); };
  assertEqual( rest( built ), rest( text ), 'everything after the block is the release' );
  assert( doc.querySelector( '#app' ), 'the page after the block still parses' );

  // Answers left empty are left out; with no name at all the file keeps TooToo's own head.
  const plain = settingsOf( Get.build( text, { appName: '', description: '', owner: '', repo: '' } ) );
  assertEqual( [ plain.settings, plain.doc.title ], [ {}, 'TooToo' ] );
  assertEqual( [ Get.prefix( 'Heritage Happenings' ), Get.prefix( '--' ), Get.prefix( undefined ) ], [ 'heritage-happenings', '', '' ] );
} );

test( 'view: About offers "Get TooToo for your repo", which downloads the latest release with the settings typed', () => withFakeUpdate( {
  answer: ( url ) => ( url === latestR3.url ? fetch( '../src/index.html' ) : new Response( JSON.stringify( latestR3 ) ) ),
}, async ( { calls } ) => {
  const saved = [];
  Update.save = ( blob, name ) => saved.push( { blob, name } );
  const view = await mountMock();
  const panel = view.find( '.panel' );
  view.find( '[data-action=about]' ).click();
  panel.querySelector( '[data-action=get]' ).click();
  assertEqual( [ panel.hidden, panel.dataset.open ], [ false, 'get' ], 'the pop-up stays open, now asking:' );
  const input = ( name ) => panel.querySelector( `.get-input[name=${ name }]` );
  assertEqual( [ input( 'appName' ).value, input( 'owner' ).value, input( 'repo' ).value, input( 'description' ).value ],
    [ state.repo, state.owner, state.repo, '' ], 'filled in from the repo shown:' );
  assertEqual( document.activeElement, input( 'appName' ), 'ready to type in' );
  input( 'appName' ).value = ' My Papers ';
  input( 'description' ).value = 'Letters & photos';
  input( 'owner' ).value = '';
  input( 'repo' ).value = '';
  panel.querySelector( '[data-action=get-download]' ).click();
  await waitFor( () => saved.length );
  assertEqual( calls.slice( -2 ), [ CONFIG.updateUrl, latestR3.url ], 'the latest release, not this page:' );   // the view's own check comes first
  assertEqual( saved[ 0 ].name, 'index.html' );
  const { doc, settings } = settingsOf( await saved[ 0 ].blob.text() );
  assertEqual( settings, { appName: 'My Papers', description: 'Letters & photos', storagePrefix: 'my-papers' } );
  assertEqual( doc.title, 'My Papers' );
  assert( panel.textContent.includes( 'Downloaded TooToo r3' ), panel.textContent );

  // No release to be had: the pop-up says so and links to the releases page.
  Update.request = async () => new Response( 'Not found', { status: 404 } );
  panel.querySelector( '[data-action=get-download]' ).click();
  await waitFor( () => panel.textContent.includes( 'Couldn\'t build it here' ) );
  assert( panel.querySelector( '.update-status a' ).href.endsWith( '/tootoo/releases/latest' ), 'the fallback link' );
  view.find( '.file-body' ).click();
  assert( panel.hidden, 'a click outside closes it' );
  view.done();
} ) );
