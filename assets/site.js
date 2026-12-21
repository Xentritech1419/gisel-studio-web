(() => {
  'use strict';
  const body = document.body;
  const base = body.dataset.base || '.';
  const page = body.dataset.page || 'home';

  const esc = (value = '') => String(value).replace(/[&<>'"]/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[ch]));
  const cleanDigits = value => String(value || '').replace(/\D/g, '');
  const colorSafe = value => /^#[0-9a-f]{6}$/i.test(String(value || '')) ? value : '#850D32';
  const iconSafe = value => /^bi-[a-z0-9-]+$/i.test(String(value || '')) ? value : 'bi-link-45deg';

  function assetUrl(path) {
    if (!path) return '';
    if (/^(https?:|data:|blob:)/i.test(path)) return path;
    return `${base}/${String(path).replace(/^\.\//,'').replace(/^\//,'')}`;
  }

  function linkUrl(path) {
    if (!path) return '#';
    if (/^(https?:|mailto:|tel:|#)/i.test(path)) return path;
    return `${base}/${String(path).replace(/^\.\//,'').replace(/^\//,'')}`;
  }

  function waLink(config, message) {
    const number = cleanDigits(config?.whatsapp?.number);
    return number ? `https://wa.me/${number}?text=${encodeURIComponent(message || '')}` : '#';
  }

  function formatMessage(template, name) {
    return String(template || '').replaceAll('{name}', name || '');
  }

  const cardSizes = '(max-width: 680px) calc(100vw - 32px), (max-width: 980px) 46vw, 30vw';
  const coverSizes = '(max-width: 680px) calc(100vw - 24px), (max-width: 1260px) calc(100vw - 86px), 1208px';

  function imageSources(path, kind) {
    const original = assetUrl(path);
    const clean = String(path || '').replace(/^\.\//,'').replace(/^\//,'');
    if (/^api\/media\.php\?f=[a-zA-Z0-9._%-]+$/.test(clean)) {
      const widths = kind==='logo' ? [160,320] : [480,768,1200];
      const url = w => original + '&w=' + w;
      return {src:url(widths[0]), srcset:widths.map(w=>url(w)+' '+w+'w').join(', '), original};
    }
    if (kind==='cover' && /^assets\/portada-(catalogo|combos)\.jpg$/.test(clean)) {
      const stem=clean.replace(/\.jpg$/,'');
      return {src:assetUrl(stem+'-480.webp'),srcset:assetUrl(stem+'-480.webp')+' 480w, '+assetUrl(stem+'-768.webp')+' 768w, '+original+' 1000w',original};
    }
    if (kind==='card' && /^assets\/servicios-pies(?:-480|-768)?\.webp$/.test(clean)) {
      return {src:assetUrl('assets/servicios-pies-480.webp'),srcset:assetUrl('assets/servicios-pies-480.webp')+' 480w, '+assetUrl('assets/servicios-pies-768.webp')+' 768w',original};
    }
    if (kind==='logo' && clean==='assets/logo-circular-final.webp') {
      return {src:assetUrl('assets/logo-circular-160.webp'),srcset:assetUrl('assets/logo-circular-160.webp')+' 160w, '+original+' 440w',original};
    }
    return {src:original,srcset:'',original};
  }

  function applyImage(el, path, kind, sizes) {
    if (!el || !path) return;
    const source=imageSources(path,kind);
    el.decoding='async';
    el.sizes=sizes;
    if(source.srcset) el.srcset=source.srcset; else el.removeAttribute('srcset');
    el.src=source.src;
  }

  function setImage(id, path) {
    applyImage(document.getElementById(id),path,'logo','80px');
  }

  function setCoverImage(id, path) {
    const el=document.getElementById(id);
    if (!el || !path) return;
    el.fetchPriority='high';
    el.loading='eager';
    applyImage(el,path,'cover',coverSizes);
  }

  function applyBrand(config) {
    const brand = config.brand || {};
    const fav = document.getElementById('site-favicon');
    if (fav && brand.favicon) fav.href = assetUrl(brand.favicon);
    setImage('top-logo', brand.circularLogo || brand.mainLogo);
    setImage('home-logo', brand.mainLogo || brand.circularLogo);
    setImage('footer-round-logo', brand.circularLogo || brand.mainLogo);
    setImage('catalog-footer-logo', brand.circularLogo || brand.mainLogo);
    setImage('combos-footer-logo', brand.circularLogo || brand.mainLogo);
    const fb = document.getElementById('footer-brand');
    const fc = document.getElementById('footer-city');
    if (fb) fb.textContent = brand.name || 'Gisel Studio de Belleza';
    if (fc) fc.textContent = brand.city || '';
  }

  // Resolution-independent symbols for crisp social links on any display.
  // Only these local, constant SVG shapes are rendered, never configuration HTML.
  const socialSymbols = {
    instagram:'<rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="17.5" cy="6.5" r="1.25" fill="currentColor"/>',
    facebook:'<path fill="currentColor" d="M13.9 22v-9h3l.45-3.5H13.9V7.26c0-1.01.28-1.7 1.73-1.7h1.85V2.42a24 24 0 0 0-2.7-.14c-2.66 0-4.49 1.63-4.49 4.62v2.58H7.28V13h3.01v9z"/>',
    tiktok:'<path fill="currentColor" d="M16.6 2.75c.3 2.38 1.65 3.91 4.05 4.07v3.27a8.3 8.3 0 0 1-4.05-1.23v6.76a6.52 6.52 0 1 1-6.52-6.52c.38 0 .74.03 1.09.1v3.42a3.3 3.3 0 1 0 2.17 3.1V2.75z"/>',
    maps:'<path fill="currentColor" fill-rule="evenodd" d="M12 2a7.5 7.5 0 0 0-7.5 7.5c0 5.3 7.5 12.5 7.5 12.5s7.5-7.2 7.5-12.5A7.5 7.5 0 0 0 12 2zm0 4.2a3.3 3.3 0 1 1 0 6.6 3.3 3.3 0 0 1 0-6.6z" clip-rule="evenodd"/>'
  };

  function renderHome(config) {
    const socials=document.getElementById('socials');
    const socialOrder=['instagram','facebook','tiktok','maps'];
    if(socials){
      socials.innerHTML='';
      const byId=new Map((config.socials||[]).map(item=>[item.id,item]));
      socialOrder.forEach(id=>{
        const item=byId.get(id)||{id,label:id==='maps'?'Ubicación':id,url:'',enabled:false};
        const active=!!(item.enabled&&item.url);
        const a=document.createElement('a');
        a.className=`social social--${id}${active?'':' is-disabled'}`;
        a.href=active?item.url:'#';
        a.setAttribute('aria-label',item.label||id);
        if(active){a.target='_blank';a.rel='noopener';}
        else{a.setAttribute('aria-disabled','true');a.addEventListener('click',e=>e.preventDefault());}
        a.innerHTML='<svg class="social-symbol" viewBox="0 0 24 24" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">'+socialSymbols[id]+'</svg>';
        const label=document.createElement('span');
        label.className='sr-only';
        label.textContent=item.label||id;
        a.appendChild(label);
        socials.appendChild(a);
      });

      const maps=byId.get('maps');
      const bottomMap=document.getElementById('bottom-map-hotspot');
      if(bottomMap){
        const activeMap=!!(maps&&maps.enabled&&maps.url);
        bottomMap.href=activeMap?maps.url:'#';
        bottomMap.hidden=!activeMap;
      }
    }

    const actions=document.getElementById('home-actions');
    if(actions){
      actions.innerHTML='';
      const defaults={
        combos:{title:'COMBOS ESPECIALES',eyebrow:'Elegí el que más va con vos',url:'landings/combos-promos.html',type:'link'},
        catalogo:{title:'CATÁLOGO DE SERVICIOS',eyebrow:'Descubrí todos nuestros servicios',url:'landings/catalogo-servicios.html',type:'link'},
        whatsapp:{title:'WHATSAPP',eyebrow:'Consultas y turnos',url:'',type:'whatsapp'}
      };
      const byId=new Map((config.homeButtons||[]).map(x=>[x.id,x]));
      ['combos','catalogo','whatsapp'].forEach(id=>{
        const item={...defaults[id],...(byId.get(id)||{})};
        if(item.enabled===false)return;
        const a=document.createElement('a');
        a.className=`action-card action-card--${id}`;
        const isWa=item.type==='whatsapp'||id==='whatsapp';
        a.href=isWa?waLink(config,config.whatsapp?.general||''):linkUrl(item.url);
        if(isWa||/^(https?:)/i.test(item.url||'')){a.target='_blank';a.rel='noopener';}
        a.setAttribute('aria-label',[item.title,item.eyebrow].filter(Boolean).join(' — '));
        const label=document.createElement('span');
        label.className='sr-only';
        label.textContent=item.title;
        a.appendChild(label);
        actions.appendChild(a);
      });
    }
  }

  function productCard(item, kind, config, index) {
    const article = document.createElement('article');
    article.className = 'product-card';
    const image = item.image ? '<div class="product-image-wrap"></div>' : '';
    const badge = item.badgeText ? `<span class="product-badge" style="--badge:${colorSafe(item.badgeColor)}">${esc(item.badgeText)}</span>` : '';
    const price = item.price ? `<div class="product-price">${esc(item.price)}</div>` : '';
    const template = kind === 'combo' ? config.whatsapp?.combo : config.whatsapp?.catalog;
    const message = formatMessage(template, item.name || '');
    article.innerHTML = `
      ${image}
      ${badge}
      <div class="product-copy">
        <h2>${esc(item.name || '')}</h2>
        ${price}
        <p>${esc(item.description || '')}</p>
        <a class="btn btn-primary" href="${esc(waLink(config, message))}" target="_blank" rel="noopener"><i class="bi bi-whatsapp"></i> Consultar por WhatsApp</a>
      </div>`;
    if(item.image){
      const img=document.createElement('img');
      img.className='product-image';
      img.alt=item.name || '';
      img.loading=kind==='service' && index===0 ? 'eager' : 'lazy';
      img.fetchPriority=kind==='service' && index===0 ? 'auto' : 'low';
      applyImage(img,item.image,'card',cardSizes);
      article.querySelector('.product-image-wrap').appendChild(img);
    }
    return article;
  }

  function renderCatalog(config) {
    setCoverImage('catalog-cover', config.covers?.catalog);
    const grid = document.getElementById('services-grid');
    const empty = document.getElementById('services-empty');
    const items = (config.services || []).filter(x => x.enabled !== false);
    if (grid) {
      grid.innerHTML = '';
      items.forEach((item,index) => grid.appendChild(productCard(item, 'service', config,index)));
    }
    if (empty) empty.hidden = items.length > 0;
    const general = waLink(config, config.whatsapp?.general || '');
    ['top-whatsapp','catalog-footer-wa'].forEach(id => { const a=document.getElementById(id); if(a) a.href=general; });
    const title = document.getElementById('catalog-footer-title');
    const text = document.getElementById('catalog-footer-text');
    if (title) title.textContent = config.footer?.catalogTitle || '';
    if (text) text.textContent = config.footer?.catalogText || '';
  }

  function renderCombos(config) {
    setCoverImage('combos-cover', config.covers?.combos);
    const grid = document.getElementById('combos-grid');
    const empty = document.getElementById('combos-empty');
    const items = (config.combos || []).filter(x => {
      if (x.enabled === false) return false;
      const isEmptyPlaceholder =
        String(x.name || '').trim().toLowerCase() === 'nuevo combo' &&
        !String(x.description || '').trim() &&
        !String(x.price || '').trim() &&
        !String(x.image || '').trim();
      return !isEmptyPlaceholder;
    });
    if (grid) {
      grid.innerHTML = '';
      items.forEach((item,index) => grid.appendChild(productCard(item, 'combo', config,index)));
    }
    if (empty) empty.hidden = items.length > 0;
    const general = waLink(config, config.whatsapp?.general || '');
    ['top-whatsapp','combos-footer-wa'].forEach(id => { const a=document.getElementById(id); if(a) a.href=general; });
    document.querySelectorAll('[data-combo-wa]').forEach(link => {
      link.href = waLink(config, link.getAttribute('data-combo-wa') || config.whatsapp?.combo || '');
    });
    const title = document.getElementById('combos-footer-title');
    const text = document.getElementById('combos-footer-text');
    if (title) title.textContent = config.footer?.combosTitle || '';
    if (text) text.textContent = config.footer?.combosText || '';
  }

  async function load() {
    try {
      const response = await fetch(`${base}/api/content.php`, { cache: 'no-cache' });
      if (!response.ok) throw new Error('No se pudo cargar la configuración');
      const config = await response.json();
      applyBrand(config);
      if (page === 'home') {
        renderHome(config);
      }
      if (page === 'catalog') renderCatalog(config);
      if (page === 'combos') renderCombos(config);
    } catch (error) {
      console.error(error);
    }
  }
  load();
})();
