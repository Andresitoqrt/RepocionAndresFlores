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
  // If Bootstrap JS is still present on the page, use its Modal; otherwise use custom overlay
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

  // Modal close handlers (custom modal)
  modalEl.querySelectorAll('.modal-close').forEach(btn => btn.addEventListener('click', hideModal));
  const btnCancel = document.getElementById('btnCancelProduct');
  if (btnCancel) btnCancel.addEventListener('click', hideModal);
  // Close when clicking on overlay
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
      
      // Ensure we have an array of products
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
        tdBtns.className = "actions";
        tdBtns.innerHTML = `
          <button class="btn btn-action edit-btn" title="Editar">✎</button>
          <button class="btn btn-action delete-btn" title="Eliminar">×</button>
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
