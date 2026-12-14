// ========================================
// CUSTOM STOREE - PANEL ADMINISTRATIVO
// ========================================


// 1. CONEXIÓN CON SUPABASE

const SUPABASE_URL = "https://excoklvfjznossrkdfrd.supabase.co";

const SUPABASE_KEY = "sb_publishable_4MmDCYSrf-9Rgmvp5gikfQ_lrbyFzh3";

const cliente = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// 3. ELEMENTOS HTML

const login = document.getElementById("login");
const panel = document.getElementById("panel");

const mensajeLogin = document.getElementById("mensajeLogin");
const mensajeAdmin = document.getElementById("mensajeAdmin");

const listaProductos = document.getElementById("listaProductos");
const ADMIN_UID = "bf828c48-58e0-4167-81de-a82c2cc35730";

// 4. INICIAR SESIÓN

document.getElementById("btnLogin").addEventListener("click", iniciarSesion);

async function iniciarSesion() {

    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;

    const { data, error } = await cliente.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        mensajeLogin.textContent = "Correo o contraseña incorrectos.";
        return;
    }

    if (data.user.id !== ADMIN_UID) {
        await cliente.auth.signOut();
        mensajeLogin.textContent = "No tenés permiso para administrar.";
        return;
    }

    mostrarPanel();
}


// 5. MOSTRAR PANEL

function mostrarPanel() {

    login.style.display = "none";
    panel.style.display = "block";

    cargarProductos();
}


// 6. CERRAR SESIÓN

document.getElementById("btnCerrarSesion")
    .addEventListener("click", async () => {

        await cliente.auth.signOut();

        panel.style.display = "none";
        login.style.display = "block";

    });


// 7. COMPROBAR SESIÓN EXISTENTE

async function comprobarSesion() {

    const { data } = await cliente.auth.getSession();

    const usuario = data.session?.user;

    if (usuario && usuario.id === ADMIN_UID) {
        mostrarPanel();
    }

}

comprobarSesion();
// 8. CARGAR PRODUCTOS

async function cargarProductos() {

    const { data, error } = await cliente
        .from("productos")
        .select("*")
        .order("id");

    if (error) {
        console.error(error);
        listaProductos.textContent = "Error al cargar productos.";
        return;
    }

    listaProductos.innerHTML = "";

    data.forEach(producto => {

        const elemento = document.createElement("div");

        elemento.classList.add("producto-admin");

        const foto = cliente.storage
            .from("producto")
            .getPublicUrl(producto.imagen_url);

        elemento.innerHTML = `
            <img
                src="${foto.data.publicUrl}"
                alt="${producto.nombre}"
                style="width:60px; height:60px; object-fit:cover; border-radius:8px;"
            >

            <div>
                <strong>${producto.nombre}</strong>
             <p>${producto.precio !== null ? "Gs. " + Number(producto.precio).toLocaleString("es-PY") : "Consultar precio"}</p>
                <small>${producto.activo ? "Publicado" : "Oculto"}</small>
            </div>

            <button class="editar">Editar</button>
            <button class="estado">
                ${producto.activo ? "Ocultar" : "Publicar"}
            </button>
            <button class="eliminar">Eliminar</button>
        `;

        elemento.querySelector(".editar").onclick = () =>
            editarProducto(producto);

        elemento.querySelector(".estado").onclick = () =>
            cambiarEstado(producto);

        elemento.querySelector(".eliminar").onclick = () =>
            eliminarProducto(producto);

        listaProductos.appendChild(elemento);

    });

}


// 9. GUARDAR PRODUCTO NUEVO

document.getElementById("btnGuardar")
    .addEventListener("click", guardarProducto);

async function guardarProducto() {

    const nombre = document.getElementById("nombre").value.trim();
    const descripcion = document.getElementById("descripcion").value;
    const precioTexto = document.getElementById("precio").value;
    const archivo = document.getElementById("imagen").files[0];
const categoria = document.getElementById("categoria").value;

    if (!nombre || !archivo) {
        mensajeAdmin.textContent = "Ingresá un nombre y seleccioná una fotografía.";
        return;
    }

    const precio = precioTexto === "" ? null : Number(precioTexto);

    if (precio !== null && (!Number.isFinite(precio) || precio < 0)) {
        mensajeAdmin.textContent = "Ingresá un precio válido.";
        return;
    }

    mensajeAdmin.textContent = "Guardando producto...";

    const extension = archivo.name.split(".").pop();
    const ruta = `${crypto.randomUUID()}.${extension}`;

    const { error: errorImagen } = await cliente.storage
        .from("producto")
        .upload(ruta, archivo);

    if (errorImagen) {
        mensajeAdmin.textContent = "Error al subir la fotografía.";
        console.error(errorImagen);
        return;
    }

    const { error } = await cliente
        .from("productos")
        .insert({
            nombre,
            descripcion,
            precio,
            imagen_url: ruta,
            categoria: categoria || null,
            activo: true
        });

    if (error) {
        mensajeAdmin.textContent = "Error al guardar el producto.";
        console.error(error);
        return;
    }

    mensajeAdmin.textContent = "¡Producto agregado correctamente!";

    document.getElementById("nombre").value = "";
    document.getElementById("descripcion").value = "";
    document.getElementById("precio").value = "";
    document.getElementById("imagen").value = "";
document.getElementById("categoria").value = "";
    cargarProductos();

}


// 10. EDITAR PRODUCTO

async function editarProducto(producto) {

    const nombre = prompt("Nombre del producto:", producto.nombre);

    if (nombre === null) return;

    const precioTexto = prompt(
        "Precio en guaraníes:",
        producto.precio ?? ""
    );

    if (precioTexto === null) return;

    const precio = precioTexto.trim() === ""
        ? null
        : Number(precioTexto);

    if (precio !== null && (!Number.isFinite(precio) || precio < 0)) {
        alert("Precio inválido.");
        return;
    }

    const descripcion = prompt(
        "Descripción:",
        producto.descripcion || ""
    );

    if (descripcion === null) return;

    const { error } = await cliente
        .from("productos")
        .update({
            nombre: nombre.trim(),
            precio,
            descripcion
        })
        .eq("id", producto.id);

    if (error) {
        alert("No se pudo modificar el producto.");
        console.error(error);
        return;
    }

    cargarProductos();
}


// 11. OCULTAR O PUBLICAR PRODUCTO

async function cambiarEstado(producto) {

    const { error } = await cliente
        .from("productos")
        .update({
            activo: !producto.activo
        })
        .eq("id", producto.id);

    if (error) {
        alert("No se pudo cambiar el estado.");
        console.error(error);
        return;
    }

    cargarProductos();
}


// 12. ELIMINAR PRODUCTO

async function eliminarProducto(producto) {

    const confirmar = confirm(
        `¿Querés eliminar ${producto.nombre}?`
    );

    if (!confirmar) return;

    const { error } = await cliente
        .from("productos")
        .delete()
        .eq("id", producto.id);

    if (error) {
        alert("No se pudo eliminar el producto.");
        console.error(error);
        return;
    }

    cargarProductos();

}
