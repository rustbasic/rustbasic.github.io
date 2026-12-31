// The app owns the save schedule and storage format. This module owns a single in-flight worker job.
let worker;
let pending;
let disabled = false;
let nextId = 0;

function stopWorker() {
    if (pending) {
        clearTimeout(pending.timeout);
        pending = undefined;
    }
    worker?.terminate();
    worker = undefined;
}

function disableWorker() {
    stopWorker();
    disabled = true;
    console.warn("Profile storage worker unavailable; periodic saves will use the synchronous path.");
}

function getWorker() {
    if (worker) return worker;

    const instance = new Worker(new URL("profile-storage-worker.js", document.baseURI));
    instance.onmessage = ({ data }) => {
        if (worker !== instance || !pending || data?.id !== pending.id) return;
        const { key, timeout } = pending;
        clearTimeout(timeout);
        pending = undefined;

        if (typeof data.ron !== "string") {
            disableWorker();
            return;
        }
        // Only the active job may commit. Immediate saves and deletion cancel it first.
        window.wasmBindings.commit_profile_worker_ron(key, data.ron);
    };
    instance.onerror = (event) => {
        event.preventDefault();
        if (worker === instance) disableWorker();
    };
    instance.onmessageerror = () => {
        if (worker === instance) disableWorker();
    };
    worker = instance;
    return instance;
}

// 0: ready, 1: busy (skip before taking a snapshot), 2: use the synchronous path.
export function profileWorkerStatus() {
    return disabled ? 2 : pending ? 1 : 0;
}

export function startProfileWorkerSave(key, bytes, wasmModule) {
    if (profileWorkerStatus() !== 0) return;
    try {
        // Trunk emits the entry module preload along with snippet preloads. Use its
        // resolved URL instead of assuming that the JS and WASM hashes are related.
        const entry = Array.from(document.querySelectorAll('link[rel="modulepreload"]'))
            .find((link) => /\/ezchat(?:-[a-f0-9]+)?\.js$/.test(new URL(link.href).pathname));
        if (!entry || typeof window.wasmBindings?.commit_profile_worker_ron !== "function") {
            disableWorker();
            return;
        }

        const instance = getWorker();
        const id = ++nextId;
        // The incoming view can point into WASM linear memory, which must not be detached.
        const snapshot = new Uint8Array(bytes).buffer;
        const timeout = setTimeout(() => {
            if (worker === instance && pending?.id === id) disableWorker();
        }, 30_000);
        pending = { id, key, timeout };
        instance.postMessage({ id, bindingsUrl: entry.href, wasmModule, snapshot }, [snapshot]);
    } catch {
        disableWorker();
    }
}

export function cancelProfileWorkerSave(key) {
    if (pending && (key === undefined || pending.key === key)) stopWorker();
}