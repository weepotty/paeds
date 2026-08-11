// Drug data - moved from server-side
const premeds = [
  { name: "Midazolam (buccal)", dose: 0.3, units: "mg", max: 10 },
  { name: "Midazolam (oral)", dose: 0.5, units: "mg", max: 20 },
  { name: "Dexmedetomidine (intranasal)*", dose: 2, units: "mcg", max: 200 },
];

const inductionDrugs = [
  { name: "Propofol 1%", dose: 3, units: "mg", concentration: 10 },
  { name: "Ketamine 10mg/ml", dose: 2.5, units: "mg", concentration: 10 },
  { name: "Rocuronium (normal)", dose: 0.6, units: "mg", concentration: 10 },
  { name: "Rocuronium (RSI)", dose: 1, units: "mg", concentration: 10 },
  { name: "Neostig/Glyco", dose: 0.02, units: "ml", max: 1 },
];

const emergencyDrugs = [
  {
    name: "Suxamethonium (IV)",
    dose: 1,
    units: "mg",
    concentration: 50,
    max: 150,
  },
  { name: "Atropine", dose: 20, units: "mcg", concentration: 600, max: 600 },
];

const antibiotics = [
  { name: "Cefuroxime", dose: 50, units: "mg", max: 1500 },
  { name: "Co-amoxiclav", dose: 30, units: "mg", max: 1200 },
  { name: "Metronidazole", dose: 7.5, units: "mg", max: 500 },
  { name: "Gentamicin (3mg/kg)", dose: 3, units: "mg" },
];

const antiemetics = [
  { name: "Ondansetron", dose: 0.15, units: "mg", max: 4, concentration: 2 },
  {
    name: "Dexamethasone",
    dose: 0.15,
    units: "mg",
    max: 6.6,
    concentration: 3.3,
  },
];

const painkillers = [
  {
    name: "Paracetamol IV",
    dose: 15,
    units: "mg",
    max: 1000,
    concentration: 10,
    freq: "4-6 hrly, max QDS",
  },
  {
    name: "Ibuprofen PO",
    dose: 10,
    units: "mg",
    freq: "6-8hrly",
    max: 400,
  },
  { name: "Diclofenac PO/PR", dose: 1, units: "mg", freq: "8 hrly", max: 50 },
];

// SessionStorage management
function savePatientData(weight, age, months) {
  sessionStorage.setItem('patientWeight', weight);
  sessionStorage.setItem('patientAge', age);
  sessionStorage.setItem('patientMonths', months || 0);
}

function getPatientData() {
  return {
    weight: parseFloat(sessionStorage.getItem('patientWeight')) || null,
    age: parseFloat(sessionStorage.getItem('patientAge')) || null,
    months: parseFloat(sessionStorage.getItem('patientMonths')) || 0
  };
}

function clearPatientData() {
  sessionStorage.removeItem('patientWeight');
  sessionStorage.removeItem('patientAge');
  sessionStorage.removeItem('patientMonths');
}

// Drug calculation functions
function calculatePremeds(weight) {
  return premeds.map(premed => {
    let amount = premed.dose * weight;
    if (premed.max && amount > premed.max) {
      amount = premed.max;
    } else {
      amount = parseFloat(amount.toFixed(2));
    }
    return { ...premed, amount };
  });
}

function calculateEmergencyDrugs(weight) {
  return emergencyDrugs.map(edrug => {
    let amount = parseFloat((edrug.dose * weight).toFixed(2));
    let volume = parseFloat((amount / edrug.concentration).toFixed(2));
    let maxvolume = edrug.max ? parseFloat(Math.floor(edrug.max / edrug.concentration)) : null;

    if (edrug.max && amount > edrug.max) {
      amount = edrug.max;
      volume = maxvolume;
    }

    return { ...edrug, amount, volume, maxvolume };
  });
}

function calculateInductionDrugs(weight) {
  return inductionDrugs.map(idrug => {
    let amount = parseFloat((idrug.dose * weight).toFixed(2));
    let volume = idrug.concentration ? parseFloat((amount / idrug.concentration).toFixed(2)) : amount;
    let maxvolume = idrug.max && idrug.concentration ? Math.floor(idrug.max / idrug.concentration) : null;

    if (isNaN(volume)) {
      volume = amount;
    } else if (idrug.max && amount > idrug.max) {
      amount = idrug.max;
      volume = maxvolume;
    }

    return { ...idrug, amount, volume, maxvolume };
  });
}

function calculateAntibiotics(weight) {
  return antibiotics.map(abx => {
    let amount = abx.dose * weight;
    if (abx.max && amount > abx.max) {
      amount = abx.max;
    } else {
      amount = Math.floor(amount);
    }
    return { ...abx, amount };
  });
}

function calculateAntiemetics(weight) {
  return antiemetics.map(antiemetic => {
    let amount = parseFloat((antiemetic.dose * weight).toFixed(2));
    let volume = parseFloat((amount / antiemetic.concentration).toFixed(2));
    let maxvolume = Math.floor(antiemetic.max / antiemetic.concentration);

    if (amount > antiemetic.max) {
      amount = antiemetic.max;
      volume = maxvolume;
    }

    return { ...antiemetic, amount, volume, maxvolume };
  });
}

function calculatePainkillers(weight) {
  return painkillers.map(painkiller => {
    let amount = parseFloat((painkiller.dose * weight).toFixed(2));
    let volume = painkiller.concentration ? parseFloat((amount / painkiller.concentration).toFixed(2)) : null;
    let maxvolume = painkiller.max && painkiller.concentration ? Math.floor(painkiller.max / painkiller.concentration) : null;

    if (weight < 10) {
      amount = amount / 2;
    } else if (painkiller.max && amount > painkiller.max) {
      amount = painkiller.max;
      volume = maxvolume;
    } else if (weight > 50) {
      amount = painkiller.max;
      volume = maxvolume;
    }

    if (isNaN(volume)) {
      volume = null;
    }

    return { ...painkiller, amount, volume, maxvolume };
  });
}

// Airway calculations
function calculateAirwayDevices(weight, age, months) {
  const devices = [
    { name: "ETT microcuffed", formula: 0, units: "mm (ID)" },
    { name: "Tube length, oral", formula: age / 2 + 12, units: "cm" },
    { name: "Tube length, nasal", formula: age / 2 + 15, units: "cm" },
    { name: "LMA size", formula: 0 }
  ];

  // ETT microcuff sizing
  if (weight < 3) {
    devices[0].formula = "not recommended <3kg";
  } else if (age === 0 && months < 8) {
    devices[0].formula = 3.0;
  } else if (age === 0 && months >= 8) {
    devices[0].formula = 3.5;
  } else if (1 <= age && age < 2) {
    devices[0].formula = 3.5;
  } else if (2 <= age && age < 4) {
    devices[0].formula = 4.0;
  } else if (4 <= age && age < 6) {
    devices[0].formula = 4.5;
  } else if (6 <= age && age < 8) {
    devices[0].formula = 5.0;
  } else if (8 <= age && age < 10) {
    devices[0].formula = 5.5;
  } else if (10 <= age && age < 12) {
    devices[0].formula = 6.0;
  } else if (12 <= age && age < 14) {
    devices[0].formula = 6.5;
  } else if (14 <= age && age < 16) {
    devices[0].formula = 7.0;
  }

  // Tube length special cases
  if (age < 1) {
    devices[1].formula = "seek advice for under 1s";
    devices[2].formula = "seek advice for under 1s";
  }

  // LMA sizing
  if (weight < 5) {
    devices[3].formula = 1;
  } else if (5 <= weight && weight < 10) {
    devices[3].formula = 1.5;
  } else if (10 <= weight && weight < 20) {
    devices[3].formula = 2;
  } else if (20 <= weight && weight < 30) {
    devices[3].formula = 2.5;
  } else if (30 <= weight && weight < 40) {
    devices[3].formula = 3;
  } else if (40 <= weight && weight < 50) {
    devices[3].formula = 4;
  } else if (50 <= weight && weight <= 100) {
    devices[3].formula = 5;
  } else {
    devices[3].formula = "cannot compute, please re-enter weight";
  }

  return devices;
}

function calculateObservations(weight, age, months) {
  const observations = [
    { name: "RR", value: "enter age", units: "breaths/min" },
    {
      name: "Tidal volume (6ml/kg)",
      value: Math.round(6 * weight),
      units: "ml",
    },
  ];

  // RR ranges
  if (age < 1 && months < 1) {
    observations[0].value = "40-60";
  } else if (age < 1 && months <= 1) {
    observations[0].value = "30-50";
  } else if (age < 1 && months <= 3) {
    observations[0].value = "30-45";
  } else if (age < 1 && months <= 6) {
    observations[0].value = "25-35";
  } else if (age >= 1 && age < 2) {
    observations[0].value = "20-30";
  } else if (age >= 2 && age < 4) {
    observations[0].value = "20-28";
  } else if (age >= 4 && months < 6) {
    observations[0].value = "20-26";
  } else if (age >= 6 && age < 8) {
    observations[0].value = "18-24";
  } else if (age >= 8 && age < 10) {
    observations[0].value = "18-22";
  } else if (age >= 10) {
    observations[0].value = "16-20";
  }

  return observations;
}

function calculateMaintenanceFluids(weight) {
  let maintenanceFluid = 0;
  if (weight <= 10) {
    maintenanceFluid = weight * 4;
  } else if (weight > 10 && weight <= 20) {
    maintenanceFluid = 40 + (weight - 10) * 2;
  } else if (weight > 20) {
    maintenanceFluid = 60 + (weight - 20);
  }

  let twoThirds = parseFloat(((maintenanceFluid / 3) * 2).toFixed(1));

  return { maintenanceFluid, twoThirds };
}

// WETFLAG calculations
function calculateWETFLAG(weight, age) {
  const parameters = [
    { name: "Weight", formula: (age + 4) * 2, units: "kg" },
    { name: "Energy", formula: Math.round(weight * 4), units: "J" },
    { name: "Tube size (uncuffed)", formula: age / 4 + 4, units: "mm (ID)" },
    { name: "Tube length (oral)", formula: age / 2 + 12, units: "cm" },
    { name: "Tube length (nasal)", formula: age / 2 + 15, units: "cm" },
    { name: "Fluid", formula: 10 * weight, units: "ml" },
    { name: "Lorazepam", formula: 0.1 * weight, units: "mg" },
    { name: "Adrenaline 1:10 000 IV", formula: 0.1 * weight, units: "ml" },
    { name: "Glucose 10%", formula: 2 * weight, units: "ml" },
  ];

  if (parameters[1].formula > 150) {
    parameters[1].formula = 150;
  }

  return parameters.map(param => ({
    ...param,
    formula: parseFloat(param.formula.toFixed(1))
  }));
}

// Update UI functions
function updateBanner(weight, age, months) {
  const banner = document.getElementById('childBanner');
  if (banner) {
    if (weight && age !== null) {
      banner.innerHTML = `
        for a child of
        <span class="has-text-info has-text-weight-bold is-size-5">${weight}</span>
        kg, aged
        <span class="has-text-info has-text-weight-bold is-size-5">${age}</span>y
        ${months > 0 ? `<span class="has-text-info has-text-weight-bold is-size-5">${months}</span>m` : ''}
      `;
      banner.className = "is-size-5 has-text-centered has-text-white has-background-grey-dark";
      banner.style = "position: sticky; z-index: 1; top: 50px";
    } else {
      banner.innerHTML = "enter weight & age";
      banner.className = "is-size-6 has-text-centered has-text-white has-background-grey-dark";
      banner.style = "position: sticky; z-index: 1; top: 50px";
    }
  }
}

function updateCurrentPatient(weight, age, months) {
  const currentPatient = document.getElementById('currentPatient');
  const currentWeight = document.getElementById('currentWeight');
  const currentAge = document.getElementById('currentAge');
  const currentMonths = document.getElementById('currentMonths');

  if (currentPatient && weight) {
    currentPatient.classList.remove('is-hidden');
    if (currentWeight) currentWeight.textContent = weight;
    if (currentAge) currentAge.textContent = age;
    if (currentMonths) {
      currentMonths.textContent = months > 0 ? ` ${months} months` : '';
    }
  }
}

function populateDrugTable(tableId, drugs, showVolume = false) {
  const table = document.getElementById(tableId);
  if (!table) return;

  table.innerHTML = '';
  drugs.forEach(drug => {
    const row = document.createElement('tr');
    if (showVolume) {
      row.innerHTML = `
        <td>${drug.name}</td>
        <td>${drug.amount} ${drug.units}</td>
        <td>${drug.volume || ''}</td>
      `;
    } else {
      row.innerHTML = `
        <td>${drug.name}</td>
        <td>${drug.amount} ${drug.units}</td>
      `;
    }
    table.appendChild(row);
  });
}

function populateAntibioticsTable(antibiotics) {
  const table = document.getElementById('antibioticsTable');
  if (!table) return;

  table.innerHTML = '';
  antibiotics.forEach(abx => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${abx.name}</td>
      <td></td>
      <td></td>
      <td>${abx.amount} ${abx.units}</td>
    `;
    table.appendChild(row);
  });
}

function populatePainkillersTable(painkillers) {
  const table = document.getElementById('painkillersTable');
  if (!table) return;

  table.innerHTML = '';
  painkillers.forEach(p => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${p.name}</td>
      <td>${p.amount} ${p.units}</td>
      <td>${p.volume || ''}</td>
      <td>${p.freq || ''}</td>
    `;
    table.appendChild(row);
  });
}

function updatePCAInstructions(weight) {
  const instructions = document.getElementById('analgesia-instructions');
  const under50 = document.getElementById('under50');
  const over50 = document.getElementById('over50');

  if (!instructions) return;

  if (weight < 5) {
    instructions.innerHTML = "weight<5kg: discuss NCA morphine prescription with consultant";
    if (under50) under50.classList.add('is-hidden');
    if (over50) over50.classList.add('is-hidden');
  } else if (weight >= 5 && weight < 50) {
    instructions.innerHTML = "NCA/PCA morphine protocol for <50kg";
    if (under50) under50.classList.remove('is-hidden');
    if (over50) over50.classList.add('is-hidden');
  } else if (weight >= 50) {
    instructions.innerHTML = "NCA/PCA morphine protocol for ≥50kg";
    if (under50) under50.classList.add('is-hidden');
    if (over50) over50.classList.remove('is-hidden');
  } else {
    instructions.innerHTML = "enter weight to get NCA/PCA morphine protocol";
    if (under50) under50.classList.add('is-hidden');
    if (over50) over50.classList.add('is-hidden');
  }
}

function showWarnings(weight, age, months) {
  // Neonate warning
  const warningAge = document.getElementById('warningAge');
  if (warningAge) {
    if (age < 1 && months <= 1) {
      warningAge.classList.remove('is-hidden');
    } else {
      warningAge.classList.add('is-hidden');
    }
  }

  // Weight warning
  const warningWeight = document.getElementById('warningWeight');
  if (warningWeight && age > 0) {
    const estWeight = 2 * (age + 4);
    const overweight = 1.5 * estWeight;
    const underweight = 0.5 * estWeight;
    
    if (weight > overweight || weight < underweight) {
      warningWeight.classList.remove('is-hidden');
    } else {
      warningWeight.classList.add('is-hidden');
    }
  }
}

// Main calculation function for home page
function calculateAndDisplay(weight, age, months) {
  // Save to sessionStorage
  savePatientData(weight, age, months);

  // Update UI
  updateBanner(weight, age, months);
  updateCurrentPatient(weight, age, months);
  showWarnings(weight, age, months);

  // Calculate and populate tables
  const calculatedPremeds = calculatePremeds(weight);
  const calculatedEmergencyDrugs = calculateEmergencyDrugs(weight);
  const calculatedInductionDrugs = calculateInductionDrugs(weight);
  const calculatedAntibiotics = calculateAntibiotics(weight);
  const calculatedAntiemetics = calculateAntiemetics(weight);
  const calculatedPainkillers = calculatePainkillers(weight);

  populateDrugTable('premedsTable', calculatedPremeds, false);
  populateDrugTable('emergencyDrugsTable', calculatedEmergencyDrugs, true);
  populateDrugTable('inductionDrugsTable', calculatedInductionDrugs, true);
  populateAntibioticsTable(calculatedAntibiotics);
  populateDrugTable('antiemeticsTable', calculatedAntiemetics, true);
  populatePainkillersTable(calculatedPainkillers);
  updatePCAInstructions(weight);

  // Show/hide input sections
  const childInput = document.getElementById('childInput');
  const currentPatient = document.getElementById('currentPatient');
  const newPatientPhone = document.getElementById('newPatientPhone');

  if (childInput) childInput.classList.add('is-hidden');
  if (currentPatient) {
    currentPatient.classList.remove('is-hidden');
    currentPatient.classList.add('is-hidden-mobile');
  }
  if (newPatientPhone) {
    newPatientPhone.classList.remove('is-hidden');
    newPatientPhone.classList.add('is-hidden-tablet');
  }
}

// Airway page calculations
function calculateAndDisplayAirway(weight, age, months) {
  savePatientData(weight, age, months);
  updateBanner(weight, age, months);
  updateCurrentPatient(weight, age, months);

  const devices = calculateAirwayDevices(weight, age, months);
  const observations = calculateObservations(weight, age, months);
  const fluids = calculateMaintenanceFluids(weight);

  // Populate airway devices table
  const devicesTable = document.getElementById('airwayDevicesTable');
  if (devicesTable) {
    devicesTable.innerHTML = '';
    devices.forEach(device => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${device.name}</td>
        <td>${device.formula}</td>
        <td>${device.units || ''}</td>
      `;
      devicesTable.appendChild(row);
    });
  }

  // Populate observations table
  const obsTable = document.getElementById('observationsTable');
  if (obsTable) {
    obsTable.innerHTML = '';
    observations.forEach(obs => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${obs.name}</td>
        <td>${obs.value}</td>
        <td>${obs.units}</td>
      `;
      obsTable.appendChild(row);
    });
  }

  // Update fluids
  const maintenanceFluidEl = document.getElementById('maintenanceFluid');
  const twoThirdsEl = document.getElementById('twoThirds');
  if (maintenanceFluidEl) maintenanceFluidEl.textContent = fluids.maintenanceFluid;
  if (twoThirdsEl) twoThirdsEl.textContent = fluids.twoThirds;
}

// WETFLAG page calculations
function calculateAndDisplayWETFLAG(weight, age, months) {
  savePatientData(weight, age, months);
  updateBanner(weight, age, months);
  updateCurrentPatient(weight, age, months);

  const parameters = calculateWETFLAG(weight, age);

  // Populate parameters table
  const parametersTable = document.getElementById('parametersTable');
  if (parametersTable) {
    parametersTable.innerHTML = '';
    parameters.forEach(param => {
      const row = document.createElement('tr');
      row.innerHTML = `
        <td>${param.name}</td>
        <td>${param.formula}</td>
        <td>${param.units}</td>
      `;
      parametersTable.appendChild(row);
    });
  }
}

// Page initialization
document.addEventListener('DOMContentLoaded', () => {

  // Disclaimer modal functionality
  const disclaimerModal = document.getElementById('disclaimer-modal');
  const disclaimerAccept = document.getElementById('disclaimer-accept');
  
  if (disclaimerModal && disclaimerAccept) {
    // Check if user has already accepted (stored in sessionStorage)
    if (sessionStorage.getItem('disclaimerAccepted') === 'true') {
      disclaimerModal.classList.remove('is-active');
    }
    
    disclaimerAccept.addEventListener('click', () => {
      disclaimerModal.classList.remove('is-active');
      sessionStorage.setItem('disclaimerAccepted', 'true');
    });
  }

  // Navbar burger functionality
  const $navbarBurgers = Array.prototype.slice.call(document.querySelectorAll('.navbar-burger'), 0);

  if ($navbarBurgers.length > 0) {
    $navbarBurgers.forEach(el => {
      el.addEventListener('click', () => {
        const target = el.dataset.target;
        const $target = document.getElementById(target);
        el.classList.toggle('is-active');
        $target.classList.toggle('is-active');
      });
    });
  }

  // Modal functionality
  const arrButtons = document.getElementsByClassName('arr-button');
  const arrModal = document.getElementById('arr-modal');
  const alsButtons = document.getElementsByClassName('als-button');
  const alsModal = document.getElementById('als-modal');
  const laToxButtons = document.getElementsByClassName('la-tox-button');
  const laToxModal = document.getElementById('la-tox-modal');
  const dexButtons = document.getElementsByClassName('dex-button');
  const dexModal = document.getElementById('dex-modal');

  if (arrButtons.length > 0 && arrModal) {
    Array.from(arrButtons).forEach(ab => {
      ab.addEventListener('click', () => {
        arrModal.classList.toggle('is-active');
      });
    });
  }

  if (alsButtons.length > 0 && alsModal) {
    Array.from(alsButtons).forEach(als => {
      als.addEventListener('click', () => {
        alsModal.classList.toggle('is-active');
      });
    });
  }

  if (laToxButtons.length > 0 && laToxModal) {
    Array.from(laToxButtons).forEach(buttons => {
      buttons.addEventListener('click', () => {
        laToxModal.classList.toggle('is-active');
      });
    });
  }

  if (dexButtons.length > 0 && dexModal) {
    Array.from(dexButtons).forEach(buttons => {
      buttons.addEventListener('click', () => {
        dexModal.classList.toggle('is-active');
      });
    });
  }

  // Weight estimation checkbox
  const checkbox = document.getElementById('estimate');
  const knownWeight = document.getElementById('knownWeight');
  const knownAge = document.getElementById('knownAge');

  if (checkbox && knownWeight && knownAge) {
    checkbox.addEventListener('change', function() {
      if (this.checked) {
        const age = Number(knownAge.value);
        if (age > 0) {
          const estimatedWeight = (2 * (age + 4));
          knownWeight.value = estimatedWeight;
          knownAge.readOnly = true;
        } else {
          alert('enter age to estimate weight');
          this.checked = false;
        }
      } else {
        knownWeight.value = "";
        knownAge.readOnly = false;
      }
    });
  }

  // Form submission handler
  const childForm = document.getElementById('childForm');
  if (childForm) {
    childForm.addEventListener('submit', (e) => {
      e.preventDefault();
      
      const weight = parseFloat(document.getElementById('knownWeight').value);
      const age = parseFloat(document.getElementById('knownAge').value);
      const months = parseFloat(document.getElementById('months').value) || 0;

      // Determine which page we're on and calculate accordingly
      const currentPath = window.location.pathname;
      
      if (currentPath.includes('airway')) {
        calculateAndDisplayAirway(weight, age, months);
      } else if (currentPath.includes('wetflag')) {
        calculateAndDisplayWETFLAG(weight, age, months);
      } else {
        // Home page (index.html or /)
        calculateAndDisplay(weight, age, months);
      }
    });
  }

  // New patient button
  const newPatient = document.getElementById('newPatient');
  const childInput = document.getElementById('childInput');
  const currentPatient = document.getElementById('currentPatient');

  if (newPatient && childInput && currentPatient) {
    newPatient.addEventListener('click', () => {
      clearPatientData();
      childInput.classList.remove('is-hidden');
      currentPatient.classList.add('is-hidden');
      updateBanner(null, null, null);
      
      // Clear form
      const form = document.getElementById('childForm');
      if (form) form.reset();
    });
  }

  // New patient phone button
  const newPatientPhone = document.getElementById('newPatientPhone');
  if (newPatientPhone && childInput) {
    newPatientPhone.addEventListener('click', () => {
      newPatientPhone.classList.add('is-hidden');
      childInput.classList.remove('is-hidden');
    });
  }

  // Load patient data from sessionStorage on page load
  const patientData = getPatientData();
  if (patientData.weight && patientData.age !== null) {
    const currentPath = window.location.pathname;
    
    if (currentPath.includes('airway')) {
      calculateAndDisplayAirway(patientData.weight, patientData.age, patientData.months);
    } else if (currentPath.includes('wetflag')) {
      calculateAndDisplayWETFLAG(patientData.weight, patientData.age, patientData.months);
    } else if (currentPath.endsWith('/') || currentPath.includes('index')) {
      calculateAndDisplay(patientData.weight, patientData.age, patientData.months);
    } else {
      // For other pages (guidelines, etc.), just update the banner
      updateBanner(patientData.weight, patientData.age, patientData.months);
    }
  }
});
