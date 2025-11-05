import {
  getProducts,
  updateProduct,
  deleteProduct,
  createProduct,
} from "../service/TiendagamerService.js";  

document.addEventListener("DOMContentLoaded", () => {
  const tableBody = document.querySelector("#productsTable tbody");
  const form = document.getElementById("productForm");
  const modalEl = document.getElementById("productModal");
  const lbModal = document.getElementById("productModalLabel");
  const btnAdd = document.getElementById("btnAddProduct");
  let bsModal = null;
  try {
    if (typeof window !== "undefined" && window.bootstrap && window.bootstrap.Modal) {
      bsModal = new window.bootstrap.Modal(modalEl);
    }
  } catch (e) {
    bsModal = null;
  }

  function showModal() {
    if (bsModal) {
      bsModal.show();
      return;
    }
    modalEl.classList.add("open");
    modalEl.setAttribute("aria-hidden", "false");
    const firstInput = modalEl.querySelector("input, textarea");
    if (firstInput) firstInput.focus();
  }

  function hideModal() {
    if (bsModal) {
      bsModal.hide();
      return;
    }
    modalEl.classList.remove("open");
    modalEl.setAttribute("aria-hidden", "true");
  }

  loadProducts();

  btnAdd.addEventListener("click", () => {
    form.reset();
    form.productId.value = "";
    lbModal.textContent = "Agregar Producto";
    showModal();
  });
  modalEl.querySelectorAll('.modal-close').forEach(btn => btn.addEventListener('click', hideModal));
  const btnCancel = document.getElementById('btnCancelProduct');
  if (btnCancel) btnCancel.addEventListener('click', hideModal);
  modalEl.addEventListener('click', (e) => { if (e.target === modalEl) hideModal(); });

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const id = form.productId.value;

    const data = {
      nombreProducto: form.nombreProducto.value.trim(),
      categoriaProducto: form.categoriaProducto.value.trim(),
      descripcionProducto: form.descripcionProducto.value.trim(),
      precioProducto: parseFloat(form.precioProducto.value.trim()),
      stockProducto: parseInt(form.stockProducto.value.trim()),
    };

    try {
      if (id) {
        await updateProduct(id, data);
      } else {
        await createProduct(data);
      }
  hideModal();
      await loadProducts();
    } catch (err) {
      console.error("Error al guardar el producto: ", err);
    }
  });

  async function loadProducts() {
    try {
      const response = await getProducts();
  tableBody.innerHTML = "";

  const products = Array.isArray(response) ? response : [];

      if (!products || products.length === 0) {
        tableBody.innerHTML =
          '<td colspan="6" class="text-center">Actualmente no hay registros</td>';
        return;
      }

      products.forEach((prod) => {
        const tr = document.createElement("tr");

        const tdId = document.createElement("td");
        tdId.textContent = prod.id;

        const tdNombre = document.createElement("td");
        tdNombre.textContent = prod.nombreProducto;

        const tdCategoria = document.createElement("td");
        tdCategoria.textContent = prod.categoriaProducto;

        const tdDesc = document.createElement("td");
        tdDesc.textContent = prod.descripcionProducto || "Sin descripción";

        const tdPrecio = document.createElement("td");
        tdPrecio.textContent = prod.precioProducto;

        const tdStock = document.createElement("td");
        tdStock.textContent = prod.stockProducto;

        const tdBtns = document.createElement("td");
        tdBtns.innerHTML = `
          <button class="btn btn-sm btn-outline-secondary edit-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="lucide lucide-square-pen">
            <path d="M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z"/>
            </svg>
          </button>
          <button class="btn btn-sm btn-outline-danger delete-btn">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
            class="lucide lucide-trash">
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/>
            <path d="M3 6h18"/>
            <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
            </svg>
          </button>
        `;

        tdBtns.querySelector(".edit-btn").addEventListener("click", () => {
          form.productId.value = prod.id;
          form.nombreProducto.value = prod.nombreProducto;
          form.categoriaProducto.value = prod.categoriaProducto;
          form.descripcionProducto.value = prod.descripcionProducto;
          form.precioProducto.value = prod.precioProducto;
          form.stockProducto.value = prod.stockProducto;
          lbModal.textContent = "Editar Producto";
          showModal();
        });

        tdBtns.querySelector(".delete-btn").addEventListener("click", async () => {
          if (confirm("¿Desea eliminar el producto?")) {
            await deleteProduct(prod.id);
            await loadProducts();
          }
        });

        tr.appendChild(tdId);
        tr.appendChild(tdNombre);
        tr.appendChild(tdCategoria);
        tr.appendChild(tdDesc);
        tr.appendChild(tdPrecio);
        tr.appendChild(tdStock);
        tr.appendChild(tdBtns);

        tableBody.appendChild(tr);
      });
    } catch (err) {
      console.error("Error cargando productos: ", err);
    }
  }
});
