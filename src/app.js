"use strict";

const http = require("node:http");
const catalog = require("../data/catalog.json");

function normalize(value) {
    return String(value || "")
        .trim()
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9 ]/g, "")
        .replace(/\s+/g, " ");
}

function sendJson(response, statusCode, body) {
    const payload = JSON.stringify(body);
    response.writeHead(statusCode, {
        "Content-Type": "application/json; charset=utf-8",
        "Content-Length": Buffer.byteLength(payload),
        "Access-Control-Allow-Origin": "*",
        "Cache-Control": "public, max-age=60"
    });
    response.end(payload);
}

function findByIdOrAlias(items, value) {
    const query = normalize(value);
    if (!query) return null;
    return items.find((item) => normalize(item.id) === query)
        || items.find((item) => [item.name, item.shortName, ...(item.aliases || [])]
            .filter(Boolean)
            .some((candidate) => normalize(candidate) === query))
        || null;
}

function filterItems(items, search) {
    const query = normalize(search);
    if (!query) return items;
    return items.filter((item) => [
        item.id,
        item.name,
        item.shortName,
        item.category,
        item.description,
        ...(item.aliases || [])
    ].filter(Boolean).some((candidate) => normalize(candidate).includes(query)));
}

function collectionResponse(data) {
    return {
        success: true,
        count: data.length,
        data,
        source: "moto-refacciones-render-api",
        updatedAt: catalog.updatedAt
    };
}

function createApiServer() {
    return http.createServer((request, response) => {
        if (request.method === "OPTIONS") {
            response.writeHead(204, {
                "Access-Control-Allow-Origin": "*",
                "Access-Control-Allow-Methods": "GET, OPTIONS",
                "Access-Control-Allow-Headers": "Content-Type"
            });
            response.end();
            return;
        }

        if (request.method !== "GET") {
            sendJson(response, 405, { success: false, error: "Método no permitido" });
            return;
        }

        const url = new URL(request.url, "http://localhost");
        const path = decodeURIComponent(url.pathname).replace(/\/+$/, "") || "/";

        if (path === "/") {
            sendJson(response, 200, {
                success: true,
                name: "Moto Refacciones API",
                version: "1.0.0",
                endpoints: [
                    "/api/health",
                    "/api/catalog",
                    "/api/products",
                    "/api/products/:id",
                    "/api/stores",
                    "/api/stores/:id",
                    "/api/services"
                ]
            });
            return;
        }

        if (path === "/api/health") {
            sendJson(response, 200, {
                success: true,
                status: "ok",
                service: "moto-refacciones-api",
                updatedAt: catalog.updatedAt
            });
            return;
        }

        if (path === "/api/catalog") {
            sendJson(response, 200, {
                success: true,
                data: catalog,
                source: "moto-refacciones-render-api"
            });
            return;
        }

        if (path === "/api/products") {
            const items = filterItems(catalog.products, url.searchParams.get("search"));
            const limit = Math.max(1, Math.min(50, Number.parseInt(url.searchParams.get("limit") || "50", 10)));
            sendJson(response, 200, collectionResponse(items.slice(0, limit)));
            return;
        }

        if (path.startsWith("/api/products/")) {
            const item = findByIdOrAlias(catalog.products, path.slice("/api/products/".length));
            sendJson(response, item ? 200 : 404, item
                ? { success: true, data: item, source: "moto-refacciones-render-api" }
                : { success: false, error: "Producto no encontrado" });
            return;
        }

        if (path === "/api/stores") {
            const items = filterItems(catalog.stores, url.searchParams.get("search"));
            sendJson(response, 200, collectionResponse(items));
            return;
        }

        if (path.startsWith("/api/stores/")) {
            const item = findByIdOrAlias(catalog.stores, path.slice("/api/stores/".length));
            sendJson(response, item ? 200 : 404, item
                ? { success: true, data: item, source: "moto-refacciones-render-api" }
                : { success: false, error: "Sucursal no encontrada" });
            return;
        }

        if (path === "/api/services") {
            const items = filterItems(catalog.services, url.searchParams.get("search"));
            sendJson(response, 200, collectionResponse(items));
            return;
        }

        sendJson(response, 404, { success: false, error: "Ruta no encontrada" });
    });
}

module.exports = {
    createApiServer,
    findByIdOrAlias,
    filterItems,
    normalize
};
