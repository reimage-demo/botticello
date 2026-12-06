// The public header supplies page-specific links and customer actions.
const settings = {
  "header": "header:has(.brand-link)",
  "brand": ".brand-link",
  "navigation": ".navlinks",
  "action": ".nav.wrap > .btn, .landing-action[href=\"appointments.html\"]",
  "breakpoint": 900,
  "profiles": [],
  "fallback": "<a aria-label=\"Botticello Auto Repair home\" class=\"brand-link\" href=\"index.html\"><img alt=\"Botticello Auto Repair\" height=\"334\" src=\"/assets/branding/botticello-logo.webp\" width=\"1000\"/></a><nav aria-label=\"Main navigation\" class=\"navlinks\" id=\"navigation\">\n<a href=\"services.html\">Services</a><a href=\"contact.html\">Visit the shop</a><a href=\"index.html#estimate\">Online estimate</a>\n</nav>",
  "links": "\n<a href=\"services.html\">Services</a><a href=\"contact.html\">Visit the shop</a><a href=\"index.html#estimate\">Online estimate</a>\n"
};
function setupNavigation() {
  let header = document.querySelector(settings.header);
  const fallback = !header;
  if (fallback) {
    header = document.createElement('header');
    header.className = 'mn-fallback';
    header.innerHTML = settings.fallback;
    const landingLogo = document.querySelector('.landing-logo img');
    if (landingLogo) header.querySelector('img').src = landingLogo.src;
    document.body.prepend(header);
  }
  const brand = header.querySelector(settings.brand) || header.querySelector('a');
  const bar = brand.parentElement;
  let navigation = header.querySelector(settings.navigation);
  if (!navigation) {
    navigation = document.createElement('nav');
    navigation.className = 'mn-hidden';
    navigation.innerHTML = settings.links;
    header.append(navigation);
  }
  const mobileSource = header.querySelector('.mobileMenu') || navigation;
  const trigger = header.querySelector('.menu-toggle,.menuBtn,button.menu') || document.createElement('button');
  if (!trigger.isConnected) bar.append(trigger);
  trigger.hidden = false;
  trigger.removeAttribute('onclick');
  trigger.type = 'button';
  trigger.classList.add('mn-trigger');
  trigger.setAttribute('aria-label','Open navigation');
  trigger.setAttribute('aria-controls','mobile-site-menu');
  trigger.setAttribute('aria-expanded','false');
  trigger.innerHTML = '<i></i><i></i><i></i>';
  header.classList.add('mn-header');
  bar.classList.add('mn-bar');
  brand.classList.add('mn-brand');
  navigation.classList.add('mn-desktop');
  mobileSource.classList.add('mn-source');
  const action = mobileSource.querySelector(settings.action) || document.querySelector(settings.action);
  if (action && header.contains(action)) action.classList.add('mn-header-action');
  const panel = document.createElement('dialog');
  panel.id = 'mobile-site-menu';
  panel.setAttribute('aria-label','Site navigation');
  panel.innerHTML = '<div class="mn-heading"><button class="mn-close" type="button" aria-label="Close navigation" autofocus></button></div><div class="mn-scroll"><nav class="mn-list" aria-label="Main navigation"></nav></div><div class="mn-credit">POWERED BY <a href="https://reimagebs.com" rel="noopener noreferrer" target="_blank">REIMAGE</a></div>';
  document.body.append(panel);
  const close = panel.querySelector('.mn-close');
  const scroll = panel.querySelector('.mn-scroll');
  const logo = brand.cloneNode(true);
  logo.classList.add('mn-logo');
  logo.removeAttribute('id');
  close.before(logo);
  const pairs = new Map();
  function copyAction(source, parent, className) {
    const link = source.cloneNode(false);
    link.removeAttribute('id');
    link.removeAttribute('style');
    link.removeAttribute('onclick');
    link.className = className;
    link.textContent = source.querySelector('.booking-full')?.textContent || source.textContent.trim();
    parent.append(link);
    pairs.set(link,source);
  }
  for (const link of mobileSource.querySelectorAll('a[href],button')) {
    if (link !== action) copyAction(link,panel.querySelector('.mn-list'),'mn-link');
  }
  if (action) copyAction(action,scroll,'mn-action');
  const icons = {};
  function profiles() {
    const group = document.createElement('div');
    group.className = 'mn-profiles';
    for (const [name,url] of settings.profiles) {
      const link = document.createElement('a');
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label',name);
      link.innerHTML = icons[name];
      group.append(link);
    }
    return group;
  }
  if (settings.profiles.length) {
    scroll.append(profiles());
    const mobile = profiles();
    mobile.classList.add('mn-mobile-profiles');
    trigger.before(mobile);
    if (!fallback) {
      const desktop = profiles();
      desktop.classList.add('mn-desktop-profiles');
      const desktopAction = navigation.querySelector(settings.action) || (header.contains(action) && action);
      if (desktopAction) desktopAction.before(desktop);
      else if (navigation.classList.contains('mn-hidden')) bar.append(desktop);
      else navigation.append(desktop);
    }
  }
  const root = document.documentElement;
  const media = matchMedia('(max-width: '+settings.breakpoint+'px)');
  const stops = [[667,60],[750,99],[812,140],[844,163],[932,230]];
  function layout() {
    if (!media.matches) return;
    const rect = trigger.getBoundingClientRect();
    const logoRect = brand.getBoundingClientRect();
    const height = header.getBoundingClientRect().height;
    root.style.setProperty('--mn-header-height',height+'px');
    for (const [key,value] of Object.entries({x:rect.left+rect.width/2,y:rect.top+rect.height/2,left:logoRect.left,top:logoRect.top,w:logoRect.width,h:logoRect.height})) panel.style.setProperty('--mn-'+key,value+'px');
    const picture = brand.querySelector('img');
    if (picture) {
      const box = picture.getBoundingClientRect();
      Object.assign(logo.querySelector('img').style,{width:box.width+'px',height:box.height+'px',objectFit:'contain',filter:getComputedStyle(picture).filter});
    }
    if (!panel.open) return;
    const viewport = panel.getBoundingClientRect().height;
    let top = 60;
    for(let i=1;i<stops.length;i++) {
      const [low,a] = stops[i-1], [high,b] = stops[i];
      top += (b-a)*Math.max(0,Math.min(1,(viewport-low)/(high-low)));
    }
    scroll.style.paddingTop = Math.max(0,top-scroll.getBoundingClientRect().top)+'px';
  }
  let position;
  function dismiss(restoreFocus=true) {
    if (!panel.open) return;
    panel.close();
    root.classList.remove('mn-locked');
    trigger.setAttribute('aria-expanded','false');
    window.scrollTo({left:position.x,top:position.y,behavior:'instant'});
    if (restoreFocus && media.matches) trigger.focus({preventScroll:true});
  }
  trigger.addEventListener('click',()=>{
    position = {x:window.scrollX,y:window.scrollY};
    layout();
    panel.showModal();
    root.classList.add('mn-locked');
    trigger.setAttribute('aria-expanded','true');
    layout();
    scroll.scrollTop = 0;
    close.focus({preventScroll:true});
  });
  close.addEventListener('click',()=>dismiss());
  panel.addEventListener('cancel',event=>{event.preventDefault();dismiss();});
  panel.addEventListener('click',event=>{
    const control = event.target.closest('a,button');
    if (!control || control===close || control.closest('.mn-credit')) return;
    dismiss();
    if (pairs.has(control) && !(event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) {
      event.preventDefault();
      pairs.get(control).click();
    }
  });
  panel.addEventListener('keydown',event=>{
    if(event.key!=='Tab') return;
    const items = [...panel.querySelectorAll('button,a[href]')];
    const index = items.indexOf(document.activeElement);
    if ((event.shiftKey && index===0) || (!event.shiftKey && index===items.length-1)) {
      event.preventDefault();
      items[event.shiftKey ? items.length-1 : 0].focus();
    }
  });
  media.addEventListener('change',()=>{if (!media.matches) dismiss(false); else layout();});
  new ResizeObserver(layout).observe(header);
  new ResizeObserver(layout).observe(panel);
  window.addEventListener('resize',layout);
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',setupNavigation,{once:true});
else setupNavigation();
