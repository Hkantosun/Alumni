/**
 * MessagingViews - /mesajlar: conversations on the left, the open conversation on the right,
 * and a second tab for connection requests (incoming and sent).
 * The page is a shell; its script talks to /api/connections and /api/messages and listens
 * to the header bell's 'messaging' events for live updates.
 */

const MintlifyTheme = require('./mintlifyTheme');

const { escapeHtml } = MintlifyTheme;

const STYLES = `
  .mx-page { margin-top: clamp(24px, 3vw, 44px); margin-bottom: clamp(40px, 5vw, 72px); }
  .mx-top { display: flex; align-items: flex-end; justify-content: space-between; gap: 16px; flex-wrap: wrap; padding-bottom: 20px; border-bottom: 1px solid var(--ink); }
  .mx-top h1 { font-family: var(--font-display); font-weight: 400; font-size: clamp(34px, 4vw, 52px); line-height: 1; letter-spacing: -0.02em; }
  .mx-top p { font-size: 15px; color: var(--steel); max-width: 52ch; }
  .mx-shell { display: grid; grid-template-columns: minmax(260px, 340px) minmax(0, 1fr); height: clamp(520px, calc(100vh - 260px), 820px); border-bottom: 1px solid var(--hairline, #e6dfd2); }
  .mx-side { display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--hairline, #e6dfd2); }
  .mx-tabs { display: flex; gap: 4px; padding: 14px 16px 10px 0; }
  .mx-tab { display: inline-flex; align-items: center; gap: 6px; min-height: 36px; padding: 6px 14px; border: 1px solid transparent; border-radius: 999px; background: none; font: inherit; font-size: 14px; font-weight: 500; color: var(--steel); cursor: pointer; }
  .mx-tab[aria-selected="true"] { border-color: var(--ink); color: var(--ink); }
  .mx-badge { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background-color: #b4472f; color: #ffffff; font-size: 11px; line-height: 18px; text-align: center; }
  .mx-badge[hidden] { display: none; }
  .mx-list { flex: 1; min-height: 0; overflow-y: auto; padding-right: 8px; }
  .mx-list[hidden] { display: none; }
  .mx-sec { padding: 14px 0 6px; font-size: 11px; font-weight: 600; letter-spacing: 0.08em; text-transform: uppercase; color: var(--steel); }
  .mx-row { display: grid; grid-template-columns: 42px minmax(0, 1fr) auto; gap: 12px; align-items: center; width: 100%; margin-top: 4px; padding: 12px 14px 12px 16px; border-radius: 10px; border: 0; background: none; font: inherit; color: inherit; text-align: left; cursor: pointer; }
  .mx-row:hover { background-color: rgba(239, 231, 216, 0.6); }
  .mx-row.is-active { background-color: var(--sand, #efe7d8); box-shadow: inset 3px 0 0 var(--brand-gold, #c9a24b); }
  .mx-meta { align-self: start; padding-top: 3px; }
  .mx-face { width: 42px; height: 42px; border-radius: 50%; display: grid; place-items: center; background-color: var(--canvas-dark, #0d1b2e); color: #ffffff; font-size: 14px; font-weight: 600; flex-shrink: 0; }
  .mx-face.sm { width: 34px; height: 34px; font-size: 12px; }
  .mx-name { font-size: 15px; font-weight: 600; line-height: 1.3; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mx-sub { margin-top: 2px; font-size: 13px; line-height: 1.4; color: var(--steel); overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  .mx-row.has-unread .mx-sub { color: var(--ink); font-weight: 500; }
  .mx-meta { display: flex; flex-direction: column; align-items: flex-end; gap: 6px; font-size: 12px; color: var(--steel); }
  .mx-dot { min-width: 18px; height: 18px; padding: 0 5px; border-radius: 9px; background-color: #b4472f; color: #ffffff; font-size: 11px; font-weight: 600; line-height: 18px; text-align: center; }
  .mx-req { padding: 14px 0; border-bottom: 1px solid var(--hairline, #e6dfd2); }
  .mx-req-top { display: grid; grid-template-columns: 42px minmax(0, 1fr); gap: 12px; align-items: center; }
  .mx-req-top a { color: inherit; }
  .mx-req-note { margin: 10px 0 0 54px; padding: 10px 12px; border-left: 2px solid var(--brand-gold, #c9a24b); background-color: rgba(239, 231, 216, 0.6); font-size: 14px; line-height: 1.5; white-space: pre-wrap; }
  .mx-req-acts { display: flex; gap: 8px; margin: 10px 0 0 54px; }
  .mx-req-acts .btn { min-height: 34px; padding: 6px 14px; font-size: 13px; }
  .mx-none { padding: 28px 4px; font-size: 14px; line-height: 1.6; color: var(--steel); }
  .mx-none a { color: var(--ink); }

  .mx-thread { display: flex; flex-direction: column; min-width: 0; min-height: 0; }
  .mx-empty { margin: auto; max-width: 36ch; padding: 24px; text-align: center; color: var(--steel); font-size: 15px; line-height: 1.6; }
  .mx-empty strong { display: block; margin-bottom: 6px; font-family: var(--font-display); font-weight: 400; font-size: 26px; color: var(--ink); }
  .mx-empty a { color: var(--ink); }
  .mx-conv { display: flex; flex-direction: column; flex: 1; min-height: 0; }
  .mx-conv[hidden], .mx-empty[hidden] { display: none; }
  .mx-head { display: flex; align-items: center; gap: 12px; padding: 14px 0 14px 24px; border-bottom: 1px solid var(--hairline, #e6dfd2); }
  .mx-head .mx-name a { color: inherit; text-decoration: none; }
  .mx-head .mx-name a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .mx-back { display: none; width: 38px; height: 38px; border: 0; background: none; font-size: 20px; color: var(--ink); cursor: pointer; }
  .mx-tools { margin-left: auto; position: relative; }
  .mx-tools > button { width: 38px; height: 38px; border: 1px solid transparent; border-radius: 50%; background: none; font-size: 20px; line-height: 1; color: var(--ink); cursor: pointer; }
  .mx-tools > button:hover { border-color: var(--hairline-strong, #cfc5b3); }
  .mx-menu { position: absolute; right: 0; top: calc(100% + 6px); z-index: 20; min-width: 200px; padding: 6px; border: 1px solid var(--hairline-strong, #cfc5b3); border-radius: 10px; background-color: #ffffff; box-shadow: 0 12px 32px rgba(13, 27, 46, 0.14); }
  .mx-menu[hidden] { display: none; }
  .mx-menu button { display: block; width: 100%; padding: 9px 12px; border: 0; border-radius: 6px; background: none; font: inherit; font-size: 14px; text-align: left; color: var(--ink); cursor: pointer; }
  .mx-menu button:hover { background-color: var(--sand, #efe7d8); }
  .mx-menu button.danger { color: #9b3a24; }
  .mx-msgs { flex: 1; min-height: 0; overflow-y: auto; padding: 18px 0 18px 24px; }
  .mx-more { display: block; margin: 0 auto 14px; padding: 6px 14px; border: 1px solid var(--hairline-strong, #cfc5b3); border-radius: 999px; background: none; font: inherit; font-size: 13px; color: var(--steel); cursor: pointer; }
  .mx-more[hidden] { display: none; }
  .mx-day { margin: 18px 0 10px; font-size: 12px; font-weight: 500; color: var(--steel); text-align: center; }
  .mx-msg { display: flex; flex-direction: column; align-items: flex-start; margin-top: 4px; }
  .mx-msg.mine { align-items: flex-end; }
  .mx-bubble { max-width: min(560px, 78%); padding: 10px 14px; border-radius: 16px 16px 16px 4px; background-color: var(--sand, #efe7d8); color: var(--ink); font-size: 15px; line-height: 1.5; white-space: pre-wrap; overflow-wrap: anywhere; }
  .mx-msg.mine .mx-bubble { border-radius: 16px 16px 4px 16px; background-color: var(--canvas-dark, #0d1b2e); color: #ffffff; }
  .mx-bubble a { color: inherit; text-decoration: underline; text-underline-offset: 3px; }
  .mx-time { margin-top: 3px; font-size: 11px; color: var(--steel); }
  .mx-msg.pending .mx-bubble { opacity: 0.6; }
  .mx-start { margin: auto; padding: 32px 0; text-align: center; font-size: 14px; line-height: 1.6; color: var(--steel); }
  .mx-start q { display: block; margin-top: 10px; font-style: italic; }
  .mx-compose { display: flex; align-items: flex-end; gap: 10px; padding: 14px 0 14px 24px; border-top: 1px solid var(--hairline, #e6dfd2); }
  .mx-compose textarea { flex: 1; min-height: 46px; max-height: 180px; padding: 12px 14px; border: 1px solid var(--hairline-strong, #cfc5b3); border-radius: 12px; font: inherit; font-size: 15px; line-height: 1.45; resize: none; background-color: #ffffff; color: var(--ink); }
  .mx-compose textarea:focus { outline: 2px solid var(--ink); outline-offset: 1px; }
  .mx-compose .btn { min-height: 46px; }
  .mx-hint { padding: 0 0 10px 24px; font-size: 12px; color: var(--steel); }

  @media (max-width: 860px) {
    .mx-shell { grid-template-columns: minmax(0, 1fr); height: calc(100vh - 220px); min-height: 480px; }
    .mx-side { border-right: 0; }
    .mx-shell.is-open .mx-side { display: none; }
    .mx-shell:not(.is-open) .mx-thread { display: none; }
    .mx-back { display: inline-block; }
    .mx-head, .mx-msgs, .mx-compose, .mx-hint { padding-left: 0; }
  }
`;

const SCRIPT = `
(function() {
  var shell = document.getElementById('mxShell');
  var me = Number(shell.getAttribute('data-me'));
  var chatList = shell.querySelector('[data-panel="chats"]');
  var reqList = shell.querySelector('[data-panel="requests"]');
  var reqBadge = shell.querySelector('.mx-badge');
  var empty = shell.querySelector('.mx-empty');
  var conv = shell.querySelector('.mx-conv');
  var head = conv.querySelector('.mx-head-who');
  var msgsBox = conv.querySelector('.mx-msgs');
  var stream = conv.querySelector('.mx-stream');
  var more = conv.querySelector('.mx-more');
  var form = conv.querySelector('.mx-compose');
  var input = form.querySelector('textarea');
  var menuBtn = conv.querySelector('.mx-tools > button');
  var menu = conv.querySelector('.mx-menu');
  var ROLE = { alumni: 'Mezun', student: 'Öğrenci', academic_staff: 'Akademisyen', admin: 'Yönetici' };
  var data = { connections: [], incoming: [], outgoing: [] };
  var active = null; // { id, user, messages: [], hasMore }

  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function(c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function initials(name) { return String(name || '?').split(/\\s+/).filter(Boolean).slice(0, 2).map(function(p) { return p.charAt(0); }).join('').toLocaleUpperCase('tr-TR'); }
  function linkify(text) { return esc(text).replace(/(https?:\\/\\/[^\\s<]+)/g, '<a href="$1" target="_blank" rel="nofollow noopener noreferrer">$1</a>'); }
  function api(path, options) {
    return fetch(path, Object.assign({ credentials: 'same-origin', headers: { Accept: 'application/json', 'Content-Type': 'application/json' } }, options || {}))
      .then(function(r) { return r.json().catch(function() { return {}; }).then(function(d) { if (!r.ok) throw new Error(d.error || d.reason || 'İşlem yapılamadı.'); return d; }); });
  }
  var timeFmt = new Intl.DateTimeFormat('tr-TR', { hour: '2-digit', minute: '2-digit' });
  var dayFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
  var shortFmt = new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short' });
  function dayLabel(d) {
    var today = new Date(); var y = new Date(); y.setDate(today.getDate() - 1);
    if (d.toDateString() === today.toDateString()) return 'Bugün';
    if (d.toDateString() === y.toDateString()) return 'Dün';
    return dayFmt.format(d);
  }
  function listTime(iso) {
    if (!iso) return '';
    var d = new Date(iso);
    return d.toDateString() === new Date().toDateString() ? timeFmt.format(d) : shortFmt.format(d);
  }

  // ----- lists -----
  function renderLists() {
    var html = '';
    data.connections.forEach(function(c) {
      var last = c.lastMessage ? (c.lastMessage.mine ? 'Siz: ' : '') + c.lastMessage.body : 'Bağlantı kuruldu. İlk mesajı yazın.';
      html += '<button type="button" class="mx-row' + (c.unread ? ' has-unread' : '') + (active && active.id === c.id ? ' is-active' : '') + '" data-open="' + c.id + '">' +
        '<span class="mx-face">' + esc(initials(c.user.name)) + '</span>' +
        '<span style="min-width:0"><span class="mx-name" style="display:block">' + esc(c.user.name) + '</span><span class="mx-sub" style="display:block">' + esc(last) + '</span></span>' +
        '<span class="mx-meta"><span>' + esc(listTime(c.lastMessage ? c.lastMessage.createdAt : c.lastMessageAt)) + '</span>' + (c.unread ? '<span class="mx-dot">' + c.unread + '</span>' : '') + '</span></button>';
    });
    chatList.innerHTML = html || '<p class="mx-none">Henüz bir bağlantınız yok. <a href="/users">Topluluk</a> sayfasından mezun, öğrenci ve akademisyenlere bağlantı isteği gönderebilirsiniz.</p>';

    var r = '';
    if (data.incoming.length) {
      r += '<p class="mx-sec">Gelen istekler</p>';
      data.incoming.forEach(function(c) {
        r += '<div class="mx-req" data-id="' + c.id + '"><div class="mx-req-top"><span class="mx-face">' + esc(initials(c.user.name)) + '</span>' +
          '<div><div class="mx-name"><a href="/users/' + c.user.id + '">' + esc(c.user.name) + '</a></div><div class="mx-sub">' + esc(ROLE[c.user.role] || '') + ' · ' + esc(listTime(c.createdAt)) + '</div></div></div>' +
          (c.note ? '<div class="mx-req-note">' + esc(c.note) + '</div>' : '') +
          '<div class="mx-req-acts"><button type="button" class="btn btn-primary" data-req="accept">Kabul et</button><button type="button" class="btn btn-secondary" data-req="decline">Reddet</button></div></div>';
      });
    }
    if (data.outgoing.length) {
      r += '<p class="mx-sec">Gönderdiğiniz istekler</p>';
      data.outgoing.forEach(function(c) {
        r += '<div class="mx-req" data-id="' + c.id + '"><div class="mx-req-top"><span class="mx-face">' + esc(initials(c.user.name)) + '</span>' +
          '<div><div class="mx-name"><a href="/users/' + c.user.id + '">' + esc(c.user.name) + '</a></div><div class="mx-sub">Yanıt bekleniyor · ' + esc(listTime(c.createdAt)) + '</div></div></div>' +
          '<div class="mx-req-acts"><button type="button" class="btn btn-secondary" data-req="withdraw">Geri çek</button></div></div>';
      });
    }
    reqList.innerHTML = r || '<p class="mx-none">Bekleyen bir istek yok.</p>';
    reqBadge.hidden = !data.incoming.length;
    reqBadge.textContent = String(data.incoming.length);
  }

  function loadLists() {
    return api('/api/connections').then(function(d) { data = d; renderLists(); return d; });
  }

  function showTab(name) {
    shell.querySelectorAll('.mx-tab').forEach(function(t) { t.setAttribute('aria-selected', String(t.getAttribute('data-tab') === name)); });
    chatList.hidden = name !== 'chats';
    reqList.hidden = name !== 'requests';
  }
  shell.querySelectorAll('.mx-tab').forEach(function(t) { t.addEventListener('click', function() { showTab(t.getAttribute('data-tab')); }); });

  chatList.addEventListener('click', function(e) {
    var row = e.target.closest('[data-open]');
    if (row) openConversation(Number(row.getAttribute('data-open')), true);
  });

  reqList.addEventListener('click', function(e) {
    var btn = e.target.closest('[data-req]');
    if (!btn) return;
    var box = btn.closest('[data-id]');
    var id = box.getAttribute('data-id');
    var act = btn.getAttribute('data-req');
    box.querySelectorAll('button').forEach(function(b) { b.disabled = true; });
    var call = act === 'withdraw' ? api('/api/connections/' + id, { method: 'DELETE' }) : api('/api/connections/' + id + '/' + act, { method: 'POST' });
    call.then(function(d) {
      return loadLists().then(function() {
        if (d.state === 'connected') { showTab('chats'); openConversation(Number(id), true); }
      });
    }).catch(function(err) { box.querySelectorAll('button').forEach(function(b) { b.disabled = false; }); alert(err.message); });
  });

  // ----- conversation -----
  function renderMessages(keepScroll) {
    var prevHeight = msgsBox.scrollHeight;
    var html = '';
    var lastDay = '';
    var lastMine = -1;
    active.messages.forEach(function(m, i) { if (m.mine) lastMine = i; });
    if (!active.messages.length) {
      var c = data.connections.find(function(x) { return x.id === active.id; });
      html = '<div class="mx-start">' + esc(active.user ? active.user.name : '') + ' ile bağlantınız var. İlk mesajı siz yazın.' + (c && c.note ? '<q>' + esc(c.note) + '</q>' : '') + '</div>';
    }
    active.messages.forEach(function(m, i) {
      var d = new Date(m.createdAt);
      var day = d.toDateString();
      if (day !== lastDay) { html += '<p class="mx-day">' + esc(dayLabel(d)) + '</p>'; lastDay = day; }
      var status = m.mine && i === lastMine ? (m.pending ? ' · gönderiliyor' : m.readAt ? ' · görüldü' : ' · iletildi') : '';
      html += '<div class="mx-msg' + (m.mine ? ' mine' : '') + (m.pending ? ' pending' : '') + '"><div class="mx-bubble">' + linkify(m.body) + '</div>' +
        '<span class="mx-time">' + esc(timeFmt.format(d)) + status + '</span></div>';
    });
    stream.innerHTML = html;
    more.hidden = !active.hasMore;
    if (keepScroll) msgsBox.scrollTop = msgsBox.scrollHeight - prevHeight;
    else msgsBox.scrollTop = msgsBox.scrollHeight;
  }

  function openConversation(id, push) {
    menu.hidden = true;
    api('/api/messages/' + id).then(function(d) {
      active = { id: id, user: d.connection.user, messages: d.messages, hasMore: d.hasMore };
      var u = d.connection.user || { name: 'Kullanıcı' };
      head.innerHTML = '<span class="mx-face sm">' + esc(initials(u.name)) + '</span><div style="min-width:0"><div class="mx-name">' +
        (u.id ? '<a href="/users/' + u.id + '">' + esc(u.name) + '</a>' : esc(u.name)) + '</div><div class="mx-sub">' + esc(ROLE[u.role] || '') + '</div></div>';
      empty.hidden = true;
      conv.hidden = false;
      shell.classList.add('is-open');
      renderMessages(false);
      if (push) history.replaceState(null, '', '/mesajlar?c=' + id);
      var c = data.connections.find(function(x) { return x.id === id; });
      if (c) c.unread = 0;
      renderLists();
      if (window.messagingBell) window.messagingBell.refresh();
      if (window.matchMedia('(min-width: 861px)').matches) input.focus();
    }).catch(function(err) {
      alert(err.message);
      closeConversation();
    });
  }

  function closeConversation() {
    active = null;
    conv.hidden = true;
    empty.hidden = false;
    shell.classList.remove('is-open');
    history.replaceState(null, '', '/mesajlar');
    renderLists();
  }
  conv.querySelector('.mx-back').addEventListener('click', closeConversation);

  more.addEventListener('click', function() {
    if (!active || !active.messages.length) return;
    more.disabled = true;
    api('/api/messages/' + active.id + '?before=' + active.messages[0].id).then(function(d) {
      active.messages = d.messages.concat(active.messages);
      active.hasMore = d.hasMore;
      renderMessages(true);
    }).catch(function(err) { alert(err.message); }).then(function() { more.disabled = false; });
  });

  function grow() { input.style.height = 'auto'; input.style.height = Math.min(input.scrollHeight + 2, 180) + 'px'; }
  input.addEventListener('input', grow);
  input.addEventListener('keydown', function(e) {
    if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); form.requestSubmit(); }
  });

  function upsert(message) {
    if (!active || message.connectionId !== active.id) return false;
    var at = active.messages.findIndex(function(m) { return m.id === message.id; });
    if (at >= 0) active.messages[at] = message; else active.messages.push(message);
    return true;
  }

  form.addEventListener('submit', function(e) {
    e.preventDefault();
    var text = input.value.trim();
    if (!text || !active) return;
    var temp = { id: 'tmp' + Date.now(), connectionId: active.id, body: text, mine: true, pending: true, createdAt: new Date().toISOString() };
    active.messages.push(temp);
    renderMessages(false);
    input.value = '';
    grow();
    var target = active;
    api('/api/messages/' + target.id, { method: 'POST', body: JSON.stringify({ body: text }) }).then(function(d) {
      target.messages = target.messages.filter(function(m) { return m !== temp && m.id !== d.message.id; });
      target.messages.push(d.message);
      if (active === target) renderMessages(false);
      loadLists();
    }).catch(function(err) {
      target.messages = target.messages.filter(function(m) { return m !== temp; });
      if (active === target) { renderMessages(false); input.value = text; grow(); }
      alert(err.message);
    });
  });

  // ----- menu: remove connection / block -----
  menuBtn.addEventListener('click', function(e) { e.stopPropagation(); menu.hidden = !menu.hidden; });
  document.addEventListener('click', function(e) { if (!menu.hidden && !menu.contains(e.target)) menu.hidden = true; });
  menu.addEventListener('click', function(e) {
    var act = e.target.getAttribute('data-menu');
    if (!act || !active) return;
    menu.hidden = true;
    var name = active.user ? active.user.name : 'Bu kişi';
    if (act === 'remove' && confirm(name + ' ile bağlantınız ve tüm mesajlarınız silinecek. Devam edilsin mi?')) {
      api('/api/connections/' + active.id, { method: 'DELETE' }).then(function() { closeConversation(); loadLists(); }).catch(function(err) { alert(err.message); });
    }
    if (act === 'block' && active.user && confirm(name + ' engellenecek: bağlantınız ve mesajlarınız silinir, size istek ve mesaj gönderemez. Devam edilsin mi?')) {
      api('/api/connections/block', { method: 'POST', body: JSON.stringify({ user_id: active.user.id }) }).then(function() { closeConversation(); loadLists(); }).catch(function(err) { alert(err.message); });
    }
  });

  // ----- live updates from the header bell's stream -----
  window.addEventListener('messaging', function(e) {
    var ev = e.detail || {};
    if (ev.type === 'message' && ev.message) {
      if (upsert(ev.message)) {
        renderMessages(false);
        if (!ev.message.mine) api('/api/messages/' + active.id + '/read', { method: 'POST' }).catch(function() {});
      }
      loadLists();
    } else if (ev.type === 'read') {
      if (active && ev.connectionId === active.id && ev.readerId !== me) {
        active.messages.forEach(function(m) { if (m.mine && !m.readAt) m.readAt = new Date().toISOString(); });
        renderMessages(false);
      }
    } else if (ev.type === 'removed') {
      if (active && ev.connectionId === active.id) closeConversation();
      loadLists();
    } else {
      loadLists();
    }
  });

  var start = Number(new URLSearchParams(location.search).get('c')) || null;
  var tab = new URLSearchParams(location.search).get('tab');
  loadLists().then(function(d) {
    if (tab === 'istekler' || (!start && !d.connections.length && d.incoming.length)) showTab('requests');
    if (start) openConversation(start, false);
  }).catch(function(err) { chatList.innerHTML = '<p class="mx-none">' + esc(err.message) + '</p>'; });
})();
`;

const MessagingViews = {
  renderInboxPage(user) {
    return `
      <!DOCTYPE html>
      <html lang="tr">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Mesajlar | İÜ YBS</title>
        <link rel="icon" href="/favicon.png?v=4" type="image/png"><link rel="apple-touch-icon" href="/apple-touch-icon.png">
        <style>
          ${MintlifyTheme.getBaseStyles()}
          ${STYLES}
        </style>
      </head>
      <body>
        ${MintlifyTheme.renderHeader('messages')}
        <main class="page-main">
          <div class="page-container mx-page">
            <header class="mx-top">
              <h1>Mesajlar</h1>
              <p>Bağlantılarınızla yazışın. Bağlantı istekleri kabul edildiğinde sohbet burada açılır.</p>
            </header>

            <div class="mx-shell" id="mxShell" data-me="${Number(user.id)}">
              <aside class="mx-side" aria-label="Sohbetler ve istekler">
                <div class="mx-tabs" role="tablist">
                  <button type="button" class="mx-tab" role="tab" data-tab="chats" aria-selected="true">Sohbetler</button>
                  <button type="button" class="mx-tab" role="tab" data-tab="requests" aria-selected="false">İstekler <span class="mx-badge" hidden>0</span></button>
                </div>
                <div class="mx-list" data-panel="chats"><p class="mx-none">Yükleniyor...</p></div>
                <div class="mx-list" data-panel="requests" hidden></div>
              </aside>

              <section class="mx-thread" aria-label="Sohbet">
                <div class="mx-empty">
                  <strong>Bir sohbet seçin</strong>
                  Soldaki listeden bir bağlantınızı seçin ya da <a href="/users">Topluluk</a> sayfasından yeni bağlantı kurun.
                </div>
                <div class="mx-conv" hidden>
                  <header class="mx-head">
                    <button type="button" class="mx-back" aria-label="Sohbet listesine dön">←</button>
                    <div class="mx-head-who" style="display:flex;align-items:center;gap:12px;min-width:0"></div>
                    <div class="mx-tools">
                      <button type="button" aria-label="Sohbet seçenekleri" title="Seçenekler">⋯</button>
                      <div class="mx-menu" hidden>
                        <button type="button" data-menu="remove">Bağlantıyı kaldır</button>
                        <button type="button" data-menu="block" class="danger">Engelle</button>
                      </div>
                    </div>
                  </header>
                  <div class="mx-msgs" aria-live="polite">
                    <button type="button" class="mx-more" hidden>Daha eski mesajlar</button>
                    <div class="mx-stream"></div>
                  </div>
                  <form class="mx-compose" autocomplete="off">
                    <label for="mxInput" class="u-sr-only" style="position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)">Mesaj</label>
                    <textarea id="mxInput" rows="1" maxlength="2000" placeholder="Mesaj yazın..."></textarea>
                    <button type="submit" class="btn btn-primary">Gönder</button>
                  </form>
                  <p class="mx-hint">Enter gönderir, Shift + Enter yeni satır açar.</p>
                </div>
              </section>
            </div>
          </div>
        </main>
        ${MintlifyTheme.renderFooter()}
        <script>${SCRIPT}</script>
      </body>
      </html>
    `;
  }
};

module.exports = MessagingViews;
