const root = document.getElementById('nori-arm-shells-orbit');
const status = root.querySelector('.loading');
try {
  const [T, { GLTFLoader }] = await Promise.all([
    import('https://esm.sh/three@0.183.2'),
    import('https://esm.sh/three@0.183.2/addons/loaders/GLTFLoader.js'),
  ]);
  const response = await fetch(new URL('./robot.glb', import.meta.url));
  if (!response.ok) throw new Error('Could not load the robot geometry');
  const data = await response.arrayBuffer();
  const {scene: robot} = await new GLTFLoader().parseAsync(data, '');
  const stage = root.querySelector('.stage');
  const canvas = root.querySelector('.model');
  const labels = root.querySelector('.part-labels');
  const leaders = root.querySelector('.leaders');
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(34, 1, .02, 10);
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.24;
  scene.add(robot,new T.HemisphereLight(0xf1f6ff,0x8699b4,2.25));
  for (const [color, intensity, position] of [
    [0xfff2df, 2.35, [2,4,2]], [0xc2d7ff, 1.75, [-2,2,-2]], [0xe3eeff, 1.25, [1,-1,2]],
  ]) {
    const light = new T.DirectionalLight(color,intensity);
    light.position.set(...position);
    scene.add(light);
  }
  const cable = new T.Mesh(new T.BufferGeometry(),new T.MeshStandardMaterial({color:0x313945,roughness:.82}));
  cable.visible = false;
  scene.add(cable);
  let cableAt;
  const bounds = new T.Box3().setFromObject(robot);
  const maxTravel = .20;
  const center = bounds.getCenter(new T.Vector3());
  center.y += maxTravel / 2;
  const size = bounds.getSize(new T.Vector3());
  size.y += maxTravel;
  const movingNodes = [];
  const panels = [];
  robot.traverse(node => {
    const stage = node.name.startsWith('UP_') ? 1 : node.name.startsWith('MID_') ? .5 : 0;
    if (stage) movingNodes.push({node, y:node.position.y, stage});
    if (/^(UP|MID|FIX)_COVER_/.test(node.name)) panels.push(node);
  });
  if (!movingNodes.some(({stage})=>stage===.5) || !panels.length) throw new Error('Lift or access panels missing from model');
  const svg = 'http://www.w3.org/2000/svg';
  const tags = [
    ['HDMI face display','#899aa8',[.051,.945,0],true],
    ['Speech speakers','#a9b1b9',[-.015,.947,.085],true,'exterior'],
    ['SO-101 arm covers','#8b9ba9',[.011,.669,.237],true,'exterior'],
    ['Wrist camera shields','#7d9aac',[.163,.543,.215],true,'exterior'],
    ['Enclosed lift mast','#8996a4',[.039,.460,0],false,'exterior'],
    ['Drive wheels','#879bab',[.086,.086,.217],false,'exterior'],
    ['Rounded cuboid base','#a6b4b8',[.224,.147,.052],false,'exterior'],
    ['Two LFP trays','#d4873c',[.086,.171,.081],false,'interior'],
    ['Drive controllers','#6585a4',[-.142,.160,.056],false,'interior'],
    ['Linear actuator','#6585a4',[-.024,.356,.017],false,'interior'],
    ['Keyed aluminum guide','#a6b4b8',[-.029,.465,-.025],true,'interior'],
    ['Protected cable loop','#c8974b',[.015,.56,.063],false,'interior'],
    ['Pi / Orin Nano 8GB bay','#3ea992',[.028,.790,.017],true,'interior'],
    ['Arm, lift & audio boards','#3ea992',[.021,.712,-.025],true,'interior'],
  ].map(([name,color,point,moves,mode]) => {
    const label = document.createElement('span');
    label.className = 'part-label text-small';
    label.style.setProperty('--part',color);
    label.append(document.createElement('span'),document.createTextNode(name));
    labels.append(label);
    const line = document.createElementNS(svg,'polyline');
    line.setAttribute('fill','none');
    line.setAttribute('stroke', 'var(--muted-foreground)');
    line.setAttribute('stroke-width','1');
    line.setAttribute('opacity','.75');
    const dot = document.createElementNS(svg,'circle');
    dot.setAttribute('r','3');
    dot.setAttribute('fill',color);
    leaders.append(line,dot);
    return {label,line,dot,point:new T.Vector3(...point),moves,mode};
  });
  const axes = [...root.querySelectorAll('[data-axis]')];
  const labelButton = root.querySelector('[data-labels]');
  const lift = root.querySelector('[data-lift]');
  const liftReadout = root.querySelector('[data-lift-readout]');
  const cutaway = root.querySelector('[data-cutaway]');
  const views = {'three-quarter':[28,15],front:[0,0],rear:[180,0],top:[0,90],underside:[0,-90]};
  const defaults = {yaw:28,pitch:15,zoom:1,labels:true,lift:0,cutaway:false};
  let state = {...defaults};
  let width, height, drag;
  const direction = new T.Vector3();
  const turn = new T.Quaternion();
  const upAxis = new T.Vector3(0,1,0);
  const pitchAxis = new T.Vector3(0,0,1);
  const radians = Math.PI / 180;
  const wrap = angle => ((angle+180)%360+360)%360-180;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

  function placeLabels() {
    const lanes = [[],[]];
    for (const part of tags) {
      const active = part.mode==='interior' ? state.cutaway :
        part.mode==='exterior' ? !state.cutaway : true;
      part.label.style.display = part.line.style.display = part.dot.style.display = active ? '' : 'none';
      if (!active) continue;
      const point = part.point.clone();
      if (part.moves) point.y += state.lift/1000;
      if (part.label.textContent==='Protected cable loop') point.set(-.022,.59+state.lift/2000,.038);
      point.project(camera);
      part.x = (point.x+1)*width/2;
      part.y = (1-point.y)*height/2;
      lanes[+(part.x>width/2)].push(part);
    }
    lanes.forEach((lane, right) => {
      lane.sort((a,b) => a.y-b.y);
      const step = 23;
      let next = 14;
      lane.forEach(part => { part.row = Math.max(next,part.y); next = part.row + step; });
      next = height-15;
      for (const part of [...lane].reverse()) {
        part.row = Math.min(next,part.row);
        next = part.row-step;
      }
      for (const {label,dot,line,x,y,row} of lane) {
        const labelWidth = label.offsetWidth;
        const left = right ? width-labelWidth-1 : 1;
        const end = right ? left : left+labelWidth;
        const elbow = end + (right ? -8 : 8);
        label.style.transform = `translate(${left}px,${row-label.offsetHeight/2}px)`;
        dot.setAttribute('cx',x);
        dot.setAttribute('cy',y);
        line.setAttribute('points',`${x},${y} ${elbow},${row} ${end},${row}`);
      }
    });
  }
  function draw() {
    if (!width || !height) return;
    const fit = Math.max(size.y, Math.max(size.x,size.z) / camera.aspect);
    const distance = fit * 1.22 / (2*Math.tan(camera.fov*radians/2)) / state.zoom;
    turn.setFromAxisAngle(upAxis,-state.yaw*radians).multiply(new T.Quaternion().setFromAxisAngle(pitchAxis,state.pitch*radians));
    direction.set(distance,0,0).applyQuaternion(turn);
    camera.position.copy(center).add(direction);
    camera.up.set(0,1,0).applyQuaternion(turn);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    for (const {node,y,stage} of movingNodes) node.position.y = y + stage*state.lift/1000;
    for (const panel of panels) panel.visible = !state.cutaway;
    cable.visible = state.cutaway;
    if (state.cutaway && cableAt!==state.lift) {
      const rise = state.lift/1000;
      const bend = .59 + rise*.5;
      const route = new T.CatmullRomCurve3([
        new T.Vector3(-.045,.222,.039),new T.Vector3(-.044,.432,.039),
        new T.Vector3(-.043,bend-.049,.039),new T.Vector3(-.022,bend,.038),
        new T.Vector3(.004,bend-.031,.038),new T.Vector3(.010,.682+rise,.038),
      ]);
      cable.geometry.dispose();
      cable.geometry = new T.TubeGeometry(route,32,.0038,8,false);
      cableAt = state.lift;
    }
    renderer.render(scene,camera);
    leaders.style.display = labels.style.display = state.labels ? '' : 'none';
    if (state.labels) placeLabels();
  }
  function apply() {
    for (const input of axes) {
      const angle = Math.round(state[input.dataset.axis]);
      input.value = angle;
      input.parentElement.querySelector('output').textContent = angle+'°';
    }
    labelButton.setAttribute('aria-pressed',state.labels);
    cutaway.setAttribute('aria-pressed',state.cutaway);
    lift.value = state.lift;
    lift.setAttribute('aria-valuetext',state.lift+' millimeters');
    liftReadout.textContent = state.lift+' mm · '+Math.round((bounds.max.y+state.lift/1000)*100)+' cm floor to head';
    root.querySelectorAll('[data-view]').forEach(button => {
      const [yaw,pitch] = views[button.dataset.view];
      const active = Math.abs(wrap(state.yaw-yaw)) < 1 && Math.abs(wrap(state.pitch-pitch)) < 1;
      button.classList.toggle('btn-primary',active);
      button.setAttribute('aria-pressed',active);
    });
    draw();
  }
  function restore(saved) {
    const data = saved?.privateContent;
    if (!data || !['yaw','pitch','zoom'].every(key => Number.isFinite(data[key]))) return;
    state = {...defaults,yaw:wrap(data.yaw),pitch:wrap(data.pitch),zoom:clamp(data.zoom,.68,1.8),labels:data.labels!==false,lift:Number.isFinite(data.lift)?clamp(data.lift,0,200):0,cutaway:data.cutaway===true};
    apply();
  }
  function save() {
    try { localStorage.setItem("nori-robot-view", JSON.stringify(state)); } catch {}
  }
  for (const input of axes) {
    input.addEventListener('input',()=>{ state[input.dataset.axis] = Number(input.value); apply(); });
    input.addEventListener('change',save);
  }
  root.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click',()=>{
    [state.yaw,state.pitch] = views[button.dataset.view];
    apply();
    save();
  }));
  root.querySelectorAll('[data-zoom]').forEach(button => button.addEventListener('click',()=>{
    state.zoom=clamp(state.zoom*Number(button.dataset.zoom),.68,1.8);
    draw();
    save();
  }));
  labelButton.addEventListener('click',()=>{state.labels=!state.labels; apply(); save();});
  lift.addEventListener('input',()=>{state.lift=Number(lift.value); apply();});
  lift.addEventListener('change',save);
  cutaway.addEventListener('click',()=>{
    state.cutaway=!state.cutaway;
    if (state.cutaway) [state.yaw,state.pitch]=[22,17];
    apply();
    save();
  });
  canvas.addEventListener('pointerdown',event=>{
    if (drag || event.button!==0) return;
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor='grabbing';
    drag = {id:event.pointerId,x:event.clientX,y:event.clientY};
  });
  canvas.style.cursor = 'grab';
  canvas.addEventListener('pointermove',event=>{
    if (drag?.id!==event.pointerId) return;
    state.yaw=wrap(state.yaw-(event.clientX-drag.x)*.57);
    state.pitch=wrap(state.pitch+(event.clientY-drag.y)*.57);
    drag.x=event.clientX;
    drag.y=event.clientY;
    apply();
  });
  canvas.addEventListener('lostpointercapture',()=>{
    drag = undefined;
    canvas.style.cursor='grab';
    save();
  });
  new ResizeObserver(()=>{
    width=stage.clientWidth;
    height=stage.clientHeight;
    camera.aspect=width/Math.max(height,1);
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    draw();
  }).observe(stage);
  try { restore({privateContent:JSON.parse(localStorage.getItem("nori-robot-view"))}); } catch {}
  apply();
  status.hidden = true;
} catch (error) {
  console.error('3D model initialization failed',error);
  status.textContent='Could not load the 3D model.';
  status.setAttribute('role','alert');
}
