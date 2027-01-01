const sites = {
  temple: {
    label: 'DOCUMENTED SETTINGS', heading: 'From shrine to lawn',
    note: 'Read these views as settings within the April 2025 archive. Their order follows the interface’s spatial route.',
    records: [
      ['DH-01','shrine','The shrine','A gilded figure and offerings occupy a densely arranged focal area.','The arrangement gives the room a direction for looking and attending.','A still cannot establish how long someone stayed here or which actions they performed.',[-2.05,1.73,-1.04]],
      ['DH-02','porch','The threshold','Steps lead onto a green porch framed by pink flowering shrubs.','The porch offers a point for thinking about movement between gathering outside and entering the temple.','The model places the porch schematically. The frame leaves individual paths and timing open.',[-1.4,.95,1.35]],
      ['DH-03','lawn','The festival lawn','Canopy roofs extend across the grounds beside the temple during Burmese New Year.','Temporary shelters extend the usable gathering space beyond the building.','The crop emphasizes spatial arrangement. Event order, elapsed time, and sound are unverified in this view.',[2.8,1.65,.38]]
    ]
  },
  yarchen: {
    label: 'FIELD NOTES', heading: 'From settlement to dwelling',
    note: 'The field notes move from a settlement to a single room. Locations and distances inside the model are schematic.',
    records: [
      ['YG-01','settlement','The settlement','A photograph looks across roofs and terrain under a cloudy sky.','The clustered dwellings give visual context to the lives of Tibetan women practitioners who live and practice at Yarchen Gar.','The photograph cannot locate this particular residence, identify its occupants, or establish how people share space and resources.',[-2.4,1.25,-.2]],
      ['YG-02','residence','Devotional corner','Framed devotional images and patterned textiles appear close together.','The image puts domestic material and devotional attention in close proximity.','The archive does not establish how frequently the corner was used or what a particular object meant to its resident.',[1.6,1.8,-.83]],
      ['YG-03','textiles','Everyday arrangements','A second interior view includes fabrics, bedding, and objects along the wall.','The proximity of bedding, textiles, and devotional objects gives a starting point for asking how a woman practitioner organizes a small living space.','The views do not establish measured dimensions or a particular sequence of gestures.',[2.55,.9,1.1]]
    ]
  }
};

const $ = id => document.getElementById(id);
let renderStudy;
let currentSite = 'yarchen';
let currentRecord = 0;
let currentView = 'model';
let scene, model, camera, label, backdrop, markers = [];
let theta = -.35;
let elevation = .63;
let distance = 10;
let xrMode = '';
let auto = false;

function showRecord(index) {
  currentRecord = index;
  renderStudy?.();
  const [id, image, title, observation, reading, limit] = sites[currentSite].records[index];
  drawSite($('detail'), currentSite, index);
  $('sourceType').textContent = id + ' / MODEL DETAIL';
  $('recordTitle').textContent = title;
  $('observation').textContent = observation;
  $('reading').textContent = reading;
  $('limit').textContent = limit;
  $('credit').textContent = 'Michelle Wu, ' + (currentSite === 'temple' ? 'April 2025 documentary archive' : 'July 2024 photographic archive');
  [...$('steps').children].forEach((button, i) => button.setAttribute('aria-pressed', i === index));
  markers.forEach((marker, i) => marker.setAttribute('color', i === index ? '#ffe0a1' : '#d29a4c'));
  if (label) {
    label.setAttribute('text', 'value', id + ' / ' + title + '\n' + observation + '\n\nEvidence limit: ' + limit);
  }
}

const questions = {
  yarchen: [
    'What can a settlement view show about living in proximity?',
    'How do devotional images share space with everyday belongings?',
    'What can a second view tell us about the organization of one room?'
  ],
  temple: [
    'How does the shrine organize attention within the room?',
    'What does the porch suggest about moving between inside and outside?',
    'How does temporary shelter change the use of the grounds?'
  ]
};

function setView(view) {
  currentView = view;
  if(view!=='model') stopRotation();
  const in3D = view === 'model';
  $('spatial-view').classList.toggle('alt-active', !in3D);
  $('alt-view').hidden = in3D;
  document.querySelectorAll('[data-view]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.view === view);
  });
  if (in3D) {
    requestAnimationFrame(() => {
      if (scene?.renderer) scene.resize();
      updateCamera();
    });
    return;
  }
  const intro = document.createElement('p');
  intro.textContent = view === 'photo'
    ? 'Compare the model details with observations from my field notes.'
    : 'Follow questions about dwelling, devotion, and gathering. Each question leads to a field record and the limits of its evidence.';
  const cards = document.createElement('div');
  cards.className = 'archive-cards';
  for (const [index, [id, file, title, observation, reading, limit]] of sites[currentSite].records.entries()) {
    const card = document.createElement('article');
    const media = document.createElement('canvas');
    media.width=720; media.height=396;
    media.setAttribute('aria-hidden','true');
    drawSite(media,currentSite,index);
    const content = document.createElement('div');
    const recordId = document.createElement('p');
    recordId.className = 'eyebrow';
    recordId.textContent = id;
    const heading = document.createElement('h2');
    heading.textContent = view === 'photo' ? title : questions[currentSite][index];
    const note = document.createElement('p');
    note.textContent = observation;
    const context = document.createElement('p');
    context.textContent = 'Interpretation — ' + reading;
    const bounds = document.createElement('p');
    bounds.className = 'evidence-limit';
    bounds.textContent = 'Evidence limit — ' + limit;
    content.append(recordId,heading,note,context,bounds);
    card.append(media,content);
    cards.append(card);
  }
  $('alt-view').replaceChildren(intro,cards);
}

function selectSite(site) {
  currentSite = site;
  const {label, heading, note, records} = sites[site];
  $('sequenceType').textContent = label;
  $('sequenceTitle').textContent = heading;
  $('sequenceNote').textContent = note;
  $('steps').replaceChildren(...records.map(([id,,title], index) => {
    const button = document.createElement('button');
    const code = document.createElement('small');
    code.textContent = id;
    button.append(code, title);
    button.onclick = () => showRecord(index);
    return button;
  }));
  document.querySelectorAll('[data-site]').forEach(button => {
    button.setAttribute('aria-pressed', button.dataset.site === site);
  });
  stopRotation();
  if (model) build();
  showRecord(0);
  setView(currentView);
}

function add(tag, attrs, parent = model) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, Array.isArray(value) ? value.join(' ') : value);
  parent.append(el);
  return el;
}
function build() {
  model.replaceChildren();
  markers = [];
  buildSite(currentSite,add);
  for (const [index, rec] of sites[currentSite].records.entries()) {
    const [x,y,z] = rec[6];
    add('a-cylinder',{position:[x,y-.25,z],radius:.022,height:.48,color:'#d29a4c','segments-radial':12});
    const marker = add('a-sphere',{position:[x,y,z],radius:.145,color:'#d29a4c','segments-width':16,'segments-height':12,class:'hotspot',material:'emissive: #b47833; emissiveIntensity: .48'});
    marker.addEventListener('click', () => showRecord(index));
    markers.push(marker);
  }
}
function updateCamera() {
  if(renderStudy) return renderStudy();
  if (!camera || xrMode) return;
  const orb = camera.object3D;
  const view = $('viewport');
  if(!view.clientWidth || !view.clientHeight)return;
  const radius = distance * Math.max(1, 1.28 / (view.clientWidth / view.clientHeight));
  orb.position.set(radius*Math.sin(theta)*Math.cos(elevation),1+radius*Math.sin(elevation),radius*Math.cos(theta)*Math.cos(elevation));
  const target = new AFRAME.THREE.Vector3(0,.47,0);
  orb.quaternion.setFromRotationMatrix(new AFRAME.THREE.Matrix4().lookAt(orb.position,target,orb.up));
}
function setup3D() {
  scene = add('a-scene',{
    embedded:'',renderer:'antialias: true; colorManagement: true; alpha: true; maxCanvasWidth: 1800',
    'xr-mode-ui':'enabled: false','loading-screen':'enabled: false',
    webxr:'referenceSpaceType: local; requiredFeatures: local; optionalFeatures: hit-test, dom-overlay; overlayElement: #ar-overlay;',
    'ar-hit-test':'target: #scene-model; type: map; src: url(assets/reticle.svg);'
  },$('stage'));
  scene.style.touchAction = 'none';
  add('a-entity',{light:'type: ambient; color: #e4e2cc; intensity: 1.64'},scene);
  add('a-entity',{light:'type: directional; color: #ffddad; intensity: 2.55',position:[-3,7,3]},scene);
  add('a-entity',{light:'type: directional; color: #b1c7c4; intensity: .72',position:[3,5,-2]},scene);
  model = add('a-entity',{id:'scene-model'},scene);
  camera = add('a-entity',{camera:'fov: 42; near: .04; far: 90'},scene);
  backdrop = add('a-sky',{color:'#242d26',visible:false},scene);
  label = add('a-text',{visible:false,position:[0,.16,-1.9],align:'center',width:2.40,color:'#fff2d3','wrap-count':45},scene);
  for(const hand of ['left','right']) {
    add('a-entity',{'laser-controls':'hand: '+hand,raycaster:'objects: .hotspot; far: 20;'},scene);
  }
  build();
  showRecord(0);
  scene.addEventListener('loaded', updateCamera, {once:true});
  scene.addEventListener('renderstart', () => {
    updateCamera();
    const canvas = scene.canvas;
    const inputs = new Map();
    let moved = false;
    const span = () => {
      const [a,b] = inputs.values();
      return Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
    };
    canvas.addEventListener('pointerdown',e => {
      if(xrMode) return;
      if(!inputs.size) moved=false;
      inputs.set(e.pointerId,e);
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove',e => {
      if (!inputs.has(e.pointerId)) return;
      const prev = inputs.get(e.pointerId);
      if (!moved && inputs.size === 1 && Math.hypot(e.clientX-prev.clientX,e.clientY-prev.clientY)<4) return;
      moved = true;
      stopRotation();
      if (inputs.size === 2) {
        const before = span();
        inputs.set(e.pointerId,e);
        distance = Math.max(5,Math.min(19,distance+(before-span())*.025));
      } else {
        const gain = .008;
        theta -= (e.clientX-prev.clientX)*gain;
        elevation = Math.max(.16, Math.min(1.35,elevation+(e.clientY-prev.clientY)*gain));
        inputs.set(e.pointerId,e);
      }
      updateCamera();
    });
    canvas.addEventListener('pointerup',e => {
      if (!inputs.delete(e.pointerId) || moved || xrMode) return;
      const rect = canvas.getBoundingClientRect();
      const ray = new AFRAME.THREE.Raycaster();
      ray.setFromCamera({x:(e.clientX-rect.left)/rect.width*2-1,y:1-(e.clientY-rect.top)/rect.height*2},scene.camera);
      const hit = ray.intersectObjects(markers.map(marker=>marker.getObject3D('mesh')).filter(Boolean))[0];
      if(hit) showRecord(markers.findIndex(marker=>marker.getObject3D('mesh')===hit.object));
    });
    canvas.addEventListener('pointercancel',e => inputs.delete(e.pointerId));
    canvas.addEventListener('wheel', e => {
      e.preventDefault();
      distance = Math.max(5,Math.min(19,distance+e.deltaY*.01));
      updateCamera();
    },{passive:false});
  },{once:true});
  scene.addEventListener('enter-vr', () => {
    if (!scene.xrSession) return;
    xrMode = scene.is('ar-mode') ? 'ar' : 'vr';
    stopRotation();
    camera.object3D.position.set(0,0,0);
    camera.object3D.rotation.set(0,0,0);
    const ar = xrMode==='ar';
    model.setAttribute('scale',ar ? '.13 .13 .13' : '.30 .30 .30');
    model.setAttribute('position', ar ? '0 -.5 -1.4' : '0 -.9 -2.65');
    model.setAttribute('visible',!ar);
    backdrop.setAttribute('visible',!ar);
    label.setAttribute('visible',!ar);
    scene.setAttribute('ar-hit-test','enabled',true);
    if(ar) updateOverlay();
  });
  scene.addEventListener('ar-hit-test-select', () => {
    scene.setAttribute('ar-hit-test','enabled',false);
    $('ar-instructions').textContent = 'Placement set. Select a field record below.';
  });
  scene.addEventListener('exit-vr', () => {
    xrMode = '';
    model.setAttribute('scale','1 1 1');
    model.setAttribute('position','0 0 0');
    model.setAttribute('visible',true);
    backdrop.setAttribute('visible',false);
    label.setAttribute('visible',false);
    updateCamera();
  });
  window.addEventListener('resize', updateCamera);
}
function updateOverlay() {
  $('ar-instructions').textContent = 'Point the camera at a surface, then tap to place the model.';
  $('ar-records').replaceChildren(...sites[currentSite].records.map((record,index) => {
    const button=document.createElement('button');
    button.textContent=record[2];
    button.onclick=() => {
      showRecord(index);
      $('ar-instructions').textContent = record[3] + ' Evidence limit: ' + record[5];
    };
    return button;
  }));
}
function stopRotation() {
  cancelAnimationFrame(rotationFrame);
  auto=false;
  $('rotate').textContent='Rotate model';
}
let rotationFrame;
function animate() {
  if(!auto) return;
  theta += .004;
  updateCamera();
  rotationFrame=requestAnimationFrame(animate);
}
async function enter(mode) {
  try {
    if (!scene?.hasLoaded || !navigator.xr || !await navigator.xr.isSessionSupported('immersive-'+mode)) {
      $('status').textContent = mode==='vr' ? 'VR requires a WebXR headset and compatible browser.' : 'Surface placement requires WebXR AR with hit-test and a compatible device.';
      return;
    }
    await (mode==='vr' ? scene.enterVR() : scene.enterAR());
  } catch {
    $('status').textContent = 'The XR session could not start. Check device permissions and browser support.';
  }
}
document.querySelectorAll('[data-view]').forEach(button => button.onclick = () => setView(button.dataset.view));
document.querySelectorAll('[data-site]').forEach(button => button.onclick = () => selectSite(button.dataset.site));
$('reset').onclick = () => {
  stopRotation();
  theta=-.35; elevation=.63; distance=10;
  updateCamera();
};
$('rotate').onclick = () => {
  if(auto) return stopRotation();
  auto=true;
  $('rotate').textContent='Pause rotation';
  animate();
};
$('vr').onclick = () => enter('vr');
$('ar').onclick = () => enter('ar');
$('ar-exit').onclick = () => scene?.exitVR();
$('ar-overlay').addEventListener('beforexrselect',e => {if(e.target.closest('button'))e.preventDefault();});
selectSite('yarchen');
let supports3D = false;
try {
  supports3D=!new URLSearchParams(location.search).has('lite') && !!(window.AFRAME && document.createElement('canvas').getContext('webgl2'));
  if(supports3D) setup3D();
} catch (err) {
  console.warn('Using the canvas model',err);
  supports3D=false;
  scene=model=camera=label=backdrop=null;
  markers=[];
}
if(!supports3D) {
  setupStudy();
}
if(supports3D) (async () => {
  const available = await Promise.all(['immersive-vr','immersive-ar'].map(mode=>navigator.xr?.isSessionSupported(mode).catch(()=>false)));
  $('status').textContent = available.some(Boolean) ? 'Detected: '+available.map((ok,i)=>ok?['VR','AR'][i]:'').filter(Boolean).join(' and ') : 'Desktop 3D active. Immersive modes need compatible hardware.';
})();

// Keyboard controls and record navigation are shared with the WebGL version.
function setupStudy(){
  const canvas=document.createElement('canvas');
  $('stage').replaceChildren(canvas);
  $('help').textContent='Drag to rotate · Select a gold marker';
  document.querySelector('.xr').hidden=true;
  document.querySelector('[data-view="model"]').textContent='Spatial Model';
  let start, hits=[];
  renderStudy=()=>{
    if(!canvas.clientWidth || currentView!=='model')return;
    const ratio=Math.min(devicePixelRatio,2);
    const w=Math.round(canvas.clientWidth*ratio),h=Math.round(canvas.clientHeight*ratio);
    if(canvas.width!==w || canvas.height!==h){canvas.width=w;canvas.height=h;}
    hits=drawSite(canvas,currentSite,-1,theta,10/distance,currentRecord);
  };
  new ResizeObserver(renderStudy).observe(canvas);
  canvas.addEventListener('pointerdown',e=>{
    stopRotation();canvas.setPointerCapture(e.pointerId);start={x:e.clientX,y:e.clientY,theta};
  });
  canvas.addEventListener('pointermove',e=>{
    if(!start)return;
    theta=start.theta-(e.clientX-start.x)*.01;renderStudy();
  });
  canvas.addEventListener('pointercancel',()=>{start=null;});
  canvas.addEventListener('pointerup',e=>{
    if(!start)return;
    const delta=Math.hypot(start.x-e.clientX,start.y-e.clientY);
    start=null;
    if(delta>6)return;
    const ratio=canvas.width/canvas.clientWidth;
    const index=hits.findIndex(([x,y])=>Math.hypot(x/ratio-e.offsetX,y/ratio-e.offsetY)<24);
    if(index>=0)showRecord(index);
  });
  renderStudy();
}
