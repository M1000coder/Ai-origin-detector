const assert=require('assert');const A=require('../core.js');let n=0;const t=(name,fn)=>{fn();n++;console.log('ok',name)};
t('metadata generator signature',()=>{const m=A.scanMetadata(new TextEncoder().encode('Software: Midjourney v6'));assert(m.signatures.some(s=>s.id==='midjourney'))});
t('metadata C2PA',()=>{const m=A.scanMetadata(new TextEncoder().encode('c2pa trainedAlgorithmicMedia claim_generator OpenAI'));assert(m.hasC2PA);assert(m.evidence.some(e=>e.tier==='strong'))});
t('metadata absence neutral',()=>{const m=A.scanMetadata(new Uint8Array([1,2,3]));assert(m.evidence[0].weight===0)});
t('png text parse',()=>{const key='parameters',val='a cat Steps: 20, Sampler: Euler';const data=Buffer.concat([Buffer.from(key+'\0'+val)]);const len=Buffer.alloc(4);len.writeUInt32BE(data.length);const png=Buffer.concat([Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a]),len,Buffer.from('tEXt'),data,Buffer.alloc(4)]);const out=A.parsePngText(new Uint8Array(png));assert.strictEqual(out[0].key,'parameters')});
t('pixels smooth saturated',()=>{const w=32,h=32,d=new Uint8ClampedArray(w*h*4);for(let i=0;i<w*h;i++){d[i*4]=240;d[i*4+1]=40;d[i*4+2]=200;d[i*4+3]=255}const p=A.analyzePixels(d,w,h);assert(p.logit>0)});
t('pixels noisy',()=>{const w=32,h=32,d=new Uint8ClampedArray(w*h*4);let seed=7;for(let i=0;i<d.length;i++){seed=(seed*1103515245+12345)%256;d[i]=seed}const p=A.analyzePixels(d,w,h);assert(p.noise>2)});
t('text ai essay leans ai',()=>{const f=A.textFeatures(A.BENCHMARK[1].text);assert(A.calibrate(f.logit,f.words)>.5)});
t('text human note leans human',()=>{const f=A.textFeatures(A.BENCHMARK[0].text);assert(A.calibrate(f.logit,f.words)<.5)});
t('code overexplained leans ai',()=>{const f=A.codeFeatures(A.BENCHMARK[3].text);assert(A.calibrate(f.logit,f.nonEmpty*8)>.5)});
t('code terse leans human',()=>{const f=A.codeFeatures(A.BENCHMARK[2].text);assert(A.calibrate(f.logit,f.nonEmpty*8)<.5)});
t('segments text',()=>{const s=A.segmentText(A.BENCHMARK[1].text+'\n\n'+A.BENCHMARK[0].text);assert(s.length>=1);assert(s[0].probability>=0&&s[0].probability<=1)});
t('segments code lines',()=>{const s=A.segmentCode(A.BENCHMARK[3].text,10);assert(s.length>=2);assert.strictEqual(s[0].fromLine,1)});
t('calibrate never absolute',()=>{assert(A.calibrate(100,10000)<=.99);assert(A.calibrate(-100,10000)>=.01)});
t('attribution signature wins',()=>{const a=A.attribution('generated with Claude by Anthropic');assert.strictEqual(a[0].id,'claude')});
t('attribution unknown',()=>{assert.strictEqual(A.attribution('hello world')[0].id,'unknown')});
t('ensemble interval',()=>{const e=A.ensemble([{logit:2,weight:1},{logit:1,weight:1}]);assert(e.probability>.5);assert(e.interval[0]<e.probability&&e.interval[1]>e.probability)});
t('zip parse stored',()=>{const {execSync}=require('child_process');execSync('cd /tmp && rm -rf ziptest && mkdir ziptest && printf "hello code" > ziptest/a.js && zip -qr ziptest.zip ziptest');const fs=require('fs');const bytes=new Uint8Array(fs.readFileSync('/tmp/ziptest.zip'));const entries=A.parseZipEntries(bytes);assert(entries.some(e=>e.name.endsWith('a.js')));const data=A.zipEntryData(bytes,entries.find(e=>e.name.endsWith('a.js')));assert(data.length>0)});
t('benchmark passes',()=>{const r=A.runBenchmark();assert(r.every(x=>x.pass),JSON.stringify(r))});
t('report markdown warning',()=>{const md=A.reportMarkdown({ensemble:A.ensemble([{logit:1}]),attribution:A.attribution('Claude'),evidence:[{tier:'weak',label:'x',detail:'y'}]});assert(/not proof/.test(md))});
t('api catalog free routes',()=>{assert(A.API_CATALOG.length>=8);assert(A.API_CATALOG.some(a=>/Sightengine/.test(a.name)))});


/* ---- v2: video / audio / watermarks ---- */
const fs=require('fs');
t('container mp4 boxes tracks fps',()=>{const{execSync}=require('child_process');
  execSync('ffmpeg -y -v error -f lavfi -i testsrc2=duration=2:size=320x240:rate=24 -f lavfi -i sine=frequency=440:duration=2 -shortest -c:v libx264 -pix_fmt yuv420p -c:a aac /tmp/aiod-test.mp4');
  const c=A.scanContainer(new Uint8Array(fs.readFileSync('/tmp/aiod-test.mp4')),'x.mp4');
  assert.strictEqual(c.format,'mp4');assert.strictEqual(c.width,320);assert(c.durationSec>1.8&&c.durationSec<2.3);
  assert(c.tracks.some(x=>x.handler==='vide'&&x.fps>20));assert(c.tracks.some(x=>x.handler==='soun'));
  assert.strictEqual(c.signatures.length,0,'compressed bytes must not fake a signature')});
t('container wav + id3',()=>{const{execSync}=require('child_process');
  execSync('ffmpeg -y -v error -f lavfi -i sine=frequency=220:duration=1 /tmp/aiod-test.wav');
  const w=A.scanContainer(new Uint8Array(fs.readFileSync('/tmp/aiod-test.wav')),'x.wav');
  assert.strictEqual(w.format,'wav');assert.strictEqual(w.sampleRate,44100);assert(w.durationSec>0.9);
  const id3=Buffer.concat([Buffer.from('ID3\x03\x00\x00\x00\x00\x00\x19'),Buffer.from('TENC'),Buffer.from([0,0,0,15,0,0,0]),Buffer.from('Made with Suno')]);
  const m=A.scanContainer(new Uint8Array(id3),'x.mp3');
  assert.strictEqual(m.format,'mp3');assert(/Suno/.test(m.encoder||''))});
t('container generator signature in metadata',()=>{
  const bytes=new TextEncoder().encode('....ftypisom....moov....udta Generated with Kling AI, prompt: a cat');
  const c=A.scanContainer(bytes,'x.mp4');assert(c.signatures.some(x=>x.id==='kling'))});
t('iptc digital source type',()=>{const m=A.scanMetadata(new TextEncoder().encode('<Iptc4xmpExt:DigitalSourceType>http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia</Iptc4xmpExt:DigitalSourceType>'));
  assert(m.evidence.some(e=>e.kind==='iptc'&&e.tier==='strong'))});
t('frames too-clean flicker leans ai',()=>{const frames=[];
  for(let i=0;i<16;i++)frames.push({t:i*0.5,noise:0.8,saturation:0.5,gradient:0.02,luma:120+(i%2?6:-6),diff:i?22:0,pixLogit:0.8,cells:Array(48).fill(100).map((v,c)=>v+((c%8>2&&c%8<6)?(i%2?30:-30):0))});
  const a=A.analyzeFrames(frames);assert(a.logit>0.5,JSON.stringify(a));assert(a.evidence.length>=3)});
t('frames noisy stable leans human',()=>{const frames=[];
  for(let i=0;i<16;i++)frames.push({t:i*0.5,noise:9+((i*7)%3),saturation:0.2,gradient:0.08,luma:110+i,diff:i?6+((i*5)%7):0,pixLogit:-0.6,cells:Array(48).fill(100)});
  const a=A.analyzeFrames(frames);assert(a.logit<0,JSON.stringify(a))});
t('segment frames timeline',()=>{const frames=[];
  for(let i=0;i<12;i++)frames.push({t:i,noise:1,saturation:0.5,gradient:0.02,luma:120,diff:5,pixLogit:0.5,cells:Array(48).fill(90)});
  const seg=A.segmentFrames(frames,4);assert.strictEqual(seg.length,3);assert(seg[0].label.includes('0'));
  assert(seg.every(x=>x.probability>=0.01&&x.probability<=0.99))});
t('audio pure tone tts-like signals',()=>{const sr=44100,s=new Float32Array(sr*3);
  for(let i=0;i<s.length;i++)s[i]=0.5*Math.sin(2*Math.PI*220*i/sr);
  const a=A.analyzeAudio(s,sr,{kind:'voice'});assert(a.pitchMean>200&&a.pitchMean<240);assert(a.logit>0)});
t('audio noisy dynamic leans human',()=>{const sr=44100,s=new Float32Array(sr*4);let seed=11;
  for(let i=0;i<s.length;i++){seed=(seed*1103515245+12345)%2147483648;const noise=(seed/2147483648-0.5)*0.06;
    const env=(i/sr%1)<0.6?1:0.05;const f=140+60*Math.sin(2*Math.PI*i/sr*0.7);
    s[i]=env*(0.4*Math.sin(2*Math.PI*f*i/sr)+noise)}
  const a=A.analyzeAudio(s,sr,{kind:'voice'});assert(a.logit<0.6,JSON.stringify(a.evidence))});
t('segment audio timeline',()=>{const sr=22050,s=new Float32Array(sr*6);
  for(let i=0;i<s.length;i++)s[i]=0.4*Math.sin(2*Math.PI*330*i/sr);
  const seg=A.segmentAudio(s,sr,2,{kind:'music'});assert.strictEqual(seg.length,3);assert(seg[2].fromSec===4)});
t('corners emblem proxy',()=>{const w=128,h=128,d=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;d[i]=200;d[i+1]=60;d[i+2]=40;d[i+3]=255}
  for(let y=h-18;y<h;y++)for(let x=w-18;x<w;x++){const i=(y*w+x)*4;const v=((x+y)%2)?255:0;d[i]=v;d[i+1]=v;d[i+2]=v}
  const c=A.analyzeCorners(d,w,h);assert(c.logit>0);assert(c.evidence.some(e=>e.kind==='corner-emblem'))});
t('watermark catalog official routes',()=>{assert(A.WATERMARK_CATALOG.length>=10);
  for(const name of['SynthID','OpenAI','Claude','TrustMark','Content Seal','ElevenLabs','Deezer'])
    assert(A.WATERMARK_CATALOG.some(x=>x.name.includes(name)),name);
  assert(A.WATERMARK_CATALOG.every(x=>x.url.startsWith('https://')&&x.access&&x.route))});
t('api catalog video audio free routes honest',()=>{
  const se=A.API_CATALOG.find(x=>/Sightengine/.test(x.name));assert(/video detection starts at Starter/i.test(se.free));
  assert(A.API_CATALOG.some(x=>/Deepfake Detector/.test(x.name)&&/Free/.test(x.free)));
  assert(A.API_CATALOG.some(x=>/xdfdet/.test(x.name)))});
t('attribution video music mentions',()=>{
  assert.strictEqual(A.attribution('made with Kling AI')[0].id,'kling');
  assert.strictEqual(A.attribution('song by Suno AI')[0].id,'suno')});


/* ---- v3: characteristics, music, links ---- */
t('generators expanded music/code/video',()=>{
  for(const id of['mureka','riffusion','musicgen','acestep','copilot','cursor','seedream','higgsfield','vidu','pixverse','kimi','glm','recraft'])
    assert(A.GENERATORS.some(g=>g.id===id),id);
  assert(A.GENERATORS.length>=60)});
t('model + music profiles',()=>{assert(A.MODEL_PROFILES.length>=24);assert(A.MUSIC_PROFILES.length>=10);
  for(const id of['suno','udio','lyria','stableaudio','elevenlabs','mureka'])
    assert(A.MUSIC_PROFILES.some(p=>p.id===id),id);
  assert(A.MODEL_PROFILES.every(p=>p.typical&&p.watermark&&p.artifacts))});
t('generation params a1111 + comfy + midjourney',()=>{
  const a=A.analyzeGenerationParams('cat\nNegative prompt: blurry\nSteps: 28, Sampler: Euler, CFG scale: 7.5, Seed: 42, Model: sdxl');
  assert.strictEqual(a.params.steps,'28');assert(a.logit>1);assert(a.evidence.some(e=>e.kind==='a1111-params'));
  const c=A.analyzeGenerationParams('{"1":{"class_type":"KSampler"},"2":{"class_type":"CheckpointLoaderSimple"}}');
  assert(c.comfy);assert(c.evidence.some(e=>e.generator==='stability'));
  const m=A.analyzeGenerationParams('portrait --ar 16:9 --v 6.1 --seed 42');
  assert(m.params.midjourneyParams.includes('--ar'));assert(m.evidence.some(e=>e.generator==='midjourney'))});
t('dimensions presets + latent grid',()=>{
  const d=A.analyzeDimensions(1792,1024);assert(d.candidates.some(x=>/DALL/.test(x)));assert(d.logit>0);
  const s=A.analyzeDimensions(1344,768);assert(s.candidates.some(x=>/SDXL/.test(x)));
  const cam=A.analyzeDimensions(4032,3024);assert(cam.logit<0.6)});
t('image header png jpeg webp gif',()=>{
  const png=new Uint8Array(24);png[0]=0x89;png[1]=0x50;
  new DataView(png.buffer).setUint32(16,1024);new DataView(png.buffer).setUint32(20,1024);
  assert.deepStrictEqual(A.parseImageHeader(png),{format:'png',width:1024,height:1024});
  const gif=new Uint8Array(10);gif.set([71,73,70,56,57,97]);new DataView(gif.buffer).setUint16(6,480,true);new DataView(gif.buffer).setUint16(8,270,true);
  assert.strictEqual(A.parseImageHeader(gif).width,480)});
t('scan metadata includes dimensions + params',()=>{
  const head=new Uint8Array(24);head[0]=0x89;head[1]=0x50;
  new DataView(head.buffer).setUint32(16,1792);new DataView(head.buffer).setUint32(20,1024);
  const tail=new TextEncoder().encode(' parameters Steps: 20, Sampler: Euler, Seed: 7');
  const bytes=new Uint8Array(head.length+tail.length);bytes.set(head);bytes.set(tail,head.length);
  const m=A.scanMetadata(bytes,'x.png');assert.strictEqual(m.header.width,1792);
  assert(m.dimensions.candidates.length);assert.strictEqual(m.generationParams.steps,'20')});
t('video profile buckets',()=>{
  const v=A.analyzeVideoProfile({durationSec:8.02,width:1920,height:1080,tracks:[{handler:'vide',fps:24},{handler:'soun'}]});
  assert(v.candidates.some(x=>/Veo/.test(x)));assert(v.logit>0);assert.strictEqual(v.hasAudio,true);
  const silent=A.analyzeVideoProfile({durationSec:5.1,width:1280,height:720,tracks:[{handler:'vide',fps:24}]});
  assert(silent.evidence.some(e=>e.kind==='video-no-audio'))});
t('pixels repeated texture + histogram',()=>{
  const w=128,h=128,d=new Uint8ClampedArray(w*h*4);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;const v=((x%16)+(y%16))*4;d[i]=v;d[i+1]=200-v;d[i+2]=128;d[i+3]=255}
  const p=A.analyzePixels(d,w,h);assert(p.duplicatePatchRatio>0.5);assert(p.evidence.some(e=>e.kind==='repeated-texture'))});
t('text french + structure signals',()=>{
  const f=A.textFeatures(A.BENCHMARK.find(b=>b.id==='ai-text-fr').text);assert(f.phraseHits.length>=3);
  const md=A.textFeatures('## Title\n\n**Key point** one. **Second** point here.\n\n## Next\n\n**Third** bold span. Furthermore, moreover, additionally, it is important to note this comprehensive robust seamless landscape.');
  assert(md.headings>=2&&md.bold>=3)});
t('code fingerprint expansion + coauthor',()=>{
  const c=A.codeFeatures(A.BENCHMARK.find(b=>b.id==='code-coauthor').text);
  assert(c.evidence.some(e=>e.tier==='strong'));assert(A.attribution('Co-Authored-By: Claude <noreply@anthropic.com>')[0].id==='claude');
  const fns=Array.from({length:4},(_,i)=>'def process_value_'+i+'(input_data):\n    result_value = input_data + '+i+'\n    return result_value').join('\n\n');
  const cf=A.codeFeatures(fns);assert(cf.functionCount>=3)});
t('lyrics tags vs human draft',()=>{
  const a=A.analyzeLyrics(A.BENCHMARK.find(b=>b.id==='lyrics-tags').text);
  assert(a.structureTags.length>=3);assert(a.logit>0.5);
  assert.strictEqual(A.attribution('[Verse] [Chorus] song')[0].id,'suno');
  const h=A.analyzeLyrics(A.BENCHMARK.find(b=>b.id==='human-lyrics').text);assert(h.logit<a.logit)});
t('music structure loop vs dynamic',()=>{
  const sr=22050;
  const loop=new Float32Array(sr*24);
  for(let i=0;i<loop.length;i++){const t=i/sr;const beat=(t%0.5)<0.05?1:0.55;
    loop[i]=beat*0.5*Math.sin(2*Math.PI*261.6*t)+beat*0.3*Math.sin(2*Math.PI*392*t)}
  const m=A.analyzeMusicStructure(loop,sr);
  assert(m.segments>=4);assert(m.estimatedKey);assert(m.repetition>0.7,JSON.stringify(m));
  const dyn=new Float32Array(sr*24);let seed=3;
  for(let i=0;i<dyn.length;i++){const t=i/sr;seed=(seed*1103515245+12345)%2147483648;
    const env=t<6?0.08:t<12?0.9:t<18?0.25:0.7;const f=[110,164,220,196][Math.floor(t/6)];
    dyn[i]=env*(0.5*Math.sin(2*Math.PI*f*t)+(seed/2147483648-0.5)*0.15)}
  const d=A.analyzeMusicStructure(dyn,sr);assert(d.sectionEnergyCV>m.sectionEnergyCV)});
t('classify url kinds + social guides',()=>{
  assert.strictEqual(A.classifyUrl('https://example.com/pic.png').kind,'image');
  assert.strictEqual(A.classifyUrl('https://cdn.example.com/clip.mp4?x=1').kind,'video');
  assert.strictEqual(A.classifyUrl('https://example.com/song.mp3').kind,'audio');
  assert.strictEqual(A.classifyUrl('https://example.com/project.zip').kind,'project');
  const gh=A.classifyUrl('https://github.com/user/repo');assert.strictEqual(gh.kind,'github-repo');assert(gh.archiveUrl.includes('codeload'));
  for(const[url,platform]of[['https://vm.tiktok.com/abc/','tiktok'],['https://youtu.be/abc','youtube'],['https://www.instagram.com/reel/abc/','instagram']]){
    const c=A.classifyUrl(url);assert.strictEqual(c.kind,'social');assert.strictEqual(c.platform,platform);
    assert.strictEqual(c.fetchable,false);assert(c.guide.length>60)}
  assert.strictEqual(A.classifyUrl('not a url').ok,false);
  assert.strictEqual(A.classifyUrl('https://example.com/page').kind,'website')});
t('analyze evidence caps weak + conflict',()=>{
  const weak=Array.from({length:10},(_,i)=>({tier:'weak',kind:'k'+i,label:'w'+i,detail:'',weight:0.8}));
  const a=A.analyzeEvidence(weak);assert(a.tierLogits.weakCapped<=2.2);assert(a.tierLogits.weakRaw>2.2);
  const c=A.analyzeEvidence([{tier:'strong',kind:'c2pa',label:'s',detail:'',weight:3.2},{tier:'human',kind:'exif',label:'h',detail:'',weight:-1.6}]);
  assert.strictEqual(c.conflict,true);
  const dup=A.analyzeEvidence([weak[0],weak[0]]);assert.strictEqual(dup.evidence.length,1)});
t('benchmark v3 passes',()=>{const r=A.runBenchmark();assert(r.length>=11);assert(r.every(x=>x.pass),JSON.stringify(r))});


t('provenance detailed from params + c2pa',()=>{
  const text='Software: ComfyUI prompt: a cat on a roof Negative prompt: blurry Steps: 28, Sampler: Euler, CFG scale: 7.5, Seed: 424242, Model: sdxl_base c2pa trainedAlgorithmicMedia synthid DateTimeOriginal 2026-12-01T10:20:30 Photoshop';
  const ev=A.scanMetadata(new TextEncoder().encode(text)).evidence;
  const p=A.buildProvenance({text,evidence:ev});
  assert.strictEqual(p.seed,'424242');assert(/cat on a roof/.test(p.prompt));
  assert(/blurry/.test(p.negativePrompt));assert.strictEqual(p.parameters.steps,'28');
  assert(/2026-12-01/.test(p.date));assert(/trainedAlgorithmicMedia/.test(p.c2pa));
  assert(/SynthID/.test(p.watermark));assert(p.editChain.some(x=>/Photoshop|ComfyUI/.test(x)));
  assert(/high|medium/.test(p.confidence))});
t('provenance unknown honest',()=>{
  const p=A.buildProvenance({text:'hello world',evidence:[]});
  assert.strictEqual(p.generatorId,'unknown');
  for(const k of['modelVersion','date','prompt','seed','software'])assert(/^Unknown/.test(p[k]),k);
  assert(/absence proves nothing/.test(p.c2pa));assert(/low/.test(p.confidence))});
t('provenance container video',()=>{
  const cont={format:'mp4',width:1920,height:1080,durationSec:8,encoder:'Lavf62.3',creation:'2026-11-02T09:00:00',hasC2PABox:true,tracks:[{handler:'vide',fps:24}]};
  const p=A.buildProvenance({text:'Generated with Veo 3.1',evidence:[],container:cont});
  assert.strictEqual(p.dimensions,'1920×1080 mp4');assert.strictEqual(p.duration,'8s');
  assert.strictEqual(p.fps,'24 fps');assert(/Veo 3.1/.test(p.modelVersion));
  assert(p.editChain.some(x=>/Re-encoded/.test(x)))});
t('report markdown provenance section',()=>{
  const prov=A.buildProvenance({text:'Seed: 7 Steps: 20, Sampler: Euler',evidence:[]});
  const md=A.reportMarkdown({ensemble:A.ensemble([{logit:1}]),attribution:A.attribution('x'),provenance:prov,evidence:[]});
  assert(/## 2 · Provenance/.test(md));assert(md.indexOf('## 1 · AI or not?')<md.indexOf('## 2 · Provenance'));assert(/Seed:\*\* 7/.test(md));assert(/Unknown/.test(md))});
console.log(n+' tests passed');
