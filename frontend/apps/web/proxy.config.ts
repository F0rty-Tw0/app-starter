// `serve.ts` sets the port. An empty value counts as missing, as in the settings of the server.
const { API_PORT = '' } = process.env;
const port = API_PORT === '' ? '3000' : API_PORT;
const api = { target: `http://127.0.0.1:${port}` };
const config = { '/api': api };

export default config;
