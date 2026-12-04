
/* =========================================================
   DIRECCIONES HIDRÁULICA PÉREZ
   GENERADOR PROFESIONAL DE PRESUPUESTOS
   ========================================================= */


/* ---------- 1. CONFIGURACIÓN Y ALMACENAMIENTO ---------- */

const CLAVES = {
    borrador: "hp_borrador",
    historial: "hp_historial",
    autor: "hp_autor",
    numero: "hp_numero"
};

const obtener = (clave, defecto = null) => {
    try {
        const valor = localStorage.getItem(clave);
        return valor === null ? defecto : valor;
    } catch (error) {
        console.warn("No se pudo acceder al almacenamiento:", error);
        return defecto;
    }
};

const guardar = (clave, valor) => {
    try {
        localStorage.setItem(clave, valor);
        return true;
    } catch (error) {
        alert("No se pudieron guardar los datos. Revisá el espacio disponible del navegador.");
        return false;
    }
};


/* ---------- 2. ELEMENTOS DEL HTML ---------- */

const numeroPresupuesto = document.getElementById("numero-presupuesto");
const fechaPresupuesto = document.getElementById("fecha-presupuesto");

const nombreCliente = document.getElementById("nombre-cliente");
const nombreVehiculo = document.getElementById("nombre-vehiculo");
const nombreAutor = document.getElementById("nombre-autor");

const listaItems = document.getElementById("lista-items");

const totalPresupuesto = document.getElementById("total-presupuesto");

const botonAgregar = document.getElementById("agregar-item");
const botonGuardarDatos = document.getElementById("guardar-datos");
const botonGuardarPresupuesto = document.getElementById("guardar-presupuesto");
const botonGenerarPDF = document.getElementById("generar-pdf");
const botonLimpiar = document.getElementById("limpiar-formulario");

const tipoPresupuesto = document.getElementById("tipo-presupuesto");

const condicionesReparacion = document.getElementById("condiciones-reparacion");
const condicionesCremallera = document.getElementById("condiciones-cremallera-nueva");

const historialContenedor = document.getElementById("historial-presupuestos");


/* ---------- 3. FUNCIONES GENERALES ---------- */

function obtenerFechaActual() {
    const hoy = new Date();

    const año = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    return `${año}-${mes}-${dia}`;
}


function formatearMoneda(valor) {
    return new Intl.NumberFormat("es-AR", {
        style: "currency",
        currency: "ARS",
        minimumFractionDigits: 0,
        maximumFractionDigits: 2
    }).format(valor);
}


function obtenerNumero() {
    return numeroPresupuesto.value.trim();
}


function extraerNumero(texto) {
    const coincidencia = texto.match(/(\d+)$/);
    return coincidencia ? Number(coincidencia[1]) : 198;
}


/* ---------- 4. NUMERACIÓN AUTOMÁTICA ---------- */

function inicializarNumeracion() {
    const numeroGuardado = Number(obtener(CLAVES.numero, "198"));

    if (!numeroPresupuesto.value.trim()) {
        numeroPresupuesto.value = `PRE-${numeroGuardado}`;
    }

    const numeroActual = extraerNumero(numeroPresupuesto.value);

    if (!obtener(CLAVES.numero)) {
        guardar(CLAVES.numero, String(numeroActual));
    }
}


/* ---------- 5. AGREGAR Y ELIMINAR ÍTEMS ---------- */

function crearItem(descripcion = "", cantidad = 1, precio = "") {

    const fila = document.createElement("tr");
    fila.className = "item-presupuesto";

    const celdaDescripcion = document.createElement("td");

    const campoDescripcion = document.createElement("textarea");
    campoDescripcion.className = "descripcion-item";
    campoDescripcion.placeholder = "Descripción del trabajo o repuesto";
    campoDescripcion.rows = 2;
    campoDescripcion.value = descripcion;

    celdaDescripcion.appendChild(campoDescripcion);


    const celdaCantidad = document.createElement("td");

    const campoCantidad = document.createElement("input");
    campoCantidad.type = "number";
    campoCantidad.className = "cantidad-item";
    campoCantidad.min = "1";
    campoCantidad.step = "1";
    campoCantidad.value = cantidad;

    celdaCantidad.appendChild(campoCantidad);


    const celdaPrecio = document.createElement("td");

    const campoPrecio = document.createElement("input");
    campoPrecio.type = "number";
    campoPrecio.className = "precio-item";
    campoPrecio.min = "0";
    campoPrecio.step = "0.01";
    campoPrecio.placeholder = "0";
    campoPrecio.value = precio;

    celdaPrecio.appendChild(campoPrecio);


    const celdaTotal = document.createElement("td");

    const total = document.createElement("span");
    total.className = "total-item";
    total.textContent = "$0";

    celdaTotal.appendChild(total);


    const celdaAccion = document.createElement("td");
    celdaAccion.className = "columna-acciones";

    const botonEliminar = document.createElement("button");
    botonEliminar.type = "button";
    botonEliminar.className = "eliminar-item";
    botonEliminar.textContent = "Eliminar";
    botonEliminar.setAttribute("aria-label", "Eliminar artículo");

    botonEliminar.addEventListener("click", () => {

        if (listaItems.children.length <= 1) {
            alert("El presupuesto debe tener al menos un ítem.");
            return;
        }

        fila.remove();
        actualizarTotales();
        guardarBorradorAutomatico();

    });

    celdaAccion.appendChild(botonEliminar);


    fila.append(
        celdaDescripcion,
        celdaCantidad,
        celdaPrecio,
        celdaTotal,
        celdaAccion
    );

    listaItems.appendChild(fila);

    actualizarTotales();

    return fila;
}


/* Agregar un nuevo ítem */

botonAgregar.addEventListener("click", () => {

    crearItem();

    guardarBorradorAutomatico();

});


/* ---------- 6. CÁLCULO AUTOMÁTICO ---------- */

function actualizarTotales() {

    let totalGeneral = 0;

    const filas = listaItems.querySelectorAll(".item-presupuesto");

    filas.forEach(fila => {

        const cantidad = Math.max(
            0,
            Number(fila.querySelector(".cantidad-item").value) || 0
        );

        const precio = Math.max(
            0,
            Number(fila.querySelector(".precio-item").value) || 0
        );

        const subtotal = cantidad * precio;

        fila.querySelector(".total-item").textContent =
            formatearMoneda(subtotal);

        totalGeneral += subtotal;

    });

    totalPresupuesto.textContent = formatearMoneda(totalGeneral);

    return totalGeneral;
}


/* Escuchar cambios en cantidades y precios */

listaItems.addEventListener("input", evento => {

    if (
        evento.target.classList.contains("cantidad-item") ||
        evento.target.classList.contains("precio-item")
    ) {
        actualizarTotales();
    }

    guardarBorradorAutomatico();

});


/* ---------- 7. TIPO DE PRESUPUESTO Y GARANTÍA ---------- */

function actualizarCondiciones() {

    const esReparacion = tipoPresupuesto.value === "reparacion";

    condicionesReparacion.hidden = !esReparacion;
    condicionesCremallera.hidden = esReparacion;

    guardarBorradorAutomatico();

}

tipoPresupuesto.addEventListener("change", actualizarCondiciones);


/* ---------- 8. GUARDADO AUTOMÁTICO DEL BORRADOR ---------- */

function obtenerDatosFormulario() {

    const items = [];

    document.querySelectorAll(".item-presupuesto").forEach(fila => {

        items.push({

            descripcion: fila.querySelector(".descripcion-item").value,

            cantidad: fila.querySelector(".cantidad-item").value,

            precio: fila.querySelector(".precio-item").value

        });

    });


    return {

        numero: numeroPresupuesto.value,

        fecha: fechaPresupuesto.value,

        cliente: nombreCliente.value,

        vehiculo: nombreVehiculo.value,

        autor: nombreAutor.value,

        tipo: tipoPresupuesto.value,

        items: items

    };

}


function guardarBorradorAutomatico() {

    const datos = obtenerDatosFormulario();

    guardar(CLAVES.borrador, JSON.stringify(datos));

}


/* Guardar cuando se modifica cualquier campo */

document.querySelectorAll(
    "#numero-presupuesto, #fecha-presupuesto, #nombre-cliente, #nombre-vehiculo, #nombre-autor"
).forEach(campo => {

    campo.addEventListener("input", guardarBorradorAutomatico);

    campo.addEventListener("change", guardarBorradorAutomatico);

});


/* ---------- 9. RECUPERAR BORRADOR ---------- */

function recuperarBorrador() {

    const borrador = obtener(CLAVES.borrador);

    if (!borrador) return;

    try {

        const datos = JSON.parse(borrador);

        numeroPresupuesto.value = datos.numero || numeroPresupuesto.value;

        fechaPresupuesto.value = datos.fecha || obtenerFechaActual();

        nombreCliente.value = datos.cliente || "";

        nombreVehiculo.value = datos.vehiculo || "";

        nombreAutor.value = datos.autor || "";

        tipoPresupuesto.value = datos.tipo || "reparacion";

        if (Array.isArray(datos.items) && datos.items.length > 0) {

            listaItems.innerHTML = "";

            datos.items.forEach(item => {

                crearItem(
                    item.descripcion || "",
                    item.cantidad || 1,
                    item.precio || ""
                );

            });

        }

    } catch (error) {

        console.error("No se pudo recuperar el borrador:", error);

    }

    actualizarCondiciones();
    actualizarTotales();

}


/* ---------- 10. GUARDAR DATOS DEL AUTOR ---------- */

botonGuardarDatos.addEventListener("click", () => {

    const autor = nombreAutor.value.trim();

    if (!autor) {

        alert("Ingresá el nombre del autor antes de guardar.");
        nombreAutor.focus();
        return;

    }

    if (guardar(CLAVES.autor, autor)) {

        guardarBorradorAutomatico();

        alert("¡Datos del autor guardados correctamente!");

    }

});


function recuperarDatosAutor() {

    const autorGuardado = obtener(CLAVES.autor);

    if (autorGuardado && !nombreAutor.value) {
        nombreAutor.value = autorGuardado;
    }

}


/* ---------- 11. HISTORIAL DE PRESUPUESTOS ---------- */

function obtenerHistorial() {

    try {

        return JSON.parse(obtener(CLAVES.historial, "[]")) || [];

    } catch (error) {

        return [];

    }

}


function guardarEnHistorial(datos) {

    const historial = obtenerHistorial();

    const indiceExistente = historial.findIndex(
        presupuesto => presupuesto.numero === datos.numero
    );

    const registro = {

        ...datos,

        fechaGuardado: new Date().toISOString(),

        total: actualizarTotales()

    };

    if (indiceExistente !== -1) {

        historial[indiceExistente] = registro;

    } else {

        historial.unshift(registro);

    }

    // Conservamos los últimos 100 presupuestos

    const historialLimitado = historial.slice(0, 100);

    return guardar(
        CLAVES.historial,
        JSON.stringify(historialLimitado)
    );

}


botonGuardarPresupuesto.addEventListener("click", () => {

    if (!nombreCliente.value.trim()) {

        alert("Ingresá el nombre del cliente antes de guardar.");
        nombreCliente.focus();
        return;

    }

    if (!nombreVehiculo.value.trim()) {

        alert("Ingresá el vehículo antes de guardar.");
        nombreVehiculo.focus();
        return;

    }

    const datos = obtenerDatosFormulario();

    datos.total = actualizarTotales();

    if (guardarEnHistorial(datos)) {

        guardarBorradorAutomatico();

        mostrarHistorial();

        alert("¡Presupuesto guardado correctamente!");

    }

});


/* ---------- 12. MOSTRAR HISTORIAL ---------- */

function mostrarHistorial() {

    const historial = obtenerHistorial();

    historialContenedor.innerHTML = "";

    if (historial.length === 0) {

        const mensaje = document.createElement("p");

        mensaje.textContent = "Todavía no hay presupuestos guardados.";

        historialContenedor.appendChild(mensaje);

        return;

    }


    historial.forEach((presupuesto, indice) => {

        const tarjeta = document.createElement("div");

        tarjeta.style.padding = "15px";
        tarjeta.style.marginBottom = "10px";
        tarjeta.style.background = "#ffffff";
        tarjeta.style.border = "1px solid #e5e8ec";
        tarjeta.style.borderRadius = "8px";

        const titulo = document.createElement("strong");

        titulo.textContent =
            `${presupuesto.numero} | ${presupuesto.cliente}`;

        const detalle = document.createElement("p");

        detalle.textContent =
            `${presupuesto.vehiculo} | ${formatearMoneda(presupuesto.total || 0)}`;

        const botonCargar = document.createElement("button");

        botonCargar.type = "button";
        botonCargar.textContent = "RECUPERAR PRESUPUESTO";
        botonCargar.style.marginTop = "10px";
        botonCargar.style.padding = "8px 12px";
        botonCargar.style.background = "#d52b35";
        botonCargar.style.color = "white";
        botonCargar.style.border = "none";
        botonCargar.style.borderRadius = "5px";

        botonCargar.addEventListener("click", () => {

            if (!confirm("¿Querés cargar este presupuesto? Se reemplazarán los datos actuales.")) {
                return;
            }

            cargarPresupuesto(presupuesto);

        });


        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";
        botonEliminar.textContent = "ELIMINAR";
        botonEliminar.style.marginLeft = "8px";
        botonEliminar.style.marginTop = "10px";
        botonEliminar.style.padding = "8px 12px";
        botonEliminar.style.background = "#eeeeee";
        botonEliminar.style.color = "#333333";
        botonEliminar.style.border = "none";
        botonEliminar.style.borderRadius = "5px";

        botonEliminar.addEventListener("click", () => {

            if (!confirm("¿Eliminar este presupuesto del historial?")) {
                return;
            }

            eliminarPresupuesto(indice);

        });


        tarjeta.append(
            titulo,
            detalle,
            botonCargar,
            botonEliminar
        );

        historialContenedor.appendChild(tarjeta);

    });

}


/* ---------- 13. RECUPERAR UN PRESUPUESTO ---------- */

function cargarPresupuesto(datos) {

    numeroPresupuesto.value = datos.numero || "";

    fechaPresupuesto.value = datos.fecha || obtenerFechaActual();

    nombreCliente.value = datos.cliente || "";

    nombreVehiculo.value = datos.vehiculo || "";

    nombreAutor.value = datos.autor || "";

    tipoPresupuesto.value = datos.tipo || "reparacion";

    listaItems.innerHTML = "";

    if (Array.isArray(datos.items) && datos.items.length > 0) {

        datos.items.forEach(item => {

            crearItem(
                item.descripcion || "",
                item.cantidad || 1,
                item.precio || ""
            );

        });

    } else {

        crearItem();

    }

    actualizarCondiciones();
    actualizarTotales();
    guardarBorradorAutomatico();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

}


/* ---------- 14. ELIMINAR DEL HISTORIAL ---------- */

function eliminarPresupuesto(indice) {

    const historial = obtenerHistorial();

    historial.splice(indice, 1);

    if (guardar(CLAVES.historial, JSON.stringify(historial))) {

        mostrarHistorial();

    }

}


/* ---------- 15. GENERAR PDF ---------- */

botonGenerarPDF.addEventListener("click", () => {

    if (!nombreCliente.value.trim()) {

        alert("Ingresá el nombre del cliente antes de generar el PDF.");
        nombreCliente.focus();
        return;

    }

    if (!nombreVehiculo.value.trim()) {

        alert("Ingresá el vehículo antes de generar el PDF.");
        nombreVehiculo.focus();
        return;

    }

    actualizarTotales();

    guardarBorradorAutomatico();

    // Guardamos también el presupuesto en el historial.
    if (!guardarEnHistorial(obtenerDatosFormulario())) {
        return;
    }

    mostrarHistorial();

    document.title = `Presupuesto-${obtenerNumero()}-Hidraulica-Perez`;

    window.print();

});


/* ---------- 16. CREAR NUEVO PRESUPUESTO ---------- */

botonLimpiar.addEventListener("click", () => {

    if (!confirm("¿Crear un nuevo presupuesto? El borrador actual se reemplazará.")) {
        return;
    }

    const numeroActual = extraerNumero(numeroPresupuesto.value);

    const nuevoNumero = numeroActual + 1;

    guardar(CLAVES.numero, String(nuevoNumero));

    numeroPresupuesto.value = `PRE-${nuevoNumero}`;

    fechaPresupuesto.value = obtenerFechaActual();

    nombreCliente.value = "";

    nombreVehiculo.value = "";

    nombreAutor.value = obtener(CLAVES.autor, "");

    tipoPresupuesto.value = "reparacion";

    listaItems.innerHTML = "";

    crearItem();

    actualizarCondiciones();
    actualizarTotales();

    guardarBorradorAutomatico();

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });

});


/* ---------- 17. INICIALIZACIÓN DEL GENERADOR ---------- */

function iniciarGenerador() {

    inicializarNumeracion();

    fechaPresupuesto.value = obtenerFechaActual();

    recuperarBorrador();

    recuperarDatosAutor();

    actualizarCondiciones();

    actualizarTotales();

    mostrarHistorial();
const primeraFila = listaItems.querySelector(".item-presupuesto");
const botonEliminarInicial = primeraFila?.querySelector(".eliminar-item");

botonEliminarInicial?.addEventListener("click", () => {

    if (listaItems.children.length <= 1) {
        alert("El presupuesto debe tener al menos un ítem.");
        return;
    }

    primeraFila.remove();
    actualizarTotales();
    guardarBorradorAutomatico();

});
    guardarBorradorAutomatico();

    console.log("Hidráulica Pérez: generador iniciado correctamente.");

}


// Iniciar cuando el HTML esté cargado.

iniciarGenerador();
