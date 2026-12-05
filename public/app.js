const $ = (selector, base = document) => base.querySelector(selector);
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const goals = ["Try something new", "Make more art", "Take a trip", "Move more", "Make new friends", "Save for something big"];
const modal = $("#modal");
const view = $("#board-view");
const boardMatch = /^\/garden\/([A-Za-z0-9_-]+)\/?$/.exec(location.pathname);
const boardId = boardMatch?.[1];
const storageKey = "midnight-orchard-boards-v1";
const wishStorageKey = "midnight-orchard-wishes-v1";
const ticketStorageKey = "midnight-orchard-support-v1";
const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
let board;
let ceremonyTimer;
let audio;
let rolloverCheck = false;
let serverTime;
let clockSample;

function escapeHtml(text) {
  return String(text ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function stored(key) {
  try { return JSON.parse(localStorage.getItem(key) || "{}") || {}; }
  catch { return {}; }
}

function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); }
  catch { /* The current link still works when browser storage is unavailable. */ }
}

function keyFor(id = boardId) {
  return (id === boardId && fragmentKey) || stored(storageKey)[id]?.key || "";
}

function rememberBoard(id, key, name) {
  const records = stored(storageKey);
  records[id] = { key, name: name || records[id]?.name || "My board" };
  save(storageKey, records);
}

const fragmentKey = new URLSearchParams(location.hash.slice(1)).get("owner");
if (boardId && fragmentKey) {
  rememberBoard(boardId, fragmentKey);
  history.replaceState(null, "", location.pathname + location.search);
}

async function request(path, { method = "GET", body, headers = {} } = {}) {
  if (body) headers = { ...headers, "Content-Type": "application/json" };
  const response = await fetch(path, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Something went wrong. Try again.");
  return data;
}

function showDialog(title, contents) {
  if (ceremonyTimer) clearInterval(ceremonyTimer);
  ceremonyTimer = undefined;
  modal.innerHTML = `<div class="modal-header"><h2 id="modal-title">${escapeHtml(title)}</h2>
    <button aria-label="Close dialog" type="button" class="modal-close" data-action="close">×</button></div>${contents}`;
  if (!modal.open) modal.showModal();
}

modal.addEventListener("close", () => {
  clearInterval(ceremonyTimer);
  ceremonyTimer = undefined;
});
modal.addEventListener("click", event => {
  if (event.target !== modal) return;
  const bounds = modal.getBoundingClientRect();
  if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) modal.close();
});

function say(text) {
  $("#announcer").textContent = text;
}

function formStatus(form, text = "") {
  const status = $(".status", form);
  status.hidden = !text;
  status.textContent = text;
}

async function submit(form, callback) {
  const button = $("button[type=submit]", form);
  button.disabled = true;
  formStatus(form);
  try { await callback(new FormData(form)); }
  catch (error) { formStatus(form, error.message); }
  finally { button.disabled = false; }
}

function openCreate() {
  const year = Math.max(2027, new Date().getFullYear() + 1);
  showDialog("Start your board", `<form class="form-stack" id="create-form">
    <label>Your first name<input name="name" required maxlength="48" autocomplete="given-name" placeholder="For example, June"></label>
    <label>Time zone<input name="timezone" list="timezones" value="${escapeHtml(tz)}" required autocomplete="off"></label>
    <datalist id="timezones">${(Intl.supportedValuesOf?.("timeZone") || [tz]).map(zone => `<option value="${escapeHtml(zone)}"></option>`).join("")}</datalist>
    <input name="year" type="hidden" value="${year}">
    <fieldset><legend>Goals for ${year}</legend>
      <p class="field-hint">Pick up to three, including your own.</p>
      <div class="palette-options">${goals.map(goal => `<label class="chip"><input type="checkbox" name="goal" value="${escapeHtml(goal)}">${escapeHtml(goal)}</label>`).join("")}</div>
    </fieldset>
    <label>Your own goal <span class="field-hint">(optional)</span><input name="custom" maxlength="72" placeholder="Something you’re looking forward to"></label>
    <button class="button button-primary" type="submit">Create board</button>
    <p class="status" role="status" hidden></p>
  </form>`);
  $("#create-form").addEventListener("submit", event => {
    event.preventDefault();
    submit(event.currentTarget, async data => {
      const resolutions = [...new Set([...data.getAll("goal"), String(data.get("custom")).trim()].filter(Boolean))];
      if (resolutions.length > 3) throw new Error("Choose up to three goals.");
      const name = data.get("name");
      const result = await request("/api/boards", {
        method: "POST", body: { name, year: Number(data.get("year")), timezone: data.get("timezone"), resolutions }
      });
      rememberBoard(result.id, result.ownerKey, name);
      location.assign(`/garden/${encodeURIComponent(result.id)}#owner=${encodeURIComponent(result.ownerKey)}`);
    });
  });
}

function openMyBoards() {
  const entries = Object.entries(stored(storageKey));
  showDialog("My boards", entries.length ? `<div class="link-row">${entries.map(([id, item]) =>
    `<a class="button button-secondary" href="/garden/${encodeURIComponent(id)}">${escapeHtml(item.name)}</a>`).join("")}</div>`
    : `<p>No boards saved on this device yet. If you have a private owner link, open it here to recover your board.</p>
       <button class="button button-primary" type="button" data-action="create">Start my board</button>`);
}

function profile(data) {
  const love = data.slots.filter(slot => slot.kind === "love").length;
  const name = love <= 2 ? "Fresh Paths" : love <= 5 ? "In Bloom" : love === 6 ? "Perfect Pairing" : love <= 9 ? "Full House" : "Open Heart";
  return { name, love, luck: data.slots.length - love };
}

const isOpen = data => data.opened === true;

function renderBoard() {
  const open = isOpen(board);
  const type = profile(board);
  const owner = board.isOwner;
  const date = new Intl.DateTimeFormat(undefined, { dateStyle: "long", timeStyle: "short", timeZone: board.timezone }).format(new Date(board.opensAt));
  const keys = stored(wishStorageKey)[board.id] || {};
  view.innerHTML = `<div class="board-header">
      <p class="eyebrow">${board.year} ORCHARD</p>
      <h1>${escapeHtml(board.name)}'s board</h1>
      <p>${open ? "The wishes are open." : owner ? "Send your link and watch the wishes grow." : "Pick an open month to leave a wish."}</p>
      ${board.resolutions?.length ? `<ul class="palette-options" aria-label="New Year's goals">${board.resolutions.map(goal => `<li class="chip">${escapeHtml(goal)}</li>`).join("")}</ul>` : ""}
      <p class="field-hint">${escapeHtml(date)} · ${escapeHtml(board.timezone)}</p>
    </div>
    <div class="countdown" id="countdown" aria-label="Time to midnight" ${open ? "hidden" : ""}></div>
    <div class="board-grid" aria-label="Months">${months.map((month, index) => {
      const slot = board.slots.find(item => item.month === index + 1);
      const color = slot ? slot.kind === "love" ? "grape-rose" : "grape-lime" : "";
      const caption = slot ? slot.author : open ? "No wish" : "Available";
      const enabled = !!slot || !open;
      return `<button class="grape ${color} ${slot ? "is-filled" : ""} ${open ? "is-open" : ""}" data-action="month" data-month="${index + 1}" type="button" ${enabled ? "" : "disabled"} aria-label="${month}: ${slot && !open ? "sealed wish" : escapeHtml(caption)}">
        <strong>${month.slice(0, 3)}</strong><small>${escapeHtml(caption)}</small></button>`;
    }).join("")}</div>
    <div class="share-panel">
      ${board.reported ? `<p class="status">This board is hidden from visitors after a report.</p>` : ""}
      <p><strong>${board.slots.length}/12 wishes</strong> · ${type.luck} luck · ${type.love} love</p>
      ${board.slots.length ? `<p>${open ? "Your year type" : "Year type so far"}: <strong>${type.name}</strong></p>` : ""}
      <div class="board-actions">
        <button class="button button-primary" data-action="share" type="button">Share board</button>
        ${open ? `<button class="button button-secondary" type="button" data-action="chimes">Play the chimes</button>
        <button class="button button-secondary" type="button" data-action="type">Share your year type</button>` : ""}
        ${owner ? `<button class="button button-plain" type="button" data-action="owner">Owner settings</button>` : ""}
        ${!owner ? `<button class="button button-plain" type="button" data-action="confirm-report">Report board</button>` : ""}
        ${!owner && Object.keys(keys).length ? `<small>Select a wish you wrote to manage it.</small>` : ""}
      </div>
    </div>`;
  tickCountdown();
}

async function loadBoard() {
  const ownerKey = keyFor();
  const loaded = await request(`/api/boards/${boardId}`, { headers: ownerKey ? { "x-owner-key": ownerKey } : {} });
  serverTime = new Date(loaded.serverNow).getTime();
  clockSample = performance.now();
  const openedWhileHere = board && !isOpen(board) && isOpen(loaded);
  const changed = !board || JSON.stringify({ ...board, serverNow: null }) !== JSON.stringify({ ...loaded, serverNow: null });
  board = loaded;
  if (board.isOwner) rememberBoard(board.id, ownerKey, board.name);
  if (changed) renderBoard();
  if (openedWhileHere) {
    say("It’s midnight. Your wishes are open.");
    if (!modal.open) openChimes(board);
  }
}

function tickCountdown() {
  if (!board) return;
  const target = $("#countdown");
  if (!target || target.hidden) return;
  const now = serverTime + performance.now() - clockSample;
  const seconds = Math.max(0, Math.ceil((new Date(board.opensAt).getTime() - now) / 1000));
  const countdown = [
    [Math.floor(seconds / 86400), "days"], [Math.floor(seconds / 3600) % 24, "hours"],
    [Math.floor(seconds / 60) % 60, "min"], [seconds % 60, "sec"]
  ];
  target.innerHTML = countdown.map(([value, unit]) => `<span><strong>${String(value).padStart(2, "0")}</strong> ${unit}</span>`).join("");
  if (seconds === 0 && !rolloverCheck) {
    rolloverCheck = true;
    loadBoard().catch(() => {}).finally(() => { rolloverCheck = false; });
  }
}

function openMonth(month) {
  const slot = board.slots.find(item => item.month === month);
  if (slot) {
    const key = stored(wishStorageKey)[board.id]?.[month];
    showDialog(months[month - 1], `<p class="eyebrow">${slot.kind === "love" ? "LOVE" : "LUCK"} · FROM ${escapeHtml(slot.author)}</p>
      <p class="wish-message">${slot.message === undefined ? "This wish is sealed until midnight." : escapeHtml(slot.message)}</p>
      ${key || board.isOwner ? `<button type="button" class="button button-plain" data-action="remove-wish" data-month="${month}">${key ? "Delete my wish" : "Remove wish"}</button>` : ""}
      <p class="status" id="modal-status" role="status"></p>`);
    return;
  }
  if (isOpen(board)) return;
  showDialog(`A wish for ${months[month - 1]}`, `<form class="form-stack" id="wish-form">
    <fieldset><legend>Pick a color</legend><div class="palette-options">
      <label class="chip grape-lime"><input name="kind" type="radio" value="luck" checked>Green · Luck</label>
      <label class="chip grape-rose"><input name="kind" type="radio" value="love">Red · Love</label>
    </div></fieldset>
    <label>Your name<input name="author" maxlength="48" required autocomplete="given-name"></label>
    <label>Your wish<textarea name="message" rows="4" maxlength="500" required></textarea></label>
    <p class="field-hint">Your name is visible when you seal it. The words open at midnight.</p>
    <button class="button button-primary" type="submit">Seal my wish</button>
    <p class="status" role="status" hidden></p>
  </form>`);
  $("#wish-form").addEventListener("submit", event => {
    event.preventDefault();
    submit(event.currentTarget, async data => {
      const result = await request(`/api/boards/${board.id}/wishes`, {
        method: "POST", body: { month, kind: data.get("kind"), author: data.get("author"), message: data.get("message") }
      });
      const all = stored(wishStorageKey);
      all[board.id] = { ...all[board.id], [month]: result.deleteKey };
      save(wishStorageKey, all);
      openScratch(result.luckyMonth);
      loadBoard().then(renderBoard).catch(() => {});
    });
  });
}

function openScratch(luckyMonth) {
  showDialog("Your wish is sealed", `<p>Scratch the card to find your lucky month.</p>
  <div class="scratch-card"><strong>${escapeHtml(months[Number(luckyMonth) - 1])}</strong>
  <canvas width="600" height="220" aria-hidden="true"></canvas></div>
  <div class="board-actions"><button class="button button-secondary" data-action="scratch" type="button">Reveal month</button>
  <button class="button button-primary" data-action="create" type="button">Start my own board</button></div>`);
  const canvas = $("canvas", modal);
  const context = canvas.getContext("2d");
  context.fillStyle = "#b7a1d1";
  context.fillRect(0, 0, 600, 220);
  context.fillStyle = "#21132f";
  context.font = "bold 26px sans-serif";
  context.textAlign = "center";
  context.fillText("SCRATCH HERE", 300, 118);
  let marks = 0;
  let pointer;
  function scratch(event) {
    const bounds = canvas.getBoundingClientRect();
    context.globalCompositeOperation = "destination-out";
    context.beginPath();
    context.arc((event.clientX - bounds.left) * 600 / bounds.width, (event.clientY - bounds.top) * 220 / bounds.height, 38, 0, Math.PI * 2);
    context.fill();
    if (++marks > 48) canvas.hidden = true;
  }
  canvas.addEventListener("pointerdown", event => {
    pointer = event.pointerId;
    canvas.setPointerCapture(pointer);
    scratch(event);
  });
  canvas.addEventListener("pointermove", event => { if (event.pointerId === pointer) scratch(event); });
  canvas.addEventListener("lostpointercapture", () => { pointer = undefined; });
}

function copyDialog(title, message, value) {
  showDialog(title, `<p>${escapeHtml(message)}</p><div class="link-row">
    <input id="copy-link" aria-label="Link to copy" readonly value="${escapeHtml(value)}">
    <button class="button button-primary" type="button" data-action="copy">Copy link</button>
    </div><p class="status" id="modal-status" role="status"></p>`);
}

function ownerSettings() {
  const link = `${location.origin}/garden/${board.id}#owner=${encodeURIComponent(keyFor())}`;
  showDialog("Owner settings", `<p>Keep this private link to manage your board from another device.</p>
    <div class="link-row"><input id="copy-link" aria-label="Private owner link" readonly value="${escapeHtml(link)}">
    <button class="button button-primary" type="button" data-action="copy">Copy link</button></div>
    ${board.reported ? `<button class="button button-secondary" type="button" data-action="restore-board">Restore board</button>` : ""}
    <button class="button button-plain" type="button" data-action="confirm-board">Delete this board</button>
    <p class="status" id="modal-status" role="status"></p>`);
}

function warmAudio() {
  try {
    audio ||= new AudioContext();
    audio.resume().catch(() => {});
  } catch { /* Visual cues remain available. */ }
}

function chime(note) {
  if (!audio || audio.state !== "running") return;
  const gain = audio.createGain();
  const tone = audio.createOscillator();
  const start = audio.currentTime;
  tone.type = "sine";
  tone.frequency.value = 523.25 * 2 ** ((note % 5) / 12);
  gain.gain.setValueAtTime(0.13, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
  tone.connect(gain).connect(audio.destination);
  tone.start(start);
  tone.stop(start + 0.95);
}

function openChimes(data) {
  warmAudio();
  showDialog("The twelve chimes", `<p>Open the months as they light up. You can read them at your own pace.</p>
    <div class="board-grid chime-grid">${months.map(month => `<button class="grape" type="button" disabled>${month.slice(0, 3)}</button>`).join("")}</div>
    <p class="wish-message" id="chime-wish" aria-live="polite">The first chime is about to ring.</p>
    <button class="button button-secondary" id="show-type" type="button" hidden>See the year type</button>`);
  const buttons = Array.from(modal.querySelectorAll(".chime-grid button"));
  const message = $("#chime-wish");
  let current = 0;
  buttons.forEach((button, index) => {
    button.addEventListener("click", () => {
      const slot = data.slots.find(item => item.month === index + 1);
      button.classList.remove("is-current");
      message.textContent = slot ? `${months[index]} · ${slot.author}: ${slot.message ?? ""}` : `${months[index]} · No wish was left for this month.`;
    });
  });
  function ring() {
    const button = buttons[current];
    button.disabled = false;
    button.classList.add("is-filled", "is-current");
    for (const other of buttons) if (other !== button) other.classList.remove("is-current");
    const slot = data.slots.find(item => item.month === current + 1);
    if (slot) button.classList.add(slot.kind === "love" ? "grape-rose" : "grape-lime");
    say(`The ${months[current]} chime`);
    chime(current++);
    if (current === 12) {
      clearInterval(ceremonyTimer);
      $("#show-type").hidden = false;
      $("#show-type").addEventListener("click", () => showType(data));
    }
  }
  ring();
  ceremonyTimer = setInterval(ring, 2500);
}

const demoBoard = {
  name: "June", year: 2027, slots: [
    { month: 1, kind: "luck", author: "Ellis", message: "I hope this is the year you finally put your paintings on the wall." },
    { month: 2, kind: "love", author: "Kit", message: "More long lunches that accidentally turn into dinner." },
    { month: 3, kind: "luck", author: "Sam", message: "Here's to taking the scenic route." }
  ]
};

function showType(data) {
  const type = profile(data);
  showDialog(`Your ${data.year} is in bloom`, `<div class="result-card"><p class="eyebrow">MIDNIGHT ORCHARD</p>
    <h3>${type.name}</h3><p>${type.luck} luck · ${type.love} love · ${data.year}</p></div>
    <div class="board-actions"><button class="button button-primary" id="download-card" type="button">Save share card</button></div>`);
  $("#download-card").addEventListener("click", () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080; canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#2a1534"; ctx.fillRect(0, 0, 1080, 1350);
    ctx.strokeStyle = "#e3eb9f"; ctx.lineWidth = 4; ctx.strokeRect(60, 60, 960, 1230);
    ctx.textAlign = "center"; ctx.fillStyle = "#e3eb9f"; ctx.font = "42px sans-serif";
    ctx.fillText("MIDNIGHT ORCHARD", 540, 290);
    ctx.fillStyle = "#f8f2e6"; ctx.font = "italic 108px Georgia"; ctx.fillText(type.name, 540, 700, 880);
    ctx.font = "36px sans-serif"; ctx.fillText(`${type.luck} luck   ·   ${type.love} love   ·   ${data.year}`, 540, 820);
    const download = document.createElement("a");
    download.href = canvas.toDataURL("image/png");
    download.download = `midnight-orchard-${data.year}.png`;
    download.click();
  });
}

async function loadComments() {
  const list = $("#comment-list");
  try {
    const { comments } = await request("/api/comments");
    const children = new Map();
    const idSet = new Set(comments.map(comment => String(comment.id)));
    for (const comment of comments) {
      const key = comment.parentId && idSet.has(String(comment.parentId)) ? String(comment.parentId) : "";
      const group = children.get(key) || [];
      group.push(comment);
      children.set(key, group);
    }
    const render = (note, reply) => `<article class="guest-note"><strong>${escapeHtml(note.author)}</strong>
      <p>${escapeHtml(note.message)}</p>
      ${reply ? `<button type="button" class="button button-plain" data-action="reply" data-reply-id="${escapeHtml(note.id)}" data-author="${escapeHtml(note.author)}">Reply</button>` : ""}
      ${reply ? (children.get(String(note.id)) || []).map(child => render(child, false)).join("") : ""}
    </article>`;
    list.innerHTML = (children.get("") || []).map(note => render(note, !note.parentId)).join("") || "<p>No notes yet.</p>";
  } catch (error) { list.textContent = error.message; }
}

function selectReply(id = "", name = "") {
  const form = $("#comment-form");
  form.elements.parentId.value = id;
  $("#reply-context").hidden = !id;
  $("#reply-context").textContent = id ? `Replying to ${name}` : "";
  $('[data-action="cancel-reply"]', form).hidden = !id;
  if (id) form.elements.message.focus();
}

$("#comment-form").addEventListener("submit", event => {
  event.preventDefault();
  const form = event.currentTarget;
  submit(form, async data => {
    const parent = data.get("parentId");
    await request("/api/comments", {
      method: "POST", body: { author: data.get("author"), message: data.get("message"), ...(parent ? { parentId: parent } : {}) }
    });
    form.reset();
    selectReply();
    say("Your note was posted.");
    await loadComments();
  });
});

document.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button || button.disabled) return;
  const { action, month } = button.dataset;
  try {
    switch (action) {
      case "create": openCreate(); break;
      case "close": modal.close(); break;
      case "my-boards": openMyBoards(); break;
      case "demo": openChimes(demoBoard); break;
      case "month": openMonth(Number(month)); break;
      case "scratch": $("canvas", modal).hidden = true; break;
      case "share": copyDialog("Share your board", "Send this link to people you want to invite.", `${location.origin}/garden/${board.id}`); break;
      case "copy": {
        const input = $("#copy-link");
        input.select();
        try {
          await navigator.clipboard.writeText(input.value);
          $("#modal-status").textContent = "Link copied.";
        } catch { $("#modal-status").textContent = "Link selected. Copy it with your browser."; }
        break;
      }
      case "owner": ownerSettings(); break;
      case "confirm-report":
        showDialog("Report this board?", `<p>A report hides the board from visitors until the owner reviews it.</p>
          <button class="button button-primary" data-action="report-board" type="button">Report board</button>
          <p class="status" id="modal-status" role="status"></p>`);
        break;
      case "report-board":
        button.disabled = true;
        await request(`/api/boards/${board.id}/report`, { method: "POST", body: {} });
        modal.close();
        view.innerHTML = `<h1>Board reported</h1><p>The board is now hidden from visitors.</p><a class="button button-secondary" href="/">Back to the orchard</a>`;
        board = undefined;
        break;
      case "restore-board":
        button.disabled = true;
        await request(`/api/boards/${board.id}/report`, { method: "DELETE", headers: { "x-owner-key": keyFor() } });
        modal.close();
        await loadBoard();
        say("Board restored.");
        break;
      case "confirm-board":
        showDialog("Delete this board?", `<p>This permanently removes the board and its wishes.</p>
          <button type="button" class="button button-primary" data-action="remove-board">Delete board</button>
          <p class="status" id="modal-status" role="status"></p>`);
        break;
      case "remove-board": {
        button.disabled = true;
        await request(`/api/boards/${board.id}`, { method: "DELETE", headers: { "x-owner-key": keyFor() } });
        const records = stored(storageKey);
        delete records[board.id];
        save(storageKey, records);
        location.assign("/");
        break;
      }
      case "remove-wish": {
        const all = stored(wishStorageKey);
        const key = all[board.id]?.[month];
        showDialog("Delete your wish?", `<p>Deleting it removes the message and frees the month.</p>
          <button type="button" class="button button-primary" id="delete-wish-confirm">Delete wish</button>
          <p class="status" id="modal-status" role="status"></p>`);
        $("#delete-wish-confirm").addEventListener("click", async event => {
          const confirm = event.currentTarget;
          confirm.disabled = true;
          try {
            const headers = key ? { "x-wish-key": key } : { "x-owner-key": keyFor() };
            await request(`/api/boards/${board.id}/wishes/${month}`, { method: "DELETE", headers });
            if (all[board.id]) delete all[board.id][month];
            save(wishStorageKey, all);
            modal.close();
            await loadBoard();
          } catch (error) {
            const status = $("#modal-status");
            if (status) status.textContent = error.message;
            confirm.disabled = false;
          }
        });
        break;
      }
      case "reply": selectReply(button.dataset.replyId, button.dataset.author); break;
      case "cancel-reply": selectReply(); break;
      case "chimes": openChimes(board); break;
      case "type": showType(board); break;
    }
  } catch (error) {
    button.disabled = false;
    const status = $("#modal-status");
    if (status) status.textContent = error.message;
    else say(error.message);
  }
});

function showInfo() {
  const info = $("#information");
  info.hidden = false;
  const privacy = ["/privacy", "/privacy-policy"].includes(location.pathname);
  if (location.pathname === "/help/manage") {
    showSupportOperator(info);
    return;
  }
  info.innerHTML = privacy
    ? `<div class="section-heading"><p class="eyebrow">MIDNIGHT ORCHARD</p><h1>Privacy</h1></div>
    <p>Boards store your name, chosen time zone, goals and wishes. Anyone with the board link can see its name, goals and wish authors. After the board opens, they can read its wishes.</p>
    <p>Browser storage remembers your private owner key and keys to wishes you wrote. Keep your owner link private. You can delete your board or a wish you wrote using the same browser or owner link, where applicable.</p>
    <p>Guest book notes are public. Reports hide boards from visitors until the board owner restores them. Help requests are visible to the operator and to the sender through the private receipt. You can leave the email field blank.</p>`
    : `<div class="section-heading"><p class="eyebrow">MIDNIGHT ORCHARD</p><h1>Help</h1></div>
    <p>Use My boards to find boards created on this browser. Use your private owner link to open and manage your board on another device.</p>
    <p>Your share link lets friends leave wishes. The owner link can delete your board, so send friends the link from Share board.</p>
    <p>To delete a wish you wrote, open that month on the device you used to leave it and choose Delete my wish.</p>
    <a class="button button-secondary" href="/#questions">More about the ritual</a>
    <section class="section"><div class="section-heading"><h2>Ask for help</h2><p>Keep this browser or save your receipt link to check for a reply.</p></div>
      <form class="form-stack" id="support-form">
        <label>Subject <span class="field-hint">(optional)</span><input name="subject" maxlength="100"></label>
        <label>Your question<textarea name="message" required maxlength="2000" rows="5"></textarea></label>
        <label>Email <span class="field-hint">(optional)</span><input name="email" type="email" maxlength="254" autocomplete="email"></label>
        <button class="button button-primary" type="submit">Send question</button>
        <p class="status" role="status" hidden></p>
      </form>
      <div class="section" id="support-tickets" aria-live="polite"></div>
    </section>`;
  if (privacy) return;
  const receipt = new URLSearchParams(location.hash.slice(1));
  const ticket = receipt.get("ticket");
  const key = receipt.get("key");
  if (ticket && key) {
    save(ticketStorageKey, { ...stored(ticketStorageKey), [ticket]: key });
    history.replaceState(null, "", location.pathname);
  }
  $("#support-form").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    submit(form, async data => {
      const { id, key } = await request("/api/support", { method: "POST", body: {
        message: data.get("message"), subject: data.get("subject").trim() || undefined, email: data.get("email").trim() || undefined
      } });
      save(ticketStorageKey, { ...stored(ticketStorageKey), [id]: key });
      form.reset();
      copyDialog("Question sent", "Keep this receipt link to see any reply.", supportLink(id, key));
      await renderSupportTickets(id, key);
    });
  });
  renderSupportTickets(ticket, key);
}

function supportLink(id, key) {
  return `${location.origin}/help#${new URLSearchParams({ ticket: id, key })}`;
}

async function renderSupportTickets(ticket, key) {
  const entries = stored(ticketStorageKey);
  if (ticket && key) entries[ticket] = key;
  const tickets = await Promise.all(Object.entries(entries).map(async ([id, access]) => {
    try {
      const question = await request(`/api/support/${encodeURIComponent(id)}`, { headers: { "x-support-key": access } });
      return `<article class="guest-note"><h3>${escapeHtml(question.subject)}</h3><p>${escapeHtml(question.message)}</p>
        <p>${question.reply ? `<strong>Reply</strong> · ${escapeHtml(question.reply)}` : "Waiting for a reply."}</p></article>`;
    } catch { return ""; }
  }));
  $("#support-tickets").innerHTML = tickets.some(Boolean) ? `<h2>Your questions</h2>${tickets.join("")}` : "";
}

function showSupportOperator(info) {
  info.innerHTML = `<div class="section-heading"><h1>Support inbox</h1></div>
    <form class="form-stack" id="support-login">
      <label>Operator key<input name="key" type="password" required autocomplete="off"></label>
      <button class="button button-primary" type="submit">Open inbox</button>
      <p class="status" role="status" hidden></p>
    </form><div class="section" id="support-inbox"></div>`;
  $("#support-login").addEventListener("submit", event => {
    event.preventDefault();
    const form = event.currentTarget;
    submit(form, async data => {
      const headers = { Authorization: `Bearer ${data.get("key")}` };
      const { tickets } = await request("/api/support/admin", { headers });
      form.reset();
      const inbox = $("#support-inbox");
      inbox.innerHTML = tickets.length ? tickets.map(ticket => `<article class="guest-note">
        <h2>${escapeHtml(ticket.subject)}</h2><p>${escapeHtml(ticket.message)}</p>
        ${ticket.email ? `<p>Contact: ${escapeHtml(ticket.email)}</p>` : ""}
        <form class="form-stack" data-ticket="${escapeHtml(ticket.id)}">
          <label>Reply<textarea name="reply" rows="4" maxlength="2000" required>${escapeHtml(ticket.reply)}</textarea></label>
          <button class="button button-secondary" type="submit">Save reply</button>
          <p class="status" role="status" hidden></p>
        </form></article>`).join("") : "<p>No questions yet.</p>";
      inbox.querySelectorAll("form").forEach(replyForm => {
        replyForm.addEventListener("submit", event => {
          event.preventDefault();
          submit(replyForm, async values => {
            await request(`/api/support/admin/${encodeURIComponent(replyForm.dataset.ticket)}`, {
              method: "PATCH", headers, body: { reply: values.get("reply") }
            });
            formStatus(replyForm, "Reply saved.");
          });
        });
      });
    });
  });
}

if (boardId) {
  $("#workspace").hidden = false;
  view.innerHTML = "<p>Opening the orchard…</p>";
  loadBoard().catch(error => {
    view.innerHTML = `<h1>This board couldn't open</h1><p>${escapeHtml(error.message)}</p><a class="button button-secondary" href="/">Back to the orchard</a>`;
  });
  setInterval(tickCountdown, 1000);
  setInterval(() => {
    if (!document.hidden && !modal.open && board) loadBoard().catch(() => {});
  }, 25000);
} else if (["/help", "/help/manage", "/support", "/privacy", "/privacy-policy"].includes(location.pathname)) {
  showInfo();
} else {
  $("#landing").hidden = false;
  loadComments();
}

