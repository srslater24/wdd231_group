export function populateRarityFilter(items, raritySelect) {
  const selectedRarity = raritySelect.value;
  const rarityOptions = new Map();

  items.forEach((item) => {
    const rarity = String(item.rarity || item.color || "").trim();
    if (rarity) {
      rarityOptions.set(rarity.toLowerCase(), rarity);
    }
  });

  raritySelect.replaceChildren();
  const allOption = document.createElement("option");
  allOption.value = "";
  allOption.textContent = "All rarities";
  raritySelect.appendChild(allOption);

  [...rarityOptions.entries()]
    .sort((first, second) => first[1].localeCompare(second[1]))
    .forEach(([value, label]) => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = label;
      raritySelect.appendChild(option);
    });

  if (rarityOptions.has(selectedRarity)) {
    raritySelect.value = selectedRarity;
  }
}

export function renderCheckboxList(
  list,
  entries,
  { name, getValue, getLabel, getSearchName, getRarity, getRarityLabel },
) {
  list.replaceChildren();

  entries.forEach((entry, index) => {
    const li = document.createElement("li");
    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.id = name + "-" + index;
    checkbox.name = name;

    if (name === "survivor") {
      checkbox.addEventListener("change", () => {
        if (checkbox.checked) {
          list.querySelectorAll('input[name="survivor"]').forEach((other) => {
            if (other !== checkbox) other.checked = false;
          });
        }
      });
    }

    if (getSearchName) {
      li.dataset.name = String(getSearchName(entry) || "").toLowerCase();
    }
    if (getRarity) {
      li.dataset.rarity = String(getRarity(entry) || "")
        .trim()
        .toLowerCase();
    }

    checkbox.value = getValue(entry);

    const label = document.createElement("label");
    label.htmlFor = checkbox.id;
    label.textContent = getLabel(entry);

    if (getRarityLabel) {
      const rarity = document.createElement("span");
      rarity.className = "item-rarity";
      rarity.textContent = " (" + getRarityLabel(entry) + ")";
      label.appendChild(rarity);
    }

    li.append(checkbox, label);
    list.appendChild(li);
  });
}