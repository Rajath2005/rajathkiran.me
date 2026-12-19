import * as T from '../vendor/three.module.js';
import { block, model, oval } from './miniatures.js';

const ink = '#28233c';
const lilac = '#b8a6ee';
const milk = '#fff4d6';
const rad = Math.PI / 2;
const linear = hex => new T.Color(hex).convertSRGBToLinear();

// Printed artwork lives on the meshes. No external maps or live texture updates.
function printMap(w, h, draw) {
  const paper = document.createElement('canvas');
  paper.width = w;
  paper.height = h;
  draw(paper.getContext('2d'));
  const map = new T.CanvasTexture(paper);
  map.encoding = T.sRGBEncoding;
  return map;
}

function artwork(parent, texture, w, h, x, y, z) {
  const plane = new T.Mesh(new T.PlaneGeometry(w,h),
    new T.MeshBasicMaterial({map:texture, transparent:true, depthWrite:false}));
  plane.position.set(x,y,z);
  parent.add(plane);
  return plane;
}

function screen(c) {
  const glow = c.createRadialGradient(300,220,15,300,220,355);
  glow.addColorStop(0,'#324651');
  glow.addColorStop(.72,'#26233e');
  glow.addColorStop(1,'#100e24');
  c.fillStyle = glow;
  c.fillRect(0,0,600,440);
  c.lineCap = 'round';
  c.strokeStyle = '#8682b080';
  c.lineWidth = 10;
  c.beginPath();
  c.moveTo(38,132);
  c.quadraticCurveTo(27,36,87,36);
  c.lineTo(184,30);
  c.stroke();
  c.fillStyle = '#fff1';
  c.beginPath();
  c.moveTo(0,0); c.lineTo(330,0); c.lineTo(0,192); c.fill();
  c.shadowColor = '#56ffe0';
  c.shadowBlur = 28;
  c.fillStyle = c.strokeStyle = '#a0ffe5';
  for (const x of [194,406]) {
    c.beginPath(); c.roundRect(x-16,146,32,78,16); c.fill();
  }
  c.lineWidth = 18;
  c.beginPath();
  c.moveTo(254,266); c.quadraticCurveTo(300,326,346,266); c.stroke();
  c.strokeStyle = c.shadowColor = '#ffada9';
  for (const x of [130,435]) {
    c.beginPath(); c.moveTo(x,246); c.lineTo(x+35,246); c.stroke();
  }
  c.shadowBlur = 0;
  c.fillStyle = '#17142c30';
  for (let y=0;y<440;y+=6) c.fillRect(0,y,600,1.5);
}

// At this scale pins and vent slits are only a few pixels across. Keep
// the curved extrusions for the silhouettes, not every contact on the PCB.
function strip(group,shade,x,y,z,w,h,d) {
  model(group,new T.BoxGeometry(w,h,d),shade,x,y,z);
}

function displayFace(group) {
  block(group,'#8973bc',0,0,42,163,151,9,14,1);
  block(group,'#d0c2ff',0,0,53,174,160,21,16,1.65);
  block(group,'#9380cb',0,12,64,150,115,8,17,1);
  block(group,ink,0,12,68,139,105,6,14,0);

  // A rounded rectangular grid bowed towards the viewer. Compress the last
  // few columns at each corner instead of masking a flat texture.
  const geo = new T.PlaneGeometry(130,96,32,40);
  const points = geo.attributes.position;
  for (let i=0;i<points.count;i++) {
    const y = points.getY(i);
    const x = points.getX(i) / 65 * (51 + Math.sqrt(196 - Math.max(0,Math.abs(y)-34)**2));
    points.setXYZ(i,x,y,4.8-2.4*((x/65)**2+(y/48)**2));
  }
  const glass = new T.Mesh(geo,new T.MeshBasicMaterial({map:printMap(600,440,screen)}));
  glass.position.set(0,12,71);
  group.add(glass);
  block(group,ink,34,-59,64,70,7,3,3);
  block(group,'#f5eacc',41,-57,65,46,2,2,.6);
  block(group,'#846bb7',58,-70,64,17,4,3,1.5,.65);
  oval(group,'#7fffd9',-63,-59,64,6,6,3,1.25).material.emissive.setHex(0x0d7b51);
  for (let i=0;i<5;i++) strip(group,ink,-48+i*5,-59,64,2.2,10,2);
  // Neck and deflection collar travel with the glass.
  for (const [front,back,z,len,shade] of [[56,21,9,55,'#84749f'],[24,24,-21,8,ink],[18,18,-31,12,'#e7b976']]) {
    model(group,new T.CylinderGeometry(front,back,len,24),shade,0,10,z,1).rotation.x=rad;
  }
}

function shell(group) {
  // One open-bottom folded hood. Its inner wall and returns are visible
  // after the face slides off and the lower tray leaves the rails.
  const shape = new T.Shape();
  shape.moveTo(-81,-76);
  shape.lineTo(-81,61); shape.quadraticCurveTo(-81,76,-66,76);
  shape.lineTo(66,76); shape.quadraticCurveTo(81,76,81,61);
  shape.lineTo(81,-76); shape.lineTo(73,-76); shape.lineTo(73,59);
  shape.quadraticCurveTo(73,68,64,68); shape.lineTo(-64,68);
  shape.quadraticCurveTo(-73,68,-73,59); shape.lineTo(-73,-76); shape.closePath();
  const hood = new T.ExtrudeGeometry(shape,{depth:104,bevelSize:1.4,bevelThickness:1.4,bevelSegments:3});
  hood.translate(0,0,-65);
  model(group,hood,lilac,0,0,0,1.2);
  block(group,'#ac9bdd',0,0,-66,162,152,7,12,1.3);
  block(group,'#736397',0,1,-61,144,134,4,9);
  for (const side of [-1,1]) {
    block(group,'#8370af',side*69,-49,-11,7,6,94,1,.7);
    for (const y of [-63,58]) {
      model(group,new T.CylinderGeometry(4,4,12,12),'#e6daff',side*76,y,33,.6).rotation.x=rad;
      oval(group,ink,side*76,y,40,2,2,1);
    }
  }
  for(let i=0;i<9;i++) {
    strip(group,'#453962',82,24,-51+i*8,2.8,40,4);
    strip(group,'#493e71',-50+i*12,77,-42,6,2,27);
  }
  const decal = printMap(240,108,c=>{
    c.fillStyle='#312b48'; c.fillRect(0,0,240,108);
    c.fillStyle='#ffefc0'; c.fillRect(5,5,230,98);
    c.fillStyle='#312b48'; c.font='bold 42px monospace'; c.fillText('RK / 01',23,51);
    for(let i=0;i<34;i++) c.fillRect(22+6*i,66,i%3+2,23);
  });
  artwork(group,decal,46,21,82.7,-38,-26).rotation.y=rad;
}

function circuit(group) {
  block(group,'#a28ad9',0,-83,-8,167,13,119,6,1.4);
  block(group,'#e1d6ff',0,-77,-9,159,6,108,3,.75);
  for (const x of [-60,60]) {
    block(group,ink,x,-91,-7,19,5,89,2);
    for (const z of [-41,24]) oval(group,'#ffd57d',x,-68,z,4,7,4,.6);
  }
  block(group,'#279886',0,-61,-10,136,5,91,2,1);
  const traces = printMap(544,360,c=>{
    c.fillStyle='#338779'; c.fillRect(0,0,544,360);
    c.strokeStyle='#96e6b2'; c.lineWidth=3;
    for (let i=0;i<11;i++) {
      for (const side of [-1,1]) {
        const y = 64+i*19;
        c.beginPath(); c.moveTo(244,y); c.lineTo(244+side*97,y);
        c.lineTo(244+side*150,y+56); c.lineTo(244+side*204,y+56); c.stroke();
        c.beginPath(); c.arc(244+side*204,y+56,5,0,Math.PI*2); c.stroke();
      }
    }
  });
  artwork(group,traces,134,89,0,-58.4,-10).rotation.x=-rad;
  // Socket, package and exposed pins.
  block(group,ink,-12,-53,-2,47,10,38,2,1);
  block(group,'#656181',-12,-47,-2,33,4,27,1,1);
  for(let i=0;i<10;i++) {
    for(const x of [-38,14]) strip(group,'#ffd782',x,-54,-17+i*3.4,6,4,1.8);
    strip(group,'#ffcf75',-27+6*i,-58,29,4,2,11);
  }
  for (let i=0;i<3;i++) {
    block(group,'#fbe6bc',-42+43*i,-49,-43,34,18,17,2,1);
    block(group,ink,-42+43*i,-40,-43,26,2,7,.7);
    for(let j=0;j<5;j++) strip(group,'#d89e4e',-52+43*i+j*5,-38,-43,2,6,2);
    const x = 37+i*12;
    model(group,new T.CylinderGeometry(5,5,19,16),'#294068',x,-49,-12,.7);
    model(group,new T.CylinderGeometry(4,4,2,16),milk,x,-39,-12);
  }
  for(const x of [-49,47]) {
    block(group,'#eee0c4',x,-53,23,24,14,18,2,1);
    block(group,ink,x,-53,32,19,8,2,.8);
    block(group,'#f9bb68',x,-53,33,14,2,1,.3);
  }
}

// Each rigid assembly moves as a unit. Bake the untextured paper and ink
// into two vertex-coloured meshes before upload, keeping the maps separate.
function batchPaper(group) {
  group.updateMatrixWorld();
  const batches = new Map();
  for (const child of [...group.children]) {
    if (child.material.map || child.material.emissive?.getHex()) continue;
    child.traverse(mesh=>{
      const { geometry, material } = mesh;
      const key = material.side;
      if (!batches.has(key)) {
        const surface = material.isMeshPhongMaterial ? new T.MeshLambertMaterial() : material.clone();
        surface.vertexColors = true;
        surface.color.setHex(0xffffff);
        batches.set(key,{surface, positions:[], normals:[], colors:[]});
      }
      const { positions, normals, colors } = batches.get(key);
      const baked = geometry.index ? geometry.toNonIndexed() : geometry.clone();
      baked.applyMatrix4(mesh.matrixWorld);
      const { position, normal } = baked.attributes;
      const { r,g,b } = material.color;
      for (let i=0;i<position.count;i++) {
        positions.push(position.getX(i),position.getY(i),position.getZ(i));
        normals.push(normal.getX(i),normal.getY(i),normal.getZ(i));
        colors.push(r,g,b);
      }
    });
    group.remove(child);
  }
  for (const {surface,positions,normals,colors} of batches.values()) {
    const geometry = new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    geometry.setAttribute('normal',new T.Float32BufferAttribute(normals,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    group.add(new T.Mesh(geometry,surface));
  }
}

function lighting(scene) {
  const key = new T.DirectionalLight(0xfff5e6,.94);
  key.position.set(-3,7,5);
  scene.add(key,new T.HemisphereLight(0xfffaff,0xb5a0e8,.8));
  const map = printMap(256,256,c=>{
    const g=c.createRadialGradient(128,128,0,128,128,128);
    g.addColorStop(0,'#241532bd'); g.addColorStop(.55,'#29193a65'); g.addColorStop(1,'#29193a00');
    c.fillStyle=g; c.fillRect(0,0,256,256);
  });
  return [290,210].map((w,i)=>{
    const spot=artwork(scene,map,w,w*.8,10,-94,0);
    spot.rotation.x=-rad;
    spot.material.opacity=i ? .7 : .48;
    return spot;
  });
}

function registration(scene) {
  const lines = new T.LineSegments(new T.BufferGeometry(),
    new T.LineDashedMaterial({ color:linear('#6550a4'),dashSize:6,gapSize:5,transparent:true }));
  lines.frustumCulled=false;
  scene.add(lines);
  const coords = new T.BufferAttribute(new Float32Array(24),3);
  const distances = new T.BufferAttribute(new Float32Array(8),1);
  lines.geometry.setAttribute('position',coords);
  lines.geometry.setAttribute('lineDistance',distances);
  return (amount, hood, glass, board)=>{
    lines.visible=amount>.08;
    lines.material.opacity=Math.min(1,amount*2);
    const points = [
      [hood,-76,58,40],[glass,-76,58,40],[hood,76,58,40],[glass,76,58,40],
      [hood,-76,-76,32],[board,-76,-76,32],[hood,76,-76,32],[board,76,-76,32]
    ];
    points.forEach(([group,x,y,z],i)=>{
      const p=group.position;
      coords.setXYZ(i,x+p.x,y+p.y,z+p.z);
      if(i%2) distances.setX(i,p.distanceTo(points[i-1][0].position));
    });
    coords.needsUpdate=distances.needsUpdate=true;
  };
}

const smooth = t => {
  const x = Math.min(1,Math.max(0,t));
  return x*x*(3-2*x);
};

export function mount(stage, pick, fail) {
  const canvas = document.createElement('canvas');
  canvas.setAttribute('aria-hidden','true');
  const context = canvas.getContext('webgl2',{alpha:true, antialias:true});
  if (!context) throw new Error('WebGL2 unavailable');
  const renderer = new T.WebGLRenderer({canvas,context,alpha:true,antialias:true});
  renderer.outputEncoding = T.sRGBEncoding;
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-200,200,160,-160,1,1800);
  const groups = [new T.Group(),new T.Group(),new T.Group()];
  const [hood,glass,board] = groups;
  const ray = new T.Raycaster();
  const stars = document.createElementNS('http://www.w3.org/2000/svg','svg');
  stars.setAttribute('aria-hidden','true');
  stars.setAttribute('class','wb-stars');
  stars.setAttribute('viewBox','0 0 540 350');
  stars.innerHTML = `<g stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round">
    <path fill="#ffcf68" d="M478 110q0 19 15 22-13 1-15 20-3-18-15-19 14-4 15-23Z"/>
    <path fill="#c7acff" d="M62 185q1 14 12 15-10 2-12 15-2-13-11-14 10-3 11-16Z"/>
    <path d="M496 97h13m-6-7v14M74 96l-19-5m28-10L68 65m32 9L96 55"/>
  </g>`;
  const pins = groups.map((group,i)=>{
    const pin = document.createElement('span');
    pin.setAttribute('aria-hidden','true');
    pin.className='wb-pin';
    pin.textContent=i+1;
    return pin;
  });
  const anchors = [[82,66,-42],[-77,65,60],[73,-66,39]];
  let frame=0, last=0, amount=0, target=0, active=true, disposed=false;
  const size = new ResizeObserver(request);
  const events = new AbortController();
  const options = {signal:events.signal};

  function pose() {
    // The face clears the shell first. The tray drops before it slides right.
    // Reverse the same path on reassembly, including mid-flight reversals.
    const t = smooth(amount);
    const lift = smooth((amount-.1)/.9);
    hood.position.set(0,35*lift,-105*lift);
    glass.position.z = 170*smooth(amount/.9);
    board.position.set(74*smooth((amount-.45)/.55),-48*lift,0);
    guides(t,hood,glass,board);
    shadows.forEach((spot,i)=>{
      spot.position.x = board.position.x+2;
      spot.position.y = board.position.y-94;
      spot.material.opacity = (i ? .78 : .5)*(1-.33*t);
    });

    const yaw = .48+.24*t, pitch = .28+.105*t;
    const center = new T.Vector3(-7-16*t,-4-7*t,0);
    camera.position.setFromSphericalCoords(900,rad-pitch,yaw).add(center);
    camera.lookAt(center);
    const aspect = stage.clientWidth/stage.clientHeight;
    const half = Math.max(128+69*t,(152+90*t)/aspect);
    camera.top=half; camera.bottom=-half;
    camera.left=-half*aspect; camera.right=half*aspect;
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    pins.forEach((pin,i)=>{
      pin.hidden=t<.8;
      if(pin.hidden) return;
      const p=new T.Vector3(...anchors[i]).add(groups[i].position).project(camera);
      pin.style.left=(p.x+1)*50+'%';
      pin.style.top=(1-p.y)*50+'%';
    });
  }
  function request() {
    if (!disposed && active && !frame) frame=requestAnimationFrame(draw);
  }
  function draw(now) {
    frame=0;
    if (!active || disposed || !stage.clientWidth || !stage.clientHeight) return;
    try {
      const ratio=Math.min(devicePixelRatio,2);
      const w=Math.round(stage.clientWidth*ratio), h=Math.round(stage.clientHeight*ratio);
      if (canvas.width!==w || canvas.height!==h) renderer.setSize(w,h,false);
      const step=last ? (now-last)/820 : 0;
      amount+=Math.sign(target-amount)*Math.min(Math.abs(target-amount),step);
      last=amount===target ? 0 : now;
      pose();
      renderer.render(scene,camera);
      if (context.isContextLost()) throw new Error('Lost WebGL context');
      if (!canvas.isConnected) stage.append(canvas,stars,...pins);
      if (amount!==target) request();
    } catch(error) { fail(error); }
  }
  function dispose() {
    if(disposed) return;
    disposed=true;
    events.abort();
    size.disconnect();
    cancelAnimationFrame(frame);
    canvas.remove();
    pins.forEach(pin=>pin.remove());
    stars.remove();
    const resources = new Set();
    scene.traverse(node=>{
      if(node.geometry) resources.add(node.geometry);
      if(node.material) resources.add(node.material);
      if(node.material?.map) resources.add(node.material.map);
    });
    resources.forEach(resource=>resource.dispose());
    renderer.dispose();
    context.getExtension('WEBGL_lose_context')?.loseContext();
  }
  function pickPart(e) {
    if (!target) return;
    const rect=canvas.getBoundingClientRect();
    const pointer = new T.Vector2((e.clientX-rect.left)/rect.width*2-1,1-(e.clientY-rect.top)/rect.height*2);
    ray.setFromCamera(pointer,camera);
    const hit=ray.intersectObjects(groups,true)[0];
    if (hit) pick(hit.object.userData.part);
  }

  let guides, shadows;
  try {
    scene.add(...groups);
    shell(hood);
    displayFace(glass);
    circuit(board);
    groups.forEach(batchPaper);
    groups.forEach((group,i)=>group.traverse(mesh=>{ mesh.userData.part=i; }));
    shadows=lighting(scene);
    guides=registration(scene);
    canvas.addEventListener('click',pickPart,options);
    canvas.addEventListener('webglcontextlost',()=>fail(new Error('Lost WebGL context')),options);
    size.observe(stage);
    request();
  } catch(error) {
    dispose();
    throw error;
  }
  return {
    dispose,
    resume(on) {
      active=on;
      last=0;
      if(on) request();
      else { cancelAnimationFrame(frame); frame=0; }
    },
    select(index) {
      pins.forEach((pin,i)=>pin.classList.toggle('picked',i===index));
      groups.forEach((group,i)=>group.traverse(mesh=>{
        if (mesh.material?.vertexColors && mesh.material.emissive)
          mesh.material.emissive.setHex(i===index ? 0x241407 : 0);
      }));
      request();
    },
    explode(open) {
      target=Number(open);
      canvas.toggleAttribute('data-pick',open);
      request();
    }
  };
}
