const clock = document.querySelector('time');
const berlin = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Berlin', hour: '2-digit', minute: '2-digit'
});
function updateClock() {
  clock.textContent = berlin.format(new Date());
}
updateClock();
setInterval(updateClock, 10000);

const photo = document.querySelector('#photo');
const caption = document.querySelector('figcaption a');
const controls = document.querySelector('.controls');
const photos = [
  ['secular', caption.textContent, photo.alt, '28%'],
  ['fermilab', 'Fermilab, Illinois', 'Wilson Hall beyond the reflecting pond at Fermilab', '50%'],
  ['hongKong', 'Hong Kong', 'Market stalls lining a narrow street between tall buildings', '50%'],
  ['austria', 'Austria', 'Snow-covered mountains in the Austrian Alps', '50%']
];
let index = 0;
function showPhoto(direction) {
  index = (index + direction + photos.length) % photos.length;
  const [file, location, alt, position] = photos[index];
  photo.src = 'photography/' + file + '.jpg';
  photo.alt = alt;
  photo.style.objectPosition = position + ' center';
  caption.href = 'photography/full/' + file + '.jpg';
  caption.textContent = location;
  controls.querySelector('span').textContent = String(index + 1).padStart(2, '0') +
    ' / ' + String(photos.length).padStart(2, '0');
}
controls.firstElementChild.onclick = () => showPhoto(-1);
controls.lastElementChild.onclick = () => showPhoto(1);
controls.hidden = false;
