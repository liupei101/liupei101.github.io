(() => {
  const map = document.getElementById('visitor-map');
  const readout = document.getElementById('map-readout');
  const regions = document.getElementById('visitor-regions');
  const counts = new Map();
  readout.textContent = 'Loading visitor map…';

  function describe(country, count) {
    return country + ' · ' + count.toLocaleString('en') + (count === 1 ? ' visit' : ' visits');
  }

  // The widget inserts an SVG asynchronously. Its country titles use dots as thousands separators.
  function populate() {
    const countries = map.querySelectorAll('path[data-c] title');
    if (!countries.length) return;
    observer.disconnect();
    clearTimeout(timeout);

    countries.forEach(title => {
      const [name, value] = title.textContent.split(':');
      counts.set(title.parentNode, { name, count: value ? Number(value.replace(/\D/g, '')) : 0 });
    });

    const rows = Array.from(counts.values()).filter(row => row.count > 0);
    if (!rows.length) {
      readout.textContent = 'No locations recorded yet.';
      return;
    }

    const list = regions.querySelector('ol');
    rows.sort((a, b) => b.count - a.count).forEach(row => {
      const item = document.createElement('li');
      item.textContent = describe(row.name, row.count);
      list.appendChild(item);
    });
    regions.hidden = false;
    readout.textContent = 'Select a country or region to see its visit count.';
  }

  function showCountry(event) {
    const row = counts.get(event.target);
    if (row) readout.textContent = describe(row.name, row.count);
  }

  const observer = new MutationObserver(populate);
  const timeout = setTimeout(() => {
    readout.textContent = 'Map unavailable. Use the detailed statistics link below.';
  }, 10000);
  map.addEventListener('pointerover', showCountry);
  map.addEventListener('click', showCountry);
  observer.observe(map, { childList: true, subtree: true });
  populate();
})();
