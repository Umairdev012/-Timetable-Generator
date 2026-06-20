const timetable = {
  editableCells: [],
  selectedThemeSubject: null,
  init() {
    this.restoreSavedSchedule();
    document.addEventListener('keydown', (event) => this.handleArrowNavigation(event));
  },
  restoreSavedSchedule() {
    const raw = localStorage.getItem('timetablepro_settings');
    if (!raw) {
      return;
    }
    try {
      const payload = JSON.parse(raw);
      if (payload.settings) {
        timetableApp.state.settings = payload.settings;
      }
      if (payload.subjects) {
        timetableApp.state.subjects = payload.subjects;
      }
      if (payload.schedule) {
        timetableApp.state.schedule = payload.schedule;
      }
    } catch (error) {
      console.warn('Restore failed', error);
    }
  },
  renderGrid() {
    const { settings } = timetableApp.state;
    const days = settings.workingDays;
    const { slots, totalPeriods } = this.calculateTimeSlots();
    this.editableCells = [];
    timetableApp.state.schedule = timetableApp.state.schedule || {};
    const table = document.getElementById('timetableGrid');
    table.innerHTML = '';

    const headerRow = document.createElement('tr');
    headerRow.innerHTML = `<th>Time</th>${days.map((day) => `<th>${day}</th>`).join('')}`;
    table.appendChild(headerRow);

    slots.forEach((slot, index) => {
      const row = document.createElement('tr');
      const timeCell = document.createElement('th');
      timeCell.className = 'time-cell';
      timeCell.textContent = slot.label;
      row.appendChild(timeCell);

      days.forEach((day) => {
        const cell = document.createElement('td');
        if (slot.type === 'break') {
          cell.className = 'break-cell';
          cell.setAttribute('data-break', 'true');
          cell.textContent = `${slot.label} — ${slot.duration} min`;
          row.appendChild(cell);
          return;
        }
        const cellKey = `${day}_${index}`;
        const existing = timetableApp.state.schedule[cellKey];
        cell.className = 'period-cell';
        cell.dataset.cellKey = cellKey;
        cell.dataset.slotIndex = index;
        cell.dataset.day = day;
        cell.dataset.period = slot.number || '';
        cell.tabIndex = 0;

        if (existing) {
          const subject = subjects.getSubjectById(existing.subjectId);
          if (subject) {
            cell.innerHTML = this.createCellContent(subject, slot.number);
            cell.style.backgroundColor = this.applyCellColor(subject.color);
            cell.style.borderLeft = `6px solid ${subject.color}`;
          }
        }
        cell.addEventListener('click', (event) => this.handleCellClick(event, cell, slot));
        this.editableCells.push(cell);
        row.appendChild(cell);
      });
      table.appendChild(row);
    });
    this.updateStats();
    document.getElementById('gridDaysCount').textContent = `${days.length}`;
    document.getElementById('gridPeriodCount').textContent = `${totalPeriods}`;
    this.ensureGridVisible();
  },
  calculateTimeSlots() {
    const settings = timetableApp.state.settings;
    const start = this.parseTime(settings.startTime);
    const end = this.parseTime(settings.endTime);
    const duration = Number(settings.periodDuration);
    const slots = [];
    let current = start;
    let periodCount = 0;
    const breaks = [...settings.breaks].sort((a, b) => a.after - b.after);
    while (current + duration <= end && periodCount < 30) {
      periodCount += 1;
      const nextTime = current + duration;
      slots.push({ type: 'period', number: periodCount, label: `${this.formatTime(current)} - ${this.formatTime(nextTime)}` });
      const matchingBreak = breaks.find((item) => item.after === periodCount);
      if (matchingBreak) {
        current = nextTime;
        slots.push({ type: 'break', label: matchingBreak.type, duration: Number(matchingBreak.duration) });
        current += Number(matchingBreak.duration);
      } else {
        current = nextTime;
      }
    }
    return { slots, totalPeriods: periodCount };
  },
  parseTime(value) {
    const [hours, minutes] = value.split(':').map(Number);
    return hours * 60 + minutes;
  },
  formatTime(minutes) {
    const hour = Math.floor(minutes / 60);
    const minute = minutes % 60;
    const suffix = hour >= 12 ? 'PM' : 'AM';
    const hour12 = ((hour + 11) % 12) + 1;
    return `${hour12.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} ${suffix}`;
  },
  handleCellClick(event, cell, slot) {
    if (timetableApp.state.locked || slot.type === 'break') {
      return;
    }
    timetableApp.state.currentCell = cell;
    ui.openCellPicker(cell, slot);
  },
  createCellContent(subject, periodNumber) {
    return `
      <div class="period-label">P${periodNumber}</div>
      <h4 class="period-title">${subject.name}</h4>
      <p class="period-meta">${subject.teacher || 'No teacher'}</p>
    `;
  },
  applyCellColor(color) {
    return `${color}22`;
  },
  assignSubjectToCell(subjectId, cellKey) {
    this.pushUndoState();
    timetableApp.state.schedule[cellKey] = { subjectId, assignedAt: Date.now() };
    this.renderGrid();
    subjects.renderSummaryPanel();
    this.updateStats();
    timetableApp.showToast('Subject assigned', 'success');
  },
  clearCell(cellKey) {
    this.pushUndoState();
    delete timetableApp.state.schedule[cellKey];
    this.renderGrid();
    subjects.renderSummaryPanel();
    this.updateStats();
    timetableApp.showToast('Cell cleared', 'success');
  },
  pushUndoState() {
    const snapshot = JSON.stringify(timetableApp.state.schedule);
    timetableApp.state.undoStack.push(snapshot);
    if (timetableApp.state.undoStack.length > 20) {
      timetableApp.state.undoStack.shift();
    }
  },
  undoLastChange() {
    const stack = timetableApp.state.undoStack;
    if (stack.length === 0) {
      timetableApp.showToast('Nothing to undo', 'warning');
      return;
    }
    stack.pop();
    const last = stack[stack.length - 1] || '{}';
    timetableApp.state.schedule = JSON.parse(last);
    this.renderGrid();
    subjects.renderSummaryPanel();
    this.updateStats();
    timetableApp.showToast('Undo completed', 'success');
  },
  autoFillTimetable() {
    if (timetableApp.state.locked) {
      timetableApp.showToast('Timetable is locked', 'warning');
      return;
    }
    const settings = timetableApp.state.settings;
    const { slots } = this.calculateTimeSlots();
    const days = settings.workingDays;
    const assignableSlots = [];
    slots.forEach((slot, index) => {
      if (slot.type === 'period') {
        days.forEach((day) => assignableSlots.push(`${day}_${index}`));
      }
    });
    const subjectQueue = [];
    timetableApp.state.subjects.forEach((subject) => {
      for (let i = 0; i < subject.periods; i += 1) {
        subjectQueue.push(subject.id);
      }
    });
    const shuffled = this.shuffleArray(subjectQueue);
    const schedule = {};
    assignableSlots.forEach((slotKey, index) => {
      if (index < shuffled.length) {
        schedule[slotKey] = { subjectId: shuffled[index], assignedAt: Date.now() };
      }
    });
    this.pushUndoState();
    timetableApp.state.schedule = schedule;
    this.renderGrid();
    subjects.renderSummaryPanel();
    this.updateStats();
    timetableApp.showToast('Auto-fill complete', 'success');
  },
  shuffleArray(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  },
  clearAllCells() {
    if (timetableApp.state.locked) {
      timetableApp.showToast('Timetable is locked', 'warning');
      return;
    }
    this.pushUndoState();
    timetableApp.state.schedule = {};
    this.renderGrid();
    subjects.renderSummaryPanel();
    this.updateStats();
    timetableApp.showToast('All cells cleared', 'success');
  },
  toggleLock() {
    timetableApp.state.locked = !timetableApp.state.locked;
    this.updateLockButton();
    timetableApp.showToast(timetableApp.state.locked ? 'Timetable locked' : 'Timetable unlocked', 'success');
  },
  updateLockButton() {
    this.selectors = this.selectors || timetableApp.selectors;
    this.selectors.lockToggleBtn.textContent = timetableApp.state.locked ? 'Unlock Timetable' : 'Lock Timetable';
  },
  updateSubjectCounts() {
    subjects.renderSummaryPanel();
    this.updateStats();
  },
  updateStats() {
    const assignedCount = Object.keys(timetableApp.state.schedule).length;
    const total = this.calculateTimeSlots().slots.filter((slot) => slot.type === 'period').length * timetableApp.state.settings.workingDays.length;
    const free = total - assignedCount;
    const completion = total > 0 ? Math.round((assignedCount / total) * 100) : 0;
    document.getElementById('statsAssigned').textContent = assignedCount;
    document.getElementById('statsFree').textContent = free;
    document.getElementById('statsCompletion').textContent = `${completion}%`;
  },
  handleArrowNavigation(event) {
    if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
      return;
    }
    const activeElement = document.activeElement;
    if (activeElement && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(activeElement.tagName)) {
      return;
    }
    const cells = Array.from(document.querySelectorAll('.timetable-grid .period-cell'));
    if (!cells.length) {
      return;
    }
    let currentIndex = cells.findIndex((cell) => cell === timetableApp.state.currentCell);
    if (currentIndex === -1) {
      currentIndex = 0;
    }
    const columns = timetableApp.state.settings.workingDays.length;
    let nextIndex = currentIndex;
    if (event.key === 'ArrowLeft') {
      nextIndex = Math.max(0, currentIndex - 1);
    }
    if (event.key === 'ArrowRight') {
      nextIndex = Math.min(cells.length - 1, currentIndex + 1);
    }
    if (event.key === 'ArrowUp') {
      nextIndex = Math.max(0, currentIndex - columns);
    }
    if (event.key === 'ArrowDown') {
      nextIndex = Math.min(cells.length - 1, currentIndex + columns);
    }
    const nextCell = cells[nextIndex];
    if (nextCell) {
      timetableApp.state.currentCell = nextCell;
      nextCell.focus();
    }
    event.preventDefault();
  },
  ensureGridVisible() {
    const wrapper = document.getElementById('timetableWrapper');
    wrapper.scrollLeft = 0;
  }
};
