'use strict';
const byId = id => document.getElementById(id);
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, onClick, name, style='light') {
  const node = element('button', text);
  node.type = 'button';
  node.className = style;
  node.onclick = onClick;
  if (name) node.setAttribute('aria-label', name);
  return node;
}
const statusMessage = text => {byId('status').textContent = text;};
const newId = () => self.crypto.randomUUID();
function store(key, initial, valid) {
  let usable = true;
  let data = initial;
  function temporary() {
    usable = false;
    byId('storage').textContent = 'Storage is unavailable. Changes will last only until you close or refresh this page.';
  }
  try {
    const saved = localStorage.getItem(key);
    if (saved !== null) {
      const parsed = JSON.parse(saved);
      if (!valid(parsed)) throw Error('Unexpected data');
      data = parsed;
    }
  } catch {temporary();}
  return {
    data, save() {
      if (usable) {
        try {localStorage.setItem(key, JSON.stringify(data));}
        catch {temporary();}
      }
    }
  };
}
function valueOf(field) {
  field.oninput = () => field.setCustomValidity('');
  const value = field.value.trim();
  if (!value) {
    field.setCustomValidity('Please enter some text.');
    field.reportValidity();
  }
  return value;
}
function startTasks() {
  const db = store('gerald-portfolio.todo.v1', {
    current:'today', lists:[{id:'today',name:'Today',items:[]}]
  }, state => state.lists.some(l => l.id === 'today') &&
    state.lists.every(l => typeof l.name === 'string' && Array.isArray(l.items) &&
      l.items.every(t => typeof t.text === 'string' && typeof t.done === 'boolean')));
  const state = db.data;
  const current = () => state.lists.find(l => l.id === state.current) || state.lists[0];
  let view = 'all';
  function commit(message) {
    db.save();
    render();
    statusMessage(message);
  }
  function edit(item, row) {
    const form = element('form'), field = element('input'), save = element('button','Save');
    field.setAttribute('aria-label','Edit task');
    field.maxLength = 240;
    field.required = true;
    field.value = item.text;
    form.onsubmit = event => {
      event.preventDefault();
      const text = valueOf(field);
      if (!text) return;
      item.text = text;
      commit('Task updated.');
    };
    form.append(field, save, button('Cancel', render));
    row.replaceChildren(form);
    field.focus();
    field.select();
  }
  function render() {
    const list = current();
    byId('lists').replaceChildren(...state.lists.map(l => {
      const pick = button(l.name, () => {
        state.current = l.id;
        view = 'all';
        commit('');
      },l.name,'');
      pick.setAttribute('aria-pressed',String(l === list));
      pick.append(element('span',l.items.filter(t => !t.done).length));
      return pick;
    }));
    byId('listTitle').textContent = list.name;
    byId('removeList').hidden = list.id === 'today';
    const done = list.items.filter(t => t.done).length;
    byId('progress').textContent = done + ' of ' + list.items.length + ' done';
    byId('bar').style.width = (done / (list.items.length || 1) * 100) + '%';
    byId('clear').hidden = !done;
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.setAttribute('aria-pressed',String(btn.dataset.view === view));
    });
    const tasks = list.items.filter(t => view === 'all' || t.done === (view === 'done'));
    byId('empty').hidden = Boolean(tasks.length);
    byId('empty').textContent = !list.items.length ? 'Add your first task above.' :
      (view === 'open' ? 'All tasks are complete.' : 'No completed tasks yet.');
    byId('tasks').replaceChildren(...tasks.map(item => {
      const row = element('li'), label = element('label'), checkbox = element('input');
      checkbox.type = 'checkbox';
      checkbox.checked = item.done;
      checkbox.dataset.task = item.id;
      checkbox.onchange = () => {
        item.done = checkbox.checked;
        commit(item.done ? 'Task completed.' : 'Task reopened.');
        const next = Array.from(document.querySelectorAll('[data-task]')).find(c => c.dataset.task === item.id);
        (next || byId('task')).focus({preventScroll:true});
      };
      label.append(checkbox,element('span',item.text));
      row.append(label,button('Edit',() => edit(item,row),'Edit '+item.text),
        button('Delete',() => {
          list.items = list.items.filter(t => t !== item);
          commit('Task removed.');
        },'Delete '+item.text,'light danger'));
      return row;
    }));
  }
  byId('newList').onsubmit = e => {
    e.preventDefault();
    const input = byId('listName'), name = valueOf(input);
    if (!name) return;
    if (state.lists.some(l => l.name.toLowerCase() === name.toLowerCase())) {
      input.setCustomValidity('This list already exists.');
      input.reportValidity();
      return;
    }
    const id = newId();
    state.lists.push({id,name,items:[]});
    state.current = id;
    view = 'all';
    input.value = '';
    commit('List created.');
    byId('task').focus();
  };
  byId('addTask').onsubmit = e => {
    e.preventDefault();
    const input = byId('task'), text = valueOf(input);
    if (!text) return;
    current().items.push({id:newId(),text,done:false});
    input.value = '';
    view = 'all';
    commit('Task added.');
    input.focus();
  };
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
    view = b.dataset.view;
    render();
  });
  byId('clear').onclick = () => {
    if (!confirm('Clear the completed tasks in this list?')) return;
    const list = current();
    list.items = list.items.filter(t => !t.done);
    commit('Completed tasks removed.');
  };
  byId('removeList').onclick = () => {
    const list = current();
    if (list.id === 'today' || !confirm('Delete “' + list.name + '” and its tasks?')) return;
    state.lists = state.lists.filter(l => l !== list);
    state.current = 'today';
    view = 'all';
    commit('List deleted.');
  };
  render();
}
function startNotes() {
  const db = store('gerald-portfolio.notes.v1', [], data => Array.isArray(data) &&
    data.every(n => typeof n.title === 'string' && typeof n.body === 'string'));
  const notes = db.data;
  let editing = null;
  function setEditor(note) {
    editing = note;
    byId('editorTitle').textContent = note ? 'Edit note' : 'New note';
    byId('title').value = note ? note.title : '';
    byId('body').value = note ? note.body : '';
    byId('title').setCustomValidity('');
    byId('body').setCustomValidity('');
    byId('save').textContent = note ? 'Save changes' : 'Add note';
    byId('cancel').hidden = !note;
    if (note) byId('title').focus();
  }
  function render() {
    const query = byId('find').value.trim().toLowerCase();
    const filtered = notes.filter(n => (n.title+' '+n.body).toLowerCase().includes(query));
    byId('board').replaceChildren(...filtered.map(n => {
      const card = element('article'), actions = element('div');
      actions.className = 'actions';
      actions.append(button('Edit',() => setEditor(n),'Edit '+n.title),
        button('Delete',() => {
          if (!confirm('Delete “'+n.title+'”?')) return;
          if (editing === n) setEditor(null);
          notes.splice(notes.indexOf(n),1);
          db.save();
          render();
          statusMessage('Note deleted.');
        },'Delete '+n.title,'light danger'));
      card.append(element('h3',n.title), element('p',n.body), actions);
      return card;
    }));
    byId('empty').hidden = filtered.length > 0;
    byId('empty').textContent = notes.length ? 'No matching notes.' : 'Use the form to add your first note.';
    byId('count').textContent = filtered.length + (filtered.length === 1 ? ' note' : ' notes');
  }
  byId('cancel').onclick = () => setEditor(null);
  byId('find').oninput = render;
  byId('editor').onsubmit = e => {
    e.preventDefault();
    const title = valueOf(byId('title'));
    if (!title) return;
    const body = valueOf(byId('body'));
    if (!body) return;
    if (editing) notes.splice(notes.indexOf(editing),1);
    notes.unshift({title,body});
    db.save();
    byId('find').value = '';
    statusMessage(editing ? 'Note updated.' : 'Note added.');
    setEditor(null);
    render();
  };
  render();
}
if (document.body.classList.contains('todo')) startTasks();
else startNotes();
