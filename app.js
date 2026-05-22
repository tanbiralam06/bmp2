document.addEventListener('DOMContentLoaded', () => {

  // V4 Mock Data for Zones
  const zonesData = {
    "NICU Ward 2": {
      chartData: [92, 84, 73, 68, 86, 100, 78],
      avg: 92,
      max: 100,
      min: 68,
      aiText: "Zone maintained stable pathogen safety score (Avg: 92 PSS) today. \n\nNote: Elevated PM2.5 of 12µg observed at 14:15 during shift change. Continue monitoring for variability and adjust exchange rate if necessary. Optimal UV sanitization detected."
    },
    "Operating Theater A": {
      chartData: [98, 98, 97, 98, 98, 99, 98],
      avg: 98,
      max: 99,
      min: 97,
      aiText: "Sterile conditions maintained continuously. Exchange rate locked at 15 ACH. Pathogen load is near absolute zero. UV-C active."
    },
    "Embryology Lab": {
      chartData: [95, 93, 94, 95, 96, 94, 95],
      avg: 94,
      max: 96,
      min: 93,
      aiText: "VOC levels slightly elevated during morning processing. Carbon filtration is engaged. Suggest monitoring temperature stability near incubators."
    },
    "Main Lobby": {
      chartData: [85, 70, 62, 65, 75, 80, 68],
      avg: 70,
      max: 85,
      min: 62,
      aiText: "High traffic detected. Pathogen score dipped to 62 during peak visiting hours. Increasing lobby fan speeds automatically."
    }
  };

  let v4ChartInstance = null;

  function initV4Chart() {
    const ctx = document.getElementById('v4Chart').getContext('2d');
    
    // Exact gradient from mockup
    const gradient = ctx.createLinearGradient(0, 0, 0, 200);
    gradient.addColorStop(0, 'rgba(217, 70, 239, 0.4)'); // Purple
    gradient.addColorStop(1, 'rgba(217, 70, 239, 0.0)');

    v4ChartInstance = new Chart(ctx, {
      type: 'line',
      data: {
        labels: ['00:00', '06:00', '12:00', '18:00', '20:00', '22:00', 'Now'],
        datasets: [{
          label: 'Pathogen Safety',
          data: zonesData["NICU Ward 2"].chartData,
          borderColor: '#D946EF', // Bright purple line
          backgroundColor: gradient,
          borderWidth: 3,
          tension: 0.4,
          fill: true,
          pointBackgroundColor: '#fff',
          pointBorderColor: '#D946EF',
          pointBorderWidth: 2,
          pointRadius: 4,
          pointHoverRadius: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { enabled: false } },
        scales: {
          y: { 
            grid: { color: 'rgba(255,255,255,0.05)' }, 
            min: 60, max: 120, 
            ticks: { color: '#8E8E93', stepSize: 20 } 
          },
          x: { 
            grid: { color: 'rgba(255,255,255,0.05)' }, 
            ticks: { color: '#8E8E93', maxTicksLimit: 4 } 
          }
        }
      }
    });
  }

  function updateZoneData(zoneName) {
    const data = zonesData[zoneName];
    if(!data) return;

    // Update Chart
    v4ChartInstance.data.datasets[0].data = data.chartData;
    v4ChartInstance.update();

    // Update AI Text
    document.getElementById('aiSummaryText').innerHTML = data.aiText.replace(/\n/g, '<br>');
  }

  function bindZoneItemEvents(item) {
    const detailSheet = document.getElementById('detailSheet');
    item.addEventListener('click', (e) => {
      // Dismiss Add Device sheet if open
      const addDeviceSheet = document.getElementById('addDeviceSheet');
      const modalOverlay = document.getElementById('modalOverlay');
      if (addDeviceSheet.classList.contains('expanded')) {
        addDeviceSheet.classList.remove('expanded');
        modalOverlay.classList.remove('active');
      }

      // Update active class
      document.querySelectorAll('.zone-item').forEach(z => z.classList.remove('active'));
      item.classList.add('active');

      // Load data
      const zoneName = item.getAttribute('data-zone');
      updateZoneData(zoneName);

      // Expand sheet
      detailSheet.classList.add('expanded');
      triggerHaptic(10);
    });
  }

  function setupEvents() {
    // List Selection
    const zoneItems = document.querySelectorAll('.zone-item');
    zoneItems.forEach(item => {
      bindZoneItemEvents(item);
    });

    // Sheet Drag to collapse
    const dragArea = document.getElementById('sheetDragArea');
    const detailSheet = document.getElementById('detailSheet');
    dragArea.addEventListener('click', () => {
      detailSheet.classList.toggle('expanded');
      triggerHaptic(8);
    });

    // Dock interaction
    const dockBtns = document.querySelectorAll('.dock-btn');
    dockBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        dockBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        triggerHaptic(10);
      });
    });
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
      // Close detail sheet first
      document.getElementById('detailSheet').classList.remove('expanded');
      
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
          // generate random UUID style string
          summaryDeviceIp.textContent = `BLE-UUID: ${Math.floor(Math.random()*100000).toString(16).toUpperCase()}-${Math.floor(Math.random()*100000).toString(16).toUpperCase()}`;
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
      lucide.createIcons();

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
          // Fade text animation
          pairingStatusMain.animate([{ opacity: 0.3 }, { opacity: 1 }], { duration: 200 });
          pairingStatusMain.textContent = logs[logIndex].main;
          pairingStatusSub.textContent = logs[logIndex].sub;
          triggerHaptic(6);
        } else {
          clearInterval(pairingTimer);
          pairingTimer = null;
          // Successful Pairing Transition
          goToStep(4);
          triggerHaptic(30); // Success pulse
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
        // 1. Create Zone Data in zonesData object
        const randomChart = Array.from({length: 7}, () => Math.floor(Math.random() * 15) + 82);
        // Ensure average is calculated beautifully
        const avgScore = Math.floor(randomChart.reduce((a,b)=>a+b)/7);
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
          chartData: randomChart,
          avg: avgScore,
          max: maxScore,
          min: minScore,
          aiText: aiDescription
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
          <div class="zone-avatar" style="background: rgba(${accentRGB}, 0.15); color: ${accentHex}">
            <i data-lucide="${avatarIcon}"></i>
          </div>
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
        lucide.createIcons();

        // Increment count in header top row
        const currentCount = parseInt(zonesCount.textContent) || 4;
        zonesCount.textContent = (currentCount + 1) + " Active";

        // Programmatic click to select, view details & chart!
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

  function triggerHaptic(ms) {
    if (navigator.vibrate) navigator.vibrate(ms);
  }

  function updateClock() {
    const now = new Date();
    const strH = String(now.getHours()).padStart(2, '0');
    const strM = String(now.getMinutes()).padStart(2, '0');
    document.getElementById('statusTime').textContent = `${strH}:${strM}`;
  }

  // Initialize
  lucide.createIcons();
  updateClock();
  setInterval(updateClock, 1000);
  initV4Chart();
  setupEvents();
  initAddDeviceFlow();

});
