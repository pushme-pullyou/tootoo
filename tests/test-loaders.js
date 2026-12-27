// test-loaders.js: Stage 4, each sample file renders the right element; libraries load once;
// unknown types fall back. Markdown and code need marked, DOMPurify and highlight.js from the CDN.

// Renders one mock file into a fresh box, with the mock as the source and its tree in state.
const renderMock = async ( path, options = {} ) => {
  state.source = MockSource;
  state.tree = await MockSource.listTree();
  const box = document.createElement( 'div' );
  const size = MockSource.blobOf( path ).size;
  await Loaders.render( { path, name: path.split( '/' ).pop(), ext: Loaders.extOf( path ), size, source: MockSource }, box, options );
  return box;
};

// Adds files to the mock for one test.
const withMockFiles = async ( files, fn ) => {
  Object.assign( MockSource.files, files );
  try { return await fn(); } finally { Object.keys( files ).forEach( ( path ) => delete MockSource.files[ path ] ); }
};

test( 'loaders: Markdown has headings with ids', async () => {
  const box = await renderMock( 'README.md' );
  assertEqual( box.querySelector( 'h1' ).textContent, 'Mock repo' );
  assertEqual( [ ...box.querySelectorAll( 'h2' ) ].map( ( h ) => h.id ), [ 'getting-started', 'details' ] );
  assertEqual( box.querySelector( 'a' ).getAttribute( 'href' ), '#docs/guide.md', 'a relative link opens in the app:' );
} );

test( 'loaders: Markdown links, images and repeated headings', () => withMockFiles( {
  'docs/links.md': '# Install\n\n# Install\n\n[a](#install) [b](guide.md#install) [c](../README.md) [d](https://example.com) '
    + '[e](missing.md) [f](../blog/) [g](./)\n\n![p](../media/pixel.png)\n\n```js\nconst x = 1;\n```\n',
}, async () => {
  const box = await renderMock( 'docs/links.md' );
  assertEqual( [ ...box.querySelectorAll( 'h1' ) ].map( ( h ) => h.id ), [ 'install', 'install-1' ] );
  const hrefs = [ ...box.querySelectorAll( 'a' ) ].map( ( a ) => a.getAttribute( 'href' ) );
  assertEqual( hrefs, [ '#docs/links.md#install', '#docs/guide.md#install', '#README.md', 'https://example.com', 'missing.md', '../blog/', '#docs/README.md' ], 'a folder without a README stays as written:' );
  assertEqual( box.querySelector( 'a[href^="https"]' ).target, '_blank' );
  assert( box.querySelector( 'img' ).src.startsWith( 'blob:' ), 'the image loads through the source' );
  assert( box.querySelector( 'pre code.hljs .hljs-keyword' ), 'the code block is highlighted' );
} ) );

test( 'loaders: Markdown video and audio load through the source', () => withMockFiles( {
  'docs/clips.md': '<video controls>\n  <source src="../media/clip.mp4" type="video/mp4">\n</video>\n\n<audio controls src="../media/clip.mp4"></audio>\n',
}, async () => {
  const box = await renderMock( 'docs/clips.md' );
  assert( box.querySelector( 'video source' ).src.startsWith( 'blob:' ), 'a <source> inside <video>: ' + box.innerHTML );
  assert( box.querySelector( 'audio' ).src.startsWith( 'blob:' ), 'an <audio src>: ' + box.innerHTML );
} ) );

test( 'loaders: Markdown is sanitized', () => withMockFiles( {
  'docs/unsafe.md': '<img src=x onerror="window.unsafeRan = true">\n\n<script>window.unsafeRan = true</script>\n',
}, async () => {
  const box = await renderMock( 'docs/unsafe.md' );
  assert( ! box.querySelector( 'script' ) && ! box.querySelector( '[onerror]' ), box.innerHTML );
} ) );

test( 'loaders: Markdown shows <!--@@@ … @@@--> and web-page iframes', () => withMockFiles( {
  'docs/frames.md': 'One\n\n<!--@@@\n<iframe src="https://example.com/a.html" width="100%" height="60"></iframe>\n@@@-->\n\n'
    + '<!-- a plain comment <b>stays hidden</b> -->\n\n<!--@@@\n<p class="second">two</p>\n@@@-->\n\n'
    + '<iframe src="secret.html"></iframe>\n\n<iframe src="javascript:alert(1)"></iframe>\n',
}, async () => {
  const box = await renderMock( 'docs/frames.md' );
  const frames = [ ...box.querySelectorAll( 'iframe' ) ].map( ( frame ) => frame.getAttribute( 'src' ) );
  assertEqual( frames, [ 'https://example.com/a.html' ], 'only the web-page iframe stays:' );
  assert( box.querySelector( 'p.second' ), 'every @@@ pair is unwrapped: ' + box.innerHTML );
  assert( ! box.querySelector( 'b' ), 'a plain comment stays hidden: ' + box.innerHTML );
} ) );

test( 'loaders: code is highlighted', async () => {
  const box = await renderMock( 'code/app.js' );
  assert( box.querySelector( 'pre.code-view code.hljs .hljs-keyword' ), box.innerHTML.slice( 0, 200 ) );
} );

test( 'loaders: images, SVG, video', async () => {
  assert( ( await renderMock( 'media/pixel.png' ) ).querySelector( 'img.media-view[alt="pixel.png"]' ), 'png' );
  const svg = ( await renderMock( 'media/logo.svg' ) ).querySelector( 'img' );
  assert( svg && svg.src.startsWith( 'blob:' ), 'svg as an image' );
  assert( ( await renderMock( 'media/logo.svg', { raw: true } ) ).querySelector( 'pre.code-view' ), 'svg raw shows source' );
  const video = ( await renderMock( 'media/clip.mp4' ) ).querySelector( 'video' );
  assert( video && video.controls, 'video' );
  // GitHub with a token gives a blob URL for an image: it is tracked, so opening the next file frees it.
  const blobUrl = await Loaders.urlFor( { ...MockSource, name: 'github' }, 'media/pixel.png' );
  assert( blobUrl.startsWith( 'blob:' ) && Loaders.urls.includes( blobUrl ), 'a token\'s blob URL is tracked' );
  await renderMock( 'notes.txt' );
  assert( ! Loaders.urls.includes( blobUrl ) && ! await fetch( blobUrl ).then( () => true, () => false ), 'and freed when the next file opens' );
} );

test( 'loaders: PDF, CSV and HTML', async () => {
  assert( ( await renderMock( 'docs/paper.pdf' ) ).querySelector( 'iframe.pdf-view' ), 'pdf frame' );
  const table = ( await renderMock( 'data/table.csv' ) ).querySelector( 'table' );
  assertEqual( [ ...table.querySelectorAll( 'th' ) ].map( ( th ) => th.textContent ), [ 'name', 'count' ] );
  assertEqual( table.querySelectorAll( 'tbody tr' ).length, 2 );
  const frame = ( await renderMock( 'pages/demo.html' ) ).querySelector( 'iframe.html-view' );
  assert( frame && frame.src.startsWith( 'blob:' ), 'html frame from a blob copy here' );
  assert( ( await renderMock( 'pages/demo.html', { raw: true } ) ).querySelector( 'pre.code-view' ), 'html raw' );
} );

test( 'loaders: an HTML blob copy is sandboxed, so it cannot reach this page', async () => {
  const box = await renderMock( 'pages/demo.html' );
  const frame = box.querySelector( 'iframe.html-view' );
  assertEqual( frame.getAttribute( 'sandbox' ), 'allow-scripts allow-forms allow-popups', 'no allow-same-origin:' );
  document.body.append( box );
  try {
    await new Promise( ( resolve ) => { frame.addEventListener( 'load', resolve, { once: true } ); setTimeout( resolve, 3000 ); } );
    assertEqual( frame.contentDocument, null, 'the preview runs walled off:' );
  } finally { box.remove(); }
} );

test( 'loaders: a TooToo page is never previewed inside TooToo', () => withMockFiles( {
  'pages/tootoo.html': '<script>window.TOOTOO_CONFIG = {};</script>',
}, async () => {
  const box = await renderMock( 'pages/tootoo.html' );
  assert( ! box.querySelector( 'iframe' ) && box.textContent.includes( 'TooToo page' ), box.innerHTML );
} ) );

test( 'loaders: a file\'s real address is the app\'s address without the # (SPEC §6 New tab)', () => {
  const before = { owner: state.owner, repo: state.repo, source: state.source };
  const at = ( owner, repo, address, path ) => {
    Object.assign( state, { owner, repo, source: { name: 'github' } } );
    return HtmlLoader.pagesUrl( path, new URL( address ) );
  };
  try {
    const jpg = 'examples/images/heritage-front.jpg';
    assertEqual( at( 'Pushme-Pullyou', 'tootoo', `https://pushme-pullyou.github.io/tootoo/#${ jpg }`, jpg ),
      `https://pushme-pullyou.github.io/tootoo/${ jpg }`, 'on the repo\'s own site:' );
    assertEqual( at( 'pushme-pullyou', 'tootoo', `https://pushme-pullyou.github.io/tootoo/?branch=draft#${ jpg }`, jpg ), '', 'another branch (?branch=) has no address here:' );
    assertEqual( at( 'x', 'x.github.io', 'https://x.github.io/index.html#a b.md', 'a b.md' ), 'https://x.github.io/a%20b.md', 'the owner\'s site repo:' );
    assertEqual( at( 'x', 'other', `https://pushme-pullyou.github.io/tootoo/?owner=x&repo=other#${ jpg }`, jpg ), '', 'another repo has no address here:' );
    assertEqual( at( 'pushme-pullyou', 'other', `https://pushme-pullyou.github.io/tootoo/#${ jpg }`, jpg ), '', 'nor the same owner\'s other repo:' );
  } finally { Object.assign( state, before ); }
} );

test( 'loaders: New tab on an HTML page gets a sandboxed copy that runs (SPEC §6 New tab)', () => withMockFiles( {
  // Quotes, an entity and a closing tag: the copy must come through unchanged.
  'pages/tab.html': '<!doctype html><title>Tab &amp; "quotes"</title><p class="a">x</p></iframe>\n<script>'
    + 'let storage; try { storage = String( localStorage.length ); } catch ( error ) { storage = "walled off"; }'
    + ' parent.parent.postMessage( "tab-test:" + storage, "*" );</script>\n',
}, async () => {
  const path = 'pages/tab.html';
  const text = await MockSource.readText( path );
  const url = await HtmlLoader.tabUrl( { path, name: 'tab.html', ext: 'html', size: text.length, source: MockSource } );
  const blob = await ( await fetch( url ) ).blob();
  assertEqual( blob.type, 'text/html', 'the tab gets a page, not source:' );
  const frame = new DOMParser().parseFromString( await blob.text(), 'text/html' ).querySelector( 'iframe' );
  assertEqual( frame.getAttribute( 'sandbox' ), HtmlLoader.sandbox, 'the same walls as in the pane:' );
  assertEqual( frame.getAttribute( 'srcdoc' ), text, 'the copy is the file, unchanged:' );

  // Load the tab's page here: its script must run, and must not reach this page's storage.
  const outer = document.createElement( 'iframe' );
  const heard = new Promise( ( resolve ) => {
    const listen = ( event ) => { if ( String( event.data ).startsWith( 'tab-test:' ) ) { window.removeEventListener( 'message', listen ); resolve( event.data ); } };
    window.addEventListener( 'message', listen );
    setTimeout( () => resolve( 'no message' ), 3000 );
  } );
  outer.src = url;
  document.body.append( outer );
  try { assertEqual( await heard, 'tab-test:walled off', 'the script ran, without storage:' ); } finally { outer.remove(); URL.revokeObjectURL( url ); }
} ) );

test( 'loaders: New tab on a TooToo page has no copy to offer', () => withMockFiles( {
  'pages/tootoo.html': '<script>window.TOOTOO_CONFIG = {};</script>',
}, async () => {
  assertEqual( await HtmlLoader.tabUrl( { path: 'pages/tootoo.html', name: 'tootoo.html', ext: 'html', size: 1, source: MockSource } ), '' );
} ) );

test( 'loaders: plain text, unknown text, unknown binary', () => withMockFiles( { 'misc/settings.conf': 'a = 1\n' }, async () => {
  assert( ( await renderMock( 'notes.txt' ) ).querySelector( 'pre.text-view' ), 'txt' );
  assertEqual( ( await renderMock( 'misc/settings.conf' ) ).querySelector( 'pre.text-view' ).textContent, 'a = 1\n' );
  assert( ( await renderMock( 'data/sample.bin' ) ).textContent.includes( 'No preview' ), 'binary offers download' );
} ) );

test( 'loaders: a library loads once, with a note meanwhile', async () => {
  const fake = { extensions: [ 'fake' ], library: [ '../tests/fake-library.js' ], render: async ( file, element ) => { element.textContent = 'ok'; } };
  Loaders.list.push( fake );
  const notes = [];
  try {
    await withMockFiles( { 'x.fake': 'one', 'y.fake': 'two' }, async () => {
      await renderMock( 'x.fake', { notice: ( text ) => notes.push( text ) } );
      await renderMock( 'y.fake' );
    } );
  } finally { Loaders.list.pop(); }
  assertEqual( window.fakeLibraryLoads, 1 );
  assertEqual( notes, [ 'Loading…' ] );
} );

test( 'loaders: which types toggle, which copy, and path resolving', () => {
  assertEqual( [ 'README.md', 'notes.txt', 'media/logo.svg', 'media/pixel.png', 'data/table.csv', 'pages/demo.html' ].map( Loaders.canToggle ),
    [ true, false, true, false, true, true ] );
  assertEqual( [ 'a.md', 'a.png', 'a.pdf', 'a.zip', 'a.conf' ].map( Loaders.isText ), [ true, false, false, false, true ] );
  assertEqual( Loaders.resolvePath( 'docs/a.md', '../img/x%20y.png' ), 'img/x y.png' );
  assertEqual( Loaders.resolvePath( 'docs/a.md', './b.md' ), 'docs/b.md' );
  assertEqual( Loaders.resolvePath( 'docs/a.md', '/top.md' ), 'top.md' );
  assertEqual( Loaders.resolvePath( 'a.md', '../../out.md' ), '' );
} );

test( 'loaders: CSV quotes, commas and line breaks', () => {
  assertEqual( CsvLoader.parse( 'a,"b, c","say ""hi"""\r\n1,"two\nlines",3' ), [ [ 'a', 'b, c', 'say "hi"' ], [ '1', 'two\nlines', '3' ] ] );
  assertEqual( CsvLoader.parse( 'a\tb\n', '\t' ), [ [ 'a', 'b' ] ] );
} );
