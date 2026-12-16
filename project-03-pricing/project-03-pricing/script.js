const toggle = document.getElementById("billing-toggle");
const amounts = document.querySelectorAll(".amount");
const periods = document.querySelectorAll(".period");

function updatePrices() {
  const yearly = toggle.checked;

  amounts.forEach(amount => {
    amount.textContent = yearly ? amount.dataset.yearly : amount.dataset.monthly;
  });

  periods.forEach(period => {
    period.textContent = yearly ? "/year" : "/month";
  });
}

toggle.addEventListener("change", updatePrices);
updatePrices(); // keeps prices correct if the browser remembers the switch
