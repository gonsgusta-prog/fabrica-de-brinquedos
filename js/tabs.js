'use strict';

/* Only one open instance may write the save. The owner key in localStorage is the authority. */
window.TabGuard = (function () {
  const OWNER_KEY = 'toy-factory-owner-v1';
  const MESSAGE_KEY = 'toy-factory-tab-msg-v1';
  const RELEASE_TIMEOUT_MS = 600;
  const id = Date.now() + '-' + Math.random().toString(36).slice(2, 8);
  let channel = null;
  let active = false;
  let paused = false;
  let hooks = {};
  let onReleased = null;

  function readOwner() {
    try { return localStorage.getItem(OWNER_KEY); } catch (error) { return null; }
  }
  function writeOwner(value) {
    try { localStorage.setItem(OWNER_KEY, value); } catch (error) { /* storage unavailable */ }
  }
  function send(type) {
    const message = { type: type, from: id, nonce: Math.random() };
    if (channel) channel.postMessage(message);
    else {
      try { localStorage.setItem(MESSAGE_KEY, JSON.stringify(message)); } catch (error) { /* storage unavailable */ }
    }
  }
  function canWrite() {
    return active && !paused && readOwner() === id;
  }
  function pause() {
    if (paused) return;
    paused = true;
    active = false;
    hooks.pause();
  }
  // Returns false (and pauses) when another tab has taken over.
  function check() {
    if (active && readOwner() !== id && readOwner() !== null) pause();
    return !paused;
  }
  function receive(message) {
    if (!message || message.from === id) return;
    if (message.type === 'request' && canWrite()) {
      hooks.flush();
      pause();
      send('released');
    } else if (message.type === 'released' && onReleased) {
      onReleased();
    } else if (message.type === 'claimed') {
      check();
    }
  }

  if (typeof window.BroadcastChannel === 'function') {
    channel = new BroadcastChannel('toy-factory-tabs');
    channel.onmessage = function (event) { receive(event.data); };
  } else {
    window.addEventListener('storage', function (event) {
      if (event.key !== MESSAGE_KEY || !event.newValue) return;
      try { receive(JSON.parse(event.newValue)); } catch (error) { /* ignore */ }
    });
  }

  // Asks the current owner to save and stop before this tab loads the save.
  function claim(callbacks, start) {
    hooks = callbacks;
    let done = false;
    const take = function () {
      if (done) return;
      done = true;
      onReleased = null;
      writeOwner(id);
      active = true;
      send('claimed');
      start();
      window.addEventListener('pagehide', function () {
        if (canWrite()) writeOwner(id + '|closed');
      });
    };
    const owner = readOwner();
    if (!owner || owner.endsWith('|closed')) { take(); return; }
    onReleased = take;
    send('request');
    setTimeout(take, RELEASE_TIMEOUT_MS);
  }

  window.addEventListener('pageshow', function (event) {
    if (event.persisted) window.location.reload();
  });

  return { claim: claim, canWrite: canWrite, check: check, isPaused: function () { return paused; } };
}());
