/* Local comments and private support receipts for the captured NewYear UI. */
(function () {
  'use strict';
  if (window.__newyearReferenceExtras) return;
  window.__newyearReferenceExtras = true;

  var d = document;
  var RECEIPTS = 'ny-local-support-receipts-v1';
  var COMMENT_NAME = 'ny-local-comment-name';
  var ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
  var KEY = /^[0-9a-f]{64}$/i;

  function all(selector, root) { return Array.from((root || d).querySelectorAll(selector)); }
  function element(tag, className, text) {
    var node = d.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = String(text);
    return node;
  }
  function readStore(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || 'null') || fallback; }
    catch (_) { return fallback; }
  }
  function writeStore(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch (_) { return false; }
  }
  function timestamp(value) {
    var time = new Date(value);
    return Number.isFinite(time.getTime()) ? time : null;
  }
  function ago(value) {
    var time = timestamp(value);
    if (!time) return '';
    var seconds = Math.max(0, Math.floor((Date.now() - time.getTime()) / 1000));
    var units = [[31536000, 'y'], [2592000, 'mo'], [86400, 'd'], [3600, 'h'], [60, 'm']];
    for (var unit of units) if (seconds >= unit[0]) return Math.floor(seconds / unit[0]) + unit[1] + ' ago';
    return 'just now';
  }
  async function api(path, options) {
    var url = new URL(path, location.origin);
    if (url.origin !== location.origin || !url.pathname.startsWith('/api/')) {
      throw new Error('This action is unavailable.');
    }
    var response;
    try {
      response = await fetch(url.pathname + url.search, {
        credentials: 'same-origin', cache: 'no-store', ...(options || {}),
      });
    } catch (_) { throw new Error('You seem to be offline. Please try again.'); }
    var result = await response.json().catch(function () { return {}; });
    if (!response.ok) throw new Error(typeof result.error === 'string' ? result.error : 'Something went wrong. Please try again.');
    return result;
  }
  function post(path, value) {
    return api(path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(value) });
  }

  function comments() {
    var form = d.querySelector('[data-gf-comment-form]');
    var box = d.querySelector('[data-gf-comments]');
    var template = d.querySelector('template[data-gf-comment-tpl]');
    if (!form || !box || !template) return;
    var name = form.querySelector('[name="name"]');
    var text = form.querySelector('[name="text"]');
    var status = form.querySelector('[data-gf-comment-msg]');
    var submit = form.querySelector('[type="submit"]');
    var anchor = d.createComment('local-comment-form');
    form.before(anchor);
    var records = [];
    var replying = null;
    if (name && !name.value) name.value = String(readStore(COMMENT_NAME, '')).slice(0, 20);
    form.setAttribute('data-nosnippet', '');
    box.setAttribute('data-nosnippet', '');
    function say(message) { if (status) status.textContent = message; }
    function endReply() {
      replying = null;
      form.removeAttribute('data-gf-replying');
      all('[data-gf-reply-to]').forEach(function (node) { node.textContent = ''; node.hidden = true; });
      all('[data-gf-reply-cancel]').forEach(function (node) { node.hidden = true; });
      anchor.after(form);
    }
    function startReply(record, rootId) {
      var root = all('[data-gf-id]', box).find(function (node) { return node.getAttribute('data-gf-id') === rootId; });
      if (!root) return;
      replying = { parentId: rootId };
      all('[data-gf-reply-to]').forEach(function (node) { node.textContent = 'Replying to ' + (record.author || 'Player'); node.hidden = false; });
      all('[data-gf-reply-cancel]').forEach(function (node) { node.hidden = false; });
      form.setAttribute('data-gf-replying', '');
      var replies = root.querySelector('[data-gf-c-replies]');
      if (replies) replies.after(form);
      else root.appendChild(form);
      text.focus();
    }
    function renderComment(record, rootId, parentName) {
      var node = template.content.firstElementChild.cloneNode(true);
      node.setAttribute('data-gf-id', record.id);
      node.removeAttribute('data-gf-owner');
      function put(selector, value) { var part = node.querySelector(selector); if (part) part.textContent = value; }
      put('[data-gf-c-name]', record.author || 'Player');
      put('[data-gf-c-text]', record.message || '');
      var owner = node.querySelector('[data-gf-c-owner]');
      if (owner) owner.hidden = true;
      var to = node.querySelector('[data-gf-c-to]');
      if (to) { to.textContent = parentName ? '@' + parentName : ''; to.hidden = !parentName; }
      var time = node.querySelector('[data-gf-c-time]');
      if (time) {
        time.textContent = ago(record.createdAt);
        var date = timestamp(record.createdAt);
        if (date) time.setAttribute('datetime', date.toISOString());
      }
      var replyButton = node.querySelector('[data-gf-c-reply]');
      if (replyButton) replyButton.addEventListener('click', function () { startReply(record, rootId); });
      return node;
    }
    function paint() {
      var roots = records.filter(function (record) { return !record.parentId; });
      var replies = new Map();
      records.filter(function (record) { return record.parentId; }).forEach(function (record) {
        if (!replies.has(record.parentId)) replies.set(record.parentId, []);
        replies.get(record.parentId).push(record);
      });
      for (var child of Array.from(box.childNodes)) if (child.nodeName !== 'TEMPLATE') child.remove();
      box.toggleAttribute('data-gf-empty', roots.length === 0);
      roots.sort(function (a, b) { return Date.parse(b.createdAt) - Date.parse(a.createdAt); });
      roots.forEach(function (record) {
        var node = renderComment(record, record.id);
        var nest = node.querySelector('[data-gf-c-replies]') || node;
        var children = replies.get(record.id) || [];
        children.sort(function (a, b) { return Date.parse(a.createdAt) - Date.parse(b.createdAt); });
        children.forEach(function (reply) { nest.appendChild(renderComment(reply, record.id, record.author)); });
        nest.toggleAttribute('data-gf-empty', children.length === 0);
        box.appendChild(node);
      });
      all('[data-gf-comment-count]').forEach(function (node) { node.textContent = String(records.length); });
    }
    all('[data-gf-reply-cancel]').forEach(function (button) { button.addEventListener('click', endReply); });
    endReply();
    api('/api/comments').then(function (result) {
      var fetched = Array.isArray(result.comments) ? result.comments : [];
      records = Array.from(new Map(fetched.concat(records).map(function (record) { return [record.id, record]; })).values());
      paint();
    }).catch(function (error) { say(error.message); });
    form.addEventListener('submit', async function (event) {
      event.preventDefault();
      if (submit.disabled) return;
      var message = text.value.trim();
      if (!message || message.length > 500) { say('Please write a comment of 1–500 characters.'); return; }
      var author = (name.value.trim() || 'Player').slice(0, 20);
      var value = { author: author, message: message };
      if (replying) value.parentId = replying.parentId;
      submit.disabled = true;
      say('');
      try {
        var created = await post('/api/comments', value);
        writeStore(COMMENT_NAME, author);
        text.value = '';
        endReply();
        records.unshift(created);
        paint();
        say('Thanks!');
      } catch (error) { say(error.message); }
      finally { submit.disabled = false; }
    });
  }

  function validReceipt(receipt) {
    return receipt && typeof receipt.id === 'string' && ID.test(receipt.id) && typeof receipt.key === 'string' && KEY.test(receipt.key);
  }
  function replyVersion(reply) {
    if (!reply) return '';
    var hash = 2166136261;
    for (var index = 0; index < reply.length; index++) hash = Math.imul(hash ^ reply.charCodeAt(index), 16777619);
    return reply.length + ':' + (hash >>> 0);
  }
  function support() {
    var form = d.querySelector('form[data-gf-ticket]');
    var list = d.querySelector('[data-gf-tickets]');
    var stored = readStore(RECEIPTS, []);
    var receipts = (Array.isArray(stored) ? stored : []).filter(validReceipt).slice(0, 30);
    var generation = 0;
    var refresh;
    function save() { writeStore(RECEIPTS, receipts); }
    function addReceipt(receipt) {
      receipts = [receipt].concat(receipts.filter(function (item) { return item.id !== receipt.id; })).slice(0, 30);
      save();
    }
    if (form) {
      var fragment = new URLSearchParams(location.hash.slice(1));
      var fromLink = { id: fragment.get('ticket'), key: fragment.get('key') };
      if (validReceipt(fromLink)) addReceipt(fromLink);
    }
    function receiptUrl(receipt) {
      return location.origin + '/support#' + new URLSearchParams({ ticket: receipt.id, key: receipt.key }).toString();
    }
    function message(parent, from, label, text) {
      var item = element('div', 'gf-ticket-msg');
      item.setAttribute('data-from', from);
      item.appendChild(element('div', 'gf-ticket-who', label));
      var body = element('div', 'gf-ticket-text', text);
      body.style.whiteSpace = 'pre-wrap';
      item.appendChild(body);
      parent.appendChild(item);
    }
    function ticketCard(ticket, receipt) {
      var answered = typeof ticket.reply === 'string' && ticket.reply.trim() !== '';
      var card = element('div', 'gf-ticket');
      card.setAttribute('data-id', ticket.id);
      card.setAttribute('data-status', answered ? 'answered' : 'open');
      var heading = element('div', 'gf-ticket-head');
      heading.appendChild(element('b', 'gf-ticket-subject', ticket.subject || 'Question'));
      heading.appendChild(element('span', 'gf-ticket-status', answered ? 'Answered' : 'Waiting for reply'));
      card.appendChild(heading);
      var time = timestamp(ticket.createdAt);
      message(card, 'me', 'You' + (time ? ' · ' + time.toLocaleString() : ''), ticket.message || '');
      if (answered) message(card, 'site', 'Reply', ticket.reply);
      var copy = element('button', 'linkbtn', 'Copy private link');
      copy.type = 'button';
      var note = element('p', 'small gf-ticket-note');
      note.setAttribute('role', 'status');
      copy.addEventListener('click', async function () {
        var url = receiptUrl(receipt);
        try {
          if (!navigator.clipboard || !navigator.clipboard.writeText) throw new Error('Clipboard unavailable');
          await navigator.clipboard.writeText(url);
          note.textContent = 'Private link copied.';
        } catch (_) {
          var link = element('a', '', 'Open your private receipt link');
          link.href = url;
          note.replaceChildren(link);
        }
      });
      card.appendChild(copy);
      card.appendChild(note);
      return card;
    }
    async function refreshTickets() {
      var token = ++generation;
      var selected = receipts.slice();
      var results = await Promise.allSettled(selected.map(function (receipt) {
        return api('/api/support/' + encodeURIComponent(receipt.id), { headers: { 'x-support-key': receipt.key } });
      }));
      if (token !== generation) return;
      var unread = 0;
      if (list) {
        list.replaceChildren();
        list.toggleAttribute('data-gf-empty', selected.length === 0);
      }
      results.forEach(function (result, index) {
        var receipt = selected[index];
        if (result.status === 'fulfilled') {
          var ticket = result.value;
          var version = replyVersion(typeof ticket.reply === 'string' ? ticket.reply : '');
          if (version && receipt.seenReply !== version) unread++;
          if (list) {
            list.appendChild(ticketCard(ticket, receipt));
            receipt.seenReply = version;
          }
        } else if (list) {
          var error = element('p', 'small', result.reason.message || 'Could not load this question. Please try again.');
          error.setAttribute('role', 'status');
          list.appendChild(error);
        }
      });
      if (list) { unread = 0; save(); }
      all('[data-gf-ticket-badge]').forEach(function (badge) { badge.hidden = !unread; badge.textContent = unread ? String(unread) : ''; });
      if (refresh) refresh.hidden = selected.length === 0;
    }
    if (list) {
      refresh = element('button', 'linkbtn', 'Refresh replies');
      refresh.type = 'button';
      refresh.hidden = receipts.length === 0;
      list.before(refresh);
      refresh.addEventListener('click', async function () {
        refresh.disabled = true;
        try { await refreshTickets(); }
        finally { refresh.disabled = false; }
      });
    }
    if (form) {
      var submit = form.querySelector('[type="submit"]');
      var status = form.querySelector('[data-gf-ticket-msg]');
      form.addEventListener('submit', async function (event) {
        event.preventDefault();
        if (submit.disabled) return;
        var text = form.querySelector('[name="text"]').value.trim();
        if (text.length < 2 || text.length > 4000) { status.textContent = 'Please describe your question in 2–4000 characters.'; return; }
        var subject = form.querySelector('[name="subject"]').value.trim();
        var email = form.querySelector('[name="email"]').value.trim();
        submit.disabled = true;
        form.removeAttribute('data-gf-done');
        status.textContent = '';
        try {
          var receipt = await post('/api/support', { subject: subject, message: text, email: email });
          if (!validReceipt(receipt)) throw new Error('Could not save your private receipt. Please try again.');
          addReceipt(receipt);
          history.replaceState(null, '', location.pathname + location.search + '#' + new URLSearchParams({ ticket: receipt.id, key: receipt.key }));
          form.reset();
          form.setAttribute('data-gf-done', '');
          status.textContent = 'Got it. Our reply will show up under “Your questions” on this page.';
          await refreshTickets();
        } catch (error) { status.textContent = error.message; }
        finally { submit.disabled = false; }
      });
    }
    refreshTickets();
    if (list) d.addEventListener('visibilitychange', function () { if (!d.hidden) refreshTickets(); });
  }
  function boot() { comments(); support(); }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot, { once: true });
  else boot();
})();
