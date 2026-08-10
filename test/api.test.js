"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { createApiServer } = require("../src/app");

async function withServer(callback) {
    const server = createApiServer();
    await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
    const { port } = server.address();
    try {
        await callback(`http://127.0.0.1:${port}`);
    } finally {
        await new Promise((resolve) => server.close(resolve));
    }
}

test("health responde correctamente", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/health`);
        const body = await response.json();
        assert.equal(response.status, 200);
        assert.equal(body.success, true);
        assert.equal(body.status, "ok");
    });
});

test("devuelve los ocho productos", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/products`);
        const body = await response.json();
        assert.equal(body.count, 8);
        assert.equal(body.data[0].id, "balatas");
    });
});

test("busca productos por sinónimo", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/products?search=pastillas%20de%20freno`);
        const body = await response.json();
        assert.equal(body.count, 1);
        assert.equal(body.data[0].id, "balatas");
    });
});

test("devuelve producto, sucursales y servicios", async () => {
    await withServer(async (baseUrl) => {
        const [product, stores, services] = await Promise.all([
            fetch(`${baseUrl}/api/products/bateria`).then((response) => response.json()),
            fetch(`${baseUrl}/api/stores`).then((response) => response.json()),
            fetch(`${baseUrl}/api/services`).then((response) => response.json())
        ]);
        assert.equal(product.data.price, 1150);
        assert.equal(stores.count, 3);
        assert.equal(services.count, 4);
    });
});

test("las rutas inexistentes devuelven 404", async () => {
    await withServer(async (baseUrl) => {
        const response = await fetch(`${baseUrl}/api/products/no-existe`);
        const body = await response.json();
        assert.equal(response.status, 404);
        assert.equal(body.success, false);
    });
});
