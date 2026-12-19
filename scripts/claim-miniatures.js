// Render once from the local preview server. In browser devtools run
// import('/scripts/claim-miniatures.js').then(m => m.download())
// Save the output in assets/media. Each row is a model, each column a viewing angle.
import * as T from '../assets/vendor/three.module.js';
import { block, oval, model } from '../assets/js/miniatures.js';

const ink = '#28213d', cream = '#fff5de', violet = '#ae94f8', mint = '#7cf1bb', coral = '#ff886b';
function microphone(g) {
  const drum = (color,y,r,h) => model(g,new T.CylinderGeometry(r,r,h,48),color,0,y,0,1);
  drum(ink,-39,26,6);
  drum(violet,-36,24,5);
  drum('#7560be',-28,5,14);
  block(g,ink,0,-20,0,52,7,9,3,1);
  for(const side of [-1,1]) {
    block(g,violet,side*25,-4,0,5,36,9,2,1);
    oval(g,coral,side*28,11,0,3,5,5,.9);
  }
  const head = new T.Group();
  head.position.y=11;
  head.rotation.x=-.18;
  g.add(head);
  block(head,violet,0,0,0,39,56,30,14,1.3);
  block(head,cream,0,0,10,39,53,17,13,1);
  for(let y=-6;y<=15;y+=7) {
    block(head,ink,0,y,18.5,y===15?21:29,3.6,2,1.8);
  }
  oval(head,coral,0,-15,19,3.8,3.8,1,1);
  g.rotation.set(.14,-.34,-.08);
}

function calculator(g) {
  block(g,'#6655a4',0,0,0,65,87,18,8,1.3);
  block(g,violet,0,1,8,65,86,9,7,1.1);
  block(g,ink,0,25,13,53,21,3,3);
  block(g,'#baf4d2',0,25,15,49,17,2,2);
  // Seven-segment display, matching the estimate in the recording.
  const digits = ['bc','abcdef','acdefg','abcdef','abcdef'];
  digits.forEach((lit,i)=>{
    const x = -16+i*8.6;
    for(const [k,dx,dy,horizontal] of [['a',0,5,1],['b',3,2.5],['c',3,-2.5],['d',0,-5,1],['e',-3,-2.5],['f',-3,2.5],['g',0,0,1]]) {
      if(lit.includes(k)) block(g,ink,x+dx,25+dy,16.3,horizontal?6:1.4,horizontal?1.4:5,1,.5);
    }
  });
  for(let row=0;row<4;row++) for(let col=0;col<4;col++) {
    if (col===3 && row===3) continue;
    const equals = col===3 && row===2;
    const x = col*13-19.5, y = 5-row*12-(equals?6:0);
    block(g,col===3?coral:row===0?mint:cream,x,y,15,10,equals?22:9,6,2.2,.7);
    if(equals) for(const dy of [-2,2]) block(g,ink,x,y+dy,18,6,1.3,1,.5);
  }
  g.rotation.set(.35,-.18,.13);
}

function draft(g) {
  const folder=new T.Group();
  folder.rotation.z=-.11;
  g.add(folder);
  block(folder,'#e7a44e',-6,1,0,65,80,6,4,1.4);
  block(folder,'#ffcc71',-19,41,0,33,9,5,3,1);
  for(let i=0;i<3;i++) block(g,cream,-4+i*2,-4+i*2,5+i*1.7,58,77,1.6,1,.65);
  block(g,ink,-7,27,10,29,4,1,1);
  for(let i=0;i<5;i++) block(g,'#8a83a1',-2,17-i*6,10, i===4?29:41,1.5,1,.6);
  const seal=new T.Group();
  g.add(seal);
  seal.position.set(15,-20,14);
  seal.rotation.z=.18;
  block(seal,coral,0,0,0,45,15,8,3,1);
  block(seal,ink,0,0,6,37,10,4,2);
  block(seal,'#9d75ec',0,9,6,10,18,10,4,1);
  oval(seal,violet,0,18,6,14,9,9,1.2);
  g.rotation.set(.27,.32,-.08);
}

export function render(models = [microphone,calculator,draft]) {
  const size=256;
  const renderer=new T.WebGLRenderer({antialias:true,alpha:true});
  renderer.outputEncoding=T.sRGBEncoding;
  renderer.setSize(size*5,size*3);
  const scene=new T.Scene();
  const camera=new T.OrthographicCamera(-56,56,56,-56,.1,600);
  camera.position.z=300;
  const key=new T.DirectionalLight(0xfff7ee,1);
  key.position.set(-4,7,5);
  scene.add(key,new T.HemisphereLight(0xfffaff,0xb5a0e8,.77));
  renderer.setScissorTest(true);
  models.forEach((build,row)=>{
    const pivot=new T.Group(), group=new T.Group();
    scene.add(pivot); pivot.add(group); build(group);
    for(let i=0;i<5;i++) {
      renderer.setViewport(i*size,(2-row)*size,size,size);
      renderer.setScissor(i*size,(2-row)*size,size,size);
      pivot.rotation.y=(i-2)*.14;
      renderer.render(scene,camera);
    }
    scene.remove(pivot);
  });
  const url=renderer.domElement.toDataURL('image/webp',.94);
  renderer.dispose();
  return url;
}

export function download() {
  const a=document.createElement('a');
  a.download='claim-miniatures.webp';
  a.href=render();
  a.click();
}
