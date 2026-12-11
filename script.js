document.addEventListener('DOMContentLoaded', () => {
  // Base de datos inicial de talleres distritales
  const talleresDB = [
    {
      id: 1,
      nombre: 'CicloAndes Taller',
      categoria: 'Bicicletas',
      distrito: 'Miraflores • Av. Larco 840',
      atencionHoy: true,
      servicioPrincipal: 'Calibración de frenos y transmisión',
      precioBase: 35,
      tiempoEntrega: 'En el día (2 horas)',
      garantia: '3 meses',
      calificacion: '4.9 ★',
      descripcion: 'Especialistas en mantenimiento preventivo, centrado de aros y ajuste de frenos mecánicos e hidráulicos.'
    },
    {
      id: 2,
      nombre: 'ElectroFix Lima',
      categoria: 'Electrodomésticos',
      distrito: 'Surco • Jr. Monterrey 215',
      atencionHoy: true,
      servicioPrincipal: 'Reparación de licuadoras, microondas y planchas',
      precioBase: 45,
      tiempoEntrega: '24 horas',
      garantia: '6 meses',
      calificacion: '4.8 ★',
      descripcion: 'Diagnóstico eléctrico inmediato y repuestos originales para pequeños electrodomésticos del hogar.'
    },
    {
      id: 3,
      nombre: 'Puntada Fina Textil',
      categoria: 'Prendas',
      distrito: 'San Borja • Av. Aviación 2710',
      atencionHoy: false,
      servicioPrincipal: 'Cambio de cierres, zurcido invisible y bastas',
      precioBase: 20,
      tiempoEntrega: '24 a 48 horas',
      garantia: '1 mes',
      calificacion: '4.7 ★',
      descripcion: 'Recuperación de casacas, mochilas, pantalones y prendas delicadas con acabado profesional.'
    }
  ];

  // Tickets de avance de reparación
  const ticketsAvance = {
    'RC-104': 'Ticket RC-104 (CicloAndes Taller): Ajuste de frenos hidráulicos — Listo para recoger (100%).',
    'RC-208': 'Ticket RC-208 (ElectroFix Lima): Cambio de carbones en motor de licuadora — En prueba final (80%).'
  };

  // ==========================================
  // 1. NAVEGACIÓN + VISIBILIDAD DE LOGO Y BLOQUE INFERIOR
  // ==========================================
  const navTabs = document.querySelectorAll('.nav-item[data-vista]');
  const paneles = document.querySelectorAll('.vista-panel');
  const marcaLogo = document.getElementById('marca-logo-principal');
  const bloqueEstandarInferior = document.getElementById('bloque-estandar-inferior');

  function activarVista(idVista) {
    navTabs.forEach(t => {
      const esActiva = t.dataset.vista === idVista;
      t.classList.toggle('activo', esActiva);
      t.setAttribute('aria-selected', String(esActiva));
    });

    paneles.forEach(p => {
      p.classList.toggle('activo', p.id === idVista);
    });

    // El logo (REPARA CERCA) se mantiene en Inicio y Consulta
    if (idVista === 'vista-inicio' || idVista === 'vista-consulta') {
      marcaLogo.style.visibility = 'visible';
    } else {
      marcaLogo.style.visibility = 'hidden';
    }

    // Bloque inferior estándar en Consulta, Registrar Taller y Comparar (no en Inicio ni Perfil)
    const mostrarInferior = ['vista-consulta', 'vista-talleres', 'vista-comparar'].includes(idVista);
    bloqueEstandarInferior.style.display = mostrarInferior ? 'block' : 'none';

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  navTabs.forEach(tab => {
    tab.addEventListener('click', () => activarVista(tab.dataset.vista));
  });

  document.getElementById('btn-abrir-perfil').addEventListener('click', () => activarVista('vista-perfil'));

  document.querySelectorAll('[data-ir]').forEach(el => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      activarVista(el.dataset.ir);
    });
  });

  // Botones directos desde Inicio hacia Login o Registro
  document.getElementById('btn-hero-login').addEventListener('click', () => {
    activarVista('vista-perfil');
    document.getElementById('tab-modo-login').click();
  });

  document.getElementById('btn-hero-registro').addEventListener('click', () => {
    activarVista('vista-perfil');
    document.getElementById('tab-modo-registro').click();
  });

  // Tracker rápido en pantalla de Inicio
  document.getElementById('btn-check-inicio').addEventListener('click', () => {
    const cod = document.getElementById('input-codigo-inicio').value.trim().toUpperCase();
    const salida = document.getElementById('resultado-tracker-inicio');
    if (ticketsAvance[cod]) {
      salida.innerHTML = `<strong>${ticketsAvance[cod]}</strong>`;
      salida.style.backgroundColor = '#F0FDF4';
      salida.style.color = 'var(--estado-exito)';
    } else {
      salida.textContent = `No se encontró el código "${cod}". Prueba con RC-104 o RC-208.`;
      salida.style.backgroundColor = '#FEF2F2';
      salida.style.color = 'var(--estado-error)';
    }
  });

  // ==========================================
  // 2. SEGMENTO 1: CONSULTA, CUADRITOS, AGENDAR, AVANCE Y REPARA-BOT
  // ==========================================
  const gridTalleres = document.getElementById('grid-talleres-consulta');
  const contadorTalleres = document.getElementById('contador-talleres');
  const inputBuscarTaller = document.getElementById('input-buscar-taller');
  const checksCategoria = document.querySelectorAll('.chk-categoria');
  const chkAtencionHoy = document.getElementById('chk-atencion-hoy');

  function renderizarCuadritosTalleres(lista) {
    gridTalleres.innerHTML = '';
    contadorTalleres.textContent = `Mostrando ${lista.length} taller(es) distrital(es)`;

    if (lista.length === 0) {
      gridTalleres.innerHTML = `<p style="padding: 18px; background: var(--color-blanco-puro); border-radius: 10px; width: 100%;">No se encontraron talleres con los filtros actuales.</p>`;
      return;
    }

    lista.forEach(t => {
      const card = document.createElement('article');
      card.className = 'tarjeta-cuadrito-taller';
      card.innerHTML = `
        <div>
          <div class="cabecera-cuadrito">
            <span class="etiqueta-estado estado-activo">${t.categoria}</span>
            <span class="texto-secundario-sm">${t.calificacion}</span>
          </div>
          <h3 style="margin-top: 10px;">${t.nombre}</h3>
          <p class="meta-oferta">${t.distrito}</p>
          <p class="texto-secundario-sm"><strong>Servicio:</strong> ${t.servicioPrincipal}</p>
          <p class="texto-secundario-sm" style="margin-top: 4px;"><strong>Desde:</strong> S/ ${t.precioBase} • ${t.tiempoEntrega}</p>
        </div>
        <div class="acciones-tarjeta">
          <button type="button" class="btn btn-secundario btn-ver-detalle-taller" data-id="${t.id}">Ver detalles</button>
          <button type="button" class="btn btn-borde btn-agendar-rapido" data-id="${t.id}">Agendar</button>
        </div>
      `;
      gridTalleres.appendChild(card);
    });

    document.querySelectorAll('.btn-ver-detalle-taller').forEach(btn => {
      btn.addEventListener('click', () => abrirModalDetalleTaller(Number(btn.dataset.id)));
    });

    document.querySelectorAll('.btn-agendar-rapido').forEach(btn => {
      btn.addEventListener('click', () => abrirModalAgendar(Number(btn.dataset.id)));
    });
  }

  function filtrarTalleres() {
    const q = inputBuscarTaller.value.toLowerCase().trim();
    const catsActivas = Array.from(checksCategoria).filter(c => c.checked).map(c => c.value);

    const filtrados = talleresDB.filter(t => {
      const matchTexto = t.nombre.toLowerCase().includes(q) ||
        t.servicioPrincipal.toLowerCase().includes(q) ||
        t.distrito.toLowerCase().includes(q);
      const matchCat = catsActivas.includes(t.categoria);
      const matchHoy = !chkAtencionHoy.checked || t.atencionHoy;
      return matchTexto && matchCat && matchHoy;
    });

    renderizarCuadritosTalleres(filtrados);
  }

  document.getElementById('form-busqueda-talleres').addEventListener('submit', (e) => {
    e.preventDefault();
    filtrarTalleres();
  });
  checksCategoria.forEach(c => c.addEventListener('change', filtrarTalleres));
  chkAtencionHoy.addEventListener('change', filtrarTalleres);
  renderizarCuadritosTalleres(talleresDB);

  // Consultar avance en Consulta
  document.getElementById('btn-consultar-avance').addEventListener('click', () => {
    const cod = document.getElementById('input-codigo-avance').value.trim().toUpperCase();
    const salida = document.getElementById('salida-avance-consulta');
    if (!cod) {
      salida.className = 'alerta-estado alerta-error visible';
      salida.textContent = 'Ingresa tu código de atención (por ejemplo RC-104) para ver el estado.';
      return;
    }
    if (ticketsAvance[cod]) {
      salida.className = 'alerta-estado alerta-exito visible';
      salida.textContent = ticketsAvance[cod];
    } else {
      salida.className = 'alerta-estado alerta-error visible';
      salida.textContent = `Código "${cod}" no encontrado. Verifica tu comprobante o usa RC-104.`;
    }
  });

  // Modales: Ver detalles y [AGENDAR]
  const modalDetalle = document.getElementById('modal-detalle-taller');
  const modalAgendar = document.getElementById('modal-agendar');
  const selectAgendaTaller = document.getElementById('agenda-taller');
  let tallerActualModal = null;

  function sincronizarSelectoresTalleres() {
    selectAgendaTaller.innerHTML = '';
    const sel1 = document.getElementById('select-taller-1');
    const sel2 = document.getElementById('select-taller-2');
    sel1.innerHTML = '';
    sel2.innerHTML = '';
    sel1.add(new Option('-- Selecciona Taller 1 --', '', true, true));
    sel2.add(new Option('-- Selecciona Taller 2 --', '', true, true));

    talleresDB.forEach(t => {
      selectAgendaTaller.add(new Option(`${t.nombre} (${t.categoria})`, t.id));
      sel1.add(new Option(`${t.nombre} (${t.categoria})`, t.id));
      sel2.add(new Option(`${t.nombre} (${t.categoria})`, t.id));
    });
  }
  sincronizarSelectoresTalleres();

  function abrirModalDetalleTaller(id) {
    const t = talleresDB.find(item => item.id === id);
    if (!t) return;
    tallerActualModal = id;
    document.getElementById('modal-cat-taller').textContent = `${t.categoria} • ${t.calificacion}`;
    document.getElementById('modal-titulo-taller').textContent = t.nombre;
    document.getElementById('modal-cuerpo-taller').innerHTML = `
      <p style="margin-bottom: 8px;"><strong>Ubicación:</strong> ${t.distrito}</p>
      <p style="margin-bottom: 8px;"><strong>Servicio destacado:</strong> ${t.servicioPrincipal}</p>
      <p style="margin-bottom: 8px;"><strong>Tarifa referencial:</strong> S/ ${t.precioBase} | <strong>Entrega:</strong> ${t.tiempoEntrega}</p>
      <p style="margin-bottom: 8px;"><strong>Garantía distrital:</strong> ${t.garantia}</p>
      <p>${t.descripcion}</p>
    `;
    modalDetalle.classList.add('abierto');
  }

  function abrirModalAgendar(idPreseleccionado = null) {
    modalDetalle.classList.remove('abierto');
    if (idPreseleccionado) selectAgendaTaller.value = String(idPreseleccionado);
    document.getElementById('alerta-agendar-cita').classList.remove('visible');
    modalAgendar.classList.add('abierto');
  }

  document.getElementById('btn-cerrar-detalle-taller').addEventListener('click', () => modalDetalle.classList.remove('abierto'));
  document.getElementById('btn-cancelar-detalle-taller').addEventListener('click', () => modalDetalle.classList.remove('abierto'));
  document.getElementById('btn-agendar-desde-modal').addEventListener('click', () => abrirModalAgendar(tallerActualModal));

  document.getElementById('btn-abrir-agendar').addEventListener('click', () => abrirModalAgendar());
  document.getElementById('btn-cerrar-agendar').addEventListener('click', () => modalAgendar.classList.remove('abierto'));
  document.getElementById('btn-cancelar-cita').addEventListener('click', () => modalAgendar.classList.remove('abierto'));

  document.getElementById('form-agendar-cita').addEventListener('submit', (e) => {
    e.preventDefault();
    const objeto = document.getElementById('agenda-objeto').value.trim();
    const fecha = document.getElementById('agenda-fecha').value;
    const alerta = document.getElementById('alerta-agendar-cita');

    if (objeto.length < 4 || !fecha) {
      alerta.className = 'alerta-estado alerta-error visible';
      alerta.textContent = 'Completa el objeto a reparar y selecciona una fecha válida.';
      return;
    }

    const nuevoCodigo = `RC-${Math.floor(300 + Math.random() * 600)}`;
    const taller = talleresDB.find(t => t.id === Number(selectAgendaTaller.value));
    ticketsAvance[nuevoCodigo] = `Ticket ${nuevoCodigo} (${taller.nombre}): ${objeto} — Cita agendada para ${fecha} (En espera de recepción).`;

    alerta.className = 'alerta-estado alerta-exito visible';
    alerta.textContent = `✓ Cita confirmada en ${taller.nombre}. Tu código de seguimiento es: ${nuevoCodigo}`;
    e.target.reset();
  });

  // REPARA-BOT (Consultas y dudas debajo de talleres)
  const respBot = document.getElementById('respuesta-reparabot');
  const inputBot = document.getElementById('input-reparabot');

  function responderReparaBot(pregunta) {
    const p = pregunta.toLowerCase();
    let respuesta = 'Te recomendamos acudir a uno de nuestros talleres distritales verificados para un diagnóstico físico gratuito.';

    if (p.includes('licuadora') || p.includes('electro') || p.includes('enciende')) {
      respuesta = 'Si tu licuadora no enciende, puede ser el fusible térmico o desgaste de carbones. En ElectroFix Lima (Surco) lo revisan en el día desde S/ 45.';
    } else if (p.includes('freno') || p.includes('bicicleta') || p.includes('suenan')) {
      respuesta = 'El chirrido en frenos suele deberse a pastillas cristalizadas o desalineación del disco. CicloAndes Taller realiza el ajuste en 2 horas por S/ 35.';
    } else if (p.includes('cierre') || p.includes('casaca') || p.includes('prenda')) {
      respuesta = 'El cambio completo de deslizador o cierre reforzado toma de 24 a 48 horas en Puntada Fina Textil (San Borja) desde S/ 20.';
    }
    respBot.innerHTML = `<strong>REPARA-BOT:</strong> ${respuesta}`;
  }

  document.querySelectorAll('.btn-chip-bot').forEach(chip => {
    chip.addEventListener('click', () => {
      inputBot.value = chip.dataset.pregunta;
      responderReparaBot(chip.dataset.pregunta);
    });
  });

  document.getElementById('form-reparabot').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!inputBot.value.trim()) return;
    responderReparaBot(inputBot.value);
  });

  // ==========================================
  // 3. SEGMENTO 2: DUEÑOS DE TALLERES ([NUEVO TALLER] + NUEVOS SERVICIOS)
  // ==========================================
  const ntNombre = document.getElementById('nt-nombre');
  const ntCategoria = document.getElementById('nt-categoria');
  const ntDistrito = document.getElementById('nt-distrito');
  const ntServicio = document.getElementById('nt-servicio-base');
  const alertaNuevoTaller = document.getElementById('alerta-nuevo-taller');

  ntNombre.addEventListener('input', () => {
    const fb = document.getElementById('fb-nt-nombre');
    fb.textContent = ntNombre.value.trim().length >= 3 ? '✓ Nombre válido' : 'Falta: Mínimo 3 caracteres.';
    fb.style.color = ntNombre.value.trim().length >= 3 ? 'var(--estado-exito)' : 'var(--estado-alerta)';
  });

  document.getElementById('form-nuevo-taller').addEventListener('submit', (e) => {
    e.preventDefault();
    if (ntNombre.value.trim().length < 3 || !ntCategoria.value || ntDistrito.value.trim().length < 5 || ntServicio.value.trim().length < 4) {
      alertaNuevoTaller.className = 'alerta-estado alerta-error visible';
      alertaNuevoTaller.textContent = 'Completa todos los parámetros obligatorios antes de registrar el taller.';
      return;
    }

    const nuevo = {
      id: talleresDB.length + 1,
      nombre: ntNombre.value.trim(),
      categoria: ntCategoria.value,
      distrito: ntDistrito.value.trim(),
      atencionHoy: true,
      servicioPrincipal: ntServicio.value.trim(),
      precioBase: 30,
      tiempoEntrega: '24 horas',
      garantia: '3 meses',
      calificacion: 'Nuevo ★',
      descripcion: 'Taller recién incorporado a la red distrital REPARA CERCA.'
    };

    talleresDB.push(nuevo);
    filtrarTalleres();
    sincronizarSelectoresTalleres();

    alertaNuevoTaller.className = 'alerta-estado alerta-exito visible';
    alertaNuevoTaller.textContent = `✓ Taller "${nuevo.nombre}" registrado con éxito. Ya aparece en Consulta y Comparar.`;
    e.target.reset();
    document.getElementById('fb-nt-nombre').textContent = '';
  });

  document.getElementById('btn-cancelar-nuevo-taller').addEventListener('click', () => {
    document.getElementById('form-nuevo-taller').reset();
    alertaNuevoTaller.classList.remove('visible');
    document.getElementById('fb-nt-nombre').textContent = '';
  });

  // Nuevos servicios: verificar si el taller existe, editar y Confirmar / Cancelar
  const inputTallerExistente = document.getElementById('buscar-taller-existente');
  const fbVerifTaller = document.getElementById('fb-verificacion-taller');
  const formEditarServicios = document.getElementById('form-editar-servicios');
  const alertaEditarServicio = document.getElementById('alerta-editar-servicio');
  let tallerEditandoObj = null;

  document.getElementById('btn-verificar-taller').addEventListener('click', () => {
    const query = inputTallerExistente.value.toLowerCase().trim();
    alertaEditarServicio.classList.remove('visible');

    if (!query) {
      fbVerifTaller.textContent = 'Escribe el nombre del taller para verificar su existencia.';
      fbVerifTaller.style.color = 'var(--estado-error)';
      formEditarServicios.style.display = 'none';
      return;
    }

    const encontrado = talleresDB.find(t => t.nombre.toLowerCase().includes(query));
    if (!encontrado) {
      fbVerifTaller.textContent = `✗ El taller "${inputTallerExistente.value}" no existe. Regístralo primero en [NUEVO TALLER].`;
      fbVerifTaller.style.color = 'var(--estado-error)';
      formEditarServicios.style.display = 'none';
      tallerEditandoObj = null;
      return;
    }

    tallerEditandoObj = encontrado;
    fbVerifTaller.textContent = `✓ Taller encontrado: ${encontrado.nombre} (${encontrado.distrito})`;
    fbVerifTaller.style.color = 'var(--estado-exito)';

    document.getElementById('titulo-taller-editando').textContent = `Editando servicios de: ${encontrado.nombre}`;
    document.getElementById('edit-nuevo-servicio').value = encontrado.servicioPrincipal;
    document.getElementById('edit-precio-base').value = encontrado.precioBase;
    document.getElementById('edit-tiempo-entrega').value = encontrado.tiempoEntrega;
    formEditarServicios.style.display = 'flex';
  });

  formEditarServicios.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!tallerEditandoObj) return;

    const nuevoServ = document.getElementById('edit-nuevo-servicio').value.trim();
    const nuevoPrecio = Number(document.getElementById('edit-precio-base').value);
    const nuevoTiempo = document.getElementById('edit-tiempo-entrega').value.trim();

    if (!nuevoServ || nuevoPrecio <= 0 || !nuevoTiempo) {
      alertaEditarServicio.className = 'alerta-estado alerta-error visible';
      alertaEditarServicio.textContent = 'Completa todos los parámetros del servicio antes de confirmar.';
      return;
    }

    tallerEditandoObj.servicioPrincipal = nuevoServ;
    tallerEditandoObj.precioBase = nuevoPrecio;
    tallerEditandoObj.tiempoEntrega = nuevoTiempo;

    filtrarTalleres();
    alertaEditarServicio.className = 'alerta-estado alerta-exito visible';
    alertaEditarServicio.textContent = `✓ Parámetros de "${tallerEditandoObj.nombre}" actualizados correctamente.`;
    formEditarServicios.style.display = 'none';
  });

  document.getElementById('btn-cancelar-edicion').addEventListener('click', () => {
    formEditarServicios.style.display = 'none';
    alertaEditarServicio.classList.remove('visible');
    fbVerifTaller.textContent = 'Edición cancelada.';
    fbVerifTaller.style.color = 'var(--texto-secundario)';
  });

  // ==========================================
  // 4. SEGMENTO 3: COMPARAR TALLERES + VALIDACIÓN + IA
  // ==========================================
  const selT1 = document.getElementById('select-taller-1');
  const selT2 = document.getElementById('select-taller-2');
  const datosT1 = document.getElementById('datos-taller-1');
  const datosT2 = document.getElementById('datos-taller-2');
  const alertaComparar = document.getElementById('alerta-comparar-talleres');
  const resIAComparar = document.getElementById('resultado-ia-comparacion');

  function mostrarFichaComparar(contenedor, t) {
    if (!t) {
      contenedor.innerHTML = `<p class="texto-secundario-sm" style="margin-top: 8px;">Aún no seleccionado.</p>`;
      return;
    }
    contenedor.innerHTML = `
      <div class="fila-spec"><span>Especialidad</span><strong>${t.categoria}</strong></div>
      <div class="fila-spec"><span>Tarifa base</span><strong>S/ ${t.precioBase}</strong></div>
      <div class="fila-spec"><span>Tiempo</span><strong>${t.tiempoEntrega}</strong></div>
      <div class="fila-spec"><span>Garantía</span><strong>${t.garantia}</strong></div>
    `;
  }

  mostrarFichaComparar(datosT1, null);
  mostrarFichaComparar(datosT2, null);

  selT1.addEventListener('change', () => {
    mostrarFichaComparar(datosT1, talleresDB.find(t => t.id === Number(selT1.value)));
    alertaComparar.classList.remove('visible');
  });

  selT2.addEventListener('change', () => {
    mostrarFichaComparar(datosT2, talleresDB.find(t => t.id === Number(selT2.value)));
    alertaComparar.classList.remove('visible');
  });

  document.getElementById('btn-comparar-talleres').addEventListener('click', () => {
    const v1 = selT1.value;
    const v2 = selT2.value;

    if (!v1 || !v2) {
      alertaComparar.className = 'alerta-estado alerta-error visible';
      alertaComparar.textContent = 'Falta seleccionar: Elige tanto el Taller 1 como el Taller 2 antes de comparar.';
      return;
    }

    if (v1 === v2) {
      alertaComparar.className = 'alerta-estado alerta-error visible';
      alertaComparar.textContent = 'Has seleccionado el mismo taller dos veces. Elige dos talleres diferentes.';
      return;
    }

    alertaComparar.className = 'alerta-estado alerta-exito visible';
    alertaComparar.textContent = '✓ Comparación completada según tus parámetros.';

    const t1 = talleresDB.find(t => t.id === Number(v1));
    const t2 = talleresDB.find(t => t.id === Number(v2));
    const prioPrecio = document.getElementById('prio-precio').checked;
    const prioRapidez = document.getElementById('prio-rapidez').checked;

    const masBarato = t1.precioBase <= t2.precioBase ? t1 : t2;
    let consejo = `Entre <strong>${t1.nombre}</strong> y <strong>${t2.nombre}</strong>, la IA recomienda <strong>${masBarato.nombre}</strong> `;

    if (prioPrecio) {
      consejo += `porque ofrece la tarifa más accesible (<strong>S/ ${masBarato.precioBase}</strong>) manteniendo garantía distrital de ${masBarato.garantia}.`;
    } else if (prioRapidez) {
      consejo += `por su tiempo de entrega estimado (<strong>${masBarato.tiempoEntrega}</strong>) y disponibilidad inmediata.`;
    } else {
      consejo += `por su equilibrio entre garantía (${masBarato.garantia}) y valoración (${masBarato.calificacion}).`;
    }

    resIAComparar.innerHTML = `<p>${consejo}</p>`;
  });

  // ==========================================
  // 5. PERFIL: ACCESIBILIDAD, APRENDIZAJE, BARRA DE METAS Y AUTH EN VIVO
  // ==========================================
  const botonesTamano = document.querySelectorAll('.btn-tamano-texto');
  const estadoAcc = document.getElementById('estado-accesibilidad');

  botonesTamano.forEach(btn => {
    btn.addEventListener('click', () => {
      botonesTamano.forEach(b => { b.className = 'btn btn-borde btn-tamano-texto'; });
      btn.className = 'btn btn-secundario btn-tamano-texto';
      document.documentElement.style.fontSize = btn.dataset.escala;
      estadoAcc.textContent = `Tamaño activo: ${btn.textContent}`;
    });
  });

  // Elección de tema de aprendizaje
  const rutasAprendizaje = {
    Bicicletas: '<strong>Ruta seleccionada (Bicicletas):</strong> Aprende a parchar cámaras, calibrar frenos V-Brake y lubricar la cadena.',
    Electrodomésticos: '<strong>Ruta seleccionada (Electrodomésticos):</strong> Aprende a revisar cables de poder, fusibles térmicos y limpieza de motores.',
    Prendas: '<strong>Ruta seleccionada (Prendas):</strong> Aprende puntadas de refuerzo, cambio de botones y reparación de cierres.'
  };

  document.querySelectorAll('.btn-tema-aprender').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.btn-tema-aprender').forEach(b => { b.className = 'btn btn-borde btn-tema-aprender'; });
      btn.className = 'btn btn-secundario btn-tema-aprender activo';
      document.getElementById('detalle-tema-aprender').innerHTML = rutasAprendizaje[btn.dataset.tema];
    });
  });

  // Barra progresiva de metas del usuario
  const checksMetas = document.querySelectorAll('.chk-meta-usuario');
  function actualizarProgresoMetas() {
    const total = checksMetas.length;
    const cumplidas = Array.from(checksMetas).filter(c => c.checked).length;
    const pct = Math.round((cumplidas / total) * 100);

    document.getElementById('texto-progreso-metas').textContent = `${cumplidas} de ${total} metas completadas (${pct}%)`;
    document.getElementById('barra-metas-fill').style.width = `${pct}%`;
    document.getElementById('barra-metas-aria').setAttribute('aria-valuenow', String(pct));

    const insignia = document.getElementById('insignia-nivel-usuario');
    if (pct === 100) insignia.textContent = 'Nivel: Embajador Circular ★';
    else if (pct >= 50) insignia.textContent = 'Nivel: Reparador Activo';
    else insignia.textContent = 'Nivel: Reparador Inicial';
  }
  checksMetas.forEach(c => c.addEventListener('change', actualizarProgresoMetas));

  // Tabs Login / Registro
  const regexCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const tabReg = document.getElementById('tab-modo-registro');
  const tabLog = document.getElementById('tab-modo-login');
  const formReg = document.getElementById('form-registro');
  const formLog = document.getElementById('form-login');

  tabReg.addEventListener('click', () => {
    formReg.style.display = 'flex';
    formLog.style.display = 'none';
    tabReg.className = 'btn btn-secundario';
    tabLog.className = 'btn btn-borde';
  });

  tabLog.addEventListener('click', () => {
    formReg.style.display = 'none';
    formLog.style.display = 'flex';
    tabLog.className = 'btn btn-secundario';
    tabReg.className = 'btn btn-borde';
  });

  // Validación preventiva en vivo antes de dar Enter
  const regNombre = document.getElementById('reg-nombre');
  const regEmail = document.getElementById('reg-email');
  const regPass = document.getElementById('reg-pass');
  const medidorRelleno = document.getElementById('medidor-relleno');
  const estadoSeguridad = document.getElementById('estado-seguridad-pass');

  function validarPassEnVivo() {
    const val = regPass.value;
    const okLen = val.length >= 8;
    const okMay = /[A-Z]/.test(val);
    const okNum = /[0-9]/.test(val);

    document.getElementById('item-req-len').className = okLen ? 'req-ok' : 'req-pendiente';
    document.getElementById('item-req-len').textContent = okLen ? '✓ Mínimo 8 caracteres' : '✗ Falta: Mínimo 8 caracteres';

    document.getElementById('item-req-may').className = okMay ? 'req-ok' : 'req-pendiente';
    document.getElementById('item-req-may').textContent = okMay ? '✓ Al menos 1 letra mayúscula' : '✗ Falta: Al menos 1 letra mayúscula';

    document.getElementById('item-req-num').className = okNum ? 'req-ok' : 'req-pendiente';
    document.getElementById('item-req-num').textContent = okNum ? '✓ Al menos 1 número' : '✗ Falta: Al menos 1 número';

    const puntos = [okLen, okMay, okNum].filter(Boolean).length;
    if (val.length === 0) {
      medidorRelleno.style.width = '0%';
      estadoSeguridad.textContent = 'Estado: Escribe una contraseña para verificar seguridad';
      estadoSeguridad.style.color = 'var(--texto-secundario)';
    } else if (puntos === 1) {
      medidorRelleno.style.width = '33%';
      medidorRelleno.style.backgroundColor = 'var(--estado-error)';
      estadoSeguridad.textContent = 'Contraseña débil: aún faltan requisitos antes de dar Enter.';
      estadoSeguridad.style.color = 'var(--estado-error)';
    } else if (puntos === 2) {
      medidorRelleno.style.width = '66%';
      medidorRelleno.style.backgroundColor = 'var(--estado-alerta)';
      estadoSeguridad.textContent = 'Contraseña media: falta 1 requisito para ser segura.';
      estadoSeguridad.style.color = 'var(--estado-alerta)';
    } else {
      medidorRelleno.style.width = '100%';
      medidorRelleno.style.backgroundColor = 'var(--estado-exito)';
      estadoSeguridad.textContent = '✓ Contraseña segura: cumple todos los requisitos.';
      estadoSeguridad.style.color = 'var(--estado-exito)';
    }
    return puntos === 3;
  }

  regNombre.addEventListener('input', () => {
    const fb = document.getElementById('feedback-reg-nombre');
    const ok = regNombre.value.trim().length >= 3;
    fb.textContent = ok ? '✓ Nombre válido' : 'Falta: Mínimo 3 letras.';
    fb.style.color = ok ? 'var(--estado-exito)' : 'var(--estado-alerta)';
  });

  regEmail.addEventListener('input', () => {
    const fb = document.getElementById('feedback-reg-email');
    const ok = regexCorreo.test(regEmail.value.trim());
    fb.textContent = ok ? '✓ Correo válido' : 'Falta: Incluye @ y dominio válido.';
    fb.style.color = ok ? 'var(--estado-exito)' : 'var(--estado-alerta)';
  });

  regPass.addEventListener('input', validarPassEnVivo);

  formReg.addEventListener('submit', (e) => {
    e.preventDefault();
    const alerta = document.getElementById('mensaje-global-registro');
    if (regNombre.value.trim().length < 3 || !regexCorreo.test(regEmail.value.trim()) || !validarPassEnVivo()) {
      alerta.className = 'alerta-estado alerta-error visible';
      alerta.textContent = 'Completa todos los requisitos marcados antes de registrar tu cuenta.';
      return;
    }
    const compartir = document.querySelector('input[name="compartir-info"]:checked').value;
    const primerNombre = regNombre.value.trim().split(' ')[0];
    document.getElementById('nombre-perfil-header').textContent = primerNombre;
    document.getElementById('avatar-inicial').textContent = primerNombre.charAt(0).toUpperCase();
    alerta.className = 'alerta-estado alerta-exito visible';
    alerta.textContent = `✓ Cuenta creada (Compartir información: ${compartir.toUpperCase()}).`;
  });

  // Login en vivo
  const loginEmail = document.getElementById('login-email');
  const loginPass = document.getElementById('login-pass');

  loginEmail.addEventListener('input', () => {
    const fb = document.getElementById('feedback-login-email');
    const ok = regexCorreo.test(loginEmail.value.trim());
    fb.textContent = ok ? '✓ Correo válido' : 'Falta: Formato de correo válido.';
    fb.style.color = ok ? 'var(--estado-exito)' : 'var(--estado-alerta)';
  });

  loginPass.addEventListener('input', () => {
    const fb = document.getElementById('feedback-login-pass');
    const ok = loginPass.value.length >= 8;
    fb.textContent = ok ? '✓ Longitud válida' : `Falta: Mínimo 8 caracteres (${loginPass.value.length}/8).`;
    fb.style.color = ok ? 'var(--estado-exito)' : 'var(--estado-alerta)';
  });

  formLog.addEventListener('submit', (e) => {
    e.preventDefault();
    const alerta = document.getElementById('mensaje-global-login');
    if (!regexCorreo.test(loginEmail.value.trim()) || loginPass.value.length < 8) {
      alerta.className = 'alerta-estado alerta-error visible';
      alerta.textContent = 'Verifica tu correo y contraseña antes de ingresar.';
      return;
    }
    const alias = loginEmail.value.split('@')[0];
    const nombreCap = alias.charAt(0).toUpperCase() + alias.slice(1);
    document.getElementById('nombre-perfil-header').textContent = nombreCap;
    document.getElementById('avatar-inicial').textContent = nombreCap.charAt(0);
    alerta.className = 'alerta-estado alerta-exito visible';
    alerta.textContent = '✓ Sesión iniciada correctamente.';
  });

  // Formulario estándar inferior: Contáctanos
  document.getElementById('form-contacto-estandar').addEventListener('submit', (e) => {
    e.preventDefault();
    const correo = document.getElementById('contacto-correo').value.trim();
    const msg = document.getElementById('contacto-mensaje').value.trim();
    const fb = document.getElementById('feedback-contacto-estandar');

    if (!regexCorreo.test(correo) || msg.length < 6) {
      fb.textContent = 'Ingresa un correo válido y una consulta de al menos 6 caracteres.';
      fb.style.color = 'var(--estado-error)';
      return;
    }
    fb.textContent = '✓ Consulta enviada a la red distrital REPARA CERCA.';
    fb.style.color = 'var(--estado-exito)';
    e.target.reset();
  });

  document.getElementById('btn-notificaciones').addEventListener('click', () => {
    alert('Notificaciones REPARA CERCA: Tu ticket RC-104 (CicloAndes Taller) ya está listo para recoger.');
  });
});