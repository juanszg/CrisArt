import { PRODUCTS, GAL } from '../data/catalog.js';
import { PH } from '../data/product-images.js';
const IMG={"cat":"/img/cat.jpg","afi":"/img/afi.jpg"};
document.querySelectorAll('[data-img]').forEach((image) => { image.src = IMG[image.dataset.img]; });
const $=s=>document.querySelector(s),money=n=>'$'+n.toLocaleString('es-MX');
const C=['#e8382b','#f6c20f','#1b14a0','#141414','#f3eee2'];

/* ---- datos (edítalos aquí) ---- */

function rnd(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function art(seed,bg){const r=rnd(seed*97+3),pick=()=>C[Math.floor(r()*4)];let b=bg||[C[1],C[4],C[0],C[2]][Math.floor(r()*4)];
 let s=`<svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice"><rect width="100" height="100" fill="${b}"/>`;
 const f=()=>{let c=pick();return c===b?C[4]===b?C[3]:C[4]:c};
 s+=`<circle cx="${30+r()*40}" cy="${30+r()*40}" r="${22+r()*18}" fill="${f()}"/>`;
 s+=`<rect x="${r()*45}" y="${r()*45}" width="${25+r()*30}" height="${25+r()*30}" fill="${f()}" transform="rotate(${Math.floor(r()*4)*15} 50 50)"/>`;
 s+=`<polygon points="${r()*40},100 ${40+r()*30},${30+r()*30} 100,100" fill="${f()}"/>`;
 s+=`<path d="M${r()*30} ${r()*30}H${60+r()*40}" stroke="${C[3]}" stroke-width="3"/><circle cx="${r()*100}" cy="${r()*100}" r="5" fill="${C[3]}"/></svg>`;return s}
const optimizedPhoto = (key, compact = false) => `/img/optimized/${key}${compact ? "-480" : ""}.webp`;
const thumb=(o)=>o.f?`<img loading="lazy" decoding="async" src="${optimizedPhoto(o.f,true)}" alt="${o.n}">`:o.img?`<div style="background:${o.bg};display:grid;place-items:center"><img src="${IMG[o.img]}" alt="" style="mix-blend-mode:multiply;object-fit:contain"></div>`:art(o.s,o.bg);

/* ---- navegación con transición ---- */
const wipe=$('#wipe');let cur='home',busy=false,shopAlertShown=false;
function go(v,to){
 if(busy)return;busy=true;closeCart();
 const swap=()=>{document.querySelectorAll('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));
  document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===v));cur=v;
  scrollTo(0,0);if(v==='shop'){renderGrid();if(!shopAlertShown){showShopAlert();shopAlertShown=true}}if(v==='art'&&!galleryRendered)renderGal();scheduleViewportUpdate();if(to)setTimeout(()=>document.getElementById(to)?.scrollIntoView(),50)};
 if(v===cur){
  busy=false;
  const behavior = reducedMotion.matches ? 'instant' : 'smooth';
  if(to)document.getElementById(to)?.scrollIntoView({behavior});
  else if(v==='home')scrollTo({top:0,behavior});
  return;
 }
 wipe.classList.remove('out');wipe.classList.add('in');
 setTimeout(()=>{swap();wipe.classList.add('out');wipe.classList.remove('in')},780);
 setTimeout(()=>{wipe.classList.remove('out');busy=false},1560);
}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){e.preventDefault();go(g.dataset.go,g.dataset.to)}});
const menuToggle=$('#menuToggle'),primaryNav=$('#primaryNav');menuToggle.onclick=()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');primaryNav.classList.toggle('open',open)};primaryNav.addEventListener('click',e=>{if(e.target.closest('[data-go]')){menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','Abrir menú');primaryNav.classList.remove('open')}});

/* ---- tienda ---- */
const helpChat = $('#help-chat');
const helpQuery = $('#help-query');
const helpResponse = $('#help-response');
helpChat.addEventListener('click', event => {
  if (event.target.closest('[data-go]')) helpChat.hidePopover();
});

function normalizeSearch(text) {
  return text.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/^#?0*(\d+)$/, '$1');
}

function matchesProduct(product, index, query) {
  return String(index + 1) === query || normalizeSearch(product.n).includes(query);
}

helpQuery.oninput = () => { helpResponse.textContent = ''; };
$('#help-search').onsubmit = event => {
  event.preventDefault();
  const query = normalizeSearch(helpQuery.value);
  if (!query || !PRODUCTS.some((product, index) => matchesProduct(product, index, query))) {
    helpResponse.textContent = 'No encontré esa pieza. Prueba con una palabra del título o con el número de la tarjeta.';
    helpQuery.focus();
    return;
  }
  if (busy) {
    helpResponse.textContent = 'La página está cambiando. Vuelve a pulsar Buscar en un momento.';
    return;
  }
  $('#productSearch').value = helpQuery.value.trim();
  $('#priceFilter').value = $('#sizeFilter').value = 'all';
  filter = 'Todo';
  for (const chip of $('#chips').children) chip.classList.toggle('on', chip.textContent === filter);
  helpChat.hidePopover();
  if (cur === 'shop') renderGrid();
  go('shop', 'grid');
};
let filter='Todo';
const cats=['Todo',...new Set(PRODUCTS.map(p=>p.c))];
$('#chips').innerHTML=cats.map(c=>`<button class="${c===filter?'on':''}">${c}</button>`).join('');
$('#chips').onclick=e=>{const b=e.target.closest('button');if(!b)return;filter=b.textContent;[...$('#chips').children].forEach(x=>x.classList.toggle('on',x===b));renderGrid()};
$('#priceFilter').onchange=renderGrid;$('#sizeFilter').onchange=renderGrid;$('#productSearch').oninput=renderGrid;
$('#productColumns').onclick=()=>{const two=$('#grid').classList.toggle('two-columns');$('#productColumns').setAttribute('aria-pressed',String(two));$('#productColumns').textContent=two?'Ver 1 columna':'Ver 2 columnas'};
function renderGrid(){const price=$('#priceFilter').value,size=$('#sizeFilter').value,query=normalizeSearch($('#productSearch').value);const shown=PRODUCTS.filter((p,index)=>(filter==='Todo'||p.c===filter)&&(size==='all'||p.size===size)&&(price==='all'||price==='under-1000'&&p.p<1000||price==='1000-1999'&&p.p>=1000&&p.p<2000||price==='2000-2999'&&p.p>=2000&&p.p<3000||price==='3000-plus'&&p.p>=3000)&&(!query||matchesProduct(p,index,query)));$('#grid').innerHTML=shown.map((p,i)=>`<article class="card" style="animation-delay:${Math.min(i, 6)*45}ms"><div class="im">${thumb(p)}</div>${p.photos?.length>1?`<button class="views" data-views="${p.id}">Ver ${p.photos.length} fotos</button>`:""}<div class="tx"><span class="product-number">${String(PRODUCTS.indexOf(p)+1).padStart(2,'0')}</span><h3>${p.n}</h3><p>${p.d}</p><div class="pr"><b>${money(p.p)}</b><button class="add" data-id="${p.id}">Agregar</button></div></div></article>`).join('')}
function showShopAlert(){const alert=$('#shopAlert');alert.classList.add('on');alert.setAttribute('aria-hidden','false');$('#shopAlertClose').focus()}
const announcements=['Técnica mixta','100 % elaborado a mano','Piezas únicas hechas con cariño','Pedidos con un mes de anticipación','Muchas gracias por tu apoyo ❤️'];let announcementIndex=0;setInterval(()=>{const el=$('#shopAnnouncementText');if(!el)return;announcementIndex=(announcementIndex+1)%announcements.length;el.classList.add('changing');setTimeout(()=>{el.textContent=announcements[announcementIndex];el.className=`announcement-color-${announcementIndex}`;el.classList.remove('changing')},250)},3200);
function closeShopAlert(){const alert=$('#shopAlert');alert.classList.remove('on');alert.setAttribute('aria-hidden','true')}
$('#shopAlertClose').onclick=closeShopAlert;$('#shopAlert').onclick=e=>{if(e.target.id==='shopAlert')closeShopAlert()};
$('#grid').onclick=e=>{const view=e.target.closest('[data-views]');if(view){const p=PRODUCTS.find(item=>item.id===+view.dataset.views);list=p.photos.map(key=>[key,p.n,p.c]);show(0);return}const b=e.target.closest('.add');if(b)add(+b.dataset.id)};
let gf='Todo',list=[],li=0;
const gcats=['Todo',...new Set(GAL.map(g=>g[2]))];
$('#gchips').innerHTML=gcats.map(c=>`<button class="${c===gf?'on':''}">${c}</button>`).join('');
$('#gchips').onclick=e=>{const b=e.target.closest('button');if(!b)return;gf=b.textContent;[...$('#gchips').children].forEach(x=>x.classList.toggle('on',x===b));renderGal()};
let galleryRendered=false;
function renderGal(){galleryRendered=true;list=GAL.filter(g=>gf==='Todo'||g[2]===gf);$('#gal').innerHTML=list.map((g,i)=>`<button data-i="${i}" aria-label="${g[1]}"><img loading="lazy" decoding="async" src="${optimizedPhoto(g[0],true)}" alt="${g[1]}"><span>${g[1]}</span></button>`).join('')}
let lightboxFocus=null;
function openLightbox(){if($('#lb').classList.contains('on'))return;lightboxFocus=document.activeElement;$('#lb').classList.add('on');$('#lb').setAttribute('aria-hidden','false');document.body.classList.add('lightbox-open');$('#lclose').focus()}
const lightbox = $('#lb');
const track = document.createElement('div');
track.className = 'photo-track';
const caption = document.createElement('p');
$('#lbc').replaceChildren(track, caption);
let drag = null;
let slide = null;

function resetSlide() {
  drag = null;
  slide?.cancel();
  slide = null;
  track.style.transform = '';
}

function show(index) {
  if (!list.length) return;
  resetSlide();
  li = (index + list.length) % list.length;
  const images = [-1, 0, 1].map(offset => {
    const [key, title] = list[(li + offset + list.length) % list.length];
    const src = PH[key] ? optimizedPhoto(key) : key;
    const img = [...track.children].find(item => item.getAttribute('src') === src);
    const photo = img || new Image();
    if (img) img.remove();
    photo.alt = offset === 0 ? title : '';
    photo.fetchPriority = offset === 0 ? 'high' : 'low';
    if (!img) photo.src = src;
    return photo;
  });
  track.replaceChildren(...images);
  const [, title, category] = list[li];
  const name = document.createElement('b');
  name.textContent = title;
  caption.replaceChildren(name, category + ' · ' + (li + 1) + ' de ' + list.length);
  openLightbox();
}
const recentWorks=[...document.querySelectorAll('#obra [data-recent-index]')].map(el=>{const img=el.querySelector('img'),title=el.querySelector('figcaption strong')?.textContent.trim()||img.alt;return[img.getAttribute('src'),title,'Obra reciente']});
function showRecent(index){list=recentWorks;show(index)}
const featuredPieces = [...document.querySelectorAll('.featured-art figure')];
const courseButtons = [...document.querySelectorAll('[data-course-photo]')];
const coursePhotos = courseButtons.map(button => {
  const image = button.querySelector('img');
  return [image.getAttribute('src'), image.alt, 'Cursos'];
});
courseButtons.forEach((button, index) => {
  button.addEventListener('click', () => {
    list = coursePhotos;
    show(index);
  });
});
const featuredPhotos = featuredPieces.map(figure => {
  const image = figure.querySelector('img');
  return [image.getAttribute('src'), image.alt, 'Piezas destacadas'];
});
featuredPieces.forEach((figure, index) => {
  figure.addEventListener('click', () => {
    figure.querySelector('button').focus({ preventScroll: true });
    list = featuredPhotos;
    show(index);
  });
});
$('#obra').addEventListener('click',e=>{const item=e.target.closest('[data-recent-index]');if(item)showRecent(+item.dataset.recentIndex)});
$('#obra').addEventListener('keydown',e=>{const item=e.target.closest('[data-recent-index]');if(item&&(e.key==='Enter'||e.key===' ')){e.preventDefault();showRecent(+item.dataset.recentIndex)}});
$('#gal').onclick=e=>{const b=e.target.closest('button');if(b){list=GAL.filter(g=>gf==='Todo'||g[2]===gf);show(+b.dataset.i)}};
const closeLb=()=>{if(!$('#lb').classList.contains('on'))return;resetSlide();$('#lb').classList.remove('on');$('#lb').setAttribute('aria-hidden','true');document.body.classList.remove('lightbox-open');lightboxFocus?.focus?.();lightboxFocus=null};
$('#lb').onclick=e=>{if(e.target.id==='lb')closeLb()};
$('#lclose').onclick = closeLb;
$('#lprev').onclick = () => settleSlide(-1);
$('#lnext').onclick = () => settleSlide(1);

function trackPosition(distance) {
  return 'translate3d(calc(-100% + ' + distance + 'px), 0, 0)';
}

function settleSlide(direction) {
  if (slide || list.length < 2) return;
  const { width, distance } = drag ?? { width: track.clientWidth, distance: 0 };
  drag = null;
  if (reducedMotion.matches || !track.animate || (!direction && !distance)) {
    if (direction) show(li + direction);
    else resetSlide();
    return;
  }
  slide = track.animate([
    { transform: trackPosition(distance) },
    { transform: trackPosition(-direction * width) }
  ], {
    duration: direction ? 310 : 230,
    easing: 'cubic-bezier(.22,.72,.22,1)',
    fill: 'forwards'
  });
  const currentSlide = slide;
  slide.onfinish = () => {
    if (slide !== currentSlide) return;
    if (direction) show(li + direction);
    else resetSlide();
  };
}

lightbox.addEventListener('touchstart', event => {
  if (slide) return;
  if (drag) resetSlide();
  if (list.length < 2 || event.touches.length !== 1) return;
  if (!event.target.closest('#lbc') || window.visualViewport?.scale > 1) return;
  const touch = event.touches[0];
  drag = { x: touch.clientX, y: touch.clientY, width: track.clientWidth, distance: 0 };
}, { passive: true });

lightbox.addEventListener('touchmove', event => {
  if (!drag) return;
  if (event.touches.length !== 1 || window.visualViewport?.scale > 1) {
    resetSlide();
    return;
  }
  const touch = event.touches[0];
  const dx = touch.clientX - drag.x;
  const dy = touch.clientY - drag.y;
  if (!drag.distance && Math.abs(dx) < Math.max(5, Math.abs(dy) * 1.5)) return;
  drag.distance = Math.max(-drag.width, Math.min(drag.width, dx));
  if (!reducedMotion.matches) track.style.transform = trackPosition(drag.distance);
}, { passive: true });

lightbox.addEventListener('touchcancel', () => {
  if (drag) settleSlide(0);
});
lightbox.addEventListener('touchend', event => {
  if (!drag) return;
  const touch = event.changedTouches[0];
  const dx = touch.clientX - drag.x;
  const dy = touch.clientY - drag.y;
  const advance = Math.abs(dx) >= 42 && Math.abs(dx) >= Math.abs(dy) * 1.5;
  settleSlide(advance ? -Math.sign(dx) : 0);
}, { passive: true });
addEventListener('keydown',e=>{if(!$('#lb').classList.contains('on'))return;if(e.key==='ArrowLeft')settleSlide(-1);if(e.key==='ArrowRight')settleSlide(1);if(e.key==='Escape')closeLb();if(e.key==='Tab'){const controls=[...$('#lb').querySelectorAll('button')],first=controls[0],last=controls.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
document.querySelectorAll('[data-ph]').forEach(i=>i.src=PH[i.dataset.ph]);

/* ---- carrito ---- */
const cart={};
function add(id){cart[id]=(cart[id]||0)+1;draw();const b=$('#cartBtn');b.classList.remove('bump');void b.offsetWidth;b.classList.add('bump');toast(PRODUCTS.find(p=>p.id===id).n+' agregada al carrito')}
function draw(){const ids=Object.keys(cart).filter(i=>cart[i]>0);let t=0,n=0,msg='Hola Cris, quiero pedir:%0A';
 $('#items').innerHTML=ids.length?ids.map(i=>{const p=PRODUCTS.find(x=>x.id==i),q=cart[i];t+=p.p*q;n+=q;msg+=encodeURIComponent(`${q} x ${p.n} (${money(p.p*q)})\n`);
  return `<div class="it"><div class="th">${thumb(p)}</div><div><b>${p.n}</b><div class="q"><button data-m="${i}" aria-label="Quitar uno">−</button>${q}<button data-p="${i}" aria-label="Agregar uno">+</button></div></div><b>${money(p.p*q)}</b></div>`}).join('')
  :`<div class="empty"><svg class="ic" viewBox="0 0 72 72"><circle cx="36" cy="36" r="34" fill="#f6c20f"/><rect x="22" y="22" width="28" height="28" fill="#e8382b"/></svg><h3 style="font-size:1.8rem">Tu carrito está vacío</h3><p>Agrega una pieza desde la tienda.</p></div>`;
 $('#cnt').textContent=n;$('#tot').textContent=money(t);$('#foot').style.display=ids.length?'':'none';
 $('#buy').href='https://wa.me/525543583381?text='+msg+encodeURIComponent('Total: '+money(t))}
$('#items').onclick=e=>{const m=e.target.dataset.m,p=e.target.dataset.p;if(m)cart[m]--;if(p)cart[p]++;if(m||p)draw()};
const openCart=()=>{$('#cart').classList.add('on');$('#dim').classList.add('on')},closeCart=()=>{$('#cart').classList.remove('on');$('#dim').classList.remove('on')};
$('#cartBtn').onclick=openCart;$('#cx').onclick=closeCart;$('#dim').onclick=closeCart;
addEventListener('keydown',e=>{if(e.key==='Escape')closeCart()});
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2200)}

/* ---- eventos, marquesina, reveal, parallax ---- */
const words=['Catrinas','Papel maché','Porcelana fría','Talavera','Hecho a mano','Ofrenda'];
$('#mq').innerHTML=[...words,...words].map(w=>`<span>${w}</span><span>●</span><span>▲</span>`).join('');
$('#mq').innerHTML+=$('#mq').innerHTML;
function observe(){document.querySelectorAll('.view.on .rv:not(.in)').forEach(e=>{if(e.getBoundingClientRect().top<innerHeight*.88)e.classList.add('in')})}
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
document.querySelectorAll('.faq-list details').forEach(item => {
  const summary = item.querySelector('summary');
  let motion;
  let expanding = false;
  summary.addEventListener('click', event => {
    if (!item.animate || reducedMotion.matches) return;
    event.preventDefault();
    const start = item.offsetHeight;
    expanding = motion ? !expanding : !item.open;
    motion?.cancel();
    item.open = true;
    const end = expanding ? item.offsetHeight : summary.offsetHeight + 1;
    motion = item.animate(
      [{ height: start + 'px' }, { height: end + 'px' }],
      { duration: 340, easing: 'cubic-bezier(.22,.72,.22,1)' }
    );
    motion.onfinish = () => {
      item.open = expanding;
      motion = null;
    };
  });
});
const shopHero = $('.shop-hero');
const catalogTiles = $('.catalog-tiles');
const courses = $('#v-courses');
const courseObserver = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    entry.target.classList.add('revealed');
    courseObserver.unobserve(entry.target);
  }
}, { threshold: .05 });
courseButtons.forEach(button => courseObserver.observe(button));
let viewportFrame = 0;
function scheduleViewportUpdate() {
  if (viewportFrame) return;
  viewportFrame = requestAnimationFrame(() => {
    viewportFrame = 0;
    const tileOffset = -(Math.max(0, scrollY) * .16 % 176) + 'px';
    if (cur === 'courses' && !reducedMotion.matches) {
      courses.style.setProperty('--course-offset', tileOffset);
    }
    if (cur === 'shop' && !reducedMotion.matches) {
      const top = shopHero.getBoundingClientRect().top;
      const offset = Math.max(0, Math.min(60, -top * .24));
      shopHero.style.setProperty('--tile-offset', offset + 'px');
      catalogTiles.style.transform = 'translateY(' + tileOffset + ')';
    }
    observe();
  });
}
addEventListener('scroll', scheduleViewportUpdate, { passive: true });
addEventListener('resize', scheduleViewportUpdate);
scheduleViewportUpdate();
const st=$('#stage');
addEventListener('pointermove',e=>{if(cur!=='home'||e.pointerType!=='mouse'||reducedMotion.matches)return;const x=e.clientX/innerWidth-.5,y=e.clientY/innerHeight-.5;
 st.querySelectorAll('.sh').forEach(s=>{const d=+s.dataset.d;s.style.transform=`translate(${x*d}px,${y*d}px)`})});
draw();

