// The workspace uses browser storage, not a shared database.
const storageKey = "prototype-studio-business-records";
const recordsContainer = document.querySelector("#records");
const statusMessage = document.querySelector("#record-status");
let records = [];

// Restore records saved during earlier visits.
try {
    records = JSON.parse(localStorage.getItem(storageKey) || "[]");
} catch (error) {
    statusMessage.textContent = "Could not read saved records.";
}

// Save changes before updating the screen.
function saveRecords(nextRecords) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(nextRecords));
        records = nextRecords;
        renderRecords();
        return true;
    } catch (error) {
        statusMessage.textContent = "Storage unavailable. Changes were not saved.";
        return false;
    }
}

// Create text elements safely without interpreting user input as HTML.
function renderRecords() {
    recordsContainer.replaceChildren();
    for (const record of records) {
        const card = document.createElement("article");
        card.className = "tile";
        const heading = document.createElement("h3");
        heading.textContent = record.category;
        card.appendChild(heading);
        for (const [label, value] of Object.entries(record.fields)) {
            const paragraph = document.createElement("p");
            paragraph.textContent = label + ": " + value;
            card.appendChild(paragraph);
        }
        const removeButton = document.createElement("button");
        removeButton.textContent = "Delete record";
        removeButton.addEventListener("click", function () {
            if (confirm("Delete this record?")) {
                saveRecords(records.filter(item => item.id !== record.id));
            }
        });
        card.appendChild(removeButton);
        recordsContainer.appendChild(card);
    }
}

// Each form creates a record with its own identifier.
for (const form of document.querySelectorAll(".record-form")) {
    form.addEventListener("submit", function (event) {
        event.preventDefault();
        const record = {
            id: Date.now().toString() + Math.random().toString(36),
            category: form.dataset.category,
            fields: Object.fromEntries(new FormData(form))
        };
        if (saveRecords([...records, record])) {
            form.reset();
            statusMessage.textContent = "Record saved locally.";
        }
    });
}

// Export records as a portable JSON file.
document.querySelector("#export-records").addEventListener("click", function () {
    const file = new Blob([JSON.stringify(records, null, 2)], {
        type: "application/json"
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = "prototype-studio-records.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
});

// Open the browser print dialog.
document.querySelector("#print-records").addEventListener("click", function () {
    window.print();
});

renderRecords();
