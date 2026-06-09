// Variable global para almacenar los departamentos reales de la hoja
let departamentosData = [];

// Inicializar la aplicación al cargar la página
document.addEventListener("DOMContentLoaded", async () => {
    await cargarYSincronizarDatos();

    // Evento para el botón Sincronizar Datos de tu interfaz
    const btnSync = document.getElementById("btn-sync");
    if (btnSync) {
        btnSync.addEventListener("click", async () => {
            btnSync.textContent = "🔄 Sincronizando...";
            btnSync.disabled = true;
            await cargarYSincronizarDatos();
            btnSync.textContent = "🔄 Sincronizar Datos";
            btnSync.disabled = false;
        });
    }
});

/**
 * Llama a la API de la hoja de cálculo y actualiza la matriz
 */
async function cargarYSincronizarDatos() {
    departamentosData = await obtenerDatosEdificio();
    
    if (departamentosData.length === 0) {
        console.warn("No se encontraron registros activos en la base de datos.");
    }
    
    renderMatrix();
}

/**
 * Renderiza la matriz de 10 pisos (Del 10 al 1) usando datos reales
 */
function renderMatrix() {
    const gridContainer = document.getElementById("building-grid");
    if (!gridContainer) return;
    
    gridContainer.innerHTML = "";

    // Bucle para construir desde el Piso 10 hasta el Piso 1
    for (let piso = 10; piso >= 1; piso--) {
        const floorRow = document.createElement("div");
        floorRow.classList.add("floor-row");

        const floorLabel = document.createElement("div");
        floorLabel.classList.add("floor-label");
        floorLabel.textContent = `Piso ${piso}`;
        floorRow.appendChild(floorLabel);

        const apartmentsDiv = document.createElement("div");
        apartmentsDiv.classList.add("apartments");

        for (let apt = 1; apt <= 4; apt++) {
            const aptId = `${piso}${apt.toString().padStart(2, '0')}`;
            
            let data = departamentosData.find(d => d.id === aptId);

            // Estructura por defecto si no existe en el Excel
            if (!data) {
                data = {
                    id: aptId,
                    inquilino: "Sin Registrar",
                    alquiler: 0, mantenimiento: 0, limpieza: 0, seguridad: 0, agua: 0, electricidad: 0,
                    total: 0,
                    estado: "Al día"
                };
            }

            const btn = document.createElement("button");
            btn.classList.add("apt-btn");
            btn.textContent = aptId;

            // Clases de estado estrictas
            if (data.estado === "Al día") {
                btn.classList.add("al-dia");
            } else if (data.estado === "Monto pendiente") {
                btn.classList.add("monto-pendiente");
            } else if (data.estado === "Con deuda") {
                btn.classList.add("con-deuda");
            } else {
                btn.classList.add("al-dia");
            }

            btn.addEventListener("click", () => mostrarDetalle(data));
            apartmentsDiv.appendChild(btn);
        }

        floorRow.appendChild(apartmentsDiv);
        gridContainer.appendChild(floorRow);
    }
}

/**
 * Muestra el panel derecho dinámicamente basado en los datos reales del departamento
 */
function mostrarDetalle(data) {
    const content = document.getElementById("detail-content");
    if (!content) return;
    
    // Mapeo de clases de Bootstrap combinadas con tus colores personalizados
    let badgeColor = "bg-success";
    if (data.estado === "Monto pendiente") badgeColor = "bg-warning text-dark";
    if (data.estado === "Con deuda") badgeColor = "bg-danger";

    // Forzar conversión a números para evitar fallos de renderizado (.toFixed)
    const alquiler = Number(data.alquiler) || 0;
    const mantenimiento = Number(data.mantenimiento) || 0;
    const limpieza = Number(data.limpieza) || 0;
    const seguridad = Number(data.seguridad) || 0;
    const agua = Number(data.agua) || 0;
    const electricidad = Number(data.electricidad) || 0;
    const total = Number(data.total) || 0;

    let htmlContent = "";

    // RENDERIZADO CONDICIONAL CON BOOTSTRAP
    if (data.estado === "Al día") {
        htmlContent = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="fw-bold mb-0">Depto ${data.id}</h4>
                <span class="badge ${badgeColor} fs-6 px-3 py-2">${data.estado}</span>
            </div>
            
            <div class="mb-4">
                <small class="text-uppercase fw-bold text-muted d-block mb-1" style="font-size: 0.75rem;">Inquilino / Propietario</small>
                <h5 class="fw-bold text-dark mb-0">${data.inquilino}</h5>
            </div>
            
            <p class="text-uppercase fw-bold text-muted mb-2" style="font-size: 0.75rem; letter-spacing: 0.5px;">Desglose de Conceptos</p>
            
            <table class="table table-hover align-middle mb-4">
                <tbody>
                    <tr><td class="text-secondary ps-0">Alquiler Base</td><td class="text-end fw-semibold pe-0">${alquiler.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Mantenimiento</td><td class="text-end fw-semibold pe-0">${mantenimiento.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Limpieza</td><td class="text-end fw-semibold pe-0">${limpieza.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Seguridad</td><td class="text-end fw-semibold pe-0">${seguridad.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Agua</td><td class="text-end fw-semibold pe-0">${agua.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Electricidad</td><td class="text-end fw-semibold pe-0">${electricidad.toFixed(2)} Bs.</td></tr>
                    <tr class="table-light fw-bold fs-5"><td class="ps-2 py-3">Monto Total:</td><td class="text-end text-danger pe-2 py-3">${total.toFixed(2)} Bs.</td></tr>
                </tbody>
            </table>
        `;
    } else if (data.estado === "Monto pendiente") {
        htmlContent = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="fw-bold mb-0">Depto ${data.id}</h4>
                <span class="badge ${badgeColor} fs-6 px-3 py-2">${data.estado}</span>
            </div>
            
            <div class="card p-4 text-center border-0 bg-light mb-4 shadow-sm">
                <p class="fw-bold text-dark mb-3" style="font-size: 0.85rem; letter-spacing: 0.5px;">📱 ESCANEE AQUÍ PARA PAGAR</p>
                <div class="d-flex justify-content-center">
                    <img src="assets/qrs/miqr.jpeg" class="img-fluid rounded border shadow-sm p-2 bg-white" alt="QR de Pago" 
                         style="width: 240px !important; height: 240px !important; object-fit: contain;"
                         onerror="this.onerror=null; console.error('No se pudo encontrar miqr.jpeg en assets/qrs/');">
                </div>
            </div>
            
            <div class="mb-3">
                <small class="text-uppercase fw-bold text-muted d-block mb-1" style="font-size: 0.75rem;">Inquilino / Propietario</small>
                <h5 class="fw-bold text-dark mb-0">${data.inquilino}</h5>
            </div>
            
            <div class="alert alert-warning d-flex justify-content-between align-items-center py-3 mb-4" role="alert">
                <strong class="mb-0">Monto pendiente:</strong>
                <span class="fs-4 fw-bold text-dark">${total.toFixed(2)} Bs.</span>
            </div>
            
            <div class="card p-3 border-light bg-white shadow-sm">
                <label class="form-label fw-bold text-dark mb-1" style="font-size: 0.9rem;">📷 Registrar Comprobante de Pago</label>
                <p class="text-muted mb-3" style="font-size: 0.75rem;">Seleccione la foto o captura del voucher:</p>
                <input type="file" class="form-control form-control-sm mb-3" id="voucher-file">
                <button class="btn btn-primary w-100 fw-bold py-2 shadow-sm" onclick="registrarVoucher('${data.id}')">🔵 Registrar y Validar Pago</button>
            </div>
        `;
    } else if (data.estado === "Con deuda") {
        htmlContent = `
            <div class="d-flex justify-content-between align-items-center mb-4">
                <h4 class="fw-bold mb-0">Depto ${data.id}</h4>
                <span class="badge ${badgeColor} fs-6 px-3 py-2">${data.estado}</span>
            </div>
            
            <div class="card p-4 text-center border-0 bg-light mb-4 shadow-sm">
                <p class="fw-bold text-dark mb-3" style="font-size: 0.85rem; letter-spacing: 0.5px;">📱 ESCANEE AQUÍ PARA PAGAR</p>
                <div class="d-flex justify-content-center">
                    <img src="assets/qrs/miqr.jpeg" class="img-fluid rounded border shadow-sm p-2 bg-white" alt="QR de Pago" 
                         style="width: 240px !important; height: 240px !important; object-fit: contain;"
                         onerror="this.onerror=null; console.error('No se pudo encontrar miqr.jpeg en assets/qrs/');">
                </div>
            </div>

            <div class="mb-3">
                <small class="text-uppercase fw-bold text-muted d-block mb-1" style="font-size: 0.75rem;">Inquilino / Propietario</small>
                <h5 class="fw-bold text-dark mb-0">${data.inquilino}</h5>
            </div>
            
            <p class="text-uppercase fw-bold text-muted mb-2" style="font-size: 0.75rem;">Desglose de Conceptos</p>
            <table class="table table-sm table-hover align-middle mb-4" style="font-size: 0.9rem;">
                <tbody>
                    <tr><td class="text-secondary ps-0">Alquiler Base</td><td class="text-end pe-0">${alquiler.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Mantenimiento</td><td class="text-end pe-0">${mantenimiento.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Limpieza</td><td class="text-end pe-0">${limpieza.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Seguridad</td><td class="text-end pe-0">${seguridad.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Agua</td><td class="text-end pe-0">${agua.toFixed(2)} Bs.</td></tr>
                    <tr><td class="text-secondary ps-0">Electricidad</td><td class="text-end pe-0">${electricidad.toFixed(2)} Bs.</td></tr>
                    <tr class="table-danger fw-bold fs-5"><td class="ps-2 py-2">Total Acumulado:</td><td class="text-end text-danger pe-2 py-2">${total.toFixed(2)} Bs.</td></tr>
                </tbody>
            </table>

            <div class="card p-3 border-light bg-white shadow-sm">
                <label class="form-label fw-bold text-dark mb-1" style="font-size: 0.9rem;">📷 Registrar Comprobante de Pago</label>
                <p class="text-muted mb-3" style="font-size: 0.75rem;">Seleccione la foto o captura del voucher:</p>
                <input type="file" class="form-control form-control-sm mb-3" id="voucher-file">
                <button class="btn btn-primary w-100 fw-bold py-2 shadow-sm" onclick="registrarVoucher('${data.id}')">🔵 Registrar y Validar Pago</button>
            </div>
        `;
    }

    content.innerHTML = htmlContent;
}

/**
 * Acción del botón para subir el comprobante
 */
function registrarVoucher(deptoId) {
    const fileInput = document.getElementById("voucher-file");
    if (fileInput && fileInput.files.length === 0) {
        alert("Por favor, seleccione un archivo de imagen antes de guardar.");
        return;
    }
    alert(`Comprobante del Depto ${deptoId} cargado temporalmente. Los cambios se verán reflejados cuando se validen en Google Sheets.`);
}

// Vinculación global explícita para evitar fallos de alcance en eventos HTML dinámicos
window.registrarVoucher = registrarVoucher;