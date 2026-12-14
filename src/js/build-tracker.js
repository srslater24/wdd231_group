import { fetchData } from "./api.js";
import { getSavedBuilds, saveBuilds } from "./build-storage.js";
import { populateRarityFilter, renderCheckboxList } from "./build-ui.js";

const form = document.getElementById("build-form");
const tracker = document.getElementById("build-tracker");
const buildList = document.getElementById("build-list");
const descriptionInput = document.getElementById("build-description");
const charCounter = document.getElementById("charCounter");
const survivorList = document.getElementById("survivor-list");
const itemList = document.getElementById("item-list");
const itemCount = document.getElementById("item-count");
const trackerStatus = document.getElementById("tracker-status");
const itemFilterStatus = document.getElementById("item-filter-status");
const shareStatus = document.getElementById("share-status");
const shareUrl = document.getElementById("share-url");
const itemSearch = document.getElementById("item-search");
const itemRarity = document.getElementById("item-rarity");
const itemSort = document.getElementById("item-sort");
const itemPagination = document.getElementById("item-pagination");
const itemPageStatus = document.getElementById("item-page-status");
const previousItemPage = document.getElementById("item-previous-page");
const nextItemPage = document.getElementById("item-next-page");
const maxItems = 4;
const itemsPerPage = 12;
let currentItemPage = 1;

function getSelectedItemSelections() {
  return [...itemList.querySelectorAll('input[name="items"]:checked')].map(
    (input) => {
      const li = input.closest("li");
      const quantityInput = li.querySelector(".quantity-input");
      return {
        name: input.value,
        quantity: Math.max(1, Math.min(20, Number(quantityInput?.value) || 1)),
      };
    },
  );
}

function resetItemQuantities() {
  itemList.querySelectorAll(".quantity-input").forEach((input) => {
    input.value = "1";
  });
  itemList.querySelectorAll(".item-quantity").forEach((control) => {
    control.hidden = true;
  });
}

function getSurvivorDescription(survivor) {
  const getStat = (value) => {
    if (value == null) return "";
    if (typeof value === "object" && "$numberDecimal" in value) {
      return String(value.$numberDecimal);
    }
    return String(value);
  };

  const stats = [
    ["Health", getStat(survivor.health)],
    ["Damage", getStat(survivor.damage)],
    ["Armor", getStat(survivor.armor)],
    ["Speed", getStat(survivor.speed)],
  ].filter(([, value]) => value);

  const role = survivor.type ? survivor.type + " survivor" : "Survivor";
  return (
    role +
    (stats.length > 0
      ? ": " + stats.map(([label, value]) => label + " " + value).join(" | ")
      : "")
  );
}

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const selectedSurvivor = form.querySelector('input[name="survivor"]:checked');
  const selectedItems = [...form.querySelectorAll('input[name="items"]:checked')];

  if (!selectedSurvivor) {
    trackerStatus.textContent = "Choose a survivor before saving.";
    return;
  }
  if (selectedItems.length > maxItems) {
    trackerStatus.textContent = "Choose no more than four items.";
    return;
  }

  const formData = new FormData(form);
  const newBuild = Object.fromEntries(formData.entries());
  newBuild.survivor = [selectedSurvivor.value];
  newBuild.itemSelections = getSelectedItemSelections();
  newBuild.items = newBuild.itemSelections.map((item) => item.name);
  newBuild.itemQuantities = Object.fromEntries(
    newBuild.itemSelections.map((item) => [item.name, item.quantity]),
  );
  newBuild.id = Date.now().toString();

  const currentBuilds = getSavedBuilds();
  currentBuilds.push(newBuild);
  if (!saveBuilds(currentBuilds)) {
    trackerStatus.textContent = "This browser could not save the build.";
    return;
  }

  renderSavedBuilds();
  form.reset();
  updateCharacterCount();
  updateItemCount();
  updateItemList();
  resetItemQuantities();
  shareUrl.hidden = true;
  shareStatus.textContent = "";
  trackerStatus.textContent = "Build saved on this device.";
});

function updateCharacterCount() {
  charCounter.textContent =
    (descriptionInput.maxLength - descriptionInput.value.length) +
    " characters remaining";
}

descriptionInput.addEventListener("input", updateCharacterCount);

function updateItemCount() {
  const selectedCount = itemList.querySelectorAll(
    'input[name="items"]:checked',
  ).length;
  itemCount.textContent =
    selectedCount + " of " + maxItems + " items selected";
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

    const direction = itemSort.value === "desc" ? -1 : 1;
    return direction * first.dataset.name.localeCompare(second.dataset.name);
  });

  const matchingItems = [];
  items.forEach((item) => {
    const matchesName = item.dataset.name.includes(searchTerm);
    const matchesRarity =
      !selectedRarity || item.dataset.rarity === selectedRarity;
    if (matchesName && matchesRarity) matchingItems.push(item);
    itemList.appendChild(item);
  });

  const pageCount = Math.max(1, Math.ceil(matchingItems.length / itemsPerPage));
  currentItemPage = Math.min(currentItemPage, pageCount);
  const startIndex = (currentItemPage - 1) * itemsPerPage;
  const pageItems = new Set(
    matchingItems.slice(startIndex, startIndex + itemsPerPage),
  );
  items.forEach((item) => {
    item.hidden = !pageItems.has(item);
  });

  itemPagination.hidden = pageCount <= 1;
  itemPageStatus.textContent = "Page " + currentItemPage + " of " + pageCount;
  previousItemPage.disabled = currentItemPage <= 1;
  nextItemPage.disabled = currentItemPage >= pageCount;
  itemFilterStatus.textContent =
    matchingItems.length === 0 && items.length > 0
      ? "No items match these filters."
      : "";
}

function applySharedBuild(items, survivors) {
  const params = new URLSearchParams(window.location.search);
  const survivorName = params.get("survivor");
  const itemNames = params.getAll("item");
  const buildName = params.get("name");
  if (buildName) form.elements["build-name"].value = buildName;
  if (!survivorName && itemNames.length === 0 && !buildName) return;

  const survivor = survivors.find(
    (entry) =>
      entry.survivorName.toLowerCase() === survivorName?.toLowerCase(),
  );
  if (survivor) {
    const input = [...survivorList.querySelectorAll('input[name="survivor"]')]
      .find((checkbox) => checkbox.value === survivor.survivorName);
    if (input) input.checked = true;
  }

  const validItems = itemNames
    .map((name) =>
      items.find((entry) => entry.itemName.toLowerCase() === name.toLowerCase()),
    )
    .filter(Boolean)
    .slice(0, maxItems);

  const itemInputs = [...itemList.querySelectorAll('input[name="items"]')];
  validItems.forEach((entry) => {
    const input = itemInputs.find((checkbox) => checkbox.value === entry.itemName);
    if (input) {
      input.checked = true;
      const quantityInput = input.closest("li").querySelector(".quantity-input");
      if (quantityInput) {
        quantityInput.closest(".item-quantity").hidden = false;
        const linkedQuantity = params.getAll("quantity")[
          itemNames.findIndex(
            (name) =>
              name.toLowerCase() === entry.itemName.toLowerCase(),
          )
        ];
        const parsedQuantity = Number(linkedQuantity);
        quantityInput.value =
          linkedQuantity && parsedQuantity >= 1
            ? String(Math.min(20, parsedQuantity))
            : "1";
      }
    }
  });

  updateItemCount();
  updateItemList();

  if (survivorName && !survivor) {
    trackerStatus.textContent = "The survivor in this link is not recognized.";
  } else if (itemNames.length > maxItems) {
    trackerStatus.textContent = "Only the first four linked items were selected.";
  } else if (validItems.length < itemNames.length) {
    trackerStatus.textContent = "Some items in this link were not recognized.";
  } else {
    trackerStatus.textContent =
      survivorName || itemNames.length
        ? "Shared build loaded from the link."
        : "Build name loaded from the link.";
  }
}

// Load the catalog before applying any shared build from the URL.
async function loadSelectableOptions() {
  tracker.setAttribute("aria-busy", "true");
  trackerStatus.textContent = "Loading survivors and items…";

  try {
    const [items, survivors] = await Promise.all([
      fetchData("everyItem"),
      fetchData("survivor/everySurvivor"),
    ]);

    if (items.length === 0 || survivors.length === 0) {
      trackerStatus.textContent = "The item or survivor catalog is empty.";
      return;
    }

    populateRarityFilter(items, itemRarity);
    renderCheckboxList(itemList, items, {
      name: "items",
      getValue: (item) => item.itemName,
      getLabel: (item) => item.itemName,
      getSearchName: (item) => item.itemName,
      getRarity: (item) => item.rarity || item.color,
      getRarityLabel: (item) => item.rarity || item.color,
      getDescription: (item) =>
        item.description || "No item description available.",
    });
    renderCheckboxList(survivorList, survivors, {
      name: "survivor",
      getValue: (survivor) => survivor.survivorName,
      getLabel: (survivor) => survivor.survivorName,
      getDescription: getSurvivorDescription,
    });

    applySharedBuild(items, survivors);
    updateItemList();
    updateItemCount();
    if (!new URLSearchParams(window.location.search).has("survivor") && !new URLSearchParams(window.location.search).has("item")) {
      trackerStatus.textContent = "Survivors and items are ready.";
    }
  } catch (error) {
    console.error("Unable to load build options:", error);
    trackerStatus.textContent =
      "Unable to load survivors and items. Check your connection and try again.";
  } finally {
    tracker.setAttribute("aria-busy", "false");
  }
}

itemList.addEventListener("change", (event) => {
  const selectedItems = itemList.querySelectorAll('input[name="items"]:checked');
  if (selectedItems.length > maxItems) {
    event.target.checked = false;
    trackerStatus.textContent = "Choose no more than four items.";
  } else {
    trackerStatus.textContent = "";
  }
  updateItemCount();
});

itemSearch.addEventListener("input", () => {
  currentItemPage = 1;
  updateItemList();
});
itemRarity.addEventListener("change", () => {
  currentItemPage = 1;
  updateItemList();
});
itemSort.addEventListener("change", () => {
  currentItemPage = 1;
  updateItemList();
});
previousItemPage.addEventListener("click", () => {
  currentItemPage = Math.max(1, currentItemPage - 1);
  updateItemList();
});
nextItemPage.addEventListener("click", () => {
  currentItemPage += 1;
  updateItemList();
});

document.getElementById("clear-build").addEventListener("click", () => {
  form
    .querySelectorAll('input[type="checkbox"]:checked')
    .forEach((checkbox) => {
      checkbox.checked = false;
    });
  resetItemQuantities();
  updateItemCount();
  trackerStatus.textContent = "Selections cleared.";
});

// Build a share link from the current survivor and item selections.
document.getElementById("share-build").addEventListener("click", async () => {
  const survivor = form.querySelector('input[name="survivor"]:checked');
  if (!survivor) {
    shareStatus.textContent = "Choose a survivor before creating a link.";
    return;
  }

  const url = new URL(window.location.href);
  url.search = "";
  url.searchParams.set(
    "name",
    form.elements["build-name"].value.trim() || "Untitled build",
  );
  url.searchParams.set("survivor", survivor.value);
  form.querySelectorAll('input[name="items"]:checked').forEach((input) => {
    url.searchParams.append("item", input.value);
    const quantityInput = input.closest("li").querySelector(".quantity-input");
    url.searchParams.append(
      "quantity",
      String(Math.max(1, Math.min(20, Number(quantityInput?.value) || 1))),
    );
  });

  shareUrl.value = url.href;
  shareUrl.hidden = false;

  try {
    await navigator.clipboard.writeText(url.href);
    shareStatus.textContent =
      "Named build link copied. It includes the build name, selected survivor, items, and quantities.";
  } catch {
    shareStatus.textContent = "Your link is ready in the field above. Select and copy it.";
    shareUrl.focus();
    shareUrl.select();
  }
});

function loadBuild(build) {
  form.reset();
  resetItemQuantities();
  form.elements["build-name"].value = build["build-name"] || "";
  form.elements["build-description"].value = build["build-description"] || "";

  const survivors = Array.isArray(build.survivor) ? build.survivor : [];
  const items = Array.isArray(build.items) ? build.items : [];
  const itemQuantities =
    build.itemQuantities && typeof build.itemQuantities === "object"
      ? build.itemQuantities
      : Object.fromEntries(
          (Array.isArray(build.itemSelections) ? build.itemSelections : []).map(
            (item) => [item.name, item.quantity],
          ),
        );
  form.querySelectorAll('input[type="checkbox"]').forEach((checkbox) => {
    const values = checkbox.name === "survivor" ? survivors : items;
    checkbox.checked = values.includes(checkbox.value);
    if (checkbox.name === "items" && checkbox.checked) {
      const quantityInput =
        checkbox.closest("li").querySelector(".quantity-input");
      if (quantityInput) {
        quantityInput.value =
          String(Math.max(1, Math.min(20, Number(itemQuantities[checkbox.value]) || 1)));
        quantityInput.closest(".item-quantity").hidden = false;
      }
    }
  });

  updateCharacterCount();
  updateItemCount();
  updateItemList();
  trackerStatus.textContent = "Saved build loaded into the form.";
  window.scrollTo({ top: form.offsetTop, behavior: "smooth" });
}

function renderSavedBuilds() {
  const savedBuilds = getSavedBuilds();
  buildList.replaceChildren();

  if (savedBuilds.length === 0) {
    const empty = document.createElement("li");
    empty.textContent = "No builds saved on this device yet.";
    buildList.appendChild(empty);
    return;
  }

  savedBuilds.forEach((build) => {
    const li = document.createElement("li");
    const details = document.createElement("details");
    const summary = document.createElement("summary");
    const itemNames = Array.isArray(build.items) ? build.items : [];
    summary.textContent =
      (build["build-name"] || "Untitled build") +
      " — " +
      itemNames.length +
      " items";

    const description = document.createElement("p");
    description.textContent = build["build-description"] || "No description.";
    const survivor = document.createElement("p");
    const survivorNames = Array.isArray(build.survivor) ? build.survivor : [];
    survivor.textContent = "Survivor: " + (survivorNames.join(", ") || "None");

    const itemList = document.createElement("p");
    const itemQuantities =
      build.itemQuantities && typeof build.itemQuantities === "object"
        ? build.itemQuantities
        : Object.fromEntries(
            (Array.isArray(build.itemSelections) ? build.itemSelections : []).map(
              (item) => [item.name, item.quantity],
            ),
          );
    itemList.textContent =
      "Items: " +
      (itemNames.length
        ? itemNames
            .map(
              (name) =>
                name +
                " x" +
                (Math.max(1, Math.min(20, Number(itemQuantities[name]) || 1))),
            )
            .join(", ")
        : "None");

    const loadButton = document.createElement("button");
    loadButton.type = "button";
    loadButton.textContent = "Edit this build";
    loadButton.setAttribute("aria-label", "Edit " + (build["build-name"] || "untitled") + " build");
    loadButton.addEventListener("click", () => loadBuild(build));

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.textContent = "Remove build";
    removeButton.setAttribute("aria-label", "Remove " + (build["build-name"] || "untitled") + " build");
    removeButton.addEventListener("click", () => removeBuild(build.id));

    details.append(summary, description, survivor, itemList, loadButton, removeButton);
    li.appendChild(details);
    buildList.appendChild(li);
  });
}

function removeBuild(buildId) {
  const updatedBuilds = getSavedBuilds().filter((build) => build.id !== buildId);
  if (!saveBuilds(updatedBuilds)) {
    trackerStatus.textContent = "This browser could not update saved builds.";
    return;
  }
  renderSavedBuilds();
  trackerStatus.textContent = "Build removed.";
}

window.addEventListener("DOMContentLoaded", () => {
  renderSavedBuilds();
  updateCharacterCount();
  updateItemCount();
  loadSelectableOptions();
});