const API_URL = "https://retoolapi.dev/OUY1QQ/data";

export async function getProducts() {
    const res = await fetch(`${API_URL}`);
    return res.json();
}

export async function createProduct(data) {
    await fetch(`${API_URL}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
}

export async function updateProduct(id, data) {
    await fetch(`${API_URL}/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
    });
}

export async function deleteProduct(id) {
    await fetch(`${API_URL}/${id}`, {
        method: "DELETE"
    });
}
