export function mountTreeResizer(root, left) {
  const handle = left.querySelector('[data-wiki-resizer]');
  const widthKey = 'lumio_wiki_left_w';
  const clamp = width => Math.round(Math.min(500, Math.max(220, width)));
  function setWidth(width) {
    root.style.setProperty('--wiki-left-w', width + 'px');
    handle.setAttribute('aria-valuenow', width);
  }
  function saveWidth() {
    try { localStorage.setItem(widthKey, handle.getAttribute('aria-valuenow')); } catch {}
  }
  try {
    const width = Number(localStorage.getItem(widthKey));
    if (width >= 220 && width <= 500) setWidth(clamp(width));
  } catch {}
  let drag;
  handle.addEventListener('pointerdown', event => {
    if (event.button !== 0 || drag) return;
    event.preventDefault();
    handle.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, width: left.getBoundingClientRect().width };
    root.classList.add('wiki-resizing');
  });
  handle.addEventListener('pointermove', event => {
    if (drag && drag.id === event.pointerId) setWidth(clamp(drag.width + event.clientX - drag.x));
  });
  handle.addEventListener('lostpointercapture', () => {
    drag = null;
    root.classList.remove('wiki-resizing');
    saveWidth();
  });
  handle.addEventListener('dblclick', () => {
    setWidth(306);
    try { localStorage.removeItem(widthKey); } catch {}
  });
  handle.addEventListener('keydown', event => {
    const width = Number(handle.getAttribute('aria-valuenow'));
    const widths = { ArrowLeft: width - 10, ArrowRight: width + 10, Home: 220, End: 500 };
    if (!Object.hasOwn(widths, event.key)) return;
    event.preventDefault();
    setWidth(clamp(widths[event.key]));
    saveWidth();
  });
}

// A heading becomes active as it passes the lower edge of the sticky header.
export function activeHeadingIndex(headings, cutoff) {
  let active = 0;
  for (let i = 1; i < headings.length; i++) {
    if (!headings[i]) continue;
    if (headings[i].getBoundingClientRect().top > cutoff) break;
    active = i;
  }
  return active;
}

function mountWiki() {
  const root = document.documentElement;
  root.classList.add('wiki-interactive');
  const left = document.querySelector('.wiki-left');
  const edge = left.querySelector('.wiki-edge-toggle');
  edge.addEventListener('click', () => {
    const collapsed = root.classList.toggle('tree-collapsed');
    edge.setAttribute('aria-expanded', String(!collapsed));
    edge.title = collapsed ? edge.dataset.expand : edge.dataset.collapse;
    edge.setAttribute('aria-label', edge.title);
  });
  mountTreeResizer(root, left);
  document.querySelectorAll('.wiki-left__panel').forEach(panel => {
    const filter = panel.querySelector('[data-tree-filter]');
    const tree = panel.querySelector('.wiki-tree');
    const roots = tree.firstElementChild.children;
    function expanded(node) {
      const open = node.classList.contains('is-open') || node.classList.contains('is-filter-open');
      node.firstElementChild.querySelectorAll('[data-toggle-node]').forEach(btn => btn.setAttribute('aria-expanded', String(open)));
    }
    tree.addEventListener('click', event => {
      const button = event.target.closest('[data-toggle-node]');
      if (!button) return;
      const node = button.closest('.wiki-node');
      node.classList.toggle('is-open');
      expanded(node);
    });
    filter.addEventListener('input', () => {
      const query = filter.value.trim().toLocaleLowerCase();
      function visit(node, inheritedMatch) {
        const label = node.firstElementChild.querySelector('.wiki-node__label').textContent;
        const matches = inheritedMatch || label.toLocaleLowerCase().includes(query);
        let visibleChild = false;
        for (const child of node.querySelector(':scope > ul')?.children || []) {
          if (visit(child, matches)) visibleChild = true;
        }
        node.hidden = !matches && !visibleChild;
        node.classList.toggle('is-filter-open', !!query && visibleChild);
        expanded(node);
        return !node.hidden;
      }
      for (const node of roots) visit(node, false);
    });
  });

  const drawer = document.getElementById('wiki-drawer');
  const drawerTabs = drawer.querySelectorAll('[data-drawer-tab]');
  drawerTabs.forEach(tab => tab.addEventListener('click', () => {
    drawerTabs.forEach(item => {
      const active = item === tab;
      item.setAttribute('aria-selected', String(active));
      item.tabIndex = active ? 0 : -1;
      document.getElementById(item.getAttribute('aria-controls')).hidden = !active;
    });
  }));
  document.querySelector('[data-open-drawer]').addEventListener('click', () => drawer.showModal());
  drawer.addEventListener('click', event => { if (event.target.closest('a')) drawer.close(); });
  matchMedia('(max-width: 900px)').addEventListener('change', event => { if (!event.matches && drawer.open) drawer.close(); });

  const toc = document.querySelector('.wiki-right .toc');
  const progress = document.querySelector('.wiki-progress');
  const list = toc?.querySelector('.toc__list');
  const links = list ? Array.from(list.querySelectorAll('.toc__link')) : [];
  const headings = links.map(link => document.getElementById(link.getAttribute('href').slice(1)));
  const drawerLinks = [...drawer.querySelectorAll('.toc__link')];
  let active = -1;
  function syncToc(index) {
    if (index === active || !list) return;
    active = index;
    const current = links[index];
    const group = current.closest('.toc-group');
    list.querySelector('.is-active-group')?.classList.remove('is-active-group');
    group.classList.add('is-active-group');
    [links, drawerLinks].forEach(set => set.forEach((link, i) => {
      link.classList.toggle('is-active', i === index);
      if (i === index) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }));
    if (list.clientHeight && list.scrollHeight > list.clientHeight) {
      list.scrollTop += current.getBoundingClientRect().top - list.getBoundingClientRect().top - (list.clientHeight - current.offsetHeight) / 2;
    }
  }
  const toggle = toc?.querySelector('[data-toggle-toc]');
  toggle?.addEventListener('click', () => {
    const smart = toc.classList.toggle('is-smart-fold');
    toggle.textContent = smart ? toggle.dataset.expand : toggle.dataset.fold;
    toggle.setAttribute('aria-expanded', String(!smart));
    active = -1;
    update();
  });
  function update() {
    if (progress) {
      const range = root.scrollHeight - root.clientHeight;
      const value = range > 0 ? Math.min(100, Math.max(0, scrollY / range * 100)) : 0;
      progress.firstElementChild.style.width = value + '%';
      progress.setAttribute('aria-valuenow', Math.round(value));
    }
    if (!headings.length) return;
    const cutoff = document.querySelector('.ui-public__nav').getBoundingClientRect().bottom + 32;
    syncToc(activeHeadingIndex(headings, cutoff));
  }
  let frame = 0;
  function schedule() {
    if (!frame) frame = requestAnimationFrame(() => { frame = 0; update(); });
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule);
  window.addEventListener('load', schedule);
  update();

  const lightbox = document.querySelector('.wiki-lightbox');
  if (lightbox) {
    const picture = lightbox.querySelector('img');
    document.querySelector('.wiki-main .post-prose')?.addEventListener('click', event => {
      const image = event.target.closest('img');
      if (!image || image.closest('a')) return;
      picture.src = image.currentSrc || image.src;
      picture.alt = image.alt;
      lightbox.showModal();
    });
    picture.addEventListener('click', () => lightbox.close());
    lightbox.addEventListener('close', () => picture.removeAttribute('src'));
  }
}

if (typeof document !== 'undefined') mountWiki();
