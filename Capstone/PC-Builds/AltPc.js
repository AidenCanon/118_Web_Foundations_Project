// Alternative to pc-build.js: store builds in the browser.
// Load this as a regular deferred script, not alongside pc-build.js.
const form = document.getElementById('build-form');
const fields = document.getElementById('build-fields');
const select = document.getElementById('pc-build');
const buildName = document.getElementById('build');
const buildNameField = document.getElementById('build-name-field');
const details = document.getElementById('build-details');
const buildParts = document.getElementById('build-parts');
const renameForm = document.getElementById('rename-build-form');
const renameName = document.getElementById('rename-build-name');
let builds = [];

// Persist first so a storage error cannot leave the page showing unsaved data.
function saveBuilds(updatedBuilds) {
    try {
        BuildStorage.write(updatedBuilds);
        builds = updatedBuilds;
        return true;
    } catch (error) {
        // Keep the failure visible and tell the user their change was not saved.
        console.error('Could not save builds:', error);
        alert('Could not save builds in browser storage. Your change was not saved.');
        return false;
    }
}

function refreshBuilds(selectedName = '') {
    // Each component is a separate record, so show each build name only once.
    const names = new Set(builds.map(build => build.build));
    select.replaceChildren(new Option('Start New Build', ''));
    names.forEach(name => select.add(new Option(name, name)));
    select.value = selectedName;
    // Re-render after changing the options so the details match the selection.
    showSelectedBuild();
}

function showSelectedBuild() {
    const name = select.value;
    const isNew = !name;
    // The name field is only needed when creating a build; existing builds use the selector.
    buildNameField.hidden = !isNew;
    buildName.required = isNew;
    details.hidden = isNew;
    document.getElementById('add-part').textContent = isNew ? 'Create Build' : 'Add to Build';
    buildParts.replaceChildren();
    if (isNew) {
        document.getElementById('budget').value = '';
        return;
    }

    document.getElementById('build-title').textContent = name;
    let totalCents = 0;
    const selectedBuilds = builds.filter(build => build.build === name);
    // The budget is shared by all component records belonging to this build.
    const budget = selectedBuilds[0].budget ?? null;
    builds.forEach((build, index) => {
        if (build.build !== name) return;
        // Summing integer cents avoids floating-point rounding in the total.
        const cents = Math.round(build.price * 100);
        totalCents += cents;

        // Build each row from text nodes so stored values are not interpreted as HTML.
        const row = document.createElement('tr');
        [build.parts, build.model, `$${(cents / 100).toFixed(2)}`].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });
        const actions = document.createElement('td');
        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.textContent = 'Remove Part';
        removeButton.addEventListener('click', () => {
            // The index identifies this exact component record in the saved array.
            if (!window.confirm('Remove this part from the selected build?')) return;
            if (saveBuilds(builds.filter((_, buildIndex) => buildIndex !== index))) {
                refreshBuilds(name);
            }
        });
        actions.appendChild(removeButton);
        row.appendChild(actions);
        buildParts.appendChild(row);
    });
    document.getElementById('build-total').textContent = formatCurrency(totalCents);
    // Convert the saved budget to cents before calculating the remaining amount.
    const budgetCents = budget === null ? null : Math.round(budget * 100);
    document.getElementById('build-budget').textContent =
        budgetCents === null ? 'Not set' : formatCurrency(budgetCents);
    // Show an over-budget amount instead of a negative remaining balance.
    document.getElementById('build-remaining').textContent = budgetCents === null
        ? 'Set a budget to see what remains'
        : totalCents > budgetCents
            ? `Over budget by ${formatCurrency(totalCents - budgetCents)}`
            : formatCurrency(budgetCents - totalCents);
    document.getElementById('budget').value = budget ?? '';
}

function formatCurrency(cents) {
    // Keep currency formatting consistent for totals, budgets, and overages.
    const amount = (Math.abs(cents) / 100).toFixed(2);
    return cents < 0 ? `-$${amount}` : `$${amount}`;
}

form.addEventListener('submit', event => {
    event.preventDefault();
    // An empty selection means this submission starts a new build.
    const name = select.value || buildName.value.trim();
    const parts = document.getElementById('parts').value.trim();
    const model = document.getElementById('model').value.trim();
    const price = Number(document.getElementById('price').value);
    const budgetInput = document.getElementById('budget').value;
    // An empty budget is stored as null, distinct from a valid $0 budget.
    const budget = budgetInput === '' ? null : Number(budgetInput);
    if (budget !== null && (!Number.isFinite(budget) || budget < 0)) {
        alert('Enter a valid non-negative budget.');
        return;
    }
    if (!name || !parts || !model || !Number.isFinite(price) || price < 0) {
        alert('Enter a build name, part type, model, and a valid non-negative price.');
        return;
    }
    // Keep every component's copy of the build-level budget in sync before appending.
    const updatedBuilds = builds.map(build =>
        build.build === name ? { ...build, budget } : build
    );
    updatedBuilds.push({ build: name, parts, model, price, budget });
    if (saveBuilds(updatedBuilds)) {
        // Clear the component fields, then return to the updated build.
        form.reset();
        refreshBuilds(name);
    }
});

select.addEventListener('change', () => {
    // Do not leave a rename form open for a different build.
    renameForm.hidden = true;
    showSelectedBuild();
});

document.getElementById('edit-build').addEventListener('click', () => {
    if (!select.value) return;
    // Start the rename form with the selected build's current name.
    renameName.value = select.value;
    renameForm.hidden = false;
    renameName.focus();
});

document.getElementById('cancel-rename-build').addEventListener('click', () => {
    // Cancel hides the form without changing the saved build.
    renameForm.hidden = true;
});

renameForm.addEventListener('submit', event => {
    event.preventDefault();
    const oldName = select.value;
    const newName = renameName.value.trim();
    if (!oldName || !newName) {
        alert('Enter a build name.');
        return;
    }
    // Build names must be unique because they group component records together.
    if (newName !== oldName && builds.some(build => build.build === newName)) {
        alert('A build with that name already exists.');
        return;
    }
    if (newName !== oldName) {
        // All component records use the build name as their shared identifier.
        const updatedBuilds = builds.map(build =>
            build.build === oldName ? { ...build, build: newName } : build
        );
        if (!saveBuilds(updatedBuilds)) return;
    }
    renameForm.hidden = true;
    refreshBuilds(newName);
});

document.getElementById('delete-build').addEventListener('click', () => {
    const name = select.value;
    // Deleting a build removes all its component records in one storage update.
    if (!name || !window.confirm(`Delete the entire "${name}" build?`)) return;
    if (!saveBuilds(builds.filter(build => build.build !== name))) return;
    renameForm.hidden = true;
    refreshBuilds();
});

try {
    // Enable editing only after saved data has loaded successfully.
    builds = BuildStorage.read();
    fields.disabled = false;
    refreshBuilds();
} catch (error) {
    // Leave editing disabled if saved data could not be loaded or validated.
    console.error('Could not load builds:', error);
    alert('Could not load builds from browser storage. Editing is disabled.');
}