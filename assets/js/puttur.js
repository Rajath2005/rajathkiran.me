// Both clocks format the same instant, including across local DST changes.
export function putturClock(card) {
  const place = card.querySelector('.map-text');
  const info = place.querySelector('p');
  const time = document.createElement('strong');
  info.replaceChildren(time, ' IST (UTC+5:30)', document.createElement('br'), 'Open to Remote & Relocation');
  card.classList.add('puttur');
  place.insertAdjacentHTML('beforeend', `
    <button class="compare-time" type="button" aria-expanded="false" aria-controls="time-strip">
      Compare times
    </button>`);
  card.insertAdjacentHTML('beforeend', `
    <span class="local-dial" aria-hidden="true"></span>
    <svg class="ghats" viewBox="0 0 400 164" aria-hidden="true" preserveAspectRatio="xMidYMax slice">
      <defs>
        <linearGradient id="puttur-sky" x2="0" y2="1">
          <stop stop-color="var(--zenith)"/><stop offset=".78" stop-color="var(--horizon)"/>
        </linearGradient>
        <g id="coconut">
          <path d="M0 0 Q10 -47 0 -92 Q16 -47 5 0Z"/>
          <path d="M0 -90 Q-22 -125 -44 -98 Q-24 -106 0 -90 Q-35 -108 -47 -77 Q-34 -89 -31 -87 L-30 -91 L-26 -88 Q-19 -93 0 -90 Q-29 -91 -23 -57 Q-18 -78 0 -90 Q19 -76 18 -57 Q30 -83 0 -90 Q17 -93 25 -85 L26 -89 L31 -83 L32 -86 L45 -77 Q38 -104 0 -90 Q19 -105 37 -98 Q20 -120 0 -90 Q6 -114 -6 -120Z"/>
        </g>
        <path id="star-pt" d="M0 -4L1 -1L4 0L1 1L0 4L-1 1L-4 0L-1 -1Z"/>
      </defs>
      <rect width="400" height="164" fill="url(#puttur-sky)"/>
      <g class="stars" fill="#fffada">
        <use href="#star-pt" x="44" y="41"/><use href="#star-pt" x="144" y="64"/>
        <use href="#star-pt" x="198" y="21"/><use href="#star-pt" x="273" y="37"/>
        <use href="#star-pt" x="94" y="16"/><use href="#star-pt" x="379" y="65"/>
        <path stroke="white" stroke-dasharray="1 19 1 33 1 68" d="M10 22l358 30M40 64l277 -50M85 80l254 -10"/>
      </g>
      <g class="orb" fill="#fff5c9">
        <circle r="31" opacity=".15"/><circle r="24" opacity=".25"/>
        <circle class="sun" r="18"/><path class="moon" d="M5 -17A18 18 0 1 0 17 7A17 17 0 0 1 5 -17"/>
      </g>
      <path class="birds" fill="none" stroke="#343056" stroke-width="1.7" stroke-linecap="round" d="M64 38q7 -2 11 5q1 -7 8 -9M90 50q5 -2 8 3q1 -6 7 -7M80 22q5 0 7 4q2 -5 6 -6"/>
      <path fill="#7771b2" opacity=".65" d="M0 96Q58 53 128 93T267 84T400 77V164H0Z"/>
      <path fill="#554e90" d="M0 124Q66 112 120 88T245 97T400 83V164H0Z"/>
      <path fill="#39376e" d="M0 97Q85 97 166 126T400 90V164H0Z"/>
      <g stroke="#272342" stroke-width="2" stroke-linejoin="round">
        <path fill="#f6cfab" d="M196 123L218 100L278 121V147H196Z"/>
        <path fill="#ce684d" d="M187 124L211 96H269L288 124H233L211 103L192 124Z"/>
        <path fill="#392f4c" d="M206 144V124H217V144Z"/>
        <path fill="var(--window)" d="M240 128H250V138H240ZM260 128H270V138H260Z"/>
      </g>
      <g fill="#242241">
        <use href="#coconut" transform="translate(317 147) rotate(7) scale(1.04)"/>
        <use href="#coconut" transform="translate(329 152) rotate(25) scale(.73)"/>
        <use href="#coconut" transform="translate(169 151) rotate(-12) scale(.57)"/>
        <path d="M0 132Q68 108 159 135T400 115V165H0Z"/>
      </g>
    </svg>
    <div id="time-strip" hidden>
      <div><label for="time-offset">Your time</label><strong data-here></strong></div>
      <div>Puttur<strong data-there></strong></div>
      <input type="range" id="time-offset" min="0" max="1440" step="15" value="0"
        aria-label="Compare the next 24 hours in 15 minute steps">
      <button type="button" class="time-reset">Now</button>
    </div>`);

  const dial = card.querySelector('.local-dial');
  const strip = card.querySelector('#time-strip');
  const toggle = card.querySelector('.compare-time');
  const slider = strip.querySelector('input');
  const here = strip.querySelector('[data-here]');
  const there = strip.querySelector('[data-there]');
  const orb = card.querySelector('.orb');
  const clock = { hour: 'numeric', minute: '2-digit', hour12: true };
  const india = { ...clock, timeZone: 'Asia/Kolkata' };
  const live = new Intl.DateTimeFormat('en-IN', { ...india, second: '2-digit' });
  const local = new Intl.DateTimeFormat('en-IN', { ...clock, weekday: 'short' });
  const remote = new Intl.DateTimeFormat('en-IN', { ...india, weekday: 'short' });
  let anchor;
  function draw() {
    const offset = slider.valueAsNumber;
    const instant = new Date(offset ? anchor + offset * 60000 : Date.now());
    time.textContent = offset ? 'Preview · ' + remote.format(instant) : live.format(instant);
    if (!strip.hidden) {
      here.textContent = local.format(instant);
      there.textContent = remote.format(instant);
      slider.setAttribute('aria-valuetext', here.textContent + ' your time, ' + there.textContent + ' in Puttur');
    }
    const minutes = (instant.getUTCHours() * 60 + instant.getUTCMinutes() + 330) % 1440;
    dial.style.setProperty('--minute', (minutes % 60) * 6 + 'deg');
    dial.style.setProperty('--hour', (minutes % 720) / 2 + 'deg');
    // A stylised twelve-hour arc, independent of the site's light/dark theme.
    const phase = ((minutes + 360) % 720) / 720;
    const night = minutes < 360 || minutes >= 1080;
    card.dataset.sky = night ? 'night' : phase < .15 || phase > .83 ? 'gold' : 'day';
    orb.setAttribute('transform', 'translate(' + (94 + phase * 188) + ' ' + (86 - 49 * Math.sin(Math.PI * phase)) + ')');
  }
  function reset() {
    anchor = Date.now();
    slider.value = 0;
    draw();
  }
  toggle.addEventListener('click', () => {
    strip.hidden = !strip.hidden;
    toggle.setAttribute('aria-expanded', String(!strip.hidden));
    toggle.textContent = strip.hidden ? 'Compare times' : 'Close comparison';
    reset();
  });
  slider.addEventListener('input', () => {
    if (!slider.valueAsNumber) anchor = Date.now();
    draw();
  });
  strip.querySelector('button').addEventListener('click', reset);
  let timer;
  new IntersectionObserver(([entry]) => {
    clearInterval(timer);
    if (entry.isIntersecting) {
      if (!slider.valueAsNumber) anchor = Date.now();
      draw();
      timer = setInterval(() => {
        if (!slider.valueAsNumber) {
          anchor = Date.now();
          draw();
        }
      }, 1000);
    }
  }).observe(card);
  reset();
}
