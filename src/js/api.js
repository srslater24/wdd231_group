export async function fetchData(endpoint) {
  console.info("Requesting Risk of Rain 2 " + endpoint + " data...");

  const response = await fetch(
    "https://riskofrain2api.herokuapp.com/api/" + endpoint,
  );
  if (!response.ok) {
    throw new Error("HTTP error! status: " + response.status);
  }

  const data = await response.json();
  if (!Array.isArray(data)) {
    throw new Error("Unexpected response from " + endpoint + ".");
  }

  console.info("Risk of Rain 2 " + endpoint + " data loaded.");
  return data;
}