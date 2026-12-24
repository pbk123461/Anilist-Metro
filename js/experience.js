// Shared experience controls for stable and beta.
const metroStatusQueues = new Map();

function paintMetroStatus(id, status) {
    document.querySelectorAll('.status-grid[data-media-id]').forEach(grid => {
        if (grid.dataset.mediaId !== String(id)) return;
        const statuses = ['CURRENT', 'PLANNING', 'COMPLETED', 'PAUSED', 'DROPPED'];
        grid.querySelectorAll('.status-btn').forEach((button, index) => {
            const active = statuses[index] === status;
            button.classList.toggle('active', active);
            button.setAttribute('aria-pressed', String(active));
        });
    });
    if (currentMediaCache?.id === Number(id)) {
        currentMediaCache.mediaListEntry = { ...currentMediaCache.mediaListEntry, status };
    }
}

function saveMetroListStatus(id, type, status) {
    if (isGuest) { showToast('sign in to update your list'); return; }
    const key = String(id);
    let queue = metroStatusQueues.get(key);
    if (!queue) {
        queue = { confirmed: currentMediaCache?.id === Number(id) ? currentMediaCache.mediaListEntry?.status || '' : '', version: 0, tail: Promise.resolve() };
        metroStatusQueues.set(key, queue);
    }
    const version = ++queue.version;
    paintMetroStatus(id, status);
    queue.tail = queue.tail.then(async () => {
        try {
            const result = await fetchAPI(
                'mutation ($mediaId:Int,$status:MediaListStatus) { SaveMediaListEntry(mediaId:$mediaId,status:$status) { id status } }',
                { mediaId: Number(id), status }
            );
            if (!result?.SaveMediaListEntry) throw new Error('List update unavailable');
            queue.confirmed = result.SaveMediaListEntry.status || status;
            libraryLoaded[type] = false;
            loadedSections.delete(2);
            if (version === queue.version) {
                paintMetroStatus(id, queue.confirmed);
                showToast('saved: ' + queue.confirmed.toLowerCase());
                if (status === 'COMPLETED' && window.Sfx) window.Sfx.play('achievement');
            }
        } catch (error) {
            if (version === queue.version) {
                paintMetroStatus(id, queue.confirmed);
                showToast('could not save list status');
            }
        } finally {
            if (version === queue.version) metroStatusQueues.delete(key);
        }
    });
    return queue.tail;
}

function renderContextCharms() {
    const actions = document.querySelector('#charms-bar .charms-actions');
    if (!actions) return;
    actions.querySelectorAll('.context-charm').forEach(el => el.remove());
    const target = getMetroShareTarget();
    const media = currentMediaCache;
    function add(label, icon, action, active = false) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'charms-action context-charm' + (active ? ' active' : '');
        const glyph = document.createElement('i');
        glyph.className = 'fa-solid ' + icon;
        glyph.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.textContent = label;
        button.append(glyph, text);
        button.onclick = () => { closeCharmsBar(); action(); };
        actions.prepend(button);
    }
    if (!target) return;
    add(['anime', 'manga'].includes(target.type) ? 'share title' : 'share page', 'fa-share-nodes', openMetroShare);
    if (!['anime', 'manga'].includes(target.type) || !media || Number(target.id) !== media.id) return;
    const type = target.type.toUpperCase();
    add('characters', 'fa-users', () => showSubview('characters'));
    if (!isGuest) {
        add('planning', 'fa-bookmark', () => saveMetroListStatus(media.id, type, 'PLANNING'), media.mediaListEntry?.status === 'PLANNING');
        add(type === 'ANIME' ? 'watching' : 'reading', 'fa-play', () => saveMetroListStatus(media.id, type, 'CURRENT'), media.mediaListEntry?.status === 'CURRENT');
    }
}

function initExperienceControls() {
    const avatar = document.getElementById('top-right-avatar');
    if (avatar) {
        avatar.tabIndex = 0;
        avatar.setAttribute('role', 'button');
        avatar.setAttribute('aria-label', 'Open profile menu');
        avatar.addEventListener('keydown', event => {
            if (event.key === 'Enter' || event.key === ' ') {
                event.preventDefault();
                toggleDropdown(event);
            }
        });
    }
}
document.addEventListener('DOMContentLoaded', initExperienceControls);

// Browse layouts are shared by the stable and beta shells.
function getMetroBrowseLayout() {
    try {
        const value = localStorage.getItem('metro_browse_layout');
        return ['cards', 'list', 'tiles'].includes(value) ? value : 'cards';
    } catch { return 'cards'; }
}

function setMetroBrowseLayout(layout, button) {
    if (!['cards', 'list', 'tiles'].includes(layout)) return;
    const section = button.closest('.discover-browse');
    if (!section) return;
    section.dataset.browseLayout = layout;
    section.querySelectorAll('.browse-layout-switch button').forEach(option => {
        option.setAttribute('aria-pressed', String(option.dataset.layout === layout));
    });
    section.querySelectorAll('.browse-media-card img[data-cover]').forEach(image => {
        const source = layout === 'cards' ? image.dataset.banner || image.dataset.cover : image.dataset.cover;
        if (image.getAttribute('src') !== source) image.src = source;
    });
    try { localStorage.setItem('metro_browse_layout', layout); } catch {}
}

// Each tile size can have its own set of images.
const metroTileImageKey = 'metro_tile_image_sets';
const metroTileImageLimits = {small: 1, medium: 2, wide: 4, large: 6};
const metroTileImageShapes = {small: 'square', medium: 'square', wide: 'landscape', large: 'square'};
function readMetroTileImages() {
    try { return JSON.parse(localStorage.getItem(metroTileImageKey) || '{}') || {}; }
    catch { return {}; }
}
function metroTileSize(tile) {
    return Object.keys(metroTileImageLimits).find(size => tile.classList.contains(size)) || 'medium';
}
function getMetroTileImages(name, size) {
    const saved = readMetroTileImages()[name]?.[size];
    if (saved === 'trending' && typeof liveTileMediaQueue !== 'undefined') {
        return liveTileMediaQueue.map(media => media.coverImage?.large).filter(Boolean).slice(0, metroTileImageLimits[size]);
    }
    return Array.isArray(saved) ? saved : [];
}
function metroImageLayer(urls, size) {
    const layer = document.createElement('span');
    layer.className = 'metro-tile-image-set';
    layer.dataset.count = String(urls.length);
    layer.dataset.effect = ({small: 'fade', medium: 'slide-up', wide: 'slide-left', large: 'slide-up-down'})[size] || 'fade';
    layer.setAttribute('aria-hidden', 'true');
    urls.forEach(url => {
        const image = document.createElement('img');
        image.src = url;
        image.alt = '';
        image.loading = 'lazy';
        image.onerror = () => { image.style.visibility = 'hidden'; };
        layer.appendChild(image);
    });
    layer.firstElementChild?.classList.add('is-current');
    return layer;
}
function applyMetroTileImages(name) {
    const tile = document.querySelector('.metro-tile-start[data-live-tile="' + CSS.escape(name) + '"]');
    const front = tile?.querySelector('.live-tile-front');
    if (!front) return;
    front.querySelector('.metro-tile-image-set')?.remove();
    const size = metroTileSize(tile);
    const urls = getMetroTileImages(name, size);
    if (Array.isArray(urls) && urls.length) {
        front.prepend(metroImageLayer(urls.slice(0, metroTileImageLimits[size]), size));
        tile.classList.add('has-image-set');
    } else {
        tile.classList.remove('has-image-set');
    }
}
function attachMetroTileImageControls(name, card, preview, sizeSelect) {
    const details = document.createElement('details');
    details.className = 'tile-image-controls';
    const summary = document.createElement('summary');
    const help = document.createElement('p');
    const input = document.createElement('textarea');
    input.rows = 3;
    input.setAttribute('aria-label', name + ' image URLs');
    input.placeholder = 'one image URL per line';
    const actions = document.createElement('div');
    actions.className = 'tile-image-actions';
    const apply = document.createElement('button');
    apply.type = 'button';
    apply.textContent = 'apply images';
    const reset = document.createElement('button');
    reset.type = 'button';
    reset.textContent = 'use default';
    const trending = document.createElement('button');
    trending.type = 'button';
    trending.textContent = 'trending artwork';
    const message = document.createElement('span');
    message.setAttribute('aria-live', 'polite');
    actions.append(apply, reset);
    if (['discover', 'random'].includes(name)) actions.append(trending);
    details.append(summary, help, input, actions, message);
    card.appendChild(details);
    function refresh() {
        const size = sizeSelect.value;
        const limit = metroTileImageLimits[size] || 1;
        const saved = readMetroTileImages()[name]?.[size];
        const urls = getMetroTileImages(name, size);
        summary.textContent = 'images · ' + size;
        help.textContent = 'Add up to ' + limit + ' ' + metroTileImageShapes[size] + ' images. They rotate on the tile.';
        input.value = saved === 'trending' ? '' : urls.join('\n');
        preview.querySelector('.metro-tile-image-set')?.remove();
        preview.classList.toggle('has-image-set', !!urls.length);
        if (urls.length) preview.prepend(metroImageLayer(urls, size));
        message.textContent = '';
        if (saved === 'trending') message.textContent = 'using trending artwork';
    }
    apply.addEventListener('click', () => {
        const size = sizeSelect.value;
        const urls = input.value.split(/\n/).map(value => value.trim()).filter(Boolean);
        const valid = urls.every(value => {
            try { return ['http:', 'https:'].includes(new URL(value).protocol); } catch { return false; }
        });
        if (!valid || urls.length > metroTileImageLimits[size]) {
            message.textContent = 'Use valid HTTP or HTTPS image URLs within the size limit.';
            return;
        }
        const sets = readMetroTileImages();
        sets[name] = sets[name] || {};
        sets[name][size] = urls;
        try { localStorage.setItem(metroTileImageKey, JSON.stringify(sets)); }
        catch { message.textContent = 'Could not save images.'; return; }
        applyMetroTileImages(name);
        refresh();
        message.textContent = 'images saved';
    });
    reset.addEventListener('click', () => {
        const sets = readMetroTileImages();
        if (sets[name]) delete sets[name][sizeSelect.value];
        try { localStorage.setItem(metroTileImageKey, JSON.stringify(sets)); }
        catch { message.textContent = 'Could not save images.'; return; }
        applyMetroTileImages(name);
        refresh();
        message.textContent = 'default restored';
    });
    trending.addEventListener('click', () => {
        const sets = readMetroTileImages();
        sets[name] = sets[name] || {};
        sets[name][sizeSelect.value] = 'trending';
        try { localStorage.setItem(metroTileImageKey, JSON.stringify(sets)); }
        catch { message.textContent = 'Could not save images.'; return; }
        applyMetroTileImages(name);
        refresh();
    });
    sizeSelect.addEventListener('change', refresh);
    queueMicrotask(refresh);
}

document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('.metro-tile-start[data-live-tile]').forEach(tile => applyMetroTileImages(tile.dataset.liveTile));
    const interactiveTiles = '.metro-tile-start[onclick], .tile.flip-tile[onclick]';
    function prepareTiles(root) {
        const tiles = [...root.querySelectorAll(interactiveTiles)];
        if (root instanceof Element && root.matches(interactiveTiles)) tiles.unshift(root);
        tiles.forEach(tile => {
            if (!tile.hasAttribute('tabindex')) tile.tabIndex = 0;
            if (!tile.hasAttribute('role')) tile.setAttribute('role', 'button');
        });
    }
    prepareTiles(document);
    new MutationObserver(records => {
        records.forEach(record => record.addedNodes.forEach(node => {
            if (node instanceof Element) prepareTiles(node);
        }));
    }).observe(document.body, {childList: true, subtree: true});
    document.addEventListener('keydown', event => {
        if (event.target instanceof Element && event.target.matches(interactiveTiles) &&
            (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            event.target.click();
        }
    });
    document.addEventListener('pointerdown', event => {
        const tile = event.target.closest('.metro-tile-start, .tile.flip-tile, .browse-media-card');
        if (!tile || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const rect = tile.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        const x = Math.max(-1, Math.min(1, 2 * (event.clientX - rect.left) / rect.width - 1));
        const y = Math.max(-1, Math.min(1, 2 * (event.clientY - rect.top) / rect.height - 1));
        tile.style.setProperty('--tile-press-x', (-y * 5) + 'deg');
        tile.style.setProperty('--tile-press-y', (x * 5) + 'deg');
        tile.addEventListener('pointerleave', () => {
            tile.style.removeProperty('--tile-press-x');
            tile.style.removeProperty('--tile-press-y');
        }, {once: true});
    });
    const timers = new WeakMap();
    document.addEventListener('scroll', event => {
        const element = event.target;
        if (!(element instanceof Element) || !element.matches('.content-scroll')) return;
        element.classList.add('is-scrolling');
        clearTimeout(timers.get(element));
        timers.set(element, setTimeout(() => element.classList.remove('is-scrolling'), 850));
    }, true);
    setInterval(() => {
        if (document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        document.querySelectorAll('.live-tile-front .metro-tile-image-set').forEach(layer => {
            const rect = layer.getBoundingClientRect();
            if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > innerHeight ||
                rect.right < 0 || rect.left > innerWidth || layer.children.length < 2) return;
            const images = Array.from(layer.children);
            const current = images.findIndex(image => image.classList.contains('is-current'));
            const outgoing = images[current];
            const incoming = images[(current + 1) % images.length];
            outgoing?.classList.remove('is-current');
            incoming.classList.add('is-current');
            if (!outgoing || !incoming.animate || layer.dataset.effect === 'fade') return;
            const horizontal = layer.dataset.effect === 'slide-left';
            const reverse = layer.dataset.effect === 'slide-up-down' && current % 2 === 1;
            const offset = horizontal ? '100%, 0' : '0, ' + (reverse ? '-100%' : '100%');
            const exit = horizontal ? '-100%, 0' : '0, ' + (reverse ? '100%' : '-100%');
            const options = {duration: 550, easing: 'cubic-bezier(.2,.75,.25,1)'};
            outgoing.classList.add('is-leaving');
            outgoing.animate([{transform: 'translate(0, 0)'}, {transform: 'translate(' + exit + ')'}], options)
                .onfinish = () => outgoing.classList.remove('is-leaving');
            incoming.animate([{transform: 'translate(' + offset + ')'}, {transform: 'translate(0, 0)'}], options);
        });
    }, 6000);
});

// Start tiles share the same motion state for automatic and hover previews.
function syncMetroStartTile(tile) {
    tile.classList.toggle('live-flipped', tile.classList.contains('is-auto-flipped') || tile.classList.contains('is-hover-flipped'));
}

function setMetroCharmsPresentation(open) {
    const bar = document.getElementById('charms-bar');
    if (!bar) return;
    let backdrop = document.getElementById('metro-charms-backdrop');
    if (!backdrop && open) {
        backdrop = document.createElement('div');
        backdrop.id = 'metro-charms-backdrop';
        backdrop.setAttribute('aria-hidden', 'true');
        backdrop.addEventListener('click', closeCharmsBar);
        document.body.appendChild(backdrop);
    }
    backdrop?.classList.toggle('open', open);
    const panel = bar.querySelector('.charms-panel');
    panel?.setAttribute('role', 'dialog');
    panel?.setAttribute('aria-label', 'quick access');
    panel?.setAttribute('aria-modal', 'true');
}

document.addEventListener('DOMContentLoaded', () => {
    const motions = ['slide', 'slide-down', 'slide-left', 'slide-right', 'fade', 'turn'];
    const hoverTimers = new WeakMap();
    let previous = new Set();
    let rotation = 0;
    let scrollTimer;
    function chooseMotion(tile) {
        if (motions.includes(tile.dataset.motion)) return;
        tile.dataset.motion = motions[Math.floor(Math.random() * motions.length)];
    }
    function visibleStartTiles() {
        const app = document.getElementById('app-container');
        if (!app || !app.getClientRects().length ||
            document.getElementById('detail-panel')?.style.display === 'block' ||
            document.querySelector('#subview-panel.active, #video-subview.active')) return [];
        const bounds = app.getBoundingClientRect();
        return [...app.querySelectorAll('.metro-tile-start.live-start-tile:not(.small)')].filter(tile => {
            const rect = tile.getBoundingClientRect();
            const scroller = tile.closest('.content-scroll')?.getBoundingClientRect() || bounds;
            const width = Math.min(rect.right, bounds.right) - Math.max(rect.left, bounds.left);
            const height = Math.min(rect.bottom, bounds.bottom, scroller.bottom) - Math.max(rect.top, bounds.top, scroller.top);
            return width > rect.width * .6 && height > rect.height * .6 && rect.width > 0 && rect.height > 0;
        });
    }
    function rotateTiles() {
        const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
        const visible = document.hidden || reduced ? [] : visibleStartTiles();
        if (visible.length && ++rotation % 2 === 0 &&
            typeof liveTileMediaQueue !== 'undefined' && liveTileMediaQueue.length > 1) {
            liveTileMediaIndex = (liveTileMediaIndex + 1) % liveTileMediaQueue.length;
            applySharedAnimeTile(liveTileMediaQueue[liveTileMediaIndex]);
            refreshLiveTiles();
        }
        const hovering = visible.filter(tile => tile.classList.contains('is-hover-flipped'));
        const candidates = visible.filter(tile => !hovering.includes(tile));
        // Prefer a fresh pair while keeping small start screens active.
        candidates.sort(() => Math.random() - .5);
        candidates.sort((a, b) => Number(previous.has(a)) - Number(previous.has(b)));
        const next = new Set(candidates.slice(0, Math.max(0, 2 - hovering.length)));
        document.querySelectorAll('.metro-tile-start.is-auto-flipped').forEach(tile => {
            if (!next.has(tile)) {
                tile.classList.remove('is-auto-flipped');
                syncMetroStartTile(tile);
            }
        });
        next.forEach(tile => {
            if (!tile.classList.contains('is-auto-flipped')) {
                chooseMotion(tile);
                tile.classList.add('is-auto-flipped');
                syncMetroStartTile(tile);
            }
        });
        previous = next;
    }
    function enterTile(tile) {
        if (tile.classList.contains('small')) return;
        if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        clearTimeout(hoverTimers.get(tile));
        hoverTimers.set(tile, setTimeout(() => {
            if (!tile.isConnected) return;
            const automatic = [...document.querySelectorAll('.metro-tile-start.is-auto-flipped')];
            if (!tile.classList.contains('is-auto-flipped') && automatic.length >= 2) {
                const replaced = automatic[0];
                replaced.classList.remove('is-auto-flipped');
                syncMetroStartTile(replaced);
            }
            if (!tile.classList.contains('is-auto-flipped')) chooseMotion(tile);
            tile.classList.add('is-hover-flipped');
            syncMetroStartTile(tile);
        }, 220));
    }
    function leaveTile(tile) {
        clearTimeout(hoverTimers.get(tile));
        tile.classList.remove('is-hover-flipped');
        syncMetroStartTile(tile);
    }
    document.addEventListener('pointerover', event => {
        if (event.pointerType !== 'mouse') return;
        const tile = event.target.closest('.metro-tile-start.live-start-tile');
        if (tile && !tile.contains(event.relatedTarget)) enterTile(tile);
    });
    document.addEventListener('pointerout', event => {
        const tile = event.target.closest('.metro-tile-start.live-start-tile');
        if (tile && !tile.contains(event.relatedTarget)) leaveTile(tile);
    });
    document.addEventListener('focusin', event => {
        const tile = event.target.closest('.metro-tile-start.live-start-tile');
        if (tile && event.target.matches(':focus-visible')) enterTile(tile);
    });
    document.addEventListener('focusout', event => {
        const tile = event.target.closest('.metro-tile-start.live-start-tile');
        if (tile && !tile.contains(event.relatedTarget)) leaveTile(tile);
    });
    document.addEventListener('visibilitychange', rotateTiles);
    const app = document.getElementById('app-container');
    if (app) {
        new MutationObserver(rotateTiles).observe(app, {attributes: true, attributeFilter: ['style']});
        app.addEventListener('scroll', () => {
            clearTimeout(scrollTimer);
            scrollTimer = setTimeout(rotateTiles, 200);
        });
    }
    setTimeout(rotateTiles, 800);
    setInterval(rotateTiles, 5000);

    // Keep Escape and Tab inside the open quick access dialog.
    document.addEventListener('keydown', event => {
        const bar = document.getElementById('charms-bar');
        if (!bar?.classList.contains('open')) return;
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopImmediatePropagation();
            closeCharmsBar();
        } else if (event.key === 'Tab') {
            const items = [...bar.querySelectorAll('.charms-panel button:not(:disabled)')];
            if (!items.length) return;
            const index = items.indexOf(document.activeElement);
            if (event.shiftKey && index <= 0) {
                event.preventDefault();
                items[items.length - 1].focus();
            } else if (!event.shiftKey && (index < 0 || index === items.length - 1)) {
                event.preventDefault();
                items[0].focus();
            }
        } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key)) {
            const items = [...bar.querySelectorAll('.charms-actions .charms-action:not(:disabled)')];
            const index = items.indexOf(document.activeElement);
            if (index < 0 || !items.length) return;
            event.preventDefault();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? items.length - 1
                : (index + (event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 1) + items.length) % items.length;
            items[next].focus();
        }
    }, true);
});
