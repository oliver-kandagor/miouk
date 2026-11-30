// The phone's download bar (komponen/UnduhBawah.astro): shown once the hero has
// scrolled off the top, hidden again while the install section is on screen, since
// that section carries its own button. Nothing is sent anywhere; it reads where the
// page is scrolled and nothing else.
const BAR = document.querySelector<HTMLElement>('[data-unduh-bawah]');
const PEMBUKA = document.querySelector<HTMLElement>('.pembuka');
const PASANG = document.querySelector<HTMLElement>('.bagian.pasang');

if (BAR && PEMBUKA) {
  let pending = false;
  const update = () => {
    pending = false;
    const lewat = PEMBUKA.getBoundingClientRect().bottom < 0;
    const pasang = PASANG?.getBoundingClientRect();
    const dipasang = pasang ? pasang.top < window.innerHeight && pasang.bottom > 0 : false;
    BAR.hidden = !(lewat && !dipasang);
  };
  const onScroll = () => {
    if (pending) return;
    pending = true;
    requestAnimationFrame(update);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
}
