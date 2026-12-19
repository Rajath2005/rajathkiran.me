import { rate, seconds, frames, bands, synthesize, spectrum } from './breath-signal.js';

const views = [
  ['Breath','The waveform shows amplitude over time. Listen for a tone in the second breath and three brief clicks in the third.'],
  ['Spectrum','The same signal split into 128 Mel bands. Brighter peaks carry more energy. Look for the narrow ridge at 5 seconds.'],
  ['Results','Reported on ICBHI 2017 with patient-level splits. Screening separates healthy and COPD recordings. Severity covers four classes.']
];
function ramp(value) {
  const stops=[[29,25,65],[120,99,244],[255,212,94]];
  const x=Math.min(2,value*2.5), i=x<1?0:1;
  return stops[i].map((c,j)=>c+(stops[i+1][j]-c)*(x-i));
}
function drawFlat(canvas, data) {
  canvas.width=frames; canvas.height=bands;
  const ctx=canvas.getContext('2d'), image=ctx.createImageData(frames,bands);
  data.forEach((v,k)=>{
    const x=Math.floor(k/bands), y=bands-1-(k%bands);
    image.data.set([...ramp(v),255],4*(y*frames+x));
  });
  ctx.putImageData(image,0,0);
}
function drawWave(canvas, pcm) {
  canvas.width=900; canvas.height=360;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#211b44'; ctx.fillRect(0,0,900,360);
  for (let i=0; i<900; i++) {
    if (i%50===0) { ctx.fillStyle='#484171'; ctx.fillRect(i,0,1,360); }
    const stride=pcm.length/canvas.width;
    const chunk=pcm.subarray(i*stride,(i+1)*stride);
    const top=Math.max(...chunk), bottom=Math.min(...chunk);
    ctx.fillStyle=['#aa99ff','#8beed4','#ffd471'][Math.floor(i/300)];
    ctx.fillRect(i,180-300*top,1,1+300*(top-bottom));
  }
}

// Render only on a changed view, a scrub, or user-initiated playback.
function surface(T, canvas, data) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true});
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-3.8,3.8,2.3,-2.3,.1,40);
  const geo=new T.PlaneGeometry(6,3,frames-1,bands-1);
  geo.rotateX(-Math.PI/2);
  const colors=new Float32Array(data.length*3);
  for(let i=0;i<frames;i++) for(let j=0;j<bands;j++){
    const idx=(bands-1-j)*frames+i, value=data[i*bands+j];
    geo.attributes.position.setY(idx,value*1.8);
    colors.set(ramp(value).map(c=>c/255),idx*3);
  }
  geo.setAttribute('color',new T.BufferAttribute(colors,3));
  const mesh=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}));
  scene.add(mesh);
  const cursor=new T.Mesh(new T.PlaneGeometry(3,2),new T.MeshBasicMaterial({
    color:0xfff6da,transparent:true,opacity:.24,side:T.DoubleSide
  }));
  cursor.rotation.y=Math.PI/2;
  cursor.position.y=1;
  scene.add(cursor);
  camera.position.set(0,7,8);
  camera.lookAt(0,.6,0);
  renderer.setSize(800,480,false);
  return {
    draw(angle,time) {
      cursor.position.x=6*(time/seconds-.5);
      scene.rotation.y=angle;
      renderer.render(scene,camera);
    },
    dispose() {
      for(const obj of [mesh,cursor]) { obj.geometry.dispose(); obj.material.dispose(); }
      renderer.dispose();
      if (!canvas.isConnected) renderer.forceContextLoss();
    }
  };
}

export function breathLab(sheet,modal) {
  const cover=sheet.querySelector('.cs-sheet-banner-wrap');
  const fig=document.createElement('figure');
  fig.className='claim-demo breath-lab';
  fig.innerHTML=`
    <span class="cs-tape" aria-hidden="true"></span>
    <div class="claim-story">
      <h4>SHWASA · Anatomy of a breath</h4>
      <div class="claim-steps" role="group" aria-label="Explore the research">
        ${views.map(([label])=>`<button type="button" aria-controls="breath-display">
          <span class="claim-object" aria-hidden="true"></span><span class="claim-label">${label}</span>
        </button>`).join('')}
      </div>
      <p class="claim-note" aria-live="polite"></p>
    </div>
    <div class="claim-clip lab-monitor" id="breath-display">
      <div class="lab-head"><strong></strong><button type="button" class="lab-flat" hidden>2D</button></div>
      <div class="lab-plot">
        <canvas class="lab-wave" hidden role="img" aria-label="Synthetic waveform of three breaths with short spikes in the third"></canvas>
        <canvas class="lab-map" role="img" aria-label="Spectrogram of three synthetic breaths. Time runs left to right and frequency increases upwards."></canvas>
        <canvas class="lab-solid" hidden role="img" aria-label="Rotatable spectrogram. Height and brightness show energy, horizontal position shows time and depth shows frequency."></canvas>
        <i aria-hidden="true"></i>
      </div>
      <div class="lab-axis" aria-hidden="true"></div>
      <div class="lab-controls">
        <button type="button" class="lab-play">Listen</button>
        <input aria-label="Time in synthetic recording" type="range" min="0" max="9" step=".05" value="0">
        <span>0.0 s</span>
      </div>
      <div class="lab-results" hidden>
        <span>Screening accuracy <b>87.73%</b></span>
        <span>Screening AUC <b>0.93</b></span>
        <span>Severity accuracy <b>91.58%</b></span>
        <small>920 recordings · 6,898 respiratory cycles</small>
      </div>
    </div>
    <figcaption><span>Synthetic audio · No patient data · Research only</span>
      <a href="./copd-detection.html">Study notes</a><a target="_blank" rel="noopener">Screenshot</a>
    </figcaption>`;
  const get=s=>fig.querySelector(s);
  get('a[target]').href=cover.querySelector('img').src;
  cover.replaceWith(fig);
  const pcm=synthesize(), data=spectrum(pcm);
  const map=get('.lab-map'), wave=get('.lab-wave'), solid=get('.lab-solid');
  drawWave(wave,pcm);
  drawFlat(map,data);
  const buttons=[...fig.querySelectorAll('.claim-steps button')];
  const play=get('.lab-play'), slider=get('input'), toggle=get('.lab-flat');
  const media=matchMedia('(prefers-reduced-motion:no-preference) and (pointer:fine) and (min-width: 851px)');
  let index=1, angle=-.34, flat=false, plot, drag, time=0, frame, source, audio, startTime, disposed=false;
  function draw(){
    if(!solid.hidden && plot) plot.draw(angle,time);
    get('.lab-plot i').style.left=(100*time/seconds)+'%';
    get('.lab-controls span').textContent=time.toFixed(1)+' s';
    slider.value=time;
  }
  function select(i){
    index=i;
    if(i===2) pause();
    buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
    get('.claim-note').textContent=views[i][1];
    get('.lab-results').hidden=i!==2;
    get('.lab-controls').hidden=get('.lab-plot').hidden=i===2;
    wave.hidden=i!==0;
    solid.hidden=i!==1 || !plot || flat;
    map.hidden=i!==1 || !solid.hidden;
    toggle.hidden=i!==1 || !plot;
    toggle.textContent=flat?'Show 3D':'Show 2D';
    get('.lab-head strong').textContent=i===2?'Reported results':i===0?'Amplitude · 16 kHz':
      solid.hidden?'Log-Mel · 128 bands':'Log-Mel · Drag to rotate';
    get('.lab-axis').hidden=i===2;
    get('.lab-axis').textContent = i===0 ? 'Amplitude ↑   ·   Time →' :
      solid.hidden ? 'Frequency ↑   ·   Time →' : 'Height = energy   ·   Depth = frequency';
    get('.lab-plot i').hidden=!solid.hidden;
    draw();
  }
  buttons.forEach((b,i)=>{
    b.onclick=()=>select(i);
    b.onpointermove=e=>{
      if(!media.matches) return;
      const r=b.getBoundingClientRect();
      b.style.setProperty('--view',Math.min(4,Math.max(0,Math.floor((e.clientX-r.left)*5/r.width)))*25+'%');
    };
    b.onpointerleave=()=>b.style.removeProperty('--view');
  });
  toggle.onclick=()=>{flat=!flat; select(index);};
  function rotate(value){ angle=value; draw(); }
  solid.onpointerdown=e=>{
    solid.setPointerCapture(e.pointerId);
    drag={x:e.clientX,angle};
  };
  solid.onpointermove=e=>{ if(drag) rotate(drag.angle+(e.clientX-drag.x)*.012); };
  solid.onlostpointercapture=()=>{drag=null;};
  solid.tabIndex=0;
  solid.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight');
  solid.onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight'].includes(e.key)) return;
    e.stopPropagation(); e.preventDefault();
    rotate(angle+(e.key==='ArrowLeft'?-.2:.2));
  };
  function pause(){
    cancelAnimationFrame(frame);
    if(source){source.onended=null;source.stop();source.disconnect();source=null;}
    play.textContent='Listen';
  }
  let lastDraw=-Infinity;
  function tick(now=performance.now()){
    time=Math.min(seconds,audio.currentTime-startTime);
    if(now-lastDraw>=33){ draw(); lastDraw=now; }
    if(time<seconds) frame=requestAnimationFrame(tick);
  }
  function listen(){
    pause();
    audio ??= new AudioContext();
    audio.resume().catch(pause);
    if(time>=seconds) time=0;
    const buffer=audio.createBuffer(1,pcm.length,rate);
    buffer.copyToChannel(pcm,0);
    source=audio.createBufferSource();
    source.buffer=buffer;
    source.connect(audio.destination);
    source.onended=()=>{pause();time=seconds;draw();};
    lastDraw=-Infinity;
    startTime=audio.currentTime-time;
    source.start(0,time);
    play.textContent='Pause';
    tick();
  }
  if(!window.AudioContext) play.hidden=true;
  play.onclick=()=>source?pause():listen();
  slider.oninput=()=>{pause();time=Number(slider.value);draw();};
  function reset(){
    const old=plot;
    plot=null;
    old?.dispose();
    select(index);
  }
  async function load(){
    if(disposed || modal.classList.contains('cs-morphing')) return;
    if(!media.matches){reset();return;}
    try {
      const T=await import('../vendor/three.module.js');
      if(disposed || plot || !media.matches) return;
      plot=surface(T,solid,data);
      select(index);
    } catch {reset();}
  }
  select(index);
  load();
  media.addEventListener('change',load);
  solid.addEventListener('webglcontextlost',()=>{ if(plot) reset(); });
  const visibility=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting) pause();});
  visibility.observe(fig);
  const hide=()=>{if(document.hidden)pause();};
  document.addEventListener('visibilitychange',hide);
  const watcher=new MutationObserver(()=>{
    if(modal.classList.contains('active') && fig.isConnected) {
      if(!plot && media.matches) load();
      return;
    }
    disposed=true;
    watcher.disconnect();visibility.disconnect();
    media.removeEventListener('change',load);
    document.removeEventListener('visibilitychange',hide);
    pause(); audio?.close(); solid.remove();plot?.dispose();plot=null;
  });
  watcher.observe(modal,{attributes:true,attributeFilter:['class']});
  watcher.observe(sheet,{childList:true});
}
