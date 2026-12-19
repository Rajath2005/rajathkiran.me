// One orthographic camera for the cabinet and all six desktop miniatures.
// Keep the accessible buttons, SVG expressions and collision model in the DOM.
import * as T from '../vendor/three.module.js';

const ink = '#241e3b';
const color = hex => new T.Color(hex).convertSRGBToLinear();

export function model(parent, geo, shade, x, y, z, border = 0) {
  const material = new T.MeshPhongMaterial({
    color: color(shade), specular: 0x171526, shininess: 34
  });
  const mesh = new T.Mesh(geo, material);
  mesh.position.set(x,y,z);
  if (border) {
    geo.computeBoundingBox();
    const size = geo.boundingBox.getSize(new T.Vector3());
    const rim = new T.Mesh(geo, new T.MeshBasicMaterial({color:color(ink), side:T.BackSide}));
    rim.scale.set(1+border*2/size.x,1+border*2/size.y,1+border*2/size.z);
    mesh.add(rim);
  }
  parent.add(mesh);
  return mesh;
}

// Rounded, bevelled extrusion, with its origin at the centre of the solid.
export function block(parent, shade, x,y,z, width,height,depth, radius, border=0) {
  const bevel = Math.min(radius*.55, depth*.32, 4);
  const w = width/2-bevel, h = height/2-bevel;
  const r = Math.min(w,h,radius-bevel);
  const shape = new T.Shape();
  shape.moveTo(-w+r,-h);
  shape.lineTo(w-r,-h); shape.quadraticCurveTo(w,-h,w,-h+r);
  shape.lineTo(w,h-r); shape.quadraticCurveTo(w,h,w-r,h);
  shape.lineTo(-w+r,h); shape.quadraticCurveTo(-w,h,-w,h-r);
  shape.lineTo(-w,-h+r); shape.quadraticCurveTo(-w,-h,-w+r,-h);
  const geo = new T.ExtrudeGeometry(shape,{
    depth:depth-2*bevel, bevelSize:bevel, bevelThickness:bevel,
    bevelSegments:3, curveSegments:5
  });
  geo.center();
  return model(parent,geo,shade,x,y,z,border);
}

export function oval(parent, shade, x,y,z, rx,ry,rz, border=0) {
  const geo = new T.SphereGeometry(1,24,16);
  geo.scale(rx,ry,rz);
  return model(parent,geo,shade,x,y,z,border);
}

function cabinet(group) {
  block(group,'#ad99e9',0,7,-9,152,146,92,17,2);
  block(group,'#cbbbff',0,7,42,158,150,24,17,2);
  block(group,'#8170bf',0,20,55,136,104,6,16,1.4);
  const glass = block(group,'#242139',0,20,59,124,92,6,14,1);
  // Bow the glass towards the viewer, including the reflections on its bevel.
  const pos = glass.geometry.attributes.position;
  for (let i=0; i<pos.count; i++) {
    pos.setZ(i,pos.getZ(i)-2.4*((pos.getX(i)/62)**2+(pos.getY(i)/46)**2));
  }
  glass.geometry.computeVertexNormals();
  glass.material.shininess = 12;
  glass.material.specular.setHex(0x07071a);
  block(group,'#e1d8ff',0,-72,-4,144,16,94,5,1.5);
  block(group,ink,32,-46,55,61,6,3,3);
  block(group,'#8771bc',46,-55,55,19,3,2,1);
  oval(group,'#58ffb4',-57,-47,55,5,5,2,1.2).material.emissive.setHex(0x097038);
  for(let i=0;i<4;i++) block(group,ink,-43+6*i,-47,55,2.5,8,2,1);
  for(let i=0;i<7;i++) block(group,'#453570',76,30,-36+8*i,2,31,4,1.5);
  // A shallow wedge, with the keys sitting on individual switches.
  const board = new T.Group();
  group.add(board);
  board.position.set(5,-79,83);
  board.rotation.x = .25;
  block(board,'#a998e3',0,0,0,151,52,10,6,1.6).rotation.x = -Math.PI/2;
  for(let row=0;row<3;row++) {
    for(let col=0;col<12;col++) {
      const space = row===2 && col===3;
      if(row===2 && col>3 && col<9) continue;
      const paint = !row && !col ? '#ff987c' : col===11 ? '#96efd3' : '#fff7df';
      block(board,paint,space ? 0 : (col-5.5)*11.7,8,(row-1)*14,space?69:10.7,12,7,2)
        .rotation.x = -Math.PI/2;
    }
  }
  return board;
}

function object(group, kind, w,h) {
  if (kind==='duck') {
    oval(group,'#ffc139',-3,-9,0,24,15,15,1.1);
    oval(group,'#ffd34c',9,10,2,13,13,13,1);
    oval(group,'#ff832e',23,8,5,7,3,6,.8);
    oval(group,'#ffce43',-7,-8,12,12,6,4,.65).rotation.z=-.26;
    oval(group,ink,13,13,14,2,2,2);
    oval(group,'#fff',13.5,13.7,16,.65,.65,.4);
  } else if (kind==='mug') {
    group.rotation.x=.35;
    const profile = [[0,-19],[13,-19],[17,-17],[19,-12],[19,16],[18,17],[16,17],[16,-12],[0,-12]];
    model(group,new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),36),'#b4d2ff',-5,-4,0,1);
    model(group,new T.TorusGeometry(10,3.5,12,32),'#b4d2ff',15,-3,0,1);
    model(group,new T.CylinderGeometry(16,16,1,36),'#452639',-5,10,0);
  } else if (kind==='branch') {
    model(group,new T.CylinderGeometry(27,27,9,36),'#ffb8a0',0,0,0,1.2).rotation.x=1.37;
    model(group,new T.CylinderGeometry(24,24,4,36),'#ffe2d8',0,2,5,.65).rotation.x=1.37;
  } else {
    group.rotation.set(.29,-.12,0);
    block(group, kind==='key' ? ink : '#9e94cd',0,-2,0,w-8,h-10,14,8,1.2);
    block(group, {key:'#fff6de',braces:'#e6deff',tag:'#bdeddc'}[kind],0,0,7,w-14,h-16,9,6,1);
  }
}

function release(group) {
  group.traverse(node => { node.geometry?.dispose(); node.material?.dispose(); });
  group.removeFromParent();
}

export function mount(computer, media) {
  if (!document.querySelector('.rk-desk-item') || !getComputedStyle(computer).getPropertyValue('--miniatures')) return;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2',{alpha:true,antialias:true});
  if (!context) return;
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-150,150,124,-124,.1,1200);
  camera.position.z=600;
  const light = new T.DirectionalLight(0xfff7ee, .92);
  light.position.set(-4,7,5);
  const bounce = new T.HemisphereLight(0xfffaff,0xb5a0e8,.75);
  scene.add(light,bounce);
  function paint(w,h,ratio) {
    camera.left=-w/2; camera.right=w/2; camera.top=h/2; camera.bottom=-h/2;
    camera.updateProjectionMatrix();
    renderer.setSize(w*ratio,h*ratio,false);
    renderer.render(scene,camera);
  }

  // Bake all draggable silhouettes in one pass. No readbacks during interaction.
  const tray = new T.Group();
  scene.add(tray);
  const buttons = [...document.querySelectorAll('.rk-desk-item')];
  const pitch = 100;
  const width = pitch*buttons.length;
  buttons.forEach((el,i) => {
    const box = el.querySelector('svg').viewBox.baseVal;
    const prop = new T.Group();
    prop.position.x = (i+.5)*pitch-width/2;
    tray.add(prop);
    object(prop,el.dataset.kind,box.width,box.height);
  });
  paint(width,72,2);
  const atlas = document.createElement('canvas');
  atlas.width=canvas.width; atlas.height=canvas.height;
  atlas.getContext('2d').drawImage(canvas,0,0);
  release(tray);
  const tiles = buttons.map((el,i) => {
    const {width:w,height:h} = el.querySelector('svg').viewBox.baseVal;
    const still = document.createElement('canvas');
    still.width=w*2; still.height=h*2;
    still.setAttribute('aria-hidden','true');
    still.getContext('2d').drawImage(atlas,(2*i+1)*pitch-w,72-h,2*w,2*h,0,0,2*w,2*h);
    return [el,still];
  });
  const group = new T.Group();
  scene.add(group);
  const keys = cabinet(group);
  const display = computer.querySelector('.crt-display');
  const cover = computer.closest('article');
  canvas.setAttribute('aria-hidden','true');
  const abort = new AbortController();
  const options = {signal:abort.signal};
  let frame=0, visible=true, x=0, y=0, pressed=false;
  const theme = new MutationObserver(request);
  const viewport = new IntersectionObserver(([entry]) => {
    visible=entry.isIntersecting;
    if (visible) request();
  });
  function request() {
    if (visible && !frame && !document.hidden) frame=requestAnimationFrame(draw);
  }
  // Map the original SVG face and shortcut glyphs onto the cabinet's screen.
  function draw() {
    frame=0;
    if(!visible || document.hidden) return;
    group.rotation.set(.235+y*.075,-.365+x*.09,.015,'YXZ');
    group.position.set(-5,8,0);
    keys.position.y=pressed ? -82 : -79;
    bounce.intensity=document.body.dataset.theme==='dark' ? .56 : .75;
    renderer.render(scene,camera);
    const project = (u,v) => new T.Vector3(u,v,61).applyMatrix4(group.matrixWorld);
    const origin=project(0,20);
    const a=project(1,20).sub(origin), b=project(0,19).sub(origin);
    display.setAttribute('transform',`translate(${150+origin.x} ${124-origin.y}) matrix(${a.x} ${-a.y} ${b.x} ${-b.y} 0 0) translate(-119 -100)`);
  }
  function stop() {
    abort.abort();
    viewport.disconnect();
    theme.disconnect();
    cancelAnimationFrame(frame);
    computer.classList.remove('modeled');
    display.removeAttribute('transform');
    canvas.remove();
    for(const [el,still] of tiles) { el.classList.remove('modeled'); still.remove(); }
    release(group);
    renderer.dispose();
    context.getExtension('WEBGL_lose_context')?.loseContext();
  }
  paint(300,248,2);
  if (context.isContextLost() || !media.matches) { stop(); return; }
  canvas.addEventListener('webglcontextlost',stop,options);
  media.addEventListener('change',stop,options);
  computer.prepend(canvas);
  computer.classList.add('modeled');
  for(const [el,still] of tiles) { el.prepend(still); el.classList.add('modeled'); }
  draw();
  viewport.observe(computer);
  theme.observe(document.body,{attributes:true,attributeFilter:['data-theme']});
  cover.addEventListener('pointermove',e=>{
    if (!visible || e.pointerType!=='mouse') return;
    // Ignore movement below a fraction of a degree.
    const horizontal=Math.round(e.clientX/innerWidth*64)/32-1;
    const vertical=Math.round(e.clientY/innerHeight*64)/32-1;
    if (x===horizontal && y===vertical) return;
    x=horizontal;
    y=vertical;
    request();
  },options);
  cover.addEventListener('pointerleave',()=>{ x=y=0;request(); },options);
  computer.addEventListener('pointerdown',()=>{pressed=true;request();},options);
  const up=()=>{ if (pressed) { pressed=false; request(); } };
  window.addEventListener('pointerup',up,options);
  window.addEventListener('pointercancel',up,options);
  document.addEventListener('visibilitychange',request,options);
}
