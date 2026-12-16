/*
 * LUMIO · LIGHTING — Procedural Sea Breeze Teahouse Scene Engine
 * Extracted verbatim from LUMIO-Lighting-EN.html (same geometry, PBR materials, fixed camera, shaders).
 * MIT License — Copyright (c) 2026 Lumio Games
 */
(function(global){
'use strict';

global.createLumioLightingEngine = function createLumioLightingEngine(THREE, options){
  options = options || {};
const pad = x => String(x).padStart(2,'0');
const SONG = '"Lumio Song","Songti SC",SimSun,serif';
const ROMAN = 'Baskerville,"Times New Roman",Georgia,serif';
const SANS = '"Helvetica Neue",Arial,"PingFang SC","Microsoft YaHei","Lumio Song",sans-serif';
const {sin,cos,sqrt,abs,min,max,floor,PI,hypot} = Math, TAU = PI*2, deg = PI/180;
const V = (x=0,y=0,z=0)=>new THREE.Vector3(x,y,z), C = s=>new THREE.Color(s);
const clamp = (x,l=0,h=1)=>min(h,max(l,x));
function seed(value){
  return () => {
    value = (value + 0x6D2B79F5)|0;
    let x = Math.imul(value ^ value>>>15,1|value);
    x = x + Math.imul(x ^ x>>>7,61|x) ^ x;
    return ((x ^ x>>>14)>>>0) / 4294967296;
  };
}
let dice=seed(20310524);
const rand=(a=0,b=1)=>a+(b-a)*dice();
const pick=a=>a[floor(rand(0,a.length))];
const rgbCache = new Map();
const rgb = c=>c.isColor ? c : (rgbCache.get(c) || (rgbCache.set(c,C(c)),rgbCache.get(c)));
const tint = (c,s)=>rgb(c).clone().multiplyScalar(s);
const lerpColor = (a,b,t)=>rgb(a).clone().lerp(rgb(b),t);
const uniform = value=>({value});
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45,1,.09,320);
const mirror = camera.clone(),tideCam=camera.clone();
tideCam.layers.set(1);
const street = new THREE.Group();
scene.add(street);
const EYE=1.46, CAM_Z=10.042, PITCH=1.24*deg;
const lamps=[], signs=[];
let renderer,gl,memoryLite=false,softwareGL=false;

// 1. Batch the pieces in local coordinates and combine them into a few buffer geometries.
const STONE=0, WALL=1, WOOD=2, IRON=3, TILE=4, BARK=5, LEAF=6, GLASS=7,
      BULB=8, BRASS=9, LINEN=10, ROAD=11, REDTUBE=12, TEALTUBE=13, LAMP=14, SHADE=15, LITGLASS=16;
class Batch {
  p=[]; n=[]; c=[]; k=[]; f=[];
  vertex(v,n,col,k) {
    const i = this.k.length, color=rgb(col);
    this.p.push(v.x,v.y,v.z); this.n.push(n.x,n.y,n.z);
    this.c.push(color.r,color.g,color.b); this.k.push(k);
    return i;
  }
  face(points,col,k,colors=null,normal=null){
    const i=this.k.length;
    const n=normal || points[1].clone().sub(points[0]).cross(points[2].clone().sub(points[0])).normalize();
    for(let j=0;j<points.length;j++) this.vertex(points[j],n,colors ? colors[j]:col,k);
    for(let j=2;j<points.length;j++) this.f.push(i,i+j-1,i+j);
  }
  bridge(a,b,n) {
    for(let j=0;j<n;j++){
      let q=(j+1)%n;
      this.f.push(a+j,a+q,b+q,a+j,b+q,b+j);
    }
  }
  finish(parent,name,cast=true) {
    if(!this.k.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));
    g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));
    g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));
    g.setAttribute('surface',new THREE.Float32BufferAttribute(this.k,1));
    g.setIndex(this.f); g.computeBoundingSphere();
    this.p=this.n=this.c=this.k=this.f=null;
    const m=new THREE.Mesh(g,finishMaterial);
    m.name=name; m.castShadow=cast; m.receiveShadow=true; parent.add(m);
    return m;
  }
}
class Frame {
  constructor(batch=new Batch(),x=0,y=0,z=0,a=0) {
    this.b=batch; this.x=x;this.y=y;this.z=z;this.a=a;this.s=sin(a);this.c=cos(a);
  }
  at(x,y,z) {return V(this.x+this.c*x+this.s*z,this.y+y,this.z-this.s*x+this.c*z)}
  sub(x=0,y=0,z=0,a=0){const p=this.at(x,y,z);return new Frame(this.b,p.x,p.y,p.z,this.a+a)}
  face(p,col,k=STONE,colors=null) {this.b.face(p.map(q=>this.at(...q)),col,k,colors)}
  box(x,y,z,w,h,d,col,k=STONE) {
    const X=x+w/2,Y=y+h/2,Z=z+d/2;
    x-=w/2;y-=h/2;z-=d/2;
    const a=this.at(x,y,Z),b=this.at(X,y,Z),c=this.at(X,Y,Z),e=this.at(x,Y,Z),
          f=this.at(x,y,z),g=this.at(X,y,z),j=this.at(X,Y,z),l=this.at(x,Y,z);
    this.b.face([a,b,c,e],col,k); this.b.face([g,f,l,j],col,k);
    this.b.face([b,g,j,c],col,k); this.b.face([f,a,e,l],col,k);
    this.b.face([e,c,j,l],col,k); this.b.face([f,g,b,a],tint(col,.72),k);
  }
  // Parallel transport keeps each cross section aligned along a tapered branch, pipe, or wheel.
  tube(points,radii,col,k=IRON,n=8,cap=false,gnarl=0){
    const path=points.map(q=>this.at(...q)),b=this.b;
    let side,prev;
    const ring=Array.from({length:n},(_,j)=>1+gnarl*(sin(j*TAU*3/n)*.5+cos(j*TAU*7/n)*.32+sin(j*TAU*11/n)*.26));
    const base=rgb(col);
    for(let i=0;i<path.length;i++){
      const p=path[i], axis=path[min(path.length-1,i+1)].clone().sub(path[max(0,i-1)]).normalize();
      if(!side)side=(abs(axis.y)>.91 ? V(1,0,0):V(0,1,0));
      side.addScaledVector(axis,-side.dot(axis)).normalize();
      const other=axis.clone().cross(side), r=typeof radii==='number'?radii:radii[i], first=b.k.length;
      const capPoints=[];
      for(let j=0;j<n;j++){
        const a=TAU*j/n+i*gnarl*.06;
        const normal=side.clone().multiplyScalar(cos(a)).addScaledVector(other,sin(a));
        const v=p.clone().addScaledVector(normal,r*ring[j]);
        b.vertex(v,normal,gnarl?tint(base,clamp(1+(ring[j]-1)*1.8,.42,1.5)):base,k);
        if(cap)capPoints.push(v);
      }
      if(cap&&i===0)b.face(capPoints.reverse(),col,k,null,axis.clone().negate());
      if(cap&&i===path.length-1)b.face(capPoints,col,k,null,axis);
      if(i)b.bridge(prev,first,n);
      prev=first;
    }
  }
  rod(a,b,r,col,k=IRON,n=8,r2=r,cap=true){this.tube([a,b],[r,r2],col,k,n,cap)}
  curve(points,r,col,k=IRON,n=8,segments=18){
    const path=new THREE.CatmullRomCurve3(points.map(q=>V(...q))).getPoints(segments);
    this.tube(path.map(p=>p.toArray()),r,col,k,n);
  }
  ball(x,y,z,w,h,d,col,k=IRON,n=12,m=8){
    let prev;
    for(let i=0;i<=m;i++){
      const f=PI*(i/m-.5),r=max(.0001,cos(f)),q=this.b.k.length;
      for(let j=0;j<n;j++){
        const a=-TAU*j/n, u=r*cos(a),v=sin(f),t=r*sin(a);
        const normal=V(u/w,v/h,t/d).normalize().applyAxisAngle(V(0,1,0),this.a);
        this.b.vertex(this.at(x+u*w,y+v*h,z+t*d),normal,col,k);
      }
      if(i)this.b.bridge(prev,q,n);
      prev=q;
    }
  }
  ring(x,y,z,r,t,col,k=IRON,n=28,axis='z',section=6) {
    const pts=[];
    for(let j=0;j<=n;j++){
      const a=TAU*j/n;
      pts.push([x+r*cos(a),y+(axis==='z'?r*sin(a):0),z+(axis==='z'?0:r*sin(a))]);
    }
    this.tube(pts,t,col,k,section);
  }
  light(x,y,z,color,power,reach,mode='warm'){
    const p=new THREE.PointLight(color,0,reach,1.75);
    p.position.copy(this.at(x,y,z));lamps.push({p,power,color,mode});scene.add(p);
  }
}

// 2. Four channels of periodic noise supply stone, clouds, grit, and fine weathering.
function makeNoise(n=512){
  const rng=seed(8128), data=new Uint8Array(n*n*4),smooth=t=>t*t*(3-2*t);
  const layers=[];
  for(let s=4;s<=n;s*=2){
    const grid=Float32Array.from({length:s*s},()=>rng()-.5),out=new Float32Array(n*n),mask=s-1;
    for(let y=0;y<n;y++){
      const vy=y*s/n,iy=floor(vy),dy=smooth(vy-iy),a=iy*s,b=((iy+1)&mask)*s;
      for(let x=0;x<n;x++){
        const vx=x*s/n,ix=floor(vx),dx=smooth(vx-ix),jx=(ix+1)&mask;
        out[y*n+x]=(1-dy)*((1-dx)*grid[a+ix]+dx*grid[a+jx])+dy*((1-dx)*grid[b+ix]+dx*grid[b+jx]);
      }
    }
    layers.push(out);
  }
  const [a,b,c,d,e,f,g,h]=layers;
  for(let i=0;i<n*n;i++){
    data[i*4]=255*clamp(.5+.41*b[i]+.28*c[i]+.24*d[i]+.21*e[i]+.17*f[i]+.14*g[i]+.12*h[i]);
    data[i*4+1]=255*clamp(.5+.65*a[i]+.42*c[i]+.23*d[i]+.12*e[i]+.07*f[i]+.04*g[i]);
    data[i*4+2]=255*clamp(.5+.24*e[i]+.4*f[i]+.38*g[i]+.53*h[i]);
    data[i*4+3]=255*clamp(.5+.49*d[i]+.34*e[i]+.27*f[i]+.18*g[i]+.14*h[i]);
  }
  const t=new THREE.DataTexture(data,n,n,THREE.RGBAFormat);
  t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;
  t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;
  return t;
}
const U={
  pat:uniform(makeNoise()),sunDir:uniform(V()),sunRGB:uniform(C()),skyTop:uniform(C()),
  horizon:uniform(C()),mist:uniform(C()),skyPower:uniform(1),discPower:uniform(1),clouds:uniform(0),
  moon:uniform(0),lampPower:uniform(0),neon:uniform(0),rain:uniform(0),snow:uniform(0),
  boatMirror:uniform(null),wetMirror:uniform(null),viewport:uniform(new THREE.Vector2()),airDensity:uniform(0),
  lightTint:uniform(C()),dayPower:uniform(1),viewReflection:uniform(0)
};
const atmosphereGLSL=`
uniform sampler2D pat;
uniform vec3 sunDir, sunRGB, skyTop, horizon, mist;
uniform float skyPower, discPower, clouds, moon, lampPower, neon, rain, snow, airDensity;
float hash21(vec2 p){
  vec3 a=fract(vec3(p.xyx)*vec3(.1031,.1077,.0973));
  a+=dot(a,a.yzx+33.33); return fract((a.x+a.y)*a.z);
}
`;
const materialVertex=`
attribute float surface;
varying float vKind;
varying vec3 vP,vN;
`;
const materialHead=atmosphereGLSL+`
varying float vKind;
varying vec3 vP,vN;
uniform vec2 viewport;
uniform vec3 lightTint;
uniform sampler2D wetMirror;
uniform float viewReflection,dayPower;
vec3 relief(vec3 p,vec3 normal,float height){
  vec3 dx=dFdx(p), dy=dFdy(p);
  vec3 r1=cross(dy,normal),r2=cross(normal,dx);
  float det=dot(dx,r1);
  vec3 grad=sign(det)*(dFdx(height)*r1+dFdy(height)*r2);
  return normalize(max(1.e-10,abs(det))*normal-grad);
}
`;
const prepareSurface=`
  int kind=int(vKind+.5);
  vec3 geomN=normalize(vN)*(gl_FrontFacing?1.0:-1.0);
  vec3 eyeDir=normalize(cameraPosition-vP);
  vec2 uvw=abs(geomN.y)>.65?vP.xz+vP.y*.23:vec2(.836*vP.x-.593*vP.z,vP.y);
  vec4 n0=texture2D(pat,uvw*.192);
  vec4 n1=texture2D(pat,uvw*.612+vec2(.34,.78));
  vec4 n2=texture2D(pat,uvw*1.62);
  vec4 grain=texture2D(pat,uvw*vec2(1.18,.118)+n0.rr*.025);
  float pits=smoothstep(.66,.91,n2.a*.75+n2.b*.31);
  float rough=.81,metal=0.,height=0.,wet=0.,frost=0.;
  vec3 paint=diffuseColor.rgb;
  float mineral=.64+.38*n0.r+.2*n1.a+.15*n2.b;
  vec3 base=paint*mineral;
  if(kind==0 || kind==11 || kind==4) {
    // Granite tiles, roof tiles, and reflective paving
    rough=kind==4?.57:.86;
    float seam=smoothstep(.43,.498,abs(fract(n0.r*3.1+n1.r*.67+n2.a*.135)-.5));
    float stain=smoothstep(.58,.78,n0.g*.7+n1.r*.31);
    base*=.60+n1.r*.37+n2.r*.22+.2*n2.b+.09*n0.a-.15*seam-.33*pits;
    base=mix(base,base*vec3(.58,.66,.34),stain*.8);
    height=(n1.r*.45+n1.a*.25+n2.r*.12+n2.b*.05-.058*seam-.115*pits)*.022;
    if(kind==11){
      float damp=smoothstep(.36,.65,n0.g*.67+n1.r*.39);
      wet=clamp(damp*.77+.19+rain*.54-snow,0.,1.);
      rough=mix(.78,.26,wet)+.17*(n1.a-.5);
      base*=mix(vec3(1.),vec3(.52,.56,.6),wet);
    }
  } else if(kind==1) {
    // Flaking limewash, rain streaks, and moisture along the base of the wall
    float dirt=clamp((1.-smoothstep(.12,1.37,vP.y+.32*n1.g))+.64*smoothstep(.45,.82,n0.g+.38*(grain.r-.5)),0.,1.);
    float crust=n0.r*.52+n1.r*.36+n2.r*.2+.13*(grain.r-.5)+.1*dirt;
    float chip=smoothstep(.7,.742,crust);
    base*=.82+.26*n1.r+.17*n2.a;
    base*=mix(vec3(1.),vec3(.39,.37,.28),dirt);
    base=mix(base,vec3(.28,.194,.124)*(.5+n1.g*.66),chip);
    base*=1.-.3*pits;
    height=(n1.r*.5+n2.a*.23+n2.b*.09-.26*chip-.1*pits)*.021;
    rough=.94;
  } else if(kind==2 || kind==5) {
    float fiber=grain.r*.57+grain.a*.33+.17*n1.r;
    float wear=smoothstep(.66,.78,fiber+.19*(n0.g-.4)+pits*.09);
    if(kind==2){
      base*=.57+.58*grain.r+.3*grain.a;
      base=mix(base,vec3(.218,.133,.077)*(.57+n1.r),wear*.42);
      height=(fiber-.25*wear)*.009;rough=.65;
    } else {
      vec4 ridges=texture2D(pat,uvw*vec2(2.4,.35)+n1.rr*.11);
      float cut=abs(ridges.r-.47)*1.8+grain.a*.24+n2.b*.09;
      base*=.28+1.35*cut+grain.g*.32;
      base=mix(base,base*vec3(.89,1.31,.71),smoothstep(.45,.74,n0.r));
      height=cut*.02;rough=.97;
    }
  } else if(kind==3||kind==9) {
    float rust=smoothstep(.65,.82,n0.a*.46+n1.r*.45+n2.b*.21);
    base=mix(base,vec3(.191,.058,.017),rust*.85);
    metal=kind==9?.78:.42; rough=kind==9?.32:.5;
    height=(n1.a*.31+n2.b*.085+rust*.28)*.007;
  } else if(kind==6) {
    base*=.79+.38*n1.g;rough=.8;
  } else if(kind==7 || kind==16) {
    rough=.27;metal=.21;
    base*=.41+grain.g*.8+n0.a*.28;
    height=(grain.r-.5)*.0025;
  } else if(kind==10) {
    rough=.92;base*=.74+.48*n1.g; height=n1.b*.0018;
  } else if(kind==15) {
    base*=.35;
  }
  float exposureToSky=geomN.y+.45*(n1.r-.5)+.16*(n2.a-.5);
  frost=snow*smoothstep(.44,.867,exposureToSky)*smoothstep(.22,.57,n0.r+.23*n1.g);
  if(kind==6) frost=max(frost,snow*smoothstep(.13,.69,exposureToSky));
  base=mix(base,vec3(.82,.87,.94)*(.78+n2.r*.35),frost);
  height+=frost*n1.r*.02;
  diffuseColor.rgb=base;
`;
const finishSurface=`
  if(kind==11)outgoingLight-=reflectedLight.directSpecular*(.635-.49*rain);
  if(kind==6){
    float rim=pow(max(0.,dot(eyeDir,-sunDir)),4.);
    float thin=abs(dot(geomN,sunDir));
    outgoingLight+=paint*sunRGB*dayPower*(.018+.068*rim)*(.58+thin*.55);
  }
  if(kind==7 || kind==16){
    vec3 R=reflect(-eyeDir,geomN);
    outgoingLight+=mix(mist,skyTop,smoothstep(-.2,.66,R.y))*pow(1.-abs(dot(geomN,eyeDir)),2.)*.18*skyPower;
    if(kind==16) outgoingLight+=lightTint*paint*lampPower*1.89*(.6+.49*grain.g);
  }
  if(kind==8)outgoingLight+=paint*lampPower*5.4+lightTint*lampPower*1.12;
  if(kind==14)outgoingLight+=mix(lightTint,vec3(.05,.81,1.),neon)*lampPower*7.;
  if(kind==12)outgoingLight+=mix(vec3(1.,.08,.017),vec3(1.,.005,.193),neon)*(lampPower*1.91+neon*6.);
  if(kind==13)outgoingLight+=mix(vec3(.3,.8,.67),vec3(.008,.84,1.),neon)*(lampPower*1.48+neon*5.);
  if(kind==11 && viewReflection<.5){
    vec2 q=gl_FragCoord.xy/viewport;
    q.y=1.-q.y;
    vec2 wave=(n1.ra-.5)*vec2(.024,.079)+(n2.rg-.5)*vec2(.029,.085);
    vec3 skyReflection=texture2D(wetMirror,clamp(q+wave,vec2(.002),vec2(.998))).rgb;
    float rim=pow(1.-clamp(eyeDir.y,0.,1.),4.);
    outgoingLight+=min(skyReflection,vec3(3.8))*wet*wet*(.028+.32*rim)*(.7+.5*n1.g);
  }
`;
const finishMaterial=new THREE.MeshStandardMaterial({
  vertexColors:true,roughness:.82,metalness:0,side:THREE.DoubleSide,shadowSide:THREE.DoubleSide
});
finishMaterial.onBeforeCompile = program=>{
  Object.assign(program.uniforms,U);
  program.vertexShader=materialVertex+program.vertexShader.replace('#include <begin_vertex>',
    '#include <begin_vertex>\n vKind=surface; vP=position; vN=normal;');
  program.fragmentShader=materialHead+program.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n'+prepareSurface)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(rough,.96,frost);')
    .replace('#include <metalnessmap_fragment>','float metalnessFactor=metal*(1.-frost);')
    .replace('#include <normal_fragment_maps>','normal=relief(-vViewPosition,normal,height);')
    .replace('#include <fog_fragment>',`
      #ifdef USE_FOG
      // Fog deepens offshore. The water receives only part of the scattered skylight.
      float seaObject=step(vP.z,-19.5);
      float distanceToEye=vFogDepth*mix(1.,.725,seaObject);
      float factor=1.-exp(-fogDensity*fogDensity*distanceToEye*distanceToEye);
      gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(1.-.24*seaObject),factor);
      #endif`)
    .replace('#include <opaque_fragment>',finishSurface+'\n#include <opaque_fragment>');
};

// 3. Lay each stone with clipped corners, a raised center, and worn bevels.
const charcoal=0x292d29, iron=0x333c37, copper=0x956a42, jade=0x275653,
      wood=0x654331, lacquer=0x422c20, brass=0xb78e4d, lime=0xe6d1a8;
function stone(f,x,y,z,w,h,d,color,k=STONE,bevel=.018){
  const X=w/2,Z=d/2,l=min(.066,min(X,Z)*.33),b=min(bevel,l*.72);
  const corners=[
    [-X+rand(.008,l),Z], [X-rand(.008,l),Z], [X,Z-rand(.008,l)],[X,-Z+rand(.008,l)],
    [X-rand(.008,l),-Z],[-X+rand(.008,l),-Z],[-X,-Z+rand(.008,l)],[-X,Z-rand(.008,l)]
  ];
  const top=[],edge=[],bottom=[];
  for(const [u,v] of corners){
    let j=rand(-.004,.004);
    const sx=rand(.6,1.34)*b/X,sz=rand(.6,1.34)*b/Z;
    top.push(f.at(x+u*(1-sx),y+j,z+v*(1-sz)));
    edge.push(f.at(x+u,y-b+j,z+v));bottom.push(f.at(x+u,y-h,z+v));
  }
  const mid=f.at(x,y+rand(.0005,.004),z),lit=tint(color,rand(1,1.07)), dark=tint(color,.56);
  for(let i=0;i<8;i++){
    const j=(i+1)%8;
    f.b.face([top[i],top[j],mid],color,k,[color,color,lit]);
    f.b.face([edge[i],edge[j],top[j],top[i]],color,k,[dark,dark,color,color]);
    f.b.face([bottom[i],bottom[j],edge[j],edge[i]],dark,k);
  }
}
function pavement(){
  const f=new Frame();
  f.face([[-9,-.021,9],[5.42,-.021,9],[1.19,-.021,-16.5],[-9,-.021,-16.5]],0x423e36,ROAD);
  const shades=[0x94897a,0x928b80,0x7e796e,0x88867c,0x827970,0x939087,0x726e68,0x827e78,0x9a9080];
  for(let z=9;z>-15.65;){
    const d=rand(.41,.68);
    for(let x=-8-rand();x<2.8+.166*z;){
      const w=rand(.68,1.38),q=rand(-.006,.006);
      stone(f,x+w/2,q,z-d/2,w-rand(.009,.02),.095,d-rand(.011,.021),tint(pick(shades),rand(.84,1.09)),ROAD,rand(.009,.021));
      x+=w;
    }
    z-=d;
  }
  // Curb, seawall, mooring rings, and hanging chains
  const side=new Frame(undefined,2.19,0,-1.85,1.735);
  for(let j=0;j<30;j++){
    const x=-10.57+j*.846;
    stone(side,x,.154,-.126,.831,.19,.36,tint(0x9b9482,rand(.71,1.09)));
    for(let i=0;i<3;i++)stone(side,x,.147,.35+i*.61,.835,.17,.591,tint(0x8c8170,rand(.78,1.08)));
    stone(side,x,.25,1.94,.84,.29,.43,tint(0x8d897d,rand(.7,1.08)));
  }
  side.box(1.71,-.372,.945,25.319,.891,2.19,0x64584b);
  for(let i=0;i<13;i++){
    const x=-10.562+i*2.108;
    side.box(x,.538,1.93,.261,.65,.27,0x7c7263);
    side.box(x,.36,1.93,.313,.23,.317,0x686255);
    stone(side,x,.932,1.93,.32,.105,.33,0xaaa092);
    side.rod([x,.742,1.935],[x,.742,1.716],.034,iron);
    side.ring(x,.73,1.697,.059,.013,iron);
    if(i<12){
      const q=[];
      for(let j=0;j<=18;j++)q.push([x+2.11*j/18,.73-.302*4*(j/18)*(1-j/18),1.6973]);
      side.tube(q,.016,iron,IRON,6);
    }
  }
  for(let i=0;i<4;i++){
    const x=-2.7+i*1.32;
    stone(f,x,.09,-15.76,1.3,.18,.51,0x897f6f);
    if(i%2===0){
      f.rod([x,0,-15.8],[x,.44,-15.8],.115,iron,IRON,12,.09);
      f.rod([x,.421,-15.8],[x,.5,-15.8],.132,iron,IRON,12);
    }
  }
  side.b.finish(scene,'Seawall and chains');
  f.b.finish(street,'Flagstones',false);
}
function pavementWater(){
  // A mirrored camera supplies the reflections. Noise disturbs the water in the low spots.
  const plane=new THREE.Mesh(new THREE.PlaneGeometry(16,23),new THREE.ShaderMaterial({
    uniforms:U,transparent:true,depthWrite:false,
    vertexShader:`varying vec3 wp;
    void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:atmosphereGLSL+`
    varying vec3 wp;uniform sampler2D wetMirror;
    uniform vec2 viewport;
    float bowl(vec2 p,vec2 s){return 1.-length(p/s);}
    void main(){
      vec2 p=wp.xz;
      vec4 noiseA=texture2D(pat,p*.178),noiseB=texture2D(pat,p*.64);
      vec2 q=p+vec2(.66,.52)*(noiseA.rg-.5)+.26*(noiseB.ra-.5);
      q.y+=q.x*.13;
      float a=bowl(q-vec2(-1.52,4.58),vec2(1.13,.95));
      a=max(a,bowl(q-vec2(-.79,3.19),vec2(1.17,.76)));
      a=max(a,bowl(q-vec2(.68,1.08),vec2(1.124,.665)));
      a=max(a,bowl(q-vec2(1.04,-.43),vec2(.6,1.018)));
      a=max(a,bowl(q-vec2(-1.01,-2.15),vec2(.63,1.46)));
      a=max(a,bowl(q-vec2(.35,-5.),vec2(.7,1.34)));
      a=max(a,bowl(q-vec2(2.83,4.19),vec2(.79,.38)));
      a=max(a,bowl(q-vec2(.12,4.91),vec2(.52,.37)));
      float edge=a+.8*(noiseB.r-.53)+.34*(noiseA.a-.5)+.1*(noiseB.b-.5)+rain*.25-snow*.37;
      float area=smoothstep(-.026,.07,edge);
      vec2 filmUV=gl_FragCoord.xy/viewport;
      filmUV.y=1.-filmUV.y;
      vec2 normal=(noiseB.ra-.5)*.012+(texture2D(pat,p*3.7).ra-.5)*.004;
      if(rain>.0){
        vec2 cell=p*3.3;
        vec2 f=fract(cell)-.5;
        float dist=length(f),t=hash21(floor(cell));
        float wave=sin(77.*dist-32.*t)*(1.-smoothstep(.09,.48,dist))*smoothstep(.2,.63,t);
        normal+=rain*(.013*vec2(wave,.65*wave)+.018*(noiseB.ba-.5));
      }
      vec2 uv=filmUV+normal*vec2(.74,1.7);
      vec3 r=texture2D(wetMirror,uv).rgb*.65;
      r+=texture2D(wetMirror,uv+vec2(.0009,.0014)).rgb*.175;
      r+=texture2D(wetMirror,uv-vec2(.0009,.0014)).rgb*.175;
      float fresnel=pow(1.-max(0.,normalize(cameraPosition-wp).y),3.);
      vec3 color=r*vec3(.85,.94,.96)*(.79+.21*fresnel);
      float alpha=smoothstep(-.07,.06,edge)*(.59+.41*fresnel+rain*.14);
      color*=.54+.46*area;
      gl_FragColor=vec4(color,alpha);
    }`
  }));
  plane.name='Puddle reflections';plane.rotation.x=-PI/2;plane.position.set(0,.008,-4.5);
  plane.renderOrder=2;street.add(plane);
}

// 4. Draw the signs and posters on canvas. Use separate masks for lettering and enamel.
function lettering(f,x,y,z,w,h,design,glow='none',width=512){
  const canvas=document.createElement('canvas');
  canvas.width=width;canvas.height=Math.round(width*h/w);
  const ctx=canvas.getContext('2d'),H=canvas.height;
  const rng=seed(15657+H);
  const label=(text,u,v,size,color,font=SONG,weight=600,maxWidth=width*.92)=>{
    ctx.fillStyle=color;ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=weight+' '+size+'px '+font;ctx.fillText(text,u,v,maxWidth);
  };
  const border=(inset,color,lineWidth)=>{
    ctx.strokeStyle=color;ctx.lineWidth=lineWidth;
    ctx.strokeRect(inset,inset,width-inset*2,H-inset*2);
  };
  design(ctx,width,H,label,border);
  ctx.globalCompositeOperation='source-atop';
  for(let j=0;j<width*H*.024;j++){
    const a=rng(),b=rng();
    ctx.fillStyle=rng()>.5?'rgba(49,31,12,.22)':'rgba(245,225,185,.19)';
    ctx.fillRect(width*a,H*b,.6+rng()*2.5,.48+rng()*4);
  }
  const tex=new THREE.CanvasTexture(canvas);
  tex.colorSpace=THREE.SRGBColorSpace;tex.anisotropy=4;
  const mat=new THREE.MeshStandardMaterial({map:tex,roughness:.61,metalness:.09,alphaTest:.16});
  if(glow!=='none'){
    mat.emissiveMap=tex;
    signs.push({mat,glow});
  }
  const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),mat);
  m.position.copy(f.at(x,y,z));m.rotation.y=f.a;m.receiveShadow=true;m.name='Shop lettering';
  scene.add(m);
}
function projectingSign(f,scale=1,secondary=false){
  const w=.82*scale,h=2.69*scale;
  for(const y of [-.93,.91]){
    f.rod([0,y*scale,.03],[0,y*scale,1.63*scale],.0365,iron);
    f.rod([0,(y+.37)*scale,0],[0,y*scale,.76*scale],.023,iron);
    f.box(0,y*scale,.075,.225,.35,.16,charcoal,IRON);
  }
  const p=f.sub(0,0,1.13*scale,-PI/2);
  p.box(0,0,0,w+.055,h+.06,.216,0x254343,IRON);
  p.box(0,0,.106,w+.008,h+.01,.061,0x99673e,BRASS);
  p.box(0,0,.132,w,h,.034,0x1b332a,IRON);
  const base=secondary?'#7b3929':'#1d443d',title=secondary?'南洋冰室':'海風茶室';
  lettering(p,0,0,.151,w,h,(g,W,H,text,line)=>{
    g.fillStyle=base;g.fillRect(0,0,W,H);
    line(20,'#d7b573',6);line(34,'#eac88c',2.5);
    for(let i=0;i<4;i++){
      const y=H*(.162+i*.212);
      text(title[i],W*.509,y+3,W*.648,'#693c2c');
      text(title[i],W*.5,y,W*.646,'#fff4cd');
    }
    text(secondary?'I C E  ·  H O U S E':'S E A   B R E E Z E',W/2,H*.929,W*.055,'#e1bd7b',SANS,700);
  },secondary?'rose':'teal',384);
  const tubes=secondary?TEALTUBE:REDTUBE;
  for(const s of [-1,1]){
    p.rod([s*(w/2-.014),-h/2,.172],[s*(w/2-.014),h/2,.172],.012,secondary?0x7cbaa7:0xcb3930,tubes,6);
    p.rod([-w/2,s*(h/2-.014),.172],[w/2,s*(h/2-.014),.172],.012,secondary?0x7cbaa7:0xcb3930,tubes,6);
    for(let j=0;j<4;j++)p.box(w*s*.53,-h*.42+j*h*.28,0,.053,.046,.273,copper,IRON);
  }
  if(!secondary){
    p.light(-.29,-1.31,.49,0xff2255,5,5.4,'pink');
    p.light(.35,-1.35,-.49,0x19e8ff,5.1,5.15,'cyan');
  }
}
function shopTitle(f,w,secondary){
  const h=secondary?.46:.55,y=2.722;
  f.box(0,y,.139,w,h,.173,0x31251c,WOOD);
  f.box(0,y,.227,w-.05,h-.04,.049,brass,BRASS);
  lettering(f,0,y,.255,w-.108,h-.082,(g,W,H,txt,bd)=>{
    g.fillStyle=secondary?'#912e22':'#193b34';g.fillRect(0,0,W,H);
    bd(5,'#c79751',2);
    const t=secondary?'南 洋 冰 室':'海 風 茶 室';
    txt(t,W*.50,H*.468,H*.72,'#eec98b');
    txt(secondary?'NAN  YANG':'HAI  FENG',W*.132,H*.52,H*.191,'#e0bb7e',ROMAN);
    txt(secondary?'ICE  HOUSE':'TEA  HOUSE',W*.868,H*.52,H*.191,'#e0bb7e',ROMAN);
  },'gold',1536);
  for(let s of [-1,1]) f.box(0,y+s*h*.5,.178,w+.063,.048,.247,wood,WOOD);
}
function poster(f,x,y,z,w,h,kind=0){
  lettering(f,x,y,z,w,h,(g,W,H,txt,bd)=>{
    const ink=kind?'#94442d':'#164b49',paper='#e9cf95',red='#b64926';
    g.fillStyle=paper;g.fillRect(0,0,W,H);bd(10,ink,5);bd(18,ink,2);
    g.fillStyle=red;g.beginPath();g.arc(W*.61,H*.465,W*.201,0,TAU);g.fill();
    for(let j=0;j<5;j++) {
      g.fillStyle=j%2?'#b9a868':ink;g.beginPath();g.moveTo(W*.083,H*.756);
      for(let n=0;n<=40;n++){
        const p=n/40;g.lineTo(W*(.08+.84*p),H*(.49+j*.05+.063*sin(p*5+j*1.7)+.019*sin(p*18)));
      }
      g.lineTo(.92*W,.756*H);g.fill();
    }
    txt(kind?'南 洋':'山 海',W/2,H*.165,W*.317,ink);
    txt(kind?'紅 茶':'渡 輪',W*.5,H*.84,W*.181,ink);
    txt(kind?'OLD  HARBOUR  TEA':'THE  ISLAND  LINE',W*.5,H*.926,W*.065,ink,SANS);
  },'none',256);
}
function windowFrame(f,w,h,shutters=true,lit=false,color=jade,balcony=false){
  f.box(0,h*.5,.02,w+.21,h+.17,.099,0x746552,STONE);
  f.box(0,h*.5,.07,w+.095,h+.085,.087,lacquer,WOOD);
  f.box(0,h*.5,.12,w,h,.045,lit?0x74502f:0x344b4e,lit?LITGLASS:GLASS);
  for(let j=0;j<2;j++){
    const s=j?1:-1;
    f.box(s*w*.5,h*.5,.154,.066,h+.077,.108,color,WOOD);
    f.box(0,j*h,.154,w+.069,.066,.108,color,WOOD);
    f.box(s*w*.25,h*.5,.154,.023,h,.055,wood,WOOD);
    if(shutters){
      const u=f.sub(s*(w/2+.06),0,.187,s*rand(.19,.42));
      const a=.31*w;
      u.box(s*a/2,h/2,0,a,h,.06,tint(color,.64),WOOD);
      for(const t of [0,1]){
        u.box(s*a*t,h/2,.019,.049,h+.02,.075,color,WOOD);
        u.box(s*a/2,h*t,.021,a,.086,.08,color,WOOD);
      }
      const n=floor(h/.082);
      for(let k=1;k<n;k++){
        u.box(s*a/2,h*k/n,.052,a-.059,.044,.054,tint(color,rand(.84,1.27)),WOOD);
      }
      for(const r of [.16,.84])u.box(s*.033,h*r,.083,.115,.032,.025,iron,IRON);
    }
  }
  f.box(0,h/2,.173,.061,h+.026,.117,color,WOOD);
  for(const r of [.29,.62,.833])f.box(0,h*r,.155,w,.039,.061,wood,WOOD);
  f.box(0,-.056,.128,w+.297,.124,.316,0xb3a388);
  f.box(0,h+.103,.087,w+.25,.102,.189,0xc6ad89);
  f.box(0,h+.17,.113,w+.391,.041,.278,0xe4d6b5);
  if(balcony){
    const a=w+.55;
    f.box(0,-.125,.36,a,.111,.826,0x998368);
    for(const s of [-1,1]){
      f.rod([a*s*.38,-.62,.01],[a*s*.38,-.16,.68],.043,iron);
      f.rod([a*s*.49,.658,.71],[a*s*.49,.658,.088],.025,iron);
    }
    for(const r of [0,.55,.67])f.rod([-a/2,r,.712],[a/2,r,.712],.027,iron);
    for(let i=0;i<=12;i++){
      const x=-a*.49+a*.98*i/12;
      f.rod([x,0,.712],[x,.665,.712],i%3===0?.018:.01,iron,IRON,6);
      if(i<12)f.ring(x+a*.042,.295,.712,.072,.008,iron,IRON,12);
    }
  }
}
function tiledRoof(f,w,y,deep=2.67,slope=.42){
  const z=.54,Y=y-.118,Z=z-deep,H=Y+deep*slope;
  f.face([[-w/2,Y,z],[w/2,Y,z],[w/2,H,Z],[-w/2,H,Z]],0x302e29,TILE);
  f.box(0,Y-.091,z-.095,w,.178,.23,0x4b3928,WOOD);
  f.box(0,Y-.167,z-.26,w-.054,.056,.379,0x69523a,WOOD);
  const n=Math.round(w/.172);
  for(let j=0;j<n;j++){
    const x=-w/2+(j+.5)*w/n;
    const tone=tint(pick([0x55564c,0x43443c,0x5a594f,0x635f50]),rand(.82,1.08));
    f.rod([x,Y,z+.096],[x,H,Z],.083,tone,TILE,8,.077);
    f.rod([x,Y,z+.122],[x,Y+.023,z+.045],.091,tint(tone,1.22),TILE,10);
    if(j%2===1)f.rod([x,Y-.273,-.019],[x,Y-.106,.475],.078,wood,WOOD,8);
  }
  for(let k=1;k<deep/.26;k++){
    const r=k*.26;
    f.rod([-w*.5,Y+.061+slope*r,z-r],[w*.5,Y+.061+slope*r,z-r],.033,0x625e4d,TILE);
  }
  f.rod([-w*.51,H+.03,Z],[w*.51,H+.03,Z],.183,0x554e42,TILE,14);
}
function lantern(f,x,y,z,scale,hook=y+.77*scale){
  const s=scale,red=0xb82b16;
  f.rod([x,y+.27*s,z],[x,hook,z],.009,iron);
  f.ball(x,y,z,.192*s,.248*s,.192*s,red,BULB,17,12);
  for(let j=-4;j<=4;j++){
    const r=.194*sqrt(1-(j*.204)**2);
    f.ring(x,y+j*.05*s,z,r*s,.005*s,0x6d2619,WOOD,20,'y',4);
  }
  for(let t of [-1,1])f.rod([x,y+s*t*.219,z],[x,y+s*t*.266,z],.103*s,lacquer,WOOD,12);
  f.rod([x,y-.258*s,z],[x,y-.433*s,z],.016*s,brass,LINEN,6,.029*s);
}
function shopfront(f,span,isDoor,lit,shade=jade,open=false){
  const h=2.21;
  if(!open)f.box(0,h/2,0,span,h,.16,lacquer,WOOD);
  else {
    f.box(0,.304,0,span,.608,.16,lacquer,WOOD);
    f.box(0,2.073,0,span,.33,.16,lacquer,WOOD);
    glazing(f,span,1.324,1.246);
  }
  const n=isDoor?2:4,s=span/n;
  for(let i=0;i<n;i++){
    const p=i*s-span/2+s*.5;
    const color=tint(shade,rand(.75,1.1));
    if(!open)f.box(p,h/2,.109,s-.014,h,.089,color,WOOD);
    else{
      f.box(p,.301,.109,s-.014,.609,.089,color,WOOD);
      for(const c of [-1,1])f.box(p+c*(s/2-.029),1.263,.123,.056,1.39,.125,color,WOOD);
    }
    f.box(p,.324,.158,s-.081,.462,.041,tint(color,.49),WOOD);
    f.box(p,.324,.182,s-.142,.398,.034,color,WOOD);
    const a=isDoor?.61:.74,b=1.894;
    if(!open)f.box(p,(a+b)/2,.165,s-.097,b-a,.026,lit?tint(0x705a43,rand(.32,1.12)):0x203736,lit?LITGLASS:GLASS);
    f.box(p,2.029,.165,s-.092,.211,.026,0x433625,LITGLASS);
    f.box(p,(a+b)/2,.19,.022,b-a,.037,wood,WOOD);
    for(const r of [a,1.05,1.49,1.89])f.box(p,r,.187,s-.066,.031,.046,wood,WOOD);
    for(const u of [-1,1]){
      const x=p+u*(s-.066)/2;f.box(x,h/2,.172,.042,h,.066,color,WOOD);
    }
    if(isDoor){
      const x=p+(i===0?1:-1)*(s*.5-.086);
      f.rod([x,.85,.259],[x,1.13,.259],.017,brass,BRASS);
      for(const r of [.86,1.12])f.rod([x,r,.188],[x,r,.26],.017,brass,BRASS);
    }
  }
  if(!isDoor)f.box(0,.674,.176,span+.058,.081,.226,wood,WOOD);
  for(let i of [-1,1])f.box(i*span/2,1.11,.146,.093,2.28,.181,shade,WOOD);
  f.box(0,2.21,.13,span+.08,.121,.171,shade,WOOD);
}
function awning(f,w,main){
  const edge=main?0x356558:0xa14c32, cream=0xd6bd91;
  const n=Math.round(w/.217);
  for(let j=0;j<n;j++){
    const x=-w*.5+w*j/n,X=x+w/n,c=tint(j%2?edge:cream,rand(.82,1.12));
    f.face([[x,-.396,1.228],[X,-.396,1.228],[X,-.327,.76],[x,-.327,.76]],c,LINEN);
    f.face([[x,-.327,.76],[X,-.327,.76],[X,-.104,.097],[x,-.104,.097]],c,LINEN);
    f.face([[x,-.49,1.231],[X,-.49,1.231],[X,-.396,1.231],[x,-.396,1.231]],c,LINEN);
    const q=[];
    for(let u=0;u<=7;u++)q.push([x+w/n*u/7,-.49-.057*sin(PI*u/7),1.231]);
    f.face(q,c,LINEN);
    f.rod([x,-.481,1.235],[X,-.481,1.235],.011,0x775437,LINEN,5);
  }
  for(const s of [-1,1]){
    f.rod([s*w/2,-.111,.05],[s*w/2,-.4,1.22],.022,iron);
    f.rod([s*w/2,-.86,.055],[s*w/2,-.4,1.214],.022,iron);
  }
}
function house(x,z,a,w,h,index) {
  const q=new Frame(),f=q.sub(x,0,z,a),main=index===0,shut=[jade,0x6c4032,0x466361][index];
  const plaster=[0xe2ca9f,0xc68f68,0xd4c19b][index];
  const bottom=main?2.431:0;
  f.box(0,(h+bottom)*.5,-2.59,w,h-bottom,5.18,plaster,WALL);
  if(main){
    const temp=dice;dice=seed(772);tearoom(f,w);dice=temp;
  }
  f.box(0,.36,-2.54,w+.037,.72,5.25,0x786851);
  for(let j=0;j<Math.ceil(w/.8);j++){
    const n=Math.ceil(w/.8);
    stone(f,-w/2+(j+.5)*w/n,.163,.795,w/n-.012,.19,1.76,tint(0xa39783,rand(.65,1.07)));
    stone(f,-w/2+(j+.5)*w/n,.088,1.777,w/n-.01,.119,.277,tint(0x9a8973,rand(.69,.95)));
    stone(f,-w/2+(j+.5)*w/n,.234,.308,w/n-.012,.15,.667,0x766654);
  }
  for(let s of [-1,1]){
    f.box(s*(w/2-.136),h*.5,.04,.277,h,.18,tint(plaster,.81),WALL);
    for(let j=0;j<4;j++)f.box(s*(w/2-.143),.33+j*.31,.1,.301,.292,.214,0x786e5b);
  }
  const N=main?3:2, span=w/N;
  for(let i=0;i<N;i++){
    const px=span*(i+.5)-w/2;
    const s=f.sub(px,0,.03);
    shopfront(s.sub(0,.23,.012),span-.451,main?i===1:i===0,i!==0||!main,shut,main);
    if(h>4.6){
      const y=3.385;
      windowFrame(s.sub(0,y,0),main?1.32:1.181,h-3.92,true,main?i===1:i===0,shut,i===1&&main);
    }
    if(i>0){
      f.box(px-span/2,1.61,.103,.243,2.86,.241,0xb09973,WALL);
      f.box(px-span/2,.528,.129,.298,.694,.318,0x695d4a);
      f.box(px-span/2,2.366,.113,.34,.137,.305,0xceaf7c);
    }
  }
  const wy=3.06;
  f.box(0,wy,-.02,w+.154,.131,.703,0xa69271);
  f.box(0,wy+.081,.031,w+.178,.042,.776,0xe7cfa8);
  f.box(0,h-.302,.006,w+.182,.144,.408,tint(plaster,.83),WALL);
  tiledRoof(f,w+.453,h);
  if(main){
    shopTitle(f.sub(.851,0,.05),4.286,false);
    awning(f.sub(-3.338,2.704,.093),2.166,true);
    projectingSign(f.sub(w/2-.659,4.203,.04));
    poster(f,-1.532,1.511,.229,.26,.451);
    poster(f,w/2-.152,1.483,.155,.246,.406,1);
    lettering(f,1.525,2.03,.233,.258,.19,(g,W,H,txt,b)=>{
      g.fillStyle='#2e4a54';g.fillRect(0,0,W,H);b(8,'#fff0c8',5);txt('27',W/2,H/2,H*.816,'#fff0c8',SANS);
    },'none',164);
    for(const j of [-1,1]){
      const xx=j<0?-1.076:1.39;f.rod([xx,2.433,.085],[xx,2.433,.814],.016,iron);
      lantern(f,xx,2.164,.759,.89,2.433);
      f.light(xx,2.173,.753,0xffa24a,3.78,4.67);
    }
    f.light(.14,1.866,1.079,0xffb351,3.86,4.87);
    f.light(-2.556,1.93,1.116,0xed4779,7,5.7,'pink');
    f.rod([-1.269,2.413,.336],[1.369,2.413,.336],.017,0xd8ded1,TEALTUBE,8);
    f.rod([1.76,2.441,.34],[4.226,2.441,.34],.017,0xe2d9c6,REDTUBE,8);
  }else{
    awning(f.sub(.21,2.697,.1),w-.723,false);
    shopTitle(f.sub(.16,.043,.09),w*.713,true);
    if(index===1){
      projectingSign(f.sub(.845,3.62,.06),.724,true);
      f.light(.486,1.811,1.55,0x42dfff,4.8,4.7,'cyan');
      f.light(-1.59,1.855,1.219,0xff9538,3,4.6);
    }
    for(let j=-1;j<=1;j++)lantern(f,j*w*.358,1.924,1.086,.78);
  }
  // Drainpipes, brackets, and wiring
  for(const u of [-1,1]){
    const xx=u*(w/2-.307);
    f.tube([[xx,.215,.594],[xx,.411,.265],[xx,1.997,.265],[xx,2.862,.296],[xx,3.191,.511],[xx,3.436,.214],[xx,h-.26,.214],[xx,h-.137,.389]],.048,0x5d5744,IRON,10);
    for(const y of [.58,1.81,2.727,3.688,h-.688])f.rod([xx,y,.249],[xx,y+.055,.249],.066,0x473d30);
  }
  for(let j=0;j<3;j++){
    const y=3.456+j*.072;
    f.curve([[-w*.5,y,.408],[-w*.26,y-.115,.443],[0,y-.223,.451],[w*.36,y-.098,.43],[w*.5,y,.425]],.011,charcoal,IRON,5);
  }
  q.b.finish(scene,['Sea Breeze Teahouse','Nanyang Ice House','Old house'][index]);
  return f;
}
// The glass reflects skylight. Shelves, tea tins, and pendant lights sit behind it.
function glazing(f,w,h,y){
  const m=new THREE.ShaderMaterial({
    uniforms:U,transparent:true,depthWrite:false,
    vertexShader:`
      varying vec3 wp,wn;
      void main(){
        wp=(modelMatrix*vec4(position,1.)).xyz;wn=mat3(modelMatrix)*normal;
        gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
      }`,
    fragmentShader:atmosphereGLSL+`
      varying vec3 wp,wn;
      void main(){
        vec3 E=normalize(cameraPosition-wp);
        vec2 p=vec2(wp.x*.61-wp.z*.813,wp.y);
        vec4 wipe=texture2D(pat,p*vec2(1.31,.176));
        vec4 streak=texture2D(pat,.45*p);
        vec3 n=normalize(wn+vec3(wipe.r-.5,streak.a-.5,streak.r-.5)*.054);
        vec3 r=reflect(-E,n);
        float up=smoothstep(-.049,.074,r.y);
        vec3 sky=mix(horizon,skyTop,smoothstep(.01,.43,r.y));
        vec3 refl=mix(mist*.34,sky*.85,up)*vec3(.62,.884,.878);
        float fog=1.-exp(-pow(airDensity*length(cameraPosition-wp),2.));
        float F=.04+.58*pow(max(0.,1.-dot(E,n)),4.);
        float a=clamp(.125+.125*up+.116*wipe.r+.17*rain+.34*F,.15,.67);
        vec3 color=skyPower*refl*(.19+F+.12*wipe.b+.047*streak.a);
        gl_FragColor=vec4(mix(color,mist,fog),a);
      }`
  });
  const pane=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m);
  pane.position.copy(f.at(0,y,.17));pane.rotation.y=f.a;pane.renderOrder=1;
  pane.name='Shop window';scene.add(pane);
}
function tearoom(f,w){
  const dark=0x2d2018;
  f.box(0,1.293,-3.31,w,2.59,3.351,0x473428,WOOD);
  f.box(0,.098,-1.17,w,.21,2.63,0x64462f,WOOD);
  for(const u of [-1,1]){
    f.box(u*(w/2-.086),1.293,-1.313,.19,2.59,2.71,dark,WOOD);
    f.box(u*1.53,1.363,-.02,.441,2.3,.18,dark,WOOD);
    f.box(u*(w/2-.191),1.363,-.02,.426,2.3,.18,dark,WOOD);
  }
  const jarPalette=[0x824331,0xb09556,0xae7548,0x586043,0x43302a,0xcdb38c,0x434736];
  for(let i=0;i<4;i++){
    const y=.673+i*.363;
    f.box(-.07,y,-1.441,w-.402,.054,.446,wood,WOOD);
    for(let j=0;j<32;j++){
      const x=-4.227+j*.262,z=-1.377+rand(-.045,.026),h=rand(.143,.285),col=pick(jarPalette);
      if(rand()>.24){
        const r=rand(.061,.112);
        f.rod([x,y+.027,z],[x,y+h,z],r,col,TILE,9,r*.91);
        f.rod([x,y+h,z],[x,y+h+.04,z],r*.87,dark,WOOD,9);
        f.rod([x,y+h*.33,z],[x,y+h*.71,z],r*1.023,0xdcc297,LINEN,9,r*.99);
      } else f.box(x,y+h*.52+.027,z,rand(.12,.196),h,.163,col,WOOD);
    }
  }
  for(let i=-4;i<=4;i++)f.box(i*1.064,1.286,-1.228,.053,1.913,.075,lacquer,WOOD);
  for(let i=0;i<4;i++){
    const x=-3.51+2.125*i,y=2.065-(i%2)*.122,z=-.462;
    f.rod([x,y+.12,z],[x,2.523,z],.009,iron);
    f.rod([x,y+.17,z],[x,y+.056,z],.047,0x775030,BRASS,14,.155);
    f.ball(x,y,z,.091,.101,.093,0xffd48c,BULB,12,8);
    if(i>0)f.light(x,y-.047,z,0xffab4e,i===3?4.4:2.77,2.92,'inside');
  }
  // Wood counter and folded menus
  f.box(2.67,.905,-.414,3.326,.085,.714,0x704027,WOOD);
  for(let j=0;j<9;j++){
    const x=1.4+j*.338,h=rand(.12,.276);
    f.rod([x,.94,-.26],[x,.94+h,-.26],.079,pick(jarPalette),TILE,10,.099);
    f.rod([x,.94+h,-.26],[x,.976+h,-.26],.106,wood,WOOD,10);
  }
  for(let j=0;j<7;j++){
    const x=1.776+j*.41;
    const color=pick([0xe8bc72,0xcda577,0xf3e4b3]);
    f.box(x,1.921,-.074,.278,.342,.012,color,LINEN);
    for(let k=0;k<6;k++){
      f.box(x,2.025-.036*k,-.062,rand(.135,.228),.012,.006,k===0?0x843528:0x533c23,LINEN);
    }
  }
}

// 5. Sweep a trunk along control points, fork the branches, and fold the leaves along their veins.
function leaf(b,p,u,v,colour,fold=.19){
  const start=p.clone().addScaledVector(u,-.51),end=p.clone().addScaledVector(u,.53);
  const q=p.clone().addScaledVector(u,-.073);q.y+=v.length()*fold;
  const a=p.clone().add(v),c=p.clone().sub(v);
  if(softwareGL){
    b.face([start,a,end,c],colour,LEAF);
    return;
  }
  const low=tint(colour,.77),high=tint(colour,1.14);
  b.face([start,a,q],colour,LEAF,[low,colour,high]);
  b.face([q,a,end],colour,LEAF,[high,colour,high]);
  b.face([start,q,c],colour,LEAF,[low,high,low]);
  b.face([q,end,c],colour,LEAF,[high,high,low]);
}
function singleLeaf(b,p,len,w,a,tilt,col,fold){
  leaf(b,p,V(sin(a)*cos(tilt),sin(tilt),cos(a)*cos(tilt)).multiplyScalar(len),
    V(cos(a),rand(-.51,.51),-sin(a)).multiplyScalar(w),col,fold);
}
function camphor(){
  const f=new Frame(undefined,3.78,.149,-.277),base=0x48372b;
  const pal=[0x7e8c32,0x677826,0x93963c,0x45602a,0x83953b,0x34482a,0xa3ad49,0x60732a];
  const leafy=new Frame(),foliage=leafy.b;
  function limb(ctrl,radii,n=10,colour=base,twist=.164){
    const path=[],rad=[];
    const c=new THREE.CatmullRomCurve3(ctrl.map(p=>V(...p)));
    const steps=(ctrl.length-1)*3;
    for(let i=0;i<=steps;i++){
      const t=i/steps,a=c.getPoint(t),q=i/3,idx=floor(q);
      const rr=radii[idx]+(radii[min(radii.length-1,idx+1)]-radii[idx])*(q-idx);
      if(i%3!==0){a.x+=rand(-.07,.07)*rr;a.z+=rand(-.12,.12)*rr;}
      path.push(a.toArray());rad.push(rr);
    }
    f.tube(path,rad,colour,BARK,n,true,twist);
  }
  limb([[0,-.15,0],[-.055,.22,0],[-.243,.85,.063],[-.167,1.44,.037],[.135,2.024,-.164],[.18,2.632,-.201],[-.128,3.491,-.181],[-.62,4.07,.022],[-.719,5.149,-.05],[-1.822,6.28,.286]],
       [.668,.491,.339,.366,.324,.286,.224,.175,.115,.029],22,base,.28);
  for(let i=0;i<11;i++){
    const a=TAU*i/11,dx=sin(a),dz=cos(a),len=rand(.57,1.12);
    limb([[-.12+.21*dx,rand(.49,1.11),.19*dz],[.33*dx-.12,.224,.315*dz],[.66*dx-.09,.042,.58*dz],[len*dx,-.034,len*dz]],
      [.103,rand(.127,.24),.077,.008],9,base,.239);
  }
  const controls=[
    [[[.05,2.117,-.132],[.721,2.911,-.318],[1.131,3.21,-.274],[1.869,3.343,.111],[3.135,4.012,.557]],[.255,.219,.172,.134,.048]],
    [[[-.117,1.366,0],[-.367,2.185,-.208],[-.906,2.924,-.237],[-1.097,3.465,.001],[-1.71,3.862,.101],[-2.947,4.721,.101]],[.224,.194,.16,.119,.093,.03]],
    [[[-.974,3.312,-.083],[-1.042,3.875,-.477],[-1.391,4.52,-.927],[-1.256,5.326,-1.67]],[.105,.084,.069,.021]],
    [[[.144,2.143,-.125],[.249,2.525,-.986],[-.029,2.914,-1.671],[.218,3.725,-2.733],[1.356,4.179,-3.61]],[.213,.169,.147,.107,.036]],
    [[[.096,2.65,-.142],[.646,3.405,.271],[.635,4.388,.745],[.842,4.694,1.25],[1.607,5.226,2.073]],[.156,.128,.107,.064,.023]],
    [[[-.546,3.978,.017],[-1.429,4.281,.493],[-2.192,4.416,.885],[-3.023,5.591,1.63],[-3.592,6.361,1.943]],[.127,.101,.078,.048,.015]],
    [[[.976,3.186,-.316],[1.477,3.747,-1.2],[1.975,4.392,-1.758],[2.5,4.436,-2.697]],[.136,.089,.054,.013]],
    [[[-.023,2.875,-1.641],[-.818,3.194,-2.249],[-1.195,3.8,-2.776],[-1.86,4.134,-3.534]],[.088,.076,.049,.013]],
    [[[.009,2.82,-.214],[-.175,3.241,.638],[-.68,3.716,1.394],[-1.107,4.535,1.692]],[.155,.119,.073,.018]]
  ];
  function spray(p,r,v){
    const size=r*rand(.83,1.25),clr=rgb(pick(pal)),count=33;
    const trunk=f.at(p.x,p.y,p.z);
    for(let i=0;i<count;i++){
      const a=rand(0,TAU),h=rand(-.95,1),R=size*Math.cbrt(rand());
      const l=sqrt(1-h*h)*R;
      const pt=trunk.clone().add(V(sin(a)*l,h*R*.67,cos(a)*l)).addScaledVector(v,.115);
      const col=lerpColor(clr,pick(pal),rand(.04,.59)).multiplyScalar(rand(.68,1.22)*(.88+h*.26));
      const len=rand(.106,.235);
      singleLeaf(foliage,pt,len,len*rand(.17,.32),a+rand(-.85,.85),rand(-1.21,.66),col,.35);
    }
  }
  function fork(p,d,length,r,level){
    const dir=d.clone().normalize(), turn=V(rand(-.49,.49),rand(-.21,.39),rand(-.53,.53));
    const mid=p.clone().addScaledVector(dir,length*.55).addScaledVector(turn,length*.25);
    const end=p.clone().addScaledVector(dir,length);
    // Leave gaps in the canopy above the lampshade and sign.
    const clipCrown=v=>{
      const x=v.x+f.x,depth=CAM_Z-v.z-f.z;
      if(x<-.47)v.y+=clamp((-x-.47)/.759)*max(0.,EYE+depth*.402-v.y);
      if(x>1.12&&x<3.49&&v.y<4.115){
        const gate=clamp((x-1.12)*2)*clamp((3.49-x)*1.33);
        v.y+=gate*max(0.,EYE+depth*.179-v.y);
      }
    };
    clipCrown(mid);clipCrown(end);
    f.tube([p.toArray(),mid.toArray(),end.toArray()],[r,r*.76,r*.45],base,BARK,level>1?7:4);
    if(level===0){
      spray(end,rand(.211,.346),dir);
      if(rand()<.62)spray(mid,.271,turn);
      return;
    }
    const N=level===2?4:3;
    const side=abs(dir.y)>.85?V(1,0,0):V(0,1,0);
    side.cross(dir).normalize();
    const up=dir.clone().cross(side),rot=rand(0,TAU);
    for(let j=0;j<N;j++){
      const a=rot+j*TAU/N;
      const newD=dir.clone().multiplyScalar(rand(.39,.87)).addScaledVector(side,.78*cos(a)).addScaledVector(up,.78*sin(a));
      newD.y+=rand(-.31,.47);
      fork(j===0?mid:end,newD,length*rand(.52,.81),r*.54,level-1);
    }
  }
  for(const [p,r] of controls){
    limb(p,r,12,base,.19);
    for(let i=1;i<p.length;i++){
      const start=V(...p[i]),axis=start.clone().sub(V(...p[i-1])).normalize();
      const tips=i===p.length-1?3:1;
      for(let j=0;j<tips;j++){
        const d=axis.clone().multiplyScalar(.74).add(V(rand(-.98,.98),rand(-.6,.92),rand(-1.12,1.12)));
        fork(start,d,rand(.7,1.137),min(r[i]*.55,.042),2);
      }
    }
  }
  f.b.finish(scene,'Camphor tree · Trunk and branches');
  leafy.b.finish(scene,'Camphor tree · Canopy');
}
function leavesOnGround(){
  const f=new Frame(),col=[0xa98738,0x88602e,0x8c9138,0xc17c27,0x766132,0xc19946,0x5f5d24];
  for(let i=0;i<368;i++){
    let x=rand(-4.9,4.3),z=rand(-7.83,6.81);
    if(i<138){x=rand(1.6,3.391);z=rand(-3.282,2.874);}
    const len=rand(.04,.154),y=.019;
    singleLeaf(f.b,V(x,y,z),len,len*.209,rand(0,TAU),rand(-.106,.146),pick(col),.38);
  }
  f.b.finish(street,'Fallen leaves');
}

// 6. The same light drives the sky, distant haze, and highlights on the bay.
function waterfront(){
  const sky=new THREE.Mesh(new THREE.SphereGeometry(246,48,24),new THREE.ShaderMaterial({
    side:THREE.BackSide,depthWrite:false,uniforms:U,
    vertexShader:`varying vec3 d;
    void main(){
      d=position;
      gl_Position=projectionMatrix*viewMatrix*vec4(cameraPosition+position,1.);
    }`,
    fragmentShader:atmosphereGLSL+`
    varying vec3 d;
    float crest(float x, float y, float k, float index){
      float xx=x+k;
      vec4 a=texture2D(pat,vec2(xx*.765,k*.048+x*.033));
      vec4 b=texture2D(pat,vec2(xx*2.9,k*.012));
      float base=.015+.014*sin(xx*9.)+.009*sin(xx*17.)+.03*(a.g-.5)+.024*(a.r-.5)+.009*(b.r-.5)+.0019*(b.b-.5);
      float right=.101*exp(-pow(abs(x-.535+.104*index)*6.1,2.));
      float left=.122*exp(-pow(abs(x+.31-.037*index)*5.72,2.));
      return base+left+right+.032*index;
    }
    void main(){
      vec3 v=normalize(d);
      float y=max(v.y,0.),l=length(v-sunDir);
      float fac=pow(smoothstep(-.055,.515,y),.58);
      vec3 color=mix(horizon,skyTop,fac)*skyPower;
      vec2 uv=v.xz*vec2(.185,.099)/(y+.119)+vec2(.17,.2);
      vec4 first=texture2D(pat,uv*.87);
      vec4 details=texture2D(pat,uv*2.41+.12*first.ag);
      float value=.52*first.g+.255*first.r+.126*details.a+.117*details.g+.045*details.b;
      float amount=smoothstep(.68-clouds*.346,.82-clouds*.32,value)*smoothstep(.0,.13,y);
      vec3 overcast=mix(horizon,skyTop,.41);
      vec3 cloudsLit=mix(horizon*(1.08+discPower*.52),skyTop*.87,smoothstep(.56,.91,value));
      color=mix(color,mix(cloudsLit,overcast,clouds*.35)*skyPower,amount*.827);
      float glow=exp(-l*4.5)+.31*exp(-l*11.);
      color+=sunRGB*discPower*glow*(.85-.62*moon)*(1.-amount*.422);
      float radius=mix(.022,.024,moon);
      float disk=1.-smoothstep(radius-.0015,radius+.0015,l);
      float lunar=texture2D(pat,v.xy*6.).g;
      vec3 objectColor=mix(sunRGB+vec3(.11,.086,.04),vec3(.68,.82,.989)*(.85+.4*lunar),moon);
      color+=objectColor*discPower*(disk*(7.9-4.88*moon)+.89*exp(-l*27.));
      if(moon>.1){
        vec2 grid=v.xy*237.;
        float stars=smoothstep(.996,.9998,hash21(floor(grid)))*(1.-smoothstep(.02,.266,length(fract(grid)-.5)));
        color+=vec3(.54,.74,1.)*stars*smoothstep(.07,.27,y)*(1.-amount);
      }
      // Sample three ridgelines by azimuth and gradually lose them in the mist.
      float x=atan(v.x,-v.z);
      for(int i=2;i>=0;i--){
        float I=float(i);
        float ridge=crest(x,y,1.523+I*12.784,I);
        float land=1.-smoothstep(ridge-.0015,ridge+.0015,v.y);
        float dist=19.+I*13.;
        float haze=1.-exp(-pow(airDensity*dist,2.));
        float rock=texture2D(pat,vec2(x*1.9+I+v.y*.41,v.y*1.4)).r;
        float peak=smoothstep(.0,.1,ridge-y);
        float bank=1.-smoothstep(.0,.036+.021*I,v.y);
        vec3 mountain=(.173+.099*rock+.6*max(.0,ridge-y))*mix(skyTop,vec3(.128,.244,.2)*skyPower,.64);
        mountain=mix(mountain,mist*(.62+.124*I),.14+.84*haze);
        mountain+=sunRGB*glow*.075*discPower;
        mountain*=.86+.14*peak+.16*rock;
        mountain=mix(mountain,mist*.87,bank*.32);
        color=mix(color,mountain,land*(1.-.12*haze*haze));
      }
      color=mix(color,mist*.88,1.-smoothstep(-.005,.019,v.y));
      gl_FragColor=vec4(max(color,vec3(0.)),1.);
    }`
  }));
  sky.frustumCulled=false; sky.renderOrder=-100;sky.name='Sky and hills';scene.add(sky);
  const sea=new THREE.Mesh(new THREE.PlaneGeometry(361,242),new THREE.ShaderMaterial({
    uniforms:U,side:THREE.DoubleSide,
    vertexShader:`varying vec3 wp;
    void main(){wp=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
    fragmentShader:atmosphereGLSL+`varying vec3 wp;
    uniform sampler2D boatMirror;uniform vec2 viewport;
    void main(){
      vec3 view=normalize(cameraPosition-wp);
      vec2 p=wp.xz;
      vec4 r=texture2D(pat,p*vec2(.016,.064)),s=texture2D(pat,p*vec2(.086,.18)+r.rr*.079);
      vec4 flecks=texture2D(pat,p*vec2(.174,.386)+r.rr*.082);
      float rolls=(r.a-.5)*.54+(s.r-.5)*.43+(flecks.g-.5)*.31;
      vec3 n=normalize(vec3(.094*(s.g-.5),1.,.42*rolls));
      vec3 ray=reflect(-view,n);
      float diff=length(ray.xz-sunDir.xz);
      float twinkle=pow(max(0.,dot(ray,sunDir)),647.);
      float distanceToEye=length(cameraPosition-wp);
      float haze=max(smoothstep(53.,177.,distanceToEye),1.-exp(-pow(airDensity*distanceToEye*.392,2.)));
      vec3 cold=(skyTop*.49+mist*.51)*vec3(.29,.548,.707);
      vec3 warm=mix(horizon*skyPower,mist,.61);
      float skyWeight=clamp(.22+rolls*2.1+.32*r.r+.41*(flecks.g-.6),0.,1.);
      vec3 water=mix(cold,warm,skyWeight);
      water*=.618+.25*r.g+.46*flecks.g;
      water+=sunRGB*discPower*(.46*exp(-diff*7.)+twinkle*(.58+2.7*s.g));
      water+=warm*pow(smoothstep(.454,.859,s.g+.6*rolls),7.)*.55;
      vec2 screen=gl_FragCoord.xy/viewport;
      vec2 reflected=vec2(screen.x,1.-screen.y)+vec2((s.g-.5)*.022,rolls*.051);
      vec4 boat=texture2D(boatMirror,reflected);
      water=mix(water,boat.rgb*.64,boat.a*.65);
      gl_FragColor=vec4(mix(water,mist*.88,haze),1.);
    }`
  }));
  sea.rotation.x=-PI/2;sea.position.set(0,-.75,-106);sea.name='Harbor';street.add(sea);
}
function boat(x,z,scale,a,canvasColor){
  const root=new Frame(),b=root.sub(x,-.755,z,a),s=scale;
  const woodHull=0x38281d;
  for(const side of [-1,1]){
    b.face([[-1.45*s,0,0],[1.46*s,0,0],[2.1*s,.46*s,0],[.87*s,.34*s,.47*s*side],[-1.65*s,.45*s,.39*s*side]],woodHull,WOOD);
    b.tube([[-1.65*s,.47*s,.39*s*side],[0,.328*s,.531*s*side],[2.1*s,.472*s,0]],.049*s,0x935732,WOOD,6);
    b.rod([1.88*s,.45*s,.077*s*side],[.07*s,3.95*s,0],.009,iron);
  }
  b.rod([0,.05*s,0],[.08*s,4.05*s,0],.046*s,woodHull,WOOD,8,.027*s);
  b.box(-.85*s,.52*s,0,1.18*s,.38*s,.66*s,0x795438,WOOD);
  b.box(-.85*s,.76*s,0,1.37*s,.09*s,.946*s,0x483428,WOOD);
  b.rod([-1.618*s,.41*s,.18*s],[-.813*s,3.815*s,.089*s],.011*s,woodHull,WOOD,5);
  b.tube([[.056*s,4.041*s,0],[-.375*s,3.96*s,.07],[-.852*s,3.82*s,.038]],.014*s,woodHull,WOOD,5);
  for(let j=0;j<3;j++)b.box((-.425-.392*j)*s,.57*s,.343*s,.25*s,.138*s,.031,0x9a7854,LITGLASS);
  b.ball(-1.49*s,.66*s,.42*s,.064*s,.082*s,.066*s,0xffb35b,BULB,7,5);
  const batten=j=>{
    const t=j/7;
    return [[(-1.253+.409*t-.255*sin(PI*t))*s,(1.17+2.674*t)*s,.04],[.327*s,(.98+2.43*t)*s,.04]];
  };
  for(let j=0;j<=7;j++){
    const [u,v]=batten(j); b.rod(u,v,.018*s,woodHull,WOOD,5);
    if(j<7){const [m,n]=batten(j+1);b.face([u,v,n,m],tint(canvasColor,rand(.81,1.17)),LINEN);}
  }
  b.face([[.283*s,.861*s,.01],[1.667*s,.642*s,.01],[.248*s,3.015*s,0]],canvasColor,LINEN);
  root.b.finish(scene,'Sailboat',false).layers.enable(1);
}

// 7. Street furniture and small details
function dockLight(f){
  const black=0x263832,patina=0x3f5547;
  const metalProfile=[[0,.163],[.12,.159],[.14,.135],[.19,.131],[.23,.102],[.686,.078],[.748,.095],[.803,.067],[.844,.046],[3.31,.038],[3.34,.07],[3.415,.068],[3.48,.046],[3.529,.049]];
  for(let i=1;i<metalProfile.length;i++){
    const [y,r]=metalProfile[i-1],[Y,R]=metalProfile[i];
    f.rod([0,y,0],[0,Y,0],r,i%3===0?patina:black,IRON,12,R);
  }
  for(const y of [.124,.751,2.731,3.335])f.ring(0,y,0,y<1?.102:.055,.011,copper,BRASS,16,'y');
  f.ball(0,3.571,0,.064,.088,.064,black);
  f.curve([[0,3.36,0],[-.34,3.489,0],[-.732,3.397,0],[-.788,3.24,0]],.029,black,IRON,9);
  f.curve([[0,2.82,0],[-.094,3.096,0],[-.352,3.316,0],[-.519,3.442,0]],.018,black,IRON,8);
  f.ring(-.138,3.276,0,.109,.012,black);
  const bell=f.sub(-.787,3.246,0);
  bell.rod([0,0,0],[0,-.141,0],.071,black,IRON,16,.119);
  bell.rod([0,-.127,0],[0,-.195,0],.104,patina,IRON,22,.283);
  bell.ring(0,-.198,0,.278,.012,copper,IRON,27,'y');
  bell.ball(0,-.229,0,.148,.196,.148,0xf1e0be,LAMP,20,12);
  bell.ring(0,-.374,0,.092,.013,black,IRON,18,'y');
  for(let j=0;j<4;j++){
    const x=sin(PI*j/2+.49),z=cos(PI*j/2+.49);
    bell.tube([[x*.154,-.169,z*.154],[x*.154,-.264,z*.154],[x*.083,-.39,z*.083]],.009,black,IRON,5);
  }
  bell.light(0,-.408,.01,0xffab4b,12.7,7.68);
  bell.light(0,-.576,.23,0x48ebff,21.6,8,'cyan');
}
function waterBarrier(f){
  for(let i=0;i<5;i++){
    const x=(i-2)*1.24-.689;
    f.rod([x,.067,0],[x,.596,0],.043,0x4c4635,IRON,10);
    f.rod([x,.51,0],[x,.605,0],.066,copper,IRON,10);
  }
  for(const y of [.271,.548])f.rod([-3.172,y,0],[1.809,y,0],.026,0x594230,IRON,10);
}
function vessel(f,s,col=0x994c2c,glaze=false){
  const mat=glaze?TILE:STONE;
  f.rod([0,0,0],[0,s*.105,0],s*.292,col,mat,17,s*.314);
  f.rod([0,s*.075,0],[0,s*.731,0],s*.284,col,mat,18,s*.462);
  f.rod([0,s*.667,0],[0,s*.834,0],s*.49,tint(col,1.13),mat,18,s*.513);
  f.rod([0,s*.833,0],[0,s*.854,0],s*.432,0x322119,STONE,18);
  f.ring(0,s*.795,0,s*.48,s*.023,tint(col,.84),mat,18,'y');
  f.ring(0,s*.222,0,s*.323,s*.021,tint(col,.74),mat,18,'y');
}
function plant(f,s,blossom=0,glaze=false){
  vessel(f,s,glaze?0x52706a:pick([0xb26845,0x974f34,0xad714c]),glaze);
  const N=blossom?21:13;
  for(let i=0;i<N;i++){
    const a=TAU*rand(),d=rand(.29,.84),h=rand(.61,1.67);
    const x=sin(a)*d*s,z=cos(a)*d*s;
    const start=[x*.31,s*.834,z*.31],top=[x,s*(.814+h),z];
    f.tube([start,[x*.56,(.92+h*.61)*s,z*.56],top],.009*s,0x606128,BARK,4);
    const color=pick([0x3f602c,0x446032,0x93a947,0x7b902e,0x83a23b]);
    for(let j=0;j<6;j++){
      const r=j/6,t=a+j*2.17,p=V(x*(.35+.64*r),s*(.935+h*.917*r),z*(.35+.64*r));
      const length=rand(.41,.83)*s;
      const axis=V(sin(t)*.85,rand(-.55,.84),cos(t)*.85).normalize().multiplyScalar(length);
      p.addScaledVector(axis,.44);
      const v=V(cos(t),rand(-.37,.42),-sin(t)).multiplyScalar(length*rand(.164,.396));
      leaf(f.b,f.at(p.x,p.y,p.z),axis.applyAxisAngle(V(0,1,0),f.a),v.applyAxisAngle(V(0,1,0),f.a),tint(color,rand(.62,1.07)));
    }
    if(blossom&&i%2===0){
      for(let j=0;j<6;j++)f.ball(x+sin(j*TAU/6)*s*.074,top[1]+rand(-.023,.05),z+cos(j*TAU/6)*s*.074,s*.074,s*.066,s*.061,tint(blossom,rand(.58,1.17)),LINEN,5,4);
      f.ball(x,top[1]+s*.047,z,s*.059,s*.064,s*.055,0xffbb4c,LINEN,5,3);
    }
  }
}
function planters(f){
  for(const [x,z,size,c] of [[-1.76,1.017,.494,0],[-1.414,1.259,.256,0xc9442c],[-1.375,.704,.342,0],
    [1.445,.836,.312,0xce512b],[4.149,1.097,.403,0],[4.552,1.32,.241,0xb82a39],[3.883,.757,.212,0]]){
    plant(f.sub(x,.163,z),size,c,x===1.445);
  }
  for(let i=0;i<3;i++)plant(f.sub(-.547+i*.544,3.318,.47),rand(.19,.287),i%2?0xd44832:0);
  plant(f.sub(3.525,3.419,.256),.225,0xc64422,true);
}
function grasses(f){
  for(let i=0;i<18;i++){
    const x=rand(-8.03,12.739);
    for(let j=0;j<32;j++){
      const u=x+rand(-.21,.21),y=rand(.074,.229);
      const base=V(u,.139,1.661),h=V(rand(-.111,.105),y,rand(-.16,.058));
      const w=rand(.003,.014);
      f.face([[base.x-w,base.y,base.z],[base.x+w,base.y,base.z],[base.x+h.x,base.y+h.y,base.z+h.z]],pick([0x655b31,0x667830,0x7c7e36]),LEAF);
    }
  }
}
function additions(){
  dice=seed(323);
  const f=new Frame(),store=f.sub(-4.674,0,.338,58*deg);
  dockLight(f.sub(2.682,.147,-4.926,.28));
  waterBarrier(f.sub(0,.028,-15.55));
  bicycle(store.sub(2.812,.167,1.066,-.185));planters(store);
  plant(f.sub(-1.438,.165,-4.913),.421,0xb93d2e);
  plant(f.sub(-1.124,.165,-5.443),.328,0);
  grasses(f.sub(2.19,0,-1.85,1.735));
  f.b.finish(scene,'Lamppost, planters, and railings');
}
// Vintage bicycle outside the teahouse
function bicycle(f){
  const paint=0x273c34,chrome=0xbcb9a6,rubber=0x241e18,saddle=0x72432b;
  const r=.325,ax=.538;
  const bar=(p,q,w=.016,c=paint)=>f.rod(p,q,w,c,IRON,7);
  const front=f.sub(ax,0,0,-.16);
  for(const s of [-1,1]){
    const g=s===1?front:f.sub(-ax);
    g.ring(0,r,0,r-.018,.022,rubber,IRON,40);
    for(const z of [-.012,.012])g.ring(0,r,z,r-.029,.0062,0xc8b593,IRON,40,'z',4);
    g.ring(0,r,0,r-.044,.011,chrome,IRON,38);
    g.rod([0,r,-.06],[0,r,.06],.027,chrome,IRON,8);
    for(let i=0;i<28;i++){
      const a=i*TAU/28;
      g.rod([0,r,.037*(i%2?1:-1)],[(r-.041)*cos(a),r+(r-.041)*sin(a),0],.0018,0xada79d,IRON,4);
    }
    const edge=[];
    for(let i=0;i<=21;i++){
      const a=(s===1?.729:-.048)+i*.113;
      edge.push([cos(a)*.347,r+.347*sin(a),0]);
    }
    g.tube(edge,.017,paint,IRON,6);
    g.tube(edge.map(p=>[p[0],p[1],.018]),.006,copper,BRASS,4);
    g.rod([0,r,.052],edge[s===1?18:19],.005,chrome);
    g.rod([0,r,.052],edge[s===1?3:6],.005,chrome);
  }
  const crank=[-.094,.308,0],seat=[-.227,.793,0],stem=[.358,.833,0],head=[.418,.657,0];
  bar(crank,seat,.024);bar(crank,head,.023);bar(seat,stem,.019);bar(stem,head,.027);
  bar(seat,[-.259,.91,0],.016,chrome);
  f.ball(-.247,.918,0,.143,.045,.084,saddle,WOOD,12,6);
  f.ball(-.3,.879,0,.078,.029,.062,rubber,IRON);
  for(const s of [-1,1]){
    const rear=[-ax,.325,s*.05];
    bar(rear,seat,.014);bar(rear,crank,.012);
    bar(rear,[-.73,.722,s*.065],.008,chrome);
    bar(rear,[-.391,.722,s*.065],.008,chrome);
    bar([-.785,.721,s*.065],[-.279,.721,s*.065],.013,chrome);
    f.curve([[.538,.325,s*.051],[.473,.429,s*.047],[.407,.677,s*.025]],.014,paint,IRON,8);
    bar(crank,[-.094+s*.103,.308+s*.103,s*.078],.013,chrome);
    f.box(-.094+s*.103,.308+s*.103,s*.119,.087,.022,.081,rubber,IRON);
  }
  for(let j=0;j<5;j++)bar([-.738+j*.091,.722,-.067],[-.738+j*.091,.722,.067],.008,paint);
  f.ring(-.094,.308,.048,.096,.011,chrome,IRON,22);
  bar([-.544,.362,.048],[-.087,.409,.048],.009,charcoal);
  bar([-.544,.293,.048],[-.087,.21,.048],.007,rubber);
  bar(crank,[-.18,0,.197],.009,iron);
  bar(stem,[.301,1.013,0],.018,chrome);
  bar([.301,1.013,0],[.399,1.068,0],.018,chrome);
  f.curve([[.257,1.119,-.249],[.363,1.102,-.23],[.399,1.068,0],[.329,1.102,.233],[.21,1.119,.247]],.014,chrome,IRON,8);
  bar([.205,1.115,.246],[.339,1.109,.235],.019,saddle);
  bar([.239,1.115,-.249],[.364,1.107,-.237],.019,saddle);
  f.ball(.328,1.136,.18,.033,.029,.033,brass,BRASS);
  f.curve([[.329,1.119,.221],[.398,.862,.131],[.283,.816,.052],[-.146,.811,.026]],.004,charcoal,IRON,4);
  f.rod([.733,.758,0],[.806,.758,0],.037,chrome,BRASS,10,.052);
  f.ball(.813,.758,0,.02,.045,.045,0xd1b687,GLASS,9,5);
  const basket=f.sub(.611,.75,0);
  for(let i=0;i<6;i++){
    const R=.136+.008*i;
    basket.ring(0,i*.041,0,R,.0093,0xad7d4e,WOOD,22,'y',4);
  }
  for(let j=0;j<18;j++){
    const a=TAU*j/18;
    basket.rod([.135*cos(a),0,.135*sin(a)],[.179*cos(a),.216,.179*sin(a)],.006,0x946037,WOOD,4);
  }
  f.box(.611,.751,0,.228,.022,.211,wood,WOOD);
}
// Depth-tested rain streaks and snowflakes at varying distances from the lens.
function precipitation(){
  const rng=seed(553862),pos=[],uv=[],props=[],idx=[];
  for(let i=0;i<7480;i++){
    const d=1.15+rng()*20.2,x=(rng()-.5)*d*1.95,y=EYE+(rng()-.5)*d*1.92;
    if(y<.1)continue;
    const s=pos.length/3,phase=rng(),u=rng(),v=rng();
    for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      pos.push(x,y,CAM_Z-d);uv.push(a,b);props.push(phase,u,v);
    }
    idx.push(s,s+1,s+2,s,s+2,s+3);
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));
  g.setAttribute('variation',new THREE.Float32BufferAttribute(props,3));g.setIndex(idx);
  const mat=new THREE.ShaderMaterial({
    uniforms:U,depthWrite:false,transparent:true,
    vertexShader:`
      attribute vec3 variation;
      varying vec2 local;
      varying vec3 vr,world;
      varying float distanceZ;
      uniform float rain,snow;
      uniform vec2 viewport;
      void main(){
        local=uv;vr=variation;world=position;
        vec4 mv=viewMatrix*vec4(position,1.);
        distanceZ=-mv.z;
        float unit=distanceZ*2./viewport.y/projectionMatrix[1][1];
        if(rain>.1){
          float len=.031+.106*vr.y;
          mv.x+=uv.x*max(.0025,.64*unit)+uv.y*len*(.153+vr.x*.136);
          mv.y+=uv.y*len;
        } else {
          float size=.005+.019*vr.y*vr.y+.01*max(0.,3.7-distanceZ);
          mv.xy+=uv*max(size,unit*1.07);
        }
        gl_Position=projectionMatrix*mv;
      }`,
    fragmentShader:`
      varying vec2 local;
      varying vec3 vr,world;
      varying float distanceZ;
      uniform float rain,snow;
      void main(){
        float fade=smoothstep(.74,3.8,distanceZ)*(1.-smoothstep(12.,23.,distanceZ));
        if(rain>.1){
          float lamp=exp(-length(world-vec3(2.,3.1,-4.63))*.57);
          float panel=exp(-length(world-vec3(-1.72,3.243,-2.18))*.67);
          vec3 hue=vec3(.24,.51,.74)+vec3(.13,1.8,2.1)*lamp+vec3(2.1,.22,.41)*panel;
          float m=(1.-smoothstep(.07,1.,abs(local.x)))*(1.-abs(local.y));
          gl_FragColor=vec4(hue,rain*fade*m*(.067+.24*vr.z));
        }else{
          if(vr.x>.55)discard;
          float m=1.-smoothstep(.09+fade*.22,1.,length(local));
          gl_FragColor=vec4(vec3(1.,1.07,1.14),snow*(.21+.69*fade)*m*(.38+.62*vr.z));
        }
      }`
  });
  const m=new THREE.Mesh(g,mat);m.name='Snow and rain';m.renderOrder=4;m.frustumCulled=false;
  street.add(m);return m;
}

// 8. Lighting and postprocessing. Apply ACES and the sRGB conversion at the end of the HDR pipeline.
let weather;
const sun=new THREE.DirectionalLight(0xffdeb7,4.5), hemi=new THREE.HemisphereLight(0xc4def8,0xe7c8af,1);
sun.castShadow=true;
Object.assign(sun.shadow.camera,{left:-12.4,right:12.4,bottom:-10.9,top:10.9,near:.5,far:58});
sun.shadow.camera.updateProjectionMatrix();
sun.shadow.bias=-.00016;sun.shadow.normalBias=.014;
sun.target.position.set(-.33,1.83,-3.51);
scene.add(sun,sun.target,hemi);
scene.fog=new THREE.FogExp2(0xf3d7ae,.029);
function setLighting(p){
  const az=p.sunAzimuthDeg*deg,el=p.sunElevationDeg*deg;
  U.sunDir.value.set(sin(az)*cos(el),sin(el),-cos(az)*cos(el));
  sun.position.copy(sun.target.position).addScaledVector(U.sunDir.value,29);
  sun.color.set(p.sunColor);sun.intensity=p.sunIntensity;
  sun.shadow.radius=(memoryLite?1.3:2.6)*(1+p.cloudCover*1.54);
  hemi.color.set(p.ambientColor);hemi.groundColor.set(p.groundColor);
  hemi.intensity=p.ambientIntensity;
  scene.fog.color.set(p.fogColor);scene.fog.density=p.fogDensity;
  U.sunRGB.value.copy(sun.color);
  U.mist.value.copy(scene.fog.color);U.horizon.value.set(p.skyHorizon);U.skyTop.value.set(p.skyZenith);
  U.lightTint.value.set(p.lampColor);
  U.dayPower.value=p.sunIntensity;U.airDensity.value=p.fogDensity;U.skyPower.value=p.skyLuminance;
  U.discPower.value=p.discLight;U.clouds.value=p.cloudCover;U.lampPower.value=p.lampIntensity;
  weather.visible=!!(p.rain||p.snow);
  U.neon.value=p.neon;U.rain.value=p.rain;U.snow.value=p.snow;U.moon.value=p.moon;
  for(const {p:light,power,color,mode} of lamps){
    const accent=mode==='pink'||mode==='cyan';
    light.intensity=power*(accent?p.neon:mode==='inside'?.21+p.lampIntensity:p.lampIntensity)*(accent?1:1-.58*p.neon);
    light.color.set(color);
    if(!accent)light.color.multiply(U.lightTint.value).lerp(rgb(color),.49);
  }
  for(const {mat,glow} of signs){
    mat.emissive.set(glow==='gold'?0xffc77c:glow==='teal'?0x5efff9:0xff3675);
    mat.emissiveIntensity=glow==='gold'?.75*p.lampIntensity:p.lampIntensity+3.56*p.neon;
  }
  renderer.toneMappingExposure=p.exposure;
}
const bufferCamera=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
const planeGeometry=new THREE.PlaneGeometry(2,2);
function pass(fragment,uniforms,tonemap=false){
  const m=new THREE.ShaderMaterial({toneMapped:tonemap,uniforms,depthTest:false,depthWrite:false,
    vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader:'varying vec2 coord;\n'+fragment});
  const quad=new THREE.Mesh(planeGeometry,m);quad.frustumCulled=false;
  return {uniforms,render(target){
    renderer.setRenderTarget(target);renderer.render(quad,bufferCamera);
  }};
}
const sampleView=`
uniform sampler2D rawDepth;
uniform mat4 invProj;
vec3 viewPos(vec2 uv){
  float z=texture2D(rawDepth,uv).x;
  vec4 p=invProj*vec4(uv*2.-1.,z*2.-1.,1.);
  return p.xyz/p.w;
}
float randP(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
`;
// Sample the solar shadow map along each view ray for light shafts in the canopy.
const shafts=pass(sampleView+`
uniform mat4 fromCamera, toShadow;
uniform highp sampler2DShadow sunDepth;
uniform vec3 sunVec;
void main(){
  vec3 end=viewPos(coord);
  float len=min(length(end),24.);
  vec3 ray=normalize(end);
  vec4 start=toShadow*fromCamera*vec4(0.,0.,0.,1.);
  vec4 stepP=toShadow*fromCamera*vec4(ray*len/32.,0.);
  vec4 cursor=start+stepP*randP(gl_FragCoord.xy);
  float sum=0.;
  for(int i=0;i<32;i++){
    float ok=step(.001,cursor.x)*step(.001,cursor.y)*step(cursor.x,.999)*step(cursor.y,.999);
    float lit=texture(sunDepth,cursor.xyz);
    sum+=lit*ok*(1.-.026*float(i));
    cursor+=stepP;
  }
  float glare=pow(max(.0,dot((fromCamera*vec4(ray,0.)).xyz,sunVec)),10.);
  gl_FragColor=vec4(vec3(sum*len/32.*(.056+.83*glare)),1.);
}
`,{rawDepth:uniform(null),invProj:uniform(camera.projectionMatrixInverse),fromCamera:uniform(camera.matrixWorld),
    toShadow:uniform(sun.shadow.matrix),sunDepth:uniform(null),sunVec:U.sunDir});
// Estimate contact shadows from depth. Reconstruct normals on the near side of edges.
const shade=pass(sampleView+`
uniform sampler2D beauty, rays;
uniform vec2 pixel;
uniform float shaftGain, focal;
uniform vec3 lightColor;
void main(){
  vec3 p=viewPos(coord);
  float occ=0.;
  if(p.z> -32.){
    vec3 a=p-viewPos(coord-vec2(pixel.x,0.)),b=viewPos(coord+vec2(pixel.x,0.))-p;
    vec3 c=p-viewPos(coord-vec2(0.,pixel.y)),d=viewPos(coord+vec2(0.,pixel.y))-p;
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float angle=randP(gl_FragCoord.xy)*6.283185;
    float radius=clamp(focal*.52/abs(p.z),3.,96.);
    for(int j=0;j<16;j++){
      float dist=(float(j)+.6)/16.;
      vec2 delta=vec2(cos(angle),sin(angle))*pixel*(1.5+radius*dist*dist);
      vec3 v=viewPos(coord+delta)-p;
      float L=length(v);
      occ+=max(.0,dot(n,v)/max(.001,L)-.083)*(1.-smoothstep(.06,.64,L));
      angle+=2.399963;
    }
    occ=clamp(occ*.117,0.,.62);
  }
  vec3 col=texture2D(beauty,coord).rgb;
  float haze=texture2D(rays,coord).r*shaftGain;
  gl_FragColor=vec4(col*(1.-occ)+haze*lightColor,1.);
}
`,{beauty:uniform(null),rays:uniform(null),rawDepth:uniform(null),invProj:uniform(camera.projectionMatrixInverse),
    pixel:uniform(new THREE.Vector2()),shaftGain:uniform(.06),focal:uniform(1),lightColor:U.sunRGB});
// Filter HDR highlights and spread the bloom across five scales.
const blur=pass(`
uniform sampler2D src;
uniform vec2 delta;
uniform float threshold;
vec3 tap(vec2 p){
  vec3 v=texture2D(src,p).rgb;
  float l=dot(v,vec3(.299,.587,.114));
  if(threshold>.0)v*=smoothstep(threshold*.53,threshold*1.69,l);
  return min(v,vec3(6.));
}
void main(){
  vec3 q=tap(coord)*.227027;
  q+=(tap(coord+delta*1.384615)+tap(coord-delta*1.384615))*.316216;
  q+=(tap(coord+delta*3.230769)+tap(coord-delta*3.230769))*.070270;
  gl_FragColor=vec4(q,1.);
}
`,{src:uniform(null),delta:uniform(new THREE.Vector2()),threshold:uniform(0)});
const film=pass(`
uniform sampler2D src,mipA,mipB,mipC,mipD,mipE;
uniform float bloom,sat,grain;
uniform vec3 tint;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
void main(){
  vec3 col=texture2D(src,coord).rgb;
  vec3 glow=texture2D(mipA,coord).rgb*.21+texture2D(mipB,coord).rgb*.24
      +texture2D(mipC,coord).rgb*.21+texture2D(mipD,coord).rgb*.19+texture2D(mipE,coord).rgb*.15;
  col+=glow*bloom;
  float v=1.-.29*smoothstep(.105,.814,length((coord-.5)*vec2(1.,1.12)));
  col*=v;
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  vec3 outc=gl_FragColor.rgb;
  float l=dot(outc,vec3(.2126,.7152,.0722));
  outc=mix(vec3(l),outc,sat);
  outc=outc*(1.037-.071*l)+tint*pow(1.-l,3.)*.195;
  float n=hash(gl_FragCoord.xy)-hash(gl_FragCoord.yx+vec2(29.,13.));
  outc+=n*grain*(.62+1.25*l*(1.-l));
  gl_FragColor=vec4(clamp(outc,.0,1.),1.);
}
`,{src:uniform(null),mipA:uniform(null),mipB:uniform(null),mipC:uniform(null),mipD:uniform(null),mipE:uniform(null),
    bloom:uniform(.32),sat:uniform(1),grain:uniform(.037),tint:uniform(C())},true);
let targets;
function makeTargets(){
  const type=renderer.extensions.has('EXT_color_buffer_float')?THREE.HalfFloatType:THREE.UnsignedByteType;
  const target=(depthBuffer=false)=>new THREE.WebGLRenderTarget(1,1,{type,depthBuffer});
  const beauty=target(true);
  beauty.depthTexture=new THREE.DepthTexture(1,1,THREE.UnsignedIntType);
  return {beauty,reflection:target(true),tide:target(true),rays:target(),lit:target(),bloom:Array.from({length:5},()=>[target(),target()])};
}
function setupView(w,h){
  const aspect=w/h;
  // Keep the camera and pitch fixed. Portrait views use a wider vertical field of view.
  const fov=2*Math.atan(max(.417,min(.99,.599/aspect,max(.659,.442/aspect))))/deg;
  for(const [cam,sign] of [[camera,1],[mirror,-1],[tideCam,-1]]){
    cam.aspect=aspect;cam.fov=fov;cam.position.set(0,sign*EYE-(cam===tideCam?1.5:0),CAM_Z);
    cam.rotation.set(sign*PITCH,0,0);cam.updateProjectionMatrix();cam.updateMatrixWorld();
  }
}
function render(p,w,h){
  const {beauty,reflection,tide,rays,lit,bloom}=targets;
  renderer.setSize(w,h,false);
  setupView(w,h);setLighting(p);
  beauty.setSize(w,h);lit.setSize(w,h);
  reflection.setSize(Math.ceil(w*.62),Math.ceil(h*.62));
  rays.setSize(Math.ceil(w/3),Math.ceil(h/3));
  renderer.shadowMap.needsUpdate=true;
  U.viewport.value.set(w,h);
  street.visible=false;
  U.viewReflection.value=1;U.wetMirror.value=null;
  renderer.setRenderTarget(reflection);renderer.render(scene,mirror);
  tide.setSize(Math.ceil(w*.58),Math.ceil(h*.58));
  renderer.setRenderTarget(tide);renderer.render(scene,tideCam);
  U.boatMirror.value=tide.texture;
  street.visible=true;
  U.viewReflection.value=0;U.wetMirror.value=reflection.texture;
  renderer.setRenderTarget(beauty);renderer.render(scene,camera);
  shafts.uniforms.rawDepth.value=beauty.depthTexture;
  shafts.uniforms.sunDepth.value=sun.shadow.map.depthTexture;
  if(p.lightShafts>0)shafts.render(rays);
  const ao=shade.uniforms;
  ao.rawDepth.value=beauty.depthTexture;ao.rays.value=rays.texture;ao.beauty.value=beauty.texture;
  ao.pixel.value.set(1/w,1/h);ao.focal.value=h*.5*camera.projectionMatrix.elements[5];
  ao.shaftGain.value=p.lightShafts*.61;
  shade.render(lit);
  let source=lit;
  for(let i=0;i<bloom.length;i++){
    const [a,b]=bloom[i],W=max(2,Math.ceil(w/2**(i+1))),H=max(2,Math.ceil(h/2**(i+1)));
    a.setSize(W,H);b.setSize(W,H);
    blur.uniforms.src.value=source.texture;blur.uniforms.threshold.value=i===0?.85:0;
    blur.uniforms.delta.value.set(1/W,0);blur.render(a);
    blur.uniforms.src.value=a.texture;blur.uniforms.threshold.value=0;
    blur.uniforms.delta.value.set(0,1/H);blur.render(b);
    film.uniforms['mip'+'ABCDE'[i]].value=b.texture;
    source=b;
  }
  film.uniforms.src.value=lit.texture;film.uniforms.bloom.value=p.bloomStrength;
  film.uniforms.tint.value.set(p.shadowTint).convertLinearToSRGB();
  film.uniforms.sat.value=p.saturation;film.uniforms.grain.value=p.filmGrain;
  film.render(null);
  return renderer.domElement;
}
function initRenderer(){
  const canvas=document.createElement('canvas');
  gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:false});
  if(!gl)throw Error('WebGL 2 unavailable');
  renderer=new THREE.WebGLRenderer({canvas,context:gl,alpha:false,antialias:false});
  renderer.toneMapping=THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.setClearColor(0x000000,0);
  renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.shadowMap.autoUpdate=false;
  const gpuInfo=gl.getExtension('WEBGL_debug_renderer_info');
  softwareGL=/SwiftShader|llvmpipe|software rasterizer/i.test(gpuInfo?gl.getParameter(gpuInfo.UNMASKED_RENDERER_WEBGL):'');
  memoryLite=softwareGL||(navigator.deviceMemory||8)<4||innerWidth<720;
  const S=min(renderer.capabilities.maxTextureSize,softwareGL?1024:memoryLite?1536:3072);
  sun.shadow.mapSize.set(S,S);
  targets=makeTargets();
}
function buildStreet(){
  waterfront();pavement();pavementWater();dice=seed(1892);
  house(-4.674,.338,58*deg,9.18,5.867,0);
  house(-2.44,-7.524,78*deg,7.836,5.215,1);
  house(-2.033,-13.866,68*deg,5.122,3.579,2);
  dice=seed(717);camphor();dice=seed(821);leavesOnGround();
  boat(2.761,-27.96,1.083,-.28,0x963c28);
  boat(23.875,-36.4,1.052,.161,0xe2c793);
  additions();weather=precipitation();
  if(softwareGL){
    // Keep the key window, sign, and street lights on software renderers.
    let warm=0,inside=0,pink=0;
    for(const l of lamps){
      if(l.mode==='inside'&&inside++!==1 || l.mode==='warm'&&l.power<5&&warm++>0 ||
         l.mode==='pink'&&pink++>0 || l.mode==='cyan'&&l.power<5)scene.remove(l.p);
    }
  }
  scene.traverse(obj=>{if(obj.isLight)obj.layers.enable(1);});
}

  let initialized = false;

  async function ensureInit(){
    if (initialized) return;
    if (document.fonts && document.fonts.load) {
      await document.fonts.load('600 48px "Lumio Song"', '海風茶室').catch(()=>[]);
      await document.fonts.ready.catch(()=>{});
    }
    initRenderer();
    buildStreet();
    initialized = true;
  }

  function fitText(ctx, text, font, size, limit){
    do { ctx.font = font(size--); } while (size > 12 && ctx.measureText(text).width > limit);
  }

  function wrapLines(ctx, text, maxW, maxRows, isCjk){
    if (!text) return [''];
    if (isCjk) {
      const breakAt = text.indexOf('，') >= 0 ? text.indexOf('，') + 1
                    : text.indexOf('、') >= 0 ? text.indexOf('、') + 1
                    : -1;
      if (breakAt > 0 && ctx.measureText(text.slice(0, breakAt)).width <= maxW && ctx.measureText(text.slice(breakAt)).width <= maxW) {
        return [text.slice(0, breakAt), text.slice(breakAt)];
      }
      const lines = [];
      let cur = '';
      for (const ch of text) {
        if (cur && ctx.measureText(cur + ch).width > maxW) {
          lines.push(cur); cur = ch;
          if (lines.length === maxRows - 1) { cur += text.slice(text.indexOf(ch) + 1); break; }
        } else cur += ch;
      }
      if (cur) lines.push(cur);
      return lines.slice(0, maxRows);
    }
    const words = text.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const next = cur ? cur + ' ' + w : w;
      if (cur && ctx.measureText(next).width > maxW) {
        lines.push(cur); cur = w;
      } else cur = next;
    }
    if (cur) lines.push(cur);
    return lines.slice(0, maxRows);
  }

  function renderCardCanvas(preset, meta){
    meta = meta || {};
    const lang = meta.lang || 'en';
    const isCjk = lang === 'zh' || lang === 'ja' || lang === 'ko';
    const titlePrimary = meta.title || (lang === 'zh' ? preset.nameZh : preset.nameEn);
    const titleSecondary = isCjk ? (meta.subtitle || preset.nameEn) : '';
    const desc = meta.description || preset.description || '';
    const labels = meta.labels || {
      sunlight: 'Sunlight',
      ambient: 'Ambient light',
      fog: 'Fog color',
      azEl: 'Azimuth / Elevation',
      fogDensity: 'Fog density',
      exposure: 'Exposure',
      bloom: 'Bloom',
    };
    const badgeText = meta.badge || ('LUMIO · LIGHTING ' + pad(preset.index || 1) + '/10');

    const paper = document.createElement('canvas');
    paper.width = 1800; paper.height = 2400;
    const g = paper.getContext('2d', { alpha: false });
    g.scale(2, 2);
    g.imageSmoothingQuality = 'high';
    g.fillStyle = '#f5f2e9';
    g.fillRect(0, 0, 900, 1200);
    g.drawImage(render(preset, softwareGL ? 1170 : 1800, softwareGL ? 1040 : 1600), 0, 0, 900, 800);

    const gradient = g.createLinearGradient(0, 0, 0, 146);
    gradient.addColorStop(0, 'rgba(5,10,14,.54)');
    gradient.addColorStop(1, 'rgba(5,10,14,0)');
    g.fillStyle = gradient;
    g.fillRect(0, 0, 900, 146);

    const tracked = (str, x, y, tracking) => {
      for (const c of str) { g.fillText(c, x, y); x += g.measureText(c).width + tracking; }
    };
    g.fillStyle = '#fffcf4';
    g.font = '600 19px ' + SANS;
    g.save();
    g.shadowColor = 'rgba(0,0,0,.3)';
    g.shadowBlur = 8;
    g.shadowOffsetY = 2;
    tracked(badgeText, 46, 61, 3.05);
    g.restore();

    const SERIF_CJK = lang === 'ja'
      ? '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP","Lumio Song",serif'
      : lang === 'ko'
      ? '"AppleMyungjo","Batang","Noto Serif KR","Lumio Song",serif'
      : SONG;

    g.textBaseline = 'alphabetic';
    g.fillStyle = '#1e2624';
    if (isCjk) {
      fitText(g, titlePrimary, n => '600 ' + n + 'px ' + SERIF_CJK, 60, 370);
      g.fillText(titlePrimary, 44, 910);
      fitText(g, titleSecondary, n => 'italic ' + n + 'px ' + ROMAN, 40, 372);
      g.fillStyle = '#434d47';
      g.fillText(titleSecondary, 48, 970);
      g.fillStyle = '#777969';
      g.fillRect(49, 1008, 56, 2);
      g.font = '500 21px ' + SERIF_CJK;
      g.fillStyle = '#4b504a';
      const lines = wrapLines(g, desc, 374, 3, true);
      lines.forEach((s, i) => g.fillText(s, 47, 1068 + i * 36, 378));
    } else {
      fitText(g, titlePrimary, n => '400 ' + n + 'px ' + ROMAN, 74, 376);
      g.fillText(titlePrimary, 44, 924);
      g.fillStyle = '#777969';
      g.fillRect(48, 972, 58, 2);
      g.fillStyle = '#38453e';
      g.font = 'italic 23px ' + ROMAN;
      const lines = wrapLines(g, desc, 372, 3, false);
      lines.forEach((line, i) => g.fillText(line, 47, 1032 + i * 38));
    }

    g.fillStyle = '#c9c9bb';
    g.fillRect(444, 850, 1, 300);
    const x = 486;
    g.textBaseline = 'middle';
    const colors = [
      [labels.sunlight, String(preset.sunColor).toUpperCase()],
      [labels.ambient, String(preset.ambientColor).toUpperCase()],
      [labels.fog, String(preset.fogColor).toUpperCase()],
    ];
    colors.forEach(([label, hex], i) => {
      const y = 868 + i * 49;
      g.fillStyle = hex; g.fillRect(x, y - 16, 43, 32);
      g.strokeStyle = '#00000016'; g.strokeRect(x + 0.5, y - 15.5, 42, 31);
      g.textAlign = 'left'; g.fillStyle = '#414942'; g.font = '500 19px ' + SANS;
      g.fillText(label, x + 62, y + 1);
      g.textAlign = 'right'; g.fillStyle = '#1b2424'; g.font = '20px Menlo,Consolas,monospace';
      g.fillText(hex, 850, y + 2);
    });
    g.fillStyle = '#c9c9bb';
    g.fillRect(x, 1003, 364, 1);
    g.textAlign = 'left';
    const values = [
      [labels.azEl, Number(preset.sunAzimuthDeg).toFixed(preset.sunAzimuthDeg % 1 ? 1 : 0) + '° / ' + Number(preset.sunElevationDeg).toFixed(preset.sunElevationDeg % 1 ? 1 : 0) + '°'],
      [labels.fogDensity, Number(preset.fogDensity).toFixed(3)],
      [labels.exposure, Number(preset.exposure).toFixed(2)],
      [labels.bloom, Number(preset.bloomStrength).toFixed(2)],
    ];
    values.forEach(([label, value], i) => {
      const left = x + 214 * (i % 2), top = 1034 + 75 * floor(i / 2);
      g.fillStyle = '#686e66'; g.font = '500 16px ' + SANS; g.fillText(label, left, top);
      g.fillStyle = '#1f2827'; g.font = '500 24px ' + SANS; g.fillText(value, left, top + 32);
    });

    const finalCanvas = document.createElement('canvas');
    finalCanvas.width = 900; finalCanvas.height = 1200;
    const out = finalCanvas.getContext('2d', { alpha: false });
    out.imageSmoothingEnabled = true;
    out.imageSmoothingQuality = 'high';
    out.drawImage(paper, 0, 0, 900, 1200);
    paper.width = paper.height = 1;
    return finalCanvas;
  }

  function dispose(){
    if (!initialized) return;
    try {
      if (targets) {
        targets.beauty.dispose();
        targets.reflection.dispose();
        targets.tide.dispose();
        targets.rays.dispose();
        targets.lit.dispose();
        targets.bloom.forEach(([a, b]) => { a.dispose(); b.dispose(); });
      }
      renderer.dispose();
    } catch (e) {}
    initialized = false;
  }

  return {
    init: ensureInit,
    renderFrame(preset, width, height){
      if (!initialized) throw new Error('Engine not initialized');
      return render(preset, width, height);
    },
    drawCard: renderCardCanvas,
    isSoftwareGL(){ return softwareGL; },
    dispose,
  };
};
})(window);
