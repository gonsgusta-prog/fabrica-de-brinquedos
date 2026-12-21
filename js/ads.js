'use strict';
(function () {
  const TF = (window.ToyFactory = window.ToyFactory || {});
  const bridge = window.AndroidAPI;
  const available = Boolean(bridge && typeof bridge.adsShowRewarded === 'function');
  const listeners = [];
  let ready = false;
  let pending = null;

  function notify() { listeners.forEach(function (listener) { listener(); }); }
  function load() { if (available) bridge.adsLoadRewarded(); }
  function on(name, handler) {
    window.addEventListener(name, function (event) {
      const type = event.detail && event.detail.type;
      if (name !== 'rewardEarned' && type && type !== 'rewarded') return;
      handler();
    });
  }

  on('adLoaded', function () { ready = true; notify(); });
  on('adFailedToLoad', function () { ready = false; notify(); setTimeout(load, 60000); });
  on('adFailedToShow', function () { pending = null; ready = false; notify(); load(); });
  on('adDismissed', function () { ready = false; notify(); load(); });
  on('rewardEarned', function () {
    const grant = pending;
    pending = null;
    if (grant) grant();
  });

  TF.ads = {
    isSupported: function () { return available; },
    isReady: function () { return available && ready; },
    onChange: function (listener) { listeners.push(listener); },
    show: function (grant) {
      if (!available || !ready) return;
      pending = grant;
      ready = false;
      notify();
      bridge.adsShowRewarded();
    },
    needsPrivacyButton: function () {
      return available && typeof bridge.adsIsPrivacyOptionsRequired === 'function' && bridge.adsIsPrivacyOptionsRequired();
    },
    showPrivacyOptions: function () { bridge.adsShowPrivacyOptionsForm(); }
  };
  load();
  if (available && typeof bridge.isRewardedAdLoaded === 'function') {
    setInterval(function () {
      const loaded = Boolean(bridge.isRewardedAdLoaded());
      if (loaded !== ready && !pending) { ready = loaded; notify(); }
    }, 3000);
  }
})();
