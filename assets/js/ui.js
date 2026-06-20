const ui = {
  init() {
    this.bindWizardNavigation();
    this.bindTimePreview();
    this.bindWorkingDays();
    this.bindBreakSettings();
    this.bindThemeOptions();
    this.applySettingsSummary();
    subjects.renderSubjectCards();
    this.renderThemeOptions('classic');
  },
  updateSubjectCount() {
    const count = timetableApp.state.subjects.length;
    const element = document.getElementById('reviewSubjectsCount');
    if (element) {
      element.textContent = count;
    }
  },
  bindWizardNavigation() {
    document.getElementById('wizardNextBtn').addEventListener('click', () => this.handleWizardNext());
    document.getElementById('wizardPrevBtn').addEventListener('click', () => this.handleWizardPrev());
    document.getElementById('wizardGenerateBtn').addEventListener('click', () => this.handleWizardGenerate());
  },
  bindTimePreview() {
    ['startTime', 'endTime', 'periodDuration'].forEach((field) => {
      document.getElementById(field).addEventListener('input', () => this.updateTimePreview());
    });
    document.querySelectorAll('.break-after, .break-duration').forEach((element) => {
      element.addEventListener('input', () => this.updateTimePreview());
    });
    this.updateTimePreview();
  },
  bindWorkingDays() {
    document.querySelectorAll('#workingDaysContainer input[type="checkbox"]').forEach((checkbox) => {
      checkbox.addEventListener('change', () => {
        const selected = Array.from(document.querySelectorAll('#workingDaysContainer input[type="checkbox"]:checked')).map((item) => item.value);
        if (selected.length === 0) {
          checkbox.checked = true;
          timetableApp.showToast('Select at least one working day', 'warning');
          return;
        }
      });
    });
  },
  bindBreakSettings() {
    document.getElementById('addBreakBtn').addEventListener('click', () => this.addBreakRow());
    document.querySelectorAll('[data-remove-break]').forEach((button) => {
      button.addEventListener('click', (event) => this.removeBreakRow(event.target.dataset.removeBreak));
    });
  },
  bindThemeOptions() {
    const themeList = document.getElementById('themeList');
    const themes = ['classic', 'dark', 'pastel', 'minimal', 'colorful', 'print'];
    themeList.innerHTML = themes.map((theme) => `
      <button class="theme-option theme-${theme}" type="button" data-theme="${theme}">
        <span class="theme-preview"></span>
        <span class="theme-label">
          ${theme.replace(/(^\w|\s\w)/g, (m) => m.toUpperCase())}
          ${theme === 'classic' ? '<i class="fa-solid fa-check"></i>' : '<i class="fa-solid fa-check" style="display:none"></i>'}
        </span>
      </button>
    `).join('');
    themeList.querySelectorAll('[data-theme]').forEach((button) => {
      button.addEventListener('click', (event) => {
        const themeKey = event.currentTarget.dataset.theme;
        timetableApp.applyTheme(themeKey);
      });
    });
  },
  handleWizardNext() {
    const currentStep = timetableApp.state.activeStep;
    if (!this.validateStep(currentStep)) {
      return;
    }
    if (currentStep === 3 && timetableApp.state.subjects.length === 0) {
      timetableApp.showToast('Add at least one subject before proceeding', 'danger');
      return;
    }
    this.saveWizardInput(currentStep);
    if (currentStep === 4) {
      return;
    }
    const nextStep = currentStep + 1;
    timetableApp.state.activeStep = nextStep;
    this.showWizardStep(nextStep);
    this.updateWizardProgress(nextStep);
  },
  handleWizardPrev() {
    const currentStep = timetableApp.state.activeStep;
    if (currentStep === 1) {
      timetableApp.showWelcome();
      return;
    }
    const prevStep = currentStep - 1;
    timetableApp.state.activeStep = prevStep;
    this.showWizardStep(prevStep);
    this.updateWizardProgress(prevStep);
  },
  handleWizardGenerate() {
    if (!this.validateStep(4)) {
      return;
    }
    this.saveWizardInput(4);
    timetableApp.openEditor();
    exportModule.saveToLocalStorage(0, true);
  },
  showWizardStep(step) {
    document.querySelectorAll('.wizard-step').forEach((el) => {
      el.hidden = Number(el.dataset.step) !== step;
    });
    document.getElementById('wizardStepNumber').textContent = step;
    const descriptions = ['Enter the basic timetable details.', 'Configure the daily schedule and breaks.', 'Add subjects and teacher assignments.', 'Review your configuration before generating.'];
    document.getElementById('wizardStepDescription').textContent = descriptions[step - 1];
    document.getElementById('wizardPrevBtn').style.display = step === 1 ? 'none' : 'inline-flex';
    document.getElementById('wizardNextBtn').style.display = step === 4 ? 'none' : 'inline-flex';
    document.getElementById('wizardGenerateBtn').style.display = step === 4 ? 'inline-flex' : 'none';
  },
  updateWizardProgress(step) {
    const percent = ((step - 1) / 3) * 100;
    document.querySelector('.progress-track').style.width = `${percent}%`;
  },
  validateStep(step) {
    let valid = true;
    document.querySelectorAll('.input-error').forEach((el) => { el.textContent = ''; });
    if (step === 1) {
      const institutionName = document.getElementById('institutionName').value.trim();
      const className = document.getElementById('className').value.trim();
      const academicYear = document.getElementById('academicYear').value.trim();
      const selectedDays = Array.from(document.querySelectorAll('#workingDaysContainer input[type="checkbox"]:checked')).map((input) => input.value);
      if (!institutionName) {
        document.getElementById('institutionNameError').textContent = 'Institution name is required.';
        valid = false;
      }
      if (!className) {
        document.getElementById('classNameError').textContent = 'Class or section is required.';
        valid = false;
      }
      if (!academicYear) {
        document.getElementById('academicYearError').textContent = 'Academic year is required.';
        valid = false;
      }
      if (selectedDays.length === 0) {
        document.getElementById('workingDaysError').textContent = 'Select at least one working day.';
        valid = false;
      }
    }
    if (step === 2) {
      const startTime = document.getElementById('startTime').value;
      const endTime = document.getElementById('endTime').value;
      const duration = Number(document.getElementById('periodDuration').value);
      const startMinutes = this.parseTime(startTime);
      const endMinutes = this.parseTime(endTime);
      if (!startTime) {
        document.getElementById('startTimeError').textContent = 'Start time is required.';
        valid = false;
      }
      if (!endTime) {
        document.getElementById('endTimeError').textContent = 'End time is required.';
        valid = false;
      }
      if (startMinutes >= endMinutes) {
        document.getElementById('endTimeError').textContent = 'End time must be after start time.';
        valid = false;
      }
      if (duration < 30) {
        document.getElementById('periodDurationError').textContent = 'Select a valid period duration.';
        valid = false;
      }
      const timeDiff = endMinutes - startMinutes;
      if (duration > timeDiff) {
        document.getElementById('periodDurationError').textContent = 'Period duration exceeds the available schedule.';
        valid = false;
      }
    }
    if (step === 3) {
      if (timetableApp.state.subjects.length === 0) {
        timetableApp.showToast('Add at least one subject.', 'danger');
        valid = false;
      }
    }
    if (step === 4) {
      this.updateReviewPanel();
    }
    return valid;
  },
  parseTime(value) {
    if (!value) {
      return 0;
    }
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  },
  saveWizardInput(step) {
    const settings = timetableApp.state.settings;
    if (step === 1) {
      settings.institutionName = document.getElementById('institutionName').value.trim();
      settings.timetableType = document.getElementById('timetableType').value;
      settings.className = document.getElementById('className').value.trim();
      settings.academicYear = document.getElementById('academicYear').value.trim();
      settings.workingDays = Array.from(document.querySelectorAll('#workingDaysContainer input[type="checkbox"]:checked')).map((input) => input.value);
    }
    if (step === 2) {
      settings.startTime = document.getElementById('startTime').value;
      settings.endTime = document.getElementById('endTime').value;
      settings.periodDuration = Number(document.getElementById('periodDuration').value);
      const breaks = [];
      document.querySelectorAll('.break-row').forEach((row) => {
        const type = row.querySelector('h4').textContent;
        const after = Number(row.querySelector('.break-after').value);
        const duration = Number(row.querySelector('.break-duration').value);
        if (after > 0 && duration > 0) {
          breaks.push({ type, after, duration });
        }
      });
      settings.breaks = breaks;
      this.updateTimePreview();
    }
    if (step === 4) {
      timetableApp.openEditor();
    }
  },
  updateTimePreview() {
    const previewList = document.getElementById('timePreviewList');
    previewList.innerHTML = '';
    const startTime = document.getElementById('startTime').value || timetableApp.state.settings.startTime;
    const endTime = document.getElementById('endTime').value || timetableApp.state.settings.endTime;
    const duration = Number(document.getElementById('periodDuration').value || timetableApp.state.settings.periodDuration);
    const startMinutes = this.parseTime(startTime);
    const endMinutes = this.parseTime(endTime);
    if (startMinutes >= endMinutes) {
      previewList.innerHTML = '<li class="error-text">Start time must be before end time.</li>';
      document.getElementById('totalPeriodsOutput').textContent = '0';
      return;
    }
    let current = startMinutes;
    let periodNumber = 0;
    const breakRows = document.querySelectorAll('.break-row');
    const breaks = Array.from(breakRows).map((row) => ({
      type: row.querySelector('h4').textContent,
      after: Number(row.querySelector('.break-after').value),
      duration: Number(row.querySelector('.break-duration').value)
    })).sort((a, b) => a.after - b.after);
    while (current + duration <= endMinutes && periodNumber < 30) {
      periodNumber += 1;
      const next = current + duration;
      const item = document.createElement('li');
      item.textContent = `Period ${periodNumber}: ${this.formatTime(current)} - ${this.formatTime(next)}`;
      previewList.appendChild(item);
      const matchedBreak = breaks.find((b) => b.after === periodNumber);
      if (matchedBreak) {
        const breakItem = document.createElement('li');
        breakItem.textContent = `${matchedBreak.type}: ${matchedBreak.duration} min`;
        breakItem.style.fontStyle = 'italic';
        previewList.appendChild(breakItem);
        current = next + matchedBreak.duration;
      } else {
        current = next;
      }
    }
    document.getElementById('totalPeriodsOutput').textContent = periodNumber;
  },
  formatTime(totalMinutes) {
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const suffix = hours >= 12 ? 'PM' : 'AM';
    const hour12 = ((hours + 11) % 12) + 1;
    return `${hour12.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${suffix}`;
  },
  addBreakRow() {
    const container = document.getElementById('breakSettingsContainer');
    const index = container.querySelectorAll('.break-row').length;
    const row = document.createElement('div');
    row.className = 'break-row';
    row.dataset.breakIndex = index;
    row.innerHTML = `
      <div class="break-row-header">
        <h4>Break</h4>
        <button class="button button-tertiary" type="button" data-remove-break="${index}">Remove</button>
      </div>
      <label>After period<input type="number" min="1" class="break-after" data-break-index="${index}" value="1" /></label>
      <label>Duration (mins)<input type="number" min="5" max="120" class="break-duration" data-break-index="${index}" value="15" /></label>
    `;
    container.appendChild(row);
    row.querySelector('[data-remove-break]').addEventListener('click', () => this.removeBreakRow(index));
    row.querySelector('.break-after').addEventListener('input', () => this.updateTimePreview());
    row.querySelector('.break-duration').addEventListener('input', () => this.updateTimePreview());
    this.updateTimePreview();
  },
  removeBreakRow(index) {
    const row = document.querySelector(`.break-row[data-break-index="${index}"]`);
    if (row) {
      row.remove();
      this.updateTimePreview();
    }
  },
  updateReviewPanel() {
    document.getElementById('reviewInstitution').textContent = timetableApp.state.settings.institutionName;
    document.getElementById('reviewClass').textContent = timetableApp.state.settings.className;
    document.getElementById('reviewYear').textContent = timetableApp.state.settings.academicYear;
    document.getElementById('reviewDays').textContent = timetableApp.state.settings.workingDays.join(', ');
    document.getElementById('reviewPeriodCount').textContent = `${this.calculateTimeSlots().slots.filter((slot) => slot.type === 'period').length} periods/day`;
    document.getElementById('reviewSubjectsCount').textContent = timetableApp.state.subjects.length;
    const list = document.getElementById('reviewSubjectList');
    list.innerHTML = timetableApp.state.subjects.map((subject) => `
      <div class="subject-summary-card" style="border-color:${subject.color};">
        <p><strong>${subject.name}</strong> — ${subject.periods} periods/week</p>
      </div>
    `).join('');
  },
  calculateTimeSlots() {
    const settings = timetableApp.state.settings;
    const start = this.parseTime(settings.startTime);
    const end = this.parseTime(settings.endTime);
    const duration = settings.periodDuration;
    const slots = [];
    let current = start;
    let number = 0;
    const breaks = [...settings.breaks].sort((a, b) => a.after - b.after);
    while (current + duration <= end && number < 30) {
      number += 1;
      const next = current + duration;
      slots.push({ type: 'period', number, label: `${this.formatTime(current)} - ${this.formatTime(next)}` });
      const matched = breaks.find((item) => item.after === number);
      if (matched) {
        current = next + matched.duration;
        slots.push({ type: 'break', label: matched.type, duration: matched.duration });
      } else {
        current = next;
      }
    }
    return { slots, totalPeriods: number };
  },
  parseTime(value) {
    const [hours = 0, minutes = 0] = value.split(':').map(Number);
    return hours * 60 + minutes;
  },
  openCellPicker(cell, slot) {
    const picker = document.getElementById('cellPicker');
    const optionsContainer = document.getElementById('cellSubjectOptions');
    if (!picker || !optionsContainer) {
      return;
    }
    optionsContainer.innerHTML = timetableApp.state.subjects.map((subject) => `
      <div class="popover-item" data-subject-id="${subject.id}">
        <span>${subject.name}</span>
        <span style="color:${subject.color};">${subject.teacher || ''}</span>
      </div>
    `).join('');
    optionsContainer.querySelectorAll('[data-subject-id]').forEach((item) => {
      item.addEventListener('click', (event) => {
        const subjectId = event.currentTarget.dataset.subjectId;
        this.assignSelectedSubject(subjectId);
        this.closePicker();
      });
    });
    const clearButton = document.getElementById('clearCellBtn');
    clearButton.onclick = () => {
      this.clearSelectedCell();
      this.closePicker();
    };
    const rect = cell.getBoundingClientRect();
    picker.style.top = `${rect.top + window.scrollY + rect.height + 12}px`;
    picker.style.left = `${rect.left + window.scrollX}px`;
    picker.hidden = false;
  },
  closePicker() {
    const picker = document.getElementById('cellPicker');
    if (picker) {
      picker.hidden = true;
    }
  },
  assignSelectedSubject(subjectId) {
    const cell = timetableApp.state.currentCell;
    if (!cell) {
      return;
    }
    const cellKey = cell.dataset.cellKey;
    timetable.assignSubjectToCell(subjectId, cellKey);
  },
  clearSelectedCell() {
    const cell = timetableApp.state.currentCell;
    if (!cell) {
      return;
    }
    timetable.clearCell(cell.dataset.cellKey);
  },
  handleGlobalClick(event) {
    const picker = document.getElementById('cellPicker');
    if (!picker) {
      return;
    }
    if (picker.contains(event.target) || event.target.closest('.period-cell')) {
      return;
    }
    this.closePicker();
  },
  renderThemeOptions(activeTheme) {
    document.querySelectorAll('#themeList [data-theme]').forEach((button) => {
      button.classList.toggle('active', button.dataset.theme === activeTheme);
      const check = button.querySelector('i');
      if (check) {
        check.style.display = button.dataset.theme === activeTheme ? 'inline-block' : 'none';
      }
    });
  },
  toggleThemePanel() {
    const themeList = document.getElementById('themeList');
    themeList.classList.toggle('visible');
  },
  applySettingsSummary() {
    timetableApp.updateHeader();
  },
  closeActiveDropdowns() {
    this.closePicker();
    if (timetableApp.selectors.exportMenu.classList.contains('open')) {
      timetableApp.selectors.exportMenu.classList.remove('open');
    }
  }
};
