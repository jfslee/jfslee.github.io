/*
Commented JS functions for https://joshl.ee - this script is minified in production.
This script implements a basic 'background changer' and other bits of dynamic content.
As with the rest of the site, everything here was written by hand - no frameworks, no templates and absolutely no AI.
*/

// Basic helper functions
function e(i){return document.getElementById(i)}              // Shorthand to access an element
function es(i){return e(i).style}                             // Shorthand to access an element's style
function x(v){return typeof(v)!='undefined'}                  // Check if a variable exists or not
function k(i){es(i).opacity=0;es(i).display='none'}           // Hide an element
function s(i){es(i).opacity=1;es(i).display='block'}          // Show an element
function sk(i){c.st.filter(j=>j!=i).forEach(x=>k(x));s(i)}    // Switch to tab i (tabs defined in c.st)

// Toggle the show/hide status of an element. If the photo title was toggled, set a flag that says it was clicked.
function ph(i){if(i=='l'){d.fr=false} if(es(i).opacity==1){k(i)}else{s(i)}}

// Toggle the visibility of the main page content. Animations are implemented in CSS.
function pc(){ph('c'); var p=es('pp');
  if (p.height=='30px') {d.mh=false;p.height='100px';p.opacity=1;p.filter='none';ui('pp','unset','stroke-width')}
  else {d.mh=true;p.height='30px';p.opacity=0.6;p.filter='grayscale(0.9)';ui('pp',0.7,'stroke-width')}}

// Assign color x to element i. Different behaviours are implemented for different content types.
function cc(i,x){var n = e(i);
  if (n.nodeName == 'svg') {n.style.stroke=x}     // A bare SVG element has its stroke colour changed
  else {n.style.color=x;                          // The default is to change text colour
    // If the element CONTAINS an SVG then change its fill colour
    if (n.getElementsByTagName('svg').length==1) {n.getElementsByTagName('svg')[0].style.fill=x}}}

// There are 1530 unique full saturation colours in RGB space (having one element=255 and at least one element=0)
// Map them to RGB coordinate values for custom hue cycling logic
function ch(h){h=Math.trunc(h)%1530;if(h<0){return 1530-Math.abs(h)}else{return(h)}}
function sh(h){return(Math.max(0,h-510)-Math.max(0,h-765)-Math.max(0,h-1275));}
function hc(h){return new Array(3).fill().map((x,i)=>sh(ch(h+(510*i))))}
function hu(h){return "rgb("+hc(h).join(",")+")"}

// 3-in-1 UI function for element i
// Sets attribute a to v if provided, otherwise set its innerHTML to v, or just return element text
function ui(i,v,a){return x(v)?x(a)?e(i).setAttribute(a,v):e(i).innerHTML=v:e(i).innerText}

// Invoke the cc function to set the colours for elements in [ids] to be evenly spaced across the colour wheel
function uh(d,ids){
  if (typeof ids=='string') {ids=[ids]}
  var l=ids.length; ids.forEach((n,i) => cc(n,hu(d-(i/l*1530))))}

// Update the footer display when a new background is shown
function ub(){
  es('pi').opacity=1; d.bn++;   // Fade in footer and increment background counter
  ui('fi',d.bc);ui('fn',db[d.bc].name);ui('fl',db[d.bc].loc); // Retrieve background details from db
  // Show permalink to current photo if all photos have been seen, else show completion status
  ui('ln',d.ba?"<a href='"+d.bp+"'>Permalink to this photo</a>":"Seen "+d.bs.size+" out of "+dm().length)}

// Display background ID n. Background data is found in bgdb.js which is loaded to db
function b(n){
  if(d.bx){return} d.bx=true;   // Don't do anything if an animation is already in progress
  d.bl.push(n); d.bl.shift();   // Push the requested background into bl
  d.bc=n; d.bs.add(n);          // Also add requested background to the set of all backgrounds seen
  var im = new Image();         // Variable for asynchronous loading of background

  // Update UI to indicate a background is being loaded
  ui('lm',d.bu?"<a onclick='d.bu=false'>Show more photos</a>":"Loading next photo...");
  // URL to retrieve images
  var iu = "bg/"+n.toString().padStart(2,'0')+".webp";
  // The remainder of this should only be triggered when the new background is loaded
  im.onload = function(){
    // Create a new element to hold the background and assign it the relevant class
    var ib = document.createElement('div');ib.classList.add('bg');
    // Assign the loaded background and add it to the page
    ib.style.background="#000 url('"+iu+"') center / cover no-repeat";
    document.body.appendChild(ib);
    // Start animation to fade in the opacity of the new background. CSS defines this as 1000ms.
    window.getComputedStyle(ib).opacity;
    ib.style.opacity=1; es('pi').opacity=0;
    // Halfway through the animation, update the footer
    setTimeout(()=>{ub()},500);
    // After the first background change, if gallery stats have not yet been displayed, then display them
    if(d.bu||d.bn==1){setTimeout(()=>{if(d.fr){ph('l')}},1250)}
    // After the animation completes, remove the old background
    setTimeout(()=>{document.querySelectorAll('.bg').forEach(b=>{if(b!==ib){b.remove()}});
    // If a forced background is in effect, hide main page content. Otherwise schedule the next background change
      if(d.bu && !d.ux) {pc()} else {ds()}
      // Clear the flag that says a background change is in progress
      d.bx=false},1000)}
  // Actually start loading the background
  im.src=iu}

// Shorthand to return an array of just background IDs and their probabilities
function dm(){return Object.entries(db).map(e=>[Number(e[0]),e[1].pr])}
// Filtered background IDs to those that don't exist in d.bl
function df(){return dm().filter(f=>!d.bl.includes(f[0]))}
// Expand background IDs array to replicate each element by its probability
function ax(a){return a.map((i)=>new Array(i[1]).fill(i[0])).flat()}
// Get a random integer between 1 and n inclusive
function ri(n){return Math.trunc(Math.random()*n)+1}
// Calculate a random scale factor
function rp(s){return 1+(s*1/Math.random())}
// Calculate the time that the next background should be displayed
function ds(){d.bnt=d.ud>0?(d.bnt||d.t)+d.ud:d.t+c.bnd+ri((d.mf+(d.bs.size<<10))*rp(c.bnv))}

// Randomly choose next background to display. If n is specified, limit choice to the first n entries in db
function rb(n){if(d.bx||d.bu){return} // Don't do anything if animation in progress or background choice is forced
  // If shuffle is turned off then just show the next background
  if(d.uc) {b(d.bc+1>dm().length?1:d.bc+1)}
  else {
    // Generate an array of background IDs, then randomly pick one
    var bm = ax(x(n)?n>0?df().slice(0,n):d.bs.size<dm().length?df().filter(f=>!d.bs.has(f[0])):df():df());
    b(bm[ri(bm.length)-1])}}

// Main UI loop
function m() {d.mf++;   // Increment frame counter
  // One-liner to implement hue cycling animation
  // The speed of the animation depends on whether a background transition is in progress or not (d.mf)
  // Only the main logo (first element in sv) will be cycled if page content is hidden (based on d.mh)
  uh(d.mf+ch(d.m0)+(d.bx?ch(d.t):0),(d.mh?c.sv.slice(0,1):c.sv));
  // Update the footer
  if(!(d.ep||d.bx||d.bu)) { // But only if there is no forced background or load in progress
    ui('lm',"Next photo in "+((d.bnt-d.t)/1000).toFixed(1)+"s");
    // Trigger the next background load if the timer has expired
    if(d.t>d.bnt){rb(0)}}
  // Return to the start of the loop
  requestAnimationFrame(m)}

// Responsive UI function - resize page to fit screen
function rs() {
  var w = (window.innerWidth || document.documentElement.clientWidth || document.body.clientWidth);
  var h = (window.innerHeight || document.documentElement.clientHeight || document.body.clientHeight);
  document.body.style.zoom = Math.min(w/c.pw,h/c.ph)}

// Get parameters from URL
var u = Object.fromEntries(new URLSearchParams(window.location.search));

// Test if a URL parameter is falsy
function tf(o){return ['false','0','off'].includes(o)}

// Variable registry
var d = {
  fr: true,                   // This is true if the gallery stats footer has never been shown; false otherwise
  mh: false,                  // This is true if the main page content is hidden. Controlled by pc()
  mf: 0,                      // Frame counter - increments every time m() is called
  m0: new Date().getTime(),   // Time that the page was first loaded
  bc: 0,                      // The ID of the background that is currently being displayed

  // History of backgrounds previously shown (to avoid repetition)
  // Initial size is set to half the total number of backgrounds registered in db
  bl: new Array(Math.ceil(dm().length/2)).fill(0),

  bn: 0,                      // Background change counter - increments every time b() is called
  bs: new Set(),              // The set of all backgrounds that have been seen so far
  bx: false,                  // This is true if the animation to transition to a new background is in progress
  bnt: 0,                     // The time that the next background will be shown

  // Initially, this is populated from URL parameters to force a specific background to be shown.
  // After first page load, this reverts to a true/false value to indicate whether a background is being forced.
  bu: Number(u.bg),

  // Hidden UI flags to globally hide the entire UI and to disable shuffle
  ux: tf(u.ui), uc: tf(u.shuffle),
  // Hidden UI flags to override slideshow timing with either a custom delay or bpm/bar
  ud: Number(u.delay) || (60000/Number(u.bpm)*(Number(u.bar)||4)),

  // Check if all photos have been seen
  get ba(){return d.bs.size==dm().length},
  // Permalink to the current photo
  get bp(){return window.location.href.split('?')[0]+'?bg='+d.bc},
  // Shorthand for the current time
  get t() {return new Date().getTime()},
  // Check if the current page is the main page or the 404 page
  get ep(){return ui('h').startsWith('404')}}

// Constants registry
var c = Object.freeze({
  pw: 700, ph: 800,               // Preferred width and height for responsive UI function
  ba: 5,                          // On initial page load, choose only from the first X backgrounds
  bnd: 30000,                     // Initial delay until next background is shown.
  bnv: 0.01,                      // Scale factor for random extra delay
  st: ['ta','tb','tc','td'],      // IDs of each tab in the main page content
  sv: ['pp','va','vb','vc','vd'], // IDs of elements that should be colour-cycled in the main UI loop
  i:{ // SVG definitions for UI icons. Icons va-vd are adapted from the public domain Material Design Icons set.
  pp:'<path d="M0-4V4H-2A2 2 0 0 1-2 0H2A2 2 0 0 0 2-4H0Z"/><circle cx="6" cy="-2" r="2"/><circle cx="-6" cy="2" r="2"/>',
  va:'<svg viewBox="0 0 24 24"><path d="M12 2C13.1 2 14 2.9 14 4S13.1 6 12 6 10 5.1 10 4 10.9 2 12 2M15.9 8.1C15.5 7.7 14.8 7 13.5 7H11C8.2 7 6 4.8 6 2H4C4 5.2 6.1 7.8 9 8.7V22H11V16H13V22H15V10.1L19 14L20.4 12.6L15.9 8.1Z"/></svg>',
  vb:'<svg viewBox="0 0 24 24"><path d="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z"/></svg>',
  vc:'<svg viewBox="0 0 24 24"><path d="M10.6 13.4A1 1 0 0 1 9.2 14.8A4.8 4.8 0 0 1 9.2 7.8L12.7 4.2A5.1 5.1 0 0 1 19.8 4.2A5.1 5.1 0 0 1 19.8 11.3L18.3 12.8A6.4 6.4 0 0 0 17.9 10.4L18.4 9.9A3.2 3.2 0 0 0 18.4 5.6A3.2 3.2 0 0 0 14.1 5.6L10.6 9.2A2.9 2.9 0 0 0 10.6 13.4M23 18V20H20V23H18V20H15V18H18V15H20V18M16.2 13.7A4.8 4.8 0 0 0 14.8 9.2A1 1 0 0 0 13.4 10.6A2.9 2.9 0 0 1 13.4 14.8L9.9 18.4A3.2 3.2 0 0 1 5.6 18.4A3.2 3.2 0 0 1 5.6 14.1L6.1 13.7A7.3 7.3 0 0 1 5.7 11.2L4.2 12.7A5.1 5.1 0 0 0 4.2 19.8A5.1 5.1 0 0 0 11.3 19.8L13.1 18A6 6 0 0 1 16.2 13.7Z"/></svg>',
  vd:'<svg viewBox="0 0 24 24"><path d="M22 5.5H9C7.9 5.5 7 6.4 7 7.5V16.5C7 17.61 7.9 18.5 9 18.5H22C23.11 18.5 24 17.61 24 16.5V7.5C24 6.4 23.11 5.5 22 5.5M22 16.5H9V9.17L15.5 12.5L22 9.17V16.5M15.5 10.81L9 7.5H22L15.5 10.81M5 16.5C5 16.67 5.03 16.83 5.05 17H1C.448 17 0 16.55 0 16S.448 15 1 15H5V16.5M3 7H5.05C5.03 7.17 5 7.33 5 7.5V9H3C2.45 9 2 8.55 2 8S2.45 7 3 7M1 12C1 11.45 1.45 11 2 11H5V13H2C1.45 13 1 12.55 1 12Z"/></svg>'},
  re:['c','footer'], // Elements that should have text replacement run over them
  rp:[[' . ',' &nbsp;&bull;&nbsp; '],[' x ',' &#xd7; ']]  // Replace the first element in each array with the second
})

// Initial page setup
// Limited setup for 404 page first
if(d.ep) {c.sv.splice(3,2);ui('pp',c.i.pp)} else {
  // Set the year in the copyright footer to the current year
  ui('year',new Date().getFullYear());
  // Email protection
  ui('em',"mailto:"+['me',ui('h')].join('@'),'href');
  // Text replacement
  c.re.forEach(i=>c.rp.forEach(j=>ui(i,e(i).innerHTML.replaceAll(j[0],j[1]))));
  // Assign UI icons
  c.sv.forEach(j=>ui(j,c.i[j]));
  // Assign initial state for UI elements
  es('n').opacity=0;es('c').opacity=1;sk('h');
  // Check if a forced background has been triggered
  if(d.bu>0 && d.bu<=dm().length){b(d.bu);d.bu=true} else {rb(c.ba);d.bu=false}}
  if(d.ux){k('pp');k('c');k('footer')}
// Dynamic resize page and start main animation loop
rs();m();