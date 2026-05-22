const initApp = () => {

  // V4 Mock Data for Zones containing control, analytics, and sensor datasets
  const zonesData = {
    "NICU Ward 2": {
      pss: {
        chartData: [95, 96, 94, 98, 97, 98, 98],
        avg: 96,
        max: 100,
        min: 94
      },
      bacteria: {
        chartData: [15, 12, 10, 6, 8, 4, 3],
        avg: 8,
        max: 15,
        min: 3
      },
      pm25: {
        chartData: [9, 8, 12, 7, 6, 5, 5],
        avg: 7,
        max: 12,
        min: 5
      },
      aiText: "Zone maintained stable pathogen safety score (Avg: 96 PSS) today.\n\nNote: Elevated PM2.5 of 12µg observed at 14:15 during shift change. Continue monitoring for variability and adjust exchange rate if necessary. Optimal UV sanitization detected.",
      power: true,
      fanSpeed: "auto",
      uvLevel: 85,
      hepaLife: 94,
      uvLampHours: 9240,
      uvLampUsage: 8, // tube usage 8%
      temp: "22.4",
      humidity: "42.5",
      voc: "0.02",
      ach: "12.5",
      cadr: "320"
    },
    "Operating Theater A": {
      pss: {
        chartData: [82, 80, 84, 82, 81, 83, 82],
        avg: 82,
        max: 84,
        min: 80
      },
      bacteria: {
        chartData: [2, 1, 1, 0, 1, 0, 0],
        avg: 1,
        max: 2,
        min: 0
      },
      pm25: {
        chartData: [1, 2, 1, 1, 0, 1, 1],
        avg: 1,
        max: 2,
        min: 0
      },
      aiText: "Sterile conditions maintained continuously. Exchange rate locked at 15 ACH. Pathogen load is near absolute zero. UV-C active.",
      power: true,
      fanSpeed: "high",
      uvLevel: 95,
      hepaLife: 98,
      uvLampHours: 11050,
      uvLampUsage: 45,
      temp: "19.5",
      humidity: "40.2",
      voc: "0.01",
      ach: "15.0",
      cadr: "400"
    },
    "Embryology Lab": {
      pss: {
        chartData: [94, 95, 93, 94, 96, 94, 94],
        avg: 94,
        max: 96,
        min: 93
      },
      bacteria: {
        chartData: [4, 6, 5, 3, 2, 4, 3],
        avg: 4,
        max: 6,
        min: 2
      },
      pm25: {
        chartData: [3, 4, 5, 3, 2, 3, 2],
        avg: 3,
        max: 5,
        min: 2
      },
      aiText: "VOC levels slightly elevated during morning processing. Carbon filtration is engaged. Suggest monitoring temperature stability near incubators.",
      power: true,
      fanSpeed: "med",
      uvLevel: 70,
      hepaLife: 89,
      uvLampHours: 4210,
      uvLampUsage: 21,
      temp: "21.8",
      humidity: "44.1",
      voc: "0.04",
      ach: "10.2",
      cadr: "280"
    },
    "Main Lobby": {
      pss: {
        chartData: [68, 62, 65, 75, 80, 68, 68],
        avg: 70,
        max: 85,
        min: 62
      },
      bacteria: {
        chartData: [35, 42, 48, 28, 20, 30, 29],
        avg: 33,
        max: 48,
        min: 20
      },
      pm25: {
        chartData: [18, 22, 26, 15, 12, 17, 16],
        avg: 18,
        max: 26,
        min: 12
      },
      aiText: "High traffic detected. Pathogen score dipped to 62 during peak visiting hours. Increasing lobby fan speeds automatically.",
      power: true,
      fanSpeed: "turbo",
      uvLevel: 90,
      hepaLife: 72,
      uvLampHours: 14500,
      uvLampUsage: 78,
      temp: "24.1",
      humidity: "48.2",
      voc: "0.12",
      ach: "8.5",
      cadr: "240"
    }
  };

  let v4ChartInstance = null;
  let activeZoneName = "NICU Ward 2";
  let activeMetric = "pss";
  let activeTimeframe = "7d";
  let customStartDate = "2026-05-15";
  let customEndDate = "2026-05-22";

  // Dynamic telemetry scale and dataset generator
  function generateTimeframeData(zoneName, metricName, timeframe) {
    const zone = zonesData[zoneName];
    if (!zone) return { labels: [], data: [] };

    // Seed base data from mock zonesData (7 points)
    const base7D = zone[metricName].chartData; 

    let minVal = 50, maxVal = 100;
    if (metricName === 'bacteria') {
      minVal = 2; maxVal = 25;
    } else if (metricName === 'pm25') {
      minVal = 1; maxVal = 15;
    }

    // Deterministic walk generator for natural layout variations
    function getSeededRandomWalk(length, initialVal, min, max, variance = 3) {
      const arr = [initialVal];
      let curr = initialVal;
      for (let i = 1; i < length; i++) {
        const change = (Math.sin(i * 0.5) * variance) + ((Math.cos(i * 0.8) * variance) * 0.5);
        curr = Math.max(min, Math.min(max, Math.round(curr + change)));
        arr.push(curr);
      }
      return arr;
    }

    if (timeframe === '7d') {
      return {
        labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
        data: base7D
      };
    } else if (timeframe === '1m') {
      const labels = [];
      const now = new Date("2026-05-22");
      for (let i = 29; i >= 0; i -= 3) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      }
      const data = getSeededRandomWalk(10, base7D[0], minVal, maxVal, metricName === 'pss' ? 1.5 : 2.5);
      data[9] = base7D[base7D.length - 1];
      return { labels, data };
    } else if (timeframe === '3m') {
      const labels = [];
      const now = new Date("2026-05-22");
      for (let i = 89; i >= 0; i -= 10) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      }
      const data = getSeededRandomWalk(9, base7D[0], minVal, maxVal, metricName === 'pss' ? 2 : 4);
      data[8] = base7D[base7D.length - 1];
      return { labels, data };
    } else if (timeframe === 'custom') {
      const start = new Date(customStartDate);
      const end = new Date(customEndDate);
      const diffTime = Math.abs(end - start);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      
      const daysCount = Math.max(2, Math.min(10, diffDays));
      const labels = [];
      for (let i = 0; i < daysCount; i++) {
        const d = new Date(start);
        d.setDate(start.getDate() + i);
        labels.push(d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }));
      }
      const data = getSeededRandomWalk(daysCount, base7D[0], minVal, maxVal, metricName === 'pss' ? 2 : 3);
      data[daysCount - 1] = base7D[base7D.length - 1];
      return { labels, data };
    }

    return { labels: [], data: [] };
  }

  // Initialize the Chart.js Canvas
  function initV4Chart() {
    const chartEl = document.getElementById('v4Chart');
    if (!chartEl || typeof Chart === 'undefined') {
      console.warn("Chart.js library is not loaded or canvas not found.");
      return;
    }
    const ctx = chartEl.getContext('2d');

    // Create initial linear gradient
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(217, 70, 239, 0.25)'); // purple
    gradient.addColorStop(0.5, 'rgba(217, 70, 239, 0.05)');
    gradient.addColorStop(1, 'rgba(217, 70, 239, 0.0)');

    const chartDataObj = generateTimeframeData("NICU Ward 2", "pss", "7d");

    v4ChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: chartDataObj.labels,
        datasets: [{
          label: 'Pathogen Safety (PSS)',
          data: chartDataObj.data,
          borderColor: '#D946EF', // purple
          backgroundColor: gradient,
          borderWidth: 4,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#FFFFFF',
          pointBorderColor: '#D946EF',
          pointBorderWidth: 3,
          pointRadius: 5,
          pointHoverRadius: 7,
          pointHoverBackgroundColor: '#D946EF',
          pointHoverBorderColor: '#FFFFFF',
          pointHoverBorderWidth: 3
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { 
          legend: { display: false }, 
          tooltip: { enabled: true } 
        },
        scales: {
          y: {
            grid: { 
              color: 'rgba(255, 255, 255, 0.03)',
              borderDash: [5, 5],
              drawBorder: false
            },
            min: 50, max: 100,
            ticks: { 
              color: '#8E8E93', 
              stepSize: 10,
              font: {
                family: "'Outfit', sans-serif",
                size: 11,
                weight: '500'
              }
            }
          },
          x: {
            grid: { 
              display: false
            },
            ticks: { 
              color: '#8E8E93',
              font: {
                family: "'Outfit', sans-serif",
                size: 11,
                weight: '500'
              }
            }
          }
        }
      }
    });
  }

  // Swapping dynamic scales & gradients for Chart.js
  function updateChart(zoneName, metricName) {
    const zone = zonesData[zoneName];
    if (!zone || !v4ChartInstance) return;

    const chartDataObj = generateTimeframeData(zoneName, metricName, activeTimeframe);

    const ctx = document.getElementById('v4Chart').getContext('2d');
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);

    let borderColor = '#D946EF';
    let label = 'Pathogen Safety';
    let yMin = 50;
    let yMax = 100;
    let yStep = 10;

    if (metricName === 'pss') {
      borderColor = '#D946EF';
      label = 'Pathogen Safety (PSS)';
      gradient.addColorStop(0, 'rgba(217, 70, 239, 0.25)');
      gradient.addColorStop(0.5, 'rgba(217, 70, 239, 0.05)');
      gradient.addColorStop(1, 'rgba(217, 70, 239, 0.0)');
      yMin = 50;
      yMax = 100;
      yStep = 10;
    } else if (metricName === 'bacteria') {
      borderColor = '#10B981';
      label = 'Bacterial Load (CFU/m³)';
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.25)');
      gradient.addColorStop(0.5, 'rgba(16, 185, 129, 0.05)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');
      yMin = 0;
      yMax = 25;
      yStep = 5;
    } else if (metricName === 'pm25') {
      borderColor = '#3B82F6';
      label = 'PM2.5 Particulates (µg/m³)';
      gradient.addColorStop(0, 'rgba(59, 130, 246, 0.25)');
      gradient.addColorStop(0.5, 'rgba(59, 130, 246, 0.05)');
      gradient.addColorStop(1, 'rgba(59, 130, 246, 0.0)');
      yMin = 0;
      yMax = 15;
      yStep = 3;
    }

    // Set updated data, labels, colors
    v4ChartInstance.data.labels = chartDataObj.labels;
    v4ChartInstance.data.datasets[0].label = label;
    v4ChartInstance.data.datasets[0].data = chartDataObj.data;
    v4ChartInstance.data.datasets[0].borderColor = borderColor;
    v4ChartInstance.data.datasets[0].pointBorderColor = borderColor;
    v4ChartInstance.data.datasets[0].pointHoverBackgroundColor = borderColor;
    v4ChartInstance.data.datasets[0].backgroundColor = gradient;
    
    v4ChartInstance.options.scales.y.min = yMin;
    v4ChartInstance.options.scales.y.max = yMax;
    v4ChartInstance.options.scales.y.ticks.stepSize = yStep;

    v4ChartInstance.update();
  }

  // Update compact carousel cards on the Analytics Tab
  function updateCarouselTelemetry(zone) {
    if (!zone) return;

    // 1. Pathogen Safety Score
    const pssVal = document.getElementById('carouselPssVal');
    const pssStatus = document.getElementById('carouselPssStatus');
    if (pssVal && pssStatus) {
      const avgPss = zone.pss.avg;
      pssVal.textContent = `${avgPss} PSS`;
      if (avgPss > 90) {
        pssStatus.textContent = "Excellent";
        pssStatus.className = "cc-status green-text";
      } else if (avgPss > 75) {
        pssStatus.textContent = "Good";
        pssStatus.className = "cc-status text-yellow-500";
      } else {
        pssStatus.textContent = "Action Req.";
        pssStatus.className = "cc-status text-red-500";
      }
    }

    // 2. Bacterial Load
    const bactVal = document.getElementById('carouselBacteriaVal');
    const bactStatus = document.getElementById('carouselBacteriaStatus');
    if (bactVal && bactStatus) {
      const avgBact = zone.bacteria.avg;
      bactVal.textContent = `${avgBact} CFU`;
      if (avgBact < 5) {
        bactStatus.textContent = "Pure Air";
        bactStatus.className = "cc-status green-text";
      } else if (avgBact < 15) {
        bactStatus.textContent = "Moderate";
        bactStatus.className = "cc-status text-yellow-500";
      } else {
        bactStatus.textContent = "High Load";
        bactStatus.className = "cc-status text-red-500";
      }
    }

    // 3. PM 2.5 Particles
    const pmVal = document.getElementById('carouselPm25Val');
    const pmStatus = document.getElementById('carouselPm25Status');
    if (pmVal && pmStatus) {
      const avgPm = zone.pm25.avg;
      pmVal.textContent = `${avgPm} µg`;
      if (avgPm < 5) {
        pmStatus.textContent = "Optimal";
        pmStatus.className = "cc-status green-text";
      } else if (avgPm < 12) {
        pmStatus.textContent = "Moderate";
        pmStatus.className = "cc-status text-yellow-500";
      } else {
        pmStatus.textContent = "Elevated";
        pmStatus.className = "cc-status text-red-500";
      }
    }

    // 4. HEPA Filter Life
    const hepaVal = document.getElementById('carouselHepaVal');
    const hepaStatus = document.getElementById('carouselHepaStatus');
    if (hepaVal && hepaStatus) {
      const hepaLife = zone.hepaLife || 100;
      hepaVal.textContent = `${hepaLife}%`;
      if (hepaLife > 80) {
        hepaStatus.textContent = "Excellent";
        hepaStatus.className = "cc-status green-text";
      } else if (hepaLife > 50) {
        hepaStatus.textContent = "Good";
        hepaStatus.className = "cc-status text-yellow-500";
      } else {
        hepaStatus.textContent = "Replace Filter";
        hepaStatus.className = "cc-status text-red-500";
      }
    }

    // 5. UV-C Lamp Hours
    const uvHoursVal = document.getElementById('carouselUvHoursVal');
    const uvPercentVal = document.getElementById('carouselUvPercentVal');
    if (uvHoursVal && uvPercentVal) {
      const hours = zone.uvLampHours || 0;
      const usage = zone.uvLampUsage || 0;
      uvHoursVal.textContent = `${hours.toLocaleString()} h`;
      uvPercentVal.textContent = `Usage: ${usage}%`;
    }

    // 6. Room Climate
    const climateVal = document.getElementById('carouselClimateVal');
    const climateStatus = document.getElementById('carouselClimateStatus');
    if (climateVal && climateStatus) {
      climateVal.textContent = `${zone.temp}°C`;
      climateStatus.textContent = `${zone.humidity}% RH`;
    }

    // 7. Carbon VOCs
    const vocVal = document.getElementById('carouselVocVal');
    const vocStatus = document.getElementById('carouselVocStatus');
    if (vocVal && vocStatus) {
      const vocNum = parseFloat(zone.voc);
      vocVal.textContent = `${zone.voc} ppm`;
      if (vocNum <= 0.05) {
        vocStatus.textContent = "Pure Air";
        vocStatus.className = "cc-status green-text";
      } else if (vocNum <= 0.2) {
        vocStatus.textContent = "Moderate";
        vocStatus.className = "cc-status text-yellow-500";
      } else {
        vocStatus.textContent = "High VOC Alert";
        vocStatus.className = "cc-status text-red-500";
      }
    }

    // 8. Air Exchange Rate
    const achVal = document.getElementById('carouselAchVal');
    const achStatus = document.getElementById('carouselAchStatus');
    if (achVal && achStatus) {
      achVal.textContent = `${zone.ach} ACH`;
      achStatus.textContent = "Exchange Rate";
    }

    // 9. CADR Volume
    const cadrVal = document.getElementById('carouselCadrVal');
    const cadrStatus = document.getElementById('carouselCadrStatus');
    if (cadrVal && cadrStatus) {
      cadrVal.textContent = `${zone.cadr} CFM`;
      cadrStatus.textContent = "Clean Air Volume";
    }
  }

  // Update entire detail dashboard elements for the selected zone
  function updateZoneUI(zoneName) {
    activeZoneName = zoneName;
    const zone = zonesData[zoneName];
    if (!zone) return;

    // 1. Update Title and Subtitle in Detail Sheet Header
    document.getElementById('activeZoneTitle').textContent = zoneName;
    const subtitleElement = document.getElementById('activeZoneSubtitle');
    if (zoneName.toLowerCase().includes('sensor') || (zone.cadr === undefined && zone.uvLevel === undefined)) {
      subtitleElement.textContent = "BioMonitor Air Sensor";
    } else {
      subtitleElement.textContent = "AeroShield UV-C Purifier";
    }

    updateControlsUI(zone);
    updateDevicesUI(zone);
    runAutonomicRules(zone, zoneName);

    if (typeof lucide !== 'undefined') lucide.createIcons();
  }

  // Dynamic telemetry and control binding for the Controls view
  function updateControlsUI(zone) {
    if (!zone) return;

    // 1. Bacteria Telemetry Syncing
    const bData = zone.bacteria && zone.bacteria.chartData;
    const bacteriaVal = bData && bData.length ? bData[bData.length - 1] : (zone.bacteria ? zone.bacteria.avg : 0);
    const hudBacteriaVal = document.getElementById('hudBacteriaVal');
    const hudBacteriaStatus = document.getElementById('hudBacteriaStatus');
    const hudBacteriaCard = document.getElementById('hudBacteriaCard');

    if (hudBacteriaVal) {
      hudBacteriaVal.textContent = `${bacteriaVal} CFU/m³`;
    }

    if (hudBacteriaStatus) {
      // Clear previous classes
      hudBacteriaStatus.classList.remove('green', 'yellow', 'red');
      if (hudBacteriaCard) hudBacteriaCard.classList.remove('hudRedPulse');

      if (bacteriaVal <= 5) {
        hudBacteriaStatus.textContent = "Sterile Baseline";
        hudBacteriaStatus.classList.add('green');
      } else if (bacteriaVal <= 14) {
        hudBacteriaStatus.textContent = "Moderate Bio-Load";
        hudBacteriaStatus.classList.add('yellow');
      } else {
        hudBacteriaStatus.textContent = "Action Required";
        hudBacteriaStatus.classList.add('red');
      }
    }

    // 2. Pathogen Score Syncing
    const pData = zone.pss && zone.pss.chartData;
    const pssVal = pData && pData.length ? pData[pData.length - 1] : (zone.pss ? zone.pss.avg : 98);
    const hudPssVal = document.getElementById('hudPssVal');
    const hudPssStatus = document.getElementById('hudPssStatus');

    if (hudPssVal) {
      hudPssVal.textContent = `${pssVal} PSS`;
    }

    if (hudPssStatus) {
      hudPssStatus.classList.remove('green', 'yellow', 'red');
      if (pssVal >= 90) {
        hudPssStatus.textContent = "Stable";
        hudPssStatus.classList.add('green');
      } else if (pssVal >= 75) {
        hudPssStatus.textContent = "Caution";
        hudPssStatus.classList.add('yellow');
      } else {
        hudPssStatus.textContent = "Critical";
        hudPssStatus.classList.add('red');
      }
    }

    // 3. Power Control State
    const powerBtn = document.getElementById('powerBtn');
    const powerText = document.getElementById('powerText');
    if (powerBtn) {
      if (zone.power) {
        powerBtn.classList.add('active');
        if (powerText) powerText.textContent = "Active";
      } else {
        powerBtn.classList.remove('active');
        if (powerText) powerText.textContent = "Standby";
      }
    }

    // 4. Fan Speed Selection
    const fanBtns = document.querySelectorAll('.fan-segment-btn');
    fanBtns.forEach(btn => {
      if (btn.getAttribute('data-speed') === zone.fanSpeed) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });

    const fanValIndicator = document.getElementById('fanValIndicator');
    if (fanValIndicator) {
      const speedLabels = {
        low: "Low",
        med: "Med",
        high: "High",
        auto: "Auto",
        turbo: "Turbo"
      };
      fanValIndicator.textContent = speedLabels[zone.fanSpeed] || "Auto";
    }

    // 5. UV-C Disinfection Level Slider
    const uvSlider = document.getElementById('uvSlider');
    const uvValIndicator = document.getElementById('uvValIndicator');
    if (uvSlider) {
      uvSlider.value = zone.uvLevel || 0;
    }
    if (uvValIndicator) {
      let uvGlowText = "Off";
      const uvLevel = zone.uvLevel || 0;
      if (uvLevel > 80) uvGlowText = `${uvLevel}% (High)`;
      else if (uvLevel > 40) uvGlowText = `${uvLevel}% (Medium)`;
      else if (uvLevel > 0) uvGlowText = `${uvLevel}% (Low)`;
      uvValIndicator.textContent = uvGlowText;
    }

    // 6. Purge Interlocks and Controls State (Disabled when purging or overridden)
    const isLocked = zone.isPurging || zone.isOverridden;
    const purgeBtn = document.getElementById('purgeBtn');
    const purgeCountdownBox = document.getElementById('purgeCountdownBox');

    if (purgeBtn) {
      const btnSpan = purgeBtn.querySelector('span');
      if (zone.isPurging) {
        purgeBtn.classList.add('active');
        if (btnSpan) btnSpan.textContent = "Cancel";
      } else {
        purgeBtn.classList.remove('active');
        if (btnSpan) btnSpan.textContent = "Purge";
      }
    }

    if (purgeCountdownBox) {
      if (zone.isPurging) {
        purgeCountdownBox.classList.remove('hidden');
      } else {
        purgeCountdownBox.classList.add('hidden');
      }
    }

    // Dynamic mechanical control locks
    if (powerBtn) {
      powerBtn.disabled = isLocked;
      powerBtn.style.opacity = isLocked ? "0.5" : "1";
      powerBtn.style.pointerEvents = isLocked ? "none" : "auto";
    }

    fanBtns.forEach(btn => {
      btn.disabled = isLocked;
      btn.style.opacity = isLocked ? "0.5" : "1";
      btn.style.pointerEvents = isLocked ? "none" : "auto";
    });

    if (uvSlider) {
      uvSlider.disabled = isLocked;
      uvSlider.style.opacity = isLocked ? "0.5" : "1";
      uvSlider.style.pointerEvents = isLocked ? "none" : "auto";
    }

    // 7. Consumables Hardware Status HUD
    const hudHepaVal = document.getElementById('hudHepaVal');
    const hudHepaBar = document.getElementById('hudHepaBar');
    const hudUvLampHours = document.getElementById('hudUvLampHours');

    const hepaLife = zone.hepaLife || 100;
    if (hudHepaVal) {
      hudHepaVal.textContent = `${hepaLife}%`;
    }

    if (hudHepaBar) {
      hudHepaBar.style.width = `${hepaLife}%`;
      // Clear dynamic fills first
      hudHepaBar.classList.remove('green-bar', 'orange-bar', 'red-bar');
      // Set adaptive fills based on degradation
      if (hepaLife > 80) {
        hudHepaBar.classList.add('green-bar');
        hudHepaBar.style.background = ""; // Reset inline color override
      } else if (hepaLife > 50) {
        hudHepaBar.classList.add('orange-bar');
        hudHepaBar.style.background = "linear-gradient(90deg, #D97706, #F59E0B)";
      } else {
        hudHepaBar.classList.add('red-bar');
        hudHepaBar.style.background = "linear-gradient(90deg, #DC2626, #EF4444)";
      }
    }

    if (hudUvLampHours) {
      const remainingHours = zone.uvLampHours || 9240;
      hudUvLampHours.textContent = `Est. ${remainingHours.toLocaleString()} hrs remaining`;
    }
  }

  // Updates registry metadata, diagnostics, sensors and device metrics
  function updateDevicesUI(zone) {
    if (!zone) return;

    let mac = "00:1A:2B:3C:4D:5E";
    let wifiSignal = -48;
    let bleSignal = -62;
    let uuid = "F84A-92BC";
    let ip = "192.168.1.142";

    if (activeZoneName === "NICU Ward 2") {
      ip = "192.168.1.142"; mac = "00:1A:2B:3C:4D:5E"; wifiSignal = -48; bleSignal = -62; uuid = "F84A-92BC";
    } else if (activeZoneName === "Operating Theater A") {
      ip = "192.168.1.110"; mac = "00:1A:2B:3C:9A:8B"; wifiSignal = -35; bleSignal = -45; uuid = "E23B-441A";
    } else if (activeZoneName === "Embryology Lab") {
      ip = "192.168.1.125"; mac = "00:1A:2B:3C:77:88"; wifiSignal = -52; bleSignal = -58; uuid = "A90C-12DF";
    } else if (activeZoneName === "Main Lobby") {
      ip = "192.168.1.201"; mac = "00:1A:2B:3C:11:22"; wifiSignal = -68; bleSignal = -72; uuid = "C55D-88EE";
    } else {
      // Deterministic generation for added zones
      const hash = activeZoneName.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
      ip = `192.168.1.${(hash % 200) + 10}`;
      mac = `00:1A:2B:3C:${(hash % 90) + 10}:${(hash % 80) + 10}`;
      wifiSignal = -40 - (hash % 25);
      bleSignal = -55 - (hash % 20);
      uuid = `${(hash % 8000 + 1000).toString(16).toUpperCase()}-${(hash % 9000 + 1000).toString(16).toUpperCase()}`;
    }

    // Set network metadata text nodes
    const shieldIp = document.getElementById('shieldIp');
    const shieldMac = document.getElementById('shieldMac');
    const shieldSignal = document.getElementById('shieldSignal');
    const bioUuid = document.getElementById('bioUuid');
    const bioSignal = document.getElementById('bioSignal');

    if (shieldIp) shieldIp.textContent = ip;
    if (shieldMac) shieldMac.textContent = mac;
    if (shieldSignal) shieldSignal.innerHTML = `<i data-lucide="wifi"></i> ${ip} &nbsp;&bull;&nbsp; <i data-lucide="signal"></i> ${wifiSignal} dBm`;
    if (bioUuid) bioUuid.textContent = uuid;
    if (bioSignal) bioSignal.innerHTML = `<i data-lucide="signal"></i> ${bleSignal} dBm`;

    // 1. HEPA degradation linear bar & days
    const hepaLife = zone.hepaLife || 100;
    const shieldHepaVal = document.getElementById('shieldHepaVal');
    const shieldHepaBar = document.getElementById('shieldHepaBar');
    const shieldHepaForecast = document.getElementById('shieldHepaForecast');

    if (shieldHepaVal) shieldHepaVal.textContent = `${hepaLife}%`;
    if (shieldHepaBar) {
      shieldHepaBar.style.width = `${hepaLife}%`;
      // Dynamic colors based on degradation
      if (hepaLife > 80) {
        shieldHepaBar.className = "diagnostic-bar-fill green-bar";
        if (shieldHepaForecast) shieldHepaForecast.textContent = `Est. ${hepaLife * 3} days remaining (Excellent)`;
      } else if (hepaLife > 50) {
        shieldHepaBar.className = "diagnostic-bar-fill orange-bar";
        shieldHepaBar.style.background = "linear-gradient(90deg, #D97706, #F59E0B)";
        if (shieldHepaForecast) shieldHepaForecast.textContent = `Est. ${hepaLife * 3} days remaining (Good)`;
      } else {
        shieldHepaBar.className = "diagnostic-bar-fill red-bar";
        shieldHepaBar.style.background = "linear-gradient(90deg, #DC2626, #EF4444)";
        if (shieldHepaForecast) shieldHepaForecast.textContent = `Est. ${hepaLife * 3} days remaining (Replace Filter Soon)`;
      }
    }

    // 2. UV-C Tube hours and remaining intensity percentage
    const uvUsage = zone.uvLampUsage || 0;
    const uvIntensity = 100 - uvUsage;
    const shieldUvVal = document.getElementById('shieldUvVal');
    const shieldUvBar = document.getElementById('shieldUvBar');
    const shieldUvForecast = document.getElementById('shieldUvForecast');

    if (shieldUvVal) shieldUvVal.textContent = `${uvIntensity}%`;
    if (shieldUvBar) {
      shieldUvBar.style.width = `${uvIntensity}%`;
      if (uvIntensity > 80) {
        shieldUvBar.className = "diagnostic-bar-fill violet-bar";
        if (shieldUvForecast) shieldUvForecast.textContent = `Est. ${(zone.uvLampHours || 9240).toLocaleString()} hours remaining (Optimal)`;
      } else if (uvIntensity > 50) {
        shieldUvBar.className = "diagnostic-bar-fill violet-bar";
        if (shieldUvForecast) shieldUvForecast.textContent = `Est. ${(zone.uvLampHours || 6000).toLocaleString()} hours remaining (Moderate)`;
      } else {
        shieldUvBar.className = "diagnostic-bar-fill red-bar";
        shieldUvBar.style.background = "linear-gradient(90deg, #DC2626, #EF4444)";
        if (shieldUvForecast) shieldUvForecast.textContent = `Est. ${(zone.uvLampHours || 1200).toLocaleString()} hours remaining (Low Intensity)`;
      }
    }

    // 3. Static pressure & fan exchange RPM calculations
    const shieldPressure = document.getElementById('shieldPressure');
    const shieldFanRpm = document.getElementById('shieldFanRpm');

    if (shieldPressure) {
      const ach = parseFloat(zone.ach) || 12.5;
      const pressureVal = (ach * 0.01).toFixed(2);
      shieldPressure.textContent = `${pressureVal} inH₂O`;
    }

    if (shieldFanRpm) {
      let rpm = 1250;
      if (zone.fanSpeed === "low") rpm = 850;
      else if (zone.fanSpeed === "med") rpm = 1420;
      else if (zone.fanSpeed === "high") rpm = 2100;
      else if (zone.fanSpeed === "turbo") rpm = 2800;
      else if (zone.fanSpeed === "auto") rpm = 1250;
      shieldFanRpm.textContent = `${rpm.toLocaleString()} RPM`;
    }

    // Node 2 (BioMonitor Air) Indicators
    const bioLaserStatus = document.getElementById('bioLaserStatus');
    const bioLaserDot = document.getElementById('bioLaserDot');
    const bioVocStatus = document.getElementById('bioVocStatus');
    const bioVocDot = document.getElementById('bioVocDot');
    const bioSyncTime = document.getElementById('bioSyncTime');

    if (bioLaserStatus && bioLaserDot) {
      if (zone.isCalibrating) {
        bioLaserStatus.textContent = "CALIBRATING...";
        bioLaserDot.className = "status-dot orange animate-pulse-dot";
      } else {
        bioLaserStatus.textContent = "ACTIVE";
        bioLaserDot.className = "status-dot green";
      }
    }

    if (bioVocStatus && bioVocDot) {
      const vocNum = parseFloat(zone.voc) || 0.02;
      if (vocNum <= 0.05) {
        bioVocStatus.textContent = "OPTIMAL";
        bioVocDot.className = "status-dot green";
      } else if (vocNum <= 0.2) {
        bioVocStatus.textContent = "MODERATE";
        bioVocDot.className = "status-dot orange";
      } else {
        bioVocStatus.textContent = "ATTENTION";
        bioVocDot.className = "status-dot red";
      }
    }

    if (bioSyncTime) {
      bioSyncTime.textContent = "Just Now";
    }
  }

  // Autonomic smart triggers cleanroom control loops
  function runAutonomicRules(zone, zoneName) {
    if (!zone) return;

    // 1. Bacteria Spike Auto-Purge rule
    const toggleBactPurge = document.getElementById('toggleBactPurge');
    if (toggleBactPurge && toggleBactPurge.checked && zone.bacteria && zone.bacteria.avg > 15) {
      if (!zone.isPurging) {
        // Trigger automatic rapid exchange purge!
        zone.isPurging = true;
        zone.purgeTimeRemaining = 900; // 15 mins in seconds
        zone.originalFanSpeed = zone.fanSpeed;
        zone.originalUvLevel = zone.uvLevel;
        zone.originalPower = zone.power;

        zone.fanSpeed = "turbo";
        zone.uvLevel = 100;
        zone.power = true;

        if (activeZoneName === zoneName) {
          updateControlsUI(zone);
        }
        triggerHaptic(25);

        showNotificationOverlay(`Autonomic Trigger: Bacteria load at ${zone.bacteria.avg} CFU in ${zoneName} triggered Auto-Purge!`);

        zone.purgeInterval = setInterval(() => {
          zone.purgeTimeRemaining--;
          if (zone.purgeTimeRemaining <= 0) {
            clearInterval(zone.purgeInterval);
            zone.purgeInterval = null;
            zone.isPurging = false;

            zone.fanSpeed = zone.originalFanSpeed;
            zone.uvLevel = zone.originalUvLevel;
            zone.power = zone.originalPower;

            if (activeZoneName === zoneName) {
              updateControlsUI(zone);
            }
            triggerHaptic(30);
          } else {
            if (activeZoneName === zoneName) {
              const countdownClock = document.getElementById('countdownClock');
              if (countdownClock) {
                const minutes = Math.floor(zone.purgeTimeRemaining / 60);
                const seconds = zone.purgeTimeRemaining % 60;
                countdownClock.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
              }
            }
          }
        }, 1000);
      }
    }

    // 2. Particulate Fan Boost rule
    const togglePmBoost = document.getElementById('togglePmBoost');
    if (togglePmBoost && togglePmBoost.checked && zone.pm25 && zone.pm25.avg > 10 && !zone.isPurging) {
      if (zone.fanSpeed !== "turbo") {
        zone.fanSpeed = "turbo";
        if (activeZoneName === zoneName) {
          updateControlsUI(zone);
        }
        triggerHaptic(15);
        showNotificationOverlay(`Autonomic Trigger: PM2.5 at ${zone.pm25.avg}µg in ${zoneName} triggered Turbo Fan Boost!`);
      }
    }
  }

  function bindZoneItemEvents(item) {
    item.addEventListener('click', (e) => {
      console.log("Zone item clicked:", item.getAttribute('data-zone'));
      try {
        // Dismiss Add Device sheet if open
        const addDeviceSheet = document.getElementById('addDeviceSheet');
        const modalOverlay = document.getElementById('modalOverlay');
        if (addDeviceSheet && addDeviceSheet.classList.contains('expanded')) {
          addDeviceSheet.classList.remove('expanded');
          modalOverlay.classList.remove('active');
        }

        // Update active list item highlighting
        document.querySelectorAll('.zone-item').forEach(z => z.classList.remove('active'));
        item.classList.add('active');

        // Load specific zone UI
        const zoneName = item.getAttribute('data-zone');
        updateZoneUI(zoneName);

        // Click the controls dock button to transition views and update active states
        const controlsDockBtn = document.querySelector('.dock-btn[data-tab="controls"]');
        if (controlsDockBtn) {
          controlsDockBtn.click();
        }
      } catch (err) {
        console.error("Error in bindZoneItemEvents click handler:", err);
        alert("Zone Click Error: " + err.message);
      }

      triggerHaptic(10);
    });
  }

  function setupEvents() {
    // List Selection
    const zoneItems = document.querySelectorAll('.zone-item');
    zoneItems.forEach(item => {
      bindZoneItemEvents(item);
    });

    // Premium Clinical Back Button listener
    const backToZonesBtn = document.getElementById('backToZonesBtn');
    
    if (backToZonesBtn) {
      backToZonesBtn.addEventListener('click', () => {
        const homeBtn = document.querySelector('.dock-btn[data-tab="home"]');
        if (homeBtn) {
          homeBtn.click();
        }
        triggerHaptic(8);
      });
    }

    // Bottom Navigation Dock interaction
    const dockBtns = document.querySelectorAll('.dock-btn');
    dockBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const targetTab = btn.getAttribute('data-tab');
        
        dockBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        triggerHaptic(10);

        const accountView = document.getElementById('accountView');
        const listView = document.querySelector('.list-view-container');
        const detailPage = document.getElementById('detailPage');

        if (targetTab === 'home') {
          // Hide account, show list, slide back detail page
          accountView.classList.add('hidden');
          listView.classList.remove('hidden');
          if (detailPage) detailPage.classList.remove('active');
          listView.classList.remove('pushed');
        } else if (targetTab === 'account') {
          // Hide list, show account, deactivate detail page
          listView.classList.add('hidden');
          accountView.classList.remove('hidden');
          if (detailPage) detailPage.classList.remove('active');
          listView.classList.remove('pushed');
        } else {
          // Show list, hide account, show detail page active horizontal push
          listView.classList.remove('hidden');
          accountView.classList.add('hidden');
          if (detailPage) detailPage.classList.add('active');
          listView.classList.add('pushed');

          // Map dock button selection to detail sheet tabs directly
          const tabPanes = document.querySelectorAll('.tab-pane');
          tabPanes.forEach(pane => {
            if (pane.id === `tab${targetTab.charAt(0).toUpperCase() + targetTab.slice(1)}`) {
              pane.classList.add('active');
            } else {
              pane.classList.remove('active');
            }
          });

          // Resize chart when analytics tab is opened via dock
          if (targetTab === 'analytics' && v4ChartInstance) {
            setTimeout(() => {
              v4ChartInstance.resize();
            }, 100);
          }
        }
      });
    });



    // Theme Switcher & Caching
    const toggleTheme = document.getElementById('toggleTheme');
    const savedTheme = localStorage.getItem('qami-theme');
    if (savedTheme === 'light') {
      document.body.classList.add('light-mode');
      if (toggleTheme) toggleTheme.checked = true;
      setTimeout(() => syncChartTheme(true), 250);
    } else {
      document.body.classList.remove('light-mode');
      if (toggleTheme) toggleTheme.checked = false;
      setTimeout(() => syncChartTheme(false), 250);
    }

    if (toggleTheme) {
      toggleTheme.addEventListener('change', () => {
        const isLight = toggleTheme.checked;
        if (isLight) {
          document.body.classList.add('light-mode');
          localStorage.setItem('qami-theme', 'light');
          syncChartTheme(true);
          showNotificationOverlay("Soft clinical light theme active.");
        } else {
          document.body.classList.remove('light-mode');
          localStorage.setItem('qami-theme', 'dark');
          syncChartTheme(false);
          showNotificationOverlay("Deep space dark theme active.");
        }
        triggerHaptic(12);
      });
    }

    // Biometrics Lock Switcher
    const toggleBiometrics = document.getElementById('toggleBiometrics');
    if (toggleBiometrics) {
      toggleBiometrics.addEventListener('change', () => {
        const enabled = toggleBiometrics.checked;
        if (enabled) {
          showNotificationOverlay("Biometric clinical face lock enabled.");
        } else {
          showNotificationOverlay("Biometric clinical security disabled.");
        }
        triggerHaptic(10);
      });
    }

    // Analytics Metrics swapper
    const metricBtns = document.querySelectorAll('.metric-toggle-btn');
    metricBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        metricBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        activeMetric = btn.getAttribute('data-metric');
        
        // Sync Carousel Card active states
        document.querySelectorAll('.carousel-card[data-hotlink]').forEach(card => {
          if (card.getAttribute('data-hotlink') === activeMetric) {
            card.classList.add('active');
          } else {
            card.classList.remove('active');
          }
        });

        updateChart(activeZoneName, activeMetric);
        triggerHaptic(10);
      });
    });

    // Timeframe Selector click handler
    const timeframeBtns = document.querySelectorAll('.time-toggle-btn');
    const customDatePicker = document.getElementById('customDatePicker');
    
    timeframeBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        timeframeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        activeTimeframe = btn.getAttribute('data-time');
        
        if (activeTimeframe === 'custom') {
          customDatePicker.classList.remove('hidden');
        } else {
          customDatePicker.classList.add('hidden');
        }

        updateChart(activeZoneName, activeMetric);
        triggerHaptic(10);
      });
    });

    // Apply Custom Range click handler
    const applyRangeBtn = document.getElementById('applyRangeBtn');
    const pickerStart = document.getElementById('pickerStart');
    const pickerEnd = document.getElementById('pickerEnd');

    if (applyRangeBtn && pickerStart && pickerEnd) {
      applyRangeBtn.addEventListener('click', () => {
        customStartDate = pickerStart.value;
        customEndDate = pickerEnd.value;

        updateChart(activeZoneName, activeMetric);
        showNotificationOverlay(`Applied custom range: ${customStartDate} to ${customEndDate}`);
        triggerHaptic(15);
      });
    }

    // Analytics Carousel hotlinking click handlers
    const carouselHotlinkCards = document.querySelectorAll('.carousel-card[data-hotlink]');
    carouselHotlinkCards.forEach(card => {
      card.addEventListener('click', () => {
        const metric = card.getAttribute('data-hotlink');
        
        // Trigger a click on the corresponding metric selector button programmatically
        const targetBtn = document.querySelector(`.metric-toggle-btn[data-metric="${metric}"]`);
        if (targetBtn) {
          targetBtn.click();
        }
      });
    });

    // Controls System Power Toggle
    const powerBtn = document.getElementById('powerBtn');
    powerBtn.addEventListener('click', () => {
      const zone = zonesData[activeZoneName];
      if (!zone || zone.isPurging) return;

      zone.power = !zone.power;
      updateControlsUI(zone);
      triggerHaptic(12);
    });

    // Controls Air Exchange Speed Buttons
    const fanBtns = document.querySelectorAll('.fan-segment-btn');
    fanBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        const zone = zonesData[activeZoneName];
        if (!zone || zone.isPurging) return;

        zone.fanSpeed = btn.getAttribute('data-speed');
        updateControlsUI(zone);
        triggerHaptic(8);
      });
    });

    // Controls UV-C Slider Levels
    const uvSlider = document.getElementById('uvSlider');
    uvSlider.addEventListener('input', (e) => {
      const zone = zonesData[activeZoneName];
      if (!zone || zone.isPurging) return;

      zone.uvLevel = parseInt(e.target.value);

      const uvValIndicator = document.getElementById('uvValIndicator');
      let uvGlowText = "Off";
      if (zone.uvLevel > 80) uvGlowText = `${zone.uvLevel}% (High)`;
      else if (zone.uvLevel > 40) uvGlowText = `${zone.uvLevel}% (Medium)`;
      else if (zone.uvLevel > 0) uvGlowText = `${zone.uvLevel}% (Low)`;
      uvValIndicator.textContent = uvGlowText;
    });

    uvSlider.addEventListener('change', () => {
      triggerHaptic(10);
    });

    // Rapid Purge button logic
    const purgeBtn = document.getElementById('purgeBtn');
    purgeBtn.addEventListener('click', () => {
      const zone = zonesData[activeZoneName];
      if (!zone) return;

      const currentPurgingZoneName = activeZoneName;

      if (!zone.isPurging) {
        // Start 15-Min Purge
        zone.isPurging = true;
        zone.purgeTimeRemaining = 900; // 15 mins in seconds
        zone.originalFanSpeed = zone.fanSpeed;
        zone.originalUvLevel = zone.uvLevel;
        zone.originalPower = zone.power;

        zone.fanSpeed = "turbo";
        zone.uvLevel = 100;
        zone.power = true;

        updateControlsUI(zone);
        triggerHaptic(20);

        zone.purgeInterval = setInterval(() => {
          zone.purgeTimeRemaining--;
          if (zone.purgeTimeRemaining <= 0) {
            clearInterval(zone.purgeInterval);
            zone.purgeInterval = null;
            zone.isPurging = false;

            // Restore previous configurations
            zone.fanSpeed = zone.originalFanSpeed;
            zone.uvLevel = zone.originalUvLevel;
            zone.power = zone.originalPower;

            if (activeZoneName === currentPurgingZoneName) {
              updateControlsUI(zone);
            }
            triggerHaptic(30);
          } else {
            if (activeZoneName === currentPurgingZoneName) {
              const countdownClock = document.getElementById('countdownClock');
              const minutes = Math.floor(zone.purgeTimeRemaining / 60);
              const seconds = zone.purgeTimeRemaining % 60;
              countdownClock.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
            }
          }
        }, 1000);

      } else {
        // Cancel Purge
        clearInterval(zone.purgeInterval);
        zone.purgeInterval = null;
        zone.isPurging = false;

        zone.fanSpeed = zone.originalFanSpeed;
        zone.uvLevel = zone.originalUvLevel;
        zone.power = zone.originalPower;

        updateControlsUI(zone);
        triggerHaptic(15);
      }
    });

    // =========================================================
    // CLINICAL IoT CONSOLE ACTION LISTENERS & AUTOMATION TOGGLES
    // =========================================================

    // Recalibrate Lasers Click Handler
    const recalibrateBtn = document.getElementById('recalibrateBtn');
    if (recalibrateBtn) {
      recalibrateBtn.addEventListener('click', () => {
        const zone = zonesData[activeZoneName];
        if (!zone || zone.isCalibrating) return;

        recalibrateBtn.classList.add('running');
        recalibrateBtn.disabled = true;
        recalibrateBtn.querySelector('span').textContent = "Recalibrating...";
        zone.isCalibrating = true;
        updateDevicesUI(zone);

        let ticks = 0;
        const calibrateInterval = setInterval(() => {
          ticks++;
          triggerHaptic(10);
          if (ticks >= 3) {
            clearInterval(calibrateInterval);
            
            // Cleanroom calibration zero-state
            if (zone.pm25) {
              zone.pm25.avg = 1; // resets particulate to clean zero-state
              zone.pm25.chartData = zone.pm25.chartData.map(() => 1);
            }
            if (zone.bacteria) {
              zone.bacteria.avg = 0; // resets bacteria load to zero
              zone.bacteria.chartData = zone.bacteria.chartData.map(() => 0);
            }
            
            zone.isCalibrating = false;
            recalibrateBtn.classList.remove('running');
            recalibrateBtn.disabled = false;
            recalibrateBtn.querySelector('span').textContent = "Recalibrate Lasers";

            // Sync all visual layers
            updateChart(activeZoneName, activeMetric);
            updateCarouselTelemetry(zone);
            updateDevicesUI(zone);

            showNotificationOverlay("Laser sensors successfully calibrated to cleanroom zero-state.");
            triggerHaptic(35);
          }
        }, 1000);
      });
    }

    // Check OTA Updates Click Handler
    const checkOtaBtn = document.getElementById('checkOtaBtn');
    if (checkOtaBtn) {
      checkOtaBtn.addEventListener('click', () => {
        if (checkOtaBtn.classList.contains('running')) return;

        checkOtaBtn.classList.add('running');
        checkOtaBtn.disabled = true;
        checkOtaBtn.querySelector('span').textContent = "Checking...";
        triggerHaptic(10);

        setTimeout(() => {
          checkOtaBtn.classList.remove('running');
          checkOtaBtn.disabled = false;
          checkOtaBtn.querySelector('span').textContent = "Check OTA Updates";

          showNotificationOverlay("Firmware is up to date: qAMI OS v3.5.12 (Build 408)");
          triggerHaptic(15);
        }, 2000);
      });
    }

    // Smart Automation Toggle Event Listeners
    const toggleBactPurge = document.getElementById('toggleBactPurge');
    if (toggleBactPurge) {
      toggleBactPurge.addEventListener('change', () => {
        const zone = zonesData[activeZoneName];
        triggerHaptic(10);
        if (toggleBactPurge.checked) {
          showNotificationOverlay("Bacteria Spike Auto-Purge rule ENGAGED.");
          runAutonomicRules(zone, activeZoneName);
        } else {
          showNotificationOverlay("Bacteria Spike Auto-Purge rule DISENGAGED.");
        }
      });
    }

    const togglePmBoost = document.getElementById('togglePmBoost');
    if (togglePmBoost) {
      togglePmBoost.addEventListener('change', () => {
        const zone = zonesData[activeZoneName];
        triggerHaptic(10);
        if (togglePmBoost.checked) {
          showNotificationOverlay("Particulate Fan Boost rule ENGAGED.");
          runAutonomicRules(zone, activeZoneName);
        } else {
          showNotificationOverlay("Particulate Fan Boost rule DISENGAGED.");
        }
      });
    }

    const toggleFilterReorder = document.getElementById('toggleFilterReorder');
    if (toggleFilterReorder) {
      toggleFilterReorder.addEventListener('change', () => {
        triggerHaptic(10);
        if (toggleFilterReorder.checked) {
          showNotificationOverlay("Auto Filter Reorder rule ENGAGED.");
        } else {
          showNotificationOverlay("Auto Filter Reorder rule DISENGAGED.");
        }
      });
    }

    // Emergency Duty Override Switch
    const toggleEmergencyOverride = document.getElementById('toggleEmergencyOverride');
    if (toggleEmergencyOverride) {
      toggleEmergencyOverride.addEventListener('change', () => {
        triggerHaptic(20);
        const isOverride = toggleEmergencyOverride.checked;
        if (isOverride) {
          // Force ALL zones to Turbo, UV 100%, Power True
          for (let zKey in zonesData) {
            const z = zonesData[zKey];
            if (!z.isPurging && !z.isOverridden) {
              z.originalFanSpeed = z.fanSpeed;
              z.originalUvLevel = z.uvLevel;
              z.originalPower = z.power;
            }
            z.isOverridden = true;
            z.fanSpeed = "turbo";
            z.uvLevel = 100;
            z.power = true;
          }
          showNotificationOverlay("CRITICAL OVERRIDE ACTIVE: All cleanroom zones forced to Turbo sanitization.");
        } else {
          // Restore original configurations
          for (let zKey in zonesData) {
            const z = zonesData[zKey];
            z.isOverridden = false;
            if (z.originalFanSpeed !== undefined) z.fanSpeed = z.originalFanSpeed;
            if (z.originalUvLevel !== undefined) z.uvLevel = z.originalUvLevel;
            if (z.originalPower !== undefined) z.power = z.originalPower;
          }
          showNotificationOverlay("Crisis override disengaged. Baseline protocols restored.");
        }
        // Update UI for current active zone
        updateZoneUI(activeZoneName);
      });
    }

    // Alarm Warning Chimes Volume Slider
    const alarmVolumeSlider = document.getElementById('alarmVolumeSlider');
    const volumeIndicator = document.getElementById('volumeIndicator');
    if (alarmVolumeSlider && volumeIndicator) {
      alarmVolumeSlider.addEventListener('input', (e) => {
        const val = e.target.value;
        volumeIndicator.textContent = `${val}%`;
      });
      alarmVolumeSlider.addEventListener('change', () => {
        triggerHaptic(12);
        showNotificationOverlay(`Containment alert chime volume adjusted to ${alarmVolumeSlider.value}%.`);
      });
    }

    // Clear DB Cache simulation
    const clearCacheBtn = document.getElementById('clearCacheBtn');
    if (clearCacheBtn) {
      clearCacheBtn.addEventListener('click', () => {
        if (clearCacheBtn.classList.contains('running')) return;

        clearCacheBtn.classList.add('running');
        clearCacheBtn.disabled = true;
        const origContent = clearCacheBtn.innerHTML;
        clearCacheBtn.innerHTML = `<i data-lucide="loader" class="animate-spin" style="width:16px;height:16px;"></i><span>Clearing Cache...</span>`;
        if (typeof lucide !== 'undefined') lucide.createIcons();
        triggerHaptic(15);

        setTimeout(() => {
          clearCacheBtn.classList.remove('running');
          clearCacheBtn.disabled = false;
          clearCacheBtn.innerHTML = origContent;
          if (typeof lucide !== 'undefined') lucide.createIcons();

          showNotificationOverlay("Diagnostics: Database cache cleared successfully. 4.2 MB freed.");
          triggerHaptic(30);
        }, 1500);
      });
    }

    // Custom Live Security Logs Stream Console Overlay
    const auditLogsBtn = document.getElementById('auditLogsBtn');
    if (auditLogsBtn) {
      auditLogsBtn.addEventListener('click', () => {
        triggerHaptic(15);

        const container = document.querySelector('.phone-screen');
        if (!container) return;

        const overlay = document.createElement('div');
        overlay.className = 'logs-stream-overlay';
        overlay.innerHTML = `
          <div class="logs-stream-header">
            <div class="logs-stream-title">
              <i data-lucide="terminal"></i>
              <span>Live qAMI Kernel Audit Log</span>
            </div>
            <button class="logs-stream-close" id="closeLogsBtn">
              <i data-lucide="x"></i>
            </button>
          </div>
          <div class="logs-stream-content" id="logsStreamContent">
            <div class="log-stream-row">
              <span class="log-stream-time">[00:00:01]</span>
              <span class="log-stream-text">qAMI Kernel v3.5.12-prod initialized successfully.</span>
            </div>
          </div>
        `;

        container.appendChild(overlay);
        if (typeof lucide !== 'undefined') lucide.createIcons();

        const contentBox = document.getElementById('logsStreamContent');
        const logsMock = [
          "Verifying secure socket tunnel...",
          "Secure websocket connection established (192.168.1.142).",
          "Authenticating chief embryologist credentials...",
          "Dr. Alam (C9-IVF-08) session authorized: Level 4 Critical Clearance.",
          "Polling autonomic smart triggers...",
          "Trigger status: Bacteria Spike Auto-Purge [ENABLED], Fan Boost [DISABLED].",
          "Scanning active cleanroom scopes...",
          "Containment seal status: NICU Ward 2 (98 PSS - STABLE).",
          "Containment seal status: Operating Theater A (82 PSS - STABLE).",
          "Containment seal status: Embryology Lab (94 PSS - STABLE).",
          "Containment seal status: Main Lobby (70 PSS - STABLE).",
          "Syncing hardware diagnostics...",
          "AeroShield UV-C (00:1A:2B:3C:4D:5E) reporting online. RSSI: -48dBm.",
          "HEPA filter degradation: 6% (94% life remaining).",
          "UV-C lamp intensity: 92% (Tube usage: 8%).",
          "Laser particle counter status: ACTIVE (1,420 RPM).",
          "System integrity validation: 100% SECURE.",
          "Kernel audit trace completed cleanly. Listening for event triggers..."
        ];

        let idx = 0;
        const addLogRow = () => {
          if (idx >= logsMock.length || !overlay.parentNode) return;

          const time = new Date();
          const tStr = `${String(time.getHours()).padStart(2, '0')}:${String(time.getMinutes()).padStart(2, '0')}:${String(time.getSeconds()).padStart(2, '0')}.${String(time.getMilliseconds()).padStart(3, '0')}`;

          const row = document.createElement('div');
          row.className = 'log-stream-row';
          row.innerHTML = `
            <span class="log-stream-time">[${tStr}]</span>
            <span class="log-stream-text">${logsMock[idx]}</span>
          `;

          contentBox.appendChild(row);
          contentBox.scrollTop = contentBox.scrollHeight;

          idx++;
          triggerHaptic(5);

          setTimeout(addLogRow, 250 + Math.random() * 150);
        };

        // Start streaming logs
        setTimeout(addLogRow, 150);

        // Close event
        document.getElementById('closeLogsBtn').addEventListener('click', () => {
          triggerHaptic(10);
          overlay.style.animation = 'fadeOut 0.25s ease forwards';
          setTimeout(() => overlay.remove(), 250);
        });
      });
    }

    // Factory System Reset
    const factoryResetBtn = document.getElementById('factoryResetBtn');
    if (factoryResetBtn) {
      factoryResetBtn.addEventListener('click', () => {
        triggerHaptic(25);
        const confirmReset = confirm("CRITICAL WARNING:\nYou are about to execute a factory system reset. This will clear all custom zones, purge all cached configurations, reset all parameters to system defaults, and restart the qAMI kernel.\n\nProceed with system purge?");
        if (!confirmReset) return;

        // Reset the zonesData object
        for (let prop in zonesData) {
          delete zonesData[prop];
        }

        zonesData["NICU Ward 2"] = {
          pss: { chartData: [95, 96, 94, 98, 97, 98, 98], avg: 96, max: 100, min: 94 },
          bacteria: { chartData: [15, 12, 10, 6, 8, 4, 3], avg: 8, max: 15, min: 3 },
          pm25: { chartData: [9, 8, 12, 7, 6, 5, 5], avg: 7, max: 12, min: 5 },
          aiText: "Zone maintained stable pathogen safety score (Avg: 96 PSS) today.\n\nNote: Elevated PM2.5 of 12µg observed at 14:15 during shift change. Continue monitoring for variability and adjust exchange rate if necessary. Optimal UV sanitization detected.",
          power: true, fanSpeed: "auto", uvLevel: 85, hepaLife: 94, uvLampHours: 9240, uvLampUsage: 8, temp: "22.4", humidity: "42.5", voc: "0.02", ach: "12.5", cadr: "320"
        };

        zonesData["Operating Theater A"] = {
          pss: { chartData: [82, 80, 84, 82, 81, 83, 82], avg: 82, max: 84, min: 80 },
          bacteria: { chartData: [2, 1, 1, 0, 1, 0, 0], avg: 1, max: 2, min: 0 },
          pm25: { chartData: [1, 2, 1, 1, 0, 1, 1], avg: 1, max: 2, min: 0 },
          aiText: "Sterile conditions maintained continuously. Exchange rate locked at 15 ACH. Pathogen load is near absolute zero. UV-C active.",
          power: true, fanSpeed: "high", uvLevel: 95, hepaLife: 98, uvLampHours: 11050, uvLampUsage: 45, temp: "19.5", humidity: "40.2", voc: "0.01", ach: "15.0", cadr: "400"
        };

        zonesData["Embryology Lab"] = {
          pss: { chartData: [94, 95, 93, 94, 96, 94, 94], avg: 94, max: 96, min: 93 },
          bacteria: { chartData: [4, 6, 5, 3, 2, 4, 3], avg: 4, max: 6, min: 2 },
          pm25: { chartData: [3, 4, 5, 3, 2, 3, 2], avg: 3, max: 5, min: 2 },
          aiText: "VOC levels slightly elevated during morning processing. Carbon filtration is engaged. Suggest monitoring temperature stability near incubators.",
          power: true, fanSpeed: "med", uvLevel: 70, hepaLife: 89, uvLampHours: 4210, uvLampUsage: 21, temp: "21.8", humidity: "44.1", voc: "0.04", ach: "10.2", cadr: "280"
        };

        zonesData["Main Lobby"] = {
          pss: { chartData: [68, 62, 65, 75, 80, 68, 68], avg: 70, max: 85, min: 62 },
          bacteria: { chartData: [35, 42, 48, 28, 20, 30, 29], avg: 33, max: 48, min: 20 },
          pm25: { chartData: [18, 22, 26, 15, 12, 17, 16], avg: 18, max: 26, min: 12 },
          aiText: "High traffic detected. Pathogen score dipped to 62 during peak visiting hours. Increasing lobby fan speeds automatically.",
          power: true, fanSpeed: "turbo", uvLevel: 90, hepaLife: 72, uvLampHours: 14500, uvLampUsage: 78, temp: "24.1", humidity: "48.2", voc: "0.12", ach: "8.5", cadr: "240"
        };

        // Reset visual dynamic DOM lists
        const zonesList = document.getElementById('zonesList');
        if (zonesList) {
          zonesList.innerHTML = `
            <!-- Zone Item 1 -->
            <div class="zone-item active" data-zone="NICU Ward 2">
              <div class="zone-info">
                <h3 class="zone-name">NICU Ward 2</h3>
                <p class="zone-sub">Cloudnine IVF, Hospital</p>
              </div>
              <div class="zone-metric">
                <span class="metric-val">98 PSS</span>
                <span class="metric-sub">Max: 100</span>
              </div>
              <i data-lucide="chevron-right" class="zone-chevron"></i>
            </div>

            <!-- Zone Item 2 -->
            <div class="zone-item" data-zone="Operating Theater A">
              <div class="zone-info">
                <h3 class="zone-name">Operating Theater A</h3>
                <p class="zone-sub">Cloudnine IVF, Hospital</p>
              </div>
              <div class="zone-metric">
                <span class="metric-val">82 PSS</span>
                <span class="metric-sub">Min: 78</span>
              </div>
              <i data-lucide="chevron-right" class="zone-chevron"></i>
            </div>

            <!-- Zone Item 3 -->
            <div class="zone-item" data-zone="Embryology Lab">
              <div class="zone-info">
                <h3 class="zone-name">Embryology Lab</h3>
                <p class="zone-sub">Cloudnine IVF, Hospital</p>
              </div>
              <div class="zone-metric">
                <span class="metric-val">94 PSS</span>
                <span class="metric-sub">Max: 96</span>
              </div>
              <i data-lucide="chevron-right" class="zone-chevron"></i>
            </div>

            <!-- Zone Item 4 -->
            <div class="zone-item" data-zone="Main Lobby">
              <div class="zone-info">
                <h3 class="zone-name">Main Lobby</h3>
                <p class="zone-sub">General Access</p>
              </div>
              <div class="zone-metric">
                <span class="metric-val">68 PSS</span>
                <span class="metric-sub">Min: 62</span>
              </div>
              <i data-lucide="chevron-right" class="zone-chevron"></i>
            </div>
            <div style="height: 200px;"></div>
          `;

          // Rebind select zone item events
          const newItems = zonesList.querySelectorAll('.zone-item');
          newItems.forEach(item => bindZoneItemEvents(item));
        }

        // Reset count in header top row
        const zonesCount = document.getElementById('zonesCount');
        if (zonesCount) {
          zonesCount.textContent = "4 Active";
        }

        // Reset wizard dropdown selects
        const selectDeviceZone = document.getElementById('selectDeviceZone');
        if (selectDeviceZone) {
          selectDeviceZone.innerHTML = `
            <option value="NICU Ward 2">NICU Ward 2</option>
            <option value="Operating Theater A">Operating Theater A</option>
            <option value="Embryology Lab">Embryology Lab</option>
            <option value="Main Lobby">Main Lobby</option>
            <option value="NEW_ZONE">+ Create New Zone...</option>
          `;
        }

        // Revert caching states & local storage
        localStorage.removeItem('qami-theme');
        document.body.classList.remove('light-mode');
        const toggleTheme = document.getElementById('toggleTheme');
        if (toggleTheme) toggleTheme.checked = false;
        syncChartTheme(false);

        // Turn off emergency switches
        if (toggleEmergencyOverride) toggleEmergencyOverride.checked = false;

        // Reset active tracking states
        activeZoneName = "NICU Ward 2";
        activeMetric = "pss";
        activeTimeframe = "7d";

        // Redirect to main home dashboard list view
        const homeBtn = document.querySelector('.dock-btn[data-tab="home"]');
        if (homeBtn) homeBtn.click();

        // Update UI
        updateZoneUI("NICU Ward 2");
        if (typeof lucide !== 'undefined') lucide.createIcons();

        showNotificationOverlay("System kernel rebooted. Factory defaults restored.");
        triggerHaptic(40);
      });
    }
  }

  // =========================================================
  // ADD DEVICE FLOW WIZARD
  // =========================================================
  function initAddDeviceFlow() {
    const addDeviceBtn = document.getElementById('addDeviceBtn');
    const addDeviceSheet = document.getElementById('addDeviceSheet');
    const modalOverlay = document.getElementById('modalOverlay');
    const closeAddDeviceBtn = document.getElementById('closeAddDeviceBtn');

    const stepViews = [
      document.getElementById('addStep1'),
      document.getElementById('addStep2'),
      document.getElementById('addStep3'),
      document.getElementById('addStep4')
    ];
    const stepDots = document.querySelectorAll('.step-dot');

    // Step 1 Elements
    const deviceTypeCards = document.querySelectorAll('.device-type-card');
    const cancelStep1Btn = document.getElementById('cancelStep1Btn');
    const nextStep1Btn = document.getElementById('nextStep1Btn');

    // Step 2 Elements
    const inputDeviceName = document.getElementById('inputDeviceName');
    const selectDeviceZone = document.getElementById('selectDeviceZone');
    const newZoneGroup = document.getElementById('newZoneGroup');
    const inputNewZoneName = document.getElementById('inputNewZoneName');
    const backStep2Btn = document.getElementById('backStep2Btn');
    const nextStep2Btn = document.getElementById('nextStep2Btn');

    // Step 3 Elements
    const pairingIcon = document.getElementById('pairingIcon');
    const pairingStatusMain = document.getElementById('pairingStatusMain');
    const pairingStatusSub = document.getElementById('pairingStatusSub');
    const cancelPairingBtn = document.getElementById('cancelPairingBtn');

    // Step 4 Elements
    const summaryDeviceName = document.getElementById('summaryDeviceName');
    const summaryZoneName = document.getElementById('summaryZoneName');
    const summaryDeviceIp = document.getElementById('summaryDeviceIp');
    const doneBtn = document.getElementById('doneBtn');

    // Header & List Elements
    const zonesCount = document.getElementById('zonesCount');
    const zonesList = document.getElementById('zonesList');

    // Flow State variables
    let currentStep = 1;
    let selectedType = 'purifier'; // Default active card
    let pairingTimer = null;

    // Open Wizard
    addDeviceBtn.addEventListener('click', () => {
      // Close detail page first
      const detailPage = document.getElementById('detailPage');
      const listView = document.querySelector('.list-view-container');
      if (detailPage) detailPage.classList.remove('active');
      if (listView) listView.classList.remove('pushed');

      // Set home as active dock tab
      const dockBtns = document.querySelectorAll('.dock-btn');
      dockBtns.forEach(b => b.classList.remove('active'));
      const homeBtn = document.querySelector('.dock-btn[data-tab="home"]');
      if (homeBtn) homeBtn.classList.add('active');

      // Reset state and open
      goToStep(1);
      addDeviceSheet.classList.add('expanded');
      modalOverlay.classList.add('active');
      triggerHaptic(15);
    });

    // Close Wizard / Cancel
    function closeWizard() {
      addDeviceSheet.classList.remove('expanded');
      modalOverlay.classList.remove('active');
      if (pairingTimer) {
        clearInterval(pairingTimer);
        pairingTimer = null;
      }
      triggerHaptic(8);
    }

    closeAddDeviceBtn.addEventListener('click', closeWizard);
    modalOverlay.addEventListener('click', closeWizard);
    cancelStep1Btn.addEventListener('click', closeWizard);
    cancelPairingBtn.addEventListener('click', () => {
      goToStep(2);
      triggerHaptic(8);
    });

    // Device Type Selection (Step 1)
    deviceTypeCards.forEach(card => {
      card.addEventListener('click', () => {
        deviceTypeCards.forEach(c => c.classList.remove('active'));
        card.classList.add('active');
        selectedType = card.getAttribute('data-type');

        // Auto-generate name based on type
        const randId = Math.floor(Math.random() * 900) + 100;
        if (selectedType === 'purifier') {
          inputDeviceName.value = `AeroShield UV-C ${randId}`;
        } else if (selectedType === 'sensor') {
          inputDeviceName.value = `BioMonitor Air ${randId}`;
        } else {
          inputDeviceName.value = `HepaForce Max ${randId}`;
        }

        triggerHaptic(10);
      });
    });

    // Prepopulate name initially
    const randId = Math.floor(Math.random() * 900) + 100;
    inputDeviceName.value = `AeroShield UV-C ${randId}`;

    // Zone Selection dropdown (Step 2)
    selectDeviceZone.addEventListener('change', () => {
      if (selectDeviceZone.value === 'NEW_ZONE') {
        newZoneGroup.classList.remove('hidden');
        inputNewZoneName.focus();
      } else {
        newZoneGroup.classList.add('hidden');
      }
      triggerHaptic(8);
    });

    // Step Stepper Logic
    function goToStep(stepIndex) {
      if (pairingTimer) {
        clearInterval(pairingTimer);
        pairingTimer = null;
      }

      currentStep = stepIndex;

      // Update Active Dots
      stepDots.forEach(dot => {
        const dotStep = parseInt(dot.getAttribute('data-step'));
        dot.className = 'step-dot'; // reset
        if (dotStep === currentStep) {
          dot.classList.add('active');
        } else if (dotStep < currentStep) {
          dot.classList.add('completed');
        }
      });

      // Show correct view
      stepViews.forEach((view, idx) => {
        if (idx === (currentStep - 1)) {
          view.classList.add('active');
        } else {
          view.classList.remove('active');
        }
      });

      // Special handling per step
      if (currentStep === 3) {
        startPairingSequence();
      } else if (currentStep === 4) {
        // Populate Summary
        const deviceName = inputDeviceName.value.trim();
        const zoneName = selectDeviceZone.value === 'NEW_ZONE' ? inputNewZoneName.value.trim() : selectDeviceZone.value;
        const protocol = document.querySelector('input[name="connProtocol"]:checked').value;

        summaryDeviceName.textContent = deviceName;
        summaryZoneName.textContent = zoneName;

        if (protocol === 'wifi') {
          summaryDeviceIp.textContent = `192.168.1.${Math.floor(Math.random() * 253) + 2}`;
        } else {
          summaryDeviceIp.textContent = `BLE-UUID: ${Math.floor(Math.random() * 100000).toString(16).toUpperCase()}-${Math.floor(Math.random() * 100000).toString(16).toUpperCase()}`;
        }
      }
    }

    // Step Actions
    nextStep1Btn.addEventListener('click', () => {
      goToStep(2);
      triggerHaptic(12);
    });

    backStep2Btn.addEventListener('click', () => {
      goToStep(1);
      triggerHaptic(8);
    });

    nextStep2Btn.addEventListener('click', () => {
      // Validate inputs
      const devName = inputDeviceName.value.trim();
      if (!devName) {
        shakeInput(inputDeviceName);
        triggerHaptic(25);
        return;
      }

      if (selectDeviceZone.value === 'NEW_ZONE') {
        const newZName = inputNewZoneName.value.trim();
        if (!newZName) {
          shakeInput(inputNewZoneName);
          triggerHaptic(25);
          return;
        }
      }

      goToStep(3);
      triggerHaptic(12);
    });

    function shakeInput(element) {
      element.style.borderColor = '#EF4444';
      element.style.boxShadow = '0 0 10px rgba(239, 68, 68, 0.4)';
      element.animate([
        { transform: 'translateX(-6px)' },
        { transform: 'translateX(6px)' },
        { transform: 'translateX(-4px)' },
        { transform: 'translateX(4px)' },
        { transform: 'translateX(0)' }
      ], { duration: 300 });

      setTimeout(() => {
        element.style.borderColor = '';
        element.style.boxShadow = '';
      }, 1500);
    }

    // Pairing Simulation Logic
    function startPairingSequence() {
      const protocol = document.querySelector('input[name="connProtocol"]:checked').value;

      // Update central pairing icon based on protocol
      pairingIcon.setAttribute('data-lucide', protocol === 'wifi' ? 'wifi' : 'bluetooth');
      if (typeof lucide !== 'undefined') lucide.createIcons();

      const bleLogs = [
        { main: "Broadcasting BLE beacon...", sub: "Searching for local pairing request..." },
        { main: "Secure connection request...", sub: "Verifying encrypted passkey exchange..." },
        { main: "Syncing diagnostic metrics...", sub: "Loading baseline air safety indexes..." },
        { main: "Finalizing cloud enrollment...", sub: "Attaching device to system registry..." }
      ];

      const wifiLogs = [
        { main: "Connecting to Wi-Fi...", sub: "Sending network credentials to hardware..." },
        { main: "Assigning network IP...", sub: "Acquiring IP lease via local gateway..." },
        { main: "Syncing cloud database...", sub: "Verifying secure TLS handshake & baseline..." },
        { main: "Initializing filters...", sub: "Registering hardware calibration data..." }
      ];

      const logs = protocol === 'wifi' ? wifiLogs : bleLogs;
      let logIndex = 0;

      pairingStatusMain.textContent = logs[0].main;
      pairingStatusSub.textContent = logs[0].sub;

      pairingTimer = setInterval(() => {
        logIndex++;
        if (logIndex < logs.length) {
          pairingStatusMain.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 200 });
          pairingStatusMain.textContent = logs[logIndex].main;
          pairingStatusSub.textContent = logs[logIndex].sub;
          triggerHaptic(6);
        } else {
          clearInterval(pairingTimer);
          pairingTimer = null;
          goToStep(4);
          triggerHaptic(30);
        }
      }, 950);
    }

    // Done & Dynamic Creation (Step 4 Done button)
    doneBtn.addEventListener('click', () => {
      const deviceName = inputDeviceName.value.trim();
      const isNewZone = selectDeviceZone.value === 'NEW_ZONE';
      const zoneName = isNewZone ? inputNewZoneName.value.trim() : selectDeviceZone.value;

      const deviceTypeLabel = selectedType === 'purifier' ? 'AeroShield UV-C' : selectedType === 'sensor' ? 'BioMonitor Air' : 'HepaForce Max';
      const avatarIcon = selectedType === 'purifier' ? 'shield' : selectedType === 'sensor' ? 'wind' : 'fan';
      const accentRGB = selectedType === 'purifier' ? '217, 70, 239' : selectedType === 'sensor' ? '59, 130, 246' : '16, 185, 129';
      const accentHex = selectedType === 'purifier' ? '#D946EF' : selectedType === 'sensor' ? '#3B82F6' : '#10B981';

      if (isNewZone) {
        // 1. Create Zone Data in zonesData object with standard values
        const randomChart = Array.from({ length: 7 }, () => Math.floor(Math.random() * 15) + 82);
        const avgScore = Math.floor(randomChart.reduce((a, b) => a + b) / 7);
        const maxScore = Math.max(...randomChart);
        const minScore = Math.min(...randomChart);

        let aiDescription = "";
        if (selectedType === 'purifier') {
          aiDescription = `Highly stable pathogen safety in ${zoneName} maintained by AeroShield UV-C.\n\nAI Insights: Dynamic sterilization cycle running perfectly. Continuous UV radiation intensity verified at 254nm. Suggest maintaining current exchange rates.`;
        } else if (selectedType === 'sensor') {
          aiDescription = `Air monitoring active in ${zoneName} via BioMonitor Air.\n\nAI Insights: Precision laser particle counter detecting low particulate levels (Avg PM2.5: 8µg). Formaldehyde & VOC levels are well below hazard thresholds.`;
        } else {
          aiDescription = `Pathogen filtering active in ${zoneName} via HepaForce Max.\n\nAI Insights: Cleanroom-grade media filtering out 99.97% of pathogens. High flow rate running silently. Static pressure is optimal.`;
        }

        zonesData[zoneName] = {
          pss: {
            chartData: randomChart,
            avg: avgScore,
            max: maxScore,
            min: minScore
          },
          bacteria: {
            chartData: Array.from({ length: 7 }, () => Math.floor(Math.random() * 20) + 5),
            avg: 12,
            max: 25,
            min: 5
          },
          pm25: {
            chartData: Array.from({ length: 7 }, () => Math.floor(Math.random() * 15) + 3),
            avg: 8,
            max: 18,
            min: 3
          },
          aiText: aiDescription,
          power: true,
          fanSpeed: "auto",
          uvLevel: 80,
          hepaLife: 100,
          uvLampHours: 120,
          uvLampUsage: 1,
          temp: "22.0",
          humidity: "45.0",
          voc: "0.01",
          ach: "12.0",
          cadr: "300"
        };

        // 2. Add to Zone dropdown for subsequent setups
        const opt = document.createElement('option');
        opt.value = zoneName;
        opt.textContent = zoneName;
        selectDeviceZone.insertBefore(opt, selectDeviceZone.lastElementChild);

        // 3. Add beautiful list item to DOM (prepend)
        const newZoneItem = document.createElement('div');
        newZoneItem.className = 'zone-item';
        newZoneItem.setAttribute('data-zone', zoneName);
        newZoneItem.innerHTML = `
          <div class="zone-info">
            <h3 class="zone-name">${zoneName}</h3>
            <p class="zone-sub">Cloudnine IVF, Hospital</p>
          </div>
          <div class="zone-metric">
            <span class="metric-val">${avgScore} PSS</span>
            <span class="metric-sub">Max: ${maxScore}</span>
          </div>
          <i data-lucide="chevron-right" class="zone-chevron"></i>
        `;

        zonesList.insertBefore(newZoneItem, zonesList.firstChild);

        // Bind dynamic events to new zone item
        bindZoneItemEvents(newZoneItem);
        if (typeof lucide !== 'undefined') lucide.createIcons();

        // Increment count in header top row
        const currentCount = parseInt(zonesCount.textContent) || 4;
        zonesCount.textContent = (currentCount + 1) + " Active";

        // Programmatic click to select, view details & chart
        setTimeout(() => {
          newZoneItem.click();
        }, 300);

      } else {
        // Updating existing zone
        if (zonesData[zoneName]) {
          zonesData[zoneName].aiText += `\n\n[System Update: Paired ${deviceName} (${deviceTypeLabel}) to this zone successfully. Optimizing sanitization parameters dynamically.]`;
        }

        // Find existing list item and select it
        const existingItems = document.querySelectorAll('.zone-item');
        existingItems.forEach(item => {
          if (item.getAttribute('data-zone') === zoneName) {
            setTimeout(() => {
              item.click();
            }, 300);
          }
        });
      }

      // Close Wizard
      closeWizard();
      triggerHaptic(15);
    });
  }

  function syncChartTheme(isLight) {
    if (!v4ChartInstance) return;

    const scales = v4ChartInstance.options.scales;

    if (isLight) {
      scales.x.ticks.color = '#475569';
      scales.y.ticks.color = '#475569';
      scales.y.grid.color = 'rgba(0, 0, 0, 0.06)';
      scales.x.grid.color = 'rgba(0, 0, 0, 0.06)';
    } else {
      scales.x.ticks.color = '#8E8E93';
      scales.y.ticks.color = '#8E8E93';
      scales.y.grid.color = 'rgba(255, 255, 255, 0.05)';
      scales.x.grid.color = 'rgba(255, 255, 255, 0.05)';
    }

    updateChart(activeZoneName, activeMetric);
  }

  function showNotificationOverlay(msg) {
    const container = document.querySelector('.phone-screen');
    if (!container) return;

    // Remove existing toast if any
    const existing = document.querySelector('.glass-toast');
    if (existing) existing.remove();

    const toast = document.createElement('div');
    toast.className = 'glass-toast';
    toast.innerHTML = `<i data-lucide="info" style="width: 14px; height: 14px; color: var(--accent-uv);"></i><span>${msg}</span>`;
    toast.style.cssText = `
      position: absolute;
      top: 52px;
      left: 16px;
      right: 16px;
      background: var(--card-bg);
      border: 1px solid var(--glass-border);
      border-radius: 16px;
      padding: 12px 16px;
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 11px;
      color: var(--text-primary);
      z-index: 9999;
      box-shadow: 0px 8px 30px rgba(0,0,0,0.5);
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
      animation: toastFadeIn 0.35s cubic-bezier(0.25, 1, 0.5, 1) forwards;
    `;

    container.appendChild(toast);
    if (typeof lucide !== 'undefined') lucide.createIcons();

    setTimeout(() => {
      toast.style.animation = 'toastFadeOut 0.35s cubic-bezier(0.25, 1, 0.5, 1) forwards';
      setTimeout(() => toast.remove(), 400);
    }, 2800);
  }

  function triggerHaptic(ms) {
    if (navigator.vibrate) navigator.vibrate(ms);
  }

  function updateClock() {
    const now = new Date();
    const strH = String(now.getHours()).padStart(2, '0');
    const strM = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('statusTime').textContent = `${strH}:${strM}`;
  }

  // Initialize all elements & states
  if (typeof lucide !== 'undefined') lucide.createIcons();
  updateClock();
  setInterval(updateClock, 1000);
  initV4Chart();
  setupEvents();
  initAddDeviceFlow();

  // Load the initial zone visual states immediately
  updateZoneUI("NICU Ward 2");

};

// Timing-robust application bootloader
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}
