const timetableApp = {
  state: {
    settings: {
      institutionName: 'Bright Future School',
      institutionLogo: '',
      timetableType: 'School',
      className: 'Class 10-A',
      academicYear: '2024-2025',
      workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      startTime: '08:00',
      endTime: '14:00',
      periodDuration: 45,
      breaks: [
        { type: 'Short Break', after: 3, duration: 15 },
        { type: 'Lunch Break', after: 5, duration: 30 }
      ]
    },
    subjects: [
      { id: 's1', name: 'Mathematics', code: '', teacher: 'Mr. Ahmed', color: '#4f46e5', periods: 6, room: '' },
      { id: 's2', name: 'English', code: '', teacher: 'Ms. Sarah', color: '#06b6d4', periods: 5, room: '' },
      { id: 's3', name: 'Physics', code: '', teacher: 'Mr. Khan', color: '#f59e0b', periods: 4, room: '' },
      { id: 's4', name: 'Chemistry', code: '', teacher: 'Ms. Fatima', color: '#10b981', periods: 4, room: '' },
      { id: 's5', name: 'Biology', code: '', teacher: 'Mr. Ali', color: '#ef4444', periods: 3, room: '' },
      { id: 's6', name: 'Computer Science', code: '', teacher: 'Ms. Zara', color: '#8b5cf6', periods: 3, room: '' },
      { id: 's7', name: 'Urdu', code: '', teacher: 'Mr. Hassan', color: '#f97316', periods: 3, room: '' },
      { id: 's8', name: 'Islamiat', code: '', teacher: 'Ms. Nadia', color: '#14b8a6', periods: 2, room: '' }
    ],
    schedule: {},
    undoStack: [],
    locked: false,
    currentTheme: 'classic',
    saveSlots: [],
    activeStep: 1,
    currentCell: null,
    shareMode: false
  },
  selectors: {
    welcome: document.getElementById('welcomeScreen'),
    wizard: document.getElementById('setupWizard'),
    editor: document.getElementById('timetableEditor'),
    createNewBtn: document.getElementById('createNewBtn'),
    createTimetableBtn: document.getElementById('createTimetableBtn'),
    loadTimetableBtn: document.getElementById('loadTimetableBtn'),
    loadSavedBtn: document.getElementById('loadSavedBtn'),
    savedSlotsModal: document.getElementById('savedSlotsModal'),
    savedModalClose: document.getElementById('savedModalClose'),
    toastContainer: document.getElementById('toastContainer'),
    editSettingsBtn: document.getElementById('editSettingsBtn'),
    headerTitle: document.getElementById('headerTitle'),
    headerYear: document.getElementById('headerYear'),
    headerType: document.getElementById('headerType'),
    headerLogoContainer: document.getElementById('headerLogoContainer'),
    wizardStepNumber: document.getElementById('wizardStepNumber'),
    wizardStepDescription: document.getElementById('wizardStepDescription'),
    progressTrack: document.querySelector('.progress-track'),
    wizardPrevBtn: document.getElementById('wizardPrevBtn'),
    wizardNextBtn: document.getElementById('wizardNextBtn'),
    wizardGenerateBtn: document.getElementById('wizardGenerateBtn'),
    exportBtn: document.getElementById('exportBtn'),
    exportMenu: document.getElementById('exportMenu'),
    saveBtn: document.getElementById('saveBtn'),
    themeSwitcherBtn: document.getElementById('themeSwitcherBtn'),
    printBtn: document.getElementById('printBtn'),
    autoFillBtn: document.getElementById('autoFillBtn'),
    clearAllBtn: document.getElementById('clearAllBtn'),
    undoBtn: document.getElementById('undoBtn'),
    lockToggleBtn: document.getElementById('lockToggleBtn'),
    statsAssigned: document.getElementById('statsAssigned'),
    statsFree: document.getElementById('statsFree'),
    statsCompletion: document.getElementById('statsCompletion'),
    gridDaysCount: document.getElementById('gridDaysCount'),
    gridPeriodCount: document.getElementById('gridPeriodCount'),
    savedSlotsContainer: document.getElementById('savedSlotsContainer')
  },
  init() {
    this.loadStateFromHash();
    this.loadSavedSlots();
    this.applySettingsToWizard();
    ui.init();
    subjects.init();
    timetable.init();
    exportModule.init();
    this.bindEvents();
    this.showWelcome();
    this.applyTheme('classic');
    window.setInterval(() => this.autoSave(), 30000);
    window.addEventListener('keydown', (event) => this.handleShortcuts(event));
  },
  bindEvents() {
    this.selectors.createNewBtn.addEventListener('click', () => this.startWizard());
    this.selectors.createTimetableBtn.addEventListener('click', () => this.startWizard());
    this.selectors.loadTimetableBtn.addEventListener('click', () => this.openSavedModal());
    this.selectors.loadSavedBtn.addEventListener('click', () => this.openSavedModal());
    this.selectors.savedModalClose.addEventListener('click', () => this.closeSavedModal());
    this.selectors.editSettingsBtn.addEventListener('click', () => this.openWizardFromEditor());
    this.selectors.exportBtn.addEventListener('click', () => this.toggleExportMenu());
    this.selectors.exportMenu.addEventListener('click', (event) => exportModule.handleExportClick(event));
    this.selectors.saveBtn.addEventListener('click', () => exportModule.saveToLocalStorage(0, false));
    this.selectors.themeSwitcherBtn.addEventListener('click', () => ui.toggleThemePanel());
    this.selectors.printBtn.addEventListener('click', () => exportModule.exportAsPrint());
    this.selectors.autoFillBtn.addEventListener('click', () => timetable.autoFillTimetable());
    this.selectors.clearAllBtn.addEventListener('click', () => timetable.clearAllCells());
    this.selectors.undoBtn.addEventListener('click', () => timetable.undoLastChange());
    this.selectors.lockToggleBtn.addEventListener('click', () => timetable.toggleLock());
    document.addEventListener('click', (event) => ui.handleGlobalClick(event));
    this.selectors.savedSlotsModal.addEventListener('click', (event) => {
      if (event.target === this.selectors.savedSlotsModal) {
        this.closeSavedModal();
      }
    });
    window.addEventListener('resize', () => timetable.ensureGridVisible());
  },
  showWelcome() {
    this.hideAllScreens();
    this.selectors.welcome.classList.add('section-active');
    this.selectors.welcome.style.display = 'block';
  },
  startWizard() {
    this.hideAllScreens();
    this.selectors.wizard.classList.add('section-active');
    this.selectors.wizard.style.display = 'block';
    this.state.activeStep = 1;
    ui.showWizardStep(1);
    ui.updateWizardProgress(1);
  },
  openSavedModal() {
    this.selectors.savedSlotsModal.setAttribute('aria-hidden', 'false');
    this.renderSavedSlots();
  },
  closeSavedModal() {
    this.selectors.savedSlotsModal.setAttribute('aria-hidden', 'true');
  },
  openWizardFromEditor() {
    this.startWizard();
  },
  hideAllScreens() {
    [this.selectors.welcome, this.selectors.wizard, this.selectors.editor].forEach((section) => {
      section.classList.remove('section-active');
      section.style.display = 'none';
      section.setAttribute('aria-hidden', 'true');
    });
  },
  applyTheme(themeKey) {
    document.body.classList.remove('theme-classic', 'theme-dark', 'theme-pastel', 'theme-minimal', 'theme-colorful', 'theme-print');
    document.body.classList.add(`theme-${themeKey}`);
    this.state.currentTheme = themeKey;
    ui.renderThemeOptions(themeKey);
  },
  toggleExportMenu() {
    const menu = this.selectors.exportMenu;
    menu.classList.toggle('open');
  },
  autoSave() {
    exportModule.saveToLocalStorage(0, true);
  },
  handleShortcuts(event) {
    if (event.ctrlKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      exportModule.saveToLocalStorage(0, false);
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'z') {
      event.preventDefault();
      timetable.undoLastChange();
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'p') {
      event.preventDefault();
      exportModule.exportAsPrint();
      return;
    }
    if (event.ctrlKey && event.key.toLowerCase() === 'e') {
      event.preventDefault();
      exportModule.exportAsPDF();
      return;
    }
    if (event.key === 'Escape') {
      ui.closeActiveDropdowns();
      this.closeSavedModal();
    }
  },
  showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    this.selectors.toastContainer.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3800);
  },
  loadStateFromHash() {
    const hash = window.location.hash.slice(1);
    if (!hash) {
      return;
    }
    try {
      const decoded = atob(hash);
      const payload = JSON.parse(decoded);
      if (payload.settings && payload.subjects && payload.schedule) {
        this.state.settings = payload.settings;
        this.state.subjects = payload.subjects;
        this.state.schedule = payload.schedule;
        this.state.shareMode = true;
        this.showToast('Loaded shared timetable', 'success');
        this.openEditor();
      }
    } catch (error) {
      console.error('Unable to decode share link', error);
    }
  },
  loadSavedSlots() {
    this.state.saveSlots = [];
    for (let index = 1; index <= 5; index += 1) {
      const key = `timetablepro_data_${index}`;
      const record = localStorage.getItem(key);
      if (record) {
        try {
          this.state.saveSlots.push({ slot: index, data: JSON.parse(record) });
        } catch (err) {
          console.warn('Invalid save slot', key);
        }
      }
    }
  },
  renderSavedSlots() {
    const containers = [this.selectors.savedSlotsContainer, document.getElementById('savedSlotsModalContent')];
    containers.forEach((container) => {
      if (!container) { return; }
      container.innerHTML = '';
    });
    this.loadSavedSlots();
    if (this.state.saveSlots.length === 0) {
      containers.forEach((container) => {
        if (container) {
          container.innerHTML = '<p class="muted-text">No saved timetables yet. Create a new timetable to get started.</p>';
        }
      });
      return;
    }
    this.state.saveSlots.forEach(({ slot, data }) => {
      const card = document.createElement('article');
      card.className = 'saved-card';
      card.innerHTML = `
        <div>
          <h4>${data.settings.className}</h4>
          <p>${data.settings.institutionName} · ${data.settings.academicYear}</p>
          <p>${new Date(data.lastSaved).toLocaleString()}</p>
        </div>
        <div class="saved-actions">
          <button class="button button-primary" data-load-slot="${slot}" type="button">Load</button>
          <button class="button button-tertiary" data-delete-slot="${slot}" type="button">Delete</button>
        </div>
      `;
      containers.forEach((container) => container && container.appendChild(card.cloneNode(true)));
    });
    const modalContainer = document.getElementById('savedSlotsModalContent');
    const watcher = (container) => {
      if (!container) { return; }
      container.querySelectorAll('[data-load-slot]').forEach((button) => {
        button.addEventListener('click', (event) => {
          const slot = Number(event.target.dataset.loadSlot);
          exportModule.loadFromLocalStorage(slot);
        });
      });
      container.querySelectorAll('[data-delete-slot]').forEach((button) => {
        button.addEventListener('click', (event) => {
          const slot = Number(event.target.dataset.deleteSlot);
          localStorage.removeItem(`timetablepro_data_${slot}`);
          this.showToast('Saved timetable deleted', 'success');
          this.renderSavedSlots();
        });
      });
    };
    watcher(this.selectors.savedSlotsContainer);
    watcher(modalContainer);
  },
  applySettingsToWizard() {
    document.getElementById('institutionName').value = this.state.settings.institutionName;
    document.getElementById('timetableType').value = this.state.settings.timetableType;
    document.getElementById('className').value = this.state.settings.className;
    document.getElementById('academicYear').value = this.state.settings.academicYear;
    document.getElementById('startTime').value = this.state.settings.startTime;
    document.getElementById('endTime').value = this.state.settings.endTime;
    document.getElementById('periodDuration').value = this.state.settings.periodDuration;

    document.querySelectorAll('#workingDaysContainer input[type="checkbox"]').forEach((checkbox) => {
      checkbox.checked = this.state.settings.workingDays.includes(checkbox.value);
    });

    const breakRows = Array.from(document.querySelectorAll('.break-row'));
    breakRows.forEach((row, index) => {
      const breakValue = this.state.settings.breaks[index];
      const afterInput = row.querySelector('.break-after');
      const durationInput = row.querySelector('.break-duration');
      if (breakValue) {
        afterInput.value = breakValue.after;
        durationInput.value = breakValue.duration;
      }
    });
  },
  openEditor() {
    this.hideAllScreens();
    this.selectors.editor.classList.add('section-active');
    this.selectors.editor.style.display = 'block';
    this.selectors.editor.setAttribute('aria-hidden', 'false');
    this.updateHeader();
    ui.applySettingsSummary();
    timetable.renderGrid();
    subjects.renderSummaryPanel();
  },
  updateHeader() {
    document.getElementById('headerLogoContainer').innerHTML = this.state.settings.institutionLogo ? `<img src="${this.state.settings.institutionLogo}" alt="Logo" />` : '<i class="fa-solid fa-school"></i>';
    this.selectors.headerTitle.textContent = this.state.settings.className;
    this.selectors.headerYear.textContent = this.state.settings.academicYear;
    this.selectors.headerType.textContent = `${this.state.settings.timetableType} timetable`;
  }
};

window.addEventListener('DOMContentLoaded', () => timetableApp.init());
