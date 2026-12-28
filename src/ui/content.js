// content.js: the open file, or a folder's gallery (gallery.js). A header with breadcrumbs and actions (raw ↔ rendered, copy,
// new tab, download), then the file itself, drawn by Loaders.render.
// Owns state.currentPath. Emits file-selected, then file-rendered.

const Content = {

  ticket: 0,   // counts opens, so a slow file can't replace a newer one

  // element: the box for the file view. Returns the unmount function.
  mount: ( element ) => {
    element.innerHTML = `
      <div class="file-header" hidden>
        <nav class="breadcrumbs" aria-label="Path"></nav>
        <button type="button" class="menu-button" data-action="menu" title="File actions" aria-expanded="false">⋯</button>
        <span class="file-actions">
          <button type="button" data-action="toggle" hidden></button>
          <button type="button" data-action="copy" title="Copy the text">📋 Copy</button>
          <button type="button" data-action="tab" title="Open in a new tab">↗ New tab</button>
          <button type="button" data-action="download" title="Download the file">⬇ Download</button>
        </span>
      </div>
      <article class="file-body"></article>`;
    const find = ( selector ) => element.querySelector( selector );
    Content.el = { element, scroller: element.closest( '.content' ) || element, header: find( '.file-header' ), crumbs: find( '.breadcrumbs' ), toggle: find( '[data-action=toggle]' ), body: find( '.file-body' ) };
    Content.el.header.addEventListener( 'click', Content.onAction );
    Content.el.scroller.addEventListener( 'scroll', Content.onScroll );
    document.addEventListener( 'click', Content.onOutsideClick );
    Events.on( 'open-requested', Content.onOpenRequested );
    return () => {
      clearTimeout( Content.scrollTimer );
      Content.el.scroller.removeEventListener( 'scroll', Content.onScroll );
      document.removeEventListener( 'click', Content.onOutsideClick );
      Events.off( 'open-requested', Content.onOpenRequested );
    };
  },

  // The page scrolls inside .content, which the browser doesn't restore on Back. So once scrolling stops,
  // the place is kept with the address's own history entry, and Back or Forward returns to it.
  onScroll: () => {
    clearTimeout( Content.scrollTimer );
    Content.scrollTimer = setTimeout( () => history.replaceState( { top: Content.el.scroller.scrollTop }, '' ), 200 );
  },

  // On a narrow screen the file's buttons wait behind ⋯ (styles.css). Open or shut, the bar says which.
  setMenu: ( open ) => {
    Content.el.header.classList.toggle( 'menu-open', open );
    Content.el.header.querySelector( '.menu-button' ).setAttribute( 'aria-expanded', String( open ) );
  },

  onOutsideClick: ( event ) => { if ( ! Content.el.header.contains( event.target ) ) { Content.setMenu( false ); } },

  // The file the start opens: startFile when it names a file, or a folder with a README; else the root README.
  startPath: ( config = CONFIG, items = state.tree || [] ) => {
    const start = String( config.startFile || '' ).replace( /^\/+|\/+$/g, '' );
    const isFile = start && items.some( ( item ) => item.type === 'file' && item.path === start );
    return isFile ? start : ( start && Tree.opensIn( start, items ) ) || Tree.readmeIn( '', items );
  },

  // An empty hash means the start (startPath). A heading in the open file just scrolls, and so does
  // coming back to the open file by Back or Forward: that entry holds the place the reader left.
  onOpenRequested: ( { path, heading } ) => {
    if ( ! state.tree ) { return; }   // too early (e.g. the start panel is up): the view opens the deep link after the tree loads
    clearTimeout( Content.scrollTimer );   // a place not saved yet belongs to the entry just left
    const top = ( history.state || {} ).top;
    if ( path && path === state.currentPath && ( heading || top !== undefined ) ) { Content.scrollTo( heading, top ); return; }
    Content.open( path || Content.startPath(), heading, top );
  },

  showMessage: ( text ) => {
    Content.ticket += 1;
    Content.el.header.hidden = true;
    Content.el.body.innerHTML = `<p class="message">${ Shell.escape( text ) }</p>`;
  },

  // Raw or rendered, remembered per file type.
  isRaw: ( path ) => Shell.load( `raw:${ Loaders.extOf( path ) }` ) === true,

  // A folder named in the address (e.g. from a GitHub folder link) opens its index.html, else its README.
  fileFor: ( path, items = state.tree || [] ) => ( items.some( ( entry ) => entry.path === path && entry.type === 'folder' )
    ? Tree.opensIn( path, items ) || path : path ),

  // What a loader is given: a tree item, plus its name, type and source.
  describe: ( item ) => ( { path: item.path, name: item.path.split( '/' ).pop(), ext: Loaders.extOf( item.path ), size: item.size, source: state.source } ),

  // ↗ New tab opens the file's real address when it has one: a permanent link, the app's address without the #.
  // Otherwise a copy, shown as the pane shows it: an HTML file as a page, an image as an image, a PDF as a PDF.
  // Text types, and anything with Raw on, are copied as plain text.
  tabUrl: async ( path ) => {
    const item = ( state.tree || [] ).find( ( entry ) => entry.path === path && entry.type === 'file' );
    const real = item && await HtmlLoader.realUrl( Content.describe( item ) );
    if ( real ) { return real; }
    const ext = Loaders.extOf( path );
    const raw = Content.isRaw( path );
    const page = item && ! raw && HtmlLoader.extensions.includes( ext ) && await HtmlLoader.tabUrl( Content.describe( item ) );
    if ( page ) { return page; }
    // The tab gets a copy labelled with its type. GitHub labels a token's files all alike, and
    // its raw address labels many as plain bytes: either way the tab would show source, or download.
    const type = raw || Loaders.isText( path ) ? 'text/plain;charset=utf-8' : { ...Loaders.imageTypes, ...Loaders.types }[ ext ];
    if ( ! type ) { return state.source.fileUrl( path ); }
    const copy = URL.createObjectURL( new Blob( [ await state.source.readBlob( path ) ], { type } ) );
    // An SVG opened on its own would run its scripts as this site, able to read the saved token.
    // Inside an <img> it is only a picture, so the tab gets a small page holding one.
    const name = Shell.escape( path.split( '/' ).pop() );
    const picture = `<!DOCTYPE html><meta charset="UTF-8"><title>${ name }</title><img src="${ copy }" alt="${ name }">`;
    return type === 'image/svg+xml' ? URL.createObjectURL( new Blob( [ picture ], { type: 'text/html' } ) ) : copy;
  },

  open: async ( requested, heading = '', top ) => {
    const path = Content.fileFor( requested );
    const gallery = Gallery.isGallery( path );   // 'photos/': the folder's pictures, drawn by gallery.js
    const item = gallery ? { path } : ( state.tree || [] ).find( ( entry ) => entry.path === path && entry.type === 'file' );
    if ( ! item ) {
      Content.showMessage( path ? `Not found: ${ path }` : 'No README here. Choose a file from the list.' );
      return;
    }
    Content.ticket += 1;
    const ticket = Content.ticket;
    state.currentPath = path;
    Content.syncHash( path, heading );
    Events.emit( 'file-selected', { path } );
    Content.renderHeader( path );
    const { body } = Content.el;
    body.innerHTML = '<p class="message">Loading…</p>';

    // Drawn off-page, then swapped in, so a slower earlier file never lands on top.
    const fresh = document.createElement( 'div' );
    const file = Content.describe( item );
    const notice = ( text ) => { if ( ticket === Content.ticket ) { body.innerHTML = `<p class="message">${ Shell.escape( text ) }</p>`; } };
    try {
      if ( gallery ) { Gallery.render( path, fresh ); } else { await Loaders.render( file, fresh, { raw: Content.isRaw( path ), notice } ); }
    } catch ( error ) {
      fresh.innerHTML = `<p class="message">Couldn't show ${ Shell.escape( path ) }: ${ Shell.escape( error.message ) }</p>`;
    }
    if ( ticket !== Content.ticket ) { return; }
    body.replaceChildren( ...fresh.childNodes );
    Content.scrollTo( heading, top );
    const h1 = body.querySelector( '.markdown-body h1' );   // a Markdown page's own heading names the tab
    Events.emit( 'file-rendered', { path, title: h1 ? h1.textContent.trim() : Gallery.titleOf( path ) } );
  },

  // Keeps the address bar on the open file, without a new history entry or a hashchange.
  syncHash: ( path, heading ) => {
    const current = Router.current();
    if ( current.path !== path || current.heading !== heading ) {
      history.replaceState( history.state, '', Router.build( { ...current, path, heading } ) );
    }
  },

  // To a remembered place (Back, Forward); else to the heading, clear of the bar that stays at the top; else to the top.
  scrollTo: ( heading, top ) => {
    const { body, scroller, header } = Content.el;
    const target = top === undefined && heading && body.querySelector( `#${ CSS.escape( heading ) }` );
    if ( ! target ) { scroller.scrollTop = top || 0; return; }
    target.style.scrollMarginTop = `${ header.offsetHeight }px`;
    target.scrollIntoView();
  },

  // The file's page on GitHub, or '' when no GitHub repo is known. No branch = HEAD, the default branch.
  githubUrl: ( owner, repo, branch, path ) => ( owner && repo
    ? `https://github.com/${ encodeURIComponent( owner ) }/${ encodeURIComponent( repo ) }/blob/${ Router.encodePath( branch || 'HEAD' ) }/${ Router.encodePath( path ) }`
    : '' ),

  // [GitHub mark] folder / … / file. A folder links to its own README when it has one.
  // No repo name first: the mark already leads to the repo, and the header names it.
  renderHeader: ( path ) => {
    const esc = Shell.escape;
    const github = Content.githubUrl( state.owner, state.repo, state.branch, path );
    const local = ( state.source || {} ).name === 'local';
    const mark = github ? `<a class="github-link" href="${ esc( github ) }" title="${ local ? 'On GitHub (may differ from your local copy)' : 'On GitHub' }">${ Shell.githubMark }</a> ` : '';
    const parts = path.split( '/' );
    const folders = parts.slice( 0, -1 ).map( ( part, i ) => {
      const readme = Tree.opensIn( parts.slice( 0, i + 1 ).join( '/' ) );
      return readme ? `<a href="#${ esc( Router.encodePath( readme ) ) }">${ esc( part ) }</a>` : `<span>${ esc( part ) }</span>`;
    } );
    Content.el.crumbs.innerHTML = mark + [ ...folders, `<strong>${ esc( parts[ parts.length - 1 ] || '🖼 Gallery' ) }</strong>` ].join( ' / ' );
    const { toggle } = Content.el;
    toggle.hidden = ! Loaders.canToggle( path );
    toggle.textContent = Content.isRaw( path ) ? '👁 Rendered' : '</> Raw';
    Content.el.header.querySelector( '[data-action=copy]' ).hidden = ! Loaders.isText( path );
    // A gallery is not a file: nothing to copy, open or download.
    [ '.file-actions', '.menu-button' ].forEach( ( part ) => { Content.el.header.querySelector( part ).style.display = Gallery.isGallery( path ) ? 'none' : ''; } );
    Content.setMenu( false );
    Content.el.header.hidden = false;
  },

  onAction: async ( event ) => {
    const button = event.target.closest( '[data-action]' );
    const path = state.currentPath;
    if ( ! button || ! path ) { return; }
    const action = button.dataset.action;
    Content.setMenu( action === 'menu' ? ! Content.el.header.classList.contains( 'menu-open' ) : action === 'copy' );   // Copy stays up to say "Copied"
    try {
      if ( action === 'toggle' ) {
        Shell.save( `raw:${ Loaders.extOf( path ) }`, ! Content.isRaw( path ) );
        Content.open( path );
      }
      if ( action === 'copy' ) {
        await navigator.clipboard.writeText( await state.source.readText( path ) );
        button.textContent = '✔ Copied';
        setTimeout( () => { button.textContent = '📋 Copy'; }, 1500 );
      }
      if ( action === 'tab' ) { window.open( await Content.tabUrl( path ), '_blank', 'noopener' ); }
      if ( action === 'download' ) {
        const link = document.createElement( 'a' );
        link.href = URL.createObjectURL( await state.source.readBlob( path ) );
        link.download = path.split( '/' ).pop();
        link.click();
        setTimeout( () => URL.revokeObjectURL( link.href ), 10000 );
      }
    } catch ( error ) {
      button.title = `Failed: ${ error.message }`;
    }
  },

};
