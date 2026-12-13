// get.js: "Get TooToo for your repo" (SPEC.md §6). A pop-up reached from About.
// It asks for a name and a description, then offers the latest release as a download,
// with those written into its settings block, its <title> and its description tag.
// The page never writes files: it only offers the download.

const Get = {

  // Typed text as JavaScript: quotes and backslashes are escaped, and '<' is written
  // as a code, so nothing typed can end the block's <script> early.
  quote: ( text ) => JSON.stringify( String( text ) ).replace( /</g, '\\u003c' ),

  // A storagePrefix from a name: 'My Repo!' → 'my-repo'.
  prefix: ( name ) => String( name || '' ).toLowerCase().replace( /[^a-z0-9]+/g, '-' ).replace( /^-|-$/g, '' ),

  // The settings as lines of the block. An answer left empty is left out.
  settingsLines: ( answers ) => {
    const settings = { ...answers, storagePrefix: Get.prefix( answers.repo || answers.appName ) };
    return [ 'owner', 'repo', 'appName', 'description', 'storagePrefix' ]
      .filter( ( key ) => settings[ key ] )
      .map( ( key ) => `  ${ key }: ${ Get.quote( settings[ key ] ) },` );
  },

  // The release's text with the answers in its block and its head. The markers stay as they are.
  build: ( releaseText, answers ) => {
    const fresh = Update.blockOf( releaseText, 'The release' );
    const newline = fresh.block.includes( '\r\n' ) ? '\r\n' : '\n';
    const lines = [ '{', ...Get.settingsLines( answers ), '', `  // More settings: ${ Shell.tootooUrl }#settings`, '}' ];
    const block = fresh.block.replace( /\{[\s\S]*\}/, () => lines.join( newline ) );
    return Update.withHead( releaseText.slice( 0, fresh.start ) + block + releaseText.slice( fresh.end ), answers );
  },

  // ── The pop-up ──

  field: ( name, label, value, hint = '' ) => `<p><label>${ label }<br>
    <input type="text" class="get-input" name="${ name }" value="${ Shell.escape( value ) }" placeholder="${ Shell.escape( hint ) }"></label></p>`,

  html: () => `<button type="button" class="panel-close" data-action="close" aria-label="Close">✕</button>
    <h2>⬇ Get TooToo for your repo</h2>
    <p>One file turns a GitHub repo into a site like this one. Name yours, then download it.</p>
    ${ Get.field( 'appName', 'Name', state.repo || '' ) }
    ${ Get.field( 'description', 'Description', '', 'One sentence about this repo' ) }
    <p>The repo the file will go in. Change these if it isn't the one shown here.
      Left empty, the copy works them out from its GitHub Pages address.</p>
    ${ Get.field( 'owner', 'Owner', state.owner || '' ) }
    ${ Get.field( 'repo', 'Repo', state.repo || '' ) }
    <p><button type="button" class="primary" data-action="get-download">⬇ Download index.html</button>
      <span class="update-status" role="status"></span></p>
    <ol>
      <li>Put the file in the top folder of your repo.</li>
      <li>Commit and push.</li>
      <li>Turn on GitHub Pages for the repo, if it is off.</li>
    </ol>`,

  // What was typed: { appName, description, owner, repo }.
  answers: ( panel ) => Object.fromEntries( [ ...panel.querySelectorAll( '.get-input' ) ]
    .map( ( input ) => [ input.name, input.value.trim() ] ) ),

  // Fetches the latest release, builds the file and offers it. Says what happened under the button.
  onDownload: async ( panel ) => {
    const status = panel.querySelector( '.update-status' );
    status.textContent = 'Building it…';
    try {
      const latest = await Update.fetchLatest( CONFIG.updateUrl );
      if ( ! latest ) { throw new Error( 'no release was found' ); }
      const response = await Update.request( latest.url );
      if ( ! response.ok ) { throw new Error( `${ latest.url } gave ${ response.status }` ); }
      const page = Get.build( await response.text(), Get.answers( panel ) );
      Update.save( new Blob( [ page ], { type: 'text/html' } ), 'index.html' );
      status.textContent = `Downloaded TooToo ${ latest.release }, with your settings.`;
    } catch ( error ) {
      status.innerHTML = `Couldn't build it here (${ Shell.escape( error.message ) }). Instead, download it from
        <a href="${ Shell.tootooUrl }/releases/latest">the latest release</a> and edit its settings block.`;
    }
  },

};
