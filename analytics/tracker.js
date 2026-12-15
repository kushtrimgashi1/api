(() => {
  const path = window.location.pathname;
  if (path.startsWith('/analytics') || path.startsWith('/api/')) return;

  const send = () => {
    const body = JSON.stringify({
      path: window.location.pathname,
      referrer: document.referrer
    });
    if (navigator.sendBeacon) {
      const queued = navigator.sendBeacon('/analytics/api/collect', new Blob([body], { type: 'application/json' }));
      if (queued) return;
    }
    fetch('/analytics/api/collect', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body,
      keepalive: true,
      credentials: 'same-origin'
    }).catch(() => {});
  };

  send();
})();
