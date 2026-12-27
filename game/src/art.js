const paths = {
 arena:'M3 3l4 1 13 13-3 3L4 7z M14 20l6-6 M4 20l5-5 M4 14l6 6 M15 9l5-5-1 5-2 2',
 replay:'M4 10a8 8 0 1 1 1 7 M4 4v6h6 M11 9l4 3-4 3z',
 board:'M8 3h8v6a4 4 0 0 1-8 0z M8 5H3q0 6 5 6 M16 5h5q0 6-5 6 M12 14v6 M8 21h8',
 versions:'M7 3v12a4 4 0 1 0 4 4 4 4 0 0 0-4-4 M7 13q10 0 10-6a3 3 0 1 0-3-3 3 3 0 0 0 3 3',
 dev:'M7 6l-6 6 6 6 M17 6l6 6-6 6 M14 3l-4 18',
 back:'M5 5v14 M19 5L9 12l10 7z', next:'M19 5v14 M5 5l10 7-10 7z',
 play:'M6 4v16l13-8z', pause:'M8 4v16 M16 4v16',
 reset:'M4 10a8 8 0 1 1 1 7 M4 4v6h6'
}
export const icon = key => `<svg width="19" height="19" viewBox="0 0 24 24" fill="${['play','back','next'].includes(key)?'currentColor':'none'}" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[key]}"/></svg>`

// Pixel sprites on a 32-unit grid.
export function robot(id) {
  const ears = [
    'M1 5h4v3h3v4H3V9H1z M31 5h-4v3h-3v4h5V9h2z',
    'M6 3h20v5H6z',
    'M14 1h4v4h-4z M15 5h2v4h-2z',
    'M10 1h3v7h-3zm9 0h3v7h-3z',
    'M4 2h3v3h2v5H6V7H4z M28 2h-3v3h-2v5h3V7h2z'
  ]
  const eyes = [
    'M8 14h6v3H8zm10 0h6v3h-6z',
    'M9 13h4v5H9zm10 0h4v5h-4z',
    'M9 13h3v5H9zm11 0h3v5h-3z',
    'M8 14h16v3H8z',
    'M8 13h2v1h2v1h2v3h-4v-2H8z M24 13h-2v1h-2v1h-2v3h4v-2h2z'
  ]
  return `<svg class="robot" viewBox="0 0 32 32" fill="currentColor" shape-rendering="crispEdges">
    <path d="${ears[id%5]} M7 7h18v2h2v12h-2v2H7v-2H5V9h2z M2 12h2v7H2zm26 0h2v7h-2z M9 24h14v6H9z M3 26h2v-2h3v6H3zm21-2h3v2h2v4h-5z"/>
    <path fill="#071324" d="M8 11h16v1h1v7h-1v1H8v-1H7v-7h1z M12 24h8v3h-8z"/>
    <path d="${eyes[id%5]}"/>
    <path fill="white" opacity=".65" d="M8 7h14v1H8zM6 9h3v1H6zM5 25h3v1H5zM13 28h6v1h-6z"/>
    <path opacity=".33" fill="#051332" d="M5 20h22v1h-2v2H7v-2H5zM3 28h5v2H3zm21 0h5v2h-5zM9 29h14v1H9z"/>
  </svg>`
}
export const box = `<svg width="74" viewBox="0 0 32 30" shape-rendering="crispEdges">
<path fill="#ffce74" d="M2 7L16 1l14 6-14 6z"/>
<path fill="#eca044" d="M2 7l14 6v16L2 23z"/>
<path fill="#bb632b" d="M16 13l14-6v16l-14 6z"/>
<path fill="#fff1b9" d="M8 4l4-2 14 6-4 2z M5 17l6 3v3l-6-3z"/>
<path fill="#ffcc78" d="M22 10l4-2v7l-4 2z"/></svg>`
