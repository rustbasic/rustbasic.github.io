# ezChat

**ezChat** is a lightweight AI chat application built with **Rust**, **egui**, and **WASM (WebAssembly)**. It can run as a browser-based PWA and also supports native desktop development builds.

| Status | Primary Link | Mirror Link |
| :---: | :---: | :---: |
| **Stable** | [https://rustbasic.github.io](https://rustbasic.github.io) | [https://rustbasic.github.io/ezchat](https://rustbasic.github.io/ezchat) |

### 🚀 Live Demo: [https://rustbasic.github.io/](https://rustbasic.github.io/)

![ezChat Screenshot](ezchat-v090.png)

## Overview

ezChat is a Rust/egui chat client focused on AI conversation, voice, avatars, and assisted workflows. The web version is compiled to WebAssembly and can be installed as a PWA, while the native build is useful for local development and deeper tool integration.
It also supports multi-agent assisted workflows for programming and project tasks.

*   **Fast & Safe**: Built with the safety and speed of Rust.
*   **Multi-Platform**: Supports browser/WASM and native desktop builds.
*   **PWA Supported**: Installable in supported browsers with offline caching.

## Key Features

### 🤖 Multi-AI Support
*   [x] **OpenAI GPT** supports API keys and, on Windows desktop, an eligible ChatGPT plan.
*   [x] **Google Gemini** supported.
*   [x] **Anthropic Claude** supported. (Requires Anthropic API key)
*   [x] **XAI Grok** supported. (Requires XAI API key)

### 🎙️ Voice & Media
*   [x] **Voice Recognition**: Talk to the AI instead of typing. (Requires OpenAI API key)
*   [x] **Voice Output**: Listen to the AI's responses. (Requires OpenAI API key)
*   [x] **Image Generation**: Create images with prompts or voice commands. (Requires OpenAI API key)

### 🧑‍🎨 Avatar Experience
*   [x] Supports custom avatar packages with axis metadata.
*   [x] Supports blink and mouth overlay assets.
*   [x] Supports lip-sync style mouth animation for chat responses.

### 💬 Chat Experience
*   [x] Supports waiting room and multiple chat rooms.
*   [x] Supports various conversation topics and themes.
*   [x] Clean and responsive UI using `egui`.

### 🛠️ Assisted Workflow
*   [x] Agent-oriented workflow support for programming and project tasks.
*   [x] **Multi-Agent Workflows**: Coordinate multiple specialized agents for assisted project tasks.
*   [x] Local/native builds can use deeper file and tool integration during development.
*   [x] Optional auto-continue flow for longer assisted conversations.

## Connecting to OpenAI

Open **R-CHAT Settings → OpenAI Connection Setup**.

* **API Key** — Choose a key, enter its optional Organization ID, and select **Apply**. Requests use your OpenAI API account.
* **ChatGPT Plan** (Windows desktop) — Select **Continue with ChatGPT**, sign in through your browser, and allow plan usage. Return to ezChat and select **Apply**. Choose a model from the refreshed list in the left panel. For another account or workspace, select **Add account**.

ChatGPT plan integration is currently available only in the native Windows build. The browser (WASM/PWA) build requires an API key to connect to OpenAI. We plan to add ChatGPT plan support to the WASM build when OpenAI officially supports browser-only plan integration without a separate backend.
The selection applies to OpenAI chat in the main window and Agent windows. Plan mode supports text and compatible image inputs. Replies appear after the stream completes. Voice and image generation require switching to API Key mode. Signing out or hitting a plan limit does not switch to a saved API key.

Windows protects ChatGPT credentials for the current Windows user under `%LOCALAPPDATA%\ezchat\chatgpt`. Use **Sign out** to clear the selected session. See [ChatGPT usage settings](https://chatgpt.com/settings/usage) to manage limits and [OpenAI's plan usage guide](https://developers.openai.com/siwc/token-sharing-open-source/preview-limitations) for current restrictions.

## Technical Stack
*   **Language**: [Rust](https://www.rust-lang.org/)
*   **UI Framework**: [egui](https://github.com/emilk/egui)
*   **Targets**: Native desktop and WebAssembly (WASM)
*   **Deployment**: GitHub Pages (PWA)
