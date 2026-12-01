const BUILDS_URL = '../Assets/Buildata.json';
// The JSON file supplies the initial list; mutations go through the local server API.
// In-memory state mirrors server-backed JSON records; DOM events update that
// state from the server and re-render the selected build and its total.
let pcBuilds = [];
// References to various DOM elements for the build form and details view.
const form = document.getElementById('build-form');
const select = document.getElementById('pc-build');

// References to the build name input and its containing field.
const buildName = document.getElementById('build');
const buildNameField = document.getElementById('build-name-field');

// References to the build details section and its components.
const details = document.getElementById('build-details');

// References to the build parts list, total price, and input fields container.
const buildParts = document.getElementById('build-parts');
const buildTotal = document.getElementById('build-total');
const buildFields = document.getElementById('build-fields');

// References to the edit and delete build buttons.
const editBuildButton = document.getElementById('edit-build');
const deleteBuildButton = document.getElementById('delete-build');

// References to the rename build form and its input field.
const renameBuildForm = document.getElementById('rename-build-form');
const renameBuildName = document.getElementById('rename-build-name');

// References to the cancel rename build button.
const cancelRenameBuildButton = document.getElementById('cancel-rename-build');

// JSON requests centralize response checks so failed or malformed data is visible.
async function requestBuilds(url, method, body) {
    const options = { method };
    if (body !== undefined) {
        options.headers = { 'Content-Type': 'application/json' };
        options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    if (!response.ok) {
        throw new Error(`Build request failed (${response.status})`);
    }

    const builds = await response.json();
    if (!Array.isArray(builds)) {
        throw new Error('Build data must be an array.');
    }
    return builds;
}

// Creates a new build or appends a component to the selected build.
async function handleFormSubmit(event) {
    event.preventDefault();

    // A selected name means add to that build; an empty selection starts a new one.
    const name = select.value || buildName.value.trim();
    const parts = document.getElementById('parts').value.trim();
    const model = document.getElementById('model').value.trim();
    if (!name || !parts || !model) {
        alert('Enter a build name, part type, and model.');
        return;
    }

    const build = {
        build: name,
        parts: parts,
        model: model,
        price: Number(document.getElementById('price').value)
    };

    // Prevent duplicate submissions while the save request is in flight.
    buildFields.disabled = true;
    try {
        const response = await fetch('/api/builds', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(build)
        });
        if (!response.ok) {
            throw new Error(`Could not save build (${response.status})`);
        }
        pcBuilds = await response.json();
        form.reset();
        refreshBuildDropdown(name);
        showSelectedBuild();
    } catch (error) {
        console.error(error);
        alert('Could not save the build. Make sure the local server is running.');
    } finally {
        buildFields.disabled = false;
    }
}

form.addEventListener('submit', handleFormSubmit);
select.addEventListener('change', () => {
    renameBuildForm.hidden = true;
    showSelectedBuild();
});
buildParts.addEventListener('click', handlePartAction);

// Rebuilds the build selector from the currently loaded records.
function refreshBuildDropdown(selectedName = '') {
    // Several component records can share one build name, so show each name once.
    const names = new Set(pcBuilds.map(build => build.build).filter(Boolean));
    select.replaceChildren(new Option('Start New Build', ''));

    names.forEach(name => {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        select.appendChild(option);
    });
    select.value = selectedName;
}

// Updates the form and details view to match the selected build.
function showSelectedBuild() {
    const name = select.value;
    const isNewBuild = !name;
    buildNameField.hidden = !isNewBuild;
    buildName.required = isNewBuild;
    details.hidden = isNewBuild;
    document.getElementById('add-part').textContent = isNewBuild
        ? 'Create Build'
        : 'Add to Build';

    buildParts.replaceChildren();
    if (isNewBuild) {
        return;
    }

    document.getElementById('build-title').textContent = name;
    let totalCents = 0;
    pcBuilds.forEach((build, index) => {
        if (build.build !== name) {
            return;
        }

        const row = document.createElement('tr');
        // Integer cents avoid floating-point accumulation errors in currency totals.
        const cents = Math.round(Number(build.price) * 100);
        totalCents += cents;
        [build.parts, build.model, `$${(cents / 100).toFixed(2)}`].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });

        const actions = document.createElement('td');
        const removePartButton = document.createElement('button');
        removePartButton.type = 'button';
        removePartButton.textContent = 'Remove Part';
        removePartButton.dataset.action = 'remove-part';
        removePartButton.dataset.index = index;
        actions.appendChild(removePartButton);
        row.appendChild(actions);
        buildParts.appendChild(row);
    });
    buildTotal.textContent = `$${(totalCents / 100).toFixed(2)}`;
}

// Handles remove buttons through one listener on the component list.
function handlePartAction(event) {
    if (!(event.target instanceof Element)) {
        return;
    }
    // Rows are recreated during rendering, so one parent listener handles all remove buttons.
    const button = event.target.closest('button[data-action="remove-part"]');
    if (!button || !buildParts.contains(button)) {
        return;
    }

    const index = Number(button.dataset.index);
    if (Number.isInteger(index) && pcBuilds[index]) {
        removePart(button, index);
    }
}

// Removes one component after confirmation, then refreshes the view.
async function removePart(button, index) {
    if (!window.confirm('Remove this part from the selected build?')) {
        return;
    }

    button.disabled = true;
    try {
        pcBuilds = await requestBuilds(
            `/api/builds?index=${encodeURIComponent(index)}`,
            'DELETE'
        );
        refreshBuildDropdown(select.value);
        showSelectedBuild();
    } catch (error) {
        console.error(error);
        alert('Could not remove the part. Make sure the local server is running.');
        button.disabled = false;
    }
}

// Loads saved builds and enables the form after successful validation.
function loadPCBuilds() {
    // Keep editing disabled until the initial JSON response has been checked and rendered.
    fetch(BUILDS_URL, { cache: 'no-store' })
        .then(response => {
            if (!response.ok) {
                throw new Error(`Could not load builds (${response.status})`);
            }
            return response.json();
        })
        .then(builds => {
            if (!Array.isArray(builds)) {
                throw new Error('Build data must be an array.');
            }
            pcBuilds = builds;
            refreshBuildDropdown();
            buildFields.disabled = false;
        })
        .catch(error => {
            console.error(error);
            alert('Could not load PC builds. Make sure the local server is running.');
        });
}

// Opens the rename form for the currently selected build.
editBuildButton.addEventListener('click', () => {
    const name = select.value;
    if (!name) {
        return;
    }

    renameBuildName.value = name;
    renameBuildForm.hidden = false;
    renameBuildName.focus();
});

// Hides the rename form without changing the selected build.
cancelRenameBuildButton.addEventListener('click', () => {
    renameBuildForm.hidden = true;
});

// Renames every component record belonging to the selected build.
renameBuildForm.addEventListener('submit', async event => {
    event.preventDefault();
    // The server updates all component records that use the old build name.
    const oldName = select.value;
    const newName = renameBuildName.value.trim();
    if (!oldName || !newName) {
        return;
    }

    const submitButton = renameBuildForm.querySelector('button[type="submit"]');
    submitButton.disabled = true;
    try {
        pcBuilds = await requestBuilds('/api/builds', 'PUT', { oldName, newName });
        renameBuildForm.hidden = true;
        refreshBuildDropdown(newName);
        showSelectedBuild();
    } catch (error) {
        console.error(error);
        alert('Could not rename the build. Make sure the local server is running.');
    } finally {
        submitButton.disabled = false;
    }
});

// Deletes all component records for the selected build after confirmation.
deleteBuildButton.addEventListener('click', async () => {
    const name = select.value;
    if (!name || !window.confirm(`Delete the entire "${name}" build?`)) {
        return;
    }

    deleteBuildButton.disabled = true;
    try {
        // URLSearchParams safely encodes names that contain spaces or punctuation.
        const query = new URLSearchParams({ name });
        pcBuilds = await requestBuilds(`/api/builds?${query}`, 'DELETE');
        refreshBuildDropdown();
        showSelectedBuild();
    } catch (error) {
        console.error(error);
        alert('Could not delete the build. Make sure the local server is running.');
    } finally {
        deleteBuildButton.disabled = false;
    }
});

loadPCBuilds();