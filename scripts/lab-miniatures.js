// From the local preview console, import('/scripts/lab-miniatures.js').then(m => m.download())
import * as T from '../assets/vendor/three.module.js';
import { block, oval, model } from '../assets/js/miniatures.js';
import { render as sheet } from './claim-miniatures.js';

const ink='#292140', mint='#7fe8cb', cream='#fff3d6', violet='#ab98fc', orange='#ff9872';
function tube(g,points,r,paint) {
  const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
  return model(g,new T.TubeGeometry(path,60,r,10),paint,0,0,0);
}
function scope(g) {
  const hose=[[-20,-3,0],[-20,-24,0],[-8,-40,0],[17,-40,0],[33,-26,0],[29,-12,0],[17,-6,0],[14,8,0]];
  tube(g,hose,5,ink);
  tube(g,hose,3.4,violet).position.z=2;
  for (const side of [-1,1]) {
    const ear=[[-20,-5,0],[-20+side*14,9,0],[-20+side*19,28,0],[-20+side*14,38,0],[-20+side*8,37,0]];
    tube(g,ear,3.7,ink);
    tube(g,ear,2.5,'#e7e3ff').position.z=2;
    oval(g,ink,-20+side*8,37,3,6,5,5);
    oval(g,mint,-20+side*8,37,5,5,4,4);
  }
  oval(g,ink,-20,-3,0,7,7,6);
  oval(g,violet,-20,-3,4,6,6,5);
  const disk=(r,z,shade)=>model(g,new T.CylinderGeometry(r,r,5,40),shade,16,19,z,1).rotation.x=Math.PI/2;
  disk(18,1,violet); disk(15,6,cream); disk(10,9,mint);
  g.rotation.set(.12,-.22,.15);
}
function monitor(g) {
  block(g,violet,0,-35,0,52,7,26,3,1);
  block(g,ink,0,-26,0,12,15,9,2);
  block(g,'#7862bc',0,6,-4,85,62,25,8,1.3);
  block(g,violet,0,6,10,86,64,10,8,1);
  block(g,ink,0,10,16,74,44,4,5);
  for(let i=-6;i<=6;i++){
    const h=4+29*Math.exp(-i*i/8)*(.7+.3*Math.cos(i*3));
    block(g,i%3===0?orange:mint,5*i,10,19,3,h,2,1);
  }
  oval(g,mint,30,-19,16,3,3,1,.5);
  g.rotation.set(.14,-.28,.025);
}
function notes(g) {
  block(g,violet,0,0,0,66,84,9,5,1.3);
  block(g,cream,0,0,6,58,75,4,2,.8);
  block(g,ink,0,36,10,28,9,4,3,1);
  for(let i=0;i<3;i++){
    const h=[13,23,32][i];
    block(g,[orange,violet,mint][i],i*14-14,h/2-7,9,10,h,3,1.5,.6);
    block(g,'#8e86a5',-2,-15-i*6,9,38-i*4,1.8,1,1);
  }
  g.rotation.set(.2,.25,-.15);
}
export const render=()=>sheet([scope,monitor,notes]);
export function download(){
  const a=document.createElement('a');
  a.download='lab-miniatures.webp';
  a.href=render();
  a.click();
}
