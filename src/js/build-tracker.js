import { fetchData } from "./api.js";
import { getSavedBuilds, saveBuilds } from "./build-storage.js";
import { populateRarityFilter, renderCheckboxList } from "./build-ui.js";

const form = document.getElementById("build-form");
const buildList = document.getElementById("build-list");
const descriptionInput = document.getElementById("build-description");
const charCounter = document.getElementById("charCounter");
const survivorList = document.getElementById("survivor-list");
const itemList = document.getElementById("item-list");
const itemCount = document.getElementById("item-count");
const trackerStatus = document.getElementById("tracker-status");
const itemSearch = document.getElementById("item-search");
const itemRarity = document.getElementById("item-rarity");
const itemSort = document.getElementById("item-sort");

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const formData = new FormData(form);
  const newBuild = Object.fromEntries(formData.entries());
  newBuild.survivor = formData.getAll("survivor");
  newBuild.items = formData.getAll("items");
  newBuild.id = Date.now().toString();

  const currentBuilds = getSavedBuilds();
  currentBuilds.push(newBuild);
  saveBuilds(currentBuilds);

  renderSavedBuilds();
  form.reset();
  updateCharacterCount();
  updateItemCount();
  updateItemList();
  alert("Build saved to local storage!");
});

function updateCharacterCount() {
  const maxLength = descriptionInput.maxLength;
  const currentLength = descriptionInput.value.length;
  charCounter.textContent =
    (maxLength - currentLength) + " characters remaining";
}

descriptionInput.addEventListener("input", updateCharacterCount);

function updateItemCount() {
  const selectedCount = itemList.querySelectorAll(
    'input[name="items"]:checked',
  ).length;
  itemCount.textContent =
    selectedCount + " item" + (selectedCount === 1 ? "" : "s") + " selected";
}

function updateItemList() {
  const searchTerm = itemSearch.value.trim().toLowerCase();
  const selectedRarity = itemRarity.value.toLowerCase();
  const items = Array.from(itemList.children);

  items.sort((first, second) => {
    if (itemSort.value === "rarity") {
      return (
        first.dataset.rarity.localeCompare(second.dataset.rarity) ||
        first.dataset.name.localeCompare(second.dataset.name)
      );
    }

    const sortDirection = itemSort.value === "desc" ? -1 : 1;
    return sortDirection * first.dataset.name.localeCompare(second.dataset.name);
  });

  items.forEach((item) => {
    const matchesName = item.dataset.name.includes(searchTerm);
    const matchesRarity =
      !selectedRarity || item.dataset.rarity === selectedRarity;
    item.hidden = !matchesName || !matchesRarity;
    itemList.appendChild(item);
  });
}

async function loadSelectableOptions() {
  try {
    const [items, survivors] = await Promise.all([
      fetchData("everyItem"),
      fetchData("survivor/everySurvivor"),
    ]);

    populateRarityFilter(items, itemRarity);
    renderCheckboxList(itemList, items, {
      name: "items",
      getValue: (item) => item.itemName,
      getLabel: (item) => item.itemName,
      getSearchName: (item) => item.itemName,
      getRarity: (item) => item.rarity || item.color,
      getRarityLabel: (item) => item.rarity || item.color,
    });
    renderCheckboxList(survivorList, survivors, {
      name: "survivor",
      getValue: (survivor) => survivor.survivorName,
      getLabel: (survivor) => survivor.survivorName,
    });

    updateItemList();
    updateItemCount();
    trackerStatus.textContent = "";
  } catch (error) {
    console.error("Unable to load build options:", error);
    trackerStatus.textContent =
      "Unable to load survivors and items. Please refresh to try again.";
  }
}

itemList.addEventListener("change", updateItemCount);
itemSearch.addEventListener("input", updateItemList);
itemRarity.addEventListener("change", updateItemList);
itemSort.addEventListener("change", updateItemList);

document.getElementById("clear-build").addEventListener("click", () => {
  form
    .querySelectorAll('input[type="checkbox"]:checked')
    .forEach((checkbox) => {
      checkbox.checked = false;
    });
  updateItemCount();
});

function renderSavedBuilds() {
  const savedBuilds = getSavedBuilds();
  buildList.innerHTML = "";

  if (savedBuilds.length === 0) {
    buildList.innerHTML = "<li>No builds saved.</li>";
    return;
  }

  savedBuilds.forEach((build) => {
    const maxDisplayLength = 50;
    const description = build["build-description"] || "";
    const shortDescription =
      description.length > maxDisplayLength
        ? description.substring(0, maxDisplayLength) + "..."
        : description;
    const li = document.createElement("li");
    const details = document.createElement("span");
    details.textContent =
      "Build Name: " +
      build["build-name"] +
      ", Description: " +
      shortDescription +
      " ";

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove";
    removeButton.addEventListener("click", () => removeBuild(build.id));

    li.append(details, removeButton);
    buildList.appendChild(li);
  });

  window.loadBuild = function (buildId) {
    const builds = getSavedBuilds();
    const buildToLoad = builds.find((build) => build.id === buildId);
    if (buildToLoad) {
      Object.keys(buildToLoad).forEach((key) => {
        const input = form.elements[key];
        if (input && !input.length && input.type !== "checkbox") {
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
          checkbox.name === "survivor" ? selectedSurvivors : selectedItems;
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
  saveBuilds(updatedBuilds);
  renderSavedBuilds();
}

window.addEventListener("DOMContentLoaded", () => {
  renderSavedBuilds();
  loadSelectableOptions();
});