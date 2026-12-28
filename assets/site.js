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

  // The home buttons formerly used low-resolution text baked into a sprite.
  // Keep their original emblems, but render each one as crisp native artwork.
  const actionSymbols = {
    combos:'<g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M3.8 21.3c-2.1-1-2.5-2.8-1.5-4.7L6.1 9.2C6.7 8 8 7.6 9 8.3"/><path d="M6.6 21.4 14 6.5c.6-1.3.1-2.7-1-3.3-1.2-.6-2.6-.1-3.2 1.2L6.3 11.8"/><path d="M12 21.4 19.4 8c.7-1.3.2-2.7-1-3.3-1.2-.6-2.5-.1-3.2 1.1l-1.1 2"/><path d="M18.4 10.9c.9-.7 2.1-.5 2.8.3.6.8.6 1.8.1 2.7l-3.7 6.1c-.5.9-1.4 1.4-2.4 1.4H6.6"/><path d="M6.7 10.1c.4-.7 1.2-1 1.7-.6.6.3.7 1 .3 1.7l-1.4 2.6-1.9-1zM10.8 5.5c.4-.8 1.2-1.1 1.8-.7.6.3.7 1.1.3 1.9l-1.5 2.9-2-1zM16 6.9c.4-.8 1.2-1 1.8-.7.6.3.7 1 .3 1.8l-1.5 2.8-2-1z"/></g>',
    catalogo:'<g fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2c-5.6 4.5-6 9.3 0 15.7C18 11.3 17.6 6.5 12 2Z"/><path d="M12 18C4.2 18.2 1.8 12.9 2 7.5 8 8.4 11 11.2 12 18Zm0 0c7.8.2 10.2-5.1 10-10.5C16 8.4 13 11.2 12 18Z"/><path d="M4 19c4.7 3.9 11.3 3.9 16 0"/></g>',
    whatsapp:'<g fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5a9.5 9.5 0 0 0-8.1 14.4L2.5 22l5-1.4A9.5 9.5 0 1 0 12 2.5Z"/><path d="M8.4 7.5c.3-.4.8-.4 1.1.1l1.1 2c.2.3.1.6-.2.9l-.8.8c.9 1.6 2 2.7 3.7 3.5l.7-.9c.3-.4.7-.4 1-.2l2 1.1c.4.2.4.7.1 1.2-.5 1-1.7 1.6-2.8 1.4-3.8-.7-6.8-3.8-7.7-7.6-.2-1 .4-1.9 1.8-2.3Z"/></g>'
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
        // Restore the original subtitle if the admin field was left blank.
        item.eyebrow=String(item.eyebrow??'').trim()||defaults[id].eyebrow;
        if(item.enabled===false)return;
        const a=document.createElement('a');
        a.className=`action-card action-card--${id}`;
        const isWa=item.type==='whatsapp'||id==='whatsapp';
        a.href=isWa?waLink(config,config.whatsapp?.general||''):linkUrl(item.url);
        if(isWa||/^(https?:)/i.test(item.url||'')){a.target='_blank';a.rel='noopener';}
        a.setAttribute('aria-label',[item.title,item.eyebrow].filter(Boolean).join(' — '));
        const emblem=document.createElement('span');
        emblem.className='action-emblem';
        emblem.setAttribute('aria-hidden','true');
        emblem.innerHTML='<svg viewBox="0 0 24 24" focusable="false" xmlns="http://www.w3.org/2000/svg">'+actionSymbols[id]+'</svg>';
        const copy=document.createElement('span');
        copy.className='action-copy';
        const title=document.createElement('span');
        title.className='action-title';
        title.textContent=item.title;
        const eyebrow=document.createElement('span');
        eyebrow.className='action-eyebrow';
        eyebrow.textContent=item.eyebrow;
        const arrow=document.createElement('span');
        arrow.className='action-arrow';
        arrow.setAttribute('aria-hidden','true');
        copy.append(title,eyebrow);
        a.append(emblem,copy,arrow);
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
