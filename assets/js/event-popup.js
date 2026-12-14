(() => {
  const popup = document.getElementById('event-popup');
  if (!popup || typeof popup.showModal !== 'function') return;
  popup.querySelector('.event-popup-close').addEventListener('click', () => popup.close());
  popup.addEventListener('click', e => { if (e.target === popup) { const r = popup.getBoundingClientRect(); if(e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) popup.close(); } });
  popup.showModal();
})();

// Fetch the actual PDF and trigger a browser download, with a direct-link fallback.
document.querySelectorAll('[data-event-download]').forEach(link => {
  link.addEventListener('click', async event => {
    if (location.protocol === 'file:') return;
    event.preventDefault();
    if (link.dataset.busy) return;
    link.dataset.busy = '1';
    link.textContent = 'Downloading PDF…';
    link.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch(link.href);
      if (!response.ok) throw new Error('PDF unavailable');
      const blob = await response.blob();
      if (await blob.slice(0, 5).text() !== '%PDF-') throw new Error('Invalid PDF response');
      const url = URL.createObjectURL(new Blob([blob], {type:'application/pdf'}));
      const a = document.createElement('a');
      a.href = url; a.download = 'TMICA-Deck-2026.pdf';
      (document.getElementById('event-popup')?.open ? document.getElementById('event-popup') : document.body).appendChild(a);
      a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (error) {
      window.location.assign(link.href);
    } finally {
      delete link.dataset.busy; link.removeAttribute('aria-busy'); link.textContent = 'Download PDF';
    }
  });
});
