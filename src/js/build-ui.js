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
  {
    name,
    getValue,
    getLabel,
    getSearchName,
    getRarity,
    getRarityLabel,
    getDescription,
  },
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

    if (getDescription) {
      const descriptionDetails = document.createElement("details");
      descriptionDetails.className = "option-description";
      const descriptionSummary = document.createElement("summary");
      descriptionSummary.textContent = "Show description";
      const description = document.createElement("p");
      description.textContent = getDescription(entry);
      descriptionDetails.append(descriptionSummary, description);
      li.appendChild(descriptionDetails);
    }

    if (name === "items") {
      li.classList.add("item-option");
      const quantity = document.createElement("div");
      quantity.className = "item-quantity";
      quantity.hidden = true;

      const quantityLabel = document.createElement("span");
      quantityLabel.textContent = "Quantity";
      const decrease = document.createElement("button");
      decrease.type = "button";
      decrease.className = "quantity-button";
      decrease.textContent = "−";
      decrease.setAttribute("aria-label", "Decrease " + getLabel(entry) + " quantity");
      const quantityInput = document.createElement("input");
      quantityInput.type = "number";
      quantityInput.className = "quantity-input";
      quantityInput.min = "1";
      quantityInput.max = "20";
      quantityInput.value = "1";
      quantityInput.setAttribute("aria-label", getLabel(entry) + " quantity");
      quantityInput.dataset.itemName = getValue(entry);
      const increase = document.createElement("button");
      increase.type = "button";
      increase.className = "quantity-button";
      increase.textContent = "+";
      increase.setAttribute("aria-label", "Increase " + getLabel(entry) + " quantity");

      const updateQuantityVisibility = () => {
        quantity.hidden = !checkbox.checked;
      };
      checkbox.addEventListener("change", updateQuantityVisibility);
      decrease.addEventListener("click", () => {
        quantityInput.value = String(Math.max(1, Number(quantityInput.value) - 1));
      });
      increase.addEventListener("click", () => {
        quantityInput.value = String(Math.min(20, Number(quantityInput.value) + 1));
      });
      quantityInput.addEventListener("input", () => {
        const value = Number(quantityInput.value);
        if (value < 1) quantityInput.value = "1";
        if (value > 20) quantityInput.value = "20";
      });

      quantity.append(quantityLabel, decrease, quantityInput, increase);
      li.appendChild(quantity);
    }

    list.appendChild(li);
  });
}