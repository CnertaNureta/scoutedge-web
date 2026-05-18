// Test-only shim. Production builds use next.js's real `server-only` module
// which throws if imported into a client bundle. In vitest (jsdom) we just
// need the import to resolve successfully so server-side modules can be
// unit-tested in isolation.
export {}
