// The HTTP/API server lives in scripts/artnet-simulator.js for historical reasons.
// Re-export it here so the documented `npm start` entry point uses the same server.
module.exports = require('../scripts/artnet-simulator');
