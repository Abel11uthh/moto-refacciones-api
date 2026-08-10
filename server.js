"use strict";

const { createApiServer } = require("./src/app");

const port = Number.parseInt(process.env.PORT || "10000", 10);
const server = createApiServer();

server.listen(port, "0.0.0.0", () => {
    console.log(`Moto Refacciones API escuchando en el puerto ${port}`);
});
