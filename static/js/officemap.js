// Home page: live map with a red pin at every MCCIA office (data comes from the Office table via #office-data).
// Each pin opens a popup with the address and links to Google Maps directions and the virtual tour.
(function () {
  var el = document.getElementById('office-map'), raw = document.getElementById('office-data');
  if (!el || !raw) return;
  var offices = JSON.parse(raw.textContent);
  if (!offices.length) return;
  var esc = function (t) { var d = document.createElement('div'); d.textContent = t; return d.innerHTML; };
  var info = function (o) {
    return '<strong>' + esc(o.name) + '</strong><br>' + esc(o.address) +
      '<div class="om-links"><a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=' + o.lat + ',' + o.lng + '">Open in Google Maps</a>' +
      (o.tour ? ' <a href="/virtual-tour/' + encodeURIComponent(o.slug) + '/">Virtual tour</a>' : '') + '</div>';
  };

  // Google Maps (when GOOGLE_MAPS_API_KEY is set): standard red pins, one per office.
  if (el.dataset.gmapsKey) {
    window.initOfficeMap = function () {
      var map = new google.maps.Map(el, { center: { lat: 18.55, lng: 73.85 }, zoom: 9, mapTypeControl: false, streetViewControl: false, gestureHandling: 'cooperative' });
      var bounds = new google.maps.LatLngBounds(), win = new google.maps.InfoWindow();
      offices.forEach(function (o) {
        var m = new google.maps.Marker({ position: { lat: o.lat, lng: o.lng }, map: map, title: o.name, icon: o.img ? { url: o.img, scaledSize: new google.maps.Size(44, 44) } : undefined });
        bounds.extend(m.getPosition());
        m.addListener('click', function () { win.setContent('<div class="om-iw">' + info(o) + '</div>'); win.open(map, m); });
      });
      map.fitBounds(bounds, 40);
      google.maps.event.addListenerOnce(map, 'idle', function () { if (map.getZoom() > 13) map.setZoom(13); });
    };
    var sc = document.createElement('script');
    sc.src = 'https://maps.googleapis.com/maps/api/js?key=' + encodeURIComponent(el.dataset.gmapsKey) + '&callback=initOfficeMap';
    sc.async = true; document.head.appendChild(sc);
    return;
  }

  // Fallback without a key: OpenStreetMap with red pins.
  if (typeof L === 'undefined') return;
  var map = L.map(el, { scrollWheelZoom: false }).setView([18.55, 73.85], 9);
  // Primary tiles: OpenStreetMap. If its servers refuse us (blocked / rate limited), switch once to CARTO's free basemap.
  var osm = L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, referrerPolicy: 'origin', attribution: '&copy; OpenStreetMap contributors' }).addTo(map);
  var errs = 0, swapped = false;
  osm.on('tileerror', function () {
    if (swapped || ++errs < 3) return;
    swapped = true; map.removeLayer(osm);
    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', { maxZoom: 19, subdomains: 'abcd', referrerPolicy: 'origin',
      attribution: '&copy; OpenStreetMap contributors &copy; CARTO' }).addTo(map);
  });
  // One pin per office, showing that office's own photo/logo in a round badge on a red pointer.
  var pinFor = function (o) {
    var inner = o.img ? '<img src="' + esc(o.img) + '" alt="">' : '<b>' + esc(o.name.charAt(0)) + '</b>';
    return L.divIcon({ className: 'om-pin', html: '<span class="om-badge">' + inner + '</span>', iconSize: [46, 56], iconAnchor: [23, 56], popupAnchor: [0, -52], tooltipAnchor: [0, -50] });
  };
  var pts = [];
  offices.forEach(function (o) {
    var ll = [o.lat, o.lng]; pts.push(ll);
    var html = info(o);
    L.marker(ll, { icon: pinFor(o), title: o.name, keyboard: true }).addTo(map).bindPopup(html).bindTooltip(esc(o.name), { direction: 'top', offset: [0, -2] });
  });
  map.fitBounds(pts, { padding: [40, 40], maxZoom: 13 });
  el.addEventListener('click', function () { map.scrollWheelZoom.enable(); }, { once: true });
})();
