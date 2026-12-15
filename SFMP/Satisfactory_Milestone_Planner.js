function goTo(target) {
  document.querySelector(`.nav-link[data-bs-target="${target}"]`).click();
}

//                                                                                              Capacity Tab

// const throughputs from real game
const beltPipeThroughput = [
  { id: "belt1", name: "Belt MK.1", perMinute: 60, isPipe: false },
  { id: "belt2", name: "Belt MK.2", perMinute: 120, isPipe: false },
  { id: "belt3", name: "Belt MK.3", perMinute: 270, isPipe: false },
  { id: "belt4", name: "Belt MK.4", perMinute: 480, isPipe: false },
  { id: "belt5", name: "Belt MK.5", perMinute: 780, isPipe: false },
  { id: "belt6", name: "Belt MK.6", perMinute: 1200, isPipe: false },
  { id: "pipe1", name: "Pipe MK.1", perMinute: 300, isPipe: true },
  { id: "pipe2", name: "Pipe MK.2", perMinute: 600, isPipe: true },
];

function calculateThroughput() {

  console.log("function runs");
  console.log(document.getElementById("CapacityResult"));

  var output = document.getElementById("CapacityResult");

  var typeId = document.getElementById("BeltPipePicker").value;
  var amount = Number(document.getElementById("ItemThroughput").value);
  var unit = document.getElementById("ThroughputUnit").value;
  var machines = Number(document.getElementById("MachineRate").value);
  var power = Number(document.getElementById("PowerConsumption").value);
  var powerUnit = document.getElementById("PowerUnit").value;

  // set pipe or belt type
  var selected = null;
  for (var i = 0; i < beltPipeThroughput.length; i++) {
    if (beltPipeThroughput[i].id === typeId) {
      selected = beltPipeThroughput[i];
    }
  }

  // check if valid input
  if (selected === null || amount <= 0) {
    output.textContent = "Please enter an item throughput greater than 0.";
    return;
  }

  // convert to per minute
  var perMinute = amount;
  if (unit === "perSecond") {
    perMinute = amount * 60;
  }

  // if machines used, multiply throughput by machines
  if (machines > 0) {
    perMinute = perMinute * machines;
  }

  // calculate needed belts/pipes
  var exact = perMinute / selected.perMinute;
  var needed = Math.ceil(exact - 0.000001); // rounding error fix

  // dynamic output text based on belt/pipe type
  var thing = "belt";
  var itemUnit = "items";
  if (selected.isPipe) {
    thing = "pipe";
    itemUnit = "m3";
  }
  if (needed !== 1) {
    thing = thing + "s";
  }

  // result text
  var text = "";
  text = text + "Total: " + perMinute.toFixed(2) + " " + itemUnit + "/min\n";
  text = text + selected.name + " capacity: " + selected.perMinute + " " + itemUnit + "/min\n";
  text = text + "Needed: " + needed + " " + thing + "\n";
  text = text + "Exact: " + exact.toFixed(2);

  // power usage
  if (power > 0) {
    var totalMw = power;
    if (powerUnit === "GW") {
      totalMw = power * 1000;
    }
    if (machines > 0) {
      totalMw = totalMw * machines;
    }
    if (totalMw >= 1000) {
      text = text + "\nTotal power: " + (totalMw / 1000).toFixed(2) + " GW";
    } else {
      text = text + "\nTotal power: " + totalMw.toFixed(2) + " MW";
    }
  }
  output.textContent = text;
}

//                                                                                                Power Tab

function DisableOtherInputDialog() {
  var neededPower = document.getElementById("PowerNeeded");
  var neededUnit = document.getElementById("PowerNeededUnit");
  var generatorAmount = document.getElementById("GeneratorAmount");

  if (neededPower.value !== "") {
    generatorAmount.disabled = true;
  } else {
    generatorAmount.disabled = false;
  }

  if (generatorAmount.value !== "") {
    neededPower.disabled = true;
    neededUnit.disabled = true;
  } else {
    neededPower.disabled = false;
    neededUnit.disabled = false;
  }
}

// power output per generator in MW at 100% clock speed
const generatorOutput = [
  { id: "biomass", name: "Biomass Burner", outputMW: 30 },
  { id: "coal", name: "Coal Generator", outputMW: 75 },
  { id: "fuel", name: "Fuel Generator", outputMW: 150 },
  { id: "geothermal", name: "Geothermal Generator (average)", outputMW: 200 },
  { id: "nuclear", name: "Nuclear Power Plant", outputMW: 2500 },
];

// show MW or GW
function formatPower(mw) {
  if (mw >= 1000) {
    return (mw / 1000).toFixed(2) + " GW";
  }
  return mw.toFixed(2) + " MW";
}

function calculatePower() {
  var output = document.getElementById("PowerResult");

  var typeId = document.getElementById("GeneratorPicker").value;
  var powerNeeded = Number(document.getElementById("PowerNeeded").value);
  var neededUnit = document.getElementById("PowerNeededUnit").value;
  var count = Number(document.getElementById("GeneratorAmount").value);
  var clock = Number(document.getElementById("ClockSpeed").value);

  // if no input for clock speed or clock speed negative or 0, default to 100%
  if (clock <= 0) {
    clock = 100;
  }

  // set generator
  var selected = null;
  for (var i = 0; i < generatorOutput.length; i++) {
    if (generatorOutput[i].id === typeId) {
      selected = generatorOutput[i];
    }
  }

  // check input validity
  if (selected === null || (powerNeeded <= 0 && count <= 0)) {
    output.textContent = "Please enter the power needed or a generator amount.";
    return;
  }

  var perGenerator = selected.outputMW * (clock / 100);

  var text = selected.name + ": " + formatPower(perGenerator) + " each (" + clock + "% clock speed)";

  if (powerNeeded > 0) {
    // use case 1: how many generators are needed
    var neededMw = powerNeeded;
    if (neededUnit === "GW") {
      neededMw = powerNeeded * 1000;
    }

    var exact = neededMw / perGenerator;
    var generatorsNeeded = Math.ceil(exact - 0.000001);

    var word = "generator";
    if (generatorsNeeded !== 1) {
      word = "generators";
    }

    text = text + "\nPower needed: " + formatPower(neededMw);
    text = text + "\nNeeded: " + generatorsNeeded + " " + word;
    text = text + "\nExact: " + exact.toFixed(2);
  } else {
    // use case 2: total output of the given generators
    var totalMw = count * perGenerator;
    text = text + "\nTotal output of " + count + ": " + formatPower(totalMw);
  }
  if (clock > 250) {
    text = text + "\nWarning! Clock speed above 250% is not possible in the game.";
    text = text + "\nAre you sure whatever you are doing is correct?";
  }

  output.textContent = text;
}

// Milestone checkbox clicked: check/uncheck all its items
function msChange(box) {
  var items = box.closest(".milestone-box").querySelectorAll(".item-check");

  for (var i = 0; i < items.length; i++) {
    items[i].checked = box.checked;
  }
}

// Item checkbox clicked: milestone is ticked only while every item is ticked
function itemChange(box) {
  var milestone = box.closest(".milestone-box");
  var items = milestone.querySelectorAll(".item-check");
  var allDone = true;

  for (var i = 0; i < items.length; i++) {
    if (!items[i].checked) {
      allDone = false;
    }
  }

  milestone.querySelector(".ms-check").checked = allDone;
}