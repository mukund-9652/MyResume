(function () {
  'use strict';

  const byId = id => document.getElementById(id);
  const root = document.documentElement;
  const chat = byId('chat');
  const draft = byId('draft');
  const send = byId('send');

  // ---- Made-up examples ----
  const TASKS = [
    { name: 'email my manager', reason: "It's due today", step: 'Open a new email and write just the first line.', soon: true },
    { name: 'pay the rent', reason: "It's due tomorrow", step: 'Open your bank app and find the last rent payment.', soon: true },
    { name: 'clean the kitchen', reason: '', step: 'Clear one side of the sink first.', soon: false },
    { name: 'sort my photos', reason: '', step: 'Pick one album and set a timer for ten minutes.', soon: false }
  ];
  const EXAMPLES = [
    {
      label: 'Too much to do',
      text: 'I want to sort my photos, the kitchen is a mess, rent is due tomorrow and I have to email my manager today.',
      reply: () => {
        tasks = [...TASKS];
        showPlan("That's a lot to hold at once.", 'Did I miss anything?');
      }
    },
    { label: 'Drink more water', text: 'Help me drink 2 litres of water a day.', reply: showReminder },
    {
      label: 'Just want to talk',
      text: 'It was a long day and I just want to talk.',
      reply: () => say("I'm glad you said so. We don't have to fix anything right now. What part of today is still on your mind?")
    }
  ];

  let tasks = [];
  let chosen = null;
  let timer = 0;

  // ---- Small helpers. Text is always added as plain text. ----
  function make(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  function add(element) {
    chat.append(element);
    element.scrollIntoView({ block: 'nearest' });
    return element;
  }

  function say(text, isPerson) {
    add(make('p', isPerson ? 'message person' : 'message', text));
  }

  function retirePlans() {
    chat.querySelectorAll('.plan').forEach(plan => {
      plan.classList.add('past');
      plan.querySelectorAll('button').forEach(button => { button.disabled = true; });
    });
  }

  // ---- Sending ----
  function ask(text, reply) {
    byId('welcome').hidden = true;
    byId('restart').hidden = false;
    byId('more').hidden = false;
    retirePlans();
    say(text, true);
    const waiting = make('p', 'waiting', 'Thinking');
    const dots = make('span');
    dots.append(make('i'), make('i'), make('i'));
    waiting.append(dots);
    add(waiting);
    setBusy(true);
    timer = setTimeout(() => {
      waiting.remove();
      setBusy(false);
      reply();
    }, 900);
  }

  function setBusy(isBusy) {
    document.querySelectorAll('.examples button').forEach(button => { button.disabled = isBusy; });
  }

  function choose(example) {
    chosen = example;
    draft.value = example ? example.text : '';
    send.disabled = !example;
    if (example) send.focus();
  }

  function finish(task) {
    const hasNext = tasks.length > 1;
    ask('Done: ' + task.name, () => {
      tasks = tasks.filter(one => one !== task);
      if (hasNext) showPlan("Good, that's one less.", '');
      else say('That was everything on your list. Well done. Is anything else on your mind?');
    });
  }

  // ---- Cards ----
  function showPlan(opening, question) {
    const [first, ...others] = tasks;
    const card = make('div', 'message card plan');
    card.append(make('p', '', opening));

    const start = make('section', 'start');
    const label = make('p', 'label');
    label.append(make('span', '', 'Start with'));
    if (first.reason) label.append(make('span', 'reason', first.reason));
    const done = make('button');
    done.type = 'button';
    done.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4 10.5 4 4 8-9" /></svg>Done';
    done.addEventListener('click', () => finish(first));
    start.append(label, make('h2', '', first.name), make('p', '', first.step), done);
    card.append(start);

    const rest = make('div', 'rest');
    addList(rest, 'Then', '', others.filter(task => task.soon));
    addList(rest, 'Can wait', 'later', others.filter(task => !task.soon));
    if (rest.children.length) card.append(rest);
    if (question) card.append(make('p', '', question));
    add(card);
  }

  function addList(parent, title, className, list) {
    if (!list.length) return;
    const section = make('section', className);
    const items = make('ul');
    list.forEach(task => {
      const tick = make('button', 'tick');
      tick.type = 'button';
      tick.setAttribute('aria-label', 'Done: ' + task.name);
      tick.append(make('span', 'box'), make('span', 'name', task.name));
      tick.addEventListener('click', () => finish(task));
      const item = make('li');
      item.append(tick);
      items.append(item);
    });
    section.append(make('h3', '', title), items);
    parent.append(section);
  }

  function showReminder() {
    const card = make('div', 'message card');
    const box = make('section', 'reminders');
    const items = make('ul');
    const item = make('li');
    item.append(make('span', 'name', 'drink water'), make('span', 'when', '2 litres a day'));
    items.append(item);
    box.append(make('h3', '', 'Remind me to'), items,
      make('p', 'note', "Reminders work in the Android app. It asks how it's going, and adjusts the rest of your day."));
    card.append(make('p', '', "Let's make that easy to keep up."), box);
    add(card);
  }

  // ---- Look ----
  function look(theme, mode) {
    if (theme) root.dataset.theme = theme;
    if (mode) root.style.colorScheme = mode;
    const isDark = root.style.colorScheme === 'dark';
    document.querySelectorAll('.themes button').forEach(button =>
      button.setAttribute('aria-pressed', button.dataset.theme === root.dataset.theme));
    document.querySelectorAll('[data-mode]').forEach(button =>
      button.setAttribute('aria-pressed', (button.dataset.mode === 'dark') === isDark));
  }

  function openSettings(isOpen) {
    byId('settings').hidden = !isOpen;
    byId('settingsButton').setAttribute('aria-expanded', isOpen);
  }

  // ---- Set up ----
  document.querySelectorAll('.examples').forEach(list => {
    EXAMPLES.forEach(example => {
      const button = make('button', '', example.label);
      button.type = 'button';
      button.addEventListener('click', () => choose(example));
      list.append(button);
    });
  });

  ['Ocean', 'Rose', 'Sunset'].forEach(name => {
    const button = make('button');
    button.type = 'button';
    button.dataset.theme = name.toLowerCase();
    const swatch = make('span', 'swatch');
    swatch.append(document.querySelector('h1 .logo').cloneNode(true));
    button.append(swatch, name);
    button.addEventListener('click', () => look(button.dataset.theme));
    document.querySelector('.themes').append(button);
  });
  document.querySelectorAll('[data-mode]').forEach(button =>
    button.addEventListener('click', () => look(null, button.dataset.mode)));

  send.addEventListener('click', () => {
    const example = chosen;
    if (!example) return;
    choose(null);
    ask(example.text, example.reply);
  });
  byId('restart').addEventListener('click', () => {
    clearTimeout(timer);
    setBusy(false);
    choose(null);
    chat.replaceChildren();
    byId('welcome').hidden = false;
    byId('restart').hidden = true;
    byId('more').hidden = true;
  });
  byId('settingsButton').addEventListener('click', () => openSettings(byId('settings').hidden));
  byId('settingsDone').addEventListener('click', () => openSettings(false));

  // Follow the portfolio: same light or dark, and back to the same language.
  let saved = null;
  try { saved = localStorage.getItem('mukund-theme'); } catch { /* Storage is off, so use the default. */ }
  look('ocean', saved === 'light' ? 'light' : 'dark');
  const language = new URLSearchParams(location.search).get('from');
  if (language === 'de' || language === 'it') byId('back').href = 'index_' + language + '.html#projects';
})();
