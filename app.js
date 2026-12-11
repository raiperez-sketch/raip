document.addEventListener("DOMContentLoaded", () => {
  let datosGlobales = null;

  const vistaPrincipal = document.getElementById("vista-principal");
  const vistaReprogramacion = document.getElementById("vista-reprogramacion");
  const vistaUbicaciones = document.getElementById("vista-ubicaciones");
  const vistaGps = document.getElementById("vista-gps");
  const vistaPerfil = document.getElementById("vista-perfil");

  // --- NAVEGACIÓN ENTRE VISTAS ---
  function ocultarTodasLasVistas() {
    vistaPrincipal.classList.add("oculto");
    vistaReprogramacion.classList.add("oculto");
    vistaUbicaciones.classList.add("oculto");
    vistaGps.classList.add("oculto");
    vistaPerfil.classList.add("oculto");
  }

  function mostrarPantallaPrincipal() {
    ocultarTodasLasVistas();
    vistaPrincipal.classList.remove("oculto");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function mostrarPantallaReprogramacion(disciplinaPreseleccionada = null) {
    ocultarTodasLasVistas();
    vistaReprogramacion.classList.remove("oculto");
    document.getElementById("resultado-reprogramacion").classList.add("oculto");
    document.getElementById("check-aceptar-reprogramacion").checked = false;

    if (disciplinaPreseleccionada) {
      const selectDisc = document.getElementById("select-disciplina");
      const valorNormalizado = disciplinaPreseleccionada
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "");
      if ([...selectDisc.options].some(opt => opt.value === valorNormalizado)) {
        selectDisc.value = valorNormalizado;
      }
    }
    actualizarVistaPreviaDisciplina(document.getElementById("select-disciplina").value);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function mostrarPantallaUbicaciones() {
    ocultarTodasLasVistas();
    vistaUbicaciones.classList.remove("oculto");
    document.getElementById("resultado-movilidad").classList.add("oculto");
    document.getElementById("check-aceptar-movilidad").checked = false;
    actualizarDetalleRutaSedes();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function mostrarPantallaGps() {
    ocultarTodasLasVistas();
    vistaGps.classList.remove("oculto");
    renderizarTarjetasGps();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function mostrarPantallaPerfil() {
    ocultarTodasLasVistas();
    vistaPerfil.classList.remove("oculto");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  // Botones Volver y Logo
  document.querySelectorAll(".btn-volver-inicio").forEach(btn => {
    btn.addEventListener("click", mostrarPantallaPrincipal);
  });

  document.getElementById("logo-inicio").addEventListener("click", (e) => {
    e.preventDefault();
    mostrarPantallaPrincipal();
  });

  // Enlaces de navegación superior
  document.querySelectorAll(".link-vista-principal").forEach(link => {
    link.addEventListener("click", () => {
      ocultarTodasLasVistas();
      vistaPrincipal.classList.remove("oculto");
    });
  });

  document.getElementById("btn-ir-ubicaciones").addEventListener("click", mostrarPantallaUbicaciones);
  document.getElementById("btn-ir-gps").addEventListener("click", mostrarPantallaGps);

  document.getElementById("nav-opt-perfil").addEventListener("click", (e) => {
    e.preventDefault();
    mostrarPantallaPerfil();
  });

  // --- MENÚ HAMBURGUESA 1: SESIONES ---
  const btnNavSesiones = document.getElementById("btn-nav-sesiones");
  const dropdownNavSesiones = document.getElementById("dropdown-nav-sesiones");

  // --- MENÚ HAMBURGUESA 2: UBICACIONES ---
  const btnNavUbicaciones = document.getElementById("btn-nav-ubicaciones");
  const dropdownNavUbicaciones = document.getElementById("dropdown-nav-ubicaciones");

  btnNavSesiones.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdownNavUbicaciones.classList.add("oculto");
    btnNavUbicaciones.setAttribute("aria-expanded", "false");

    const estaOculto = dropdownNavSesiones.classList.toggle("oculto");
    btnNavSesiones.setAttribute("aria-expanded", !estaOculto);
  });

  btnNavUbicaciones.addEventListener("click", (e) => {
    e.stopPropagation();
    dropdownNavSesiones.classList.add("oculto");
    btnNavSesiones.setAttribute("aria-expanded", "false");

    const estaOculto = dropdownNavUbicaciones.classList.toggle("oculto");
    btnNavUbicaciones.setAttribute("aria-expanded", !estaOculto);
  });

  document.addEventListener("click", () => {
    dropdownNavSesiones.classList.add("oculto");
    btnNavSesiones.setAttribute("aria-expanded", "false");
    dropdownNavUbicaciones.classList.add("oculto");
    btnNavUbicaciones.setAttribute("aria-expanded", "false");
  });

  // Opciones dentro de "Sesiones"
  document.getElementById("nav-opt-reprogramar").addEventListener("click", (e) => {
    e.preventDefault();
    dropdownNavSesiones.classList.add("oculto");
    mostrarPantallaReprogramacion();
  });

  document.getElementById("nav-opt-especializadas").addEventListener("click", () => {
    dropdownNavSesiones.classList.add("oculto");
    ocultarTodasLasVistas();
    vistaPrincipal.classList.remove("oculto");

    const menuDesplegable = document.getElementById("menu-sesiones-desplegable");
    const btnHamburguesa = document.getElementById("btn-hamburguesa-sesiones");
    menuDesplegable.classList.remove("oculto");
    btnHamburguesa.textContent = "✕ Cerrar Sesiones";
  });

  // Opciones dentro de "Ubicaciones"
  document.getElementById("nav-opt-movilidad").addEventListener("click", (e) => {
    e.preventDefault();
    dropdownNavUbicaciones.classList.add("oculto");
    mostrarPantallaUbicaciones();
  });

  document.getElementById("nav-opt-gps").addEventListener("click", (e) => {
    e.preventDefault();
    dropdownNavUbicaciones.classList.add("oculto");
    mostrarPantallaGps();
  });

  // Llenar días del 1 al 31
  const selectDia = document.getElementById("reprog-dia");
  for (let d = 1; d <= 31; d++) {
    const opt = document.createElement("option");
    opt.value = d < 10 ? "0" + d : String(d);
    opt.textContent = d;
    if (d === 15) opt.selected = true;
    selectDia.appendChild(opt);
  }

  // --- CARGAR DATOS DESDE datos.json ---
  fetch("datos.json")
    .then(res => res.json())
    .then(datos => {
      datosGlobales = datos;
      inicializarPagina(datos);
    })
    .catch(err => {
      console.error("Error cargando datos.json:", err);
    });

  function inicializarPagina(datos) {
    document.getElementById("org-titulo").textContent = datos.organizacion;
    document.getElementById("org-lema").textContent = datos.lema;

    // Contacto en Footer
    document.getElementById("footer-telefono").textContent = `Tel: ${datos.contacto.telefono}`;
    document.getElementById("footer-correo").textContent = `Email: ${datos.contacto.correo}`;
    document.getElementById("footer-direccion").textContent = `Sede Central: ${datos.contacto.direccion}`;

    // Publicidad / Novedades
    const contPublicidad = document.getElementById("contenedor-publicidad");
    datos.publicidad.forEach(promo => {
      const card = document.createElement("div");
      card.className = "card-publicidad";
      card.innerHTML = `
        <span class="tag-promo">${promo.etiqueta}</span>
        <h3>${promo.titulo}</h3>
        <p class="texto-suave">${promo.descripcion}</p>
      `;
      contPublicidad.appendChild(card);
    });

    // Sesiones Trabajadores
    renderizarSesionesTrabajador();

    // Sesiones Especializadas
    const menuSesiones = document.getElementById("menu-sesiones-desplegable");
    datos.estudiantes.sesionesEspecializadas.forEach(ses => {
      const div = document.createElement("div");
      div.className = "sesion-esp-item";
      div.innerHTML = `
        <span class="badge-rojo">${ses.categoria}</span>
        <h4>${ses.nombre}</h4>
        <p class="texto-suave">Nivel: ${ses.nivel}</p>
        <p class="texto-suave">${ses.horario}</p>
      `;
      menuSesiones.appendChild(div);
    });

    // Galería de Reprogramación y Rutas
    renderizarGaleriaReprogramacion();
    actualizarVistaPreviaDisciplina("artes");
    actualizarDetalleRutaSedes();
    renderizarTarjetasGps();
  }

  // --- PANTALLA GPS DE SEDES ---
  function renderizarTarjetasGps() {
    if (!datosGlobales) return;
    const gridGps = document.getElementById("grid-tarjetas-gps");
    gridGps.innerHTML = "";

    datosGlobales.sedesLima.forEach(sede => {
      const card = document.createElement("div");
      card.className = "card";
      card.innerHTML = `
        <span class="badge-rojo">SEDE</span>
        <h3>${sede.nombre}</h3>
        <p class="texto-suave">${sede.direccion}</p>
        <p class="texto-suave mt-1"><strong>GPS:</strong> ${sede.lat}, ${sede.lng}</p>
        <p class="texto-suave"><strong>Movilidad:</strong> ${sede.unidad}</p>
        <a href="https://www.google.com/maps?q=${sede.lat},${sede.lng}" target="_blank" rel="noopener noreferrer" class="btn btn-rojo btn-full mt-1">
          Abrir en Google Maps
        </a>
      `;
      gridGps.appendChild(card);
    });
  }

  // --- PANTALLA DE MOVILIDAD ---
  const selectOrigen = document.getElementById("sede-origen");
  const selectDestino = document.getElementById("sede-destino");

  selectOrigen.addEventListener("change", actualizarDetalleRutaSedes);
  selectDestino.addEventListener("change", actualizarDetalleRutaSedes);

  function actualizarDetalleRutaSedes() {
    if (!datosGlobales) return;
    const origen = datosGlobales.sedesLima.find(s => s.id === selectOrigen.value);
    const destino = datosGlobales.sedesLima.find(s => s.id === selectDestino.value);
    const cajaInfo = document.getElementById("info-ruta-sedes");

    if (!origen || !destino) return;

    cajaInfo.innerHTML = `
      <p><strong>Sede Actual (${origen.nombre}):</strong> ${origen.direccion}</p>
      <p class="mt-1"><strong>Sede Destino (${destino.nombre}):</strong> ${destino.direccion}</p>
      <p class="mt-1"><strong>Unidad Asignada:</strong> ${origen.unidad} → Sede ${destino.nombre}</p>
    `;
  }

  document.getElementById("form-ubicacion-movilidad").addEventListener("submit", (e) => {
    e.preventDefault();
    const checkMovilidad = document.getElementById("check-aceptar-movilidad");
    if (!checkMovilidad.checked) return;

    const origen = datosGlobales.sedesLima.find(s => s.id === selectOrigen.value);
    const destino = datosGlobales.sedesLima.find(s => s.id === selectDestino.value);
    const resultadoBox = document.getElementById("resultado-movilidad");

    if (origen.id === destino.id) {
      resultadoBox.innerHTML = `
        <div class="alerta-roja">
          Ya te encuentras en la sede <strong>${origen.nombre}</strong>. Elige una sede de destino distinta para solicitar traslado.
        </div>
      `;
      resultadoBox.classList.remove("oculto");
      return;
    }

    const codigoPase = "MOV-" + Math.floor(1000 + Math.random() * 9000);
    resultadoBox.innerHTML = `
      <div class="comprobante-ticket">
        <div class="comprobante-header">PASE DE MOVILIDAD CONFIRMADO</div>
        <p><strong>Código:</strong> ${codigoPase}</p>
        <p><strong>Origen:</strong> Sede ${origen.nombre}</p>
        <p><strong>Destino:</strong> Sede ${destino.nombre}</p>
        <p><strong>Unidad:</strong> ${origen.unidad}</p>
        <p class="texto-exito">Servicio de movilidad aceptado y reservado.</p>
      </div>
    `;
    resultadoBox.classList.remove("oculto");
  });

  // --- PANTALLA DE PERFIL ---
  document.getElementById("form-registro-perfil").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("perfil-nombre").value.trim();
    const correo = document.getElementById("perfil-correo").value.trim();
    const edad = document.getElementById("perfil-edad").value;
    const ciudad = document.getElementById("perfil-ciudad").value.trim();
    const idSocio = "CV-" + Math.floor(10000 + Math.random() * 90000);

    const primerNombre = nombre.split(" ")[0];
    document.getElementById("nav-opt-perfil").textContent = primerNombre;

    document.getElementById("tarjeta-perfil-resultado").innerHTML = `
      <div class="comprobante-ticket">
        <div class="comprobante-header">CREDENCIAL DE MIEMBRO</div>
        <p><strong>ID:</strong> ${idSocio}</p>
        <p><strong>Nombre:</strong> ${nombre}</p>
        <p><strong>Correo:</strong> ${correo}</p>
        <p><strong>Edad:</strong> ${edad} años</p>
        <p><strong>Ciudad:</strong> ${ciudad}</p>
        <p class="texto-exito">Perfil registrado con éxito.</p>
      </div>
    `;
  });

  // --- PANTALLA DE REPROGRAMACIÓN ---
  const selectDisciplina = document.getElementById("select-disciplina");
  selectDisciplina.addEventListener("change", (e) => {
    actualizarVistaPreviaDisciplina(e.target.value);
  });

  function actualizarVistaPreviaDisciplina(idDisciplina) {
    if (!datosGlobales) return;
    const item = datosGlobales.catalogoReprogramacion.find(d => d.id === idDisciplina);
    if (!item) return;

    document.getElementById("img-disciplina").src = item.imagen;
    document.getElementById("badge-disciplina").textContent = item.nombre;
    document.getElementById("titulo-disciplina").textContent = `Sesión de ${item.nombre}`;
    document.getElementById("desc-disciplina").textContent = item.descripcion;

    document.querySelectorAll(".mini-item").forEach(el => {
      el.classList.toggle("activo", el.getAttribute("data-id") === idDisciplina);
    });
  }

  function renderizarGaleriaReprogramacion() {
    const galeria = document.getElementById("galeria-mini-sesiones");
    galeria.innerHTML = "";

    datosGlobales.catalogoReprogramacion.forEach(item => {
      const div = document.createElement("div");
      div.className = "mini-item";
      div.setAttribute("data-id", item.id);
      div.innerHTML = `
        <img src="${item.imagen}" alt="${item.nombre}">
        <span>${item.nombre}</span>
      `;
      div.addEventListener("click", () => {
        selectDisciplina.value = item.id;
        actualizarVistaPreviaDisciplina(item.id);
      });
      galeria.appendChild(div);
    });
  }

  document.getElementById("form-nueva-reprogramacion").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!document.getElementById("check-aceptar-reprogramacion").checked) return;

    const idDisc = selectDisciplina.value;
    const discObj = datosGlobales.catalogoReprogramacion.find(d => d.id === idDisc);
    const dia = document.getElementById("reprog-dia").value;
    const mes = document.getElementById("reprog-mes").value;
    const anio = document.getElementById("reprog-anio").value;
    const horario = document.getElementById("reprog-horario").value;
    const fechaFormateada = `${dia} / ${mes} / ${anio}`;

    datosGlobales.trabajadores.sesionesInscritas.unshift({
      id: "TR-NEW",
      taller: discObj.nombre,
      fecha: fechaFormateada,
      hora: horario,
      sede: "Sede San Miguel"
    });
    renderizarSesionesTrabajador();

    const cajaResultado = document.getElementById("resultado-reprogramacion");
    cajaResultado.innerHTML = `
      Reprogramación confirmada para <strong>${discObj.nombre}</strong> el <strong>${fechaFormateada}</strong> a las <strong>${horario} hrs</strong>.
    `;
    cajaResultado.classList.remove("oculto");
  });

  // --- TRABAJADORES ---
  const toggleNocturno = document.getElementById("toggle-nocturno");
  const estadoNocturno = document.getElementById("estado-nocturno");
  const infoNocturna = document.getElementById("info-nocturna");

  toggleNocturno.addEventListener("change", () => {
    if (toggleNocturno.checked) {
      estadoNocturno.textContent = "Habilitado";
      estadoNocturno.style.color = "#d32f2f";
      estadoNocturno.style.fontWeight = "600";
      infoNocturna.classList.remove("oculto");
    } else {
      estadoNocturno.textContent = "Desactivado";
      estadoNocturno.style.color = "#121212";
      infoNocturna.classList.add("oculto");
    }
  });

  function renderizarSesionesTrabajador() {
    const contenedor = document.getElementById("lista-sesiones-trabajador");
    contenedor.innerHTML = "";

    datosGlobales.trabajadores.sesionesInscritas.forEach((sesion) => {
      const item = document.createElement("div");
      item.className = "item-sesion";
      item.innerHTML = `
        <span class="recordatorio-badge">RECORDATORIO ACTIVO</span>
        <h4>${sesion.taller}</h4>
        <p class="texto-suave">${sesion.fecha} — ${sesion.hora} hrs (${sesion.sede})</p>
        <button class="btn-reprogramar" data-taller="${sesion.taller}">Reprogramar</button>
      `;
      contenedor.appendChild(item);
    });

    document.querySelectorAll(".btn-reprogramar").forEach(btn => {
      btn.addEventListener("click", (e) => {
        mostrarPantallaReprogramacion(e.target.getAttribute("data-taller"));
      });
    });
  }

  // --- ESTUDIANTES ---
  const btnHamburguesa = document.getElementById("btn-hamburguesa-sesiones");
  const menuDesplegable = document.getElementById("menu-sesiones-desplegable");

  btnHamburguesa.addEventListener("click", () => {
    menuDesplegable.classList.toggle("oculto");
    btnHamburguesa.textContent = menuDesplegable.classList.contains("oculto")
      ? "☰ Desplegar Sesiones"
      : "✕ Cerrar Sesiones";
  });

  // --- COMUNIDAD / COMPROBANTE ---
  document.getElementById("form-inscripcion-libre").addEventListener("submit", (e) => {
    e.preventDefault();
    const nombre = document.getElementById("nombre-libre").value;
    const taller = document.getElementById("taller-libre").value;
    const contacto = document.getElementById("contacto-libre").value;
    const codigo = "CV-" + Math.floor(100000 + Math.random() * 900000);

    document.getElementById("area-comprobante").innerHTML = `
      <div class="comprobante-ticket">
        <div class="comprobante-header">COMPROBANTE DE INSCRIPCIÓN</div>
        <p><strong>Código:</strong> ${codigo}</p>
        <p><strong>Participante:</strong> ${nombre}</p>
        <p><strong>Actividad:</strong> ${taller}</p>
        <p><strong>Contacto:</strong> ${contacto}</p>
        <button onclick="window.print()" class="btn btn-negro btn-full">Imprimir / Guardar PDF</button>
      </div>
    `;
  });
});