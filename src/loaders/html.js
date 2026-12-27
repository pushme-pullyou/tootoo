// html.js: an HTML page, running in a frame, with a Raw view of its source.
//
// Where it can, the frame loads the real page, so its own scripts, styles and images work:
//   - on the repo's own Pages site, the published page;
//   - on file:// with a picked folder, the file beside this page, when it's the same file.
// Otherwise it gets a blob copy, where relative links and assets may not load. The blob copy
// is sandboxed, so it can't read this page's storage. The real page isn't: only open HTML you trust.
// A TooToo page is never previewed inside TooToo, so the app can't show itself forever.

const HtmlLoader = {

  extensions: [ 'html', 'htm' ],
  toggle: () => true,

  isTooToo: ( text ) => text.includes( 'TOOTOO_CONFIG' ),

  sandbox: 'allow-scripts allow-forms allow-popups',   // for a blob copy: everything but this page's storage

  // The published page, when this app runs on the repo's own <owner>.github.io site.
  // here: this page's address (a test passes its own).
  pagesUrl: ( path, here = location ) => {
    const host = `${ state.owner.toLowerCase() }.github.io`;
    if ( ! state.source || state.source.name !== 'github' || here.hostname !== host ) { return ''; }
    // Pages publishes one branch. With another asked for in the address (?branch=), only a copy shows the right file.
    const asked = new URLSearchParams( here.search ).get( 'branch' );
    if ( asked && asked !== CONFIG.branch ) { return ''; }
    if ( state.repo.toLowerCase() === host ) { return `${ here.origin }/${ Router.encodePath( path ) }`; }
    const first = here.pathname.split( '/' ).filter( Boolean )[ 0 ] || '';
    return first.toLowerCase() === state.repo.toLowerCase() ? `${ here.origin }/${ first }/${ Router.encodePath( path ) }` : '';
  },

  // On file://, the picked folder is often the folder this page sits in: use the real file if it matches.
  localUrl: async ( file ) => {
    if ( location.protocol !== 'file:' || file.source.name !== 'local' ) { return ''; }
    const url = new URL( Router.encodePath( file.path ), location.href ).href;
    try {
      const blob = await ( await fetch( url ) ).blob();
      return blob.size === file.size ? url : '';
    } catch ( error ) { return ''; }
  },

  // The file's real address when there is one, else ''. It is the app's address with the # dropped:
  // …/tootoo/#docs/a.html → …/tootoo/docs/a.html. Used for the frame here, and by ↗ New tab for every type.
  realUrl: async ( file ) => HtmlLoader.pagesUrl( file.path ) || HtmlLoader.localUrl( file ),

  // A page for a new tab: the copy in a full-window frame, behind the same sandbox as in the pane.
  // The copy sits in srcdoc, so only & and " need escaping.
  wrapper: ( name, text ) => `<!DOCTYPE html><meta charset="UTF-8"><title>${ Shell.escape( name ) }</title>
<style>html, body { height: 100%; margin: 0; } iframe { display: block; width: 100%; height: 100%; border: 0; }</style>
<iframe sandbox="${ HtmlLoader.sandbox }" srcdoc="${ text.replace( /&/g, '&amp;' ).replace( /"/g, '&quot;' ) }"></iframe>`,

  // What ↗ New tab opens for a page with no real address: a sandboxed copy (SPEC.md §6 New tab).
  // '' for a TooToo page: a copy of it can't run, so the caller opens the file itself.
  tabUrl: async ( file ) => {
    const text = await file.source.readText( file.path );
    if ( HtmlLoader.isTooToo( text ) ) { return ''; }
    return URL.createObjectURL( new Blob( [ HtmlLoader.wrapper( file.name, text ) ], { type: 'text/html' } ) );
  },

  render: async ( file, element ) => {
    const text = await file.source.readText( file.path );
    if ( HtmlLoader.isTooToo( text ) ) {
      element.innerHTML = '<p class="message">This is a TooToo page, so it isn\'t previewed inside TooToo. Use ↗ New tab, or Raw for its source.</p>';
      return;
    }
    const real = await HtmlLoader.realUrl( file );
    const frame = document.createElement( 'iframe' );
    frame.className = 'html-view';
    frame.title = file.name;
    // A blob copy would run as this page's own site, able to read the saved GitHub token.
    // The sandbox (no allow-same-origin) keeps its scripts running but walled off.
    if ( ! real ) { frame.setAttribute( 'sandbox', HtmlLoader.sandbox ); }
    frame.src = real || Loaders.track( URL.createObjectURL( new Blob( [ text ], { type: 'text/html' } ) ) );
    element.replaceChildren( frame );
  },

};
