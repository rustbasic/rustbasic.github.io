// The browser picker must be started in a trusted DOM click handler, not an
// egui repaint. The capture result stays local until Rust's preview is approved.
export function beginExternalCapture(kind, timeoutMs) {
    const deadline = performance.now() + timeoutMs;
    const state = { result: undefined, cancel: () => finish("Screen sharing canceled.") };
    let dialog, stream, video, timer, interval, wake;
    let done = false;

    function stopTracks(media) {
        for (const track of media?.getTracks() ?? []) track.stop();
    }
    function finish(result) {
        if (done) return;
        done = true;
        clearTimeout(timer);
        clearInterval(interval);
        stopTracks(stream);
        stream = undefined;
        if (video) {
            video.pause();
            video.srcObject = null;
            video = undefined;
        }
        dialog?.remove();
        dialog = undefined;
        wake?.();
        state.result = result;
    }

    const timeout = "External capture canceled: the target selection or frame time limit expired.";
    const mediaDevices = navigator.mediaDevices;
    if (!window.isSecureContext || typeof mediaDevices?.getDisplayMedia !== "function") {
        finish("Screen sharing is unavailable. Use a supported browser over HTTPS or localhost.");
        return state;
    }

    dialog = document.createElement("dialog");
    dialog.setAttribute("aria-label", "Choose a screen share target");
    const title = document.createElement("h2");
    const description = document.createElement("p");
    const countdown = document.createElement("p");
    const choose = document.createElement("button");
    const cancel = document.createElement("button");
    title.textContent = "Choose a screen share target";
    description.textContent = kind === "window"
        ? "Select a browser tab or app window. You will review the image before sending."
        : "Select one screen. You will review the image before sending.";
    countdown.style.cssText = "color:lightgreen;background:#202020;padding:4px 8px";
    choose.textContent = "Open browser picker";
    cancel.textContent = "Cancel";
    dialog.append(title, description, countdown, choose, cancel);
    dialog.addEventListener("cancel", event => {
        event.preventDefault();
        state.cancel();
    });
    cancel.addEventListener("click", state.cancel);
    choose.addEventListener("click", async event => {
        if (!event.isTrusted || choose.disabled || done) return;
        if (performance.now() >= deadline) return finish(timeout);
        choose.disabled = true;
        try {
            // Do not await anything before getDisplayMedia: it needs transient activation.
            const media = await mediaDevices.getDisplayMedia({
                audio: false,
                video: { displaySurface: kind === "window" ? "window" : "monitor" },
            });
            // The browser dialog cannot be dismissed programmatically. Dispose
            // of a late grant even if ezChat already dropped this request.
            if (done || performance.now() >= deadline) {
                stopTracks(media);
                return finish(timeout);
            }
            stream = media;
            const track = stream.getVideoTracks()[0];
            if (!track) return finish("The selected share did not provide a video track.");
            const surface = track.getSettings().displaySurface;
            if (!(kind === "window"
                ? surface === "window" || surface === "browser"
                : surface === "monitor")) {
                return finish("The browser could not verify that the selected share matches the requested capture target.");
            }
            track.addEventListener("ended", () => finish("Screen sharing ended before a frame was captured."), { once: true });
            video = document.createElement("video");
            video.muted = true;
            video.playsInline = true;
            video.srcObject = stream;
            await video.play();
            while (!done && (video.readyState < 2 || !video.videoWidth || !video.videoHeight)) {
                await new Promise(resolve => {
                    const tick = setTimeout(resolve, 33);
                    wake = () => { clearTimeout(tick); resolve(); };
                });
                wake = undefined;
            }
            if (done) return;
            if (performance.now() >= deadline) return finish(timeout);
            // Bound canvas memory even when the shared display is unusually large.
            const scale = Math.min(1, 4096 / Math.max(video.videoWidth, video.videoHeight));
            const canvas = document.createElement("canvas");
            const width = canvas.width = Math.max(1, Math.floor(video.videoWidth * scale));
            const height = canvas.height = Math.max(1, Math.floor(video.videoHeight * scale));
            const ctx = canvas.getContext("2d");
            if (!ctx) return finish("Could not create the capture canvas.");
            ctx.drawImage(video, 0, 0, width, height);
            const { data } = ctx.getImageData(0, 0, width, height);
            finish({ width, height, rgba: new Uint8Array(data.buffer) });
        } catch (error) {
            if (!done) finish(error?.name === "NotAllowedError"
                ? "Screen sharing was canceled or denied."
                : "The browser could not capture the selected screen share.");
        }
    });

    document.body.append(dialog);
    try {
        dialog.showModal();
        const updateCountdown = () => {
            const seconds = Math.max(0, Math.ceil((deadline - performance.now()) / 1000));
            countdown.textContent = `Auto cancel in ${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
        };
        updateCountdown();
        interval = setInterval(updateCountdown, 250);
        timer = setTimeout(() => finish(timeout), timeoutMs);
    } catch {
        finish("Could not open the screen share prompt.");
    }
    return state;
}

export function pollExternalCapture(state) {
    const result = state.result;
    state.result = undefined;
    return result;
}

export function cancelExternalCapture(state) {
    state.cancel();
}