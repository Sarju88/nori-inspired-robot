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
  // Concept geometry in meters. The neck occupies the original swivel location.
  const chestPanel = robot.children.find(node => /^UP_COVER_Satin[ _]front[ _]panel$/.test(node.name));
  if (!chestPanel) throw new Error('Chest front panel missing from model');

  // The original fascia was about 146 mm wide. Extend it over the 165 mm module.
  chestPanel.scale.z *= .176/.146;

  for (const node of [...robot.children]) {
    if (node.name.startsWith('UP_') && node.position.y > .895) robot.remove(node);
  }

  function box(parent, dimensions, position, color) {
    const mesh = new T.Mesh(new T.BoxGeometry(...dimensions),
      new T.MeshStandardMaterial({color, roughness:.55}));
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  function cylinder(parent, radius, height, position, color) {
    const mesh = new T.Mesh(new T.CylinderGeometry(radius, radius, height, 32),
      new T.MeshStandardMaterial({color, roughness:.55}));
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  function roundedFace(parent, width, height, depth, radius, position, color, bevel = 0) {
    const outline = new T.Shape();
    const w = width/2;
    const h = height/2;
    outline.moveTo(-w+radius,-h);
    outline.lineTo(w-radius,-h);
    outline.quadraticCurveTo(w,-h,w,-h+radius);
    outline.lineTo(w,h-radius);
    outline.quadraticCurveTo(w,h,w-radius,h);
    outline.lineTo(-w+radius,h);
    outline.quadraticCurveTo(-w,h,-w,h-radius);
    outline.lineTo(-w,-h+radius);
    outline.quadraticCurveTo(-w,-h,-w+radius,-h);
    const geometry = new T.ExtrudeGeometry(outline,{
      depth, curveSegments:16, bevelEnabled:bevel > 0,
      bevelSize:bevel, bevelThickness:bevel, bevelSegments:5,
    });
    geometry.rotateY(Math.PI/2);
    const mesh = new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.48}));
    mesh.position.set(...position);
    parent.add(mesh);
    return mesh;
  }

  const neck = new T.Group();
  neck.name = 'UP_Stewart_concept';
  neck.position.set(-.009,.901,0);
  robot.add(neck);
  cylinder(neck,.069,.006,[0,.003,0],0x293340);
  cylinder(neck,.052,.006,[0,.063,0],0x445463);

  for (let i = 0; i < 6; i++) {
    const angle = i*Math.PI/3;
    const motor = box(neck,[.020,.019,.026],
      [.048*Math.cos(angle),.016,.048*Math.sin(angle)],0x243041);
    motor.rotation.y = -angle;
    const lower = new T.Vector3(.058*Math.cos(angle),.023,.058*Math.sin(angle));
    const tipAngle = angle + (i%2===0 ? .14 : -.14);
    const tip = new T.Vector3(.059*Math.cos(tipAngle),.034,.059*Math.sin(tipAngle));
    const upperAngle = angle + (i%2===0 ? .29 : -.29);
    const upper = new T.Vector3(.045*Math.cos(upperAngle),.060,.045*Math.sin(upperAngle));
    for (const [from,to,radius,color] of [
      [lower,tip,.003,0xd29348], [tip,upper,.0025,0xb8c8d4],
    ]) {
      const midpoint = from.clone().lerp(to,.5);
      const link = cylinder(neck,radius,from.distanceTo(to),midpoint.toArray(),color);
      link.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),to.clone().sub(from).normalize());
    }
  }

  // An open collar hides the motors while leaving the upper rod ends visible.
  const shroudPositions = [];
  const shroudIndices = [];
  const shroudSegments = 64;
  for (let segment = 0; segment <= shroudSegments; segment++) {
    const angle = segment / shroudSegments * 2 * Math.PI;
    const x = Math.cos(angle);
    const z = Math.sin(angle);
    const rim = .032 + .010 * (1+x)/2;
    shroudPositions.push(
      .073*x,.002,.073*z, .073*x,rim,.073*z,
      .068*x,rim,.068*z, .068*x,.002,.068*z,
    );
    if (segment === shroudSegments) continue;
    for (let edge = 0; edge < 4; edge++) {
      const a = 4*segment+edge;
      const b = 4*segment+(edge+1)%4;
      shroudIndices.push(a,b,b+4,a,b+4,a+4);
    }
  }
  const shroudGeometry = new T.BufferGeometry();
  shroudGeometry.setAttribute('position',new T.Float32BufferAttribute(shroudPositions,3));
  shroudGeometry.setIndex(shroudIndices);
  shroudGeometry.computeVertexNormals();
  const shroud = new T.Mesh(shroudGeometry,
    new T.MeshStandardMaterial({color:0xe4e9e7,roughness:.49}));
  neck.add(shroud);

  // Two eye bezels cover the phone edges and expose circular screen regions.
  const head = new T.Group();
  head.name = 'Nord_head_with_twin_eye_bezels';
  neck.add(head);
  box(head,[.043,.014,.100],[0,.072,0],0x425661);
  // A continuous rounded pod wraps the phone and tapers behind its face.
  const shellGeometry = new T.SphereGeometry(1,64,40);
  const shellPoints = shellGeometry.attributes.position;
  const roundProfile = (coordinate, exponent) =>
    Math.sign(coordinate)*Math.pow(Math.abs(coordinate),exponent);
  for (let p = 0; p < shellPoints.count; p++) {
    shellPoints.setXYZ(p,
      .038*roundProfile(shellPoints.getX(p),.80),
      .052*roundProfile(shellPoints.getY(p),.52),
      .097*roundProfile(shellPoints.getZ(p),.52));
  }
  shellPoints.needsUpdate = true;
  shellGeometry.computeVertexNormals();
  const shell = new T.Mesh(shellGeometry,
    new T.MeshStandardMaterial({color:0xeeeae2,roughness:.43}));
  shell.position.set(-.023,.119,0);
  head.add(shell);
  roundedFace(head,.086,.019,.004,.008,[.015,.110,0],0x21343c,.002);
  for (const [side,z,radius] of [[-1,-.042,.031],[1,.042,.029]]) {
    const bezel = cylinder(head,radius,.009,[.020,.122,z],0x1d3037);
    bezel.rotation.z = Math.PI/2;
    const glass = cylinder(head,radius-.003,.001,[.025,.122,z],0x0c2026);
    glass.rotation.z = Math.PI/2;
    const iris = cylinder(head,.014,.001,[.026,.122,z],0x84e3d5);
    iris.rotation.z = Math.PI/2;
    const pupil = cylinder(head,.006,.001,[.027,.122,z+side*.002],0x142a34);
    pupil.rotation.z = Math.PI/2;
    const glint = cylinder(head,.0028,.001,[.028,.128,z-.004],0xf2fffc);
    glint.rotation.z = Math.PI/2;
  }

  // The unequal swept stems make the silhouette visible at full-robot scale.
  for (const [side,height,sweep] of [[-1,.049,.020],[1,.062,.025]]) {
    const foot = new T.Vector3(-.020,.166,side*.056);
    const tip = new T.Vector3(-.031,.166+height,side*(.056+sweep));
    cylinder(head,.006,.008,foot.toArray(),0x324a54);
    const stem = cylinder(head,.0034,foot.distanceTo(tip),
      foot.clone().lerp(tip,.5).toArray(),0x314751);
    stem.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),tip.clone().sub(foot).normalize());
    const cap = new T.Mesh(new T.SphereGeometry(.005,16,12),
      new T.MeshStandardMaterial({color:0x68bdb2,roughness:.48}));
    cap.position.copy(tip);
    head.add(cap);
  }

  const screen = new T.Group();
  screen.name = 'UP_Chest_display';
  robot.add(screen);
  // Listed Hosyond module envelope, with the 7-inch active area inset.
  box(screen,[.015,.125,.165],[.0475,.774,0],0x222c37);
  box(screen,[.001,.089,.154],[.0555,.774,0],0x407e9a);

  const door = new T.Group();
  door.name = 'UP_Chest_door_hinge';
  door.position.set(chestPanel.position.x,.882,0);
  robot.add(door);
  const openPanel = chestPanel.clone();
  openPanel.position.sub(door.position);
  door.add(openPanel);
  door.rotation.z = Math.PI/2;
  door.visible = screen.visible = false;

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
    ['Nord N100 · eyes and mic','#4fa6ad',[.023,1.019,0],true],
    ['Six-servo Stewart neck','#c38c49',[.046,.951,0],true],
    ['7-inch Hosyond touchscreen','#4fa6ad',[.056,.774,0],true,'chest'],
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
  const chestDoor = root.querySelector('[data-chest-door]');
  const headView = root.querySelector('[data-head-view]');
  const neckCover = root.querySelector('[data-neck-cover]');
  const views = {'three-quarter':[28,15],front:[0,0],rear:[180,0],top:[0,90],underside:[0,-90]};
  const defaults = {yaw:28,pitch:15,zoom:1,labels:true,lift:0,cutaway:false,chestOpen:false,headView:false,neckExposed:false};
  let state = {...defaults};
  let width, height, drag;
  const direction = new T.Vector3();
  const target = new T.Vector3();
  const turn = new T.Quaternion();
  const upAxis = new T.Vector3(0,1,0);
  const pitchAxis = new T.Vector3(0,0,1);
  const radians = Math.PI / 180;
  const wrap = angle => ((angle+180)%360+360)%360-180;
  const clamp = (n,min,max) => Math.max(min,Math.min(max,n));

  function placeLabels() {
    const lanes = [[],[]];
    for (const part of tags) {
      const active = part.mode==='chest' ? state.chestOpen :
        part.mode==='interior' ? state.cutaway :
        part.mode==='exterior' ? !state.cutaway : true;
      part.label.style.display = part.line.style.display = part.dot.style.display = active ? '' : 'none';
      if (!active) continue;
      const point = part.point.clone();
      if (part.moves) point.y += state.lift/1000;
      if (part.label.textContent==='Protected cable loop') point.set(-.022,.59+state.lift/2000,.038);
      point.project(camera);
      if (state.headView && (Math.abs(point.x)>1 || Math.abs(point.y)>1 || Math.abs(point.z)>1)) {
        part.label.style.display = part.line.style.display = part.dot.style.display = 'none';
        continue;
      }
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
    const fit = state.headView ? Math.max(.37,.37/camera.aspect) :
      Math.max(size.y, Math.max(size.x,size.z) / camera.aspect);
    if (state.headView) target.set(.005,.961+state.lift/1000,0);
    else target.copy(center);
    const distance = fit * 1.22 / (2*Math.tan(camera.fov*radians/2)) / state.zoom;
    turn.setFromAxisAngle(upAxis,-state.yaw*radians).multiply(new T.Quaternion().setFromAxisAngle(pitchAxis,state.pitch*radians));
    direction.set(distance,0,0).applyQuaternion(turn);
    camera.position.copy(target).add(direction);
    camera.up.set(0,1,0).applyQuaternion(turn);
    camera.lookAt(target);
    camera.updateMatrixWorld();
    for (const {node,y,stage} of movingNodes) node.position.y = y + stage*state.lift/1000;
    for (const panel of panels) panel.visible = !state.cutaway;
    chestPanel.visible = !state.cutaway && !state.chestOpen;
    door.visible = screen.visible = state.chestOpen;
    shroud.visible = !state.neckExposed;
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
    neckCover.setAttribute('aria-pressed',state.neckExposed);
    neckCover.textContent = state.neckExposed ? 'Cover neck' : 'Expose neck';
    headView.setAttribute('aria-pressed',state.headView);
    headView.textContent = state.headView ? 'Full robot' : 'Head detail';
    chestDoor.setAttribute('aria-expanded',state.chestOpen);
    chestDoor.textContent = state.chestOpen ? 'Close chest' : 'Open chest';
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
  neckCover.addEventListener('click',()=>{
    state.neckExposed = !state.neckExposed;
    apply();
  });
  headView.addEventListener('click',()=>{
    state.headView = !state.headView;
    state.zoom = 1;
    if (state.headView) [state.yaw,state.pitch] = [16,7];
    apply();
  });
  chestDoor.addEventListener('click',()=>{
    state.chestOpen = !state.chestOpen;
    apply();
  });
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
