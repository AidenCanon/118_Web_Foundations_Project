const BUILDS_URL = '../Assets/Buildata.json';
let pcBuilds = [];

const form = document.getElementById('build-form');
const select = document.getElementById('pc-build');
const buildName = document.getElementById('build');
const buildNameField = document.getElementById('build-name-field');
const details = document.getElementById('build-details');
const buildParts = document.getElementById('build-parts');
const buildTotal = document.getElementById('build-total');
const buildFields = document.getElementById('build-fields');

async function handleFormSubmit(event) {
    event.preventDefault();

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
select.addEventListener('change', showSelectedBuild);

function refreshBuildDropdown(selectedName = '') {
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
    pcBuilds.filter(build => build.build === name).forEach(build => {
        const row = document.createElement('tr');
        const cents = Math.round(Number(build.price) * 100);
        totalCents += cents;
        [build.parts, build.model, `$${(cents / 100).toFixed(2)}`].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });
        buildParts.appendChild(row);
    });
    buildTotal.textContent = `$${(totalCents / 100).toFixed(2)}`;
}

function loadPCBuilds() {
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

loadPCBuilds();