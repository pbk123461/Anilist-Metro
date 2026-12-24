// Shareable routes contain only public page identifiers.
let metroShareTarget = null;
const metroUserNames = new Map();
const metroBrowseRoutes = new Set(['popular', 'upcoming', 'top100', 'newreleases', 'seasonal', 'studio', 'trending', 'watching']);
const metroEntityRoutes = new Set(['anime', 'manga', 'user', 'character', 'staff', 'studio', 'review', 'thread', 'user-list', 'browse']);

function getMetroShareTarget() {
    return metroShareTarget ? { ...metroShareTarget } : null;
}

function setMetroShareTarget(target) {
    metroShareTarget = target ? { ...target } : null;
    const button = document.getElementById('detail-share');
    if (button) button.hidden = !metroShareTarget;
}

function rememberMetroUser(id, name) {
    if (id && name) metroUserNames.set(String(id), String(name));
}

function metroShareUrl(target) {
    const url = new URL(window.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('metro', target.type);
    url.searchParams.set('id', String(target.id));
    if (target.type === 'user-list') url.searchParams.set('list', target.list === 'MANGA' ? 'manga' : 'anime');
    return url.href;
}

async function anilistShareUrl(target) {
    if (target.type === 'browse') {
        const browseUrls = {
            popular: 'https://anilist.co/search/anime?sort=POPULARITY_DESC',
            upcoming: 'https://anilist.co/search/anime?status=NOT_YET_RELEASED&sort=POPULARITY_DESC',
            top100: 'https://anilist.co/search/anime?sort=SCORE_DESC',
            newreleases: 'https://anilist.co/search/anime?sort=START_DATE_DESC',
            seasonal: 'https://anilist.co/search/anime',
            studio: 'https://anilist.co/search/anime',
            trending: 'https://anilist.co/search/anime?sort=TRENDING_DESC',
            watching: 'https://anilist.co/search/anime'
        };
        return browseUrls[target.id] || 'https://anilist.co/search/anime';
    }
    if (target.type === 'user' || target.type === 'user-list') {
        let name = metroUserNames.get(String(target.id)) || String(target.id);
        if (/^\d+$/.test(name)) {
            const data = await fetchAPI('query ($id: Int) { User(id: $id) { name } }', { id: Number(name) });
            name = data?.User?.name || '';
        }
        if (!name) return '';
        const suffix = target.type === 'user-list' ? (target.list === 'MANGA' ? '/mangalist' : '/animelist') : '';
        return 'https://anilist.co/user/' + encodeURIComponent(name) + suffix;
    }
    if (target.type === 'thread') return 'https://anilist.co/forum/thread/' + encodeURIComponent(target.id);
    return 'https://anilist.co/' + target.type + '/' + encodeURIComponent(target.id);
}

async function openMetroShare() {
    const target = getMetroShareTarget();
    if (!target) return;
    const dialog = document.getElementById('metro-share-dialog');
    const status = document.getElementById('metro-share-status');
    const anilistField = document.getElementById('anilist-share-field');
    const anilistInput = document.getElementById('anilist-share-url');
    const nativeButton = document.getElementById('native-metro-share');
    document.getElementById('metro-share-url').value = metroShareUrl(target);
    anilistInput.value = '';
    anilistField.hidden = true;
    status.textContent = '';
    nativeButton.hidden = false;
    document.getElementById('anilist-share-open').hidden = true;
    if (!dialog.open) dialog.showModal();
    try {
        const url = await anilistShareUrl(target);
        if (!dialog.open || JSON.stringify(target) !== JSON.stringify(getMetroShareTarget())) return;
        if (url) {
            anilistInput.value = url;
            document.getElementById('anilist-share-open').href = url;
            document.getElementById('anilist-share-open').hidden = false;
            anilistField.hidden = false;
        }
    } catch (error) {
        if (dialog.open) status.textContent = 'Could not load the AniList link.';
    }
}

async function copyMetroShare(inputId) {
    const input = document.getElementById(inputId);
    const status = document.getElementById('metro-share-status');
    if (!input?.value) return;
    try {
        if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
        await navigator.clipboard.writeText(input.value);
        status.textContent = 'Link copied.';
    } catch (error) {
        input.focus();
        input.select();
        try {
            status.textContent = document.execCommand('copy') ? 'Link copied.' : 'Link selected. Press Command+C or Ctrl+C to copy.';
        } catch (copyError) {
            status.textContent = 'Link selected. Press Command+C or Ctrl+C to copy.';
        }
    }
}

async function nativeMetroShare() {
    const url = document.getElementById('metro-share-url').value;
    if (typeof navigator.share !== 'function') return copyMetroShare('metro-share-url');
    try {
        await navigator.share({ title: 'AniList Metro', url });
    } catch (error) {
        if (error.name !== 'AbortError') document.getElementById('metro-share-status').textContent = 'Could not share. Copy the link instead.';
    }
}
