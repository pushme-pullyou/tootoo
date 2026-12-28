// gallery.js: a folder's pictures as a page of thumbnails (SPEC.md §6).
// Its address is the folder's path with a slash on the end: '#photos/'. The tree gives every
// folder with two or more pictures a 🖼 Gallery row, and content.js draws the page through here.

const Gallery = {

  // Picture types: what the media loader shows, without sound and video.
  isPicture: ( path ) => {
    const ext = Loaders.extOf( path );
    return MediaLoader.extensions.includes( ext ) && ! MediaLoader.audio.includes( ext ) && ! MediaLoader.video.includes( ext );
  },

  // 'photos/' is the gallery of the folder 'photos', when it holds a picture.
  isGallery: ( path ) => path.endsWith( '/' ) && Gallery.picturesIn( path.slice( 0, -1 ) ).length > 0,
  titleOf: ( path ) => ( Gallery.isGallery( path ) ? `🖼 ${ path.split( '/' ).slice( -2 )[ 0 ] }` : '' ),

  // The pictures right inside a folder (not in its subfolders) that the tree shows, A to Z.
  picturesIn: ( folder, items = state.tree || [] ) => items
    .filter( ( item ) => item.type === 'file' && Gallery.isPicture( item.path ) && Tree.isVisible( item )
      && item.path.split( '/' ).slice( 0, -1 ).join( '/' ) === folder )
    .map( ( item ) => item.path )
    .sort( ( a, b ) => a.localeCompare( b, undefined, { numeric: true } ) ),

  // The tree's row for a folder's gallery, or '' when the folder (a tree node) has fewer than two pictures.
  rowFor: ( node ) => ( node.children.filter( ( child ) => child.type !== 'folder' && Gallery.isPicture( child.path ) ).length < 2 ? ''
    : `<a class="tree-item gallery-row" href="#${ Shell.escape( Router.encodePath( `${ node.path }/` ) ) }" data-path="${ Shell.escape( node.path ) }/">🖼 Gallery</a>` ),

  // Draws the page. A picture is fetched only when its tile comes near the screen.
  render: ( path, element ) => {
    const pictures = Gallery.picturesIn( path.slice( 0, -1 ) );
    if ( Gallery.watcher ) { Gallery.watcher.disconnect(); }
    Gallery.watcher = new IntersectionObserver( Gallery.onNear, { root: Content.el.scroller, rootMargin: '400px' } );
    const tile = ( picture ) => {
      const name = Shell.escape( picture.split( '/' ).pop() );
      return `<a href="#${ Shell.escape( Router.encodePath( picture ) ) }" title="${ name }"><img alt="" data-path="${ Shell.escape( picture ) }">${ name }</a>`;
    };
    element.innerHTML = `<p class="message">${ pictures.length } picture${ pictures.length === 1 ? '' : 's' }</p>
      <div class="gallery">${ pictures.map( tile ).join( '' ) }</div>`;
    element.querySelectorAll( '.gallery img' ).forEach( ( image ) => Gallery.watcher.observe( image ) );
  },

  onNear: ( entries ) => {
    entries.filter( ( entry ) => entry.isIntersecting ).forEach( async ( { target } ) => {
      Gallery.watcher.unobserve( target );
      target.src = await Loaders.urlFor( state.source, target.dataset.path ).catch( () => '' );
    } );
  },

};
