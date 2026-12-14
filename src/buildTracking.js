const form = document.getElementById('build-form');
const buildList = document.getElementById('build-list');
const descriptionInput = document.getElementById('build-description');
const charCounter = document.getElementById('charCounter');
const survivorList = document.getElementById('survivor-list');
const itemList = document.getElementById('item-list');
const itemCount = document.getElementById('item-count');
const trackerStatus = document.getElementById('tracker-status');
const itemSearch = document.getElementById('item-search');
const itemRarity = document.getElementById('item-rarity');

const itemSort = document.getElementById('item-sort');

async function fetchData(endpoint) {
  console.info(`Requesting Risk of Rain 2 ${endpoint} data...`);

  const response = await fetch(
    `https://riskofrain2api.herokuapp.com/api/${endpoint}`
  );
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error(`Unexpected response from ${endpoint}.`);
  }
  console.info(`Risk of Rain 2 ${endpoint} data loaded.`);
  return data;
}

function getSavedBuilds() {
  const savedBuilds = localStorage.getItem('buildFromData');
  return savedBuilds ? JSON.parse(savedBuilds) : [];
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const newBuild = Object.fromEntries(formData.entries());
  newBuild.survivor = formData.getAll('survivor');
  newBuild.items = formData.getAll('items');
  newBuild.id = Date.now().toString();

  const currentBuilds = getSavedBuilds();
  currentBuilds.push(newBuild);

  localStorage.setItem('buildFromData', JSON.stringify(currentBuilds));
  renderSavedBuilds();
  form.reset();
  updateCharacterCount();
  updateItemCount();
  updateItemList();
  alert('Build saved to local storage!');
});

function updateCharacterCount() {
  const maxLength = descriptionInput.maxLength;
  const currentLength = descriptionInput.value.length;
  charCounter.textContent = `${maxLength - currentLength} characters remaining`;
}

descriptionInput.addEventListener('input', updateCharacterCount);

function updateItemCount() {
  const selectedCount = itemList.querySelectorAll(
    'input[name="items"]:checked'
  ).length;
  itemCount.textContent = `${selectedCount} item${selectedCount === 1 ? '' : 's'} selected`;
}

function updateItemList() {
  const searchTerm = itemSearch.value.trim().toLowerCase();
  const selectedRarity = itemRarity.value.toLowerCase();
  const items = Array.from(itemList.children);

  items.sort((first, second) => {
    if (itemSort.value === 'rarity') {
      return (
        first.dataset.rarity.localeCompare(second.dataset.rarity) ||
        first.dataset.name.localeCompare(second.dataset.name)
      );
    }

    const sortDirection = itemSort.value === 'desc' ? -1 : 1;
    return (
      sortDirection * first.dataset.name.localeCompare(second.dataset.name)
    );
  });

  items.forEach((item) => {
    const matchesName = item.dataset.name.includes(searchTerm);
    const matchesRarity =
      !selectedRarity || item.dataset.rarity === selectedRarity;
    item.hidden = !matchesName || !matchesRarity;
    itemList.appendChild(item);
  });
}

function populateRarityFilter(items) {
  const selectedRarity = itemRarity.value;
  const rarityOptions = new Map();

  items.forEach((item) => {
    const rarity = String(item.rarity || item.color || '').trim();
    if (rarity) {
      rarityOptions.set(rarity.toLowerCase(), rarity);
    }
  });

  itemRarity.replaceChildren();
  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = 'All rarities';
  itemRarity.appendChild(allOption);

  [...rarityOptions.entries()]
    .sort((first, second) => first[1].localeCompare(second[1]))
    .forEach(([value, label]) => {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = label;
      itemRarity.appendChild(option);
    });

  if (rarityOptions.has(selectedRarity)) {
    itemRarity.value = selectedRarity;
  }
}

function renderCheckboxList(
  list,
  entries,
  { name, getValue, getLabel, getSearchName, getRarity, getRarityLabel }
) {
  list.replaceChildren();

  entries.forEach((entry, index) => {
    const li = document.createElement('li');
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.id = `${name}-${index}`;
    checkbox.name = name;
    if (name === 'survivor') {
      checkbox.addEventListener('change', () => {
        if (checkbox.checked) {
          list.querySelectorAll('input[name="survivor"]').forEach((other) => {
            if (other !== checkbox) other.checked = false;
          });
        }
      });
    }
    if (getSearchName) {
      li.dataset.name = String(getSearchName(entry) || '').toLowerCase();
    }
    if (getRarity) {
      li.dataset.rarity = String(getRarity(entry) || '')
        .trim()
        .toLowerCase();
    }

    checkbox.value = getValue(entry);

    const label = document.createElement('label');
    label.htmlFor = checkbox.id;
    label.textContent = getLabel(entry);

    if (getRarityLabel) {
      const rarity = document.createElement('span');
      rarity.className = 'item-rarity';
      rarity.textContent = ` (${getRarityLabel(entry)})`;
      label.appendChild(rarity);
    }
    li.append(checkbox, label);
    list.appendChild(li);
  });
}

async function loadSelectableOptions() {
  try {
    const [items, survivors] = await Promise.all([
      fetchData('everyItem'),
      fetchData('survivor/everySurvivor'),
    ]);

    populateRarityFilter(items);
    renderCheckboxList(itemList, items, {
      name: 'items',
      getValue: (item) => item.itemName,
      getLabel: (item) => item.itemName,
      getSearchName: (item) => item.itemName,
      getRarity: (item) => item.rarity || item.color,
      getRarityLabel: (item) => item.rarity || item.color,
    });
    renderCheckboxList(survivorList, survivors, {
      name: 'survivor',
      getValue: (survivor) => survivor.survivorName,
      getLabel: (survivor) => survivor.survivorName,
    });
    updateItemList();
    updateItemCount();
    trackerStatus.textContent = '';
  } catch (error) {
    console.error('Unable to load build options:', error);
    trackerStatus.textContent =
      'Unable to load survivors and items. Please refresh to try again.';
  }
}

itemList.addEventListener('change', updateItemCount);
itemSearch.addEventListener('input', updateItemList);
itemRarity.addEventListener('change', updateItemList);
itemSort.addEventListener('change', updateItemList);
document.getElementById('clear-build').addEventListener('click', () => {
  form
    .querySelectorAll('input[type="checkbox"]:checked')
    .forEach((checkbox) => {
      checkbox.checked = false;
    });
  updateItemCount();
});

function renderSavedBuilds() {
  const savedBuilds = getSavedBuilds();
  buildList.innerHTML = '';

  if (savedBuilds.length === 0) {
    buildList.innerHTML = '<li>No builds saved.</li>';
    return;
  }

  savedBuilds.forEach((build) => {
    const maxDisplayLength = 50;
    const description = build['build-description'] || '';
    const shortDescription =
      description.length > maxDisplayLength
        ? `${description.substring(0, maxDisplayLength)}...`
        : description;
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

  window.loadBuild = function (buildId) {
    const builds = getSavedBuilds();
    const buildToLoad = builds.find((build) => build.id === buildId);
    if (buildToLoad) {
      Object.keys(buildToLoad).forEach((key) => {
        const input = form.elements[key];
        if (input && !input.length && input.type !== 'checkbox') {
          input.value = buildToLoad[key];
        }
      });
      const selectedSurvivors = Array.isArray(buildToLoad.survivor)
        ? buildToLoad.survivor
        : [buildToLoad.survivor].filter(Boolean);
      const selectedItems = Array.isArray(buildToLoad.items)
        ? buildToLoad.items
        : [];
      form.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
        const selectedValues =
          checkbox.name === 'survivor' ? selectedSurvivors : selectedItems;
        checkbox.checked = selectedValues.includes(checkbox.value);
      });
      updateCharacterCount();
      updateItemCount();
    }
  };
}

function removeBuild(buildId) {
  const builds = getSavedBuilds();
  const updatedBuilds = builds.filter((build) => build.id !== buildId);
  localStorage.setItem('buildFromData', JSON.stringify(updatedBuilds));
  renderSavedBuilds();
}

window.addEventListener('DOMContentLoaded', () => {
  renderSavedBuilds();
  loadSelectableOptions();
});
