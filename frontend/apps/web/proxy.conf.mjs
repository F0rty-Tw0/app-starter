// `serve.mjs` sets the port. An empty value counts as missing, as in the settings of the server.
const port = process.env.API_PORT || '3000';

export default { '/api': { target: `http://127.0.0.1:${port}` } };
