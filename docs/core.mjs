export function validate(c, o) {
  const ids=new Set();
  for(const x of c){
    if(!/^MDX-\d{4,}$/.test(x.id)||ids.has(x.id))throw Error("Invalid or duplicate ID "+x.id);
    ids.add(x.id);
    if(!Number.isInteger(x.revision)||x.revision<1||!Number.isFinite(x.bpm)||x.bpm<30||x.bpm>300||!x.title||!x.campaign||!x.provenance||!x.license)throw Error("Invalid metadata "+x.id);
    for(const [values,allowed] of [[x.emotions,o.emotions],[x.trajectory,o.emotions],[x.functions,o.functions]])if(!Array.isArray(values)||!values.length||values.some(v=>!allowed.includes(v)))throw Error("Invalid tags "+x.id);
    if(!o.forms.includes(x.form)||!o.statuses.includes(x.status)||!x.tracks.length||x.tracks.length>15)throw Error("Invalid form/status/tracks "+x.id);
    for(const t of x.tracks){
      if(!o.patches.includes(t.patch)||!Number.isInteger(t.program)||t.program<0||t.program>127||!t.notes.length)throw Error("Invalid track "+x.id);
      for(const n of t.notes)if(n.length!==4||n.some(v=>!Number.isFinite(v))||n[0]<0||n[1]<=0||n[0]+n[1]>512||!Number.isInteger(n[2])||n[2]<0||n[2]>127||!Number.isInteger(n[3])||n[3]<1||n[3]>127)throw Error("Invalid note "+x.id);
      const byPitch=new Map();for(const [s,d,p] of [...t.notes].sort((a,b)=>a[0]-b[0])){if(s<(byPitch.get(p)??-1)-1e-9)throw Error("Overlapping same-pitch notes "+x.id);byPitch.set(p,s+d);}
    }
  }
  return true;
}

export function midi(x){
  const u32=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255];
  const vlq=n=>{const a=[n&127];while((n>>=7)>0)a.unshift((n&127)|128);return a;};
  const chunk=(name,body)=>[...Array.from(name,c=>c.charCodeAt(0)),...u32(body.length),...body];
  const tempo=Math.round(60000000/x.bpm), events=[{at:0,order:0,b:[255,81,3,(tempo>>16)&255,(tempo>>8)&255,tempo&255]}];
  x.tracks.forEach((t,i)=>{const ch=i>=9?i+1:i;events.push({at:0,order:1,b:[192|ch,t.program]});for(const [s,d,p,v] of t.notes){const a=Math.round(s*480),b=Math.max(a+1,Math.round((s+d)*480));events.push({at:a,order:3,b:[144|ch,p,v]},{at:b,order:2,b:[128|ch,p,0]});}});
  events.sort((a,b)=>a.at-b.at||a.order-b.order);let last=0,body=[];
  for(const e of events){body.push(...vlq(e.at-last),...e.b);last=e.at;}body.push(0,255,47,0);
  return new Uint8Array([...chunk("MThd",[0,0,0,1,1,224]),...chunk("MTrk",body)]);
}

export function wav(x,rate=22050){
  const beat=60/x.bpm,tail=.65,end=Math.max(...x.tracks.flatMap(t=>t.notes.map(n=>(n[0]+n[1])*beat)))+tail;
  const count=Math.ceil(end*rate);if(count>rate*600)throw Error("Preview exceeds ten minutes");
  const samples=new Float32Array(count);
  for(const t of x.tracks)for(const [start,dur,pitch,vel] of t.notes){
    const offset=Math.round(start*beat*rate),len=dur*beat,f=440*2**((pitch-69)/12),release=t.patch==="pad"?.5:.22;
    const attack=t.patch==="pad"?.12:.008;
    for(let k=0;k<Math.ceil((len+release)*rate)&&offset+k<count;k++){
      const s=k/rate,phase=2*Math.PI*f*s,env=Math.min(1,s/attack)*Math.max(0,1-Math.max(0,s-len)/release);
      let v=Math.sin(phase);
      const harmonic=(multiple,weight)=>multiple*f<rate/2?weight*Math.sin(phase*multiple):0;
      if(t.patch==="piano")v=(v+harmonic(2,.28)+harmonic(3,.10))*Math.exp(-s*.8);
      else if(t.patch==="bell")v=(v+harmonic(2.01,.23)+harmonic(3.02,.11))*Math.exp(-s*1.7);
      else if(t.patch==="pad")v=(v+harmonic(1.003,.35)+harmonic(2,.08))*.65;
      else if(t.patch==="bass")v=(v+harmonic(2,.14))*.85;
      samples[offset+k]+=v*env*(vel/127)*.22;
    }
  }
  let peak=0;for(const n of samples)peak=Math.max(peak,Math.abs(n));const scale=peak>0?Math.min(1,.88/peak):1;
  const bytes=new Uint8Array(44+2*count),dv=new DataView(bytes.buffer);
  const str=(i,s)=>{for(let j=0;j<s.length;j++)bytes[i+j]=s.charCodeAt(j);};
  str(0,"RIFF");dv.setUint32(4,bytes.length-8,true);str(8,"WAVE");str(12,"fmt ");dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);dv.setUint32(24,rate,true);dv.setUint32(28,rate*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);str(36,"data");dv.setUint32(40,count*2,true);
  for(let i=0;i<count;i++)dv.setInt16(44+2*i,Math.round(Math.max(-1,Math.min(1,samples[i]*scale))*32767),true);
  return bytes;
}
