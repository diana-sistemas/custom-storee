// ========================================
// CUSTOM STOREE - CATÁLOGO
// ========================================

(async function () {

    // 1. CONEXIÓN CON SUPABASE

    const URL = "https://excoklvfjznossrkdfrd.supabase.co";

    const KEY = "sb_publishable_4MmDCYSrf-9Rgmvp5gikfQ_lrbyFzh3";

    const cliente = window.supabase.createClient(URL, KEY);


    // 2. SELECCIONAR CATÁLOGO

    const catalogo = document.getElementById("catalogo");

    if (!catalogo) {
        console.error("No se encontró el catálogo en HTML.");
        return;
    }

    catalogo.innerHTML = "<p>Cargando productos...</p>";


    // 3. CONSULTAR PRODUCTOS

    try {

        const { data: productos, error } = await cliente
            .from("productos")
            .select("*")
            .eq("activo", true)
            .order("id");

        if (error) throw error;

        catalogo.innerHTML = "";

        // 4. MOSTRAR PRODUCTOS

        productos.forEach(producto => {

            const tarjeta = document.createElement("article");

            tarjeta.classList.add("producto-card");

            const { data } = cliente.storage
                .from("producto")
                .getPublicUrl(producto.imagen_url);

            const mensaje = encodeURIComponent(
                `Hola, quiero pedir ${producto.nombre}. ¿Está disponible?`
            );

            const precio = producto.precio !== null
                ? `Gs. ${Number(producto.precio).toLocaleString("es-PY")}`
                : "Consultar precio";

            tarjeta.innerHTML = `
                <img
                    src="${data.publicUrl}"
                    alt="${producto.nombre}"
                    loading="lazy"
                >

                <h3>${producto.nombre}</h3>

                <p>${precio}</p>

                ${producto.descripcion
                    ? `<small>${producto.descripcion}</small>`
                    : ""
                }

                <a
                    class="boton-whatsapp"
                    href="https://wa.me/595986716003?text=${mensaje}"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Pedir por WhatsApp
                </a>
            `;

            catalogo.appendChild(tarjeta);

        });

        console.log("Productos cargados:", productos.length);

    } catch (error) {

        console.error("Error al cargar productos:", error);

        catalogo.innerHTML =
            "<p>No se pudieron cargar los productos.</p>";

    }

})();