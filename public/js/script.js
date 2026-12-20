'use strict';

// =========================
// DOM References
// =========================
let urlInput, urlOutput, urlError;
let encodeUrlBtn, decodeUrlBtn, swapUrlBtn, clearUrlBtn;

let base64Input, base64Output, base64Error;
let encodeBase64Btn, decodeBase64Btn, swapBase64Btn, clearBase64Btn;

let copyButtons = [];
const copyTimers = new Map();

// =========================
// UTF-8 Base64 Helpers
// =========================

// Encodes arbitrary UTF-8 text (including Estonian letters and emojis) into Base64.
// Native btoa() only accepts Latin-1 bytes, so we first convert the string to UTF-8 bytes.
function encodeBase64Utf8(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    for (let i = 0; i < bytes.length; i++) {
        binary += String.fromCharCode(bytes[i]);
    }
    return btoa(binary);
}

// Decodes standard or URL-safe Base64 (with optional missing "=" padding) back into UTF-8 text.
// Uses TextDecoder with fatal:true so corrupted byte sequences are reported as invalid input.
function decodeBase64Utf8(raw) {
    const cleaned = raw.trim().replace(/\s+/g, '');
    if (!cleaned) return '';

    // Support URL-safe Base64 alphabet (- and _) and restore missing padding.
    let normalized = cleaned.replace(/-/g, '+').replace(/_/g, '/');
    const padLength = normalized.length % 4;
    if (padLength === 1) {
        throw new Error('Invalid Base64 length.');
    }
    if (padLength > 0) {
        normalized += '='.repeat(4 - padLength);
    }

    const binary = atob(normalized);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
}

// =========================
// UI Feedback Helpers
// =========================

// Shows an inline validation error without overwriting the result textarea,
// so users never accidentally copy an error message to their clipboard.
function showError(errorEl, outputEl, message) {
    outputEl.value = '';
    errorEl.textContent = message;
    errorEl.hidden = false;
}

// Hides the section's error banner once a valid operation succeeds or fields are cleared.
function clearError(errorEl) {
    errorEl.textContent = '';
    errorEl.hidden = true;
}

// Shows a temporary status message next to the Copy button and resets any active timer
// so rapid clicks keep the feedback visible for the full duration.
function showCopyFeedback(msgEl, text) {
    msgEl.textContent = text;
    msgEl.hidden = false;

    const existingTimer = copyTimers.get(msgEl);
    if (existingTimer) clearTimeout(existingTimer);

    const timerId = setTimeout(() => {
        msgEl.hidden = true;
        msgEl.textContent = '';
        copyTimers.delete(msgEl);
    }, 1500);
    copyTimers.set(msgEl, timerId);
}

// Moves the current result back into the input box so users can quickly reverse or chain operations.
function swapFields(inputEl, outputEl, errorEl) {
    if (!outputEl.value) return;
    inputEl.value = outputEl.value;
    outputEl.value = '';
    clearError(errorEl);
    inputEl.focus();
}

// Clears both input and output fields along with any active error banner in a tool section.
function clearFields(inputEl, outputEl, errorEl) {
    inputEl.value = '';
    outputEl.value = '';
    clearError(errorEl);
    inputEl.focus();
}

// Copies a non-empty output textarea to the clipboard with a selection fallback
// for local file:// contexts or restricted browsers.
async function copyOutput(targetId) {
    const target = document.getElementById(targetId);
    const msg = document.getElementById(`copyMessage-${targetId}`);
    if (!target || !msg) return;

    if (!target.value) {
        showCopyFeedback(msg, 'Nothing to copy');
        return;
    }

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(target.value);
        } else {
            target.focus();
            target.select();
            document.execCommand('copy');
        }
        showCopyFeedback(msg, 'Copied!');
    } catch {
        target.focus();
        target.select();
        showCopyFeedback(msg, 'Selected — press Ctrl+C');
    }
}

// =========================
// Event Handlers
// =========================

// Encodes the URL input using encodeURIComponent.
function handleEncodeUrl() {
    clearError(urlError);
    urlOutput.value = encodeURIComponent(urlInput.value);
}

// Decodes a percent-encoded URL string and surfaces malformed sequences cleanly.
function handleDecodeUrl() {
    try {
        clearError(urlError);
        urlOutput.value = decodeURIComponent(urlInput.value);
    } catch {
        showError(urlError, urlOutput, 'Invalid percent-encoded URL string.');
    }
}

// Encodes UTF-8 text into Base64.
function handleEncodeBase64() {
    try {
        clearError(base64Error);
        base64Output.value = encodeBase64Utf8(base64Input.value);
    } catch {
        showError(base64Error, base64Output, 'Could not encode input to Base64.');
    }
}

// Decodes a standard or URL-safe Base64 string back into UTF-8 text.
function handleDecodeBase64() {
    try {
        clearError(base64Error);
        base64Output.value = decodeBase64Utf8(base64Input.value);
    } catch {
        showError(base64Error, base64Output, 'Invalid Base64 or UTF-8 byte sequence.');
    }
}

// =========================
// Initialization
// =========================
document.addEventListener('DOMContentLoaded', () => {
    urlInput = document.getElementById('urlInput');
    urlOutput = document.getElementById('urlOutput');
    urlError = document.getElementById('urlError');
    encodeUrlBtn = document.getElementById('encodeUrlBtn');
    decodeUrlBtn = document.getElementById('decodeUrlBtn');
    swapUrlBtn = document.getElementById('swapUrlBtn');
    clearUrlBtn = document.getElementById('clearUrlBtn');

    base64Input = document.getElementById('base64Input');
    base64Output = document.getElementById('base64Output');
    base64Error = document.getElementById('base64Error');
    encodeBase64Btn = document.getElementById('encodeBase64Btn');
    decodeBase64Btn = document.getElementById('decodeBase64Btn');
    swapBase64Btn = document.getElementById('swapBase64Btn');
    clearBase64Btn = document.getElementById('clearBase64Btn');

    copyButtons = document.querySelectorAll('.copyBtn');

    encodeUrlBtn.addEventListener('click', handleEncodeUrl);
    decodeUrlBtn.addEventListener('click', handleDecodeUrl);
    swapUrlBtn.addEventListener('click', () => swapFields(urlInput, urlOutput, urlError));
    clearUrlBtn.addEventListener('click', () => clearFields(urlInput, urlOutput, urlError));

    encodeBase64Btn.addEventListener('click', handleEncodeBase64);
    decodeBase64Btn.addEventListener('click', handleDecodeBase64);
    swapBase64Btn.addEventListener('click', () => swapFields(base64Input, base64Output, base64Error));
    clearBase64Btn.addEventListener('click', () => clearFields(base64Input, base64Output, base64Error));

    copyButtons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            if (targetId) copyOutput(targetId);
        });
    });
});
