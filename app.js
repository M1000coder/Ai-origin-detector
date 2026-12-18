'use strict';
const $=s=>document.querySelector(s);let lastReport=null;const external=[];
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(x=>x.classList.toggle('on',x===b));document.querySelectorAll('.tab').forEach(t=>t.classList.toggle('on',t.id==='tab-'+b.dataset.tab))});
function esc(s){return String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]))}
function show(parts,evidence,attrText,segments,context){
  const ev=AIOD.analyzeEvidence(evidence);evidence=ev.evidence;
  const ens=AIOD.ensemble(parts.concat(external.map(e=>({logit:Math.log((e.p+.01)/(1.01-e.p)),weight:1.2,label:e.name}))));
  if(ev.conflict){ens.interval=[Math.max(.01,ens.interval[0]-.08),Math.min(.99,ens.interval[1]+.08)]}
  const attribution=AIOD.attribution(attrText||'',evidence);
  const provenance=AIOD.buildProvenance({text:attrText||'',evidence,attribution,
    metadata:context&&context.metadata,container:context&&context.container});
  lastReport={generated:new Date().toISOString(),ensemble:ens,attribution,provenance,evidence,segments:segments||[],external};
  $('#resultCard').hidden=false;
  $('#result').innerHTML=`<h3>1 · AI or not?</h3><div class="big">${Math.round(ens.probability*100)}% AI probability</div>
  <div class="meter"><div style="width:${ens.probability*100}%"></div></div>
  <p><strong>${esc(ens.verdict)}</strong> · interval ${Math.round(ens.interval[0]*100)}–${Math.round(ens.interval[1]*100)}% · signal agreement ${Math.round(ens.agreement*100)}% · evidence: ${ev.counts.strong} strong / ${ev.counts.medium} medium / ${ev.counts.weak} weak / ${ev.counts.human} human-leaning${ev.conflict?' · <strong>⚠️ conflicting evidence — interval widened</strong>':''}</p>
  <h3>2 · Provenance — likely generator</h3>${attribution.map(a=>`<p>${esc(a.label)} — <strong>${Math.round(a.share*100)}%</strong><br><span class="muted">${esc(a.reasons.join('; '))}</span></p>`).join('')}
  <table>
  <tr><td>Model / version</td><td>${esc(provenance.modelVersion)}</td></tr>
  <tr><td>Date</td><td>${esc(provenance.date)}</td></tr>
  <tr><td>Prompt</td><td>${esc(provenance.prompt)}</td></tr>
  <tr><td>Negative prompt</td><td>${esc(provenance.negativePrompt)}</td></tr>
  <tr><td>Seed</td><td>${esc(provenance.seed)}</td></tr>
  <tr><td>Parameters</td><td>${esc(typeof provenance.parameters==='string'?provenance.parameters:Object.entries(provenance.parameters).map(([k,v])=>k+'='+v).join(' · '))}</td></tr>
  <tr><td>Software / encoder</td><td>${esc(provenance.software)}</td></tr>
  <tr><td>Dimensions / duration / fps</td><td>${esc(provenance.dimensions)} · ${esc(provenance.duration)} · ${esc(provenance.fps)}</td></tr>
  <tr><td>Edit chain</td><td>${esc(provenance.editChain.join(' → '))}</td></tr>
  <tr><td>C2PA</td><td>${esc(provenance.c2pa)}</td></tr>
  <tr><td>Watermark</td><td>${esc(provenance.watermark)}</td></tr>
  <tr><td>Confidence</td><td>${esc(provenance.confidence)}</td></tr></table>
  <p class="muted">${esc(provenance.note)}</p>
  ${segments&&segments.length?'<h3>Micro-segments</h3>'+segments.map(s=>`<div class="seg"><span>${esc(s.label||('#'+s.index+(s.fromLine?' L'+s.fromLine+'–'+s.toLine:'')))}</span><div class="bar"><div style="width:${s.probability*100}%"></div></div><strong>${Math.round(s.probability*100)}%</strong></div><div class="muted">${esc(s.preview)}</div>`).join(''):''}
  <h3>Evidence</h3><table>${evidence.map(e=>`<tr><td>${esc(e.tier)}</td><td><strong>${esc(e.label)}</strong><br><span class="muted">${esc(e.detail)}</span></td></tr>`).join('')}</table>
  <p class="muted">Probabilistic evidence, not proof. Verify C2PA/watermark, originals and context before any conclusion about a person.</p>`;
  $('#resultCard').scrollIntoView({behavior:'smooth'});
}
$('#imgFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;const bytes=new Uint8Array(await f.arrayBuffer());
  const meta=AIOD.scanMetadata(bytes,f.name);
  const url=URL.createObjectURL(f);$('#imgPreview').innerHTML=`<img class="preview" src="${url}"><div class="muted">${esc(meta.header?meta.header.format+' '+meta.header.width+'×'+meta.header.height:'format ?')} · ${(f.size/1024).toFixed(0)} KB · inspect hands/text/reflections/shadows at 100% — two independent anomalies beat any score</div>`;
  const img=new Image();await new Promise((res,rej)=>{img.onload=res;img.onerror=rej;img.src=url});
  const scale=Math.min(1,512/Math.max(img.width,img.height));const w=Math.max(2,Math.round(img.width*scale)),h=Math.max(2,Math.round(img.height*scale));
  const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');ctx.drawImage(img,0,0,w,h);
  const imgData=ctx.getImageData(0,0,w,h).data;
  const pix=AIOD.analyzePixels(imgData,w,h);
  const corners=AIOD.analyzeCorners(imgData,w,h);
  const metaLogit=meta.evidence.reduce((s,x)=>s+x.weight,0);
  show([{logit:metaLogit,weight:2,label:'metadata'},{logit:pix.logit,weight:1,label:'pixels'},{logit:corners?corners.logit:0,weight:0.6,label:'corner emblem proxy'}],
    meta.evidence.concat(pix.evidence,corners?corners.evidence:[]),new TextDecoder('latin1').decode(bytes.subarray(0,200000)),null,{metadata:meta});
};
$('#seBtn').onclick=async()=>{
  const u=$('#seUser').value.trim(),s=$('#seSecret').value.trim(),url=$('#seUrl').value.trim();
  if(!u||!s||!url){$('#seOut').textContent='Fill keys + public image URL.';return}
  try{const r=await fetch(`https://api.sightengine.com/1.0/check.json?models=genai&api_user=${encodeURIComponent(u)}&api_secret=${encodeURIComponent(s)}&url=${encodeURIComponent(url)}`);
    const j=await r.json();$('#seSecret').value='';
    const p=j?.type?.ai_generated;if(typeof p==='number'){external.push({name:'Sightengine genai',p});$('#seOut').textContent='Sightengine AI score added: '+Math.round(p*100)+'% — re-run an analysis to blend.'}
    else $('#seOut').textContent='Unexpected response: '+JSON.stringify(j).slice(0,200);
  }catch(err){$('#seSecret').value='';$('#seOut').textContent='Failed (CORS/quota/key?): '+err.message}
};
$('#textBtn').onclick=()=>{const t=$('#textIn').value;const f=AIOD.textFeatures(t);show([{logit:f.logit,weight:1,label:'stylometry'}],f.evidence,t,AIOD.segmentText(t))};
$('#textSample').onclick=()=>{$('#textIn').value=AIOD.BENCHMARK[1].text};
$('#codeBtn').onclick=()=>{const t=$('#codeIn').value;const f=AIOD.codeFeatures(t);show([{logit:f.logit,weight:1,label:'code'}],f.evidence,t,AIOD.segmentCode(t))};
$('#codeSample').onclick=()=>{$('#codeIn').value=AIOD.BENCHMARK[3].text};
async function inflate(bytes){const ds=new DecompressionStream('deflate-raw');const buf=await new Response(new Blob([bytes]).stream().pipeThrough(ds)).arrayBuffer();return new Uint8Array(buf)}
$('#zipFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;const bytes=new Uint8Array(await f.arrayBuffer());
  const entries=AIOD.parseZipEntries(bytes).filter(x=>/\.(js|ts|py|html|css|md|txt|json|java|c|cpp|go|rs|php|rb)$/i.test(x.name)&&x.size<300000).slice(0,200);
  const rows=[];let allEvidence=[],allText='';
  for(const en of entries){try{let data=AIOD.zipEntryData(bytes,en);if(en.method===8)data=await inflate(data);else if(en.method!==0)continue;
    const text=new TextDecoder().decode(data);allText+=text.slice(0,2000)+'\n';
    const isCode=/\.(js|ts|py|java|c|cpp|go|rs|php|rb)$/i.test(en.name);
    const feat=isCode?AIOD.codeFeatures(text):AIOD.textFeatures(text);
    const p=AIOD.calibrate(feat.logit,(feat.words||feat.nonEmpty*8));
    rows.push({name:en.name,p,logit:feat.logit});allEvidence=allEvidence.concat(feat.evidence.filter(x=>x.tier!=='neutral').map(x=>({...x,label:en.name+': '+x.label})));
  }catch(_){}}
  $('#projectOut').innerHTML='<table><tr><th>File</th><th>AI %</th></tr>'+rows.sort((a,b)=>b.p-a.p).map(r=>`<tr><td>${esc(r.name)}</td><td>${Math.round(r.p*100)}%</td></tr>`).join('')+'</table>';
  if(rows.length)show(rows.map(r=>({logit:r.logit,weight:1,label:r.name})),allEvidence.slice(0,60),allText);
};
$('#siteBtn').onclick=async()=>{
  const url=$('#siteUrl').value.trim();if(!url)return;
  try{const r=await fetch(url);const html=await r.text();
    const text=html.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ');
    const tf=AIOD.textFeatures(text),cf=AIOD.codeFeatures(html);
    show([{logit:tf.logit,weight:1,label:'site text'},{logit:cf.logit,weight:1,label:'site code'}],tf.evidence.concat(cf.evidence),html,AIOD.segmentText(text));
  }catch(err){$('#projectOut').textContent='Fetch failed (CORS or network): '+err.message+'. Download the page/ZIP and analyse locally instead.'}
};
$('#apiList').innerHTML='<table><tr><th>Detector</th><th>Type</th><th>Free</th><th>Route here</th></tr>'+AIOD.API_CATALOG.map(a=>`<tr><td><a href="${a.url}" target="_blank" rel="noopener">${esc(a.name)}</a></td><td>${esc(a.type)}</td><td>${esc(a.free)}</td><td>${esc(a.route)}</td></tr>`).join('')+'</table><p class="muted">Prices/quotas change — recheck official pages. Paid-only detectors are guide-only under the free rule.</p>';
$('#extBtn').onclick=()=>{const n=$('#extName').value.trim()||'External detector';const v=Number($('#extScore').value);if(isNaN(v))return;external.push({name:n,p:Math.max(0,Math.min(100,v))/100});alert(n+' score added. Re-run an analysis to blend it.')};
$('#benchBtn').onclick=()=>{const rows=AIOD.runBenchmark();$('#benchOut').innerHTML='<table><tr><th>Case</th><th>Expected</th><th>AI %</th><th>Pass</th></tr>'+rows.map(r=>`<tr><td>${esc(r.label)}</td><td>${esc(r.expected)}</td><td>${Math.round(r.probability*100)}%</td><td>${r.pass?'✅':'❌'}</td></tr>`).join('')+'</table>'};
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click()}
$('#dlJson').onclick=()=>lastReport&&download('ai-origin-report.json',JSON.stringify(lastReport,null,2),'application/json');
$('#dlMd').onclick=()=>lastReport&&download('ai-origin-report.md',AIOD.reportMarkdown(lastReport),'text/markdown');

/* ---- v2: video, audio, watermark catalogue ---- */
function segLabel(s){return s.label||('#'+s.index+(s.fromLine?' L'+s.fromLine+'–'+s.toLine:''))}
async function decodeAudioFile(buf){
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Web Audio unavailable');
  const ctx=new AC();try{return await ctx.decodeAudioData(buf)}finally{ctx.close&&ctx.close()}
}
function mixdown(audioBuf){
  const n=audioBuf.length,mono=new Float32Array(n);
  for(let c=0;c<audioBuf.numberOfChannels;c++){const d=audioBuf.getChannelData(c);
    for(let i=0;i<n;i++)mono[i]+=d[i]/audioBuf.numberOfChannels}
  const right=audioBuf.numberOfChannels>1?audioBuf.getChannelData(1):null;
  return{mono,right,sampleRate:audioBuf.sampleRate};
}
function drawWave(samples){
  const cv=$('#wave');if(!cv)return;const ctx=cv.getContext('2d');
  ctx.clearRect(0,0,cv.width,cv.height);ctx.fillStyle='#4f6bff';
  const step=Math.max(1,Math.floor(samples.length/cv.width));
  for(let x=0;x<cv.width;x++){let mx=0;for(let i=x*step;i<Math.min(samples.length,(x+1)*step);i++)mx=Math.max(mx,Math.abs(samples[i]));
    const h=Math.max(1,mx*cv.height);ctx.fillRect(x,(cv.height-h)/2,1,h)}
}
$('#audFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  const buf=await f.arrayBuffer();const bytes=new Uint8Array(buf);
  const cont=AIOD.scanContainer(bytes,f.name);
  const meta=AIOD.scanMetadata(bytes,f.name);
  let evidence=cont.evidence.concat(meta.evidence.filter(x=>x.kind!=='no-metadata'));
  const parts=[{logit:evidence.reduce((s,x)=>s+x.weight,0),weight:2,label:'container/metadata'}];
  let segments=[];
  try{
    const decoded=await decodeAudioFile(buf.slice(0));
    const{mono,right,sampleRate}=mixdown(decoded);
    drawWave(mono);
    const kind=$('#audioKind').value;
    const a=AIOD.analyzeAudio(mono,sampleRate,{kind,right});
    evidence=evidence.concat(a.evidence);
    parts.push({logit:a.logit,weight:1.4,label:'audio signal'});
    let structInfo='';
    if(kind!=='voice'){const ms=AIOD.analyzeMusicStructure(mono,sampleRate);
      evidence=evidence.concat(ms.evidence);
      parts.push({logit:ms.logit,weight:1.1,label:'music structure'});
      structInfo=` · key ~${ms.estimatedKey} · repetition ${ms.repetition} · crest ${ms.crestDb} dB · ~${ms.approxLufs} LUFS`;}
    segments=AIOD.segmentAudio(mono,sampleRate,3,{kind});
    $('#audInfo').textContent=`${cont.format} · ${a.durationSec}s · ${sampleRate} Hz · pitch ${a.pitchMean||'—'} Hz (CV ${a.pitchCV??'—'}) · dynamics ${a.dynamicDb} dB · centroid ${a.centroidMean} Hz · ultra-band ${a.ultraBandRatio}${structInfo}`;
  }catch(err){
    $('#audInfo').textContent='Browser could not decode this audio ('+err.message+'). Container/metadata evidence only.';
    evidence.push({tier:'neutral',kind:'decode-failed',label:'Audio decode failed in browser',detail:'Try WAV/MP3/M4A, or convert locally. Metadata evidence still shown.',weight:0});
  }
  show(parts,evidence,new TextDecoder('latin1').decode(bytes.subarray(0,300000)),segments,{metadata:meta,container:cont});
};
function frameFeatures(ctx,w,h,prevGray){
  const data=ctx.getImageData(0,0,w,h).data;
  const pix=AIOD.analyzePixels(data,w,h);
  const gray=new Float32Array(w*h);let lumaSum=0;
  for(let i=0;i<w*h;i++){gray[i]=.2126*data[i*4]+.7152*data[i*4+1]+.0722*data[i*4+2];lumaSum+=gray[i]}
  let diff=0;if(prevGray&&prevGray.length===gray.length){let s=0;for(let i=0;i<gray.length;i++)s+=Math.abs(gray[i]-prevGray[i]);diff=s/gray.length}
  const cols=8,rows=6,cells=[];
  for(let cy=0;cy<rows;cy++)for(let cx=0;cx<cols;cx++){
    let s=0,n=0;const x0=Math.floor(cx*w/cols),x1=Math.floor((cx+1)*w/cols),y0=Math.floor(cy*h/rows),y1=Math.floor((cy+1)*h/rows);
    for(let y=y0;y<y1;y++)for(let x=x0;x<x1;x++){s+=gray[y*w+x];n++}
    cells.push(n?s/n:0)}
  const corners=AIOD.analyzeCorners(data,w,h);
  return{gray,feat:{noise:pix.noise,saturation:pix.saturation,gradient:pix.gradient,diversity:pix.diversity,
    luma:lumaSum/(w*h),diff,pixLogit:pix.logit,cells},pix,corners};
}
$('#vidFile').onchange=async e=>{
  const f=e.target.files[0];if(!f)return;
  $('#vidInfo').textContent='Analysing locally…';
  const buf=await f.arrayBuffer();const bytes=new Uint8Array(buf);
  const cont=AIOD.scanContainer(bytes,f.name);
  const meta=AIOD.scanMetadata(bytes,f.name);
  let evidence=cont.evidence.concat(meta.evidence.filter(x=>x.kind!=='no-metadata'));
  const parts=[{logit:evidence.reduce((s,x)=>s+x.weight,0),weight:2,label:'container/metadata'}];
  const url=URL.createObjectURL(f);
  $('#vidPreview').innerHTML=`<video class="preview" src="${url}" controls muted playsinline style="max-width:100%"></video>`;
  const vid=document.createElement('video');vid.muted=true;vid.playsInline=true;vid.preload='auto';vid.src=url;
  try{
    await new Promise((res,rej)=>{vid.onloadedmetadata=res;vid.onerror=()=>rej(new Error('video decode failed'));setTimeout(()=>rej(new Error('metadata timeout')),15000)});
    const duration=isFinite(vid.duration)?vid.duration:(cont.durationSec||0);
    const nFrames=Math.max(4,Math.min(24,Math.round(duration*2)||12));
    const scale=Math.min(1,256/Math.max(vid.videoWidth||256,vid.videoHeight||256));
    const w=Math.max(16,Math.round((vid.videoWidth||256)*scale)),h=Math.max(16,Math.round((vid.videoHeight||144)*scale));
    const c=document.createElement('canvas');c.width=w;c.height=h;const ctx=c.getContext('2d');
    const frames=[];let prevGray=null;const thumbs=[];
    for(let i=0;i<nFrames;i++){
      const t=duration?duration*(i+0.5)/nFrames:0;
      await new Promise(res=>{const done=()=>{vid.removeEventListener('seeked',done);res()};
        vid.addEventListener('seeked',done);vid.currentTime=t;setTimeout(done,2500)});
      ctx.drawImage(vid,0,0,w,h);
      const{gray,feat,corners}=frameFeatures(ctx,w,h,prevGray);prevGray=gray;
      frames.push({t,...feat});
      if(i%Math.ceil(nFrames/8)===0)thumbs.push({t,src:c.toDataURL('image/jpeg',0.6)});
      if(i===Math.floor(nFrames/2)&&corners)evidence=evidence.concat(corners.evidence.filter(x=>x.kind==='corner-emblem'));
    }
    $('#vidFrames').innerHTML=thumbs.map(x=>`<figure><img src="${x.src}" alt="frame ${x.t.toFixed(1)}s"><figcaption>${x.t.toFixed(1)}s</figcaption></figure>`).join('');
    const temporal=AIOD.analyzeFrames(frames);
    evidence=evidence.concat(temporal.evidence);
    parts.push({logit:temporal.logit,weight:1.3,label:'temporal coherence'});
    parts.push({logit:temporal.frameLogit,weight:0.9,label:'frame pixels'});
    const segments=AIOD.segmentFrames(frames,Math.max(1,duration/6||2));
    $('#vidInfo').textContent=`${cont.format} · ${duration?duration.toFixed(1)+'s':'duration ?'} · ${vid.videoWidth}×${vid.videoHeight} · tracks: ${cont.tracks.map(t=>t.handler+(t.fps?' '+t.fps+'fps':'')).join(', ')||'—'} · encoder: ${cont.encoder||'—'} · ${frames.length} frames sampled`;
    // Audio track: many browsers can decode MP4/M4A audio via Web Audio.
    try{
      const decoded=await decodeAudioFile(buf.slice(0));
      const{mono,right,sampleRate}=mixdown(decoded);
      const a=AIOD.analyzeAudio(mono,sampleRate,{kind:'auto',right});
      evidence=evidence.concat(a.evidence.map(x=>({...x,label:'Audio track: '+x.label})));
      parts.push({logit:a.logit,weight:1,label:'audio track'});
    }catch(_){
      evidence.push({tier:'neutral',kind:'audio-track',label:'Audio track not decoded by browser',detail:'Extract the audio (e.g. ffmpeg) and analyse it in the Audio tab, or use an official verifier.',weight:0});
    }
    show(parts,evidence,new TextDecoder('latin1').decode(bytes.subarray(0,300000)),segments,{metadata:meta,container:cont});
  }catch(err){
    $('#vidInfo').textContent='Frame sampling failed ('+err.message+'). Container/metadata evidence only — try MP4/WebM.';
    show(parts,evidence,new TextDecoder('latin1').decode(bytes.subarray(0,300000)),null,{metadata:meta,container:cont});
  }
};
$('#wmList').innerHTML='<table><tr><th>Verifier</th><th>Media</th><th>Mark</th><th>Access</th><th>Route here</th></tr>'+
  AIOD.WATERMARK_CATALOG.map(a=>`<tr><td><a href="${a.url}" target="_blank" rel="noopener">${esc(a.name)}</a><br><span class="muted">${esc(a.vendor)}</span></td><td>${esc(a.media)}</td><td>${esc(a.mark)}</td><td>${esc(a.access)}</td><td>${esc(a.route)}</td></tr>`).join('')+
  '</table><p class="muted">Access/pricing checked December 2026 — recheck official pages. Invisible watermarks need the maker/partner detector or the right key; nobody can find them all locally.</p>';

/* ---- v3: link analysis, characteristics database, lyrics ---- */
$('#lyricsBtn').onclick=()=>{const t=$('#lyricsIn').value;const f=AIOD.analyzeLyrics(t);
  const tf=AIOD.textFeatures(t);
  show([{logit:f.logit,weight:1.3,label:'lyrics structure'},{logit:tf.logit,weight:0.7,label:'stylometry'}],
    f.evidence.concat(tf.evidence),t,AIOD.segmentText(t))};
function renderProfiles(q){
  q=(q||'').toLowerCase();
  const match=p=>!q||JSON.stringify(p).toLowerCase().includes(q);
  $('#profileList').innerHTML='<table><tr><th>Generator</th><th>Media</th><th>Typical output</th><th>Metadata</th><th>Watermark</th><th>Artefacts / tells</th></tr>'+
    AIOD.MODEL_PROFILES.filter(match).map(p=>`<tr><td><strong>${esc(p.id)}</strong></td><td>${esc(p.media)}</td><td>${esc(p.typical)}</td><td>${esc(p.metadata)}</td><td>${esc(p.watermark)}</td><td>${esc(p.artifacts)}</td></tr>`).join('')+'</table>';
  $('#musicProfileList').innerHTML='<table><tr><th>Music generator</th><th>Structure</th><th>Voice</th><th>Spectrum</th><th>Metadata</th><th>Detectors</th></tr>'+
    AIOD.MUSIC_PROFILES.filter(match).map(p=>`<tr><td><strong>${esc(p.label)}</strong></td><td>${esc(p.structure)}</td><td>${esc(p.voice)}</td><td>${esc(p.spectrum)}</td><td>${esc(p.metadata)}</td><td>${esc(p.detectors)}</td></tr>`).join('')+'</table>';
}
renderProfiles('');
$('#profileSearch').oninput=e=>renderProfiles(e.target.value);
function dispatchFile(inputId,file){
  const input=$(inputId);const dt=new DataTransfer();dt.items.add(file);
  input.files=dt.files;input.dispatchEvent(new Event('change'));
}
$('#linkBtn').onclick=async()=>{
  const raw=$('#linkUrl').value.trim();const c=AIOD.classifyUrl(raw);
  const out=$('#linkOut');
  if(!c.ok){out.textContent=c.reason;return}
  if(c.kind==='social'){out.innerHTML=`<strong>${esc(c.label)} link detected.</strong> ${esc(c.guide)}`;return}
  out.textContent='Detected: '+c.label+'. Fetching in your browser…';
  const target=c.kind==='github-repo'?c.archiveUrl:c.url;
  try{
    const r=await fetch(target);
    if(!r.ok)throw new Error('HTTP '+r.status);
    const blob=await r.blob();
    const name=(new URL(target).pathname.split('/').filter(Boolean).pop()||'download')+(c.kind==='github-repo'?'.zip':'');
    const type=blob.type||'';
    let kind=c.kind;
    if(kind==='website'||kind==='github-repo'){
      if(/image\//.test(type))kind='image';
      else if(/video\//.test(type))kind='video';
      else if(/audio\//.test(type))kind='audio';
      else if(/zip/.test(type))kind='project';
    }
    const file=new File([blob],name,{type});
    out.textContent='Fetched '+(blob.size/1024).toFixed(0)+' KB ('+(type||'unknown type')+') → analysing as '+kind+' locally.';
    if(kind==='image')dispatchFile('#imgFile',file);
    else if(kind==='video')dispatchFile('#vidFile',file);
    else if(kind==='audio')dispatchFile('#audFile',file);
    else if(kind==='project'||kind==='github-repo')dispatchFile('#zipFile',file);
    else{
      const text=await blob.text();
      if(kind==='code'){$('#codeIn').value=text;$('#codeBtn').click()}
      else if(/html/.test(type)||kind==='website'){
        const plain=text.replace(/<script[\s\S]*?<\/script>/gi,' ').replace(/<style[\s\S]*?<\/style>/gi,' ').replace(/<[^>]+>/g,' ');
        const tf=AIOD.textFeatures(plain),cf=AIOD.codeFeatures(text);
        show([{logit:tf.logit,weight:1,label:'site text'},{logit:cf.logit,weight:1,label:'site code'}],
          tf.evidence.concat(cf.evidence),text,AIOD.segmentText(plain));
      }else{$('#textIn').value=text;$('#textBtn').click()}
    }
  }catch(err){
    out.innerHTML=`<strong>Fetch blocked</strong> (${esc(err.message)}). Most sites refuse cross-origin reads (CORS), require login, or hotlink-protect files. Lawful routes: open the link, save/download the file yourself, then drop it in the matching tab; for a GitHub repo use Code → Download ZIP; for a website save the page or ZIP the project. ${esc(c.guide||'')}`;
  }
};
