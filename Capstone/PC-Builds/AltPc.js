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

function saveBuilds(updatedBuilds) {
    try {
        BuildStorage.write(updatedBuilds);
        builds = updatedBuilds;
        return true;
    } catch (error) {
        console.error('Could not save builds:', error);
        alert('Could not save builds in browser storage. Your change was not saved.');
        return false;
    }
}

function refreshBuilds(selectedName = '') {
    const names = new Set(builds.map(build => build.build));
    select.replaceChildren(new Option('Start New Build', ''));
    names.forEach(name => select.add(new Option(name, name)));
    select.value = selectedName;
    showSelectedBuild();
}

function showSelectedBuild() {
    const name = select.value;
    const isNew = !name;
    buildNameField.hidden = !isNew;
    buildName.required = isNew;
    details.hidden = isNew;
    document.getElementById('add-part').textContent = isNew ? 'Create Build' : 'Add to Build';
    buildParts.replaceChildren();
    if (isNew) return;

    document.getElementById('build-title').textContent = name;
    let totalCents = 0;
    builds.forEach((build, index) => {
        if (build.build !== name) return;
        const cents = Math.round(build.price * 100);
        totalCents += cents;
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
            if (!window.confirm('Remove this part from the selected build?')) return;
            if (saveBuilds(builds.filter((_, buildIndex) => buildIndex !== index))) {
                refreshBuilds(name);
            }
        });
        actions.appendChild(removeButton);
        row.appendChild(actions);
        buildParts.appendChild(row);
    });
    document.getElementById('build-total').textContent = `$${(totalCents / 100).toFixed(2)}`;
}

form.addEventListener('submit', event => {
    event.preventDefault();
    const name = select.value || buildName.value.trim();
    const parts = document.getElementById('parts').value.trim();
    const model = document.getElementById('model').value.trim();
    const price = Number(document.getElementById('price').value);
    if (!name || !parts || !model || !Number.isFinite(price) || price < 0) {
        alert('Enter a build name, part type, model, and a valid non-negative price.');
        return;
    }
    if (saveBuilds([...builds, { build: name, parts, model, price }])) {
        form.reset();
        refreshBuilds(name);
    }
});

select.addEventListener('change', () => {
    renameForm.hidden = true;
    showSelectedBuild();
});

document.getElementById('edit-build').addEventListener('click', () => {
    if (!select.value) return;
    renameName.value = select.value;
    renameForm.hidden = false;
    renameName.focus();
});

document.getElementById('cancel-rename-build').addEventListener('click', () => {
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
    if (newName !== oldName && builds.some(build => build.build === newName)) {
        alert('A build with that name already exists.');
        return;
    }
    if (newName !== oldName) {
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
    if (!name || !window.confirm(`Delete the entire "${name}" build?`)) return;
    if (!saveBuilds(builds.filter(build => build.build !== name))) return;
    renameForm.hidden = true;
    refreshBuilds();
});

try {
    builds = BuildStorage.read();
    fields.disabled = false;
    refreshBuilds();
} catch (error) {
    console.error('Could not load builds:', error);
    alert('Could not load builds from browser storage. Editing is disabled.');
}