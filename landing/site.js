const samples = [
  [
    'orbit',
    'Orbital Drift',
    'An astronaut watches the sun set over an alpine ridge. Frame the orange suit against towering clouds, with warm light reflected in the visor.',
  ],
  [
    'prism',
    'Prism shift',
    'Split the light across a still portrait into cool blue and violet bands. Keep the eyes in sharp focus.',
  ],
  [
    'lake',
    'Aerial pullback',
    'Pull back over a glassy lake at sunrise until the peaks and their reflection fill the frame.',
  ],
  [
    'flash',
    'Flash frame',
    'Freeze a street fashion portrait in a burst of camera flashes. Keep the red fabric vivid against a teal backdrop.',
  ],
  [
    'wave',
    'Blue hour',
    'Glide just above a rolling swell. Let the last light of the day catch the crest of the wave.',
  ],
  [
    'car',
    'Tracking shot',
    'Follow a sports car from a low angle. Keep the bodywork sharp as the background slides past.',
  ],
];
const screens = [
  [
    'explore-clearance',
    'Explore',
    'Browse visual effects and camera moves, then choose a look for your shot.',
  ],
  [
    'create-page',
    'Create',
    'Start an image or video from a prompt, or use your own photo as a reference.',
  ],
  [
    'library',
    'Library',
    'Check the progress of a generation or revisit a finished piece.',
  ],
];
const $ = (selector) => document.querySelector(selector);
const dialog = $('dialog');
const gallery = $('.gallery');
samples.forEach(([file, title], i) => {
  const button = document.createElement('button');
  button.dataset.art = i;
  button.innerHTML =
    '<img loading="lazy" alt="" src="assets/' +
    file +
    '.jpg"><span>' +
    title +
    ' <svg><use href="#arrow"/></svg></span>';
  gallery.append(button);
});

let items;
let index;
function showSlide(position) {
  index = (position + items.length) % items.length;
  const [file, title, description] = items[index];
  $('#visual').src = `assets/${file}.jpg`;
  $('#visual').alt = title;
  $('#title').textContent = title;
  $('#description').textContent = description;
  $('#steps span').textContent = `${index + 1} / ${items.length}`;
}
function openPreview(list, position) {
  items = list;
  dialog.className = list === samples ? 'sample' : 'tour';
  $('#category').textContent =
    list === samples ? 'Sample prompt' : 'App preview';
  showSlide(Number(position));
  dialog.showModal();
  $('.close').focus();
}
document.querySelectorAll('[data-art]').forEach((button) => {
  button.onclick = () => openPreview(samples, button.dataset.art);
});
document.querySelectorAll('[data-tour]').forEach((button) => {
  button.onclick = () => openPreview(screens, button.dataset.tour);
});
document.querySelectorAll('[data-store]').forEach((button) => {
  button.onclick = () => {
    items = null;
    dialog.className = 'availability';
    $('#category').textContent = 'Open Field';
    $('#title').textContent = 'Coming soon';
    const platform =
      button.dataset.store === 'both'
        ? 'iOS and Android'
        : button.dataset.store;
    $('#description').textContent =
      'Open Field is in development for ' +
      platform +
      '. You can explore the app preview here while we get it ready.';
    dialog.showModal();
  };
});
$('#tour').onclick = () => openPreview(screens, 0);
$('.close').onclick = () => dialog.close();
dialog.onclick = (event) => {
  if (event.target === dialog) dialog.close();
};
$('#steps button:first-child').onclick = () => showSlide(index - 1);
$('#steps button:last-child').onclick = () => showSlide(index + 1);
dialog.onkeydown = (event) => {
  if (!items) return;
  if (event.key === 'ArrowRight') showSlide(index + 1);
  if (event.key === 'ArrowLeft') showSlide(index - 1);
};
const menu = $('#menu');
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('#links').classList.toggle('open', open);
}
document.addEventListener('click', (event) => {
  toggleMenu(
    menu.contains(event.target) &&
      menu.getAttribute('aria-expanded') === 'false',
  );
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') toggleMenu(false);
});
