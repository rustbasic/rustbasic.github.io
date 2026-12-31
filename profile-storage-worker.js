let serializer;

self.onmessage = async ({ data }) => {
    try {
        // Reuse the page's compiled module; the URL is retained for the standalone smoke test.
        serializer ??= import(data.bindingsUrl).then(async (bindings) => {
            await bindings.default({ module_or_path: data.wasmModule ?? data.wasmUrl });
            return bindings.profile_snapshot_to_ron;
        });
        const toRon = await serializer;
        self.postMessage({ id: data.id, ron: toRon(new Uint8Array(data.snapshot)) });
    } catch {
        // Never send profile contents or decoder details back in an error.
        self.postMessage({ id: data.id, failed: true });
    }
};