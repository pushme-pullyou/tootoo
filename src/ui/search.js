// search.js: search inside the Markdown pages (SPEC.md §6). Enter in the filter box reads every
// Markdown page the tree shows, once, and lists the pages that hold all the words. The list takes
// the tree's place; a result opens its page at the first match, with the words marked.

const Search = {

  pages: new Map(),   // path → text, kept until the tab closes or another file list loads
  ticket: 0,          // counts searches, so a slow one can't replace a newer one
  target: null,       // { path, words }: the result just chosen, marked once its page is drawn

  // Capitals and accents don't count. The length stays the same, so a place in the folded
  // text is the same place in the text itself.
  fold: ( text ) => {
    const plain = text.normalize( 'NFD' ).replace( /[\u0300-\u036f]/g, '' ).toLowerCase();
    return plain.length === text.length ? plain : text.toLowerCase();
  },

  // 'Sergei  Kudashev' → [ 'sergei', 'kudashev' ]. Hyphens split words too, as in file names.
  words: ( query ) => Search.fold( query ).split( /[-\s]+/ ).filter( Boolean ),

  hasAll: ( text, words ) => { const folded = Search.fold( text ); return words.every( ( word ) => folded.includes( word ) ); },

  // Every place a word starts in the text: [ from, to ] pairs, in order, none inside another.
  places: ( text, words ) => {
    const folded = Search.fold( text );
    const found = [];
    words.forEach( ( word ) => {
      for ( let at = folded.indexOf( word ); at !== -1; at = folded.indexOf( word, at + word.length ) ) { found.push( [ at, at + word.length ] ); }
    } );
    found.sort( ( a, b ) => a[ 0 ] - b[ 0 ] );
    return found.filter( ( place, i ) => i === 0 || place[ 0 ] >= found[ i - 1 ][ 1 ] );
  },

  // The text as HTML, with each word inside <mark>.
  markHtml: ( text, words ) => {
    let at = 0;
    const parts = Search.places( text, words ).map( ( [ from, to ] ) => {
      const part = `${ Shell.escape( text.slice( at, from ) ) }<mark>${ Shell.escape( text.slice( from, to ) ) }</mark>`;
      at = to;
      return part;
    } );
    return parts.join( '' ) + Shell.escape( text.slice( at ) );
  },

  // One page's result, or null: its own first heading, how often the words appear, and the text around the first.
  resultFor: ( path, text, words ) => {
    if ( ! Search.hasAll( text, words ) ) { return null; }
    const places = Search.places( text, words );
    const from = Math.max( 0, places[ 0 ][ 0 ] - 40 );
    const title = ( text.match( /^#\s+(.+?)\s*#*$/m ) || [] )[ 1 ] || path.split( '/' ).pop();
    return { path, title, count: places.length, line: text.slice( from, from + 140 ).replace( /\s+/g, ' ' ) };
  },

  say: ( text ) => { Search.el.innerHTML = `<p class="tree-count">${ Shell.escape( text ) }</p>`; },

  // Reads the pages not read yet, six at a time. A page that fails is left out, and tried again next time.
  read: async ( paths, ticket ) => {
    const todo = paths.filter( ( path ) => ! Search.pages.has( path ) );
    const total = todo.length;
    const worker = async () => {
      while ( todo.length ) {
        const path = todo.pop();
        await state.source.readText( path ).then( ( text ) => Search.pages.set( path, text ), () => {} );
        if ( ticket === Search.ticket ) { Search.say( `Reading ${ total - todo.length } of ${ total } pages…` ); }
      }
    };
    await Promise.all( [ 1, 2, 3, 4, 5, 6 ].map( worker ) );
  },

  run: async ( query ) => {
    const words = Search.words( query );
    if ( ! words.length ) { return; }
    Search.ticket += 1;
    const ticket = Search.ticket;
    const { tree, count } = Tree.el;
    tree.hidden = true;
    Search.el.hidden = false;
    count.textContent = '';
    const paths = [ ...tree.querySelectorAll( '.tree-item' ) ].map( ( item ) => item.dataset.path )
      .filter( ( path ) => MarkdownLoader.extensions.includes( Loaders.extOf( path ) ) );
    await Search.read( paths, ticket );
    if ( ticket !== Search.ticket ) { return; }
    const results = paths.map( ( path ) => Search.resultFor( path, Search.pages.get( path ) || '', words ) ).filter( Boolean )
      .sort( ( a, b ) => b.count - a.count || a.path.localeCompare( b.path ) );
    if ( ! results.length ) { Search.say( `No page mentions ${ query.trim() }` ); return; }
    const more = results.length > 50 ? `<p class="tree-count">and ${ results.length - 50 } more</p>` : '';
    Search.say( `${ results.length } page${ results.length === 1 ? ' mentions' : 's mention' } ${ query.trim() }` );
    Search.el.insertAdjacentHTML( 'beforeend', results.slice( 0, 50 ).map( ( result ) => `
      <a class="tree-item" href="#${ Shell.escape( Router.encodePath( result.path ) ) }" data-path="${ Shell.escape( result.path ) }" data-words="${ Shell.escape( words.join( ' ' ) ) }">
        <strong>${ Shell.escape( result.title ) }</strong><small>… ${ Search.markHtml( result.line, words ) } …</small></a>` ).join( '' ) + more );
  },

  // Back to the tree, as it was.
  close: () => {
    if ( Search.el.hidden ) { return; }
    Search.ticket += 1;
    Search.el.hidden = true;
    Tree.el.tree.hidden = false;
    Tree.runFilter();
  },

  // A chosen result: its page is marked when it is drawn, or now if it is the page already open.
  onPick: ( event ) => {
    const link = event.target.closest( '.tree-item' );
    if ( ! link ) { return; }
    Search.target = { path: link.dataset.path, words: link.dataset.words.split( ' ' ) };
    if ( link.dataset.path === state.currentPath ) { Search.showOnPage( { path: state.currentPath } ); }
  },

  // Marks the words on the open page and scrolls to the first, clear of the bar.
  showOnPage: ( { path } ) => {
    const { body, header } = Content.el;
    body.querySelectorAll( 'mark.found' ).forEach( ( old ) => old.replaceWith( old.textContent ) );
    const { words } = Search.target || {};
    if ( ! words || Search.target.path !== path ) { return; }
    Search.target = null;
    const walker = document.createTreeWalker( body, NodeFilter.SHOW_TEXT );
    const nodes = [];
    while ( walker.nextNode() ) { if ( Search.places( walker.currentNode.data, words ).length ) { nodes.push( walker.currentNode ); } }
    nodes.forEach( ( node ) => {
      const holder = document.createElement( 'span' );
      holder.innerHTML = Search.markHtml( node.data, words ).replace( /<mark>/g, '<mark class="found">' );
      node.replaceWith( ...holder.childNodes );
    } );
    const first = body.querySelector( 'mark.found' );
    if ( first ) { first.style.scrollMarginTop = `${ header.offsetHeight }px`; first.scrollIntoView(); }
  },

  onKey: ( event ) => {
    if ( event.key === 'Enter' ) { Search.done = Search.run( Tree.el.filter.value ); }
    if ( event.key === 'Escape' ) { Search.close(); }
  },

  forget: () => { Search.pages.clear(); Search.close(); },

  // After Tree.mount: the results box goes right after the tree, and shares its looks.
  mount: () => {
    Search.el = document.createElement( 'div' );
    Search.el.className = 'tree search-results';
    Search.el.hidden = true;
    Tree.el.tree.after( Search.el );
    Search.el.addEventListener( 'click', Search.onPick );
    Tree.el.filter.addEventListener( 'keydown', Search.onKey );
    Tree.el.filter.addEventListener( 'input', Search.close );   // typing again filters names
    Events.on( 'file-rendered', Search.showOnPage );
    Events.on( 'tree-loaded', Search.forget );
    return () => {
      Events.off( 'file-rendered', Search.showOnPage );
      Events.off( 'tree-loaded', Search.forget );
    };
  },

};
