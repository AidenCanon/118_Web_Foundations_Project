const firstBuildSelect = document.getElementById('first-build');
const secondBuildSelect = document.getElementById('second-build');
const compareButton = document.getElementById('compare-builds');
const comparisonResults = document.getElementById('comparison-results');
const comparisonParts = document.getElementById('comparison-parts');
const comparisonMessage = document.getElementById('comparison-message');
const firstBuildTotal = document.getElementById('first-build-total');
const secondBuildTotal = document.getElementById('second-build-total');
const priceComparison = document.getElementById('price-comparison');
// The loaded build array is the comparison page's state for selectors and totals.
let builds = [];

// Loads saved builds, fills both selectors, and reports empty or invalid data.
async function loadBuilds() {
    try {
        let data;
        if (typeof BuildStorage !== 'undefined') {
            data = BuildStorage.read();
        } else {
            const response = await fetch('../Assets/Buildata.json', { cache: 'no-store' });
            if (!response.ok) {
                throw new Error(`Could not load builds (${response.status})`);
            }
            data = await response.json();
        }
        // Validate the response before it becomes shared page state or populates controls.
        if (!Array.isArray(data)) {
            throw new Error('Build data must be an array.');
        }
        if (data.some(build => !build || typeof build !== 'object' ||
            (build.build && (typeof build.price !== 'number' ||
                !Number.isFinite(build.price) || build.price < 0)))) {
            throw new Error('Build data contains an invalid price.');
        }
        builds = data;

        // Each build can have many component records, but each selector needs one option per name.
        const names = new Set(builds.map(build => build.build).filter(Boolean));
        names.forEach(name => {
            firstBuildSelect.add(new Option(name, name));
            secondBuildSelect.add(new Option(name, name));
        });

        if (names.size === 0) {
            comparisonMessage.textContent = 'No saved builds are available to compare.';
        } else {
            compareButton.disabled = false;
        }
    } catch (error) {
        console.error(error);
        comparisonMessage.textContent = `Could not load PC builds: ${error.message}`;
    }
}

// Converts prices to integer cents to avoid floating-point total errors.
function priceInCents(price) {
    return Math.round(price * 100);
}

// Formats an integer-cent amount for display.
function formatPrice(cents) {
    return `$${(cents / 100).toFixed(2)}`;
}

// Groups a build's components by part type for side-by-side comparison.
function getPartsByType(buildName) {
    // A type can have multiple components, so each map value collects all matching entries.
    const partsByType = new Map();
    builds.filter(build => build.build === buildName).forEach(build => {
        if (!partsByType.has(build.parts)) {
            partsByType.set(build.parts, []);
        }
        partsByType.get(build.parts).push(
            `${build.model} (${formatPrice(priceInCents(build.price))})`
        );
    });
    return partsByType;
}

// Calculates a build total in cents.
function getBuildTotal(buildName) {
    return builds
        .filter(build => build.build === buildName)
        .reduce((total, build) => total + priceInCents(build.price), 0);
}

// A button event validates the selections, then updates the results table in the DOM.
compareButton.addEventListener('click', () => {
    const firstBuild = firstBuildSelect.value;
    const secondBuild = secondBuildSelect.value;

    if (!firstBuild || !secondBuild) {
        comparisonResults.hidden = true;
        comparisonMessage.textContent = 'Select two builds to compare.';
        return;
    }

    comparisonMessage.textContent = '';
    const firstBuildParts = getPartsByType(firstBuild);
    const secondBuildParts = getPartsByType(secondBuild);
    // Use the union so types present in only one build are still visible in the table.
    const allPartTypes = new Set([...firstBuildParts.keys(), ...secondBuildParts.keys()]);

    // Build fresh rows from the current selections instead of leaving obsolete results behind.
    comparisonParts.replaceChildren();
    allPartTypes.forEach(partType => {
        const row = document.createElement('tr');
        [
            partType,
            // A dash marks a component type that is missing from one of the selected builds.
            (firstBuildParts.get(partType) || []).join(', ') || '-',
            (secondBuildParts.get(partType) || []).join(', ') || '-'
        ].forEach(value => {
            const cell = document.createElement('td');
            cell.textContent = value;
            row.appendChild(cell);
        });
        comparisonParts.appendChild(row);
    });

    // Compare integer-cent totals so both the displayed amounts and price difference agree.
    const firstTotal = getBuildTotal(firstBuild);
    const secondTotal = getBuildTotal(secondBuild);
    firstBuildTotal.textContent = formatPrice(firstTotal);
    secondBuildTotal.textContent = formatPrice(secondTotal);
    if (firstTotal === secondTotal) {
        priceComparison.textContent = 'Both builds have the same total price.';
    } else {
        const cheaperBuild = firstTotal < secondTotal ? firstBuild : secondBuild;
        const difference = formatPrice(Math.abs(firstTotal - secondTotal));
        priceComparison.textContent = `${cheaperBuild} costs ${difference} less.`;
    }

    comparisonResults.hidden = false;
});

// Hides stale results when either build selection changes.
[firstBuildSelect, secondBuildSelect].forEach(select => {
    select.addEventListener('change', () => {
        comparisonResults.hidden = true;
        comparisonMessage.textContent = '';
    });
});

loadBuilds();
