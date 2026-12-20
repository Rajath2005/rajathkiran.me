// A repeatable audio illustration. No recordings, microphone or model inference.
export const rate = 16000, seconds = 9, frames = 192, bands = 128;

export function synthesize() {
  let seed = 2017, low = 0, dc = 0;
  const pcm = new Float32Array(rate * seconds);
  for (let i=0; i<pcm.length; i++) {
    seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
    const t=i/rate, phase=t%3;
    const envelope = Math.sin(Math.PI * Math.min(phase / 2.7,1)) ** 2;
    low += .22 * (seed/2147483648 - 1 - low);
    dc += .045 * (low-dc);
    const whistle = t>4.5 && t<5.6
      ? .11 * Math.sin(Math.PI*(t-4.5)/1.1)**2 * Math.sin(2*Math.PI*510*t) : 0;
    const click = t>7 && t<7.4 && (t-7)%.15 < .015 ? .52 : 0;
    pcm[i] = envelope * (.46*(low-dc) + whistle + click*(seed/2147483648-1));
  }
  return pcm;
}

// In-place radix-2 FFT for the windowed samples.
function fft(real,imag) {
  const n=real.length;
  for (let i=1,j=0; i<n; i++) {
    let bit=n>>1;
    while (j & bit) { j ^= bit; bit >>= 1; }
    j ^= bit;
    if (i<j) [real[i],real[j]]=[real[j],real[i]];
  }
  for (let len=2; len<=n; len*=2) {
    for (let k=0; k<len/2; k++) {
      const cos=Math.cos(2*Math.PI*k/len), sin=-Math.sin(2*Math.PI*k/len);
      for (let a=k; a<n; a+=len) {
        const b=a+len/2;
        const x=real[b]*cos-imag[b]*sin, y=real[b]*sin+imag[b]*cos;
        real[b]=real[a]-x; imag[b]=imag[a]-y;
        real[a]+=x; imag[a]+=y;
      }
    }
  }
}

export function spectrum(pcm) {
  const n=1024, real=new Float32Array(n), imag=new Float32Array(n);
  const win=real.map((_,i)=>.5-.5*Math.cos(2*Math.PI*i/(n-1)));
  const edges=Array.from({length:bands+2},(_,i)=>
    700 * Math.expm1(Math.log1p(rate/1400)*i/(bands+1)) * n/rate);
  const data=new Float32Array(frames*bands);
  let peak=0;
  for (let i=0; i<frames; i++) {
    const start=Math.round(i*(pcm.length-n)/(frames-1));
    for (let k=0; k<n; k++) real[k]=pcm[start+k]*win[k];
    imag.fill(0);
    fft(real,imag);
    for (let j=0; j<bands; j++) {
      const left=edges[j], mid=edges[j+1], right=edges[j+2];
      let power=0;
      for (let k=Math.ceil(left); k<right; k++) {
        const weight=Math.min((k-left)/(mid-left),(right-k)/(right-mid));
        power+=weight*(real[k]**2+imag[k]**2);
      }
      const value=Math.log1p(power);
      data[i*bands+j]=value;
      peak=Math.max(peak,value);
    }
  }
  return data.map(x=>x/(peak||1));
}
