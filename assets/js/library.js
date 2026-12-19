import { chapterPlayer, miniatureControls } from './claim-demo.js';

// The recording shows the remedy browser. The separate diagram illustrates
// AyurChat's documented architecture without implying access to its logs.
const chapters = [
  { label:'Browse', start:0, frame:1, note:'The home page offers a search field and shortcuts to common topics.' },
  { label:'Search', start:2.7, frame:4, note:'Typing “headache” brings up a matching entry in the remedy library.' },
  { label:'Read', start:5.3, frame:11, note:'The result opens with a summary, preparation instructions and a precautions section.' }
];
const steps = [
  ['Question','Try changing the wording. Which words stay the same, and which ideas stay the same?'],
  ['Retrieve','Pinecone searches by meaning. MongoDB looks for keywords. Both routes bring passages to the same draft.'],
  ['Review','Gemini checks the draft for unsupported claims before the answer is shown. That check can still miss errors.']
];
const recording = './assets/media/ayudost.mp4';

export function library(sheet,modal) {
  const cover=sheet.querySelector('.cs-sheet-banner-wrap');
  const fig=document.createElement('figure');
  fig.className='claim-demo ayu-library';
  fig.innerHTML=`
    <span class="cs-tape" aria-hidden="true"></span>
    <div class="ayu-modes" role="group" aria-label="Explore AyuDost">
      <button type="button">AyurChat</button>
      <button type="button">App demo · 15s</button>
    </div>
    <div class="claim-story">
      <h4></h4>
      <div class="claim-steps" role="group" aria-label="Explore a step">
        ${steps.map(()=>`<button type="button" aria-controls="ayu-display">
          <span class="claim-object" aria-hidden="true"></span><span class="claim-label"></span>
        </button>`).join('')}
      </div>
      <p class="claim-note" aria-live="polite" aria-atomic="true"></p>
    </div>
    <div class="claim-clip" id="ayu-display">
      <div class="ayu-map">
        <div class="ayu-query">
          <span>Example wording</span>
          <div role="group" aria-label="Choose a phrase">
            <button type="button">headache</button>
            <button type="button">pain in my head</button>
          </div>
        </div>
        <svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M150 0 C150 17 74 7 74 26 M150 0 C150 17 226 7 226 26"/>
        </svg>
        <div class="ayu-books">
          <div><b>Pinecone</b><span>Related concept</span><mark>Headache</mark></div>
          <div><b>MongoDB</b><span>Search terms</span><mark></mark></div>
        </div>
        <svg viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true">
          <path d="M74 0 C74 17 150 7 150 26 M226 0 C226 17 150 7 150 26"/>
        </svg>
        <div class="ayu-review">Draft → Gemini check → Answer</div>
      </div>
      <div class="ayu-video" hidden>
        <video muted controls playsinline preload="metadata" poster="./assets/media/ayudost.webp"
          aria-label="Silent recording of a headache search in the AyuDost remedy browser"></video>
        <a hidden class="claim-recovery" href="${recording}">Open recording</a>
      </div>
    </div>
    <figcaption><span></span><a href="./ayudost.html">Study notes</a>
      <a target="_blank" rel="noopener">Screenshot</a>
    </figcaption>`;
  const get=selector=>fig.querySelector(selector);
  get('a[target]').href=cover.querySelector('img').src;
  cover.replaceWith(fig);

  const modes=[...fig.querySelectorAll('.ayu-modes button')];
  const buttons=[...fig.querySelectorAll('.claim-steps button')];
  const phrases=[...fig.querySelectorAll('.ayu-query button')];
  const note=get('.claim-note');

  let active=1, player, playingDemo=false;
  function press(list,index) {
    list.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  function inspect(index) {
    active=index;
    press(buttons,index);
    fig.dataset.focus=index;
    note.textContent=index===1 && phrases[1].getAttribute('aria-pressed')==='true'
      ? '“Pain in my head” can match the concept of headache. The keyword search can look for “pain” and “head”.'
      : steps[index][1];
  }
  function phrase(index) {
    press(phrases,index);
    get('.ayu-books div:last-child mark').textContent=index ? 'pain · head' : 'headache';
    inspect(1);
  }
  function show(demo) {
    playingDemo=demo;
    press(modes,Number(demo));
    get('.ayu-map').hidden=demo;
    get('.ayu-video').hidden=!demo;
    get('h4').textContent=demo ? 'Inside the remedy browser' : 'AyurChat’s research library';
    get('figcaption span').textContent=demo ? 'Silent recording · Choose an object to pause.' :
      'Simplified 10-step pipeline · Illustrative example';
    buttons.forEach((button,i)=>{
      button.querySelector('.claim-label').textContent=demo ? chapters[i].label : steps[i][0];
    });
    if (demo) {
      if (!player) player=chapterPlayer(fig,modal,chapters,recording);
      else player.jump(0);
    } else {
      player?.suspend();
      inspect(active);
    }
  }
  miniatureControls(fig,i=>playingDemo ? player.jump(i) : inspect(i));
  modes.forEach((button,i)=>button.onclick=()=>{if (Boolean(i)!==playingDemo) show(Boolean(i));});
  phrases.forEach((button,i)=>button.onclick=()=>phrase(i));
  phrase(0);
  show(false);
}
