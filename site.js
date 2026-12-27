'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => Array.from(document.querySelectorAll(selector));
const bar = $('#topbar');
const menu = $('#menu');
const navLinks = $$('#nav a');
const sections = navLinks.map(a => $(a.hash));

function setMenu(open) {
  bar.classList.toggle('expanded', open);
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
}
menu.onclick = () => {
  const open = !bar.classList.contains('expanded');
  setMenu(open);
  if (open) navLinks[0].focus({preventScroll:true});
};
document.addEventListener('click', e => {
  if (!menu.contains(e.target) && bar.classList.contains('expanded')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && bar.classList.contains('expanded')) {
    setMenu(false);
    menu.focus();
  }
});
bar.addEventListener('focusout', e => {
  if (e.relatedTarget && !bar.contains(e.relatedTarget)) setMenu(false);
});
function markLocation() {
  bar.classList.toggle('scrolled', window.scrollY > 42);
  let section = 0;
  sections.forEach((s,i) => { if (s.getBoundingClientRect().top <= innerHeight * .35) section = i; });
  if (scrollY + innerHeight >= document.documentElement.scrollHeight - 5) section = sections.length - 1;
  navLinks.forEach((a,i) => {
    if (i === section) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll', markLocation, {passive:true});
addEventListener('resize', () => {if (innerWidth > 940) setMenu(false); markLocation();});
markLocation();
$('#year').textContent = new Date().getFullYear();

const slides = [
  ['Premium Tiles','& Sanitaryware','Explore tiles, bath fittings and sanitaryware from Kajaria, RAK Ceramics and Simpolo.','Explore Collections','all'],
  ['Floor & Wall','Tiles','Compare marble looks, wood grains and ceramic finishes for kitchens, living rooms and outdoor spaces.','Explore Tiles','tiles'],
  ['Basins &','Bath Fittings','Pair a sculpted basin with the right tap, then choose the tiles and accessories to bring the room together.','Explore Bathware','bath']
];
const hero = $('#home'), thumbs = $$('.previews button'), scenes = $$('.scene');
let slide = 0;
function changeSlide(i) {
  slide = (i + slides.length) % slides.length;
  const [title,sub,copy,cta] = slides[slide];
  hero.dataset.slide = slide;
  $('h1').firstChild.textContent = title;
  $('h1 em').textContent = sub;
  $('#message p').textContent = copy;
  $('#explore').textContent = cta;
  $('#counter').textContent = ('0' + (slide + 1));
  $('.track i').style.transform = 'translateX(' + (100 * slide) + '%)';
  thumbs.forEach((button,n) => {
    button.setAttribute('aria-pressed', n === slide);
    scenes[n].classList.toggle('current', n === slide);
    scenes[n].setAttribute('aria-hidden', n !== slide);
  });
}
thumbs.forEach((thumb,i) => {thumb.onclick = () => changeSlide(i);});
$('.hero .next').onclick = () => changeSlide(slide + 1);
$('.hero .prev').onclick = () => changeSlide(slide - 1);
hero.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') changeSlide(slide + 1);
  if (e.key === 'ArrowLeft') changeSlide(slide - 1);
});
function swipe(element,cb) {
  let start = null;
  element.addEventListener('touchstart', e => {start = e.touches.length === 1 ? e.touches[0] : null;}, {passive:true});
  element.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.6) cb(dx < 0 ? 1 : -1);
    start = null;
  }, {passive:true});
}
swipe(hero,direction => changeSlide(slide + direction));

const filters = $$('.filters button'), collections = $$('#items button');
function setFilter(kind) {
  filters.forEach(b => b.setAttribute('aria-pressed', b.dataset.filter === kind));
  collections.forEach(b => {b.hidden = kind !== 'all' && b.dataset.kind !== kind;});
  markLocation();
}
filters.forEach(b => {b.onclick = () => setFilter(b.dataset.filter);});
$('#explore').onclick = () => setFilter(slides[slide][4]);
$$('nav a[href="#collections"], footer a[href="#collections"]').forEach(link => {link.onclick = () => setFilter('all');});

const products = {
  floor:['Compare polished marble looks, soft matt finishes and wood-look tiles for bedrooms, living rooms and dining spaces.',
    'Bring the room dimensions and a photo of your furniture. Ask to see adjacent tiles together to check how the pattern repeats.'],
  wall:['Explore ceramic wall tiles for kitchens and bathrooms, from glossy colours and textured accents to large, quiet stone patterns.',
    'Measure the width and height of each wall. Mark windows, doors and sockets to help plan the layout.'],
  sanitary:['Explore wall-hung and floor-mounted toilets and coordinating ceramic sanitaryware for your bathroom.',
    'Check the position of your waste outlet and the available wall depth. A photo of the existing plumbing helps narrow down the options.'],
  basins:['Compare countertop, wall-mounted and vanity basins. Match the bowl depth and shape to your counter space and tap height.',
    'Bring the width and depth of the vanity, along with the positions of the water supply and drain.'],
  outdoor:['Explore textured tiles for terraces and courtyards, and parking tiles for vehicle areas.',
    'Tell us whether the area gets wet or carries vehicles so we can check the slip and load ratings for the design you like.'],
  fittings:['Coordinate taps, showers and bathroom accessories, including stainless steel towel rods, with your basin and wall finish.',
    'For a renovation, bring a photo of the current connections and measure the distance between the inlets.']
};
const product = $('#product');
collections.forEach(b => {
  b.onclick = () => {
    const name = b.querySelector('span').textContent;
    const [description,tip] = products[b.dataset.product];
    $('.product-img').src = b.querySelector('img').src;
    $('.product-img').alt = name + ' design inspiration';
    $('#product-name').textContent = name;
    $('#product-desc').textContent = description;
    $('#product-tip').textContent = tip;
    product.showModal();
    product.scrollTop = 0;
  };
});
$$('dialog').forEach(d => {
  d.querySelector('.close').onclick = () => d.close();
  d.addEventListener('click',e => {
    if (e.target === d) {
      const r = d.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) d.close();
    }
  });
});
$('#product a[href="#visit"]').onclick = () => product.close();
$('#estimate').onclick = () => $('#calculator').showModal();
const tileForm = $('#tile-form'), result = $('#result');
tileForm.oninput = () => {result.value = '';};
tileForm.onsubmit = e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(tileForm));
  const [w,h] = data.tile.split('x').map(Number);
  const area = Number(data.lengthDim) * Number(data.widthDim);
  const squareMM = area * (data.unit === 'ft' ? 304.8 ** 2 : 1000000);
  const amount = Math.ceil(squareMM * (100 + Number(data.extra)) / (w * h * 100) - 1e-9);
  result.value = Math.max(amount,1).toLocaleString('en-IN') + (amount === 1 ? ' tile' : ' tiles') + ' for ' +
    area.toLocaleString('en-IN',{maximumFractionDigits:4}) + ' ' + data.unit + '², including ' + data.extra + '% extra.';
  result.scrollIntoView({block:'nearest'});
};

const reviews = [
  $('blockquote').textContent,
  '“Great Behaviour and Very Good Service Humble behaviour Good Collection of Tiles”',
  '“Staff are very cool and they guide what u want.”'
];
let quote = 0;
function reviewBy(diff) {
  quote = (quote + diff + reviews.length) % reviews.length;
  $('blockquote').textContent = reviews[quote];
}
$('.reviews .prev').onclick = () => reviewBy(-1);
$('.reviews .next').onclick = () => reviewBy(1);
swipe($('blockquote'),reviewBy);

