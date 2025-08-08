// URL de la API donde están los clientes
const API_URL = "http://localhost:8080/api/clientes"; // ajustar segun el puerto

// Variable para manejar el modal de Bootstrap
let modal;

// Cuando la página termine de cargar, ejecutar esto
document.addEventListener("DOMContentLoaded", () => {
  // Inicializar el modal de Bootstrap
  modal = new bootstrap.Modal(document.getElementById("modalCliente"));
  // Cargar la lista de clientes al iniciar
  listarClientes();
});

// Función para mostrar alertas (mensajes de éxito, error, etc.)
function setAlert(el, message, type = "success") {
  el.className = `alert alert-${type}`;
  el.textContent = message;
}

// Función para limpiar/ocultar alertas
function clearAlert(el) {
  el.className = "alert d-none";
  el.textContent = "";
}

// Función principal que carga la tabla de clientes
async function listarClientes() {
  // Obtener el elemento tbody de la tabla
  const tbody = document.getElementById("tabla-clientes");
  
  // Mostrar mensaje de carga mientras se obtienen los datos
  tbody.innerHTML = "<tr><td colspan=6 class='text-center text-muted'>Cargando...</td></tr>";
  
  // Limpiar cualquier alerta global previa
  clearAlert(document.getElementById("alert-global"));

  try {
    // Realizar petición GET a la API para obtener todos los clientes
    const resp = await fetch(API_URL);
    
    // Verificar si la respuesta es exitosa
    if (!resp.ok) throw new Error(`Error al listar (${resp.status})`);
    
    // Convertir la respuesta a JSON
    const data = await resp.json();

    // Limpiar el contenido de la tabla
    tbody.innerHTML = "";
    
    // Verificar si hay datos para mostrar
    if (!data || data.length === 0) {
      tbody.innerHTML = "<tr><td colspan=6 class='text-center text-muted'>Sin registros</td></tr>";
      return;
    }

    // Recorrer cada cliente y crear una fila en la tabla
    data.forEach(c => {
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>${c.id ?? ""}</td>
        <td>${c.ci ?? ""}</td>
        <td>${c.nombres ?? ""}</td>
        <td>${c.apellidos ?? ""}</td>
        <td>${c.contacto ?? ""}</td>
        <td class="text-center">
          <button class="btn btn-sm btn-warning me-2" onclick="editarCliente(${c.id})">Editar</button>
          <button class="btn btn-sm btn-danger" onclick="eliminarCliente(${c.id})">Eliminar</button>
        </td>`;
      // Agregar la fila a la tabla
      tbody.appendChild(tr);
    });
  } catch (e) {
    // Manejar errores: mostrar alerta y mensaje de error en la tabla
    const a = document.getElementById("alert-global");
    setAlert(a, e.message || "No se pudo obtener la lista", "danger");
    a.classList.remove("d-none");
    tbody.innerHTML = "<tr><td colspan=6 class='text-center text-danger'>Error al cargar</td></tr>";
  }
}

// Función que abre el modal para crear un nuevo cliente
function abrirModalNuevo() {
  // Limpiar el formulario
  limpiarFormulario();
  // Quitar cualquier mensaje de error anterior
  clearAlert(document.getElementById("alert-modal"));
  // Mostrar el modal
  modal.show();
}

// Función para guardar un cliente (crear nuevo o editar existente)
async function guardarCliente() {
  // Obtener el botón de guardar y el elemento de alertas
  const btn = document.getElementById("btn-guardar");
  const a = document.getElementById("alert-modal");
  clearAlert(a);

  // Obtener el ID (si existe, significa que estamos editando)
  const id = document.getElementById("cliente-id").value;
  
  // Crear objeto con los datos del formulario
  const cliente = {
    ci: document.getElementById("ci").value.trim(),
    nombres: document.getElementById("nombres").value.trim(),
    apellidos: document.getElementById("apellidos").value.trim(),
    contacto: document.getElementById("contacto").value.trim()
  };

  // Verificar que todos los campos estén llenos
  if (!cliente.ci || !cliente.nombres || !cliente.apellidos || !cliente.contacto) {
    setAlert(a, "Completa todos los campos obligatorios.", "warning");
    a.classList.remove("d-none");
    return;
  }

  // Cambiar el botón para mostrar que está guardando
  btn.disabled = true; btn.innerText = "Guardando...";
  
  try {
    // Decidir si es crear (POST) o editar (PUT)
    const method = id ? "PUT" : "POST";
    const url = id ? `${API_URL}/${id}` : API_URL;
    
    // Enviar los datos a la API
    const resp = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cliente)
    });

    // Si hay error, lanzar excepción
    if (!resp.ok) {
      let msg = `Error ${resp.status}`;
      try { const err = await resp.json(); msg += `: ${JSON.stringify(err)}`; } catch { /* ignore */ }
      throw new Error(msg);
    }

    // Si todo salió bien, cerrar modal y recargar tabla
    modal.hide();
    mostrarGlobal("Guardado correctamente.");
    listarClientes();
  } catch (e) {
    // Si hay error, mostrarlo en el modal
    setAlert(a, e.message || "No se pudo guardar", "danger");
    a.classList.remove("d-none");
  } finally {
    // Siempre restaurar el botón
    btn.disabled = false; btn.innerText = "Guardar";
  }
}

// Función para editar un cliente existente
async function editarCliente(id) {
  const a = document.getElementById("alert-modal");
  clearAlert(a);

  try {
    // Obtener los datos del cliente desde la API
    const resp = await fetch(`${API_URL}/${id}`);
    if (!resp.ok) throw new Error(`No se pudo cargar el cliente ${id}`);
    const c = await resp.json();

    // Llenar el formulario con los datos del cliente
    document.getElementById("cliente-id").value = c.id ?? "";
    document.getElementById("ci").value = c.ci ?? "";
    document.getElementById("nombres").value = c.nombres ?? "";
    document.getElementById("apellidos").value = c.apellidos ?? "";
    document.getElementById("contacto").value = c.contacto ?? "";
    
    // Mostrar el modal
    modal.show();
  } catch (e) {
    // Si hay error, mostrar mensaje global
    mostrarGlobal(e.message || "No se pudo abrir el modal de edición", "danger");
  }
}

// Función para eliminar un cliente
async function eliminarCliente(id) {
  // Pedir confirmación al usuario
  if (!confirm("¿Eliminar este cliente?")) return;
  
  try {
    // Enviar petición DELETE a la API
    const resp = await fetch(`${API_URL}/${id}`, { method: "DELETE" });
    if (resp.status !== 204 && !resp.ok) throw new Error(`No se pudo eliminar (${resp.status})`);
    
    // Si se eliminó correctamente, mostrar mensaje y recargar tabla
    mostrarGlobal("Eliminado correctamente.");
    listarClientes();
  } catch (e) {
    // Si hay error, mostrar mensaje
    mostrarGlobal(e.message || "Error al eliminar", "danger");
  }
}

// Función para limpiar todos los campos del formulario
function limpiarFormulario() {
  document.getElementById("cliente-id").value = "";
  document.getElementById("ci").value = "";
  document.getElementById("nombres").value = "";
  document.getElementById("apellidos").value = "";
  document.getElementById("contacto").value = "";
}

// Función para mostrar mensajes globales (fuera del modal)
function mostrarGlobal(msg, type = "success") {
  const a = document.getElementById("alert-global");
  setAlert(a, msg, type);
  a.classList.remove("d-none");
  // Ocultar el mensaje después de 2.5 segundos
  setTimeout(() => a.classList.add("d-none"), 2500);
}