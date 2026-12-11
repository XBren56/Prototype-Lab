// Find the HTML form and its status message.
const projectForm = document.querySelector("#intake");
const statusMessage = document.querySelector("#status");
const storageKey = "prototype-studio-draft";

// Read the form fields and turn them into a JavaScript object.
function readForm() {
    const formData = new FormData(projectForm);
    return Object.fromEntries(formData);
}

// Restore a previously saved draft when the page opens.
function restoreDraft() {
    try {
        const savedText = localStorage.getItem(storageKey);
        if (!savedText) {
            return;
        }
        const savedDraft = JSON.parse(savedText);
        for (const fieldName of Object.keys(savedDraft)) {
            const field = projectForm.elements.namedItem(fieldName);
            if (field) {
                field.value = savedDraft[fieldName];
            }
        }
    } catch (error) {
        console.warn("Could not restore draft:", error);
    }
}

// Save the form in this browser, not on a server.
function saveDraft() {
    try {
        const draft = JSON.stringify(readForm());
        localStorage.setItem(storageKey, draft);
        statusMessage.textContent = "Draft saved on this device.";
    } catch (error) {
        statusMessage.textContent = "Local storage unavailable. Export your request instead.";
    }
}

// Reset the form and remove its saved draft.
function clearDraft() {
    projectForm.reset();
    try {
        localStorage.removeItem(storageKey);
        statusMessage.textContent = "Draft cleared.";
    } catch (error) {
        statusMessage.textContent = "Could not remove the saved draft.";
    }
}

// Download the request as a JSON file.
// This does not send the request to the business.
function exportRequest(event) {
    event.preventDefault();
    const requestText = JSON.stringify(readForm(), null, 2);
    const requestFile = new Blob([requestText], {
        type: "application/json"
    });
    const downloadUrl = URL.createObjectURL(requestFile);
    const downloadLink = document.createElement("a");
    downloadLink.href = downloadUrl;
    downloadLink.download = "prototype-studio-request.json";
    downloadLink.click();
    setTimeout(function () {
        URL.revokeObjectURL(downloadUrl);
    }, 1000);
    statusMessage.textContent = "Request exported, not submitted.";
}

// Connect the buttons to their functions.
document.querySelector("#save").addEventListener("click", saveDraft);
document.querySelector("#clear").addEventListener("click", clearDraft);
projectForm.addEventListener("submit", exportRequest);

// Load any existing draft.
restoreDraft();
