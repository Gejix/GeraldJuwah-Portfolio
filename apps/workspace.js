'use strict';
const byId = id => document.getElementById(id);
function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}
function button(text, onClick, name) {
  const node = element('button', text);
  node.type = 'button';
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
  // Only seed the original example list for a browser without saved data.
  const examples = ['Welcome to your todolist!', '<-- Hit this to delete an item.',
    'Hit the + button to add an item', 'Buy car'];
  const db = store('gerald-portfolio.todo.v1', {
    current:'today', lists:[{id:'today', name:'Today',
      items:examples.map((text,i) => ({id:'sample-'+i, text, done:false}))}]
  }, state => state.lists.some(l => l.id === 'today') &&
    state.lists.every(l => typeof l.name === 'string' && Array.isArray(l.items) &&
      l.items.every(t => typeof t.text === 'string' && typeof t.done === 'boolean')));
  const state = db.data;
  const current = () => state.lists.find(l => l.id === state.current) || state.lists[0];
  const title = byId('listTitle'), options = byId('options'), undo = byId('undo');
  let view = 'open';
  let timer;
  function showOptions(show) {
    options.hidden = !show;
    title.setAttribute('aria-expanded',String(show));
  }
  title.onclick = () => showOptions(options.hidden);
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !options.hidden) {
      showOptions(false);
      title.focus();
    }
  });
  function commit(message) {
    undo.hidden = true;
    db.save();
    render();
    statusMessage(message);
  }
  function switchList(id, message) {
    state.current = id;
    view = 'open';
    showOptions(false);
    commit(message);
    byId('task').focus({preventScroll:true});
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
    function remove() {
      const list = current();
      list.items = list.items.filter(t => t !== item);
      commit('Task deleted.');
    }
    form.onkeydown = e => {if (e.key === 'Escape') render();};
    form.append(field,save,button('Cancel',render),button('Delete',remove));
    row.replaceChildren(form);
    field.focus();
    field.select();
  }
  function render() {
    const list = current();
    byId('lists').replaceChildren(...state.lists.map(l => {
      const pick = button(l.name, () => switchList(l.id, 'Showing '+l.name));
      pick.setAttribute('aria-pressed',String(l === list));
      return pick;
    }));
    title.textContent = list.name + (view === 'open' ? '' : view === 'done' ? ' · Done' : ' · All');
    byId('removeList').hidden = list.id === 'today';
    byId('clear').hidden = !list.items.some(t => t.done);
    document.querySelectorAll('[data-view]').forEach(btn => {
      btn.setAttribute('aria-pressed',String(btn.dataset.view === view));
    });
    const tasks = list.items.filter(t => view === 'all' || t.done === (view === 'done'));
    byId('tasks').replaceChildren(...tasks.map((item,index) => {
      const row = element('li'), check = element('input');
      row.className = 'item';
      check.type = 'checkbox';
      check.checked = item.done;
      check.setAttribute('aria-label',(item.done ? 'Reopen ' : 'Complete ')+item.text);
      check.onchange = () => {
        item.done = check.checked;
        commit(item.done ? 'Task completed.' : 'Task reopened.');
        // Checking a task removes it from Today. It stays recoverable under Done.
        if (view === 'open') {
          undo.hidden = false;
          clearTimeout(timer);
          undo.querySelector('button').onclick = () => {
            item.done = false;
            commit('Task restored.');
          };
          timer = setTimeout(() => {undo.hidden = true;}, 5000);
        }
        const checks = byId('tasks').querySelectorAll('input');
        (checks[index] || checks[index-1] || byId('task')).focus({preventScroll:true});
      };
      const text = button(item.text, () => edit(item,row), 'Edit '+item.text);
      text.className = 'task-text';
      text.title = 'Edit item';
      row.append(check,text);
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
    input.value = '';
    switchList(id,'List created.');
  };
  byId('addTask').onsubmit = e => {
    e.preventDefault();
    const input = byId('task'), text = valueOf(input);
    if (!text) return;
    current().items.push({id:newId(),text,done:false});
    input.value = '';
    view = 'open';
    showOptions(false);
    commit('Task added.');
    input.focus();
  };
  document.querySelectorAll('[data-view]').forEach(b => b.onclick = () => {
    view = b.dataset.view;
    showOptions(false);
    render();
    title.focus();
  });
  byId('clear').onclick = () => {
    if (!confirm('Clear the completed tasks in this list?')) return;
    const list = current();
    list.items = list.items.filter(t => !t.done);
    view = 'open';
    commit('Completed tasks removed.');
  };
  byId('removeList').onclick = () => {
    const list = current();
    if (list.id === 'today' || !confirm('Delete “' + list.name + '” and its tasks?')) return;
    state.lists = state.lists.filter(l => l !== list);
    switchList('today','List deleted.');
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
    byId('title').value = note ? note.title : '';
    byId('body').value = note ? note.body : '';
    byId('title').setCustomValidity('');
    byId('body').setCustomValidity('');
    const save = byId('save');
    save.textContent = note ? '✓' : '+';
    save.title = note ? 'Save changes' : 'Add note';
    save.setAttribute('aria-label',save.title);
    byId('cancel').hidden = !note;
    if (note) byId('title').focus();
  }
  function render() {
    const query = byId('find').value.trim().toLowerCase();
    const filtered = notes.filter(n => (n.title+' '+n.body).toLowerCase().includes(query));
    byId('find').hidden = !notes.length;
    if (!notes.length) byId('find').value = '';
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
        },'Delete '+n.title));
      card.append(element('h2',n.title), element('p',n.body), actions);
      return card;
    }));
    byId('empty').hidden = !notes.length || filtered.length > 0;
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
