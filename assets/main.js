if (location.protocol === 'file:') {
  for (const link of document.links) {
    if (link.pathname.endsWith('/')) link.pathname += 'index.html';
  }
}

const announcement = document.getElementById('obavjestenje');
const dismiss = announcement.querySelector('button');
dismiss.addEventListener('click', () => {
  announcement.hidden = true;
  document.querySelector('header a').focus({ preventScroll: true });
});
dismiss.hidden = false;
