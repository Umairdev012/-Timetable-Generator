const subjects = {
  currentEditId: null,
  init() {
    this.bindSubjectForm();
    this.renderSubjectCards();
    ui.updateSubjectCount();
  },
  bindSubjectForm() {
    document.getElementById('addSubjectBtn').addEventListener('click', () => this.handleAddOrUpdateSubject());
    document.getElementById('clearSubjectFormBtn').addEventListener('click', () => this.clearForm());
  },
  handleAddOrUpdateSubject() {
    const nameInput = document.getElementById('subjectName');
    const codeInput = document.getElementById('subjectCode');
    const teacherInput = document.getElementById('teacherName');
    const colorInput = document.getElementById('subjectColor');
    const periodsInput = document.getElementById('periodsPerWeek');
    const roomInput = document.getElementById('subjectRoom');

    const name = nameInput.value.trim();
    const code = codeInput.value.trim();
    const teacher = teacherInput.value.trim();
    const color = colorInput.value;
    const periods = Number(periodsInput.value);
    const room = roomInput.value.trim();

    const errors = this.validateSubject({ name, color, periods });
    if (Object.keys(errors).length) {
      this.renderFieldErrors(errors);
      return;
    }
    if (this.currentEditId) {
      this.updateSubject(this.currentEditId, { name, code, teacher, color, periods, room });
    } else {
      this.addSubject({ name, code, teacher, color, periods, room });
    }
    this.clearForm();
    subjects.renderSubjectCards();
    timetable.updateSubjectCounts();
    ui.updateSubjectCount();
    timetableApp.showToast('Subject saved successfully', 'success');
  },
  validateSubject(subject) {
    const errors = {};
    if (!subject.name) {
      errors.subjectNameError = 'Subject name is required.';
    }
    if (!subject.color) {
      errors.subjectColorError = 'Choose a color.';
    } else if (!this.hasContrast(subject.color)) {
      errors.subjectColorError = 'Select a darker color for better readability.';
    }
    if (!subject.periods || subject.periods < 1 || subject.periods > 30) {
      errors.periodsPerWeekError = 'Periods per week must be 1-30.';
    }
    const duplicate = timetableApp.state.subjects.some((item) => item.name.toLowerCase() === subject.name.toLowerCase() && item.id !== this.currentEditId);
    if (duplicate) {
      errors.subjectNameError = 'Subject name must be unique.';
    }
    return errors;
  },
  hasContrast(color) {
    const hex = color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.7;
  },
  renderFieldErrors(errors) {
    document.querySelectorAll('.input-error').forEach((el) => { el.textContent = ''; });
    Object.keys(errors).forEach((key) => {
      const element = document.getElementById(key);
      if (element) {
        element.textContent = errors[key];
      }
    });
  },
  addSubject(subject) {
    const id = `s_${Date.now()}`;
    timetableApp.state.subjects.push({ id, ...subject });
  },
  updateSubject(id, subject) {
    const index = timetableApp.state.subjects.findIndex((item) => item.id === id);
    if (index > -1) {
      timetableApp.state.subjects[index] = { id, ...subject };
    }
    this.currentEditId = null;
    document.getElementById('addSubjectBtn').textContent = 'Add Subject';
  },
  clearForm() {
    this.currentEditId = null;
    document.getElementById('subjectName').value = '';
    document.getElementById('subjectCode').value = '';
    document.getElementById('teacherName').value = '';
    document.getElementById('subjectRoom').value = '';
    document.getElementById('subjectColor').value = '#4f46e5';
    document.getElementById('periodsPerWeek').value = '1';
    document.getElementById('addSubjectBtn').textContent = 'Add Subject';
    document.querySelectorAll('.input-error').forEach((el) => { el.textContent = ''; });
  },
  renderSubjectCards() {
    const container = document.getElementById('subjectCardsContainer');
    container.innerHTML = '';
    if (timetableApp.state.subjects.length === 0) {
      container.innerHTML = '<p class="muted-text">Add at least one subject to continue.</p>';
      return;
    }
    timetableApp.state.subjects.forEach((subject) => {
      const card = document.createElement('article');
      card.className = 'subject-card';
      card.innerHTML = `
        <div class="subject-card-header">
          <p class="subject-title">${subject.name}</p>
          <span class="subject-badge" style="background:${subject.color};width:18px;height:18px;border-radius:50%;display:inline-block;"></span>
        </div>
        <p class="subject-meta">${subject.teacher || 'No teacher'} · ${subject.periods} periods/week</p>
        <p class="subject-meta">${subject.code || 'No code'} · ${subject.room || 'No room'}</p>
        <div class="subject-card-actions">
          <button class="button button-secondary" type="button" data-edit-subject="${subject.id}">Edit</button>
          <button class="button button-tertiary" type="button" data-delete-subject="${subject.id}">Delete</button>
        </div>
      `;
      container.appendChild(card);
    });
    container.querySelectorAll('[data-edit-subject]').forEach((button) => {
      button.addEventListener('click', (event) => this.loadSubjectForEdit(event.target.dataset.editSubject));
    });
    container.querySelectorAll('[data-delete-subject]').forEach((button) => {
      button.addEventListener('click', (event) => this.deleteSubject(event.target.dataset.deleteSubject));
    });
  },
  loadSubjectForEdit(id) {
    const subject = timetableApp.state.subjects.find((item) => item.id === id);
    if (!subject) { return; }
    this.currentEditId = id;
    document.getElementById('subjectName').value = subject.name;
    document.getElementById('subjectCode').value = subject.code;
    document.getElementById('teacherName').value = subject.teacher;
    document.getElementById('subjectColor').value = subject.color;
    document.getElementById('periodsPerWeek').value = subject.periods;
    document.getElementById('subjectRoom').value = subject.room;
    document.getElementById('addSubjectBtn').textContent = 'Update Subject';
  },
  deleteSubject(id) {
    timetableApp.state.subjects = timetableApp.state.subjects.filter((item) => item.id !== id);
    timetableApp.showToast('Subject deleted', 'success');
    this.renderSubjectCards();
    this.renderSummaryPanel();
    timetable.updateSubjectCounts();
    ui.updateSubjectCount();
  },
  renderSummaryPanel() {
    const summaryPanel = document.getElementById('subjectSummaryPanel');
    summaryPanel.innerHTML = '';
    const counts = this.getAssignedPeriodCounts();
    timetableApp.state.subjects.forEach((subject) => {
      const assigned = counts[subject.id] || 0;
      const ratio = Math.min(100, Math.round((assigned / subject.periods) * 100));
      const status = assigned >= subject.periods ? 'success' : assigned > 0 ? 'warning' : 'danger';
      const card = document.createElement('div');
      card.className = 'subject-summary-card';
      card.innerHTML = `
        <div class="summary-top">
          <span class="subject-dot" style="background:${subject.color};"></span>
          <div>
            <strong>${subject.name}</strong>
            <p class="summary-text-small">${assigned}/${subject.periods} periods assigned</p>
          </div>
        </div>
        <div class="progress-line"><span style="width:${ratio}%; background:${status === 'success' ? '#16a34a' : status === 'warning' ? '#f59e0b' : '#ef4444'}"></span></div>
        <button class="button button-secondary" type="button" data-highlight-subject="${subject.id}">Highlight</button>
      `;
      summaryPanel.appendChild(card);
    });
    summaryPanel.querySelectorAll('[data-highlight-subject]').forEach((button) => {
      button.addEventListener('click', (event) => {
        const id = event.target.dataset.highlightSubject;
        this.highlightSubject(id);
      });
    });
  },
  getAssignedPeriodCounts() {
    const counts = {};
    Object.values(timetableApp.state.schedule).forEach((entry) => {
      counts[entry.subjectId] = (counts[entry.subjectId] || 0) + 1;
    });
    return counts;
  },
  highlightSubject(subjectId) {
    document.querySelectorAll('.timetable-grid td').forEach((cell) => {
      if (cell.dataset.cellKey && timetableApp.state.schedule[cell.dataset.cellKey]?.subjectId === subjectId) {
        cell.classList.add('highlighted');
      } else {
        cell.classList.remove('highlighted');
      }
    });
  },
  getSubjectList() {
    return timetableApp.state.subjects;
  },
  getSubjectById(id) {
    return timetableApp.state.subjects.find((subject) => subject.id === id);
  }
};
