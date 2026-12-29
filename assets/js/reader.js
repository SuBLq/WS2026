(() => {
  const article = document.querySelector('.article');
  const toc = document.querySelector('details.toc');
  if (!article || !toc || typeof document.createElement('dialog').showModal !== 'function') return;
  const make = (tag, cls, label = '') => {
    const el = document.createElement(tag);
    el.className = cls;
    el.textContent = label;
    return el;
  };
  function button(label, action) {
    const el = make('button', 'rd-btn', label);
    el.type = 'button';
    el.onclick = action;
    return el;
  }
  const bar = make('div','rd-progress');
  const menu = make('dialog','rd-modal');
  const open = button('☰ Разделы', () => menu.showModal());
  open.classList.add('rd-open');
  menu.setAttribute('aria-label','Разделы статьи');
  menu.append(button('Закрыть', () => menu.close()));
  const sections = [];
  for (const link of toc.querySelectorAll('a[href^="#"]')) {
    const target = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    if (!target) continue;
    sections.push(target);
    const row = make('div','rd-row');
    const a = make('a','',link.textContent.trim());
    a.href = link.hash;
    a.onclick = () => {
      menu.close();
      if (location.hash === a.hash) target.scrollIntoView();
    };
    const copy = button('Ссылка', async () => {
      try {
        await navigator.clipboard.writeText(a.href);
        copy.textContent = 'Готово';
        setTimeout(() => copy.textContent = 'Ссылка',1800);
      } catch {
        const input = make('input','rd-url');
        input.readOnly = true;
        input.value = a.href;
        row.after(input);
        input.select();
        input.onblur = () => input.remove();
      }
    });
    copy.setAttribute('aria-label','Скопировать ссылку на раздел «'+a.textContent+'»');
    row.append(a,copy);
    menu.append(row);
  }
  document.body.append(bar,menu,open);
  const key = 'wos.read.' + location.pathname;
  let previous;
  try { previous = document.getElementById(localStorage.getItem(key)); } catch {}
  if (!location.hash && previous && sections.includes(previous)) {
    const resume = button('Продолжить · '+previous.textContent.trim().slice(0,75), () => {
      location.hash = previous.id;
      resume.remove();
    });
    resume.classList.add('rd-resume');
    toc.before(resume);
  }
  function update() {
    const max = document.documentElement.scrollHeight - innerHeight;
    bar.style.transform = 'scaleX('+ Math.min(1,Math.max(0,scrollY / Math.max(max,1))) +')';
    open.hidden = !sections.length || scrollY < 450;
  }
  function save() {
    if (scrollY < 450) return;
    const active = sections.filter(el => el.getClientRects().length && el.getBoundingClientRect().top < innerHeight*.4).pop();
    try {
      if (scrollY+innerHeight >= document.documentElement.scrollHeight-60) localStorage.removeItem(key);
      else if (active) localStorage.setItem(key,active.id);
    } catch {}
  }
  addEventListener('scroll',update,{passive:true});
  addEventListener('resize',update);
  addEventListener('pagehide',save);
  document.addEventListener('visibilitychange',() => { if (document.hidden) save(); });
  if (window.ResizeObserver) new ResizeObserver(update).observe(document.body);
  update();

  const photos = [...article.querySelectorAll('figure img')].filter(img => !img.closest('.hero-card'));
  if (!photos.length) return;
  const viewer = make('dialog','rd-modal rd-gallery');
  viewer.setAttribute('aria-label','Просмотр иллюстраций');
  const photo = make('img','rd-photo');
  const caption = make('div','rd-caption');
  caption.setAttribute('aria-live','polite');
  const controls = make('div','rd-controls');
  let current = 0, touch;
  function show(index) {
    current = (index+photos.length)%photos.length;
    const img = photos[current];
    const anchor = img.closest('a');
    photo.src = anchor && /\.(webp|jpe?g|png|avif)($|\?)/i.test(anchor.href) ? anchor.href : img.src;
    photo.alt = img.alt;
    caption.textContent = (current+1)+' / '+photos.length+' · '+(img.alt || img.closest('figure').querySelector('figcaption')?.textContent || '');
    photo.classList.remove('rd-zoom');
    if (!viewer.open) viewer.showModal();
    viewer.scrollTop = stage.scrollTop = stage.scrollLeft = 0;
  }
  const step = n => show(current+n);
  controls.append(button('← Назад',()=>step(-1)),button('Закрыть',()=>viewer.close()),button('Далее →',()=>step(1)));
  const stage = make('div','rd-stage');
  stage.append(photo);
  viewer.append(controls,stage,caption);
  document.body.append(viewer);
  photo.onclick = () => photo.classList.toggle('rd-zoom');
  viewer.onkeydown = e => {
    if (e.key === 'ArrowLeft') step(-1);
    if (e.key === 'ArrowRight') step(1);
  };
  viewer.ontouchstart = e => { touch = e.touches.length === 1 ? e.touches[0] : null; };
  viewer.ontouchend = e => {
    if (!touch || photo.classList.contains('rd-zoom')) return;
    const dx = touch.clientX - e.changedTouches[0].clientX;
    if (Math.abs(dx)>55 && Math.abs(dx)>Math.abs(touch.clientY-e.changedTouches[0].clientY)) step(Math.sign(dx));
    touch = null;
  };
  photos.forEach((img,i) => {
    img.classList.add('rd-thumb');
    const trigger = img.closest('a,button') || img;
    if (trigger === img) {
      img.tabIndex = 0;
      img.setAttribute('role','button');
      img.onkeydown = e => { if (['Enter',' '].includes(e.key)) { e.preventDefault(); show(i); } };
    }
    trigger.addEventListener('click',e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      show(i);
    },true);
    const group = img.closest('figure').parentElement;
    if (group.children.length < 2 || group.dataset.fold || group.closest('details') ||
        ![...group.children].every(el => el.matches('figure') && !el.id)) return;
    group.dataset.fold = '1';
    const toggle = button('Свернуть иллюстрации',()=> {
      group.hidden = !group.hidden;
      toggle.textContent = group.hidden ? 'Показать иллюстрации ('+group.children.length+')' : 'Свернуть иллюстрации';
      toggle.setAttribute('aria-expanded',String(!group.hidden));
    });
    toggle.setAttribute('aria-expanded','true');
    group.before(toggle);
  });
})();
