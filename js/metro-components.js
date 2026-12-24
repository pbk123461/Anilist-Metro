// Small, dependency-free Metro interactions shared by the app.
function toggleMediaSynopsis(button) {
    const expanded = button.closest('.media-synopsis').classList.toggle('expanded');
    button.setAttribute('aria-expanded', String(expanded));
    button.innerHTML = expanded ? 'show less <i class="fa-solid fa-chevron-up"></i>' : 'read more <i class="fa-solid fa-chevron-down"></i>';
}

function showMetroNotice(message, action) {
    let stack = document.getElementById('metro-notice-stack');
    if (!stack) {
        stack = document.createElement('div');
        stack.id = 'metro-notice-stack';
        stack.setAttribute('aria-live', 'polite');
        document.body.appendChild(stack);
    }
    const notice = document.createElement('div');
    notice.className = 'metro-notice';
    const text = document.createElement('span');
    text.textContent = message;
    notice.appendChild(text);
    if (action) {
        const open = document.createElement('button');
        open.className = 'metro-btn small';
        open.textContent = 'open inbox';
        open.onclick = () => { notice.remove(); action(); };
        notice.appendChild(open);
    }
    const close = document.createElement('button');
    close.className = 'metro-notice-close';
    close.type = 'button';
    close.setAttribute('aria-label', 'Dismiss notification');
    close.textContent = '×';
    close.onclick = () => notice.remove();
    notice.appendChild(close);
    stack.appendChild(notice);
    setTimeout(() => notice.remove(), 8000);
}

function formatMetroCountdown(timestamp) {
    const date = new Date(Number(timestamp) * 1000);
    if (localStorage.getItem('countdown_format') === 'absolute') {
        return date.toLocaleString(undefined, { weekday: 'short', hour: '2-digit', minute: '2-digit' });
    }
    const minutes = Math.max(0, Math.ceil((date.getTime() - Date.now()) / 60000));
    if (!minutes) return 'airing now';
    const days = Math.floor(minutes / 1440);
    const hours = Math.floor(minutes % 1440 / 60);
    return 'in ' + (days ? days + 'd ' : '') + (hours ? hours + 'h ' : '') + (minutes % 60 ? minutes % 60 + 'm' : '').trim();
}

function initMetroComponents() {
    const bar = document.getElementById('charms-bar');
    const position = document.getElementById('charms-position');
    const opacity = document.getElementById('charms-opacity');
    const opacityValue = document.getElementById('charms-opacity-value');
    function applyCharmsAppearance() {
        if (!bar || !position || !opacity) return;
        bar.dataset.position = position.value;
        bar.style.setProperty('--charms-handle-opacity', String(Number(opacity.value) / 100));
        if (opacityValue) opacityValue.textContent = opacity.value + '%';
    }
    if (position && opacity) {
        const savedPosition = localStorage.getItem('metro_charms_position');
        position.value = ['right', 'left', 'top', 'bottom'].includes(savedPosition) ? savedPosition : (matchMedia('(max-width: 768px)').matches ? 'bottom' : 'right');
        opacity.value = localStorage.getItem('metro_charms_opacity') || '100';
        applyCharmsAppearance();
        position.addEventListener('change', () => {
            localStorage.setItem('metro_charms_position', position.value);
            applyCharmsAppearance();
        });
        opacity.addEventListener('input', applyCharmsAppearance);
        opacity.addEventListener('change', () => localStorage.setItem('metro_charms_opacity', opacity.value));
    }

    const datePanel = document.querySelector('.airing-date-panel');
    if (datePanel) {
        const label = document.createElement('label');
        label.className = 'metro-date-picker';
        label.textContent = 'jump to date';
        const input = document.createElement('input');
        input.type = 'date';
        const date = airingSelectedDate;
        const localDate = d => [d.getFullYear(), String(d.getMonth() + 1).padStart(2, '0'), String(d.getDate()).padStart(2, '0')].join('-');
        input.value = localDate(date);
        input.addEventListener('change', () => {
            if (!input.value) return;
            const [year, month, day] = input.value.split('-').map(Number);
            selectAiringDate(new Date(year, month - 1, day));
        });
        label.appendChild(input);
        datePanel.appendChild(label);
        const dateLabel = document.getElementById('airing-date-label');
        if (dateLabel) new MutationObserver(() => {
            input.value = localDate(airingSelectedDate);
        }).observe(dateLabel, { childList: true, subtree: true, characterData: true });
    }

    // Add keyboard navigation to the existing pivot tabs.
    document.querySelectorAll('.pivot-headers').forEach(pivots => {
        const tabs = Array.from(pivots.querySelectorAll('.pivot-item'));
        if (!tabs.length) return;
        pivots.setAttribute('role', 'tablist');
        const syncTabs = () => tabs.forEach(tab => {
            const active = tab.classList.contains('active');
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-selected', String(active));
            tab.tabIndex = active ? 0 : -1;
        });
        syncTabs();
        new MutationObserver(syncTabs).observe(pivots, { subtree: true, attributes: true, attributeFilter: ['class'] });
        pivots.addEventListener('keydown', event => {
            const index = tabs.indexOf(event.target);
            if (index < 0 || !['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Enter', ' '].includes(event.key)) return;
            event.preventDefault();
            event.stopPropagation();
            const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 :
                event.key === 'ArrowLeft' ? (index + tabs.length - 1) % tabs.length :
                event.key === 'ArrowRight' ? (index + 1) % tabs.length : index;
            tabs[next].focus();
            tabs[next].click();
            syncTabs();
        });
    });
    document.querySelectorAll('button[aria-label]:not([title])').forEach(button => {
        if (!button.textContent.trim()) button.title = button.getAttribute('aria-label');
    });

    document.addEventListener('click', event => {
        const target = event.target.closest('button:not([data-ripple="off"]), .metro-btn, .metro-tile, .metro-tile-start, .tile.flip-tile, .browse-media-card, .charms-action, .library-group > summary, .favorite-strip-tile, .timeline-item, .char-card, .status-btn, .pivot-item, .filter-chip, .mts-btn, .feed-tab, .inbox-item, .color-swatch, .wp-setting-item');
        if (!target || target.disabled || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const rect = target.getBoundingClientRect();
        if (!rect.width || !rect.height) return;
        if (getComputedStyle(target).position === 'static') target.style.position = 'relative';
        const layer = document.createElement('span');
        layer.className = 'metro-ripple-layer';
        layer.setAttribute('aria-hidden', 'true');
        const wave = document.createElement('span');
        wave.className = 'metro-ripple-wave';
        const keyboard = event.detail === 0;
        wave.style.left = (keyboard ? rect.width / 2 : event.clientX - rect.left) + 'px';
        wave.style.top = (keyboard ? rect.height / 2 : event.clientY - rect.top) + 'px';
        wave.style.setProperty('--ripple-scale', String(Math.max(rect.width, rect.height) / 10));
        layer.appendChild(wave);
        target.appendChild(layer);
        setTimeout(() => layer.remove(), 500);
    });
}
document.addEventListener('DOMContentLoaded', initMetroComponents);
