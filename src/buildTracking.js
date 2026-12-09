

const form = document.getElementById('build-form');
const buildList = document.getElementById('build-list');
const descriptionInput = document.getElementById('build-description');
const charCounter = document.getElementById('charCounter');


// Fetch from the ROR2 API.
async function fetchData() {
    console.info('Requesting Risk of Rain 2 item data...');

    try {
        const response = await fetch('https://riskofrain2api.herokuapp.com/api/everyItem');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        console.info('Risk of Rain 2 item data loaded.');
        return data;
    } catch (error) {
        console.error('Error fetching Risk of Rain 2 data:', error);
        return undefined;
    }
}

//helper funtion to get saved builds from local storage
function getSavedBuilds() {
    const savedBuilds = localStorage.getItem('buildFromData');
    return savedBuilds ? JSON.parse(savedBuilds) : [];
}


form.addEventListener('submit', (event) => {
    event.preventDefault(); // prevent normal page reload

    const formData = new FormData(form);
    const newBuild = Object.fromEntries(formData.entries());

    newBuild.id = Date.now().toString(); // Assign a unique ID based on the current timestamp

    const currentBuilds = getSavedBuilds();
    currentBuilds.push(newBuild);

    localStorage.setItem('buildFromData', JSON.stringify(currentBuilds));
    renderSavedBuilds();
    form.reset();
    updateCharacterCount();

    alert('Build saved to local storage!');
});


// Live Character Counter Functionality
function updateCharacterCount() {
    const maxLength = descriptionInput.maxLength;
    const currentLength = descriptionInput.value.length;
    charCounter.textContent = `${maxLength - currentLength} characters remaining`;
}

descriptionInput.addEventListener('input', updateCharacterCount);

//render the saved builds on page load
function renderSavedBuilds() {
    const savedBuilds = getSavedBuilds();
    buildList.innerHTML = ''; // Clear the list before rendering

    if (savedBuilds.length === 0) {
        buildList.innerHTML = '<li>No builds saved.</li>';
        return;
    }

    savedBuilds.forEach(build => {
        //truncate description if it's too long
        const maxDisplayLength = 50; 
        let shortDescription = build['build-description'];
        
        if (shortDescription.length > maxDisplayLength) {
        shortDescription = shortDescription.substring(0, maxDisplayLength) + '...';
        }
        const li = document.createElement('li');
        const details = document.createElement('span');
        details.textContent = `Build Name: ${build['build-name']}, Description: ${shortDescription} `;

        const removeButton = document.createElement('button');
        removeButton.type = 'button';
        removeButton.textContent = 'Remove';
        removeButton.addEventListener('click', () => removeBuild(build.id));

        li.append(details, removeButton);
        buildList.appendChild(li);
    });

    window.loadBuild = function(buildId) {
        const builds = getSavedBuilds();
        const buildToLoad = builds.find(build => build.id === buildId);
        if (buildToLoad) {
            //populate based on the name attribute of the build object
            Object.keys(buildToLoad).forEach(key => {
                const input = form.elements[key];
                if (input) {
                    input.value = buildToLoad[key];
                }
            });
            updateCharacterCount();
        }
    };
}

function removeBuild(buildId) {
    const builds = getSavedBuilds();
    const updatedBuilds = builds.filter(build => build.id !== buildId);
    localStorage.setItem('buildFromData', JSON.stringify(updatedBuilds));
    renderSavedBuilds();
}

//Initialize the page by rendering saved builds
window.addEventListener('DOMContentLoaded', () => {
    renderSavedBuilds();
});