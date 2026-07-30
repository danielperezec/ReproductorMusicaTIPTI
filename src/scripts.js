document.addEventListener('DOMContentLoaded', () => {
  const sidebar = document.querySelector('#sidebar');
  const title = document.querySelector('#pageTitle');
  const dialog = document.querySelector('#logDialog');
  const toast = document.querySelector('#toast');
  const labels = { home: 'Good morning, Alex 👋', history: 'My History', availability: 'Team Availability', meetings: 'Meetings', reports: 'Reports', admin: 'Administration', help: 'Help & Guidelines' };

  function showView(name) {
    if (name === 'log') { dialog.showModal(); return; }
    document.querySelectorAll('.view').forEach(view => view.classList.toggle('active', view.id === `${name}-view`));
    document.querySelectorAll('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.view === name));
    title.textContent = labels[name] || 'Team Hours & Availability';
    sidebar.classList.remove('open');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
  document.querySelectorAll('[data-view-target]').forEach(button => button.addEventListener('click', () => showView(button.dataset.viewTarget)));
  document.querySelectorAll('[data-open-log]').forEach(button => button.addEventListener('click', () => dialog.showModal()));
  document.querySelector('#menuButton').addEventListener('click', () => sidebar.classList.toggle('open'));
  dialog.addEventListener('close', () => {
    if (dialog.returnValue === 'submit' || dialog.returnValue === 'draft') {
      toast.textContent = dialog.returnValue === 'submit' ? 'Entry submitted for approval' : 'Draft saved';
      toast.classList.add('show');
      setTimeout(() => toast.classList.remove('show'), 2600);
    }
  });
});
