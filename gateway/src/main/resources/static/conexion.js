// Conecta el diseño del prototipo con los microservicios (a través del gateway).
(function () {
  const SESION = 'dolphin-sesion';
  let token = null, pendiente = null;

  async function api(url, metodo, datos) {
    const o = { method: metodo || 'GET', headers: {} };
    if (datos) { o.headers['Content-Type'] = 'application/json'; o.body = JSON.stringify(datos); }
    if (token) o.headers.Authorization = 'Bearer ' + token;
    const r = await fetch(url, o);
    const cuerpo = await r.json().catch(() => ({}));
    if (r.status === 401 && token) { cerrar(); throw new Error('Tu sesión venció. Vuelve a ingresar.'); }
    if (!r.ok) throw new Error(cuerpo.mensaje || 'No se pudo completar (error ' + r.status + '). Espera unos segundos e intenta de nuevo.');
    return cuerpo;
  }
  const fallo = e => toast(esc(e.message), 1);

  function guardar() {
    try { token ? sessionStorage.setItem(SESION, JSON.stringify({ token, user: S.user })) : sessionStorage.removeItem(SESION); } catch (e) {}
  }
  function cerrar() {
    token = null; pendiente = null; S.user = null; O.length = 0; S.cart = [];
    S.q = { step: 1, err: {}, d: dq() };
    S.lt = 'in'; guardar(); go('login');
  }

  const icono = c => `<img class="ico" alt="" src="/img/iconos/${c.startsWith('Imp') ? 'impresiones' : c.startsWith('Let') ? 'letreros' : 'neon'}.svg">`;

  // ---------- Catálogo (público) ----------
  async function cargarCatalogo() {
    const [cats, prods] = await Promise.all([api('/api/catalogo/categorias'), api('/api/catalogo/productos')]);
    CATS.splice(0, CATS.length, ...cats.map(c => [c.nombre, icono(c.nombre), c.descripcion]));
    P.splice(0, P.length, ...prods.map(p => ({ ...JSON.parse(p.detalle), id: p.id, n: p.nombre, c: p.categoria, r: Number(p.tarifa), e: icono(p.categoria) })));
  }

  // ---------- Pedidos ----------
  function aVista(p) {
    const cot = p.tipo === 'COTIZACION';
    return {
      dbId: p.id, id: (cot ? 'COT-' : 'PED-') + p.id, type: cot ? 'cot' : 'ped',
      p: p.detalles.map(d => d.cantidad + ' × ' + d.nombre).join(', '),
      cl: S.user.role === 'admin' ? p.cliente + ' (' + p.correo + ')' : S.user.name,
      date: p.fecha, amt: Number(p.total), st: p.estado, qs: p.estadoCotizacion, ds: 'Pendiente de diseño',
      ag: p.agencia || '', guia: p.guia || '', rev: [], extra: p
    };
  }
  async function cargarPedidos() {
    if (!S.user) return;
    const lista = await api(S.user.role === 'admin' ? '/api/admin/pedidos' : '/api/pedidos/mios');
    O.splice(0, O.length, ...lista.map(aVista));
  }
  const refrescar = () => cargarPedidos().then(() => render()).catch(fallo);

  // ---------- Sesión ----------
  async function entrar(u, t) {
    token = t;
    S.user = { role: u.rol === 'ADMIN' ? 'admin' : 'client', name: u.nombre, mail: u.correo };
    guardar();
    try { await cargarPedidos(); } catch (e) { fallo(e); }
    const destino = pendiente; pendiente = null;
    if (destino && S.user.role === 'client') go(destino); else acct();
  }

  V.login = () => `<div class="card" style="max-width:440px;margin:auto">
    <div class="row"><button class="btn ${S.lt === 'in' ? 'p' : 'o'} sm" onclick="S.lt='in';render()">Iniciar sesión</button>
    <button class="btn ${S.lt === 'reg' ? 'p' : 'o'} sm" onclick="S.lt='reg';render()">Registrarme</button></div>
    ${pendiente ? '<p><span class="b y">Falta un paso</span> Ingresa a tu cuenta para terminar. No pierdes lo que elegiste.</p>' : ''}
    <form onsubmit="event.preventDefault();${S.lt === 'in' ? 'doLogin()' : 'doReg()'}">
    ${S.lt === 'reg' ? '<label>Nombre completo<input id="ln" maxlength="80" required></label>' : ''}
    <label>Correo<input id="le" type="email" autocomplete="username" required></label>
    <label>Contraseña${S.lt === 'reg' ? ' (mínimo 8 caracteres)' : ''}<input id="lp" type="password" required></label>
    ${S.lt === 'reg' ? '<label>Repetir contraseña<input id="lp2" type="password" required></label>' : ''}
    <p class="er" id="ler" role="alert"></p>
    <button class="btn p" type="submit">${S.lt === 'in' ? 'Ingresar' : 'Crear cuenta'}</button></form></div>`;

  window.doLogin = async () => {
    try {
      const r = await api('/api/auth/login', 'POST', { correo: $('#le').value.trim(), clave: $('#lp').value });
      await entrar(r.usuario, r.token);
    } catch (e) { if ($('#ler')) $('#ler').textContent = e.message; }
  };
  window.doReg = async () => {
    const correo = $('#le').value.trim(), clave = $('#lp').value;
    if (clave !== $('#lp2').value) return $('#ler').textContent = 'Las contraseñas no coinciden.';
    try {
      await api('/api/auth/registro', 'POST', { nombre: $('#ln').value.trim(), correo, clave });
      const r = await api('/api/auth/login', 'POST', { correo, clave });
      toast('Cuenta creada');
      await entrar(r.usuario, r.token);
    } catch (e) { if ($('#ler')) $('#ler').textContent = e.message; }
  };
  window.logout = () => { cerrar(); go('home'); };

  // Para confirmar un pedido hay que tener sesión
  const irOriginal = window.go;
  window.go = (v, a) => {
    if (v === 'checkout' && !S.user) { pendiente = 'checkout'; v = 'login'; }
    irOriginal(v, a);
    if (S.user && ['client', 'admin', 'track'].includes(v)) refrescar();
  };

  // ---------- Carrito ----------
  const carrito = V.cart;
  V.cart = () => carrito().replace(' (demo)', '').replace('Datos de demostración', 'Precio referencial');
  V.checkout = () => `<h1>Confirmar pedido</h1><div class="card">
    <p><b>${S.cart.length} producto(s) · Total referencial: ${money(S.cart.reduce((a, i) => a + est(i), 0))}</b></p>
    <p class="mu">No se realiza ningún cobro en línea. El pedido queda registrado para que el equipo lo revise.</p>
    <button class="btn p" onclick="placeOrder()">Confirmar pedido</button>
    <button class="btn o" onclick="go('cart')">Volver al carrito</button></div>`;

  let enviando = false;
  async function enviar(datos, alTerminar) {
    if (enviando) return;
    enviando = true;
    try {
      const p = await api('/api/pedidos', 'POST', datos);
      S.done = (p.tipo === 'COTIZACION' ? 'COT-' : 'PED-') + p.id;
      S.doneTipo = p.tipo;
      alTerminar();
      await cargarPedidos().catch(() => {});
      go('qdone');
    } catch (e) { fallo(e); } finally { enviando = false; }
  }

  window.placeOrder = () => {
    if (!S.user) return go('checkout');
    if (!S.cart.length) return go('cart');
    enviar({ tipo: 'PEDIDO', items: S.cart.map(i => ({ productoId: i.prod, ancho: i.w, alto: i.h, unidad: i.u, cantidad: i.qty })) },
      () => { S.cart = []; });
  };

  V.qdone = () => {
    const cot = S.doneTipo === 'COTIZACION';
    return `<div class="card"><h1>${cot ? 'Cotización enviada' : 'Pedido registrado'}</h1>
      <p>Tu código es <b style="color:var(--c)">${esc(S.done)}</b></p>
      <div class="row"><button class="btn p" onclick="S.tab='${cot ? 'cot' : 'ped'}';acct()">Ver en mi cuenta</button>
      <button class="btn o" onclick="go('home')">Volver al inicio</button></div></div>`;
  };

  // ---------- Cotización ----------
  const siguiente = window.next;
  window.next = () => {
    const q = S.q;
    if (q.step < 6) return siguiente();
    if (!S.user) { pendiente = 'quote'; return go('login'); }
    const d = q.d, p = pf(d.prod);
    if (!p) { q.step = 1; return render(); }
    const opciones = p.f.filter(g => d.v[g[0]]).map(g => g[1] + ': ' + d.v[g[0]]).join(' | ');
    const archivos = d.files.map(f => f.n).join(', ');
    enviar({
      tipo: 'COTIZACION', entrega: d.mod, agencia: d.ag,
      direccion: [d.dir, d.dist, d.prov, d.dep].filter(Boolean).join(', '),
      contacto: [d.name, d.co, d.mail, d.tel].filter(Boolean).join(' · '),
      observaciones: [d.obs, d.eobs, archivos && 'Archivos indicados (no se suben todavía): ' + archivos].filter(Boolean).join(' | '),
      items: [{ productoId: p.id, ancho: d.w, alto: d.h, unidad: d.u, cantidad: p.q ? +d.qty : 1, opciones }]
    }, () => { S.q = { step: 1, err: {}, d: dq() }; S.fe = ''; });
  };
  const resumen = window.sumHtml;
  window.sumHtml = () => resumen().replace('Importes de demostración', 'Importes referenciales').replaceAll(' (demo)', '').replace('(tarifa demo)', '(referencial)');

  // ---------- Panel del cliente, detalle y seguimiento ----------
  const panel = V.client;
  V.client = () => panel()
    .replace(/<input id="p([ctd])"/g, '<input disabled id="p$1"')
    .replace(/<button class="btn p" onclick="toast\('Perfil guardado[^>]*>Guardar<\/button>/, '');

  const datosExtra = o => {
    const x = o.extra;
    return `<ul>${x.detalles.map(d => `<li>${d.cantidad} × ${esc(d.nombre)}${d.ancho ? ` · ${d.ancho}×${d.alto} ${esc(d.unidad)}` : ''}${d.opciones ? `<br><span class="mu">${esc(d.opciones)}</span>` : ''}</li>`).join('')}</ul>
      ${x.entrega ? `<p>Entrega: ${esc(x.entrega)} ${esc(o.ag)}<br><span class="mu">${esc(x.direccion)}</span></p>` : ''}
      ${x.contacto ? `<p>Contacto: ${esc(x.contacto)}</p>` : ''}
      ${x.observaciones ? `<p class="mu">${esc(x.observaciones)}</p>` : ''}`;
  };
  V.order = () => {
    const o = O.find(x => x.id === S.arg);
    if (!o) return '<div class="card">No se encontró el registro.</div>';
    return `<button class="btn o sm" onclick="go('client')">← Mi panel</button><div class="card" style="margin-top:12px">
      <h2 style="margin:0">${o.id}</h2><p>${o.date} · ${bd(o.type === 'cot' ? o.qs : o.st)} · ${mo(o.amt)}</p>
      ${o.type === 'ped' ? prog(o.st) : ''}${datosExtra(o)}</div>`;
  };
  V.track = () => S.user
    ? `<h1>Seguimiento de pedidos</h1><div class="card"><label>Código de pedido<input id="tc" value="${esc(S.tc || '')}" placeholder="Ej.: PED-1"></label><button class="btn p" onclick="S.tc=$('#tc').value.trim();render()">Consultar</button></div>${S.tc ? trk() : ''}`
    : `<h1>Seguimiento de pedidos</h1><div class="card">Para ver el estado de tus pedidos, <button class="btn p sm" onclick="go('login')">inicia sesión</button></div>`;
  window.trk = () => {
    const o = O.find(x => x.id.toLowerCase() === S.tc.toLowerCase());
    if (!o) return `<div class="card" style="margin-top:12px"><p class="er" role="alert">No encontramos “${esc(S.tc)}” en tus registros.</p></div>`;
    return `<div class="card" style="margin-top:12px"><h3>${o.id} · ${esc(o.p)}</h3>${prog(o.st)}<p>Estado: ${bd(o.st)}</p>${o.ag ? `<p>Transportista: ${esc(o.ag)}${o.guia ? ' · Guía: ' + esc(o.guia) : ''}</p>` : ''}</div>`;
  };

  // ---------- Administrador ----------
  V.admin = () => {
    const T = ['Dashboard', 'Pedidos', 'Cotizaciones', 'Clientes', 'Catálogo', 'Tarifas', 'Producción', 'Envíos', 'Reportes'];
    if (!T.includes(S.adm)) S.adm = 'Dashboard';
    return `<h1>Panel administrativo</h1><div class="adm"><aside>${T.map(t => `<button class="btn ${S.adm === t ? 'p' : 'o'} sm" onclick="S.adm='${t}';render()">${t}</button>`).join('')}<button class="btn dg sm" onclick="logout()">Salir</button></aside><section>${A[S.adm]()}</section></div>`;
  };
  const tablero = A.Dashboard;
  A.Dashboard = () => tablero().replace('<span class="b y">Datos de demostración</span>', '');
  A.Clientes = () => tb(['Cliente', 'Registros'], 'cn', [...new Set(O.map(o => o.cl))].map(c => `<tr><td>${esc(c)}</td><td>${O.filter(o => o.cl === c).length}</td></tr>`).join('') || none(2));
  A.Diseños = () => '';

  window.om = id => {
    const o = O.find(x => x.id === id), c = o.type === 'cot';
    modal(`<h3>${o.id}</h3><p>${esc(o.cl)}</p>${datosExtra(o)}
      <label>Estado<select id="ms">${(c ? ['Pendiente', 'Aprobada', 'Rechazada'] : ST).map(s => `<option ${s === (c ? o.qs : o.st) ? 'selected' : ''}>${s}</option>`).join('')}</select></label>
      <label>Importe (S/)<input id="ma" type="number" min="0" value="${o.amt}"></label>
      <button class="btn p" onclick="saveO('${o.id}')">Guardar cambios</button>`);
  };
  async function cambiar(id, cambios) {
    try {
      await api('/api/admin/pedidos/' + O.find(x => x.id === id).dbId, 'PUT', cambios);
      await cargarPedidos();
      cm(); render(); toast('Registro actualizado');
    } catch (e) { fallo(e); }
  }
  window.saveO = id => {
    const o = O.find(x => x.id === id), v = $('#ms').value;
    cambiar(id, { [o.type === 'cot' ? 'estadoCotizacion' : 'estado']: v, total: +$('#ma').value });
  };
  window.adv = id => cambiar(id, { estado: ST[ST.indexOf(O.find(x => x.id === id).st) + 1] });
  window.ent = id => cambiar(id, { estado: 'Entregado' });
  window.desp = id => {
    modal(`<h3>Despachar ${id}</h3><label>Número de guía (opcional)<input id="ng" maxlength="40"></label><button class="btn p" onclick="despachar('${id}')">Marcar como enviado</button>`);
  };
  window.despachar = id => cambiar(id, { estado: 'Enviado', guia: $('#ng').value.trim() });

  window.editP = id => {
    const p = pf(id);
    modal(`<h3>${esc(p.n)}</h3><label>Tarifa (S/ por m²)<input id="pr" type="number" min="0" value="${p.r}"></label><button class="btn p" onclick="guardarTarifa('${id}')">Guardar</button>`);
  };
  window.guardarTarifa = async id => {
    try {
      await api('/api/admin/catalogo/productos/' + id, 'PUT', { tarifa: +$('#pr').value });
      await cargarCatalogo(); cm(); render(); toast('Tarifa actualizada');
    } catch (e) { fallo(e); }
  };

  // ---------- Inicio ----------
  async function iniciar() {
    O.length = 0; // se quitan los pedidos ficticios del prototipo
    try {
      const s = JSON.parse(sessionStorage.getItem(SESION));
      if (s) { token = s.token; S.user = s.user; }
    } catch (e) {}
    try { await cargarCatalogo(); } catch (e) { fallo(new Error('El catálogo aún no responde. Recarga en unos segundos.')); }
    try { await cargarPedidos(); } catch (e) { fallo(e); }
    render();
  }
  iniciar();
})();
