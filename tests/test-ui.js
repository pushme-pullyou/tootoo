// test-ui.js: Stage 3, the Browser view over the mock: shell, tree and content.

// The next time `name` is emitted with a detail that passes `check`.
const nextEvent = ( name, check = () => true ) => new Promise( ( resolve ) => {
  const listener = ( detail ) => { if ( check( detail ) ) { Events.off( name, listener ); resolve( detail ); } };
  Events.on( name, listener );
} );

// Mounts the view on the mock, off screen (rendered, so rows can take focus).
const mountMock = async ( source = MockSource ) => {
  const box = document.createElement( 'div' );
  box.style.cssText = 'position: absolute; left: -10000px; top: 0; width: 900px; height: 600px;';
  document.body.append( box );
  await BrowserView.mount( box, { source, repo: { owner: 'mock', repo: 'mock-repo', branch: '' } } );
  const find = ( selector ) => box.querySelector( selector );
  const done = () => {
    BrowserView.unmount();
    box.remove();
    history.replaceState( null, '', location.pathname + location.search );
    document.title = 'TooToo tests';
  };
  return { box, find, done };
};

const names = ( nodes ) => nodes.map( ( node ) => node.name );
const press = ( key, options = {} ) => document.activeElement.dispatchEvent( new KeyboardEvent( 'keydown', { key, bubbles: true, cancelable: true, ...options } ) );

// ── Tree rules (pure) ──

test( 'tree: folders first, then README, then files; hidden rules applied', async () => {
  const items = await MockSource.listTree();
  const nodes = Tree.build( items, { ...CONFIG, hiddenFolders: [ 'Images' ] } );
  assertEqual( names( nodes ), [ 'blog', 'code', 'data', 'docs', 'media', 'pages', 'README.md', 'notes.txt' ] );
  assertEqual( names( nodes.find( ( node ) => node.name === 'docs' ).children ), [ 'README.md', 'guide.md', 'paper.pdf' ] );
  assert( names( Tree.build( items ) ).includes( 'Images' ), 'Images shows when not hidden' );
} );

test( 'tree: blog mode sorts months, years and posts newest first', async () => {
  const blog = Tree.build( await MockSource.listTree() ).find( ( node ) => node.name === 'blog' );
  assertEqual( blog.mode, 'blog' );
  assertEqual( names( blog.children ), [ '11-November', '06-June', '2025' ] );
  assertEqual( names( blog.children[ 0 ].children ), [ '2026-11-20-latest.md', '2026-11-02-first.md' ] );
  assertEqual( Tree.latestPost( blog ), 'blog/11-November/2026-11-20-latest.md' );
} );

test( 'tree: what is hidden', () => {
  const show = ( path, config = {}, type = 'file' ) => Tree.isVisible( { path, type }, { ...CONFIG, ...config } );
  assertEqual( [ show( '.github/x.yml' ), show( 'docs/.env' ), show( '.github', {}, 'folder' ) ], [ false, false, false ], 'dot names:' );
  assertEqual( [ show( 'Images/a.png', { hiddenFolders: [ 'images' ] } ), show( 'docs/IMAGES', { hiddenFolders: [ 'images' ] }, 'folder' ) ],
    [ false, false ], 'hidden folders, any depth, any case:' );
  assertEqual( [ show( 'a/secret.md', { hiddenFiles: [ 'secret.md' ] } ), show( 'index.html', { hiddenFiles: [ '/index.html' ] } ),
    show( 'sub/index.html', { hiddenFiles: [ '/index.html' ] } ) ], [ false, false, true ], 'hidden files; "/" anchors to the root:' );
  assertEqual( [ show( 'index.bak', { hiddenFiles: [ 'other.md' ] } ), show( 'sub/index.bak' ) ], [ false, false ], 'index.bak always:' );
  assertEqual( [ show( 'notes-2026-11-21-08-30.md' ), show( 'README 2026 09 18.md' ), show( '2026-01-04-essay.md' ),
    show( 'notes-2026-11-21-08-30.md', { hideDatedBackups: false } ) ], [ false, false, true, true ], 'dated backups:' );
} );

test( 'tree: the root README is the shortest README name', () => {
  const items = [ 'README RFP.md', 'README.md', 'docs/README.md', 'readme-old-2026-01-01.md' ].map( ( path ) => ( { path, type: 'file' } ) );
  assertEqual( Tree.readmeIn( '', items ), 'README.md' );
  assertEqual( Tree.readmeIn( 'docs', items ), 'docs/README.md' );
  assertEqual( Tree.readmeIn( 'none', items ), '' );
} );

test( 'tree: a folder opens its index.html, else its README; the root keeps its README', () => {
  const items = [ 'index.html', 'README.md', 'app/README.md', 'app/index.html', 'app/sub/index.html', 'old/INDEX.HTM', 'docs/README.md', 'docs/index-notes.html' ]
    .map( ( path ) => ( { path, type: 'file' } ) );
  assertEqual( [ Tree.opensIn( '', items ), Tree.opensIn( 'app', items ), Tree.opensIn( 'old', items ), Tree.opensIn( 'docs', items ), Tree.opensIn( 'none', items ) ],
    [ 'README.md', 'app/index.html', 'old/INDEX.HTM', 'docs/README.md', '' ] );
  assertEqual( Content.fileFor( 'app', [ ...items, { path: 'app', type: 'folder' } ] ), 'app/index.html', 'a folder in the address:' );
} );

test( 'shell: the rights line follows rightsOwners', () => {
  const line = ( owner, rightsOwners ) => Shell.rightsLine( owner, { ...CONFIG, rightsText: 'No rights reserved', rightsOwners }, 2026 );
  assertEqual( Config.defaults.rightsText, '', 'no rights text by default:' );
  assertEqual( Shell.rightsLine( 'mock', CONFIG, 2026 ), '© 2026 mock' );
  assertEqual( line( 'mock', null ), '© 2026 mock · No rights reserved' );
  assertEqual( line( 'Mock', [ 'mock' ] ), '© 2026 Mock · No rights reserved' );
  assertEqual( line( 'mock', [ 'someone-else' ] ), '© 2026 mock' );
  assertEqual( line( 'mock', [] ), '© 2026 mock' );
  assertEqual( line( '', null ), '' );
} );

test( 'shell: the footer links the license file at the top level', async () => {
  const file = ( path ) => ( { path, type: 'file' } );
  assertEqual( Shell.licensePath( [ file( 'README.md' ), file( 'LICENSE' ) ] ), 'LICENSE' );
  assertEqual( Shell.licensePath( [ file( 'license.md' ) ] ), 'license.md' );
  assertEqual( Shell.licensePath( [ file( 'COPYING.txt' ) ] ), 'COPYING.txt' );
  assertEqual( Shell.licensePath( [ file( 'docs/LICENSE' ), file( 'license-notes.md' ) ] ), '', 'only the top level, only the plain name:' );
  MockSource.files.LICENSE = 'MIT License';
  try {
    const view = await mountMock();
    const link = view.find( '.app-footer a[href="#LICENSE"]' );
    assert( link && link.textContent === 'License', view.find( '.app-footer' ).innerHTML );
    view.done();
  } finally { delete MockSource.files.LICENSE; }
  const view = await mountMock();
  assert( ! view.find( '.app-footer a[href="#LICENSE"]' ), 'no license file, no link' );
  view.done();
} );

test( 'shell: the title links (SPEC §6 Header)', () => {
  assertEqual( Shell.titleLinks( 'pushme-pullyou', 'tootoo-next' ), {
    github: 'https://github.com/pushme-pullyou/tootoo-next',
    home: 'https://pushme-pullyou.github.io/',
    pages: 'https://pushme-pullyou.github.io/tootoo-next/',
  } );
  assertEqual( Shell.titleLinks( 'Theo-Armour', 'theo-armour.github.io' ).pages, '', 'the site repo has no repo link:' );
  assertEqual( Shell.titleLinks( 'Theo-Armour', 'theo-armour.github.io' ).home, 'https://theo-armour.github.io/' );
  assertEqual( Shell.titleLinks( '', '' ), { github: '', home: '', pages: '' } );
} );

test( 'shell: the app name is hidden when it repeats the repo name', () => {
  assertEqual( [ Shell.sameName( 'TooToo Next', 'tootoo-next' ), Shell.sameName( 'Pages', 'theo-armour.github.io' ),
    Shell.sameName( 'TooToo', 'mock-repo' ), Shell.sameName( '', '' ) ], [ true, false, false, false ] );
} );

test( 'shell: the app name shows only when the install names itself', () => {
  assertEqual( [ Shell.showsAppName( 'Pages', 'theo-armour.github.io' ), Shell.showsAppName( undefined, 'genealogy' ),
    Shell.showsAppName( 'TooToo Next', 'tootoo-next' ), Shell.showsAppName( 'Sandbox', '' ) ], [ true, false, false, true ] );
} );

test( 'shell: About gives the build date and a description (SPEC §6 Page head and About)', () => {
  assertEqual( [ Shell.builtText( '2026-12-12 20:15' ), Shell.builtText( '2026-11-23' ), Shell.builtText( 'dev' ), Shell.builtText( '' ) ],
    [ ' · built 2026-12-12 20:15', ' · built 2026-11-23', '', '' ], 'with the time, and an older date-only stamp:' );
  assertEqual( Shell.description( 'My family history' ), 'My family history', 'the install\'s own wins:' );
  assertEqual( CONFIG.description, '', 'no description by default:' );
} );

test( 'settings: startFile, links and noindex (SPEC §6 Start file, links, noindex)', async () => {
  const items = await MockSource.listTree();
  const start = ( startFile ) => Content.startPath( { startFile }, items );
  assertEqual( [ start( '' ), start( 'notes.txt' ), start( '/docs/guide.md' ), start( 'docs' ), start( 'docs/' ), start( 'no-such.md' ), start( 'media' ) ],
    [ 'README.md', 'notes.txt', 'docs/guide.md', 'docs/README.md', 'docs/README.md', 'README.md', 'README.md' ], 'the start file:' );
  assertEqual( Shell.linksHtml( [ { label: 'A & B', url: 'https://example.com/?a=1&b=2' }, { label: 'no url' }, { label: 'x', url: 'javascript:alert(1)' }, null ] ),
    '<a href="https://example.com/?a=1&amp;b=2">A &amp; B</a>', 'links:' );
  assertEqual( [ Shell.linksHtml( [] ), Shell.linksHtml( 'oops' ), CONFIG.links.length ], [ '', '', 0 ], 'no links by default:' );
  assertEqual( [ Shell.robotsHtml( { noindex: true } ), Shell.robotsHtml( { noindex: false } ), CONFIG.noindex ],
    [ '<meta name="robots" content="noindex">', '', false ], 'noindex:' );
} );

test( 'settings: darkMode and bodyFont (SPEC §6 Dark mode and text font)', () => {
  const starts = ( mode ) => [ Shell.startsDark( mode, true ), Shell.startsDark( mode, false ) ];
  assertEqual( [ starts( 'auto' ), starts( 'dark' ), starts( 'light' ), starts( 'oops' ) ],
    [ [ true, false ], [ true, true ], [ false, false ], [ true, false ] ], 'on a dark device, on a light device:' );
  assertEqual( [ CONFIG.darkMode, CONFIG.bodyFont ], [ 'auto', '' ], 'the defaults:' );
} );

test( 'shell: About links to TooToo, whatever the install sets (sourceRepoUrl is retired)', () => {
  assert( Shell.aboutHtml().includes( '<a href="https://github.com/pushme-pullyou/tootoo">source and updates</a>' ), 'the TooToo link' );
  assertEqual( [ Config.isKnown( 'sourceRepoUrl' ), Config.isKnown( 'view' ) ], [ false, false ], 'retired settings:' );
} );

test( 'content: the file on GitHub (SPEC §6 File header)', () => {
  assertEqual( Content.githubUrl( 'pushme-pullyou', 'tootoo-next', '', 'docs/my notes.md' ),
    'https://github.com/pushme-pullyou/tootoo-next/blob/HEAD/docs/my%20notes.md' );
  assertEqual( Content.githubUrl( 'o', 'r', 'feature/x', 'a.md' ), 'https://github.com/o/r/blob/feature/x/a.md', 'a branch with a slash:' );
  assertEqual( Content.githubUrl( '', '', '', 'a.md' ), '', 'no repo, no link:' );
} );

// ── The mounted view ──

test( 'view: mounts on the mock and opens the README', async () => {
  const view = await mountMock();
  assertEqual( view.find( '.app-name' ).textContent, 'TooToo' );
  assertEqual( view.find( '.repo-links' ).textContent, 'mock / mock-repo' );
  assertEqual( [ ...view.find( '.app-header' ).querySelectorAll( '.icon-link, .repo-links a, .brand' ) ].map( ( link ) => link.getAttribute( 'href' ) ),
    [ 'https://github.com/mock/mock-repo', 'https://mock.github.io/', 'https://mock.github.io/mock-repo/', location.pathname ], 'icon, owner, repo, app name:' );
  assert( view.find( '.icon-link svg' ), 'the GitHub mark when faviconFile is empty' );
  assert( view.find( '.brand' ).hidden, 'no name of its own (the default TooToo), so the app name is hidden' );
  assert( view.find( '.app-footer' ).textContent.startsWith( '© ' ), 'no footer' );
  assertEqual( state.currentPath, 'README.md' );
  assertEqual( view.find( '.file-body h1' ).textContent, 'Mock repo', 'README rendered:' );
  assertEqual( view.find( '.tree-count' ).textContent, '17 files' );
  assert( ! view.find( '.tree' ).textContent.includes( 'index.bak' ), 'index.bak should be hidden' );
  assertEqual( location.hash, '#README.md' );
  view.done();
} );

test( 'view: back to top in the files and in the open file (SPEC §6 Back to top)', async () => {
  const view = await mountMock();
  for ( const name of [ '.sidebar', '.content' ] ) {
    const panel = view.find( name );
    const button = panel.querySelector( '.to-top' );
    assert( button.hidden, `${ name }: hidden at the top` );
    panel.style.cssText = 'display: block; height: 200px; overflow: auto;';   // a scrolling panel, with or without styles.css
    panel.insertAdjacentHTML( 'afterbegin', '<div class="tall" style="height: 3000px"></div>' );
    panel.scrollTop = 500;
    panel.dispatchEvent( new Event( 'scroll' ) );
    assert( ! button.hidden, `${ name }: shown after scrolling (scrollTop ${ panel.scrollTop })` );
    const asked = [];
    panel.scrollTo = ( options ) => asked.push( options.top );
    button.click();
    assertEqual( asked, [ 0 ], `${ name }: a click asks for the top:` );
    panel.scrollTop = 0;
    panel.dispatchEvent( new Event( 'scroll' ) );
    assert( button.hidden, `${ name }: hidden again at the top` );
    panel.querySelector( '.tall' ).remove();
  }
  view.done();
} );

test( 'view: selecting a file emits file-selected, then file-rendered', async () => {
  const view = await mountMock();
  const seen = [];
  const selected = ( detail ) => seen.push( [ 'file-selected', detail.path ] );
  const rendered = ( detail ) => seen.push( [ 'file-rendered', detail.path ] );
  Events.on( 'file-selected', selected );
  Events.on( 'file-rendered', rendered );
  await Content.open( 'docs/guide.md' );
  Events.off( 'file-selected', selected );
  Events.off( 'file-rendered', rendered );
  assertEqual( seen, [ [ 'file-selected', 'docs/guide.md' ], [ 'file-rendered', 'docs/guide.md' ] ] );
  assertEqual( view.find( '.breadcrumbs' ).textContent.trim(), 'docs / guide.md', 'no repo name first:' );
  assertEqual( view.find( '.breadcrumbs .github-link' ).getAttribute( 'href' ), 'https://github.com/mock/mock-repo/blob/HEAD/docs/guide.md', 'the file on GitHub:' );
  assert( view.find( '.breadcrumbs a[href="#docs/README.md"]' ), 'docs links to its README' );
  assertEqual( view.find( '.tree-item.active' ).dataset.path, 'docs/guide.md' );
  assert( view.find( 'details[data-path="docs"]' ).open, 'docs opened to show the active file' );
  view.done();
} );

test( 'view: a deep link opens the file', async () => {
  const view = await mountMock();
  const rendered = nextEvent( 'file-rendered', ( detail ) => detail.path === 'data/table.csv' );
  location.hash = 'data/table.csv#top';
  await rendered;
  assertEqual( state.currentPath, 'data/table.csv' );
  assertEqual( view.find( '.file-body td' ).textContent, 'apples', 'CSV table shown:' );
  view.done();
} );

test( 'view: the tab is named by a Markdown page\'s own heading (agenda 2026-12-25, job 5)', async () => {
  const view = await mountMock();
  await Content.open( 'docs/guide.md' );
  assertEqual( document.title, `Guide · ${ CONFIG.appName }`, 'the heading, not guide.md:' );
  await Content.open( 'data/table.csv' );
  assertEqual( document.title, `table.csv · ${ CONFIG.appName }`, 'other types keep the file name:' );
  view.done();
} );

test( 'view: a heading jump clears the bar, and Back returns to the place left (agenda 2026-12-25, job 2)', async () => {
  const view = await mountMock();
  const scroller = view.find( '.content' );
  scroller.style.cssText = 'display: block; height: 200px; overflow: auto;';   // a scrolling panel, with or without styles.css
  view.find( '.file-body' ).insertAdjacentHTML( 'beforeend', '<div style="height: 3000px"></div>' );
  const drawn = view.find( '.file-body' ).firstElementChild;
  const jumped = () => new Promise( ( resolve ) => window.addEventListener( 'hashchange', () => setTimeout( resolve, 0 ), { once: true } ) );
  // The reader scrolls down, and the place is kept with the address once scrolling stops.
  scroller.scrollTop = 700;
  scroller.dispatchEvent( new Event( 'scroll' ) );
  await new Promise( ( resolve ) => setTimeout( resolve, 300 ) );
  assertEqual( history.state, { top: 700 }, 'the place is kept with the history entry:' );
  // A link to a heading in the open file.
  let after = jumped();
  location.hash = 'README.md#getting-started';
  await after;
  const heading = view.find( '#getting-started' );
  assertEqual( heading.style.scrollMarginTop, `${ view.find( '.file-header' ).offsetHeight }px`, 'the heading stops below the bar:' );
  assert( scroller.scrollTop < 700, `scrolled to the heading (scrollTop ${ scroller.scrollTop })` );
  // Back: the same file is not drawn again, and the reader is where they were.
  after = jumped();
  history.back();
  await after;
  assertEqual( [ scroller.scrollTop, view.find( '.file-body' ).firstElementChild === drawn ], [ 700, true ], 'Back returns to the place, without a redraw:' );
  view.done();
} );

test( 'view: the ⋯ button opens and shuts the file\'s buttons (agenda 2026-12-25, job 4)', async () => {
  const view = await mountMock();
  const header = view.find( '.file-header' );
  const menu = view.find( '.menu-button' );
  const shown = () => [ header.classList.contains( 'menu-open' ), menu.getAttribute( 'aria-expanded' ) ];
  assertEqual( shown(), [ false, 'false' ], 'shut to begin with:' );
  menu.click();
  assertEqual( shown(), [ true, 'true' ], '⋯ opens it:' );
  menu.click();
  assertEqual( shown(), [ false, 'false' ], '⋯ again shuts it:' );
  menu.click();
  document.body.click();
  assertEqual( shown(), [ false, 'false' ], 'a tap elsewhere shuts it:' );
  menu.click();
  await Content.open( 'docs/guide.md' );
  assertEqual( shown(), [ false, 'false' ], 'another file shuts it:' );
  view.done();
} );

test( 'search: words match one by one, whatever the capitals or accents (agenda 2026-12-25, job 1)', () => {
  assert( Tree.matches( 'README-Sergei-Vladimirovich-Kudashev-1863-1933.md', 'Sergei Kudashev' ), 'a name with a word between the two' );
  assert( Tree.matches( 'Hélène-Koudacheff.md', 'koudacheff helene' ), 'any order, no accents' );
  assert( ! Tree.matches( 'Hélène-Koudacheff.md', 'helene rasputin' ), 'every word must be there' );
  assertEqual( Search.markHtml( 'Chère Hélène & Co', [ 'helene' ] ), 'Chère <mark>Hélène</mark> &amp; Co', 'marked in the text as written:' );
  const result = Search.resultFor( 'a/b.md', 'Intro\n\n# The   title #\n\nOne two one.', [ 'one' ] );
  assertEqual( [ result.title, result.count ], [ 'The   title', 2 ], 'the page\'s own heading, and the count:' );
} );

test( 'view: Enter searches the pages, a result opens at the match, Escape restores the tree (agenda 2026-12-25, job 1)', async () => {
  const view = await mountMock();
  const filter = view.find( '.tree-filter' );
  const results = view.find( '.search-results' );
  const search = async ( query ) => {
    filter.value = query;
    filter.dispatchEvent( new Event( 'input' ) );
    filter.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Enter' } ) );
    await Search.done;
  };
  await search( 'docs' );
  assertEqual( [ view.find( '.tree' ).hidden, results.hidden ], [ true, false ], 'the results take the tree\'s place:' );
  assertEqual( results.querySelector( '.tree-count' ).textContent, '2 pages mention docs' );
  assertEqual( [ ...results.querySelectorAll( '.tree-item' ) ].map( ( item ) => item.dataset.path ), [ 'docs/README.md', 'README.md' ], 'most matches first:' );
  await search( 'INSTALL nothing' );
  const link = results.querySelector( '.tree-item' );
  assertEqual( [ link.dataset.path, link.querySelector( 'strong' ).textContent, link.querySelectorAll( 'mark' ).length ], [ 'docs/guide.md', 'Guide', 3 ], 'the heading and the marked line:' );
  const drawn = new Promise( ( resolve ) => { const once = () => { Events.off( 'file-rendered', once ); resolve(); }; Events.on( 'file-rendered', once ); } );
  link.click();
  await drawn;
  const marks = [ ...view.box.querySelectorAll( '.file-body mark.found' ) ].map( ( mark ) => mark.textContent );
  assertEqual( [ state.currentPath, marks ], [ 'docs/guide.md', [ 'Install', 'Nothing', 'install' ] ], 'the page opens with the words marked:' );
  await search( 'zebra' );
  assertEqual( results.textContent.trim(), 'No page mentions zebra' );
  filter.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Escape' } ) );
  assertEqual( [ view.find( '.tree' ).hidden, results.hidden, view.find( '.tree-count' ).textContent ], [ false, true, '17 files' ], 'Escape brings the tree back:' );
  view.done();
} );

test( 'view: a folder with pictures has a gallery (agenda 2026-12-25, job 7)', async () => {
  const view = await mountMock();
  const rows = [ ...view.box.querySelectorAll( '.gallery-row' ) ].map( ( row ) => row.dataset.path );
  assertEqual( [ rows, view.find( '.tree-count' ).textContent ], [ [ 'media/' ], '17 files' ], 'one row, for the folder with two pictures, and not counted as a file:' );
  await Content.open( 'media/' );
  const tiles = [ ...view.box.querySelectorAll( '.gallery a' ) ];
  assertEqual( tiles.map( ( tile ) => tile.getAttribute( 'href' ) ), [ '#media/logo.svg', '#media/pixel.png' ], 'the pictures, not the video:' );
  assertEqual( [ view.find( '.breadcrumbs strong' ).textContent, document.title, view.find( '.file-actions' ).style.display ],
    [ '🖼 Gallery', `🖼 media · ${ CONFIG.appName }`, 'none' ], 'the bar and the tab name it; no file buttons:' );
  const image = tiles[ 1 ].querySelector( 'img' );
  assertEqual( image.getAttribute( 'src' ), null, 'not fetched until it comes near:' );
  Gallery.onNear( [ { isIntersecting: true, target: image } ] );
  await new Promise( ( resolve ) => setTimeout( resolve, 50 ) );
  assert( image.src.startsWith( 'blob:' ), `fetched once near (${ image.src })` );
  await Content.open( 'media/pixel.png' );
  assertEqual( view.find( '.file-actions' ).style.display, '', 'a file has its buttons back:' );
  await Content.open( 'docs/' );
  assertEqual( view.find( '.file-body' ).textContent, 'Not found: docs/', 'a folder without pictures has none:' );
  view.done();
} );

test( 'view: a missing file says so', async () => {
  const view = await mountMock();
  await Content.open( 'no/such.md' );
  assertEqual( view.find( '.file-body' ).textContent, 'Not found: no/such.md' );
  view.done();
} );

test( 'view: a folder in the address opens its README', async () => {
  const view = await mountMock();
  assertEqual( Content.fileFor( 'docs' ), 'docs/README.md' );
  assertEqual( Content.fileFor( 'docs/guide.md' ), 'docs/guide.md', 'a file stays itself:' );
  await Content.open( 'docs' );
  assertEqual( state.currentPath, 'docs/README.md' );
  assertEqual( view.find( '.file-body h1' ).textContent, 'Docs' );
  view.done();
} );

test( 'view: New tab opens what the pane shows (SPEC §6 New tab)', async () => {
  // Like GitHub with a token: every file arrives with the same label, whatever its type.
  const mislabelled = async ( path ) => new Blob( [ await MockSource.readBlob( path ) ], { type: 'application/vnd.github.raw+json' } );
  const view = await mountMock( { ...MockSource, readBlob: mislabelled, fileUrl: async ( path ) => URL.createObjectURL( await mislabelled( path ) ) } );
  const typeOf = async ( path ) => ( await ( await fetch( await Content.tabUrl( path ) ) ).blob() ).type;
  const opened = [];
  const realOpen = window.open;
  const realUrl = HtmlLoader.realUrl;
  window.open = ( url ) => { opened.push( url ); };
  const isPage = async ( url ) => ( await ( await fetch( url ) ).text() ).includes( '<iframe sandbox=' );
  try {
    await Content.open( 'pages/demo.html' );
    view.find( '[data-action=tab]' ).click();
    await waitFor( () => opened.length === 1 );
    assert( await isPage( opened[ 0 ] ), 'an HTML file opens as a page' );
    Shell.save( 'raw:html', true );
    assert( ! await isPage( await Content.tabUrl( 'pages/demo.html' ) ), 'with Raw on, the file itself' );
    Shell.save( 'raw:html', false );
    assertEqual( await ( await fetch( await Content.tabUrl( 'docs/guide.md' ) ) ).text(), await MockSource.readText( 'docs/guide.md' ), 'a text file opens as its text:' );
    assertEqual( [ await typeOf( 'media/pixel.png' ), await typeOf( 'docs/paper.pdf' ), await typeOf( 'media/clip.mp4' ) ],
      [ 'image/png', 'application/pdf', 'video/mp4' ], 'an image, a PDF and a video are labelled as what they are:' );
    // An SVG never opens on its own: its scripts would run as this site. It opens as a page holding it in an <img>.
    const svgPage = await ( await fetch( await Content.tabUrl( 'media/logo.svg' ) ) ).blob();
    const svgCopy = ( ( await svgPage.text() ).match( /<img src="(blob:[^"]+)"/ ) || [] )[ 1 ] || '';
    assertEqual( svgPage.type, 'text/html', 'an SVG opens as a page:' );
    assertEqual( svgCopy && ( await ( await fetch( svgCopy ) ).blob() ).type, 'image/svg+xml', 'with the SVG in an <img>:' );
    assertEqual( [ await typeOf( 'docs/guide.md' ), await typeOf( 'notes.txt' ) ], [ 'text/plain;charset=utf-8', 'text/plain;charset=utf-8' ], 'text is labelled as text:' );
    Shell.save( 'raw:svg', true );
    assertEqual( await typeOf( 'media/logo.svg' ), 'text/plain;charset=utf-8', 'an SVG with Raw on opens as its source:' );
    Shell.save( 'raw:svg', false );

    // A file with a real address opens there, whatever its type, and whether Raw is on or not.
    HtmlLoader.realUrl = async ( file ) => `https://mock.github.io/mock-repo/${ file.path }`;
    Shell.save( 'raw:html', true );
    assertEqual( [ await Content.tabUrl( 'pages/demo.html' ), await Content.tabUrl( 'media/pixel.png' ), await Content.tabUrl( 'docs/guide.md' ) ],
      [ 'https://mock.github.io/mock-repo/pages/demo.html', 'https://mock.github.io/mock-repo/media/pixel.png', 'https://mock.github.io/mock-repo/docs/guide.md' ],
      'the real address:' );
  } finally {
    HtmlLoader.realUrl = realUrl;
    Shell.save( 'raw:html', false );
    Shell.save( 'raw:svg', false );   // a failed run must not leave Raw on for the next one
    window.open = realOpen;
    view.done();
  }
} );

test( 'view: the filter finds names with hyphens or spaces, and Escape restores the tree', async () => {
  const view = await mountMock();
  const filter = view.find( '.tree-filter' );
  const shown = () => [ ...view.box.querySelectorAll( '.tree-item:not(.is-hidden)' ) ].filter( Tree.isShown ).map( ( item ) => item.dataset.path );
  assert( Tree.matches( '2025-12-01-last-year.md', 'Last Year' ) && Tree.matches( '2025-12-01-last-year.md', 'last-year' ), 'matches' );
  filter.value = 'last year';
  filter.dispatchEvent( new Event( 'input' ) );
  assertEqual( shown(), [ 'blog/2025/2025-12-01-last-year.md' ] );
  assertEqual( view.find( '.tree-count' ).textContent, '1 match' );
  filter.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Escape' } ) );
  assertEqual( view.find( '.tree-count' ).textContent, '17 files' );
  assert( ! view.find( 'details[data-path="blog"]' ).open, 'blog closes again' );
  // A match opened while filtering stays in sight once the filter is cleared.
  filter.value = 'last year';
  filter.dispatchEvent( new Event( 'input' ) );
  await Content.open( 'blog/2025/2025-12-01-last-year.md' );
  filter.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Escape' } ) );
  assert( Tree.isShown( view.find( '.tree-item.active' ) ), 'the open file is still shown' );
  view.done();
} );

test( 'view: keyboard moves through the tree and opens files', async () => {
  const view = await mountMock();
  const rowText = () => document.activeElement.textContent.trim();
  view.find( '.tree summary' ).focus();
  assertEqual( rowText(), '📁 blog' );
  press( 'ArrowDown' );
  assertEqual( rowText(), '📁 code' );
  press( 'ArrowRight' );
  assert( view.find( 'details[data-path="code"]' ).open, 'ArrowRight opens the folder' );
  const rendered = nextEvent( 'file-rendered', ( detail ) => detail.path === 'code/app.js' );
  press( 'ArrowDown' );
  assertEqual( document.activeElement.dataset.path, 'code/app.js' );
  await rendered;
  press( 'ArrowLeft' );
  assertEqual( rowText(), '📁 code', 'ArrowLeft goes to the folder:' );
  press( 'ArrowLeft' );
  assert( ! view.find( 'details[data-path="code"]' ).open, 'ArrowLeft closes the folder' );
  press( 'End' );
  assertEqual( document.activeElement.dataset.path, 'notes.txt' );
  press( '/' );
  assertEqual( document.activeElement, view.find( '.tree-filter' ) );
  press( '\\' );
  assert( view.find( '.tree' ).contains( document.activeElement ), '\\ goes back to the tree' );
  // Narrow windows start collapsed, so check that Ctrl+B flips the state, whatever it was.
  const hidden = () => view.box.classList.contains( 'sidebar-hidden' );
  const before = hidden();
  press( 'b', { ctrlKey: true } );
  assertEqual( hidden(), ! before, 'Ctrl+B flips the files:' );
  press( 'b', { ctrlKey: true } );
  assertEqual( hidden(), before, 'and back:' );
  view.done();
} );

test( 'view: on file://, a folder picked in the start panel replaces the panel with its README', async () => {
  // The real startup path (no source given), with a fake picker that returns fakeClone() from test-sources.js.
  if ( location.protocol !== 'file:' ) { return; }   // the start panel only shows on file:// (the suite also runs on Pages)
  const picker = window.showDirectoryPicker;
  window.showDirectoryPicker = async () => fakeClone();
  const box = document.createElement( 'div' );
  box.style.cssText = 'position: absolute; left: -10000px; top: 0; width: 900px; height: 600px;';
  document.body.append( box );
  try {
    const mounted = BrowserView.mount( box );
    await waitFor( () => box.querySelector( '.start-panel button' ) );
    [ ...box.querySelectorAll( '.start-panel button' ) ].find( ( button ) => button.textContent.includes( 'Open folder' ) ).click();
    await mounted;
    assertEqual( box.querySelector( '.file-body h1' ) && box.querySelector( '.file-body h1' ).textContent, 'Pages', 'README shown:' );
    assert( ! box.querySelector( '.start-panel' ), 'the start panel is gone' );
    assert( ! box.querySelector( '.file-header' ).hidden, 'the file header shows' );
    assertEqual( box.querySelector( '.repo-links' ).textContent, 'theo-armour / pages', 'a clone: owner / repo, as online:' );
    const github = box.querySelector( '.breadcrumbs .github-link' );
    assertEqual( [ github.getAttribute( 'href' ), github.title ],
      [ 'https://github.com/theo-armour/pages/blob/main/README.md', 'On GitHub (may differ from your local copy)' ], 'a clone links to the pushed file:' );
  } finally {
    window.showDirectoryPicker = picker;
    BrowserView.unmount();
    box.remove();
    history.replaceState( null, '', location.pathname + location.search );
    document.title = 'TooToo tests';
  }
} );

test( 'view: a token error shows its message and opens the token panel', async () => {
  const failing = { ...MockSource, listTree: async () => { throw GitHub.errorFor( 'rate-limit' ); } };
  const view = await mountMock( failing );
  assert( view.find( '.file-body' ).textContent.includes( '60 requests an hour' ), 'no message' );
  assert( ! view.find( '.panel' ).hidden && view.find( '.panel .token-input' ), 'token panel not open' );
  assert( view.find( '.panel a[href="https://github.com/mock/mock-repo"]' ), 'the panel links to the repo on GitHub' );
  view.done();
} );

test( 'view: About and the token open as a pop-up, closed by Escape or a click outside (SPEC §6 Pop-up panels)', async () => {
  const view = await mountMock();
  const panel = view.find( '.panel' );
  const about = view.find( '[data-action=about]' );
  assert( panel.hidden && ! view.find( '.content' ).contains( panel ), 'starts closed, and outside the scrolling page' );
  about.click();
  assert( ! panel.hidden && panel.textContent.includes( 'source and updates' ), 'About opens' );
  document.dispatchEvent( new KeyboardEvent( 'keydown', { key: 'Escape', bubbles: true } ) );
  assert( panel.hidden, 'Escape closes it' );
  about.click();
  panel.querySelector( 'p' ).click();
  assert( ! panel.hidden, 'a click inside keeps it open' );
  view.find( '.file-body' ).click();
  assert( panel.hidden, 'a click outside closes it' );
  view.find( '[data-action=token]' ).click();
  assertEqual( [ panel.dataset.open, document.activeElement.className ], [ 'token', 'token-input' ], 'the token pop-up, ready to type in:' );
  // Save with an empty box changes nothing: only Remove removes a saved token.
  const realStorage = GitHub.storage;
  const store = new Map( [ [ GitHub.tokenKey(), 'abc' ] ] );
  GitHub.storage = () => ( { getItem: ( k ) => store.get( k ) ?? null, setItem: ( k, v ) => store.set( k, v ), removeItem: ( k ) => store.delete( k ) } );
  panel.querySelector( '[data-action=save-token]' ).click();
  GitHub.storage = realStorage;
  assertEqual( [ store.get( GitHub.tokenKey() ), panel.dataset.open ], [ 'abc', 'token' ], 'an empty Save keeps the token and the pop-up:' );
  about.click();
  assertEqual( panel.dataset.open, 'about', 'the other button switches the pop-up:' );
  about.click();
  assert( panel.hidden, 'the same button closes it' );
  view.done();
} );
