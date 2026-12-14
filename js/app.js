const TELEFONO_DUENOS = "5493855161235"; // Telefono de Guzi

let catalogo = [];
let categoriaActiva = "todas";

function urlWhatsapp(producto) {
  const msg = `Hola! Me interesa el modelo "${producto.nombre}" de la categoría "${producto.categoria}". ¿Podrían darme más información?`;
  return `https://wa.me/${TELEFONO_DUENOS}?text=${encodeURIComponent(msg)}`;
}

function renderizarTarjetas(lista) {
  const grilla = document.getElementById('grilla-productos');
  const contador = document.getElementById('contador-resultados');

  contador.textContent = `${lista.length} ${lista.length === 1 ? 'modelo disponible' : 'modelos disponibles'}`;

  if (lista.length === 0) {
    grilla.innerHTML = `<p style="color: var(--text-secondary); grid-column: 1/-1; text-align: center; padding: 2rem 0;">No se encontraron piezas con esa búsqueda.</p>`;
    return;
  }

  grilla.innerHTML = lista.map(prod => `
    <article class="card">
      <div class="card-media" onclick="abrirDetalle(${prod.id})">
        <img src="${prod.imagenes[0]}" alt="${prod.nombre}" loading="lazy">
        <span class="badge-3d">3D • ${prod.material}</span>
      </div>

      <div class="card-info">
        <h3 class="card-title" onclick="abrirDetalle(${prod.id})">${prod.nombre}</h3>
        <p class="card-specs">${prod.categoria} • Medidas: ${prod.dimensiones}</p>

        <div class="card-actions">
          <a href="${urlWhatsapp(prod)}" target="_blank" rel="noopener noreferrer" class="btn-wpp">
            Consultar por WhatsApp
          </a>
          <button class="btn-detalles" onclick="abrirDetalle(${prod.id})">Fotos</button>
        </div>
      </div>
    </article>
  `).join('');
}

function filtrarCatalogo() {
  const texto = document.getElementById('buscador').value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();

  const material = document.getElementById('filtro-material').value;

  const filtrados = catalogo.filter(p => {
    const nombreNorm = p.nombre.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const descNorm = p.descripcion.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

    const matchTexto = nombreNorm.includes(texto) || descNorm.includes(texto);
    const matchCategoria = categoriaActiva === "todas" || p.categoria === categoriaActiva;
    const matchMaterial = material === "todos" || p.material === material;

    return matchTexto && matchCategoria && matchMaterial;
  });

  renderizarTarjetas(filtrados);
}

// Lógica del Modal estilo MakerWorld (Galería de miniaturas + detalles)
function abrirDetalle(id) {
  const prod = catalogo.find(p => p.id === id);
  if (!prod) return;

  const modal = document.getElementById('modal-detalle');
  const contenido = document.getElementById('modal-contenido');

  const miniaturasHTML = prod.imagenes.length > 1
    ? `<div class="modal-thumbs">
        ${prod.imagenes.map((img, i) => `
          <img src="${img}" class="${i === 0 ? 'selected' : ''}" onclick="cambiarFotoModal(this, '${img}')">
        `).join('')}
       </div>`
    : '';

  contenido.innerHTML = `
    <img id="foto-principal-modal" src="${prod.imagenes[0]}" alt="${prod.nombre}" class="modal-main-img">
    ${miniaturasHTML}
    <span class="badge-3d" style="position:static; display:inline-block; margin-bottom:0.5rem;">${prod.material} • ${prod.categoria}</span>
    <h2 style="font-size:1.25rem; margin-bottom:0.25rem;">${prod.nombre}</h2>
    <p class="modal-desc">${prod.descripcion}<br><br><strong>Dimensiones:</strong> ${prod.dimensiones}</p>
    <a href="${urlWhatsapp(prod)}" target="_blank" rel="noopener noreferrer" class="btn-wpp" style="width:100%; padding:0.85rem;">
      Consulta por WhatsApp!
    </a>
  `;

  modal.classList.add('open');
}

function cambiarFotoModal(thumb, src) {
  document.getElementById('foto-principal-modal').src = src;
  document.querySelectorAll('.modal-thumbs img').forEach(img => img.classList.remove('selected'));
  thumb.classList.add('selected');
}

document.getElementById('cerrar-modal').addEventListener('click', () => {
  document.getElementById('modal-detalle').classList.remove('open');
});

document.getElementById('modal-detalle').addEventListener('click', (e) => {
  if (e.target.id === 'modal-detalle') {
    e.target.classList.remove('open');
  }
});

// Eventos de búsqueda y chips
document.getElementById('buscador').addEventListener('input', filtrarCatalogo);
document.getElementById('filtro-material').addEventListener('change', filtrarCatalogo);

document.querySelectorAll('#filtros-categorias .chip').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('#filtros-categorias .chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    categoriaActiva = btn.dataset.categoria;
    filtrarCatalogo();
  });
});

// Inicializar
async function init() {
  const res = await fetch('data/productos.json');
  catalogo = await res.json();
  renderizarTarjetas(catalogo);
}

init();