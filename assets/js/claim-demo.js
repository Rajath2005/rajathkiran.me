// Times and figures are from the bundled, silent Shramik-Nyay sample.
// Seeking to a chapter freezes the evidence until the visitor presses play.
const chapters = [
  { label:'Voice', start:0, frame:1, note:'The sample conversation starts with a name and collects nine answers about the job.' },
  { label:'Wages', start:4.5, frame:5.5, note:'18 days × ₹700 = ₹12,600. Subtract ₹2,000 already paid and the estimated balance is ₹10,600.' },
  { label:'Draft', start:7, frame:8, note:'The sample worker reviews a draft for ₹10,600 in unpaid wages. Nothing has been filed.' }
];
const recording = './assets/media/shramik-nyay.mp4';

export function claimDemo(sheet, modal) {
  const cover = sheet.querySelector('.cs-sheet-banner-wrap');
  const figure = document.createElement('figure');
  figure.className = 'claim-demo';
  figure.innerHTML = `
    <span class="cs-tape" aria-hidden="true"></span>
    <div class="claim-story">
      <h4>From voice to wage claim</h4>
      <div class="claim-steps" role="group" aria-label="Jump to a moment in the sample">
        ${chapters.map((chapter,i)=>`<button type="button" aria-controls="claim-recording" data-step="${i}">
          <span class="claim-object" aria-hidden="true"></span>
          <span class="claim-label">${chapter.label}</span>
        </button>`).join('')}
      </div>
      <p class="claim-note" aria-live="polite" aria-atomic="true"></p>
    </div>
    <div class="claim-clip">
      <video id="claim-recording" muted controls playsinline preload="metadata"
        poster="./assets/media/shramik-nyay.webp" aria-label="Silent sample conversation and draft wage claim"></video>
      <a class="claim-recovery" href="${recording}" hidden>Open the recording</a>
    </div>
    <figcaption><span>Choose an object to pause at that step.</span>
      <span>Sample data · 11 sec · Silent</span>
    </figcaption>`;
  const image = cover.querySelector('img');
  if (image) {
    const link = document.createElement('a');
    link.href = image.src;
    link.textContent = 'Screenshot';
    link.target = '_blank';
    link.rel = 'noopener';
    figure.querySelector('figcaption').append(link);
  }
  cover.replaceWith(figure);
  const player = chapterPlayer(figure, modal, chapters, recording);
  miniatureControls(figure, player.jump);
}

// Reuse the same local, seekable player in the AyuDost library.
export function chapterPlayer(figure, modal, chapters, recording) {
  const sheet = figure.parentElement;
  const video = figure.querySelector('video');
  const buttons = [...figure.querySelectorAll('.claim-steps button')];
  const note = figure.querySelector('.claim-note');
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  const controller = new AbortController();
  let suspended = false;
  let current = -1, chosen = null, url, visible = false;
  let autoStart = motion.matches && !navigator.connection?.saveData;
  let deferred = !autoStart;
  function select(index) {
    if (suspended || index === current) return;
    current = index;
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)));
    note.textContent = chapters[index].note;
    figure.dataset.chapter = index;
  }
  function sync() {
    if (chosen === null) select(video.currentTime >= chapters[2].start ? 2 :
      video.currentTime >= chapters[1].start ? 1 : 0);
  }
  function jump(i) {
    suspended = false;
    autoStart = false;
    video.pause();
    chosen = i;
    select(i);
    if (deferred) loadRecording();
    else if (video.readyState >= 1) video.currentTime = chapters[i].frame;
  }
  select(0);
  video.muted = true;
  video.ontimeupdate = sync;
  video.onseeking = () => {
    if (chosen !== null && Math.abs(video.currentTime-chapters[chosen].frame) > .1) chosen = null;
    sync();
  };
  video.onplay = () => {
    if (suspended) { video.pause(); return; }
    autoStart = false;
    chosen = null;
    sync();
  };
  video.onplaying = () => figure.classList.add('claim-playing');
  video.onpause = () => figure.classList.remove('claim-playing');
  function playOnce() {
    if (!autoStart || !visible || !motion.matches || !video.readyState || document.hidden) return;
    autoStart = false;
    video.play().catch(() => {}); // Native controls remain usable if autoplay is blocked.
  }
  video.onloadedmetadata = () => {
    deferred = false;
    if (chosen !== null) jump(chosen);
    else playOnce();
  };
  video.onerror = () => {
    if (!controller.signal.aborted) figure.querySelector('.claim-recovery').hidden = false;
  };
  // Keep the native play button usable without transferring the recording
  // when reduced motion or Save-Data rules out autoplay.
  if (deferred) {
    video.preload = 'none';
    video.src = recording;
  } else {
    loadRecording();
  }

  function loadRecording() {
    if (deferred) {
      video.removeAttribute('src');
      video.load();
    }
    deferred = false;
    video.preload = 'metadata';
    // A local blob supports precise seeks even on static servers without range requests.
    fetch(recording,{signal:controller.signal}).then(response=>{
      if (!response.ok) throw Error();
      return response.blob();
    }).then(blob=>{
      if (controller.signal.aborted) return;
      url = URL.createObjectURL(blob);
      video.src = url;
    }).catch(()=>{
      if (!controller.signal.aborted) video.src = recording;
    });
  }

  const visibility = new IntersectionObserver(([entry])=>{
    visible = entry.intersectionRatio >= .4;
    if (!entry.isIntersecting) video.pause();
    else playOnce();
  },{threshold:[0,.4]});
  visibility.observe(video);
  const observer = new MutationObserver(()=>{
    if (!modal.classList.contains('active') || !figure.isConnected) {
      observer.disconnect();
      visibility.disconnect();
      controller.abort();
      video.pause();
      video.removeAttribute('src');
      video.load();
      if (url) URL.revokeObjectURL(url);
    }
  });
  observer.observe(modal,{attributes:true,attributeFilter:['class']});
  observer.observe(sheet,{childList:true});
  return {
    suspend() {
      suspended = true;
      autoStart = false;
      current = -1;
      chosen = null;
      video.pause();
    },
    jump
  };
}

export function miniatureControls(figure, activate) {
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  const buttons = figure.querySelectorAll('.claim-steps button');
  buttons.forEach((button,i)=>{
    button.onclick = () => activate(i);
    button.onpointermove = event => {
      if (!motion.matches || event.pointerType !== 'mouse') return;
      const rect = button.getBoundingClientRect();
      const frame = Math.max(0,Math.min(4,Math.floor(5*(event.clientX-rect.left)/rect.width)));
      button.style.setProperty('--view', frame*25+'%');
    };
    button.onpointerleave = () => button.style.removeProperty('--view');
  });
}
