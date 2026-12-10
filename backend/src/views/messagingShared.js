/**
 * Header bell for signed-in users: connection requests and unread messages.
 * renderBell() gives the markup; its script ships with renderUserMenu(), which comes after it.
 *
 * The bell opens the page's single Server-Sent Events stream (/api/messages/stream) and
 * re-broadcasts every event as a window 'messaging' CustomEvent, so the inbox page
 * listens to the same stream instead of opening a second one.
 */

const BELL_STYLES = `
  .nb-wrap { position: relative; }
  .nav-actions .nb-toggle { position: relative; width: 38px; padding: 0; }
  .nb-toggle svg { width: 18px; height: 18px; }
  .nb-count { position: absolute; top: -6px; right: -6px; min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background-color: #b4472f; color: #ffffff; font-size: 11px; font-weight: 600; line-height: 18px; text-align: center; box-shadow: 0 0 0 2px var(--canvas, #fff); }
  .nb-count[hidden] { display: none; }
  .nb-toggle.nb-bump { animation: nb-bump 0.6s ease; }
  @keyframes nb-bump { 30% { transform: rotate(-12deg); } 60% { transform: rotate(10deg); } }
  .nb-panel { position: absolute; z-index: 1100; top: calc(100% + 10px); right: 0; width: min(380px, calc(100vw - 24px)); max-height: min(560px, calc(100vh - 120px)); overflow-y: auto; background-color: #ffffff; color: var(--ink); border: 1px solid var(--hairline-strong, #cfc5b3); border-radius: 12px; box-shadow: 0 18px 48px rgba(13, 27, 46, 0.18); text-align: left; }
  .nb-panel[hidden] { display: none; }
  .nb-head { display: flex; align-items: center; justify-content: space-between; padding: 14px 16px 10px; border-bottom: 1px solid var(--hairline, #e6dfd2); }
  .nb-head strong { font-family: var(--font-display); font-weight: 500; font-size: 18px; }
  .nb-head a { font-size: 13px; color: var(--ink); text-underline-offset: 3px; }
  .nb-sec { padding: 10px 16px 4px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--steel); }
  .nb-item { display: grid; grid-template-columns: 36px minmax(0, 1fr) auto; gap: 10px; align-items: start; padding: 10px 16px; color: inherit; text-decoration: none; }
  a.nb-item:hover { background-color: var(--sand, #efe7d8); }
  .nb-face { width: 36px; height: 36px; border-radius: 50%; display: grid; place-items: center; background-color: var(--canvas-dark, #0d1b2e); color: #ffffff; font-size: 13px; font-weight: 600; }
  .nb-name { font-size: 14px; font-weight: 600; line-height: 1.3; }
  .nb-text { margin-top: 2px; font-size: 13px; line-height: 1.4; color: var(--steel); overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
  .nb-dot { width: 8px; height: 8px; margin-top: 6px; border-radius: 50%; background-color: #b4472f; }
  .nb-acts { display: flex; gap: 6px; margin-top: 8px; }
  .nb-btn { min-height: 30px; padding: 4px 12px; border-radius: 999px; border: 1px solid var(--ink); background-color: var(--ink); color: #ffffff; font: inherit; font-size: 12px; font-weight: 500; cursor: pointer; }
  .nb-btn.ghost { background-color: transparent; color: var(--ink); }
  .nb-btn:disabled { opacity: 0.5; cursor: default; }
  .nb-empty { padding: 22px 16px 26px; font-size: 14px; color: var(--steel); text-align: center; }
  .nb-foot { display: block; padding: 12px 16px; border-top: 1px solid var(--hairline, #e6dfd2); font-size: 13px; font-weight: 500; color: var(--ink); text-align: center; text-decoration: none; }
  .nb-foot:hover { background-color: var(--sand, #efe7d8); }
  @media (max-width: 768px) { .nb-panel { position: fixed; top: 72px; right: 12px; left: 12px; width: auto; } }

  /* Profile menu: the name pill opens Profil, Mesajlar, İstekler, Panel and Çıkış */
  .um-wrap { position: relative; }
  .nav-actions .um-toggle { gap: 8px; }
  .um-toggle .um-caret { width: 12px; height: 12px; opacity: 0.7; }
  /* Pill shows the first name and role; the full name is in the menu. The caret and dots never shrink. */
  .um-toggle .um-caret, .um-toggle .mint-dot, .um-toggle .um-dot { flex-shrink: 0; }
  .um-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  @media (max-width: 1024px) { .um-role { display: none; } }
  .um-dot { width: 8px; height: 8px; border-radius: 50%; background-color: #b4472f; }
  .um-dot[hidden] { display: none; }
  .um-menu { position: absolute; z-index: 1100; top: calc(100% + 10px); right: 0; min-width: 240px; padding: 6px; background-color: #ffffff; color: var(--ink); border: 1px solid var(--hairline-strong, #cfc5b3); border-radius: 12px; box-shadow: 0 18px 48px rgba(13, 27, 46, 0.18); text-align: left; }
  .um-menu[hidden] { display: none; }
  .um-who { padding: 10px 12px 12px; border-bottom: 1px solid var(--hairline, #e6dfd2); margin-bottom: 4px; }
  .um-who strong { display: block; font-size: 14px; }
  .um-who span { font-size: 12px; color: var(--steel); }
  .um-item { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 100%; min-height: 40px; padding: 8px 12px; border: 0; border-radius: 8px; background: none; font: inherit; font-size: 14px; color: var(--ink); text-decoration: none; text-align: left; cursor: pointer; }
  .um-item:hover, .um-item:focus-visible { background-color: var(--sand, #efe7d8); }
  .um-num { min-width: 20px; height: 20px; padding: 0 6px; border-radius: 10px; background-color: #b4472f; color: #ffffff; font-size: 11px; font-weight: 600; line-height: 20px; text-align: center; }
  .um-num[hidden] { display: none; }
  .um-sep { height: 1px; margin: 4px 6px; background-color: var(--hairline, #e6dfd2); }
`;

const BELL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>';

const BELL_SCRIPT = `
(function() {
  var root = document.getElementById('nbWrap');
  if (!root || window.__messagingBell) return;
  window.__messagingBell = true;
  var toggle = root.querySelector('.nb-toggle');
  var panel = root.querySelector('.nb-panel');
  var count = root.querySelector('.nb-count');
  var body = root.querySelector('.nb-body');
  var summary = null;
  var loading = null;

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(name) { return String(name || '?').split(/\\s+/).filter(Boolean).slice(0, 2).map(function(p) { return p.charAt(0); }).join('').toLocaleUpperCase('tr-TR'); }
  function api(path, options) {
    return fetch(path, Object.assign({ credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/json' } }, options || {}))
      .then(function(r) { return r.json().catch(function() { return {}; }).then(function(d) { if (!r.ok) throw new Error(d.error || d.reason || 'İşlem yapılamadı.'); return d; }); });
  }

  function setCount(n) {
    var parts = { unread: summary ? summary.unread : 0, requests: summary ? summary.requests : 0 };
    document.querySelectorAll('[data-um-count]').forEach(function(el) {
      var v = parts[el.getAttribute('data-um-count')] || 0;
      el.hidden = !v;
      el.textContent = v > 99 ? '99+' : String(v);
    });
    document.querySelectorAll('[data-um-dot]').forEach(function(el) { el.hidden = !n; });
    count.hidden = !n;
    count.textContent = n > 99 ? '99+' : String(n);
    toggle.setAttribute('aria-label', n ? 'Bildirimler, ' + n + ' yeni' : 'Bildirimler');
  }

  function render() {
    if (!summary) { body.innerHTML = '<p class="nb-empty">Yükleniyor...</p>'; return; }
    var it = summary.items;
    var html = '';
    if (it.requests.length) {
      html += '<p class="nb-sec">Bağlantı istekleri</p>';
      it.requests.forEach(function(c) {
        html += '<div class="nb-item" data-id="' + c.id + '"><span class="nb-face">' + esc(initials(c.user.name)) + '</span><div>' +
          '<div class="nb-name"><a href="/users/' + c.user.id + '" style="color:inherit">' + esc(c.user.name) + '</a></div>' +
          '<div class="nb-text">' + esc(c.note || 'Sizinle bağlantı kurmak istiyor.') + '</div>' +
          '<div class="nb-acts"><button type="button" class="nb-btn" data-act="accept">Kabul et</button><button type="button" class="nb-btn ghost" data-act="decline">Reddet</button></div>' +
          '</div><span></span></div>';
      });
    }
    var convs = it.unread.concat(it.recent);
    if (convs.length) {
      html += '<p class="nb-sec">Mesajlar</p>';
      convs.forEach(function(c) {
        var last = c.lastMessage ? (c.lastMessage.mine ? 'Siz: ' : '') + c.lastMessage.body : 'Bağlantı kuruldu, ilk mesajı yazın.';
        html += '<a class="nb-item" href="/mesajlar?c=' + c.id + '"><span class="nb-face">' + esc(initials(c.user.name)) + '</span><div>' +
          '<div class="nb-name">' + esc(c.user.name) + '</div><div class="nb-text">' + esc(last) + '</div></div>' +
          (c.unread ? '<span class="nb-dot" title="' + c.unread + ' okunmamış"></span>' : '<span></span>') + '</a>';
      });
    }
    body.innerHTML = html || '<p class="nb-empty">Yeni bildiriminiz yok.</p>';
  }

  function refresh() {
    if (loading) return loading;
    loading = api('/api/messages/summary').then(function(d) {
      summary = d;
      setCount(d.total);
      if (!panel.hidden) render();
    }).catch(function() {}).then(function() { loading = null; });
    return loading;
  }

  function open(show) {
    panel.hidden = !show;
    toggle.setAttribute('aria-expanded', String(show));
    if (show) { render(); refresh(); }
  }

  toggle.addEventListener('click', function(e) { e.stopPropagation(); open(panel.hidden); });

  var umWrap = document.getElementById('umWrap');
  var umToggle = umWrap && umWrap.querySelector('.um-toggle');
  var umMenu = umWrap && umWrap.querySelector('.um-menu');
  function openMenu(show) {
    if (!umMenu) return;
    umMenu.hidden = !show;
    umToggle.setAttribute('aria-expanded', String(show));
    if (show) { open(false); refresh(); }
  }
  if (umToggle) {
    umToggle.addEventListener('click', function(e) { e.stopPropagation(); openMenu(umMenu.hidden); if (!umMenu.hidden) { var first = umMenu.querySelector('.um-item'); if (first) first.focus(); } });
    document.addEventListener('click', function(e) { if (!umMenu.hidden && !umWrap.contains(e.target)) openMenu(false); });
    document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && !umMenu.hidden) { openMenu(false); umToggle.focus(); } });
  }
  toggle.addEventListener('click', function() { openMenu(false); });
  document.addEventListener('click', function(e) { if (!panel.hidden && !root.contains(e.target)) open(false); });
  document.addEventListener('keydown', function(e) { if (e.key === 'Escape' && !panel.hidden) { open(false); toggle.focus(); } });

  body.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-act]');
    if (!btn) return;
    var item = btn.closest('[data-id]');
    var id = item.getAttribute('data-id');
    item.querySelectorAll('button').forEach(function(b) { b.disabled = true; });
    api('/api/connections/' + id + '/' + btn.getAttribute('data-act'), { method: 'POST' })
      .then(function(d) {
        item.querySelector('.nb-acts').outerHTML = '<div class="nb-text">' + esc(d.message) + (d.state === 'connected' ? ' <a href="/mesajlar?c=' + id + '">Mesaj yaz</a>' : '') + '</div>';
        refresh();
      })
      .catch(function(err) { item.querySelectorAll('button').forEach(function(b) { b.disabled = false; }); alert(err.message); });
  });

  // One stream per tab; other scripts on the page listen to window 'messaging' events
  function connect() {
    if (!window.EventSource) return;
    var source = new EventSource('/api/messages/stream');
    ['request', 'accepted', 'removed', 'message', 'read'].forEach(function(type) {
      source.addEventListener(type, function(ev) {
        var data;
        try { data = JSON.parse(ev.data); } catch (err) { return; }
        window.dispatchEvent(new CustomEvent('messaging', { detail: data }));
        if ((type === 'message' && data.message && !data.message.mine) || type === 'request') {
          toggle.classList.remove('nb-bump');
          void toggle.offsetWidth;
          toggle.classList.add('nb-bump');
        }
        refresh();
      });
    });
  }

  window.messagingBell = { refresh: refresh };
  refresh();
  connect();
})();
`;

function renderBell() {
  return `
          <div class="nb-wrap" id="nbWrap">
            <button type="button" class="btn btn-secondary nb-toggle" aria-label="Bildirimler" aria-haspopup="true" aria-expanded="false">
              ${BELL_ICON}<span class="nb-count" hidden>0</span>
            </button>
            <div class="nb-panel" hidden role="dialog" aria-label="Bildirimler">
              <div class="nb-head"><strong>Bildirimler</strong><a href="/mesajlar">Mesajlar</a></div>
              <div class="nb-body"></div>
              <a class="nb-foot" href="/mesajlar">Tüm mesajlar ve istekler</a>
            </div>
          </div>
          <style>${BELL_STYLES}</style>`;
}

const CONNECT_STYLES = `
  .cx { display: flex; flex-direction: column; gap: 10px; }
  .cx [hidden], .cx-form[hidden] { display: none !important; }
  .cx-form { display: flex; flex-direction: column; gap: 8px; }
  .cx-form textarea { width: 100%; min-height: 84px; padding: 10px 12px; border: 1px solid var(--hairline-strong, #cfc5b3); border-radius: 10px; font: inherit; font-size: 14px; line-height: 1.5; resize: vertical; background-color: #ffffff; color: var(--ink); }
  .cx-form small { font-size: 12px; color: var(--steel); }
  .cx-note { font-size: 13px; line-height: 1.45; color: var(--steel); max-width: 30ch; }
  .cx-link { align-self: center; padding: 4px 0; border: 0; background: none; font: inherit; font-size: 13px; color: var(--steel); text-decoration: underline; text-underline-offset: 3px; cursor: pointer; }
  .cx-link:hover { color: var(--ink); }
`;

/**
 * Connection buttons on a profile page. state comes from the server:
 * none | outgoing | incoming | connected | blocked (blockedByMe tells who blocked)
 */
function renderConnectActions(user, { state, connectionId, blockedByMe }, escapeHtml) {
  if (!state || state === 'self') return '';
  const id = Number(user.id);
  const first = escapeHtml(user.first_name || 'Bu kişi');
  let inner = '';
  if (state === 'none') {
    inner = `
      <button type="button" class="btn btn-primary" data-cx="open">Bağlantı kur</button>
      <form class="cx-form" data-cx-form hidden>
        <label for="cxNote" class="cx-note">${first} kişisine kısa bir not ekleyebilirsiniz (isteğe bağlı).</label>
        <textarea id="cxNote" name="note" maxlength="300" placeholder="Merhaba, ..."></textarea>
        <small><span data-cx-left>300</span> karakter kaldı</small>
        <button type="submit" class="btn btn-primary">İsteği gönder</button>
        <button type="button" class="cx-link" data-cx="close">Vazgeç</button>
      </form>`;
  } else if (state === 'outgoing') {
    inner = `
      <button type="button" class="btn btn-secondary" disabled>İstek gönderildi</button>
      <button type="button" class="cx-link" data-cx="withdraw">İsteği geri çek</button>`;
  } else if (state === 'incoming') {
    inner = `
      <p class="cx-note">${first} size bağlantı isteği gönderdi.</p>
      <button type="button" class="btn btn-primary" data-cx="accept">İsteği kabul et</button>
      <button type="button" class="cx-link" data-cx="decline">Reddet</button>`;
  } else if (state === 'connected') {
    inner = `<a href="/mesajlar?c=${Number(connectionId)}" class="btn btn-primary">Mesaj gönder</a>`;
  } else if (state === 'blocked') {
    inner = blockedByMe
      ? `<p class="cx-note">Bu kişiyi engellediniz.</p><button type="button" class="cx-link" data-cx="unblock">Engeli kaldır</button>`
      : '';
  }
  if (!inner) return '';
  return `
    <div class="cx" id="connectBox" data-user="${id}" data-conn="${connectionId ? Number(connectionId) : ''}">${inner}</div>
    <style>${CONNECT_STYLES}</style>
    <script>${CONNECT_SCRIPT}</script>`;
}

const CONNECT_SCRIPT = `
(function() {
  var box = document.getElementById('connectBox');
  if (!box) return;
  var userId = box.getAttribute('data-user');
  var connId = box.getAttribute('data-conn');
  var form = box.querySelector('[data-cx-form]');
  function call(path, method, body) {
    return fetch(path, { method: method, credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined })
      .then(function(r) { return r.json().catch(function() { return {}; }).then(function(d) { if (!r.ok) throw new Error(d.error || d.reason || 'İşlem yapılamadı.'); return d; }); });
  }
  function done(d) { location.href = location.pathname + '?msg=' + encodeURIComponent(d.message || 'Tamam.'); }
  function fail(err) { box.querySelectorAll('button').forEach(function(b) { b.disabled = false; }); alert(err.message); }
  function busy() { box.querySelectorAll('button').forEach(function(b) { b.disabled = true; }); }
  box.addEventListener('click', function(e) {
    var act = e.target.getAttribute('data-cx');
    if (!act) return;
    if (act === 'open') { e.target.hidden = true; form.hidden = false; form.querySelector('textarea').focus(); return; }
    if (act === 'close') { form.hidden = true; box.querySelector('[data-cx="open"]').hidden = false; return; }
    busy();
    if (act === 'withdraw') call('/api/connections/' + connId, 'DELETE').then(done, fail);
    if (act === 'accept') call('/api/connections/' + connId + '/accept', 'POST').then(done, fail);
    if (act === 'decline') call('/api/connections/' + connId + '/decline', 'POST').then(done, fail);
    if (act === 'unblock') call('/api/connections/block/' + userId, 'DELETE').then(done, fail);
  });
  if (form) {
    var note = form.querySelector('textarea');
    var left = form.querySelector('[data-cx-left]');
    note.addEventListener('input', function() { left.textContent = String(300 - note.value.length); });
    form.addEventListener('submit', function(e) {
      e.preventDefault();
      busy();
      call('/api/connections', 'POST', { user_id: Number(userId), note: note.value }).then(done, fail);
    });
  }
})();
`;

/**
 * The signed-in user's name pill, opening a menu with the profile, messages (with counts),
 * connection requests, the admin panel (admins only) and sign-out. Counts are filled in by the bell script.
 */
function renderUserMenu(user, roleLabel, escapeHtml) {
  return `
          <div class="um-wrap" id="umWrap">
            <button type="button" class="btn btn-secondary nav-user-pill um-toggle" aria-haspopup="true" aria-expanded="false" title="${escapeHtml(user.name)} · Hesabım">
              <span class="um-dot" data-um-dot hidden></span>
              <span class="mint-dot"></span>
              <span class="um-label"><span class="um-first">${escapeHtml(String(user.name || '').trim().split(/\s+/)[0])}</span><span class="um-role"> · ${escapeHtml(roleLabel)}</span></span>
              <svg class="um-caret" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M3 4.5 6 7.5l3-3"/></svg>
            </button>
            <div class="um-menu" hidden role="menu" aria-label="Hesabım">
              <div class="um-who"><strong>${escapeHtml(user.name)}</strong><span>${escapeHtml(roleLabel)}</span></div>
              <a class="um-item" role="menuitem" href="/users/${Number(user.id)}">Profilim</a>
              <a class="um-item" role="menuitem" href="/mesajlar">Mesajlar <span class="um-num" data-um-count="unread" hidden>0</span></a>
              <a class="um-item" role="menuitem" href="/mesajlar?tab=istekler">Bağlantı istekleri <span class="um-num" data-um-count="requests" hidden>0</span></a>
              ${String(user.role).toLowerCase() === 'admin' ? '<a class="um-item" role="menuitem" href="/admin">Yönetim paneli</a>' : ''}
              <div class="um-sep" role="separator"></div>
              <form action="/logout" method="POST" class="u-m-0"><button type="submit" class="um-item" role="menuitem">Çıkış yap</button></form>
            </div>
          </div>
          <script>${BELL_SCRIPT}</script>`;
}

module.exports = { renderBell, renderConnectActions, renderUserMenu };
