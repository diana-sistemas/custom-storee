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

    const CATEGORIAS = [
        "Aros",
        "Llaveros",
        "Strap para celulares",
        "Toploaders",
        "Vasos de vidrio",
        "Ropa"
    ];


    // 3. CONSULTAR PRODUCTOS

    try {

        const { data: productos, error } = await cliente
            .from("productos")
            .select("*")
            .eq("activo", true)
            .order("id");

        if (error) throw error;


        // 4. BOTONES DE CATEGORÍAS

        const filtros = document.createElement("div");
        filtros.classList.add("filtros");
        catalogo.before(filtros);

        const disponibles = [
            "Todos",
            ...CATEGORIAS.filter(c =>
                productos.some(p => p.categoria === c)
            )
        ];

        disponibles.forEach(nombre => {
            const boton = document.createElement("button");
            boton.textContent = nombre;
            boton.onclick = () => mostrar(nombre);
            filtros.appendChild(boton);
        });

        if (disponibles.length === 1) {
            filtros.style.display = "none";
        }


        // 5. MOSTRAR PRODUCTOS

        function mostrar(categoria) {

            catalogo.innerHTML = "";

            const lista = categoria === "Todos"
                ? productos
                : productos.filter(p => p.categoria === categoria);

            lista.forEach(producto => {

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

            filtros.querySelectorAll("button").forEach(b => {
                b.classList.toggle("activo", b.textContent === categoria);
            });

        }

        mostrar("Todos");

        console.log("Productos cargados:", productos.length);

    } catch (error) {

        console.error("Error al cargar productos:", error);

        catalogo.innerHTML =
            "<p>No se pudieron cargar los productos.</p>";

    }

})();