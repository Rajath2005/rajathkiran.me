// Render in the preview console with import('/scripts/library-miniatures.js').then(m=>m.download())
import * as T from '../assets/vendor/three.module.js';
import { block, oval, model } from '../assets/js/miniatures.js';
import { render as sheet } from './claim-miniatures.js';

const ink='#28213d', cream='#fff4d3', mint='#78e3b5', violet='#af99ff', gold='#ffbd58';

function sprig(g,x,y,z,scale) {
  const plant=new T.Group();
  plant.position.set(x,y,z);
  plant.scale.setScalar(scale);
  g.add(plant);
  block(plant,ink,0,0,0,2.4,44,2,1);
  for(let i=0;i<5;i++) {
    const side=i%2 ? -1 : 1;
    const leaf=oval(plant,i%2?mint:'#45b78c',side*9,i*8-10,1,6,12,3,1);
    leaf.rotation.z=-side*.86;
    block(leaf,ink,0,-2,3,1.4,15,1,.5);
  }
}
function question(g) {
  block(g,'#7763b6',-4,0,-5,63,80,9,6,1.4).rotation.z=.12;
  block(g,cream,0,0,3,63,79,5,5,1.1);
  sprig(g,-5,5,7,.98);
  for(let i=0;i<2;i++) block(g,'#977ac9',-8,-23-i*6,6,30-i*9,2,1,1);
  block(g,ink,29,-22,19,9,34,8,4,1).rotation.z=.63;
  block(g,gold,29,-22,23,6,25,4,2).rotation.z=.63;
  model(g,new T.TorusGeometry(19,5,12,48),ink,11,3,23);
  model(g,new T.TorusGeometry(19,3,12,48),gold,11,3,26);
  oval(g,'#ffffff',4,10,23,2,5,1).rotation.z=-.6;
  g.rotation.set(.11,-.23,.1);
}
function books(g) {
  [violet,gold,'#5dc69a'].forEach((shade,i)=>{
    const book=new T.Group(); g.add(book);
    book.rotation.y=[-.16,.18,-.07][i];
    book.position.set(i===1?-4:0,-24+i*20,0);
    const w=78-i*5;
    for(const side of [-1,1]) block(book,shade,0,side*8,0,w,3,45,1.4,1);
    block(book,cream,1,0,0,w-5,13,41,3,.7);
    block(book,shade,0,0,21,w,16,8,5,1);
    for(const side of [-1,1]) block(book,ink,side*(w/2-9),0,25,2,14,1,.8);
    block(book,cream,0,0,25,26,8,2,1.5,.55);
    block(book,ink,0,0,26,16,1,1,.4);
  });
  sprig(g,16,30,-14,.72);
  g.rotation.set(.35,-.29,-.05);
}
function review(g) {
  block(g,'#7964b0',0,6,-7,81,62,29,10,1.4);
  block(g,violet,0,6,9,83,65,10,9,1.3);
  block(g,ink,0,9,15,70,46,4,6);
  block(g,mint,-8,16,18,42,11,2,4);
  block(g,cream,6,1,18,39,10,2,4);
  for(let i=0;i<3;i++) oval(g,ink,-18+i*9,16,19,2,2,1);
  block(g,'#8c79cc',0,-29,-3,69,9,32,3,1);
  block(g,cream,0,-35,21,78,13,9,3,1).rotation.x=-1;
  oval(g,'#86f2ad',29,-13,25,16,16,4,1);
  block(g,ink,25,-15,29,4,11,2,1).rotation.z=.78;
  block(g,ink,32,-12,29,4,18,2,1).rotation.z=-.62;
  g.rotation.set(.16,.24,.04);
}
export const render=()=>sheet([question,books,review]);
export function download(){
  const a=document.createElement('a');
  a.download='library-miniatures.webp';
  a.href=render();
  a.click();
}
