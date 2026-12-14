// Apariencia nueva (usa la rejilla y los formularios de Bootstrap). No cambia el funcionamiento.
(function () {
  const ico = n => `<img class="ico" alt="" src="/img/iconos/${n}.svg">`;
  const foto = p => {
    if (p.c === 'Impresiones') return '/img/impresiones.jpg';
    if (p.c.startsWith('Letreros')) return p.id === 'c' ? '/img/fachada.jpg' : '/img/letreros.jpg';
    return `/img/neon-${[...p.id].reduce((a, x) => a + x.charCodeAt(0), 0) % 4 + 1}.svg`;
  };

  // Tarjeta de producto (catálogo)
  card = p => `<article class="card h-100"><img class="miniatura" src="${foto(p)}" alt="Imagen referencial de ${p.n}">
    <h3 class="h5">${p.n}</h3><p class="mu">${p.d}</p><p class="precio">${p.r ? money(p.r) + ' por m²' : 'A cotizar'}</p>
    <div class="row"><button class="btn p sm" onclick="quote('${p.id}')">Cotizar</button><button class="btn o sm" onclick="go('product','${p.id}')">Ver producto</button></div></article>`;

  const categoria = (c, img, texto) => `<div class="col-12 col-md-4"><article class="foto">
    <img class="fondo" src="${img}" alt=""><div>${ico(c.startsWith('Imp') ? 'impresiones' : c.startsWith('Let') ? 'letreros' : 'neon')}
    <h3 class="h4 mb-1">${c}</h3><p class="mb-2">${texto}</p><button class="btn am sm" onclick="nav1('${c}')">Ver productos</button></div></article></div>`;

  V.home = () => `<section class="portada"><div class="container px-4"><span class="sobre">MARKETING INDUSTRIAL</span>
      <h1 class="display-3 my-3">Publicidad que destaca de día y de noche.</h1>
      <p class="fs-5">Impresiones, letreros y neón LED hechos a tu medida.</p>
      <div class="row"><button class="btn p" onclick="quote()">Cotizar ahora</button><button class="btn w" onclick="go('catalog')">Ver productos</button></div></div></section>
    <h2 class="titulo mt-5 mb-4">Lo que hacemos</h2><div class="row bs g-4">
      ${categoria('Impresiones', '/img/impresiones.jpg', 'Banner, lona, vinil y más')}
      ${categoria('Letreros y estructuras', '/img/letreros.jpg', 'Bastidores y cajones de luz')}
      ${categoria('Neón LED', '/img/neon-3.svg', 'Tu marca encendida')}</div>
    <h2 class="titulo mt-5 mb-4">Tu marca en todas partes</h2><div class="row bs g-4">
      <div class="col-12 col-lg-8"><div class="foto"><img class="fondo" src="/img/vehicular.jpg" alt="Camioneta rotulada y stand"><div><h3>Rotulado y stands</h3><span class="precio">Imagen referencial</span></div></div></div>
      <div class="col-12 col-lg-4"><div class="foto"><img class="fondo" src="/img/carteles.jpg" alt="Roll screen y cartel"><div><h3>Roll screen y carteles</h3><span class="precio">Imagen referencial</span></div></div></div></div>
    <div class="llamada mt-5 row bs align-items-center g-3"><div class="col-md-9"><h2>¿Tienes una idea? La hacemos realidad.</h2><p class="mb-0">Cotiza en línea y sigue tu pedido.</p></div>
      <div class="col-md-3 text-md-end"><button class="btn am" onclick="quote()">Cotizar ahora</button></div></div>`;

  const producto = V.product;
  V.product = () => {
    const p = pf(S.arg);
    return producto().replace(/<div class="ph" id="gal"[\s\S]*?Imagen de referencia ilustrativa\.<\/p>/,
      `<img class="grande" src="${foto(p)}" alt="Imagen referencial de ${p.n}"><p class="mu">Imagen referencial.</p>`);
  };

  const acceso = V.login;
  V.login = () => acceso()
    .replace('<div class="card" style="max-width:440px;margin:auto">', '<div class="card p-4" style="max-width:460px;margin:auto;border-color:var(--m)"><img src="/img/logo.jpg" alt="Dolphin Graphic" class="d-block mx-auto mb-3" style="width:220px">')
    .replace(/<input /g, '<input class="form-control" ');

  const contacto = V.contact;
  V.contact = () => contacto().replace('📞 ', 'Teléfono: ').replace('📍 ', 'Dirección: ');

  // Menú con los íconos propios
  const opciones = window.items;
  window.items = () => opciones().map(([t, h, a]) => [t.replace('🛒', ico('carrito')).replace(/^Mi cuenta$/, ico('cuenta') + ' Mi cuenta'), h, a]);

  const dibujar = window.render;
  window.render = () => {
    dibujar();
    $('#foot').innerHTML = `<div class="container"><div class="row bs g-4">
      <div class="col-md-4"><img src="/img/logo.jpg" alt="Dolphin Graphic" style="width:180px"><p class="mt-2">Marketing Industrial.<br>Impresión y publicidad para todo el Perú.</p></div>
      <div class="col-md-4"><b>Contacto</b><p class="precio mb-1">934 628 500 · 992 065 542</p><p>Jr. Apurimac #1319<br>@dolphin.graphic.mi</p></div>
      <div class="col-md-4"><b>Navegación</b><p>${[['catalog', 'Productos'], ['quote', 'Cotizar'], ['track', 'Seguimiento'], ['contact', 'Contacto']].map(([a, b]) => `<a href="#" onclick="go('${a}');return false">${b}</a>`).join(' · ')}</p></div>
      </div><p class="text-center mb-0">© 2026 Dolphin Graphic</p></div>`;
  };

  document.body.insertAdjacentHTML('beforeend',
    `<a id="wa" href="https://wa.me/51934628500" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${'<img alt="" src="/img/iconos/chat.svg">'}<span>Escríbenos</span></a>`);
})();
