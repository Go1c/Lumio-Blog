/* Lumio Lighting — Embedded Three.js r187 (MIT License) + Lumio Song subset */
(function(global){
  if (global.LUMIO_THREE) return;
/*
Three.js r187
The MIT License

Copyright © 2010-2026 three.js authors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

Noto Serif SC · Fontsource subset
Google Inc.

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded,
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.

*/
var THREE=(()=>{var Ta=Object.defineProperty;var nh=Object.getOwnPropertyDescriptor;var ih=Object.getOwnPropertyNames;var sh=Object.prototype.hasOwnProperty;var rh=(i,t)=>{for(var e in t)Ta(i,e,{get:t[e],enumerable:!0})},ah=(i,t,e,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of ih(t))!sh.call(i,s)&&s!==e&&Ta(i,s,{get:()=>t[s],enumerable:!(n=nh(t,s))||n.enumerable});return i};var oh=i=>ah(Ta({},"__esModule",{value:!0}),i);var Lm={};rh(Lm,{ACESFilmicToneMapping:()=>ms,AdditiveBlending:()=>ps,BackSide:()=>be,BufferGeometry:()=>Ze,CanvasTexture:()=>ns,CatmullRomCurve3:()=>rs,Color:()=>Ft,DataTexture:()=>wi,DepthTexture:()=>sn,DirectionalLight:()=>fs,DoubleSide:()=>Ke,Float32BufferAttribute:()=>ye,FogExp2:()=>Ji,Group:()=>Mn,HalfFloatType:()=>ke,HemisphereLight:()=>cs,LinearFilter:()=>Se,LinearMipmapLinearFilter:()=>rn,Matrix4:()=>$t,Mesh:()=>Je,MeshStandardMaterial:()=>os,NormalBlending:()=>Hn,OrthographicCamera:()=>ti,PCFShadowMap:()=>ei,PerspectiveCamera:()=>Re,PlaneGeometry:()=>jn,PointLight:()=>ds,Points:()=>ts,PointsMaterial:()=>Ri,RGBAFormat:()=>Ge,RepeatWrapping:()=>Mi,SRGBColorSpace:()=>Le,Scene:()=>$i,ShaderMaterial:()=>$e,SphereGeometry:()=>as,UnsignedByteType:()=>Ce,UnsignedIntType:()=>ze,Vector2:()=>zt,Vector3:()=>O,WebGLRenderTarget:()=>Ne,WebGLRenderer:()=>va});var Pl=0,ro=1,Ll=2;var ei=1,Dl=2,Li=3,Vn=0,be=1,Ke=2,ni=0,Hn=1,ps=2,ao=3,oo=4,Nl=5;var ii=100,Ul=101,Fl=102,Ol=103,Bl=104,zl=200,kl=201,Gl=202,Vl=203,lo=204,co=205,Hl=206,Wl=207,Xl=208,ql=209,Yl=210,Zl=211,Jl=212,$l=213,Kl=214,tr=0,er=1,nr=2,Si=3,ir=4,sr=5,rr=6,ar=7,ho=0,Ql=1,jl=2,fn=0,uo=1,fo=2,po=3,ms=4,mo=5,go=6,_o=7;var xo=300,si=301,Di=302,Ir=303,Pr=304,Mi=1e3,cn=1001,or=1002,_e=1003,tc=1004;var gs=1005;var Se=1006,Lr=1007;var rn=1008;var Ce=1009,vo=1010,yo=1011,Ni=1012,Dr=1013,ze=1014,an=1015,ke=1016,Nr=1017,Ur=1018,ri=1020,So=35902,Mo=35899,bo=1021,To=1022,Ge=1023,Tn=1026,wn=1027,Ao=1028,Fr=1029,Wn=1030,Or=1031;var Br=1033,_s=33776,xs=33777,vs=33778,ys=33779,zr=35840,kr=35841,Gr=35842,Vr=35843,Hr=36196,Wr=37492,Xr=37496,qr=37488,Yr=37489,Ss=37490,Zr=37491,Jr=37808,$r=37809,Kr=37810,Qr=37811,jr=37812,ta=37813,ea=37814,na=37815,ia=37816,sa=37817,ra=37818,aa=37819,oa=37820,la=37821,ca=36492,ha=36494,ua=36495,da=36283,fa=36284,Ms=36285,pa=36286;var Hi=2300,lr=2301,Qs=2302,$a=2303,Ka=2400,Qa=2401,ja=2402;var ec=3200;var ma=0,nc=1,Rn="",Le="srgb",Wi="srgb-linear",Xi="linear",Yt="srgb";var js=7680;var ic=519,sc=512,rc=513,ac=514,Eo=515,oc=516,lc=517,wo=518,Ro=519,cc=35044;var Co="300 es",Ye=2e3,bi=2001;function lh(i){for(let t=i.length-1;t>=0;--t)if(i[t]>=65535)return!0;return!1}function ch(i){return ArrayBuffer.isView(i)&&!(i instanceof DataView)}function qi(i){return document.createElementNS("http://www.w3.org/1999/xhtml",i)}function hc(){let i=qi("canvas");return i.style.display="block",i}var sl={},Ti=null;function Io(...i){let t="THREE."+i.shift();Ti?Ti("log",t,...i):console.log(t,...i)}function uc(i){let t=i[0];if(typeof t=="string"&&t.startsWith("TSL:")){let e=i[1];e&&e.isStackTrace?i[0]+=" "+e.getLocation():i[1]='Stack trace not available. Enable "THREE.Node.captureStackTrace" to capture stack traces.'}return i}function wt(...i){i=uc(i);let t="THREE."+i.shift();if(Ti)Ti("warn",t,...i);else{let e=i[0];e&&e.isStackTrace?console.warn(e.getError(t)):console.warn(t,...i)}}function Ct(...i){i=uc(i);let t="THREE."+i.shift();if(Ti)Ti("error",t,...i);else{let e=i[0];e&&e.isStackTrace?console.error(e.getError(t)):console.error(t,...i)}}function Vi(...i){let t=i.join(" ");t in sl||(sl[t]=!0,wt(...i))}function dc(i,t,e){return new Promise(function(n,s){function r(){switch(i.clientWaitSync(t,i.SYNC_FLUSH_COMMANDS_BIT,0)){case i.WAIT_FAILED:s();break;case i.TIMEOUT_EXPIRED:setTimeout(r,e);break;default:n()}}setTimeout(r,e)})}var fc={[tr]:tr,[nr]:rr,[ir]:ir,[Si]:sr,[er]:er,[rr]:nr,[ar]:ar,[sr]:Si},un=class{addEventListener(t,e){this._listeners===void 0&&(this._listeners={});let n=this._listeners;n[t]===void 0&&(n[t]=[]),n[t].indexOf(e)===-1&&n[t].push(e)}hasEventListener(t,e){let n=this._listeners;return n===void 0?!1:n[t]!==void 0&&n[t].indexOf(e)!==-1}removeEventListener(t,e){let n=this._listeners;if(n===void 0)return;let s=n[t];if(s!==void 0){let r=s.indexOf(e);r!==-1&&s.splice(r,1)}}dispatchEvent(t){let e=this._listeners;if(e===void 0)return;let n=e[t.type];if(n!==void 0){t.target=this;let s=n.slice(0);for(let r=0,a=s.length;r<a;r++)s[r].call(this,t);t.target=null}}},Ee=["00","01","02","03","04","05","06","07","08","09","0a","0b","0c","0d","0e","0f","10","11","12","13","14","15","16","17","18","19","1a","1b","1c","1d","1e","1f","20","21","22","23","24","25","26","27","28","29","2a","2b","2c","2d","2e","2f","30","31","32","33","34","35","36","37","38","39","3a","3b","3c","3d","3e","3f","40","41","42","43","44","45","46","47","48","49","4a","4b","4c","4d","4e","4f","50","51","52","53","54","55","56","57","58","59","5a","5b","5c","5d","5e","5f","60","61","62","63","64","65","66","67","68","69","6a","6b","6c","6d","6e","6f","70","71","72","73","74","75","76","77","78","79","7a","7b","7c","7d","7e","7f","80","81","82","83","84","85","86","87","88","89","8a","8b","8c","8d","8e","8f","90","91","92","93","94","95","96","97","98","99","9a","9b","9c","9d","9e","9f","a0","a1","a2","a3","a4","a5","a6","a7","a8","a9","aa","ab","ac","ad","ae","af","b0","b1","b2","b3","b4","b5","b6","b7","b8","b9","ba","bb","bc","bd","be","bf","c0","c1","c2","c3","c4","c5","c6","c7","c8","c9","ca","cb","cc","cd","ce","cf","d0","d1","d2","d3","d4","d5","d6","d7","d8","d9","da","db","dc","dd","de","df","e0","e1","e2","e3","e4","e5","e6","e7","e8","e9","ea","eb","ec","ed","ee","ef","f0","f1","f2","f3","f4","f5","f6","f7","f8","f9","fa","fb","fc","fd","fe","ff"];var Aa=Math.PI/180,cr=180/Math.PI;function bs(){let i=Math.random()*4294967295|0,t=Math.random()*4294967295|0,e=Math.random()*4294967295|0,n=Math.random()*4294967295|0;return(Ee[i&255]+Ee[i>>8&255]+Ee[i>>16&255]+Ee[i>>24&255]+"-"+Ee[t&255]+Ee[t>>8&255]+"-"+Ee[t>>16&15|64]+Ee[t>>24&255]+"-"+Ee[e&63|128]+Ee[e>>8&255]+"-"+Ee[e>>16&255]+Ee[e>>24&255]+Ee[n&255]+Ee[n>>8&255]+Ee[n>>16&255]+Ee[n>>24&255]).toLowerCase()}function kt(i,t,e){return Math.max(t,Math.min(e,i))}function hh(i,t){return(i%t+t)%t}function Ea(i,t,e){return(1-e)*i+e*t}function pc(i){return Math.pow(2,Math.floor(Math.log(i)/Math.LN2))}function Po(i){switch(i.constructor){case Uint32Array:return 4294967295;case Uint16Array:return 65535;case Uint8Array:case Uint8ClampedArray:return 255;case Int32Array:return 2147483647;case Int16Array:return 32767;case Int8Array:return 127;default:return}}function uh(i,t){if(t.constructor===Float32Array)return i;let e=Po(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.max(i/e,-1)}function dh(i,t){if(t.constructor===Float32Array)return i;let e=Po(t);if(e===void 0)throw new Error("THREE.MathUtils: Invalid component type.");return Math.round(i*e)}var zt=class{static{this.prototype.isVector2=!0}constructor(t=0,e=0){this.x=t,this.y=e}get width(){return this.x}set width(t){this.x=t}get height(){return this.y}set height(t){this.y=t}set(t,e){return this.x=t,this.y=e,this}setScalar(t){return this.x=t,this.y=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;default:throw new Error("THREE.Vector2: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;default:throw new Error("THREE.Vector2: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y)}copy(t){return this.x=t.x,this.y=t.y,this}add(t){return this.x+=t.x,this.y+=t.y,this}addScalar(t){return this.x+=t,this.y+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this}subScalar(t){return this.x-=t,this.y-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this}multiply(t){return this.x*=t.x,this.y*=t.y,this}multiplyScalar(t){return this.x*=t,this.y*=t,this}divide(t){return this.x/=t.x,this.y/=t.y,this}divideScalar(t){return this.multiplyScalar(1/t)}applyMatrix3(t){let e=this.x,n=this.y,s=t.elements;return this.x=s[0]*e+s[3]*n+s[6],this.y=s[1]*e+s[4]*n+s[7],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this}clamp(t,e){return this.x=kt(this.x,t.x,e.x),this.y=kt(this.y,t.y,e.y),this}clampScalar(t,e){return this.x=kt(this.x,t,e),this.y=kt(this.y,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this}negate(){return this.x=-this.x,this.y=-this.y,this}dot(t){return this.x*t.x+this.y*t.y}cross(t){return this.x*t.y-this.y*t.x}lengthSq(){return this.x*this.x+this.y*this.y}length(){return Math.sqrt(this.x*this.x+this.y*this.y)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)}normalize(){return this.divideScalar(this.length()||1)}angle(){return Math.atan2(-this.y,-this.x)+Math.PI}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y;return e*e+n*n}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this}equals(t){return t.x===this.x&&t.y===this.y}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this}rotateAround(t,e){let n=Math.cos(e),s=Math.sin(e),r=this.x-t.x,a=this.y-t.y;return this.x=r*n-a*s+t.x,this.y=r*s+a*n+t.y,this}random(){return this.x=Math.random(),this.y=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y}},dn=class{constructor(t=0,e=0,n=0,s=1){this.isQuaternion=!0,this._x=t,this._y=e,this._z=n,this._w=s}static slerpFlat(t,e,n,s,r,a,o){let c=n[s+0],l=n[s+1],h=n[s+2],p=n[s+3],u=r[a+0],d=r[a+1],_=r[a+2],y=r[a+3];if(p!==y||c!==u||l!==d||h!==_){let m=c*u+l*d+h*_+p*y;m<0&&(u=-u,d=-d,_=-_,y=-y,m=-m);let f=1-o;if(m<.9995){let S=Math.acos(m),R=Math.sin(S);f=Math.sin(f*S)/R,o=Math.sin(o*S)/R,c=c*f+u*o,l=l*f+d*o,h=h*f+_*o,p=p*f+y*o}else{c=c*f+u*o,l=l*f+d*o,h=h*f+_*o,p=p*f+y*o;let S=1/Math.sqrt(c*c+l*l+h*h+p*p);c*=S,l*=S,h*=S,p*=S}}t[e]=c,t[e+1]=l,t[e+2]=h,t[e+3]=p}static multiplyQuaternionsFlat(t,e,n,s,r,a){let o=n[s],c=n[s+1],l=n[s+2],h=n[s+3],p=r[a],u=r[a+1],d=r[a+2],_=r[a+3];return t[e]=o*_+h*p+c*d-l*u,t[e+1]=c*_+h*u+l*p-o*d,t[e+2]=l*_+h*d+o*u-c*p,t[e+3]=h*_-o*p-c*u-l*d,t}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get w(){return this._w}set w(t){this._w=t,this._onChangeCallback()}set(t,e,n,s){return this._x=t,this._y=e,this._z=n,this._w=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._w)}copy(t){return this._x=t.x,this._y=t.y,this._z=t.z,this._w=t.w,this._onChangeCallback(),this}setFromEuler(t,e=!0){let n=t._x,s=t._y,r=t._z,a=t._order,o=Math.cos,c=Math.sin,l=o(n/2),h=o(s/2),p=o(r/2),u=c(n/2),d=c(s/2),_=c(r/2);switch(a){case"XYZ":this._x=u*h*p+l*d*_,this._y=l*d*p-u*h*_,this._z=l*h*_+u*d*p,this._w=l*h*p-u*d*_;break;case"YXZ":this._x=u*h*p+l*d*_,this._y=l*d*p-u*h*_,this._z=l*h*_-u*d*p,this._w=l*h*p+u*d*_;break;case"ZXY":this._x=u*h*p-l*d*_,this._y=l*d*p+u*h*_,this._z=l*h*_+u*d*p,this._w=l*h*p-u*d*_;break;case"ZYX":this._x=u*h*p-l*d*_,this._y=l*d*p+u*h*_,this._z=l*h*_-u*d*p,this._w=l*h*p+u*d*_;break;case"YZX":this._x=u*h*p+l*d*_,this._y=l*d*p+u*h*_,this._z=l*h*_-u*d*p,this._w=l*h*p-u*d*_;break;case"XZY":this._x=u*h*p-l*d*_,this._y=l*d*p-u*h*_,this._z=l*h*_+u*d*p,this._w=l*h*p+u*d*_;break;default:wt("Quaternion: .setFromEuler() encountered an unknown order: "+a)}return e===!0&&this._onChangeCallback(),this}setFromAxisAngle(t,e){let n=e/2,s=Math.sin(n);return this._x=t.x*s,this._y=t.y*s,this._z=t.z*s,this._w=Math.cos(n),this._onChangeCallback(),this}setFromRotationMatrix(t){let e=t.elements,n=e[0],s=e[4],r=e[8],a=e[1],o=e[5],c=e[9],l=e[2],h=e[6],p=e[10],u=n+o+p;if(u>0){let d=.5/Math.sqrt(u+1);this._w=.25/d,this._x=(h-c)*d,this._y=(r-l)*d,this._z=(a-s)*d}else if(n>o&&n>p){let d=2*Math.sqrt(1+n-o-p);this._w=(h-c)/d,this._x=.25*d,this._y=(s+a)/d,this._z=(r+l)/d}else if(o>p){let d=2*Math.sqrt(1+o-n-p);this._w=(r-l)/d,this._x=(s+a)/d,this._y=.25*d,this._z=(c+h)/d}else{let d=2*Math.sqrt(1+p-n-o);this._w=(a-s)/d,this._x=(r+l)/d,this._y=(c+h)/d,this._z=.25*d}return this._onChangeCallback(),this}setFromUnitVectors(t,e){let n=t.dot(e)+1;return n<1e-8?(n=0,Math.abs(t.x)>Math.abs(t.z)?(this._x=-t.y,this._y=t.x,this._z=0,this._w=n):(this._x=0,this._y=-t.z,this._z=t.y,this._w=n)):(this._x=t.y*e.z-t.z*e.y,this._y=t.z*e.x-t.x*e.z,this._z=t.x*e.y-t.y*e.x,this._w=n),this.normalize()}angleTo(t){return 2*Math.acos(Math.abs(kt(this.dot(t),-1,1)))}rotateTowards(t,e){let n=this.angleTo(t);if(n===0)return this;let s=Math.min(1,e/n);return this.slerp(t,s),this}identity(){return this.set(0,0,0,1)}invert(){return this.conjugate()}conjugate(){return this._x*=-1,this._y*=-1,this._z*=-1,this._onChangeCallback(),this}dot(t){return this._x*t._x+this._y*t._y+this._z*t._z+this._w*t._w}lengthSq(){return this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w}length(){return Math.sqrt(this._x*this._x+this._y*this._y+this._z*this._z+this._w*this._w)}normalize(){let t=this.length();return t===0?(this._x=0,this._y=0,this._z=0,this._w=1):(t=1/t,this._x=this._x*t,this._y=this._y*t,this._z=this._z*t,this._w=this._w*t),this._onChangeCallback(),this}multiply(t){return this.multiplyQuaternions(this,t)}premultiply(t){return this.multiplyQuaternions(t,this)}multiplyQuaternions(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=e._x,c=e._y,l=e._z,h=e._w;return this._x=n*h+a*o+s*l-r*c,this._y=s*h+a*c+r*o-n*l,this._z=r*h+a*l+n*c-s*o,this._w=a*h-n*o-s*c-r*l,this._onChangeCallback(),this}slerp(t,e){let n=t._x,s=t._y,r=t._z,a=t._w,o=this.dot(t);o<0&&(n=-n,s=-s,r=-r,a=-a,o=-o);let c=1-e;if(o<.9995){let l=Math.acos(o),h=Math.sin(l);c=Math.sin(c*l)/h,e=Math.sin(e*l)/h,this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this._onChangeCallback()}else this._x=this._x*c+n*e,this._y=this._y*c+s*e,this._z=this._z*c+r*e,this._w=this._w*c+a*e,this.normalize();return this}slerpQuaternions(t,e,n){return this.copy(t).slerp(e,n)}random(){let t=2*Math.PI*Math.random(),e=2*Math.PI*Math.random(),n=Math.random(),s=Math.sqrt(1-n),r=Math.sqrt(n);return this.set(s*Math.sin(t),s*Math.cos(t),r*Math.sin(e),r*Math.cos(e))}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._w===this._w}fromArray(t,e=0){return this._x=t[e],this._y=t[e+1],this._z=t[e+2],this._w=t[e+3],this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._w,t}fromBufferAttribute(t,e){return this._x=t.getX(e),this._y=t.getY(e),this._z=t.getZ(e),this._w=t.getW(e),this._onChangeCallback(),this}toJSON(){return this.toArray()}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._w}},O=class{static{this.prototype.isVector3=!0}constructor(t=0,e=0,n=0){this.x=t,this.y=e,this.z=n}set(t,e,n){return n===void 0&&(n=this.z),this.x=t,this.y=e,this.z=n,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;default:throw new Error("THREE.Vector3: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;default:throw new Error("THREE.Vector3: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this}multiplyVectors(t,e){return this.x=t.x*e.x,this.y=t.y*e.y,this.z=t.z*e.z,this}applyEuler(t){return this.applyQuaternion(rl.setFromEuler(t))}applyAxisAngle(t,e){return this.applyQuaternion(rl.setFromAxisAngle(t,e))}applyMatrix3(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[3]*n+r[6]*s,this.y=r[1]*e+r[4]*n+r[7]*s,this.z=r[2]*e+r[5]*n+r[8]*s,this}applyNormalMatrix(t){return this.applyMatrix3(t).normalize()}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=t.elements,a=1/(r[3]*e+r[7]*n+r[11]*s+r[15]);return this.x=(r[0]*e+r[4]*n+r[8]*s+r[12])*a,this.y=(r[1]*e+r[5]*n+r[9]*s+r[13])*a,this.z=(r[2]*e+r[6]*n+r[10]*s+r[14])*a,this}applyQuaternion(t){let e=this.x,n=this.y,s=this.z,r=t.x,a=t.y,o=t.z,c=t.w,l=2*(a*s-o*n),h=2*(o*e-r*s),p=2*(r*n-a*e);return this.x=e+c*l+a*p-o*h,this.y=n+c*h+o*l-r*p,this.z=s+c*p+r*h-a*l,this}project(t){return this.applyMatrix4(t.matrixWorldInverse).applyMatrix4(t.projectionMatrix)}unproject(t){return this.applyMatrix4(t.projectionMatrixInverse).applyMatrix4(t.matrixWorld)}transformDirection(t){let e=this.x,n=this.y,s=this.z,r=t.elements;return this.x=r[0]*e+r[4]*n+r[8]*s,this.y=r[1]*e+r[5]*n+r[9]*s,this.z=r[2]*e+r[6]*n+r[10]*s,this.normalize()}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this}divideScalar(t){return this.multiplyScalar(1/t)}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this}clamp(t,e){return this.x=kt(this.x,t.x,e.x),this.y=kt(this.y,t.y,e.y),this.z=kt(this.z,t.z,e.z),this}clampScalar(t,e){return this.x=kt(this.x,t,e),this.y=kt(this.y,t,e),this.z=kt(this.z,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this}cross(t){return this.crossVectors(this,t)}crossVectors(t,e){let n=t.x,s=t.y,r=t.z,a=e.x,o=e.y,c=e.z;return this.x=s*c-r*o,this.y=r*a-n*c,this.z=n*o-s*a,this}projectOnVector(t){let e=t.lengthSq();if(e===0)return this.set(0,0,0);let n=t.dot(this)/e;return this.copy(t).multiplyScalar(n)}projectOnPlane(t){return wa.copy(this).projectOnVector(t),this.sub(wa)}reflect(t){return this.sub(wa.copy(t).multiplyScalar(2*this.dot(t)))}angleTo(t){let e=Math.sqrt(this.lengthSq()*t.lengthSq());if(e===0)return Math.PI/2;let n=this.dot(t)/e;return Math.acos(kt(n,-1,1))}distanceTo(t){return Math.sqrt(this.distanceToSquared(t))}distanceToSquared(t){let e=this.x-t.x,n=this.y-t.y,s=this.z-t.z;return e*e+n*n+s*s}manhattanDistanceTo(t){return Math.abs(this.x-t.x)+Math.abs(this.y-t.y)+Math.abs(this.z-t.z)}setFromSpherical(t){return this.setFromSphericalCoords(t.radius,t.phi,t.theta)}setFromSphericalCoords(t,e,n){let s=Math.sin(e)*t;return this.x=s*Math.sin(n),this.y=Math.cos(e)*t,this.z=s*Math.cos(n),this}setFromCylindrical(t){return this.setFromCylindricalCoords(t.radius,t.theta,t.y)}setFromCylindricalCoords(t,e,n){return this.x=t*Math.sin(e),this.y=n,this.z=t*Math.cos(e),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this}setFromMatrixScale(t){let e=this.setFromMatrixColumn(t,0).length(),n=this.setFromMatrixColumn(t,1).length(),s=this.setFromMatrixColumn(t,2).length();return this.x=e,this.y=n,this.z=s,this}setFromMatrixColumn(t,e){return this.fromArray(t.elements,e*4)}setFromMatrix3Column(t,e){return this.fromArray(t.elements,e*3)}setFromEuler(t){return this.x=t._x,this.y=t._y,this.z=t._z,this}setFromColor(t){return this.x=t.r,this.y=t.g,this.z=t.b,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this}randomDirection(){let t=Math.random()*Math.PI*2,e=Math.random()*2-1,n=Math.sqrt(1-e*e);return this.x=n*Math.cos(t),this.y=e,this.z=n*Math.sin(t),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z}},wa=new O,rl=new dn,It=class{static{this.prototype.isMatrix3=!0}constructor(t,e,n,s,r,a,o,c,l){this.elements=[1,0,0,0,1,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l)}set(t,e,n,s,r,a,o,c,l){let h=this.elements;return h[0]=t,h[1]=s,h[2]=o,h[3]=e,h[4]=r,h[5]=c,h[6]=n,h[7]=a,h[8]=l,this}identity(){return this.set(1,0,0,0,1,0,0,0,1),this}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],this}extractBasis(t,e,n){return t.setFromMatrix3Column(this,0),e.setFromMatrix3Column(this,1),n.setFromMatrix3Column(this,2),this}setFromMatrix4(t){let e=t.elements;return this.set(e[0],e[4],e[8],e[1],e[5],e[9],e[2],e[6],e[10]),this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[3],c=n[6],l=n[1],h=n[4],p=n[7],u=n[2],d=n[5],_=n[8],y=s[0],m=s[3],f=s[6],S=s[1],R=s[4],T=s[7],E=s[2],A=s[5],g=s[8];return r[0]=a*y+o*S+c*E,r[3]=a*m+o*R+c*A,r[6]=a*f+o*T+c*g,r[1]=l*y+h*S+p*E,r[4]=l*m+h*R+p*A,r[7]=l*f+h*T+p*g,r[2]=u*y+d*S+_*E,r[5]=u*m+d*R+_*A,r[8]=u*f+d*T+_*g,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[3]*=t,e[6]*=t,e[1]*=t,e[4]*=t,e[7]*=t,e[2]*=t,e[5]*=t,e[8]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8];return e*a*h-e*o*l-n*r*h+n*o*c+s*r*l-s*a*c}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],p=h*a-o*l,u=o*c-h*r,d=l*r-a*c,_=e*p+n*u+s*d;if(_===0)return this.set(0,0,0,0,0,0,0,0,0);let y=1/_;return t[0]=p*y,t[1]=(s*l-h*n)*y,t[2]=(o*n-s*a)*y,t[3]=u*y,t[4]=(h*e-s*c)*y,t[5]=(s*r-o*e)*y,t[6]=d*y,t[7]=(n*c-l*e)*y,t[8]=(a*e-n*r)*y,this}transpose(){let t,e=this.elements;return t=e[1],e[1]=e[3],e[3]=t,t=e[2],e[2]=e[6],e[6]=t,t=e[5],e[5]=e[7],e[7]=t,this}getNormalMatrix(t){return this.setFromMatrix4(t).invert().transpose()}transposeIntoArray(t){let e=this.elements;return t[0]=e[0],t[1]=e[3],t[2]=e[6],t[3]=e[1],t[4]=e[4],t[5]=e[7],t[6]=e[2],t[7]=e[5],t[8]=e[8],this}setUvTransform(t,e,n,s,r,a,o){let c=Math.cos(r),l=Math.sin(r);return this.set(n*c,n*l,-n*(c*a+l*o)+a+t,-s*l,s*c,-s*(-l*a+c*o)+o+e,0,0,1),this}scale(t,e){return Vi("Matrix3: .scale() is deprecated. Use .makeScale() instead."),this.premultiply(Ra.makeScale(t,e)),this}rotate(t){return Vi("Matrix3: .rotate() is deprecated. Use .makeRotation() instead."),this.premultiply(Ra.makeRotation(-t)),this}translate(t,e){return Vi("Matrix3: .translate() is deprecated. Use .makeTranslation() instead."),this.premultiply(Ra.makeTranslation(t,e)),this}makeTranslation(t,e){return t.isVector2?this.set(1,0,t.x,0,1,t.y,0,0,1):this.set(1,0,t,0,1,e,0,0,1),this}makeRotation(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,n,e,0,0,0,1),this}makeScale(t,e){return this.set(t,0,0,0,e,0,0,0,1),this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<9;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<9;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t}clone(){return new this.constructor().fromArray(this.elements)}},Ra=new It,al=new It().set(.4123908,.3575843,.1804808,.212639,.7151687,.0721923,.0193308,.1191948,.9505322),ol=new It().set(3.2409699,-1.5373832,-.4986108,-.9692436,1.8759675,.0415551,.0556301,-.203977,1.0569715);function fh(){let i={enabled:!0,workingColorSpace:Wi,spaces:{},convert:function(s,r,a){return this.enabled===!1||r===a||!r||!a||(this.spaces[r].transfer===Yt&&(s.r=bn(s.r),s.g=bn(s.g),s.b=bn(s.b)),this.spaces[r].primaries!==this.spaces[a].primaries&&(s.applyMatrix3(this.spaces[r].toXYZ),s.applyMatrix3(this.spaces[a].fromXYZ)),this.spaces[a].transfer===Yt&&(s.r=yi(s.r),s.g=yi(s.g),s.b=yi(s.b))),s},workingToColorSpace:function(s,r){return this.convert(s,this.workingColorSpace,r)},colorSpaceToWorking:function(s,r){return this.convert(s,r,this.workingColorSpace)},getPrimaries:function(s){return this.spaces[s].primaries},getTransfer:function(s){return s===Rn?Xi:this.spaces[s].transfer},getToneMappingMode:function(s){return this.spaces[s].outputColorSpaceConfig.toneMappingMode||"standard"},getLuminanceCoefficients:function(s,r=this.workingColorSpace){return s.fromArray(this.spaces[r].luminanceCoefficients)},define:function(s){Object.assign(this.spaces,s)},_getMatrix:function(s,r,a){return s.copy(this.spaces[a].fromXYZ).multiply(this.spaces[r].toXYZ)},_getDrawingBufferColorSpace:function(s){return this.spaces[s].outputColorSpaceConfig.drawingBufferColorSpace},_getUnpackColorSpace:function(s=this.workingColorSpace){return this.spaces[s].workingColorSpaceConfig.unpackColorSpace}},t=[.64,.33,.3,.6,.15,.06],e=[.2126,.7152,.0722],n=[.3127,.329];return i.define({[Wi]:{primaries:t,whitePoint:n,transfer:Xi,toXYZ:al,fromXYZ:ol,luminanceCoefficients:e,workingColorSpaceConfig:{unpackColorSpace:Le},outputColorSpaceConfig:{drawingBufferColorSpace:Le}},[Le]:{primaries:t,whitePoint:n,transfer:Yt,toXYZ:al,fromXYZ:ol,luminanceCoefficients:e,outputColorSpaceConfig:{drawingBufferColorSpace:Le}}}),i}var Wt=fh();function bn(i){return i<.04045?i*.0773993808:Math.pow(i*.9478672986+.0521327014,2.4)}function yi(i){return i<.0031308?i*12.92:1.055*Math.pow(i,.41666)-.055}var oi,hr=class{static getDataURL(t,e="image/png"){if(/^data:/i.test(t.src)||typeof HTMLCanvasElement>"u")return t.src;let n;if(t instanceof HTMLCanvasElement)n=t;else{oi===void 0&&(oi=qi("canvas")),oi.width=t.width,oi.height=t.height;let s=oi.getContext("2d");t instanceof ImageData?s.putImageData(t,0,0):s.drawImage(t,0,0,t.width,t.height),n=oi}return n.toDataURL(e)}static sRGBToLinear(t){if(typeof HTMLImageElement<"u"&&t instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&t instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&t instanceof ImageBitmap){let e=qi("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");n.drawImage(t,0,0,t.width,t.height);let s=n.getImageData(0,0,t.width,t.height),r=s.data;for(let a=0;a<r.length;a++)r[a]=bn(r[a]/255)*255;return n.putImageData(s,0,0),e}else if(t.data){let e=t.data.slice(0);for(let n=0;n<e.length;n++)e instanceof Uint8Array||e instanceof Uint8ClampedArray?e[n]=Math.floor(bn(e[n]/255)*255):e[n]=bn(e[n]);return{data:e,width:t.width,height:t.height}}else return wt("ImageUtils.sRGBToLinear(): Unsupported image type. No color space conversion applied."),t}},ph=0,Ai=class{constructor(t=null){this.isTextureSource=!0,Object.defineProperty(this,"id",{value:ph++}),this.uuid=bs(),this.data=t,this.dataReady=!0,this.version=0}getSize(t){let e=this.data;return typeof HTMLVideoElement<"u"&&e instanceof HTMLVideoElement?t.set(e.videoWidth,e.videoHeight,0):typeof VideoFrame<"u"&&e instanceof VideoFrame?t.set(e.displayWidth,e.displayHeight,0):e!==null?t.set(e.width||0,e.height||0,e.depth||0):t.set(0,0,0),t}set needsUpdate(t){t===!0&&this.version++}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.images[this.uuid]!==void 0)return t.images[this.uuid];let n={uuid:this.uuid,url:""},s=this.data;if(s!==null){let r;if(Array.isArray(s)){r=[];for(let a=0,o=s.length;a<o;a++)s[a].isDataTexture?r.push(Ca(s[a].image)):r.push(Ca(s[a]))}else r=Ca(s);n.url=r}return e||(t.images[this.uuid]=n),n}};function Ca(i){return typeof HTMLImageElement<"u"&&i instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&i instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&i instanceof ImageBitmap?hr.getDataURL(i):i.data?{data:Array.from(i.data),width:i.width,height:i.height,type:i.data.constructor.name}:(wt("Texture: Unable to serialize Texture."),{})}var mh=0,Ia=new O,De=class i extends un{constructor(t=i.DEFAULT_IMAGE,e=i.DEFAULT_MAPPING,n=cn,s=cn,r=Se,a=rn,o=Ge,c=Ce,l=i.DEFAULT_ANISOTROPY,h=Rn){super(),this.isTexture=!0,Object.defineProperty(this,"id",{value:mh++}),this.uuid=bs(),this.name="",this.source=new Ai(t),this.mipmaps=[],this.mapping=e,this.channel=0,this.wrapS=n,this.wrapT=s,this.magFilter=r,this.minFilter=a,this.anisotropy=l,this.format=o,this.internalFormat=null,this.type=c,this.offset=new zt(0,0),this.repeat=new zt(1,1),this.center=new zt(0,0),this.rotation=0,this.matrixAutoUpdate=!0,this.matrix=new It,this.generateMipmaps=!0,this.mipmapsAutoUpdate=!0,this.premultiplyAlpha=!1,this.flipY=!0,this.unpackAlignment=4,this.colorSpace=h,this.userData={},this.updateRanges=[],this.version=0,this.onUpdate=null,this.renderTarget=null,this.isRenderTargetTexture=!1,this.isArrayTexture=!!(t&&t.depth&&t.depth>1),this.pmremVersion=0,this.isPMREMTexture=!1,this.normalized=!1}get width(){return this.source.getSize(Ia).x}get height(){return this.source.getSize(Ia).y}get depth(){return this.source.getSize(Ia).z}get image(){return this.source.data}set image(t){this.source.data=t}updateMatrix(){this.matrix.setUvTransform(this.offset.x,this.offset.y,this.repeat.x,this.repeat.y,this.rotation,this.center.x,this.center.y)}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}clone(){return new this.constructor().copy(this)}copy(t){return this.name=t.name,this.source=t.source,this.mipmaps=t.mipmaps.slice(0),this.mapping=t.mapping,this.channel=t.channel,this.wrapS=t.wrapS,this.wrapT=t.wrapT,this.magFilter=t.magFilter,this.minFilter=t.minFilter,this.anisotropy=t.anisotropy,this.format=t.format,this.internalFormat=t.internalFormat,this.type=t.type,this.normalized=t.normalized,this.offset.copy(t.offset),this.repeat.copy(t.repeat),this.center.copy(t.center),this.rotation=t.rotation,this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrix.copy(t.matrix),this.generateMipmaps=t.generateMipmaps,this.mipmapsAutoUpdate=t.mipmapsAutoUpdate,this.premultiplyAlpha=t.premultiplyAlpha,this.flipY=t.flipY,this.unpackAlignment=t.unpackAlignment,this.colorSpace=t.colorSpace,this.renderTarget=t.renderTarget,this.isRenderTargetTexture=t.isRenderTargetTexture,this.isPMREMTexture=t.isPMREMTexture,this.isArrayTexture=t.isArrayTexture,this.userData=JSON.parse(JSON.stringify(t.userData)),this.needsUpdate=!0,this}setValues(t){for(let e in t){let n=t[e];if(n===void 0){wt(`Texture.setValues(): parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){wt(`Texture.setValues(): property '${e}' does not exist.`);continue}s&&n&&s.isVector2&&n.isVector2||s&&n&&s.isVector3&&n.isVector3||s&&n&&s.isMatrix3&&n.isMatrix3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";if(!e&&t.textures[this.uuid]!==void 0)return t.textures[this.uuid];let n={metadata:{version:4.7,type:"Texture",generator:"Texture.toJSON"},uuid:this.uuid,name:this.name,image:this.source.toJSON(t).uuid,mapping:this.mapping,channel:this.channel,repeat:[this.repeat.x,this.repeat.y],offset:[this.offset.x,this.offset.y],center:[this.center.x,this.center.y],rotation:this.rotation,wrap:[this.wrapS,this.wrapT],format:this.format,internalFormat:this.internalFormat,type:this.type,normalized:this.normalized,colorSpace:this.colorSpace,minFilter:this.minFilter,magFilter:this.magFilter,anisotropy:this.anisotropy,flipY:this.flipY,generateMipmaps:this.generateMipmaps,mipmapsAutoUpdate:this.mipmapsAutoUpdate,premultiplyAlpha:this.premultiplyAlpha,unpackAlignment:this.unpackAlignment};return Object.keys(this.userData).length>0&&(n.userData=this.userData),e||(t.textures[this.uuid]=n),n}dispose(){this.dispatchEvent({type:"dispose"})}transformUv(t){if(this.mapping!==xo)return t;if(t.applyMatrix3(this.matrix),t.x<0||t.x>1)switch(this.wrapS){case Mi:t.x=t.x-Math.floor(t.x);break;case cn:t.x=t.x<0?0:1;break;case or:Math.abs(Math.floor(t.x)%2)===1?t.x=Math.ceil(t.x)-t.x:t.x=t.x-Math.floor(t.x);break}if(t.y<0||t.y>1)switch(this.wrapT){case Mi:t.y=t.y-Math.floor(t.y);break;case cn:t.y=t.y<0?0:1;break;case or:Math.abs(Math.floor(t.y)%2)===1?t.y=Math.ceil(t.y)-t.y:t.y=t.y-Math.floor(t.y);break}return this.flipY&&(t.y=1-t.y),t}set needsUpdate(t){t===!0&&(this.version++,this.source.needsUpdate=!0)}set needsPMREMUpdate(t){t===!0&&this.pmremVersion++}};De.DEFAULT_IMAGE=null;De.DEFAULT_MAPPING=xo;De.DEFAULT_ANISOTROPY=1;var ie=class{static{this.prototype.isVector4=!0}constructor(t=0,e=0,n=0,s=1){this.x=t,this.y=e,this.z=n,this.w=s}get width(){return this.z}set width(t){this.z=t}get height(){return this.w}set height(t){this.w=t}set(t,e,n,s){return this.x=t,this.y=e,this.z=n,this.w=s,this}setScalar(t){return this.x=t,this.y=t,this.z=t,this.w=t,this}setX(t){return this.x=t,this}setY(t){return this.y=t,this}setZ(t){return this.z=t,this}setW(t){return this.w=t,this}setComponent(t,e){switch(t){case 0:this.x=e;break;case 1:this.y=e;break;case 2:this.z=e;break;case 3:this.w=e;break;default:throw new Error("THREE.Vector4: index is out of range: "+t)}return this}getComponent(t){switch(t){case 0:return this.x;case 1:return this.y;case 2:return this.z;case 3:return this.w;default:throw new Error("THREE.Vector4: index is out of range: "+t)}}clone(){return new this.constructor(this.x,this.y,this.z,this.w)}copy(t){return this.x=t.x,this.y=t.y,this.z=t.z,this.w=t.w!==void 0?t.w:1,this}add(t){return this.x+=t.x,this.y+=t.y,this.z+=t.z,this.w+=t.w,this}addScalar(t){return this.x+=t,this.y+=t,this.z+=t,this.w+=t,this}addVectors(t,e){return this.x=t.x+e.x,this.y=t.y+e.y,this.z=t.z+e.z,this.w=t.w+e.w,this}addScaledVector(t,e){return this.x+=t.x*e,this.y+=t.y*e,this.z+=t.z*e,this.w+=t.w*e,this}sub(t){return this.x-=t.x,this.y-=t.y,this.z-=t.z,this.w-=t.w,this}subScalar(t){return this.x-=t,this.y-=t,this.z-=t,this.w-=t,this}subVectors(t,e){return this.x=t.x-e.x,this.y=t.y-e.y,this.z=t.z-e.z,this.w=t.w-e.w,this}multiply(t){return this.x*=t.x,this.y*=t.y,this.z*=t.z,this.w*=t.w,this}multiplyScalar(t){return this.x*=t,this.y*=t,this.z*=t,this.w*=t,this}applyMatrix4(t){let e=this.x,n=this.y,s=this.z,r=this.w,a=t.elements;return this.x=a[0]*e+a[4]*n+a[8]*s+a[12]*r,this.y=a[1]*e+a[5]*n+a[9]*s+a[13]*r,this.z=a[2]*e+a[6]*n+a[10]*s+a[14]*r,this.w=a[3]*e+a[7]*n+a[11]*s+a[15]*r,this}divide(t){return this.x/=t.x,this.y/=t.y,this.z/=t.z,this.w/=t.w,this}divideScalar(t){return this.multiplyScalar(1/t)}setAxisAngleFromQuaternion(t){this.w=2*Math.acos(t.w);let e=Math.sqrt(1-t.w*t.w);return e<1e-4?(this.x=1,this.y=0,this.z=0):(this.x=t.x/e,this.y=t.y/e,this.z=t.z/e),this}setAxisAngleFromRotationMatrix(t){let e,n,s,r,c=t.elements,l=c[0],h=c[4],p=c[8],u=c[1],d=c[5],_=c[9],y=c[2],m=c[6],f=c[10];if(Math.abs(h-u)<.01&&Math.abs(p-y)<.01&&Math.abs(_-m)<.01){if(Math.abs(h+u)<.1&&Math.abs(p+y)<.1&&Math.abs(_+m)<.1&&Math.abs(l+d+f-3)<.1)return this.set(1,0,0,0),this;e=Math.PI;let R=(l+1)/2,T=(d+1)/2,E=(f+1)/2,A=(h+u)/4,g=(p+y)/4,M=(_+m)/4;return R>T&&R>E?R<.01?(n=0,s=.707106781,r=.707106781):(n=Math.sqrt(R),s=A/n,r=g/n):T>E?T<.01?(n=.707106781,s=0,r=.707106781):(s=Math.sqrt(T),n=A/s,r=M/s):E<.01?(n=.707106781,s=.707106781,r=0):(r=Math.sqrt(E),n=g/r,s=M/r),this.set(n,s,r,e),this}let S=Math.sqrt((m-_)*(m-_)+(p-y)*(p-y)+(u-h)*(u-h));return Math.abs(S)<.001&&(S=1),this.x=(m-_)/S,this.y=(p-y)/S,this.z=(u-h)/S,this.w=Math.acos((l+d+f-1)/2),this}setFromMatrixPosition(t){let e=t.elements;return this.x=e[12],this.y=e[13],this.z=e[14],this.w=e[15],this}min(t){return this.x=Math.min(this.x,t.x),this.y=Math.min(this.y,t.y),this.z=Math.min(this.z,t.z),this.w=Math.min(this.w,t.w),this}max(t){return this.x=Math.max(this.x,t.x),this.y=Math.max(this.y,t.y),this.z=Math.max(this.z,t.z),this.w=Math.max(this.w,t.w),this}clamp(t,e){return this.x=kt(this.x,t.x,e.x),this.y=kt(this.y,t.y,e.y),this.z=kt(this.z,t.z,e.z),this.w=kt(this.w,t.w,e.w),this}clampScalar(t,e){return this.x=kt(this.x,t,e),this.y=kt(this.y,t,e),this.z=kt(this.z,t,e),this.w=kt(this.w,t,e),this}clampLength(t,e){let n=this.length();return this.divideScalar(n||1).multiplyScalar(kt(n,t,e))}floor(){return this.x=Math.floor(this.x),this.y=Math.floor(this.y),this.z=Math.floor(this.z),this.w=Math.floor(this.w),this}ceil(){return this.x=Math.ceil(this.x),this.y=Math.ceil(this.y),this.z=Math.ceil(this.z),this.w=Math.ceil(this.w),this}round(){return this.x=Math.round(this.x),this.y=Math.round(this.y),this.z=Math.round(this.z),this.w=Math.round(this.w),this}roundToZero(){return this.x=Math.trunc(this.x),this.y=Math.trunc(this.y),this.z=Math.trunc(this.z),this.w=Math.trunc(this.w),this}negate(){return this.x=-this.x,this.y=-this.y,this.z=-this.z,this.w=-this.w,this}dot(t){return this.x*t.x+this.y*t.y+this.z*t.z+this.w*t.w}lengthSq(){return this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w}length(){return Math.sqrt(this.x*this.x+this.y*this.y+this.z*this.z+this.w*this.w)}manhattanLength(){return Math.abs(this.x)+Math.abs(this.y)+Math.abs(this.z)+Math.abs(this.w)}normalize(){return this.divideScalar(this.length()||1)}setLength(t){return this.normalize().multiplyScalar(t)}lerp(t,e){return this.x+=(t.x-this.x)*e,this.y+=(t.y-this.y)*e,this.z+=(t.z-this.z)*e,this.w+=(t.w-this.w)*e,this}lerpVectors(t,e,n){return this.x=t.x+(e.x-t.x)*n,this.y=t.y+(e.y-t.y)*n,this.z=t.z+(e.z-t.z)*n,this.w=t.w+(e.w-t.w)*n,this}equals(t){return t.x===this.x&&t.y===this.y&&t.z===this.z&&t.w===this.w}fromArray(t,e=0){return this.x=t[e],this.y=t[e+1],this.z=t[e+2],this.w=t[e+3],this}toArray(t=[],e=0){return t[e]=this.x,t[e+1]=this.y,t[e+2]=this.z,t[e+3]=this.w,t}fromBufferAttribute(t,e){return this.x=t.getX(e),this.y=t.getY(e),this.z=t.getZ(e),this.w=t.getW(e),this}random(){return this.x=Math.random(),this.y=Math.random(),this.z=Math.random(),this.w=Math.random(),this}*[Symbol.iterator](){yield this.x,yield this.y,yield this.z,yield this.w}},ur=class extends un{constructor(t=1,e=1,n={}){super(),n=Object.assign({generateMipmaps:!1,internalFormat:null,minFilter:Se,depthBuffer:!0,stencilBuffer:!1,resolveColorBuffer:!0,resolveDepthBuffer:!0,resolveStencilBuffer:!0,storeMultisampledColorBuffer:!0,storeMultisampledDepthBuffer:!0,storeMultisampledStencilBuffer:!0,depthTexture:null,samples:0,count:1,depth:1,multiview:!1,useArrayDepthTexture:!1},n),this.isRenderTarget=!0,this.width=t,this.height=e,this.depth=n.depth,this.scissor=new ie(0,0,t,e),this.scissorTest=!1,this.viewport=new ie(0,0,t,e),this.textures=[];let s=n.count;for(let r=0;r<s;r++)this.textures[r]=new De({width:t,height:e,depth:n.depth}),this.textures[r].isRenderTargetTexture=!0,this.textures[r].renderTarget=this;this._setTextureOptions(n),this.depthBuffer=n.depthBuffer,this.stencilBuffer=n.stencilBuffer,this.resolveColorBuffer=n.resolveColorBuffer,this.resolveDepthBuffer=n.resolveDepthBuffer,this.resolveStencilBuffer=n.resolveStencilBuffer,this.storeMultisampledColorBuffer=n.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=n.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=n.storeMultisampledStencilBuffer,this._depthTexture=null,this.depthTexture=n.depthTexture,this.samples=n.samples,this.multiview=n.multiview,this.useArrayDepthTexture=n.useArrayDepthTexture}_setTextureOptions(t={}){let e={minFilter:Se,generateMipmaps:!1,flipY:!1,internalFormat:null};t.mapping!==void 0&&(e.mapping=t.mapping),t.wrapS!==void 0&&(e.wrapS=t.wrapS),t.wrapT!==void 0&&(e.wrapT=t.wrapT),t.wrapR!==void 0&&(e.wrapR=t.wrapR),t.magFilter!==void 0&&(e.magFilter=t.magFilter),t.minFilter!==void 0&&(e.minFilter=t.minFilter),t.format!==void 0&&(e.format=t.format),t.type!==void 0&&(e.type=t.type),t.anisotropy!==void 0&&(e.anisotropy=t.anisotropy),t.colorSpace!==void 0&&(e.colorSpace=t.colorSpace),t.flipY!==void 0&&(e.flipY=t.flipY),t.generateMipmaps!==void 0&&(e.generateMipmaps=t.generateMipmaps),t.mipmapsAutoUpdate!==void 0&&(e.mipmapsAutoUpdate=t.mipmapsAutoUpdate),t.internalFormat!==void 0&&(e.internalFormat=t.internalFormat);for(let n=0;n<this.textures.length;n++)this.textures[n].setValues(e)}get texture(){return this.textures[0]}set texture(t){this.textures[0]=t}set depthTexture(t){this._depthTexture!==null&&this._depthTexture.renderTarget===this&&(this._depthTexture.renderTarget=null),t!==null&&t.renderTarget===null&&(t.renderTarget=this),this._depthTexture=t}get depthTexture(){return this._depthTexture}setSize(t,e,n=1){if(this.width!==t||this.height!==e||this.depth!==n){this.width=t,this.height=e,this.depth=n;for(let s=0,r=this.textures.length;s<r;s++)this.textures[s].image.width=t,this.textures[s].image.height=e,this.textures[s].image.depth=n,this.textures[s].isData3DTexture!==!0&&(this.textures[s].isArrayTexture=this.textures[s].image.depth>1);this.dispose()}this.viewport.set(0,0,t,e),this.scissor.set(0,0,t,e)}clone(){return new this.constructor().copy(this)}copy(t){this.width=t.width,this.height=t.height,this.depth=t.depth,this.scissor.copy(t.scissor),this.scissorTest=t.scissorTest,this.viewport.copy(t.viewport),this.textures.length=0;for(let e=0,n=t.textures.length;e<n;e++){this.textures[e]=t.textures[e].clone(),this.textures[e].isRenderTargetTexture=!0,this.textures[e].renderTarget=this;let s=Object.assign({},t.textures[e].image);this.textures[e].source=new Ai(s)}if(this.depthBuffer=t.depthBuffer,this.stencilBuffer=t.stencilBuffer,this.resolveColorBuffer=t.resolveColorBuffer,this.resolveDepthBuffer=t.resolveDepthBuffer,this.resolveStencilBuffer=t.resolveStencilBuffer,this.storeMultisampledColorBuffer=t.storeMultisampledColorBuffer,this.storeMultisampledDepthBuffer=t.storeMultisampledDepthBuffer,this.storeMultisampledStencilBuffer=t.storeMultisampledStencilBuffer,t.depthTexture!==null)if(t.depthTexture.renderTarget===t){let e=t.depthTexture.clone();e.renderTarget=null,this.depthTexture=e}else this.depthTexture=t.depthTexture;else this.depthTexture=null;return this.samples=t.samples,this.multiview=t.multiview,this.useArrayDepthTexture=t.useArrayDepthTexture,this}dispose(){this.dispatchEvent({type:"dispose"})}},Ne=class extends ur{constructor(t=1,e=1,n={}){super(t,e,n),this.isWebGLRenderTarget=!0}},Yi=class extends De{constructor(t=null,e=1,n=1,s=1){super(null),this.isDataArrayTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=_e,this.minFilter=_e,this.wrapR=cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1,this.layerUpdates=new Set}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}addLayerUpdate(t){this.layerUpdates.add(t)}clearLayerUpdates(){this.layerUpdates.clear()}};var dr=class extends De{constructor(t=null,e=1,n=1,s=1){super(null),this.isData3DTexture=!0,this.image={data:t,width:e,height:n,depth:s},this.magFilter=_e,this.minFilter=_e,this.wrapR=cn,this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}copy(t){return super.copy(t),this.wrapR=t.wrapR,this}};var $t=class i{static{this.prototype.isMatrix4=!0}constructor(t,e,n,s,r,a,o,c,l,h,p,u,d,_,y,m){this.elements=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],t!==void 0&&this.set(t,e,n,s,r,a,o,c,l,h,p,u,d,_,y,m)}set(t,e,n,s,r,a,o,c,l,h,p,u,d,_,y,m){let f=this.elements;return f[0]=t,f[4]=e,f[8]=n,f[12]=s,f[1]=r,f[5]=a,f[9]=o,f[13]=c,f[2]=l,f[6]=h,f[10]=p,f[14]=u,f[3]=d,f[7]=_,f[11]=y,f[15]=m,this}identity(){return this.set(1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1),this}clone(){return new i().fromArray(this.elements)}copy(t){let e=this.elements,n=t.elements;return e[0]=n[0],e[1]=n[1],e[2]=n[2],e[3]=n[3],e[4]=n[4],e[5]=n[5],e[6]=n[6],e[7]=n[7],e[8]=n[8],e[9]=n[9],e[10]=n[10],e[11]=n[11],e[12]=n[12],e[13]=n[13],e[14]=n[14],e[15]=n[15],this}copyPosition(t){let e=this.elements,n=t.elements;return e[12]=n[12],e[13]=n[13],e[14]=n[14],this}setFromMatrix3(t){let e=t.elements;return this.set(e[0],e[3],e[6],0,e[1],e[4],e[7],0,e[2],e[5],e[8],0,0,0,0,1),this}extractBasis(t,e,n){return this.determinantAffine()===0?(t.set(1,0,0),e.set(0,1,0),n.set(0,0,1),this):(t.setFromMatrixColumn(this,0),e.setFromMatrixColumn(this,1),n.setFromMatrixColumn(this,2),this)}makeBasis(t,e,n){return this.set(t.x,e.x,n.x,0,t.y,e.y,n.y,0,t.z,e.z,n.z,0,0,0,0,1),this}extractRotation(t){if(t.determinantAffine()===0)return this.identity();let e=this.elements,n=t.elements,s=1/li.setFromMatrixColumn(t,0).length(),r=1/li.setFromMatrixColumn(t,1).length(),a=1/li.setFromMatrixColumn(t,2).length();return e[0]=n[0]*s,e[1]=n[1]*s,e[2]=n[2]*s,e[3]=0,e[4]=n[4]*r,e[5]=n[5]*r,e[6]=n[6]*r,e[7]=0,e[8]=n[8]*a,e[9]=n[9]*a,e[10]=n[10]*a,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromEuler(t){let e=this.elements,n=t.x,s=t.y,r=t.z,a=Math.cos(n),o=Math.sin(n),c=Math.cos(s),l=Math.sin(s),h=Math.cos(r),p=Math.sin(r);if(t.order==="XYZ"){let u=a*h,d=a*p,_=o*h,y=o*p;e[0]=c*h,e[4]=-c*p,e[8]=l,e[1]=d+_*l,e[5]=u-y*l,e[9]=-o*c,e[2]=y-u*l,e[6]=_+d*l,e[10]=a*c}else if(t.order==="YXZ"){let u=c*h,d=c*p,_=l*h,y=l*p;e[0]=u+y*o,e[4]=_*o-d,e[8]=a*l,e[1]=a*p,e[5]=a*h,e[9]=-o,e[2]=d*o-_,e[6]=y+u*o,e[10]=a*c}else if(t.order==="ZXY"){let u=c*h,d=c*p,_=l*h,y=l*p;e[0]=u-y*o,e[4]=-a*p,e[8]=_+d*o,e[1]=d+_*o,e[5]=a*h,e[9]=y-u*o,e[2]=-a*l,e[6]=o,e[10]=a*c}else if(t.order==="ZYX"){let u=a*h,d=a*p,_=o*h,y=o*p;e[0]=c*h,e[4]=_*l-d,e[8]=u*l+y,e[1]=c*p,e[5]=y*l+u,e[9]=d*l-_,e[2]=-l,e[6]=o*c,e[10]=a*c}else if(t.order==="YZX"){let u=a*c,d=a*l,_=o*c,y=o*l;e[0]=c*h,e[4]=y-u*p,e[8]=_*p+d,e[1]=p,e[5]=a*h,e[9]=-o*h,e[2]=-l*h,e[6]=d*p+_,e[10]=u-y*p}else if(t.order==="XZY"){let u=a*c,d=a*l,_=o*c,y=o*l;e[0]=c*h,e[4]=-p,e[8]=l*h,e[1]=u*p+y,e[5]=a*h,e[9]=d*p-_,e[2]=_*p-d,e[6]=o*h,e[10]=y*p+u}return e[3]=0,e[7]=0,e[11]=0,e[12]=0,e[13]=0,e[14]=0,e[15]=1,this}makeRotationFromQuaternion(t){return this.compose(gh,t,_h)}lookAt(t,e,n){let s=this.elements;return Fe.subVectors(t,e),Fe.lengthSq()===0&&(Fe.z=1),Fe.normalize(),Pn.crossVectors(n,Fe),Pn.lengthSq()===0&&(Math.abs(n.z)===1?Fe.x+=1e-4:Fe.z+=1e-4,Fe.normalize(),Pn.crossVectors(n,Fe)),Pn.normalize(),Is.crossVectors(Fe,Pn),s[0]=Pn.x,s[4]=Is.x,s[8]=Fe.x,s[1]=Pn.y,s[5]=Is.y,s[9]=Fe.y,s[2]=Pn.z,s[6]=Is.z,s[10]=Fe.z,this}multiply(t){return this.multiplyMatrices(this,t)}premultiply(t){return this.multiplyMatrices(t,this)}multiplyMatrices(t,e){let n=t.elements,s=e.elements,r=this.elements,a=n[0],o=n[4],c=n[8],l=n[12],h=n[1],p=n[5],u=n[9],d=n[13],_=n[2],y=n[6],m=n[10],f=n[14],S=n[3],R=n[7],T=n[11],E=n[15],A=s[0],g=s[4],M=s[8],B=s[12],P=s[1],D=s[5],k=s[9],q=s[13],I=s[2],W=s[6],$=s[10],G=s[14],et=s[3],H=s[7],Q=s[11],j=s[15];return r[0]=a*A+o*P+c*I+l*et,r[4]=a*g+o*D+c*W+l*H,r[8]=a*M+o*k+c*$+l*Q,r[12]=a*B+o*q+c*G+l*j,r[1]=h*A+p*P+u*I+d*et,r[5]=h*g+p*D+u*W+d*H,r[9]=h*M+p*k+u*$+d*Q,r[13]=h*B+p*q+u*G+d*j,r[2]=_*A+y*P+m*I+f*et,r[6]=_*g+y*D+m*W+f*H,r[10]=_*M+y*k+m*$+f*Q,r[14]=_*B+y*q+m*G+f*j,r[3]=S*A+R*P+T*I+E*et,r[7]=S*g+R*D+T*W+E*H,r[11]=S*M+R*k+T*$+E*Q,r[15]=S*B+R*q+T*G+E*j,this}multiplyScalar(t){let e=this.elements;return e[0]*=t,e[4]*=t,e[8]*=t,e[12]*=t,e[1]*=t,e[5]*=t,e[9]*=t,e[13]*=t,e[2]*=t,e[6]*=t,e[10]*=t,e[14]*=t,e[3]*=t,e[7]*=t,e[11]*=t,e[15]*=t,this}determinant(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[12],a=t[1],o=t[5],c=t[9],l=t[13],h=t[2],p=t[6],u=t[10],d=t[14],_=t[3],y=t[7],m=t[11],f=t[15],S=c*d-l*u,R=o*d-l*p,T=o*u-c*p,E=a*d-l*h,A=a*u-c*h,g=a*p-o*h;return e*(y*S-m*R+f*T)-n*(_*S-m*E+f*A)+s*(_*R-y*E+f*g)-r*(_*T-y*A+m*g)}determinantAffine(){let t=this.elements,e=t[0],n=t[4],s=t[8],r=t[1],a=t[5],o=t[9],c=t[2],l=t[6],h=t[10];return e*(a*h-o*l)-n*(r*h-o*c)+s*(r*l-a*c)}transpose(){let t=this.elements,e;return e=t[1],t[1]=t[4],t[4]=e,e=t[2],t[2]=t[8],t[8]=e,e=t[6],t[6]=t[9],t[9]=e,e=t[3],t[3]=t[12],t[12]=e,e=t[7],t[7]=t[13],t[13]=e,e=t[11],t[11]=t[14],t[14]=e,this}setPosition(t,e,n){let s=this.elements;return t.isVector3?(s[12]=t.x,s[13]=t.y,s[14]=t.z):(s[12]=t,s[13]=e,s[14]=n),this}invert(){let t=this.elements,e=t[0],n=t[1],s=t[2],r=t[3],a=t[4],o=t[5],c=t[6],l=t[7],h=t[8],p=t[9],u=t[10],d=t[11],_=t[12],y=t[13],m=t[14],f=t[15],S=e*o-n*a,R=e*c-s*a,T=e*l-r*a,E=n*c-s*o,A=n*l-r*o,g=s*l-r*c,M=h*y-p*_,B=h*m-u*_,P=h*f-d*_,D=p*m-u*y,k=p*f-d*y,q=u*f-d*m,I=S*q-R*k+T*D+E*P-A*B+g*M;if(I===0)return this.set(0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0);let W=1/I;return t[0]=(o*q-c*k+l*D)*W,t[1]=(s*k-n*q-r*D)*W,t[2]=(y*g-m*A+f*E)*W,t[3]=(u*A-p*g-d*E)*W,t[4]=(c*P-a*q-l*B)*W,t[5]=(e*q-s*P+r*B)*W,t[6]=(m*T-_*g-f*R)*W,t[7]=(h*g-u*T+d*R)*W,t[8]=(a*k-o*P+l*M)*W,t[9]=(n*P-e*k-r*M)*W,t[10]=(_*A-y*T+f*S)*W,t[11]=(p*T-h*A-d*S)*W,t[12]=(o*B-a*D-c*M)*W,t[13]=(e*D-n*B+s*M)*W,t[14]=(y*R-_*E-m*S)*W,t[15]=(h*E-p*R+u*S)*W,this}scale(t){let e=this.elements,n=t.x,s=t.y,r=t.z;return e[0]*=n,e[4]*=s,e[8]*=r,e[1]*=n,e[5]*=s,e[9]*=r,e[2]*=n,e[6]*=s,e[10]*=r,e[3]*=n,e[7]*=s,e[11]*=r,this}getMaxScaleOnAxis(){let t=this.elements,e=t[0]*t[0]+t[1]*t[1]+t[2]*t[2],n=t[4]*t[4]+t[5]*t[5]+t[6]*t[6],s=t[8]*t[8]+t[9]*t[9]+t[10]*t[10];return Math.sqrt(Math.max(e,n,s))}makeTranslation(t,e,n){return t.isVector3?this.set(1,0,0,t.x,0,1,0,t.y,0,0,1,t.z,0,0,0,1):this.set(1,0,0,t,0,1,0,e,0,0,1,n,0,0,0,1),this}makeRotationX(t){let e=Math.cos(t),n=Math.sin(t);return this.set(1,0,0,0,0,e,-n,0,0,n,e,0,0,0,0,1),this}makeRotationY(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,0,n,0,0,1,0,0,-n,0,e,0,0,0,0,1),this}makeRotationZ(t){let e=Math.cos(t),n=Math.sin(t);return this.set(e,-n,0,0,n,e,0,0,0,0,1,0,0,0,0,1),this}makeRotationAxis(t,e){let n=Math.cos(e),s=Math.sin(e),r=1-n,a=t.x,o=t.y,c=t.z,l=r*a,h=r*o;return this.set(l*a+n,l*o-s*c,l*c+s*o,0,l*o+s*c,h*o+n,h*c-s*a,0,l*c-s*o,h*c+s*a,r*c*c+n,0,0,0,0,1),this}makeScale(t,e,n){return this.set(t,0,0,0,0,e,0,0,0,0,n,0,0,0,0,1),this}makeShear(t,e,n,s,r,a){return this.set(1,n,r,0,t,1,a,0,e,s,1,0,0,0,0,1),this}compose(t,e,n){let s=this.elements,r=e._x,a=e._y,o=e._z,c=e._w,l=r+r,h=a+a,p=o+o,u=r*l,d=r*h,_=r*p,y=a*h,m=a*p,f=o*p,S=c*l,R=c*h,T=c*p,E=n.x,A=n.y,g=n.z;return s[0]=(1-(y+f))*E,s[1]=(d+T)*E,s[2]=(_-R)*E,s[3]=0,s[4]=(d-T)*A,s[5]=(1-(u+f))*A,s[6]=(m+S)*A,s[7]=0,s[8]=(_+R)*g,s[9]=(m-S)*g,s[10]=(1-(u+y))*g,s[11]=0,s[12]=t.x,s[13]=t.y,s[14]=t.z,s[15]=1,this}decompose(t,e,n){let s=this.elements;t.x=s[12],t.y=s[13],t.z=s[14];let r=this.determinantAffine();if(r===0)return n.set(1,1,1),e.identity(),this;let a=li.set(s[0],s[1],s[2]).length(),o=li.set(s[4],s[5],s[6]).length(),c=li.set(s[8],s[9],s[10]).length();r<0&&(a=-a),je.copy(this);let l=1/a,h=1/o,p=1/c;return je.elements[0]*=l,je.elements[1]*=l,je.elements[2]*=l,je.elements[4]*=h,je.elements[5]*=h,je.elements[6]*=h,je.elements[8]*=p,je.elements[9]*=p,je.elements[10]*=p,e.setFromRotationMatrix(je),n.x=a,n.y=o,n.z=c,this}makePerspective(t,e,n,s,r,a,o=Ye,c=!1){let l=this.elements,h=2*r/(e-t),p=2*r/(n-s),u=(e+t)/(e-t),d=(n+s)/(n-s),_,y;if(c)_=r/(a-r),y=a*r/(a-r);else if(o===Ye)_=-(a+r)/(a-r),y=-2*a*r/(a-r);else if(o===bi)_=-a/(a-r),y=-a*r/(a-r);else throw new Error("THREE.Matrix4.makePerspective(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=u,l[12]=0,l[1]=0,l[5]=p,l[9]=d,l[13]=0,l[2]=0,l[6]=0,l[10]=_,l[14]=y,l[3]=0,l[7]=0,l[11]=-1,l[15]=0,this}makeOrthographic(t,e,n,s,r,a,o=Ye,c=!1){let l=this.elements,h=2/(e-t),p=2/(n-s),u=-(e+t)/(e-t),d=-(n+s)/(n-s),_,y;if(c)_=1/(a-r),y=a/(a-r);else if(o===Ye)_=-2/(a-r),y=-(a+r)/(a-r);else if(o===bi)_=-1/(a-r),y=-r/(a-r);else throw new Error("THREE.Matrix4.makeOrthographic(): Invalid coordinate system: "+o);return l[0]=h,l[4]=0,l[8]=0,l[12]=u,l[1]=0,l[5]=p,l[9]=0,l[13]=d,l[2]=0,l[6]=0,l[10]=_,l[14]=y,l[3]=0,l[7]=0,l[11]=0,l[15]=1,this}equals(t){let e=this.elements,n=t.elements;for(let s=0;s<16;s++)if(e[s]!==n[s])return!1;return!0}fromArray(t,e=0){for(let n=0;n<16;n++)this.elements[n]=t[n+e];return this}toArray(t=[],e=0){let n=this.elements;return t[e]=n[0],t[e+1]=n[1],t[e+2]=n[2],t[e+3]=n[3],t[e+4]=n[4],t[e+5]=n[5],t[e+6]=n[6],t[e+7]=n[7],t[e+8]=n[8],t[e+9]=n[9],t[e+10]=n[10],t[e+11]=n[11],t[e+12]=n[12],t[e+13]=n[13],t[e+14]=n[14],t[e+15]=n[15],t}},li=new O,je=new $t,gh=new O(0,0,0),_h=new O(1,1,1),Pn=new O,Is=new O,Fe=new O,ll=new $t,cl=new dn,An=class i{constructor(t=0,e=0,n=0,s=i.DEFAULT_ORDER){this.isEuler=!0,this._x=t,this._y=e,this._z=n,this._order=s}get x(){return this._x}set x(t){this._x=t,this._onChangeCallback()}get y(){return this._y}set y(t){this._y=t,this._onChangeCallback()}get z(){return this._z}set z(t){this._z=t,this._onChangeCallback()}get order(){return this._order}set order(t){this._order=t,this._onChangeCallback()}set(t,e,n,s=this._order){return this._x=t,this._y=e,this._z=n,this._order=s,this._onChangeCallback(),this}clone(){return new this.constructor(this._x,this._y,this._z,this._order)}copy(t){return this._x=t._x,this._y=t._y,this._z=t._z,this._order=t._order,this._onChangeCallback(),this}setFromRotationMatrix(t,e=this._order,n=!0){let s=t.elements,r=s[0],a=s[4],o=s[8],c=s[1],l=s[5],h=s[9],p=s[2],u=s[6],d=s[10];switch(e){case"XYZ":this._y=Math.asin(kt(o,-1,1)),Math.abs(o)<.9999999?(this._x=Math.atan2(-h,d),this._z=Math.atan2(-a,r)):(this._x=Math.atan2(u,l),this._z=0);break;case"YXZ":this._x=Math.asin(-kt(h,-1,1)),Math.abs(h)<.9999999?(this._y=Math.atan2(o,d),this._z=Math.atan2(c,l)):(this._y=Math.atan2(-p,r),this._z=0);break;case"ZXY":this._x=Math.asin(kt(u,-1,1)),Math.abs(u)<.9999999?(this._y=Math.atan2(-p,d),this._z=Math.atan2(-a,l)):(this._y=0,this._z=Math.atan2(c,r));break;case"ZYX":this._y=Math.asin(-kt(p,-1,1)),Math.abs(p)<.9999999?(this._x=Math.atan2(u,d),this._z=Math.atan2(c,r)):(this._x=0,this._z=Math.atan2(-a,l));break;case"YZX":this._z=Math.asin(kt(c,-1,1)),Math.abs(c)<.9999999?(this._x=Math.atan2(-h,l),this._y=Math.atan2(-p,r)):(this._x=0,this._y=Math.atan2(o,d));break;case"XZY":this._z=Math.asin(-kt(a,-1,1)),Math.abs(a)<.9999999?(this._x=Math.atan2(u,l),this._y=Math.atan2(o,r)):(this._x=Math.atan2(-h,d),this._y=0);break;default:wt("Euler: .setFromRotationMatrix() encountered an unknown order: "+e)}return this._order=e,n===!0&&this._onChangeCallback(),this}setFromQuaternion(t,e,n){return ll.makeRotationFromQuaternion(t),this.setFromRotationMatrix(ll,e,n)}setFromVector3(t,e=this._order){return this.set(t.x,t.y,t.z,e)}reorder(t){return cl.setFromEuler(this),this.setFromQuaternion(cl,t)}equals(t){return t._x===this._x&&t._y===this._y&&t._z===this._z&&t._order===this._order}fromArray(t){return this._x=t[0],this._y=t[1],this._z=t[2],t[3]!==void 0&&(this._order=t[3]),this._onChangeCallback(),this}toArray(t=[],e=0){return t[e]=this._x,t[e+1]=this._y,t[e+2]=this._z,t[e+3]=this._order,t}_onChange(t){return this._onChangeCallback=t,this}_onChangeCallback(){}*[Symbol.iterator](){yield this._x,yield this._y,yield this._z,yield this._order}};An.DEFAULT_ORDER="XYZ";var Zi=class{constructor(){this.mask=1}set(t){this.mask=(1<<t|0)>>>0}enable(t){this.mask|=1<<t|0}enableAll(){this.mask=-1}toggle(t){this.mask^=1<<t|0}disable(t){this.mask&=~(1<<t|0)}disableAll(){this.mask=0}test(t){return(this.mask&t.mask)!==0}isEnabled(t){return(this.mask&(1<<t|0))!==0}},xh=0,hl=new O,ci=new dn,_n=new $t,Ps=new O,Bi=new O,vh=new O,yh=new dn,ul=new O(1,0,0),dl=new O(0,1,0),fl=new O(0,0,1),pl={type:"added"},Sh={type:"removed"},hi={type:"childadded",child:null},Pa={type:"childremoved",child:null},Me=class i extends un{constructor(){super(),this.isObject3D=!0,Object.defineProperty(this,"id",{value:xh++}),this.uuid=bs(),this.name="",this.type="Object3D",this.parent=null,this.children=[],this.up=i.DEFAULT_UP.clone();let t=new O,e=new An,n=new dn,s=new O(1,1,1);function r(){n.setFromEuler(e,!1)}function a(){e.setFromQuaternion(n,void 0,!1)}e._onChange(r),n._onChange(a),Object.defineProperties(this,{position:{configurable:!0,enumerable:!0,value:t},rotation:{configurable:!0,enumerable:!0,value:e},quaternion:{configurable:!0,enumerable:!0,value:n},scale:{configurable:!0,enumerable:!0,value:s},modelViewMatrix:{value:new $t},normalMatrix:{value:new It}}),this.matrix=new $t,this.matrixWorld=new $t,this.matrixAutoUpdate=i.DEFAULT_MATRIX_AUTO_UPDATE,this.matrixWorldAutoUpdate=i.DEFAULT_MATRIX_WORLD_AUTO_UPDATE,this.matrixWorldNeedsUpdate=!1,this.layers=new Zi,this.visible=!0,this.castShadow=!1,this.receiveShadow=!1,this.frustumCulled=!0,this.renderOrder=0,this.animations=[],this.customDepthMaterial=void 0,this.customDistanceMaterial=void 0,this.static=!1,this.userData={},this.pivot=null}onBeforeShadow(){}onAfterShadow(){}onBeforeRender(){}onAfterRender(){}applyMatrix4(t){this.matrixAutoUpdate&&this.updateMatrix(),this.matrix.premultiply(t),this.matrix.decompose(this.position,this.quaternion,this.scale),this.pivot!==null&&this.position.copy(this.pivot).applyMatrix4(this.matrix).sub(this.pivot)}applyQuaternion(t){return this.quaternion.premultiply(t),this}setRotationFromAxisAngle(t,e){this.quaternion.setFromAxisAngle(t,e)}setRotationFromEuler(t){this.quaternion.setFromEuler(t,!0)}setRotationFromMatrix(t){this.quaternion.setFromRotationMatrix(t)}setRotationFromQuaternion(t){this.quaternion.copy(t)}rotateOnAxis(t,e){return ci.setFromAxisAngle(t,e),this.quaternion.multiply(ci),this}rotateOnWorldAxis(t,e){return ci.setFromAxisAngle(t,e),this.quaternion.premultiply(ci),this}rotateX(t){return this.rotateOnAxis(ul,t)}rotateY(t){return this.rotateOnAxis(dl,t)}rotateZ(t){return this.rotateOnAxis(fl,t)}translateOnAxis(t,e){return hl.copy(t).applyQuaternion(this.quaternion),this.position.add(hl.multiplyScalar(e)),this}translateX(t){return this.translateOnAxis(ul,t)}translateY(t){return this.translateOnAxis(dl,t)}translateZ(t){return this.translateOnAxis(fl,t)}localToWorld(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(this.matrixWorld)}worldToLocal(t){return this.updateWorldMatrix(!0,!1),t.applyMatrix4(_n.copy(this.matrixWorld).invert())}lookAt(t,e,n){t.isVector3?Ps.copy(t):Ps.set(t,e,n);let s=this.parent;this.updateWorldMatrix(!0,!1),Bi.setFromMatrixPosition(this.matrixWorld),this.isCamera||this.isLight?_n.lookAt(Bi,Ps,this.up):_n.lookAt(Ps,Bi,this.up),this.quaternion.setFromRotationMatrix(_n),s&&(_n.extractRotation(s.matrixWorld),ci.setFromRotationMatrix(_n),this.quaternion.premultiply(ci.invert()))}add(t){if(arguments.length>1){for(let e=0;e<arguments.length;e++)this.add(arguments[e]);return this}return t===this?(Ct("Object3D.add: object can't be added as a child of itself.",t),this):(t&&t.isObject3D?(t.removeFromParent(),t.parent=this,this.children.push(t),t.dispatchEvent(pl),hi.child=t,this.dispatchEvent(hi),hi.child=null):Ct("Object3D.add: object not an instance of THREE.Object3D.",t),this)}remove(t){if(arguments.length>1){for(let n=0;n<arguments.length;n++)this.remove(arguments[n]);return this}let e=this.children.indexOf(t);return e!==-1&&(t.parent=null,this.children.splice(e,1),t.dispatchEvent(Sh),Pa.child=t,this.dispatchEvent(Pa),Pa.child=null),this}removeFromParent(){let t=this.parent;return t!==null&&t.remove(this),this}clear(){return this.remove(...this.children)}attach(t){return this.updateWorldMatrix(!0,!1),_n.copy(this.matrixWorld).invert(),t.parent!==null&&(t.parent.updateWorldMatrix(!0,!1),_n.multiply(t.parent.matrixWorld)),t.applyMatrix4(_n),t.removeFromParent(),t.parent=this,this.children.push(t),t.updateWorldMatrix(!1,!0),t.dispatchEvent(pl),hi.child=t,this.dispatchEvent(hi),hi.child=null,this}getObjectById(t){return this.getObjectByProperty("id",t)}getObjectByName(t){return this.getObjectByProperty("name",t)}getObjectByProperty(t,e){if(this[t]===e)return this;for(let n=0,s=this.children.length;n<s;n++){let a=this.children[n].getObjectByProperty(t,e);if(a!==void 0)return a}}getObjectsByProperty(t,e,n=[]){this[t]===e&&n.push(this);let s=this.children;for(let r=0,a=s.length;r<a;r++)s[r].getObjectsByProperty(t,e,n);return n}getWorldPosition(t){return this.updateWorldMatrix(!0,!1),t.setFromMatrixPosition(this.matrixWorld)}getWorldQuaternion(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bi,t,vh),t}getWorldScale(t){return this.updateWorldMatrix(!0,!1),this.matrixWorld.decompose(Bi,yh,t),t}getWorldDirection(t){this.updateWorldMatrix(!0,!1);let e=this.matrixWorld.elements;return t.set(e[8],e[9],e[10]).normalize()}raycast(){}intersectsFrustum(){return!0}traverse(t){t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverse(t)}traverseVisible(t){if(this.visible===!1)return;t(this);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].traverseVisible(t)}traverseAncestors(t){let e=this.parent;e!==null&&(t(e),e.traverseAncestors(t))}updateMatrix(){this.matrix.compose(this.position,this.quaternion,this.scale);let t=this.pivot;if(t!==null){let e=t.x,n=t.y,s=t.z,r=this.matrix.elements;r[12]+=e-r[0]*e-r[4]*n-r[8]*s,r[13]+=n-r[1]*e-r[5]*n-r[9]*s,r[14]+=s-r[2]*e-r[6]*n-r[10]*s}this.matrixWorldNeedsUpdate=!0}updateMatrixWorld(t){this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||t)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,t=!0);let e=this.children;for(let n=0,s=e.length;n<s;n++)e[n].updateMatrixWorld(t)}updateWorldMatrix(t,e,n=!1){let s=this.parent;if(t===!0&&s!==null&&s.updateWorldMatrix(!0,!1),this.matrixAutoUpdate&&this.updateMatrix(),(this.matrixWorldNeedsUpdate||n)&&(this.matrixWorldAutoUpdate===!0&&(this.parent===null?this.matrixWorld.copy(this.matrix):this.matrixWorld.multiplyMatrices(this.parent.matrixWorld,this.matrix)),this.matrixWorldNeedsUpdate=!1,n=!0),e===!0){let r=this.children;for(let a=0,o=r.length;a<o;a++)r[a].updateWorldMatrix(!1,!0,n)}}toJSON(t){let e=t===void 0||typeof t=="string",n={};e&&(t={geometries:{},materials:{},textures:{},images:{},shapes:{},skeletons:{},animations:{},nodes:{}},n.metadata={version:4.7,type:"Object",generator:"Object3D.toJSON"});let s={};s.uuid=this.uuid,s.type=this.type,s.name=this.name,s.castShadow=this.castShadow,s.receiveShadow=this.receiveShadow,s.visible=this.visible,s.frustumCulled=this.frustumCulled,s.renderOrder=this.renderOrder,s.static=this.static,s.matrixAutoUpdate=this.matrixAutoUpdate,Object.keys(this.userData).length>0&&(s.userData=this.userData),s.layers=this.layers.mask,s.matrix=this.matrix.toArray(),s.up=this.up.toArray(),this.pivot!==null&&(s.pivot=this.pivot.toArray()),this.morphTargetDictionary!==void 0&&(s.morphTargetDictionary=Object.assign({},this.morphTargetDictionary)),this.morphTargetInfluences!==void 0&&(s.morphTargetInfluences=this.morphTargetInfluences.slice()),this.isInstancedMesh&&(s.type="InstancedMesh",s.count=this.count,s.instanceMatrix=this.instanceMatrix.toJSON(),this.instanceColor!==null&&(s.instanceColor=this.instanceColor.toJSON())),this.isBatchedMesh&&(s.type="BatchedMesh",s.perObjectFrustumCulled=this.perObjectFrustumCulled,s.sortObjects=this.sortObjects,s.drawRanges=this._drawRanges,s.reservedRanges=this._reservedRanges,s.geometryInfo=this._geometryInfo.map(o=>({...o,boundingBox:o.boundingBox?o.boundingBox.toJSON():void 0,boundingSphere:o.boundingSphere?o.boundingSphere.toJSON():void 0})),s.instanceInfo=this._instanceInfo.map(o=>({...o})),s.availableInstanceIds=this._availableInstanceIds.slice(),s.availableGeometryIds=this._availableGeometryIds.slice(),s.nextIndexStart=this._nextIndexStart,s.nextVertexStart=this._nextVertexStart,s.geometryCount=this._geometryCount,s.maxInstanceCount=this._maxInstanceCount,s.maxVertexCount=this._maxVertexCount,s.maxIndexCount=this._maxIndexCount,s.geometryInitialized=this._geometryInitialized,s.matricesTexture=this._matricesTexture.toJSON(t),s.indirectTexture=this._indirectTexture.toJSON(t),this._colorsTexture!==null&&(s.colorsTexture=this._colorsTexture.toJSON(t)),this.boundingSphere!==null&&(s.boundingSphere=this.boundingSphere.toJSON()),this.boundingBox!==null&&(s.boundingBox=this.boundingBox.toJSON()));function r(o,c){return o[c.uuid]===void 0&&(o[c.uuid]=c.toJSON(t)),c.uuid}if(this.isScene)this.background&&(this.background.isColor?s.background=this.background.toJSON():this.background.isTexture&&(s.background=this.background.toJSON(t).uuid)),this.environment&&this.environment.isTexture&&this.environment.isRenderTargetTexture!==!0&&(s.environment=this.environment.toJSON(t).uuid);else if(this.isMesh||this.isLine||this.isPoints){s.geometry=r(t.geometries,this.geometry);let o=this.geometry.parameters;if(o!==void 0&&o.shapes!==void 0){let c=o.shapes;if(Array.isArray(c))for(let l=0,h=c.length;l<h;l++){let p=c[l];r(t.shapes,p)}else r(t.shapes,c)}}if(this.isSkinnedMesh&&(s.bindMode=this.bindMode,s.bindMatrix=this.bindMatrix.toArray(),this.skeleton!==void 0&&(r(t.skeletons,this.skeleton),s.skeleton=this.skeleton.uuid)),this.material!==void 0)if(Array.isArray(this.material)){let o=[];for(let c=0,l=this.material.length;c<l;c++)o.push(r(t.materials,this.material[c]));s.material=o}else s.material=r(t.materials,this.material);if(this.children.length>0){s.children=[];for(let o=0;o<this.children.length;o++)s.children.push(this.children[o].toJSON(t).object)}if(this.animations.length>0){s.animations=[];for(let o=0;o<this.animations.length;o++){let c=this.animations[o];s.animations.push(r(t.animations,c))}}if(e){let o=a(t.geometries),c=a(t.materials),l=a(t.textures),h=a(t.images),p=a(t.shapes),u=a(t.skeletons),d=a(t.animations),_=a(t.nodes);o.length>0&&(n.geometries=o),c.length>0&&(n.materials=c),l.length>0&&(n.textures=l),h.length>0&&(n.images=h),p.length>0&&(n.shapes=p),u.length>0&&(n.skeletons=u),d.length>0&&(n.animations=d),_.length>0&&(n.nodes=_)}return n.object=s,n;function a(o){let c=[];for(let l in o){let h=o[l];delete h.metadata,c.push(h)}return c}}clone(t){return new this.constructor().copy(this,t)}copy(t,e=!0){if(this.name=t.name,this.up.copy(t.up),this.position.copy(t.position),this.rotation.order=t.rotation.order,this.quaternion.copy(t.quaternion),this.scale.copy(t.scale),this.pivot=t.pivot!==null?t.pivot.clone():null,this.matrix.copy(t.matrix),this.matrixWorld.copy(t.matrixWorld),this.matrixAutoUpdate=t.matrixAutoUpdate,this.matrixWorldAutoUpdate=t.matrixWorldAutoUpdate,this.matrixWorldNeedsUpdate=t.matrixWorldNeedsUpdate,this.layers.mask=t.layers.mask,this.visible=t.visible,this.castShadow=t.castShadow,this.receiveShadow=t.receiveShadow,this.frustumCulled=t.frustumCulled,this.renderOrder=t.renderOrder,this.static=t.static,this.animations=t.animations.slice(),this.userData=JSON.parse(JSON.stringify(t.userData)),e===!0)for(let n=0;n<t.children.length;n++){let s=t.children[n];this.add(s.clone())}return this}dispose(){this.dispatchEvent({type:"dispose"})}};Me.DEFAULT_UP=new O(0,1,0);Me.DEFAULT_MATRIX_AUTO_UPDATE=!0;Me.DEFAULT_MATRIX_WORLD_AUTO_UPDATE=!0;var Mn=class extends Me{constructor(){super(),this.isGroup=!0,this.type="Group"}},Mh={type:"move"},Ei=class{constructor(){this._targetRay=null,this._grip=null,this._hand=null}getHandSpace(){return this._hand===null&&(this._hand=new Mn,this._hand.matrixAutoUpdate=!1,this._hand.visible=!1,this._hand.joints={},this._hand.inputState={pinching:!1}),this._hand}getTargetRaySpace(){return this._targetRay===null&&(this._targetRay=new Mn,this._targetRay.matrixAutoUpdate=!1,this._targetRay.visible=!1,this._targetRay.hasLinearVelocity=!1,this._targetRay.linearVelocity=new O,this._targetRay.hasAngularVelocity=!1,this._targetRay.angularVelocity=new O),this._targetRay}getGripSpace(){return this._grip===null&&(this._grip=new Mn,this._grip.matrixAutoUpdate=!1,this._grip.visible=!1,this._grip.hasLinearVelocity=!1,this._grip.linearVelocity=new O,this._grip.hasAngularVelocity=!1,this._grip.angularVelocity=new O,this._grip.eventsEnabled=!1),this._grip}dispatchEvent(t){return this._targetRay!==null&&this._targetRay.dispatchEvent(t),this._grip!==null&&this._grip.dispatchEvent(t),this._hand!==null&&this._hand.dispatchEvent(t),this}connect(t){if(t&&t.hand){let e=this._hand;if(e)for(let n of t.hand.values())this._getHandJoint(e,n)}return this.dispatchEvent({type:"connected",data:t}),this}disconnect(t){return this.dispatchEvent({type:"disconnected",data:t}),this._targetRay!==null&&(this._targetRay.visible=!1),this._grip!==null&&(this._grip.visible=!1),this._hand!==null&&(this._hand.visible=!1),this}update(t,e,n){let s=null,r=null,a=null,o=this._targetRay,c=this._grip,l=this._hand;if(t&&e.session.visibilityState!=="visible-blurred"){if(l&&t.hand){a=!0;for(let y of t.hand.values()){let m=e.getJointPose(y,n),f=this._getHandJoint(l,y);m!==null&&(f.matrix.fromArray(m.transform.matrix),f.matrix.decompose(f.position,f.quaternion,f.scale),f.matrixWorldNeedsUpdate=!0,f.jointRadius=m.radius),f.visible=m!==null}let h=l.joints["index-finger-tip"],p=l.joints["thumb-tip"],u=h.position.distanceTo(p.position),d=.02,_=.005;l.inputState.pinching&&u>d+_?(l.inputState.pinching=!1,this.dispatchEvent({type:"pinchend",handedness:t.handedness,target:this})):!l.inputState.pinching&&u<=d-_&&(l.inputState.pinching=!0,this.dispatchEvent({type:"pinchstart",handedness:t.handedness,target:this}))}else c!==null&&t.gripSpace&&(r=e.getPose(t.gripSpace,n),r!==null&&(c.matrix.fromArray(r.transform.matrix),c.matrix.decompose(c.position,c.quaternion,c.scale),c.matrixWorldNeedsUpdate=!0,r.linearVelocity?(c.hasLinearVelocity=!0,c.linearVelocity.copy(r.linearVelocity)):c.hasLinearVelocity=!1,r.angularVelocity?(c.hasAngularVelocity=!0,c.angularVelocity.copy(r.angularVelocity)):c.hasAngularVelocity=!1,c.eventsEnabled&&c.dispatchEvent({type:"gripUpdated",data:t,target:this})));o!==null&&(s=e.getPose(t.targetRaySpace,n),s===null&&r!==null&&(s=r),s!==null&&(o.matrix.fromArray(s.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.matrixWorldNeedsUpdate=!0,s.linearVelocity?(o.hasLinearVelocity=!0,o.linearVelocity.copy(s.linearVelocity)):o.hasLinearVelocity=!1,s.angularVelocity?(o.hasAngularVelocity=!0,o.angularVelocity.copy(s.angularVelocity)):o.hasAngularVelocity=!1,this.dispatchEvent(Mh)))}return o!==null&&(o.visible=s!==null),c!==null&&(c.visible=r!==null),l!==null&&(l.visible=a!==null),this}_getHandJoint(t,e){if(t.joints[e.jointName]===void 0){let n=new Mn;n.matrixAutoUpdate=!1,n.visible=!1,t.joints[e.jointName]=n,t.add(n)}return t.joints[e.jointName]}},mc={aliceblue:15792383,antiquewhite:16444375,aqua:65535,aquamarine:8388564,azure:15794175,beige:16119260,bisque:16770244,black:0,blanchedalmond:16772045,blue:255,blueviolet:9055202,brown:10824234,burlywood:14596231,cadetblue:6266528,chartreuse:8388352,chocolate:13789470,coral:16744272,cornflowerblue:6591981,cornsilk:16775388,crimson:14423100,cyan:65535,darkblue:139,darkcyan:35723,darkgoldenrod:12092939,darkgray:11119017,darkgreen:25600,darkgrey:11119017,darkkhaki:12433259,darkmagenta:9109643,darkolivegreen:5597999,darkorange:16747520,darkorchid:10040012,darkred:9109504,darksalmon:15308410,darkseagreen:9419919,darkslateblue:4734347,darkslategray:3100495,darkslategrey:3100495,darkturquoise:52945,darkviolet:9699539,deeppink:16716947,deepskyblue:49151,dimgray:6908265,dimgrey:6908265,dodgerblue:2003199,firebrick:11674146,floralwhite:16775920,forestgreen:2263842,fuchsia:16711935,gainsboro:14474460,ghostwhite:16316671,gold:16766720,goldenrod:14329120,gray:8421504,green:32768,greenyellow:11403055,grey:8421504,honeydew:15794160,hotpink:16738740,indianred:13458524,indigo:4915330,ivory:16777200,khaki:15787660,lavender:15132410,lavenderblush:16773365,lawngreen:8190976,lemonchiffon:16775885,lightblue:11393254,lightcoral:15761536,lightcyan:14745599,lightgoldenrodyellow:16448210,lightgray:13882323,lightgreen:9498256,lightgrey:13882323,lightpink:16758465,lightsalmon:16752762,lightseagreen:2142890,lightskyblue:8900346,lightslategray:7833753,lightslategrey:7833753,lightsteelblue:11584734,lightyellow:16777184,lime:65280,limegreen:3329330,linen:16445670,magenta:16711935,maroon:8388608,mediumaquamarine:6737322,mediumblue:205,mediumorchid:12211667,mediumpurple:9662683,mediumseagreen:3978097,mediumslateblue:8087790,mediumspringgreen:64154,mediumturquoise:4772300,mediumvioletred:13047173,midnightblue:1644912,mintcream:16121850,mistyrose:16770273,moccasin:16770229,navajowhite:16768685,navy:128,oldlace:16643558,olive:8421376,olivedrab:7048739,orange:16753920,orangered:16729344,orchid:14315734,palegoldenrod:15657130,palegreen:10025880,paleturquoise:11529966,palevioletred:14381203,papayawhip:16773077,peachpuff:16767673,peru:13468991,pink:16761035,plum:14524637,powderblue:11591910,purple:8388736,rebeccapurple:6697881,red:16711680,rosybrown:12357519,royalblue:4286945,saddlebrown:9127187,salmon:16416882,sandybrown:16032864,seagreen:3050327,seashell:16774638,sienna:10506797,silver:12632256,skyblue:8900331,slateblue:6970061,slategray:7372944,slategrey:7372944,snow:16775930,springgreen:65407,steelblue:4620980,tan:13808780,teal:32896,thistle:14204888,tomato:16737095,turquoise:4251856,violet:15631086,wheat:16113331,white:16777215,whitesmoke:16119285,yellow:16776960,yellowgreen:10145074},Ln={h:0,s:0,l:0},Ls={h:0,s:0,l:0};function La(i,t,e){return e<0&&(e+=1),e>1&&(e-=1),e<1/6?i+(t-i)*6*e:e<1/2?t:e<2/3?i+(t-i)*6*(2/3-e):i}var Ft=class{constructor(t,e,n){return this.isColor=!0,this.r=1,this.g=1,this.b=1,this.set(t,e,n)}set(t,e,n){if(e===void 0&&n===void 0){let s=t;s&&s.isColor?this.copy(s):typeof s=="number"?this.setHex(s):typeof s=="string"&&this.setStyle(s)}else this.setRGB(t,e,n);return this}setScalar(t){return this.r=t,this.g=t,this.b=t,this}setHex(t,e=Le){return t=Math.floor(t),this.r=(t>>16&255)/255,this.g=(t>>8&255)/255,this.b=(t&255)/255,Wt.colorSpaceToWorking(this,e),this}setRGB(t,e,n,s=Wt.workingColorSpace){return this.r=t,this.g=e,this.b=n,Wt.colorSpaceToWorking(this,s),this}setHSL(t,e,n,s=Wt.workingColorSpace){if(t=hh(t,1),e=kt(e,0,1),n=kt(n,0,1),e===0)this.r=this.g=this.b=n;else{let r=n<=.5?n*(1+e):n+e-n*e,a=2*n-r;this.r=La(a,r,t+1/3),this.g=La(a,r,t),this.b=La(a,r,t-1/3)}return Wt.colorSpaceToWorking(this,s),this}setStyle(t,e=Le){function n(r){r!==void 0&&parseFloat(r)<1&&wt("Color: Alpha component of "+t+" will be ignored.")}let s;if(s=/^(\w+)\(([^\)]*)\)/.exec(t)){let r,a=s[1],o=s[2];switch(a){case"rgb":case"rgba":if(r=/^\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(255,parseInt(r[1],10))/255,Math.min(255,parseInt(r[2],10))/255,Math.min(255,parseInt(r[3],10))/255,e);if(r=/^\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setRGB(Math.min(100,parseFloat(r[1]))/100,Math.min(100,parseFloat(r[2]))/100,Math.min(100,parseFloat(r[3]))/100,e);break;case"hsl":case"hsla":if(r=/^\s*([+-]?(?:\d+(?:\.\d+)?|\.\d+))\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*,\s*(\d+(?:\.\d+)?|\.\d+)\%\s*(?:,\s*(\d+(?:\.\d+)?|\.\d+)\s*)?$/.exec(o))return n(r[4]),this.setHSL(parseFloat(r[1])/360,parseFloat(r[2])/100,parseFloat(r[3])/100,e);break;default:wt("Color: Unknown color model "+t)}}else if(s=/^\#([A-Fa-f\d]+)$/.exec(t)){let r=s[1],a=r.length;if(a===3)return this.setRGB(parseInt(r.charAt(0),16)/15,parseInt(r.charAt(1),16)/15,parseInt(r.charAt(2),16)/15,e);if(a===6)return this.setHex(parseInt(r,16),e);wt("Color: Invalid hex color "+t)}else if(t&&t.length>0)return this.setColorName(t,e);return this}setColorName(t,e=Le){let n=mc[t.toLowerCase()];return n!==void 0?this.setHex(n,e):wt("Color: Unknown color "+t),this}clone(){return new this.constructor(this.r,this.g,this.b)}copy(t){return this.r=t.r,this.g=t.g,this.b=t.b,this}copySRGBToLinear(t){return this.r=bn(t.r),this.g=bn(t.g),this.b=bn(t.b),this}copyLinearToSRGB(t){return this.r=yi(t.r),this.g=yi(t.g),this.b=yi(t.b),this}convertSRGBToLinear(){return this.copySRGBToLinear(this),this}convertLinearToSRGB(){return this.copyLinearToSRGB(this),this}getHex(t=Le){return Wt.workingToColorSpace(we.copy(this),t),Math.round(kt(we.r*255,0,255))*65536+Math.round(kt(we.g*255,0,255))*256+Math.round(kt(we.b*255,0,255))}getHexString(t=Le){return("000000"+this.getHex(t).toString(16)).slice(-6)}getHSL(t,e=Wt.workingColorSpace){Wt.workingToColorSpace(we.copy(this),e);let n=we.r,s=we.g,r=we.b,a=Math.max(n,s,r),o=Math.min(n,s,r),c,l,h=(o+a)/2;if(o===a)c=0,l=0;else{let p=a-o;switch(l=h<=.5?p/(a+o):p/(2-a-o),a){case n:c=(s-r)/p+(s<r?6:0);break;case s:c=(r-n)/p+2;break;case r:c=(n-s)/p+4;break}c/=6}return t.h=c,t.s=l,t.l=h,t}getRGB(t,e=Wt.workingColorSpace){return Wt.workingToColorSpace(we.copy(this),e),t.r=we.r,t.g=we.g,t.b=we.b,t}getStyle(t=Le){Wt.workingToColorSpace(we.copy(this),t);let e=we.r,n=we.g,s=we.b;return t!==Le?`color(${t} ${e.toFixed(3)} ${n.toFixed(3)} ${s.toFixed(3)})`:`rgb(${Math.round(e*255)},${Math.round(n*255)},${Math.round(s*255)})`}offsetHSL(t,e,n){return this.getHSL(Ln),this.setHSL(Ln.h+t,Ln.s+e,Ln.l+n)}add(t){return this.r+=t.r,this.g+=t.g,this.b+=t.b,this}addColors(t,e){return this.r=t.r+e.r,this.g=t.g+e.g,this.b=t.b+e.b,this}addScalar(t){return this.r+=t,this.g+=t,this.b+=t,this}sub(t){return this.r=Math.max(0,this.r-t.r),this.g=Math.max(0,this.g-t.g),this.b=Math.max(0,this.b-t.b),this}multiply(t){return this.r*=t.r,this.g*=t.g,this.b*=t.b,this}multiplyScalar(t){return this.r*=t,this.g*=t,this.b*=t,this}lerp(t,e){return this.r+=(t.r-this.r)*e,this.g+=(t.g-this.g)*e,this.b+=(t.b-this.b)*e,this}lerpColors(t,e,n){return this.r=t.r+(e.r-t.r)*n,this.g=t.g+(e.g-t.g)*n,this.b=t.b+(e.b-t.b)*n,this}lerpHSL(t,e){this.getHSL(Ln),t.getHSL(Ls);let n=Ea(Ln.h,Ls.h,e),s=Ea(Ln.s,Ls.s,e),r=Ea(Ln.l,Ls.l,e);return this.setHSL(n,s,r),this}setFromVector3(t){return this.r=t.x,this.g=t.y,this.b=t.z,this}applyMatrix3(t){let e=this.r,n=this.g,s=this.b,r=t.elements;return this.r=r[0]*e+r[3]*n+r[6]*s,this.g=r[1]*e+r[4]*n+r[7]*s,this.b=r[2]*e+r[5]*n+r[8]*s,this}equals(t){return t.r===this.r&&t.g===this.g&&t.b===this.b}fromArray(t,e=0){return this.r=t[e],this.g=t[e+1],this.b=t[e+2],this}toArray(t=[],e=0){return t[e]=this.r,t[e+1]=this.g,t[e+2]=this.b,t}fromBufferAttribute(t,e){return this.r=t.getX(e),this.g=t.getY(e),this.b=t.getZ(e),this}toJSON(){return this.getHex()}*[Symbol.iterator](){yield this.r,yield this.g,yield this.b}},we=new Ft;Ft.NAMES=mc;var Ji=class i{constructor(t,e=25e-5){this.isFogExp2=!0,this.name="",this.color=new Ft(t),this.density=e}clone(){return new i(this.color,this.density)}toJSON(){return{type:"FogExp2",name:this.name,color:this.color.getHex(),density:this.density}}};var $i=class extends Me{constructor(){super(),this.isScene=!0,this.type="Scene",this.background=null,this.environment=null,this.fog=null,this.backgroundBlurriness=0,this.backgroundIntensity=1,this.backgroundRotation=new An,this.environmentIntensity=1,this.environmentRotation=new An,this.overrideMaterial=null,typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}copy(t,e){return super.copy(t,e),this.background=t.background!==null?t.background.clone():null,this.environment=t.environment!==null?t.environment.clone():null,this.fog=t.fog!==null?t.fog.clone():null,this.backgroundBlurriness=t.backgroundBlurriness,this.backgroundIntensity=t.backgroundIntensity,this.backgroundRotation.copy(t.backgroundRotation),this.environmentIntensity=t.environmentIntensity,this.environmentRotation.copy(t.environmentRotation),this.overrideMaterial=t.overrideMaterial!==null?t.overrideMaterial.clone():null,this.matrixAutoUpdate=t.matrixAutoUpdate,this}toJSON(t){let e=super.toJSON(t);return this.fog!==null&&(e.object.fog=this.fog.toJSON()),e.object.backgroundBlurriness=this.backgroundBlurriness,e.object.backgroundIntensity=this.backgroundIntensity,e.object.backgroundRotation=this.backgroundRotation.toArray(),e.object.environmentIntensity=this.environmentIntensity,e.object.environmentRotation=this.environmentRotation.toArray(),e}},tn=new O,xn=new O,Da=new O,vn=new O,ui=new O,di=new O,ml=new O,Na=new O,Ua=new O,Fa=new O,Oa=new ie,Ba=new ie,za=new ie,Fn=class i{constructor(t=new O,e=new O,n=new O){this.a=t,this.b=e,this.c=n}static getNormal(t,e,n,s){s.subVectors(n,e),tn.subVectors(t,e),s.cross(tn);let r=s.lengthSq();return r>0?s.multiplyScalar(1/Math.sqrt(r)):s.set(0,0,0)}static getBarycoord(t,e,n,s,r){tn.subVectors(s,e),xn.subVectors(n,e),Da.subVectors(t,e);let a=tn.dot(tn),o=tn.dot(xn),c=tn.dot(Da),l=xn.dot(xn),h=xn.dot(Da),p=a*l-o*o;if(p===0)return r.set(0,0,0),null;let u=1/p,d=(l*c-o*h)*u,_=(a*h-o*c)*u;return r.set(1-d-_,_,d)}static containsPoint(t,e,n,s){return this.getBarycoord(t,e,n,s,vn)===null?!1:vn.x>=0&&vn.y>=0&&vn.x+vn.y<=1}static getInterpolation(t,e,n,s,r,a,o,c){return this.getBarycoord(t,e,n,s,vn)===null?(c.x=0,c.y=0,"z"in c&&(c.z=0),"w"in c&&(c.w=0),null):(c.setScalar(0),c.addScaledVector(r,vn.x),c.addScaledVector(a,vn.y),c.addScaledVector(o,vn.z),c)}static getInterpolatedAttribute(t,e,n,s,r,a){return Oa.setScalar(0),Ba.setScalar(0),za.setScalar(0),Oa.fromBufferAttribute(t,e),Ba.fromBufferAttribute(t,n),za.fromBufferAttribute(t,s),a.setScalar(0),a.addScaledVector(Oa,r.x),a.addScaledVector(Ba,r.y),a.addScaledVector(za,r.z),a}static isFrontFacing(t,e,n,s){return tn.subVectors(n,e),xn.subVectors(t,e),tn.cross(xn).dot(s)<0}set(t,e,n){return this.a.copy(t),this.b.copy(e),this.c.copy(n),this}setFromPointsAndIndices(t,e,n,s){return this.a.copy(t[e]),this.b.copy(t[n]),this.c.copy(t[s]),this}setFromAttributeAndIndices(t,e,n,s){return this.a.fromBufferAttribute(t,e),this.b.fromBufferAttribute(t,n),this.c.fromBufferAttribute(t,s),this}clone(){return new this.constructor().copy(this)}copy(t){return this.a.copy(t.a),this.b.copy(t.b),this.c.copy(t.c),this}getArea(){return tn.subVectors(this.c,this.b),xn.subVectors(this.a,this.b),tn.cross(xn).length()*.5}getMidpoint(t){return t.addVectors(this.a,this.b).add(this.c).multiplyScalar(1/3)}getNormal(t){return i.getNormal(this.a,this.b,this.c,t)}getPlane(t){return t.setFromCoplanarPoints(this.a,this.b,this.c)}getBarycoord(t,e){return i.getBarycoord(t,this.a,this.b,this.c,e)}getInterpolation(t,e,n,s,r){return i.getInterpolation(t,this.a,this.b,this.c,e,n,s,r)}containsPoint(t){return i.containsPoint(t,this.a,this.b,this.c)}isFrontFacing(t){return i.isFrontFacing(this.a,this.b,this.c,t)}intersectsBox(t){return t.intersectsTriangle(this)}closestPointToPoint(t,e){let n=this.a,s=this.b,r=this.c,a,o;ui.subVectors(s,n),di.subVectors(r,n),Na.subVectors(t,n);let c=ui.dot(Na),l=di.dot(Na);if(c<=0&&l<=0)return e.copy(n);Ua.subVectors(t,s);let h=ui.dot(Ua),p=di.dot(Ua);if(h>=0&&p<=h)return e.copy(s);let u=c*p-h*l;if(u<=0&&c>=0&&h<=0&&c-h>0)return a=c/(c-h),e.copy(n).addScaledVector(ui,a);Fa.subVectors(t,r);let d=ui.dot(Fa),_=di.dot(Fa);if(_>=0&&d<=_)return e.copy(r);let y=d*l-c*_;if(y<=0&&l>=0&&_<=0)return o=l/(l-_),e.copy(n).addScaledVector(di,o);let m=h*_-d*p;if(m<=0&&p-h>=0&&d-_>=0)return ml.subVectors(r,s),o=(p-h)/(p-h+(d-_)),e.copy(s).addScaledVector(ml,o);let f=1/(m+y+u);return a=y*f,o=u*f,e.copy(n).addScaledVector(ui,a).addScaledVector(di,o)}equals(t){return t.a.equals(this.a)&&t.b.equals(this.b)&&t.c.equals(this.c)}},On=class{constructor(t=new O(1/0,1/0,1/0),e=new O(-1/0,-1/0,-1/0)){this.isBox3=!0,this.min=t,this.max=e}set(t,e){return this.min.copy(t),this.max.copy(e),this}setFromArray(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e+=3)this.expandByPoint(en.fromArray(t,e));return this}setFromBufferAttribute(t){this.makeEmpty();for(let e=0,n=t.count;e<n;e++)this.expandByPoint(en.fromBufferAttribute(t,e));return this}setFromPoints(t){this.makeEmpty();for(let e=0,n=t.length;e<n;e++)this.expandByPoint(t[e]);return this}setFromCenterAndSize(t,e){let n=en.copy(e).multiplyScalar(.5);return this.min.copy(t).sub(n),this.max.copy(t).add(n),this}setFromObject(t,e=!1){return this.makeEmpty(),this.expandByObject(t,e)}clone(){return new this.constructor().copy(this)}copy(t){return this.min.copy(t.min),this.max.copy(t.max),this}makeEmpty(){return this.min.x=this.min.y=this.min.z=1/0,this.max.x=this.max.y=this.max.z=-1/0,this}isEmpty(){return this.max.x<this.min.x||this.max.y<this.min.y||this.max.z<this.min.z}getCenter(t){return this.isEmpty()?t.set(0,0,0):t.addVectors(this.min,this.max).multiplyScalar(.5)}getSize(t){return this.isEmpty()?t.set(0,0,0):t.subVectors(this.max,this.min)}expandByPoint(t){return this.min.min(t),this.max.max(t),this}expandByVector(t){return this.min.sub(t),this.max.add(t),this}expandByScalar(t){return this.min.addScalar(-t),this.max.addScalar(t),this}expandByObject(t,e=!1){t.updateWorldMatrix(!1,!1);let n=t.geometry;if(n!==void 0){let r=n.getAttribute("position");if(e===!0&&r!==void 0&&t.isInstancedMesh!==!0&&t.isBatchedMesh!==!0)for(let a=0,o=r.count;a<o;a++)t.isMesh===!0?t.getVertexPosition(a,en):en.fromBufferAttribute(r,a),en.applyMatrix4(t.matrixWorld),this.expandByPoint(en);else t.boundingBox!==void 0?(t.boundingBox===null&&t.computeBoundingBox(),Ds.copy(t.boundingBox)):(n.boundingBox===null&&n.computeBoundingBox(),Ds.copy(n.boundingBox)),Ds.applyMatrix4(t.matrixWorld),this.union(Ds)}let s=t.children;for(let r=0,a=s.length;r<a;r++)this.expandByObject(s[r],e);return this}containsPoint(t){return t.x>=this.min.x&&t.x<=this.max.x&&t.y>=this.min.y&&t.y<=this.max.y&&t.z>=this.min.z&&t.z<=this.max.z}containsBox(t){return this.min.x<=t.min.x&&t.max.x<=this.max.x&&this.min.y<=t.min.y&&t.max.y<=this.max.y&&this.min.z<=t.min.z&&t.max.z<=this.max.z}getParameter(t,e){return e.set((t.x-this.min.x)/(this.max.x-this.min.x),(t.y-this.min.y)/(this.max.y-this.min.y),(t.z-this.min.z)/(this.max.z-this.min.z))}intersectsBox(t){return t.max.x>=this.min.x&&t.min.x<=this.max.x&&t.max.y>=this.min.y&&t.min.y<=this.max.y&&t.max.z>=this.min.z&&t.min.z<=this.max.z}intersectsSphere(t){return this.clampPoint(t.center,en),en.distanceToSquared(t.center)<=t.radius*t.radius}intersectsPlane(t){let e,n;return t.normal.x>0?(e=t.normal.x*this.min.x,n=t.normal.x*this.max.x):(e=t.normal.x*this.max.x,n=t.normal.x*this.min.x),t.normal.y>0?(e+=t.normal.y*this.min.y,n+=t.normal.y*this.max.y):(e+=t.normal.y*this.max.y,n+=t.normal.y*this.min.y),t.normal.z>0?(e+=t.normal.z*this.min.z,n+=t.normal.z*this.max.z):(e+=t.normal.z*this.max.z,n+=t.normal.z*this.min.z),e<=-t.constant&&n>=-t.constant}intersectsTriangle(t){if(this.isEmpty())return!1;this.getCenter(zi),Ns.subVectors(this.max,zi),fi.subVectors(t.a,zi),pi.subVectors(t.b,zi),mi.subVectors(t.c,zi),Dn.subVectors(pi,fi),Nn.subVectors(mi,pi),Zn.subVectors(fi,mi);let e=[0,-Dn.z,Dn.y,0,-Nn.z,Nn.y,0,-Zn.z,Zn.y,Dn.z,0,-Dn.x,Nn.z,0,-Nn.x,Zn.z,0,-Zn.x,-Dn.y,Dn.x,0,-Nn.y,Nn.x,0,-Zn.y,Zn.x,0];return!ka(e,fi,pi,mi,Ns)||(e=[1,0,0,0,1,0,0,0,1],!ka(e,fi,pi,mi,Ns))?!1:(Us.crossVectors(Dn,Nn),e=[Us.x,Us.y,Us.z],ka(e,fi,pi,mi,Ns))}clampPoint(t,e){return e.copy(t).clamp(this.min,this.max)}distanceToPoint(t){return this.clampPoint(t,en).distanceTo(t)}getBoundingSphere(t){return this.isEmpty()?t.makeEmpty():(this.getCenter(t.center),t.radius=this.getSize(en).length()*.5),t}intersect(t){return this.min.max(t.min),this.max.min(t.max),this.isEmpty()&&this.makeEmpty(),this}union(t){return this.min.min(t.min),this.max.max(t.max),this}applyMatrix4(t){return this.isEmpty()?this:(yn[0].set(this.min.x,this.min.y,this.min.z).applyMatrix4(t),yn[1].set(this.min.x,this.min.y,this.max.z).applyMatrix4(t),yn[2].set(this.min.x,this.max.y,this.min.z).applyMatrix4(t),yn[3].set(this.min.x,this.max.y,this.max.z).applyMatrix4(t),yn[4].set(this.max.x,this.min.y,this.min.z).applyMatrix4(t),yn[5].set(this.max.x,this.min.y,this.max.z).applyMatrix4(t),yn[6].set(this.max.x,this.max.y,this.min.z).applyMatrix4(t),yn[7].set(this.max.x,this.max.y,this.max.z).applyMatrix4(t),this.setFromPoints(yn),this)}translate(t){return this.min.add(t),this.max.add(t),this}equals(t){return t.min.equals(this.min)&&t.max.equals(this.max)}toJSON(){return{min:this.min.toArray(),max:this.max.toArray()}}fromJSON(t){return this.min.fromArray(t.min),this.max.fromArray(t.max),this}},yn=[new O,new O,new O,new O,new O,new O,new O,new O],en=new O,Ds=new On,fi=new O,pi=new O,mi=new O,Dn=new O,Nn=new O,Zn=new O,zi=new O,Ns=new O,Us=new O,Jn=new O;function ka(i,t,e,n,s){for(let r=0,a=i.length-3;r<=a;r+=3){Jn.fromArray(i,r);let o=s.x*Math.abs(Jn.x)+s.y*Math.abs(Jn.y)+s.z*Math.abs(Jn.z),c=t.dot(Jn),l=e.dot(Jn),h=n.dot(Jn);if(Math.max(-Math.max(c,l,h),Math.min(c,l,h))>o)return!1}return!0}var le=new O,Fs=new zt,bh=0,hn=class extends un{constructor(t,e,n=!1){if(super(),Array.isArray(t))throw new TypeError("THREE.BufferAttribute: array should be a Typed Array.");this.isBufferAttribute=!0,Object.defineProperty(this,"id",{value:bh++}),this.name="",this.array=t,this.itemSize=e,this.count=t!==void 0?t.length/e:0,this.normalized=n,this.usage=cc,this.updateRanges=[],this.gpuType=an,this.version=0,this._normalizationScale=t!==void 0?Po(t):void 0}onUploadCallback(){}set needsUpdate(t){t===!0&&this.version++}setUsage(t){return this.usage=t,this}addUpdateRange(t,e){this.updateRanges.push({start:t,count:e})}clearUpdateRanges(){this.updateRanges.length=0}copy(t){return this.name=t.name,this.array=new t.array.constructor(t.array),this.itemSize=t.itemSize,this.count=t.count,this.normalized=t.normalized,this.usage=t.usage,this.gpuType=t.gpuType,this._normalizationScale=t._normalizationScale,this}copyAt(t,e,n){t*=this.itemSize,n*=e.itemSize;for(let s=0,r=this.itemSize;s<r;s++)this.array[t+s]=e.array[n+s];return this}copyArray(t){return this.array.set(t),this}applyMatrix3(t){if(this.itemSize===2)for(let e=0,n=this.count;e<n;e++)Fs.fromBufferAttribute(this,e),Fs.applyMatrix3(t),this.setXY(e,Fs.x,Fs.y);else if(this.itemSize===3)for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.applyMatrix3(t),this.setXYZ(e,le.x,le.y,le.z);return this}applyMatrix4(t){for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.applyMatrix4(t),this.setXYZ(e,le.x,le.y,le.z);return this}applyNormalMatrix(t){for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.applyNormalMatrix(t),this.setXYZ(e,le.x,le.y,le.z);return this}transformDirection(t){for(let e=0,n=this.count;e<n;e++)le.fromBufferAttribute(this,e),le.transformDirection(t),this.setXYZ(e,le.x,le.y,le.z);return this}set(t,e=0){return this.array.set(t,e),this}getComponent(t,e){let n=this.array[t*this.itemSize+e];return this.normalized&&(n=this._denormalize(n)),n}setComponent(t,e,n){return this.normalized&&(n=this._normalize(n)),this.array[t*this.itemSize+e]=n,this}getX(t){let e=this.array[t*this.itemSize];return this.normalized&&(e=this._denormalize(e)),e}setX(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize]=e,this}getY(t){let e=this.array[t*this.itemSize+1];return this.normalized&&(e=this._denormalize(e)),e}setY(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+1]=e,this}getZ(t){let e=this.array[t*this.itemSize+2];return this.normalized&&(e=this._denormalize(e)),e}setZ(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+2]=e,this}getW(t){let e=this.array[t*this.itemSize+3];return this.normalized&&(e=this._denormalize(e)),e}setW(t,e){return this.normalized&&(e=this._normalize(e)),this.array[t*this.itemSize+3]=e,this}setXY(t,e,n){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n)),this.array[t+0]=e,this.array[t+1]=n,this}setXYZ(t,e,n,s){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this}setXYZW(t,e,n,s,r){return t*=this.itemSize,this.normalized&&(e=this._normalize(e),n=this._normalize(n),s=this._normalize(s),r=this._normalize(r)),this.array[t+0]=e,this.array[t+1]=n,this.array[t+2]=s,this.array[t+3]=r,this}onUpload(t){return this.onUploadCallback=t,this}clone(){return new this.constructor(this.array,this.itemSize).copy(this)}toJSON(){let t={itemSize:this.itemSize,type:this.array.constructor.name,array:Array.from(this.array),normalized:this.normalized};return t.name=this.name,t.usage=this.usage,t.gpuType=this.gpuType,t}dispose(){this.dispatchEvent({type:"dispose"})}_denormalize(t){let e=this._normalizationScale;return e!==void 0?Math.max(t/e,-1):uh(t,this.array)}_normalize(t){let e=this._normalizationScale;return e!==void 0?Math.round(t*e):dh(t,this.array)}};var Ki=class extends hn{constructor(t,e,n){super(new Uint16Array(t),e,n)}};var Qi=class extends hn{constructor(t,e,n){super(new Uint32Array(t),e,n)}};var ye=class extends hn{constructor(t,e,n){super(new Float32Array(t),e,n)}},Th=new On,ki=new O,Ga=new O,Qn=class{constructor(t=new O,e=-1){this.isSphere=!0,this.center=t,this.radius=e}set(t,e){return this.center.copy(t),this.radius=e,this}setFromPoints(t,e){let n=this.center;e!==void 0?n.copy(e):Th.setFromPoints(t).getCenter(n);let s=0;for(let r=0,a=t.length;r<a;r++)s=Math.max(s,n.distanceToSquared(t[r]));return this.radius=Math.sqrt(s),this}copy(t){return this.center.copy(t.center),this.radius=t.radius,this}isEmpty(){return this.radius<0}makeEmpty(){return this.center.set(0,0,0),this.radius=-1,this}containsPoint(t){return t.distanceToSquared(this.center)<=this.radius*this.radius}distanceToPoint(t){return t.distanceTo(this.center)-this.radius}intersectsSphere(t){let e=this.radius+t.radius;return t.center.distanceToSquared(this.center)<=e*e}intersectsBox(t){return t.intersectsSphere(this)}intersectsPlane(t){return Math.abs(t.distanceToPoint(this.center))<=this.radius}clampPoint(t,e){let n=this.center.distanceToSquared(t);return e.copy(t),n>this.radius*this.radius&&(e.sub(this.center).normalize(),e.multiplyScalar(this.radius).add(this.center)),e}getBoundingBox(t){return this.isEmpty()?(t.makeEmpty(),t):(t.set(this.center,this.center),t.expandByScalar(this.radius),t)}applyMatrix4(t){return this.center.applyMatrix4(t),this.radius=this.radius*t.getMaxScaleOnAxis(),this}translate(t){return this.center.add(t),this}expandByPoint(t){if(this.isEmpty())return this.center.copy(t),this.radius=0,this;ki.subVectors(t,this.center);let e=ki.lengthSq();if(e>this.radius*this.radius){let n=Math.sqrt(e),s=(n-this.radius)*.5;this.center.addScaledVector(ki,s/n),this.radius+=s}return this}union(t){return t.isEmpty()?this:this.isEmpty()?(this.copy(t),this):(this.center.equals(t.center)===!0?this.radius=Math.max(this.radius,t.radius):(Ga.subVectors(t.center,this.center).setLength(t.radius),this.expandByPoint(ki.copy(t.center).add(Ga)),this.expandByPoint(ki.copy(t.center).sub(Ga))),this)}equals(t){return t.center.equals(this.center)&&t.radius===this.radius}clone(){return new this.constructor().copy(this)}toJSON(){return{radius:this.radius,center:this.center.toArray()}}fromJSON(t){return this.radius=t.radius,this.center.fromArray(t.center),this}},Ah=0,qe=new $t,Va=new Me,gi=new O,Oe=new On,Gi=new On,ge=new O,Ze=class i extends un{constructor(){super(),this.isBufferGeometry=!0,Object.defineProperty(this,"id",{value:Ah++}),this.uuid=bs(),this.name="",this.type="BufferGeometry",this.index=null,this.indirect=null,this.indirectOffset=0,this.attributes={},this.morphAttributes={},this.morphTargetsRelative=!1,this.groups=[],this.boundingBox=null,this.boundingSphere=null,this.drawRange={start:0,count:1/0},this.userData={},this._transformed=!1}getIndex(){return this.index}setIndex(t){return Array.isArray(t)?this.index=new(lh(t)?Qi:Ki)(t,1):this.index=t,this}setIndirect(t,e=0){return this.indirect=t,this.indirectOffset=e,this}getIndirect(){return this.indirect}getAttribute(t){return this.attributes[t]}setAttribute(t,e){return this.attributes[t]=e,this}deleteAttribute(t){return delete this.attributes[t],this}hasAttribute(t){return this.attributes[t]!==void 0}addGroup(t,e,n=0){this.groups.push({start:t,count:e,materialIndex:n})}clearGroups(){this.groups=[]}setDrawRange(t,e){this.drawRange.start=t,this.drawRange.count=e}applyMatrix4(t){let e=this.attributes.position;e!==void 0&&(e.applyMatrix4(t),e.needsUpdate=!0);let n=this.attributes.normal;if(n!==void 0){let r=new It().getNormalMatrix(t);n.applyNormalMatrix(r),n.needsUpdate=!0}let s=this.attributes.tangent;return s!==void 0&&(s.transformDirection(t),s.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this._transformed=!0,this}applyQuaternion(t){return qe.makeRotationFromQuaternion(t),this.applyMatrix4(qe),this}rotateX(t){return qe.makeRotationX(t),this.applyMatrix4(qe),this}rotateY(t){return qe.makeRotationY(t),this.applyMatrix4(qe),this}rotateZ(t){return qe.makeRotationZ(t),this.applyMatrix4(qe),this}translate(t,e,n){return qe.makeTranslation(t,e,n),this.applyMatrix4(qe),this}scale(t,e,n){return qe.makeScale(t,e,n),this.applyMatrix4(qe),this}lookAt(t){return Va.lookAt(t),Va.updateMatrix(),this.applyMatrix4(Va.matrix),this}center(){return this.computeBoundingBox(),this.boundingBox.getCenter(gi).negate(),this.translate(gi.x,gi.y,gi.z),this}setFromPoints(t){let e=this.getAttribute("position");if(e===void 0){let n=[];for(let s=0,r=t.length;s<r;s++){let a=t[s];n.push(a.x,a.y,a.z||0)}this.setAttribute("position",new ye(n,3))}else{let n=Math.min(t.length,e.count);for(let s=0;s<n;s++){let r=t[s];e.setXYZ(s,r.x,r.y,r.z||0)}t.length>e.count&&wt("BufferGeometry: Buffer size too small for points data. Use .dispose() and create a new geometry."),e.needsUpdate=!0}return this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new On);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ct("BufferGeometry.computeBoundingBox(): GLBufferAttribute requires a manual bounding box.",this),this.boundingBox.set(new O(-1/0,-1/0,-1/0),new O(1/0,1/0,1/0));return}if(t!==void 0){if(this.boundingBox.setFromBufferAttribute(t),e)for(let n=0,s=e.length;n<s;n++){let r=e[n];Oe.setFromBufferAttribute(r),this.morphTargetsRelative?(ge.addVectors(this.boundingBox.min,Oe.min),this.boundingBox.expandByPoint(ge),ge.addVectors(this.boundingBox.max,Oe.max),this.boundingBox.expandByPoint(ge)):(this.boundingBox.expandByPoint(Oe.min),this.boundingBox.expandByPoint(Oe.max))}}else this.boundingBox.makeEmpty();(isNaN(this.boundingBox.min.x)||isNaN(this.boundingBox.min.y)||isNaN(this.boundingBox.min.z))&&Ct('BufferGeometry.computeBoundingBox(): Computed min/max have NaN values. The "position" attribute is likely to have NaN values.',this)}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Qn);let t=this.attributes.position,e=this.morphAttributes.position;if(t&&t.isGLBufferAttribute){Ct("BufferGeometry.computeBoundingSphere(): GLBufferAttribute requires a manual bounding sphere.",this),this.boundingSphere.set(new O,1/0);return}if(t){let n=this.boundingSphere.center;if(Oe.setFromBufferAttribute(t),e)for(let r=0,a=e.length;r<a;r++){let o=e[r];Gi.setFromBufferAttribute(o),this.morphTargetsRelative?(ge.addVectors(Oe.min,Gi.min),Oe.expandByPoint(ge),ge.addVectors(Oe.max,Gi.max),Oe.expandByPoint(ge)):(Oe.expandByPoint(Gi.min),Oe.expandByPoint(Gi.max))}Oe.getCenter(n);let s=0;for(let r=0,a=t.count;r<a;r++)ge.fromBufferAttribute(t,r),s=Math.max(s,n.distanceToSquared(ge));if(e)for(let r=0,a=e.length;r<a;r++){let o=e[r],c=this.morphTargetsRelative;for(let l=0,h=o.count;l<h;l++)ge.fromBufferAttribute(o,l),c&&(gi.fromBufferAttribute(t,l),ge.add(gi)),s=Math.max(s,n.distanceToSquared(ge))}this.boundingSphere.radius=Math.sqrt(s),isNaN(this.boundingSphere.radius)&&Ct('BufferGeometry.computeBoundingSphere(): Computed radius is NaN. The "position" attribute is likely to have NaN values.',this)}}computeTangents(){let t=this.index,e=this.attributes;if(t===null||e.position===void 0||e.normal===void 0||e.uv===void 0){Ct("BufferGeometry: .computeTangents() failed. Missing required attributes (index, position, normal or uv)");return}let n=e.position,s=e.normal,r=e.uv,a=this.getAttribute("tangent");(a===void 0||a.count!==n.count)&&(a=new hn(new Float32Array(4*n.count),4),this.setAttribute("tangent",a));let o=[],c=[],l=new Uint8Array(n.count);for(let B=0;B<n.count;B++)o[B]=new O,c[B]=new O;let h=new O,p=new O,u=new O,d=new zt,_=new zt,y=new zt,m=new O,f=new O;function S(B,P,D){l[B]=l[P]=l[D]=1,h.fromBufferAttribute(n,B),p.fromBufferAttribute(n,P),u.fromBufferAttribute(n,D),d.fromBufferAttribute(r,B),_.fromBufferAttribute(r,P),y.fromBufferAttribute(r,D),p.sub(h),u.sub(h),_.sub(d),y.sub(d);let k=1/(_.x*y.y-y.x*_.y);isFinite(k)&&(m.copy(p).multiplyScalar(y.y).addScaledVector(u,-_.y).multiplyScalar(k),f.copy(u).multiplyScalar(_.x).addScaledVector(p,-y.x).multiplyScalar(k),o[B].add(m),o[P].add(m),o[D].add(m),c[B].add(f),c[P].add(f),c[D].add(f))}let R=this.groups;R.length===0&&(R=[{start:0,count:t.count}]);for(let B=0,P=R.length;B<P;++B){let D=R[B],k=D.start,q=D.count;for(let I=k,W=k+q;I<W;I+=3)S(t.getX(I+0),t.getX(I+1),t.getX(I+2))}let T=new O,E=new O,A=new O,g=new O;function M(B){A.fromBufferAttribute(s,B),g.copy(A);let P=o[B];T.copy(P),T.sub(A.multiplyScalar(A.dot(P))).normalize(),E.crossVectors(g,P);let k=E.dot(c[B])<0?-1:1;a.setXYZW(B,T.x,T.y,T.z,k)}for(let B=0,P=n.count;B<P;++B)l[B]&&M(B);this._transformed=!0}computeVertexNormals(){let t=this.index,e=this.getAttribute("position");if(e!==void 0){let n=this.getAttribute("normal");if(n===void 0||n.count!==e.count)n=new hn(new Float32Array(e.count*3),3),this.setAttribute("normal",n);else for(let u=0,d=n.count;u<d;u++)n.setXYZ(u,0,0,0);let s=new O,r=new O,a=new O,o=new O,c=new O,l=new O,h=new O,p=new O;if(t)for(let u=0,d=t.count;u<d;u+=3){let _=t.getX(u+0),y=t.getX(u+1),m=t.getX(u+2);s.fromBufferAttribute(e,_),r.fromBufferAttribute(e,y),a.fromBufferAttribute(e,m),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),o.fromBufferAttribute(n,_),c.fromBufferAttribute(n,y),l.fromBufferAttribute(n,m),o.add(h),c.add(h),l.add(h),n.setXYZ(_,o.x,o.y,o.z),n.setXYZ(y,c.x,c.y,c.z),n.setXYZ(m,l.x,l.y,l.z)}else for(let u=0,d=e.count;u<d;u+=3)s.fromBufferAttribute(e,u+0),r.fromBufferAttribute(e,u+1),a.fromBufferAttribute(e,u+2),h.subVectors(a,r),p.subVectors(s,r),h.cross(p),n.setXYZ(u+0,h.x,h.y,h.z),n.setXYZ(u+1,h.x,h.y,h.z),n.setXYZ(u+2,h.x,h.y,h.z);this.normalizeNormals(),n.needsUpdate=!0}}normalizeNormals(){let t=this.attributes.normal;for(let e=0,n=t.count;e<n;e++)ge.fromBufferAttribute(t,e),ge.normalize(),t.setXYZ(e,ge.x,ge.y,ge.z)}toNonIndexed(){function t(o,c){let l=o.array,h=o.itemSize,p=o.normalized,u=new l.constructor(c.length*h),d=0,_=0;for(let y=0,m=c.length;y<m;y++){o.isInterleavedBufferAttribute?d=c[y]*o.data.stride+o.offset:d=c[y]*h;for(let f=0;f<h;f++)u[_++]=l[d++]}return new hn(u,h,p)}if(this.index===null)return wt("BufferGeometry.toNonIndexed(): BufferGeometry is already non-indexed."),this;let e=new i,n=this.index.array,s=this.attributes;for(let o in s){let c=s[o],l=t(c,n);e.setAttribute(o,l)}let r=this.morphAttributes;for(let o in r){let c=[],l=r[o];for(let h=0,p=l.length;h<p;h++){let u=l[h],d=t(u,n);c.push(d)}e.morphAttributes[o]=c}e.morphTargetsRelative=this.morphTargetsRelative;let a=this.groups;for(let o=0,c=a.length;o<c;o++){let l=a[o];e.addGroup(l.start,l.count,l.materialIndex)}return e}toJSON(){let t={metadata:{version:4.7,type:"BufferGeometry",generator:"BufferGeometry.toJSON"}};if(t.uuid=this.uuid,t.type=this.parameters!==void 0&&this._transformed===!0?"BufferGeometry":this.type,t.name=this.name,Object.keys(this.userData).length>0&&(t.userData=this.userData),this.parameters!==void 0&&this._transformed!==!0){let c=this.parameters;for(let l in c)c[l]!==void 0&&(t[l]=c[l]);return t}t.data={attributes:{}};let e=this.index;e!==null&&(t.data.index={type:e.array.constructor.name,array:Array.prototype.slice.call(e.array)});let n=this.attributes;for(let c in n){let l=n[c];t.data.attributes[c]=l.toJSON(t.data)}let s={},r=!1;for(let c in this.morphAttributes){let l=this.morphAttributes[c],h=[];for(let p=0,u=l.length;p<u;p++){let d=l[p];h.push(d.toJSON(t.data))}h.length>0&&(s[c]=h,r=!0)}r&&(t.data.morphAttributes=s,t.data.morphTargetsRelative=this.morphTargetsRelative);let a=this.groups;a.length>0&&(t.data.groups=JSON.parse(JSON.stringify(a)));let o=this.boundingSphere;return o!==null&&(t.data.boundingSphere=o.toJSON()),t}clone(){return new this.constructor().copy(this)}copy(t){this.index=null,this.attributes={},this.morphAttributes={},this.groups=[],this.boundingBox=null,this.boundingSphere=null;let e={};this.name=t.name;let n=t.index;n!==null&&this.setIndex(n.clone());let s=t.attributes;for(let l in s){let h=s[l];this.setAttribute(l,h.clone(e))}let r=t.morphAttributes;for(let l in r){let h=[],p=r[l];for(let u=0,d=p.length;u<d;u++)h.push(p[u].clone(e));this.morphAttributes[l]=h}this.morphTargetsRelative=t.morphTargetsRelative;let a=t.groups;for(let l=0,h=a.length;l<h;l++){let p=a[l];this.addGroup(p.start,p.count,p.materialIndex)}let o=t.boundingBox;o!==null&&(this.boundingBox=o.clone());let c=t.boundingSphere;return c!==null&&(this.boundingSphere=c.clone()),this.drawRange.start=t.drawRange.start,this.drawRange.count=t.drawRange.count,this.userData=t.userData,this._transformed=t._transformed,this}dispose(){this.dispatchEvent({type:"dispose"})}};var Ha=new O,Eh=new O,wh=new It,nn=class{constructor(t=new O(1,0,0),e=0){this.isPlane=!0,this.normal=t,this.constant=e}set(t,e){return this.normal.copy(t),this.constant=e,this}setComponents(t,e,n,s){return this.normal.set(t,e,n),this.constant=s,this}setFromNormalAndCoplanarPoint(t,e){return this.normal.copy(t),this.constant=-e.dot(this.normal),this}setFromCoplanarPoints(t,e,n){let s=Ha.subVectors(n,e).cross(Eh.subVectors(t,e)).normalize();return this.setFromNormalAndCoplanarPoint(s,t),this}copy(t){return this.normal.copy(t.normal),this.constant=t.constant,this}normalize(){let t=1/this.normal.length();return this.normal.multiplyScalar(t),this.constant*=t,this}negate(){return this.constant*=-1,this.normal.negate(),this}distanceToPoint(t){return this.normal.dot(t)+this.constant}distanceToSphere(t){return this.distanceToPoint(t.center)-t.radius}projectPoint(t,e){return e.copy(t).addScaledVector(this.normal,-this.distanceToPoint(t))}intersectLine(t,e,n=!0){let s=t.delta(Ha),r=this.normal.dot(s);if(r===0)return this.distanceToPoint(t.start)===0?e.copy(t.start):null;let a=-(t.start.dot(this.normal)+this.constant)/r;return n===!0&&(a<0||a>1)?null:e.copy(t.start).addScaledVector(s,a)}intersectsLine(t){let e=this.distanceToPoint(t.start),n=this.distanceToPoint(t.end);return e<0&&n>0||n<0&&e>0}intersectsBox(t){return t.intersectsPlane(this)}intersectsSphere(t){return t.intersectsPlane(this)}coplanarPoint(t){return t.copy(this.normal).multiplyScalar(-this.constant)}applyMatrix4(t,e){let n=e||wh.getNormalMatrix(t),s=this.coplanarPoint(Ha).applyMatrix4(t),r=this.normal.applyMatrix3(n).normalize();return this.constant=-s.dot(r),this}translate(t){return this.constant-=t.dot(this.normal),this}equals(t){return t.normal.equals(this.normal)&&t.constant===this.constant}clone(){return new this.constructor().copy(this)}toJSON(){return{normal:this.normal.toArray(),constant:this.constant}}fromJSON(t){return this.normal.fromArray(t.normal),this.constant=t.constant,this}},Rh=0,En=class extends un{constructor(){super(),this.isMaterial=!0,Object.defineProperty(this,"id",{value:Rh++}),this.uuid=bs(),this.name="",this.type="Material",this.blending=Hn,this.side=Vn,this.vertexColors=!1,this.opacity=1,this.transparent=!1,this.alphaHash=!1,this.blendSrc=lo,this.blendDst=co,this.blendEquation=ii,this.blendSrcAlpha=null,this.blendDstAlpha=null,this.blendEquationAlpha=null,this.blendColor=new Ft(0,0,0),this.blendAlpha=0,this.depthFunc=Si,this.depthTest=!0,this.depthWrite=!0,this.stencilWriteMask=255,this.stencilFunc=ic,this.stencilRef=0,this.stencilFuncMask=255,this.stencilFail=js,this.stencilZFail=js,this.stencilZPass=js,this.stencilWrite=!1,this.clippingPlanes=null,this.clipIntersection=!1,this.clipShadows=!1,this.shadowSide=null,this.colorWrite=!0,this.precision=null,this.polygonOffset=!1,this.polygonOffsetFactor=0,this.polygonOffsetUnits=0,this.dithering=!1,this.alphaToCoverage=!1,this.premultipliedAlpha=!1,this.forceSinglePass=!1,this.allowOverride=!0,this.visible=!0,this.toneMapped=!0,this.userData={},this.version=0,this._alphaTest=0}get alphaTest(){return this._alphaTest}set alphaTest(t){this._alphaTest>0!=t>0&&this.version++,this._alphaTest=t}onBeforeRender(){}onBeforeCompile(){}customProgramCacheKey(){return this.onBeforeCompile.toString()}setValues(t){if(t!==void 0)for(let e in t){let n=t[e];if(n===void 0){wt(`Material: parameter '${e}' has value of undefined.`);continue}let s=this[e];if(s===void 0){wt(`Material: '${e}' is not a property of THREE.${this.type}.`);continue}s&&s.isColor?s.set(n):s&&s.isVector2&&n&&n.isVector2||s&&s.isEuler&&n&&n.isEuler||s&&s.isVector3&&n&&n.isVector3?s.copy(n):this[e]=n}}toJSON(t){let e=t===void 0||typeof t=="string";e&&(t={textures:{},images:{}});let n={metadata:{version:4.7,type:"Material",generator:"Material.toJSON"}};n.uuid=this.uuid,n.type=this.type,n.blending=this.blending,n.side=this.side,n.shadowSide=this.shadowSide,n.vertexColors=this.vertexColors,n.opacity=this.opacity,n.transparent=this.transparent,n.blendSrc=this.blendSrc,n.blendDst=this.blendDst,n.blendEquation=this.blendEquation,n.blendSrcAlpha=this.blendSrcAlpha,n.blendDstAlpha=this.blendDstAlpha,n.blendEquationAlpha=this.blendEquationAlpha,n.blendColor=this.blendColor.getHex(),n.blendAlpha=this.blendAlpha,n.depthFunc=this.depthFunc,n.depthTest=this.depthTest,n.depthWrite=this.depthWrite,n.colorWrite=this.colorWrite,n.clipIntersection=this.clipIntersection,n.clipShadows=this.clipShadows,n.stencilWriteMask=this.stencilWriteMask,n.stencilFunc=this.stencilFunc,n.stencilRef=this.stencilRef,n.stencilFuncMask=this.stencilFuncMask,n.stencilFail=this.stencilFail,n.stencilZFail=this.stencilZFail,n.stencilZPass=this.stencilZPass,n.stencilWrite=this.stencilWrite,n.polygonOffset=this.polygonOffset,n.polygonOffsetFactor=this.polygonOffsetFactor,n.polygonOffsetUnits=this.polygonOffsetUnits,n.dithering=this.dithering,n.alphaTest=this.alphaTest,n.alphaHash=this.alphaHash,n.alphaToCoverage=this.alphaToCoverage,n.premultipliedAlpha=this.premultipliedAlpha,n.forceSinglePass=this.forceSinglePass,n.allowOverride=this.allowOverride,n.visible=this.visible,n.toneMapped=this.toneMapped,n.name=this.name,this.color&&this.color.isColor&&(n.color=this.color.getHex()),this.roughness!==void 0&&(n.roughness=this.roughness),this.metalness!==void 0&&(n.metalness=this.metalness),this.sheen!==void 0&&(n.sheen=this.sheen),this.sheenColor&&this.sheenColor.isColor&&(n.sheenColor=this.sheenColor.getHex()),this.sheenRoughness!==void 0&&(n.sheenRoughness=this.sheenRoughness),this.emissive&&this.emissive.isColor&&(n.emissive=this.emissive.getHex()),this.emissiveIntensity!==void 0&&(n.emissiveIntensity=this.emissiveIntensity),this.specular&&this.specular.isColor&&(n.specular=this.specular.getHex()),this.specularIntensity!==void 0&&(n.specularIntensity=this.specularIntensity),this.specularColor&&this.specularColor.isColor&&(n.specularColor=this.specularColor.getHex()),this.shininess!==void 0&&(n.shininess=this.shininess),this.clearcoat!==void 0&&(n.clearcoat=this.clearcoat),this.clearcoatRoughness!==void 0&&(n.clearcoatRoughness=this.clearcoatRoughness),this.diffuseRoughness!==void 0&&(n.diffuseRoughness=this.diffuseRoughness),this.diffuseRoughnessMap&&this.diffuseRoughnessMap.isTexture&&(n.diffuseRoughnessMap=this.diffuseRoughnessMap.toJSON(t).uuid),this.clearcoatMap&&this.clearcoatMap.isTexture&&(n.clearcoatMap=this.clearcoatMap.toJSON(t).uuid),this.clearcoatRoughnessMap&&this.clearcoatRoughnessMap.isTexture&&(n.clearcoatRoughnessMap=this.clearcoatRoughnessMap.toJSON(t).uuid),this.clearcoatNormalMap&&this.clearcoatNormalMap.isTexture&&(n.clearcoatNormalMap=this.clearcoatNormalMap.toJSON(t).uuid,n.clearcoatNormalScale=this.clearcoatNormalScale.toArray()),this.sheenColorMap&&this.sheenColorMap.isTexture&&(n.sheenColorMap=this.sheenColorMap.toJSON(t).uuid),this.sheenRoughnessMap&&this.sheenRoughnessMap.isTexture&&(n.sheenRoughnessMap=this.sheenRoughnessMap.toJSON(t).uuid),this.dispersion!==void 0&&(n.dispersion=this.dispersion),this.retroreflectivity!==void 0&&(n.retroreflectivity=this.retroreflectivity),this.iridescence!==void 0&&(n.iridescence=this.iridescence),this.iridescenceIOR!==void 0&&(n.iridescenceIOR=this.iridescenceIOR),this.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=this.iridescenceThicknessMinimum),this.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=this.iridescenceThicknessMaximum),this.iridescenceMap&&this.iridescenceMap.isTexture&&(n.iridescenceMap=this.iridescenceMap.toJSON(t).uuid),this.iridescenceThicknessMap&&this.iridescenceThicknessMap.isTexture&&(n.iridescenceThicknessMap=this.iridescenceThicknessMap.toJSON(t).uuid),this.anisotropy!==void 0&&(n.anisotropy=this.anisotropy),this.anisotropyRotation!==void 0&&(n.anisotropyRotation=this.anisotropyRotation),this.anisotropyMap&&this.anisotropyMap.isTexture&&(n.anisotropyMap=this.anisotropyMap.toJSON(t).uuid),this.map&&this.map.isTexture&&(n.map=this.map.toJSON(t).uuid),this.matcap&&this.matcap.isTexture&&(n.matcap=this.matcap.toJSON(t).uuid),this.alphaMap&&this.alphaMap.isTexture&&(n.alphaMap=this.alphaMap.toJSON(t).uuid),this.lightMap&&this.lightMap.isTexture&&(n.lightMap=this.lightMap.toJSON(t).uuid,n.lightMapIntensity=this.lightMapIntensity),this.aoMap&&this.aoMap.isTexture&&(n.aoMap=this.aoMap.toJSON(t).uuid,n.aoMapIntensity=this.aoMapIntensity),this.bumpMap&&this.bumpMap.isTexture&&(n.bumpMap=this.bumpMap.toJSON(t).uuid,n.bumpScale=this.bumpScale),this.normalMap&&this.normalMap.isTexture&&(n.normalMap=this.normalMap.toJSON(t).uuid,n.normalMapType=this.normalMapType,n.normalScale=this.normalScale.toArray()),this.displacementMap&&this.displacementMap.isTexture&&(n.displacementMap=this.displacementMap.toJSON(t).uuid,n.displacementScale=this.displacementScale,n.displacementBias=this.displacementBias),this.roughnessMap&&this.roughnessMap.isTexture&&(n.roughnessMap=this.roughnessMap.toJSON(t).uuid),this.metalnessMap&&this.metalnessMap.isTexture&&(n.metalnessMap=this.metalnessMap.toJSON(t).uuid),this.emissiveMap&&this.emissiveMap.isTexture&&(n.emissiveMap=this.emissiveMap.toJSON(t).uuid),this.specularMap&&this.specularMap.isTexture&&(n.specularMap=this.specularMap.toJSON(t).uuid),this.specularIntensityMap&&this.specularIntensityMap.isTexture&&(n.specularIntensityMap=this.specularIntensityMap.toJSON(t).uuid),this.specularColorMap&&this.specularColorMap.isTexture&&(n.specularColorMap=this.specularColorMap.toJSON(t).uuid),this.envMap&&this.envMap.isTexture&&(n.envMap=this.envMap.toJSON(t).uuid,this.combine!==void 0&&(n.combine=this.combine)),this.envMapRotation!==void 0&&(n.envMapRotation=this.envMapRotation.toArray()),this.envMapIntensity!==void 0&&(n.envMapIntensity=this.envMapIntensity),this.reflectivity!==void 0&&(n.reflectivity=this.reflectivity),this.refractionRatio!==void 0&&(n.refractionRatio=this.refractionRatio),this.gradientMap&&this.gradientMap.isTexture&&(n.gradientMap=this.gradientMap.toJSON(t).uuid),this.transmission!==void 0&&(n.transmission=this.transmission),this.transmissionMap&&this.transmissionMap.isTexture&&(n.transmissionMap=this.transmissionMap.toJSON(t).uuid),this.thickness!==void 0&&(n.thickness=this.thickness),this.thicknessMap&&this.thicknessMap.isTexture&&(n.thicknessMap=this.thicknessMap.toJSON(t).uuid),this.attenuationDistance!==void 0&&(n.attenuationDistance=this.attenuationDistance),this.attenuationColor!==void 0&&(n.attenuationColor=this.attenuationColor.getHex()),this.size!==void 0&&(n.size=this.size),this.sizeAttenuation!==void 0&&(n.sizeAttenuation=this.sizeAttenuation),Array.isArray(this.clippingPlanes)&&this.clippingPlanes.length>0&&(n.clippingPlanes=this.clippingPlanes.map(r=>r.toJSON())),this.rotation!==void 0&&(n.rotation=this.rotation),this.depthPacking!==void 0&&(n.depthPacking=this.depthPacking),this.linewidth!==void 0&&(n.linewidth=this.linewidth),this.linecap!==void 0&&(n.linecap=this.linecap),this.linejoin!==void 0&&(n.linejoin=this.linejoin),this.dashSize!==void 0&&(n.dashSize=this.dashSize),this.gapSize!==void 0&&(n.gapSize=this.gapSize),this.scale!==void 0&&(n.scale=this.scale),this.wireframe!==void 0&&(n.wireframe=this.wireframe),this.wireframeLinewidth!==void 0&&(n.wireframeLinewidth=this.wireframeLinewidth),this.wireframeLinecap!==void 0&&(n.wireframeLinecap=this.wireframeLinecap),this.wireframeLinejoin!==void 0&&(n.wireframeLinejoin=this.wireframeLinejoin),this.flatShading!==void 0&&(n.flatShading=this.flatShading),this.fog!==void 0&&(n.fog=this.fog),Object.keys(this.userData).length>0&&(n.userData=this.userData);function s(r){let a=[];for(let o in r){let c=r[o];delete c.metadata,a.push(c)}return a}if(e){let r=s(t.textures),a=s(t.images);r.length>0&&(n.textures=r),a.length>0&&(n.images=a)}return n}fromJSON(t,e){if(t.uuid!==void 0&&(this.uuid=t.uuid),t.name!==void 0&&(this.name=t.name),t.color!==void 0&&this.color!==void 0&&this.color.setHex(t.color),t.roughness!==void 0&&(this.roughness=t.roughness),t.metalness!==void 0&&(this.metalness=t.metalness),t.sheen!==void 0&&(this.sheen=t.sheen),t.sheenColor!==void 0&&(this.sheenColor=new Ft().setHex(t.sheenColor)),t.sheenRoughness!==void 0&&(this.sheenRoughness=t.sheenRoughness),t.emissive!==void 0&&this.emissive!==void 0&&this.emissive.setHex(t.emissive),t.specular!==void 0&&this.specular!==void 0&&this.specular.setHex(t.specular),t.specularIntensity!==void 0&&(this.specularIntensity=t.specularIntensity),t.specularColor!==void 0&&this.specularColor!==void 0&&this.specularColor.setHex(t.specularColor),t.shininess!==void 0&&(this.shininess=t.shininess),t.clearcoat!==void 0&&(this.clearcoat=t.clearcoat),t.clearcoatRoughness!==void 0&&(this.clearcoatRoughness=t.clearcoatRoughness),t.diffuseRoughness!==void 0&&(this.diffuseRoughness=t.diffuseRoughness),t.dispersion!==void 0&&(this.dispersion=t.dispersion),t.retroreflectivity!==void 0&&(this.retroreflectivity=t.retroreflectivity),t.iridescence!==void 0&&(this.iridescence=t.iridescence),t.iridescenceIOR!==void 0&&(this.iridescenceIOR=t.iridescenceIOR),t.iridescenceThicknessMinimum!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessMinimum),t.iridescenceThicknessMaximum!==void 0&&(this.iridescenceThicknessMaximum=t.iridescenceThicknessMaximum),t.iridescenceThicknessRange!==void 0&&(this.iridescenceThicknessMinimum=t.iridescenceThicknessRange[0],this.iridescenceThicknessMaximum=t.iridescenceThicknessRange[1]),t.transmission!==void 0&&(this.transmission=t.transmission),t.thickness!==void 0&&(this.thickness=t.thickness),t.attenuationDistance!==void 0&&(this.attenuationDistance=t.attenuationDistance),t.attenuationColor!==void 0&&this.attenuationColor!==void 0&&this.attenuationColor.setHex(t.attenuationColor),t.anisotropy!==void 0&&(this.anisotropy=t.anisotropy),t.anisotropyRotation!==void 0&&(this.anisotropyRotation=t.anisotropyRotation),t.fog!==void 0&&(this.fog=t.fog),t.flatShading!==void 0&&(this.flatShading=t.flatShading),t.blending!==void 0&&(this.blending=t.blending),t.combine!==void 0&&(this.combine=t.combine),t.side!==void 0&&(this.side=t.side),t.shadowSide!==void 0&&(this.shadowSide=t.shadowSide),t.opacity!==void 0&&(this.opacity=t.opacity),t.transparent!==void 0&&(this.transparent=t.transparent),t.alphaTest!==void 0&&(this.alphaTest=t.alphaTest),t.alphaHash!==void 0&&(this.alphaHash=t.alphaHash),t.depthFunc!==void 0&&(this.depthFunc=t.depthFunc),t.depthTest!==void 0&&(this.depthTest=t.depthTest),t.depthWrite!==void 0&&(this.depthWrite=t.depthWrite),t.colorWrite!==void 0&&(this.colorWrite=t.colorWrite),t.clippingPlanes!==void 0&&(this.clippingPlanes=t.clippingPlanes.map(n=>new nn().fromJSON(n))),t.clipIntersection!==void 0&&(this.clipIntersection=t.clipIntersection),t.clipShadows!==void 0&&(this.clipShadows=t.clipShadows),t.depthPacking!==void 0&&(this.depthPacking=t.depthPacking),t.blendSrc!==void 0&&(this.blendSrc=t.blendSrc),t.blendDst!==void 0&&(this.blendDst=t.blendDst),t.blendEquation!==void 0&&(this.blendEquation=t.blendEquation),t.blendSrcAlpha!==void 0&&(this.blendSrcAlpha=t.blendSrcAlpha),t.blendDstAlpha!==void 0&&(this.blendDstAlpha=t.blendDstAlpha),t.blendEquationAlpha!==void 0&&(this.blendEquationAlpha=t.blendEquationAlpha),t.blendColor!==void 0&&this.blendColor!==void 0&&this.blendColor.setHex(t.blendColor),t.blendAlpha!==void 0&&(this.blendAlpha=t.blendAlpha),t.stencilWriteMask!==void 0&&(this.stencilWriteMask=t.stencilWriteMask),t.stencilFunc!==void 0&&(this.stencilFunc=t.stencilFunc),t.stencilRef!==void 0&&(this.stencilRef=t.stencilRef),t.stencilFuncMask!==void 0&&(this.stencilFuncMask=t.stencilFuncMask),t.stencilFail!==void 0&&(this.stencilFail=t.stencilFail),t.stencilZFail!==void 0&&(this.stencilZFail=t.stencilZFail),t.stencilZPass!==void 0&&(this.stencilZPass=t.stencilZPass),t.stencilWrite!==void 0&&(this.stencilWrite=t.stencilWrite),t.wireframe!==void 0&&(this.wireframe=t.wireframe),t.wireframeLinewidth!==void 0&&(this.wireframeLinewidth=t.wireframeLinewidth),t.wireframeLinecap!==void 0&&(this.wireframeLinecap=t.wireframeLinecap),t.wireframeLinejoin!==void 0&&(this.wireframeLinejoin=t.wireframeLinejoin),t.rotation!==void 0&&(this.rotation=t.rotation),t.linewidth!==void 0&&(this.linewidth=t.linewidth),t.linecap!==void 0&&(this.linecap=t.linecap),t.linejoin!==void 0&&(this.linejoin=t.linejoin),t.dashSize!==void 0&&(this.dashSize=t.dashSize),t.gapSize!==void 0&&(this.gapSize=t.gapSize),t.scale!==void 0&&(this.scale=t.scale),t.polygonOffset!==void 0&&(this.polygonOffset=t.polygonOffset),t.polygonOffsetFactor!==void 0&&(this.polygonOffsetFactor=t.polygonOffsetFactor),t.polygonOffsetUnits!==void 0&&(this.polygonOffsetUnits=t.polygonOffsetUnits),t.dithering!==void 0&&(this.dithering=t.dithering),t.alphaToCoverage!==void 0&&(this.alphaToCoverage=t.alphaToCoverage),t.premultipliedAlpha!==void 0&&(this.premultipliedAlpha=t.premultipliedAlpha),t.forceSinglePass!==void 0&&(this.forceSinglePass=t.forceSinglePass),t.allowOverride!==void 0&&(this.allowOverride=t.allowOverride),t.visible!==void 0&&(this.visible=t.visible),t.toneMapped!==void 0&&(this.toneMapped=t.toneMapped),t.userData!==void 0&&(this.userData=t.userData),t.vertexColors!==void 0&&(typeof t.vertexColors=="number"?this.vertexColors=t.vertexColors>0:this.vertexColors=t.vertexColors),t.size!==void 0&&(this.size=t.size),t.sizeAttenuation!==void 0&&(this.sizeAttenuation=t.sizeAttenuation),t.map!==void 0&&(this.map=e[t.map]||null),t.matcap!==void 0&&(this.matcap=e[t.matcap]||null),t.alphaMap!==void 0&&(this.alphaMap=e[t.alphaMap]||null),t.bumpMap!==void 0&&(this.bumpMap=e[t.bumpMap]||null),t.bumpScale!==void 0&&(this.bumpScale=t.bumpScale),t.normalMap!==void 0&&(this.normalMap=e[t.normalMap]||null),t.normalMapType!==void 0&&(this.normalMapType=t.normalMapType),t.normalScale!==void 0){let n=t.normalScale;Array.isArray(n)===!1&&(n=[n,n]),this.normalScale=new zt().fromArray(n)}return t.displacementMap!==void 0&&(this.displacementMap=e[t.displacementMap]||null),t.displacementScale!==void 0&&(this.displacementScale=t.displacementScale),t.displacementBias!==void 0&&(this.displacementBias=t.displacementBias),t.roughnessMap!==void 0&&(this.roughnessMap=e[t.roughnessMap]||null),t.metalnessMap!==void 0&&(this.metalnessMap=e[t.metalnessMap]||null),t.emissiveMap!==void 0&&(this.emissiveMap=e[t.emissiveMap]||null),t.emissiveIntensity!==void 0&&(this.emissiveIntensity=t.emissiveIntensity),t.specularMap!==void 0&&(this.specularMap=e[t.specularMap]||null),t.specularIntensityMap!==void 0&&(this.specularIntensityMap=e[t.specularIntensityMap]||null),t.specularColorMap!==void 0&&(this.specularColorMap=e[t.specularColorMap]||null),t.envMap!==void 0&&(this.envMap=e[t.envMap]||null),t.envMapRotation!==void 0&&this.envMapRotation.fromArray(t.envMapRotation),t.envMapIntensity!==void 0&&(this.envMapIntensity=t.envMapIntensity),t.reflectivity!==void 0&&(this.reflectivity=t.reflectivity),t.refractionRatio!==void 0&&(this.refractionRatio=t.refractionRatio),t.lightMap!==void 0&&(this.lightMap=e[t.lightMap]||null),t.lightMapIntensity!==void 0&&(this.lightMapIntensity=t.lightMapIntensity),t.aoMap!==void 0&&(this.aoMap=e[t.aoMap]||null),t.aoMapIntensity!==void 0&&(this.aoMapIntensity=t.aoMapIntensity),t.gradientMap!==void 0&&(this.gradientMap=e[t.gradientMap]||null),t.clearcoatMap!==void 0&&(this.clearcoatMap=e[t.clearcoatMap]||null),t.clearcoatRoughnessMap!==void 0&&(this.clearcoatRoughnessMap=e[t.clearcoatRoughnessMap]||null),t.clearcoatNormalMap!==void 0&&(this.clearcoatNormalMap=e[t.clearcoatNormalMap]||null),t.clearcoatNormalScale!==void 0&&(this.clearcoatNormalScale=new zt().fromArray(t.clearcoatNormalScale)),t.diffuseRoughnessMap!==void 0&&(this.diffuseRoughnessMap=e[t.diffuseRoughnessMap]||null),t.iridescenceMap!==void 0&&(this.iridescenceMap=e[t.iridescenceMap]||null),t.iridescenceThicknessMap!==void 0&&(this.iridescenceThicknessMap=e[t.iridescenceThicknessMap]||null),t.transmissionMap!==void 0&&(this.transmissionMap=e[t.transmissionMap]||null),t.thicknessMap!==void 0&&(this.thicknessMap=e[t.thicknessMap]||null),t.anisotropyMap!==void 0&&(this.anisotropyMap=e[t.anisotropyMap]||null),t.sheenColorMap!==void 0&&(this.sheenColorMap=e[t.sheenColorMap]||null),t.sheenRoughnessMap!==void 0&&(this.sheenRoughnessMap=e[t.sheenRoughnessMap]||null),this}clone(){return new this.constructor().copy(this)}copy(t){this.name=t.name,this.blending=t.blending,this.side=t.side,this.vertexColors=t.vertexColors,this.opacity=t.opacity,this.transparent=t.transparent,this.blendSrc=t.blendSrc,this.blendDst=t.blendDst,this.blendEquation=t.blendEquation,this.blendSrcAlpha=t.blendSrcAlpha,this.blendDstAlpha=t.blendDstAlpha,this.blendEquationAlpha=t.blendEquationAlpha,this.blendColor.copy(t.blendColor),this.blendAlpha=t.blendAlpha,this.depthFunc=t.depthFunc,this.depthTest=t.depthTest,this.depthWrite=t.depthWrite,this.stencilWriteMask=t.stencilWriteMask,this.stencilFunc=t.stencilFunc,this.stencilRef=t.stencilRef,this.stencilFuncMask=t.stencilFuncMask,this.stencilFail=t.stencilFail,this.stencilZFail=t.stencilZFail,this.stencilZPass=t.stencilZPass,this.stencilWrite=t.stencilWrite;let e=t.clippingPlanes,n=null;if(e!==null){let s=e.length;n=new Array(s);for(let r=0;r!==s;++r)n[r]=e[r].clone()}return this.clippingPlanes=n,this.clipIntersection=t.clipIntersection,this.clipShadows=t.clipShadows,this.shadowSide=t.shadowSide,this.colorWrite=t.colorWrite,this.precision=t.precision,this.polygonOffset=t.polygonOffset,this.polygonOffsetFactor=t.polygonOffsetFactor,this.polygonOffsetUnits=t.polygonOffsetUnits,this.dithering=t.dithering,this.alphaTest=t.alphaTest,this.alphaHash=t.alphaHash,this.alphaToCoverage=t.alphaToCoverage,this.premultipliedAlpha=t.premultipliedAlpha,this.forceSinglePass=t.forceSinglePass,this.allowOverride=t.allowOverride,this.visible=t.visible,this.toneMapped=t.toneMapped,this.userData=JSON.parse(JSON.stringify(t.userData)),this}dispose(){this.dispatchEvent({type:"dispose"})}set needsUpdate(t){t===!0&&this.version++}};var Sn=new O,Wa=new O,Os=new O,Bs=new O,ji=class{constructor(t=new O,e=new O(0,0,-1)){this.origin=t,this.direction=e}set(t,e){return this.origin.copy(t),this.direction.copy(e),this}copy(t){return this.origin.copy(t.origin),this.direction.copy(t.direction),this}at(t,e){return e.copy(this.origin).addScaledVector(this.direction,t)}lookAt(t){return this.direction.copy(t).sub(this.origin).normalize(),this}recast(t){return this.origin.copy(this.at(t,Sn)),this}closestPointToPoint(t,e){e.subVectors(t,this.origin);let n=e.dot(this.direction);return n<0?e.copy(this.origin):e.copy(this.origin).addScaledVector(this.direction,n)}distanceToPoint(t){return Math.sqrt(this.distanceSqToPoint(t))}distanceSqToPoint(t){let e=Sn.subVectors(t,this.origin).dot(this.direction);return e<0?this.origin.distanceToSquared(t):(Sn.copy(this.origin).addScaledVector(this.direction,e),Sn.distanceToSquared(t))}distanceSqToSegment(t,e,n,s){Wa.copy(t).add(e).multiplyScalar(.5),Os.copy(e).sub(t).normalize(),Bs.copy(this.origin).sub(Wa);let r=t.distanceTo(e)*.5,a=-this.direction.dot(Os),o=Bs.dot(this.direction),c=-Bs.dot(Os),l=Bs.lengthSq(),h=Math.abs(1-a*a),p,u,d,_;if(h>0)if(p=a*c-o,u=a*o-c,_=r*h,p>=0)if(u>=-_)if(u<=_){let y=1/h;p*=y,u*=y,d=p*(p+a*u+2*o)+u*(a*p+u+2*c)+l}else u=r,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*c)+l;else u=-r,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*c)+l;else u<=-_?(p=Math.max(0,-(-a*r+o)),u=p>0?-r:Math.min(Math.max(-r,-c),r),d=-p*p+u*(u+2*c)+l):u<=_?(p=0,u=Math.min(Math.max(-r,-c),r),d=u*(u+2*c)+l):(p=Math.max(0,-(a*r+o)),u=p>0?r:Math.min(Math.max(-r,-c),r),d=-p*p+u*(u+2*c)+l);else u=a>0?-r:r,p=Math.max(0,-(a*u+o)),d=-p*p+u*(u+2*c)+l;return n&&n.copy(this.origin).addScaledVector(this.direction,p),s&&s.copy(Wa).addScaledVector(Os,u),d}intersectSphere(t,e){if(t.radius<0)return null;Sn.subVectors(t.center,this.origin);let n=Sn.dot(this.direction),s=Sn.dot(Sn)-n*n,r=t.radius*t.radius;if(s>r)return null;let a=Math.sqrt(r-s),o=n-a,c=n+a;return c<0?null:o<0?this.at(c,e):this.at(o,e)}intersectsSphere(t){return t.radius<0?!1:this.distanceSqToPoint(t.center)<=t.radius*t.radius}distanceToPlane(t){let e=t.normal.dot(this.direction);if(e===0)return t.distanceToPoint(this.origin)===0?0:null;let n=-(this.origin.dot(t.normal)+t.constant)/e;return n>=0?n:null}intersectPlane(t,e){let n=this.distanceToPlane(t);return n===null?null:this.at(n,e)}intersectsPlane(t){let e=t.distanceToPoint(this.origin);return e===0||t.normal.dot(this.direction)*e<0}intersectBox(t,e){let n,s,r,a,o,c,l=1/this.direction.x,h=1/this.direction.y,p=1/this.direction.z,u=this.origin;return l>=0?(n=(t.min.x-u.x)*l,s=(t.max.x-u.x)*l):(n=(t.max.x-u.x)*l,s=(t.min.x-u.x)*l),h>=0?(r=(t.min.y-u.y)*h,a=(t.max.y-u.y)*h):(r=(t.max.y-u.y)*h,a=(t.min.y-u.y)*h),n>a||r>s||((r>n||isNaN(n))&&(n=r),(a<s||isNaN(s))&&(s=a),p>=0?(o=(t.min.z-u.z)*p,c=(t.max.z-u.z)*p):(o=(t.max.z-u.z)*p,c=(t.min.z-u.z)*p),n>c||o>s)||((o>n||n!==n)&&(n=o),(c<s||s!==s)&&(s=c),s<0)?null:this.at(n>=0?n:s,e)}intersectsBox(t){return this.intersectBox(t,Sn)!==null}intersectTriangle(t,e,n,s,r){let a=this.origin,o=this.direction,c=o.x,l=o.y,h=o.z,p=t.x-a.x,u=t.y-a.y,d=t.z-a.z,_=e.x-a.x,y=e.y-a.y,m=e.z-a.z,f=n.x-a.x,S=n.y-a.y,R=n.z-a.z,T=Math.abs(c),E=Math.abs(l),A=Math.abs(h),g,M,B,P,D,k,q,I,W,$,G,et;if(T>=E&&T>=A?(B=c,k=p,W=_,et=f,c>=0?(g=l,M=h,P=u,D=d,q=y,I=m,$=S,G=R):(g=h,M=l,P=d,D=u,q=m,I=y,$=R,G=S)):E>=A?(B=l,k=u,W=y,et=S,l>=0?(g=h,M=c,P=d,D=p,q=m,I=_,$=R,G=f):(g=c,M=h,P=p,D=d,q=_,I=m,$=f,G=R)):(B=h,k=d,W=m,et=R,h>=0?(g=c,M=l,P=p,D=u,q=_,I=y,$=f,G=S):(g=l,M=c,P=u,D=p,q=y,I=_,$=S,G=f)),B===0)return null;let H=g/B,Q=M/B,j=1/B,St=P-H*k,Lt=D-Q*k,Z=q-H*W,pt=I-Q*W,xt=$-H*et,At=G-Q*et,mt=xt*pt-At*Z,Nt=St*At-Lt*xt,ae=Z*Lt-pt*St;if(s){if(mt<0||Nt<0||ae<0)return null}else if((mt<0||Nt<0||ae<0)&&(mt>0||Nt>0||ae>0))return null;let Rt=mt+Nt+ae;if(Rt===0)return null;let Zt=j*(mt*k+Nt*W+ae*et);return(Rt>0?Zt<0:Zt>0)?null:this.at(Zt/Rt,r)}applyMatrix4(t){return this.origin.applyMatrix4(t),this.direction.transformDirection(t),this}equals(t){return t.origin.equals(this.origin)&&t.direction.equals(this.direction)}clone(){return new this.constructor().copy(this)}},fr=class extends En{constructor(t){super(),this.isMeshBasicMaterial=!0,this.type="MeshBasicMaterial",this.color=new Ft(16777215),this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.specularMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.combine=ho,this.reflectivity=1,this.refractionRatio=.98,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.specularMap=t.specularMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.combine=t.combine,this.reflectivity=t.reflectivity,this.refractionRatio=t.refractionRatio,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.fog=t.fog,this}},gl=new $t,$n=new ji,zs=new Qn,_l=new O,ks=new O,Gs=new O,Vs=new O,Xa=new O,Hs=new O,xl=new O,Ws=new O,Je=class extends Me{constructor(t=new Ze,e=new fr){super(),this.isMesh=!0,this.type="Mesh",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.count=1,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}getVertexPosition(t,e){let n=this.geometry,s=n.attributes.position,r=n.morphAttributes.position,a=n.morphTargetsRelative;e.fromBufferAttribute(s,t);let o=this.morphTargetInfluences;if(r&&o){Hs.set(0,0,0);for(let c=0,l=r.length;c<l;c++){let h=o[c],p=r[c];h!==0&&(Xa.fromBufferAttribute(p,t),a?Hs.addScaledVector(Xa,h):Hs.addScaledVector(Xa.sub(e),h))}e.add(Hs)}return e}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.material,r=this.matrixWorld;s!==void 0&&(n.boundingSphere===null&&n.computeBoundingSphere(),zs.copy(n.boundingSphere),zs.applyMatrix4(r),$n.copy(t.ray).recast(t.near),!(zs.containsPoint($n.origin)===!1&&($n.intersectSphere(zs,_l)===null||$n.origin.distanceToSquared(_l)>(t.far-t.near)**2))&&(gl.copy(r).invert(),$n.copy(t.ray).applyMatrix4(gl),!(n.boundingBox!==null&&$n.intersectsBox(n.boundingBox)===!1)&&this._computeIntersections(t,e,$n)))}_computeIntersections(t,e,n){let s,r=this.geometry,a=this.material,o=r.index,c=r.attributes.position,l=r.attributes.uv,h=r.attributes.uv1,p=r.attributes.normal,u=r.groups,d=r.drawRange;if(o!==null)if(Array.isArray(a))for(let _=0,y=u.length;_<y;_++){let m=u[_],f=a[m.materialIndex],S=Math.max(m.start,d.start),R=Math.min(o.count,Math.min(m.start+m.count,d.start+d.count));for(let T=S,E=R;T<E;T+=3){let A=o.getX(T),g=o.getX(T+1),M=o.getX(T+2);s=Xs(this,f,t,n,l,h,p,A,g,M),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let _=Math.max(0,d.start),y=Math.min(o.count,d.start+d.count);for(let m=_,f=y;m<f;m+=3){let S=o.getX(m),R=o.getX(m+1),T=o.getX(m+2);s=Xs(this,a,t,n,l,h,p,S,R,T),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}else if(c!==void 0)if(Array.isArray(a))for(let _=0,y=u.length;_<y;_++){let m=u[_],f=a[m.materialIndex],S=Math.max(m.start,d.start),R=Math.min(c.count,Math.min(m.start+m.count,d.start+d.count));for(let T=S,E=R;T<E;T+=3){let A=T,g=T+1,M=T+2;s=Xs(this,f,t,n,l,h,p,A,g,M),s&&(s.faceIndex=Math.floor(T/3),s.face.materialIndex=m.materialIndex,e.push(s))}}else{let _=Math.max(0,d.start),y=Math.min(c.count,d.start+d.count);for(let m=_,f=y;m<f;m+=3){let S=m,R=m+1,T=m+2;s=Xs(this,a,t,n,l,h,p,S,R,T),s&&(s.faceIndex=Math.floor(m/3),e.push(s))}}}};function Ch(i,t,e,n,s,r,a,o){let c;if(t.side===be?c=n.intersectTriangle(a,r,s,!0,o):c=n.intersectTriangle(s,r,a,t.side===Vn,o),c===null)return null;Ws.copy(o),Ws.applyMatrix4(i.matrixWorld);let l=e.ray.origin.distanceTo(Ws);return l<e.near||l>e.far?null:{distance:l,point:Ws.clone(),object:i}}function Xs(i,t,e,n,s,r,a,o,c,l){i.getVertexPosition(o,ks),i.getVertexPosition(c,Gs),i.getVertexPosition(l,Vs);let h=Ch(i,t,e,n,ks,Gs,Vs,xl);if(h){let p=new O;Fn.getBarycoord(xl,ks,Gs,Vs,p),s&&(h.uv=Fn.getInterpolatedAttribute(s,o,c,l,p,new zt)),r&&(h.uv1=Fn.getInterpolatedAttribute(r,o,c,l,p,new zt)),a&&(h.normal=Fn.getInterpolatedAttribute(a,o,c,l,p,new O),h.normal.dot(n.direction)>0&&h.normal.multiplyScalar(-1));let u={a:o,b:c,c:l,normal:new O,materialIndex:0};Fn.getNormal(ks,Gs,Vs,u.normal),h.face=u,h.barycoord=p}return h}var wi=class extends De{constructor(t=null,e=1,n=1,s,r,a,o,c,l=_e,h=_e,p,u){super(null,a,o,c,l,h,s,r,p,u),this.isDataTexture=!0,this.image={data:t,width:e,height:n},this.generateMipmaps=!1,this.flipY=!1,this.unpackAlignment=1}};var Kn=new Qn,Ih=new zt(.5,.5),qs=new O,Bn=class{constructor(t=new nn,e=new nn,n=new nn,s=new nn,r=new nn,a=new nn){this.planes=[t,e,n,s,r,a]}set(t,e,n,s,r,a){let o=this.planes;return o[0].copy(t),o[1].copy(e),o[2].copy(n),o[3].copy(s),o[4].copy(r),o[5].copy(a),this}copy(t){let e=this.planes;for(let n=0;n<6;n++)e[n].copy(t.planes[n]);return this}setFromProjectionMatrix(t,e=Ye,n=!1){let s=this.planes,r=t.elements,a=r[0],o=r[1],c=r[2],l=r[3],h=r[4],p=r[5],u=r[6],d=r[7],_=r[8],y=r[9],m=r[10],f=r[11],S=r[12],R=r[13],T=r[14],E=r[15];if(s[0].setComponents(l-a,d-h,f-_,E-S).normalize(),s[1].setComponents(l+a,d+h,f+_,E+S).normalize(),s[2].setComponents(l+o,d+p,f+y,E+R).normalize(),s[3].setComponents(l-o,d-p,f-y,E-R).normalize(),n)s[4].setComponents(c,u,m,T).normalize(),s[5].setComponents(l-c,d-u,f-m,E-T).normalize();else if(s[4].setComponents(l-c,d-u,f-m,E-T).normalize(),e===Ye)s[5].setComponents(l+c,d+u,f+m,E+T).normalize();else if(e===bi)s[5].setComponents(c,u,m,T).normalize();else throw new Error("THREE.Frustum.setFromProjectionMatrix(): Invalid coordinate system: "+e);return this}intersectsObject(t){if(t.boundingSphere!==void 0)t.boundingSphere===null&&t.computeBoundingSphere(),Kn.copy(t.boundingSphere).applyMatrix4(t.matrixWorld);else{let e=t.geometry;e.boundingSphere===null&&e.computeBoundingSphere(),Kn.copy(e.boundingSphere).applyMatrix4(t.matrixWorld)}return this.intersectsSphere(Kn)}intersectsSprite(t){Kn.center.set(0,0,0);let e=Ih.distanceTo(t.center);return Kn.radius=.7071067811865476+e,Kn.applyMatrix4(t.matrixWorld),this.intersectsSphere(Kn)}intersectsSphere(t){let e=this.planes,n=t.center,s=-t.radius;for(let r=0;r<6;r++)if(e[r].distanceToPoint(n)<s)return!1;return!0}intersectsBox(t){let e=this.planes;for(let n=0;n<6;n++){let s=e[n];if(qs.x=s.normal.x>0?t.max.x:t.min.x,qs.y=s.normal.y>0?t.max.y:t.min.y,qs.z=s.normal.z>0?t.max.z:t.min.z,s.distanceToPoint(qs)<0)return!1}return!0}containsPoint(t){let e=this.planes;for(let n=0;n<6;n++)if(e[n].distanceToPoint(t)<0)return!1;return!0}clone(){return new this.constructor().copy(this)}},vl=new $t,pr=class i{constructor(){this.coordinateSystem=Ye,this._frustums=[],this._count=0}setFromArrayCamera(t){let e=t.cameras,n=this._frustums;for(let s=0;s<e.length;s++){let r=e[s];vl.multiplyMatrices(r.projectionMatrix,r.matrixWorldInverse),n[s]===void 0&&(n[s]=new Bn),n[s].setFromProjectionMatrix(vl,r.coordinateSystem,r.reversedDepth)}return this._count=e.length,this}getFrustum(t){return this._frustums[t]}intersectsObject(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsObject(t))return!0;return!1}intersectsSprite(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSprite(t))return!0;return!1}intersectsSphere(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsSphere(t))return!0;return!1}intersectsBox(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].intersectsBox(t))return!0;return!1}containsPoint(t){let e=this._frustums;for(let n=0;n<this._count;n++)if(e[n].containsPoint(t))return!0;return!1}copy(t){this.coordinateSystem=t.coordinateSystem;let e=this._frustums,n=t._frustums;for(let s=0;s<t._count;s++)e[s]===void 0&&(e[s]=new Bn),e[s].copy(n[s]);return this._count=t._count,this}clone(){return new i().copy(this)}};var Ri=class extends En{constructor(t){super(),this.isPointsMaterial=!0,this.type="PointsMaterial",this.color=new Ft(16777215),this.map=null,this.alphaMap=null,this.size=1,this.sizeAttenuation=!0,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.color.copy(t.color),this.map=t.map,this.alphaMap=t.alphaMap,this.size=t.size,this.sizeAttenuation=t.sizeAttenuation,this.fog=t.fog,this}},yl=new $t,to=new ji,Ys=new Qn,Zs=new O,ts=class extends Me{constructor(t=new Ze,e=new Ri){super(),this.isPoints=!0,this.type="Points",this.geometry=t,this.material=e,this.morphTargetDictionary=void 0,this.morphTargetInfluences=void 0,this.updateMorphTargets()}copy(t,e){return super.copy(t,e),t.morphTargetInfluences!==void 0?this.morphTargetInfluences=t.morphTargetInfluences.slice():this.morphTargetInfluences=void 0,t.morphTargetDictionary!==void 0?this.morphTargetDictionary=Object.assign({},t.morphTargetDictionary):this.morphTargetDictionary=void 0,this.material=Array.isArray(t.material)?t.material.slice():t.material,this.geometry=t.geometry,this}intersectsFrustum(t){return t.intersectsObject(this)}raycast(t,e){let n=this.geometry,s=this.matrixWorld,r=t.params.Points.threshold,a=n.drawRange;if(n.boundingSphere===null&&n.computeBoundingSphere(),Ys.copy(n.boundingSphere),Ys.applyMatrix4(s),Ys.radius+=r,t.ray.intersectsSphere(Ys)===!1)return;yl.copy(s).invert(),to.copy(t.ray).applyMatrix4(yl);let o=r/((this.scale.x+this.scale.y+this.scale.z)/3),c=o*o,l=n.index,p=n.attributes.position;if(l!==null){let u=Math.max(0,a.start),d=Math.min(l.count,a.start+a.count);for(let _=u,y=d;_<y;_++){let m=l.getX(_);Zs.fromBufferAttribute(p,m),Sl(Zs,m,c,s,t,e,this)}}else{let u=Math.max(0,a.start),d=Math.min(p.count,a.start+a.count);for(let _=u,y=d;_<y;_++)Zs.fromBufferAttribute(p,_),Sl(Zs,_,c,s,t,e,this)}}updateMorphTargets(){let e=this.geometry.morphAttributes,n=Object.keys(e);if(n.length>0){let s=e[n[0]];if(s!==void 0){this.morphTargetInfluences=[],this.morphTargetDictionary={};for(let r=0,a=s.length;r<a;r++){let o=s[r].name||String(r);this.morphTargetInfluences.push(0),this.morphTargetDictionary[o]=r}}}}};function Sl(i,t,e,n,s,r,a){let o=to.distanceSqToPoint(i);if(o<e){let c=new O;to.closestPointToPoint(i,c),c.applyMatrix4(n);let l=s.ray.origin.distanceTo(c);if(l<s.near||l>s.far)return;r.push({distance:l,distanceToRay:Math.sqrt(o),point:c,index:t,face:null,faceIndex:null,barycoord:null,object:a})}}var es=class extends De{constructor(t=[],e=si,n,s,r,a,o,c,l,h){super(t,e,n,s,r,a,o,c,l,h),this.isCubeTexture=!0,this.flipY=!1}get images(){return this.image}set images(t){this.image=t}},ns=class extends De{constructor(t,e,n,s,r,a,o,c,l){super(t,e,n,s,r,a,o,c,l),this.isCanvasTexture=!0,this.needsUpdate=!0}};var sn=class extends De{constructor(t,e,n=ze,s,r,a,o=_e,c=_e,l,h=Tn,p=1){if(h!==Tn&&h!==wn)throw new Error("THREE.DepthTexture: format must be either THREE.DepthFormat or THREE.DepthStencilFormat");let u={width:t,height:e,depth:p};super(u,s,r,a,o,c,h,n,l),this.isDepthTexture=!0,this.flipY=!1,this.generateMipmaps=!1,this.compareFunction=null}copy(t){return super.copy(t),this.source=new Ai(Object.assign({},t.image)),this.compareFunction=t.compareFunction,this}toJSON(t){let e=super.toJSON(t);return e.compareFunction=this.compareFunction,e}},is=class extends sn{constructor(t,e=ze,n=si,s,r,a=_e,o=_e,c,l=Tn){let h={width:t,height:t,depth:1},p=[h,h,h,h,h,h];super(t,t,e,n,s,r,a,o,c,l),this.image=p,this.isCubeDepthTexture=!0,this.isCubeTexture=!0}get images(){return this.image}set images(t){this.image=t}},ss=class extends De{constructor(t=null){super(),this.sourceTexture=t,this.isExternalTexture=!0}copy(t){return super.copy(t),this.sourceTexture=t.sourceTexture,this}},Ci=class i extends Ze{constructor(t=1,e=1,n=1,s=1,r=1,a=1){super(),this.type="BoxGeometry",this.parameters={width:t,height:e,depth:n,widthSegments:s,heightSegments:r,depthSegments:a};let o=this;s=Math.floor(s),r=Math.floor(r),a=Math.floor(a);let c=[],l=[],h=[],p=[],u=0,d=0;_("z","y","x",-1,-1,n,e,t,a,r,0),_("z","y","x",1,-1,n,e,-t,a,r,1),_("x","z","y",1,1,t,n,e,s,a,2),_("x","z","y",1,-1,t,n,-e,s,a,3),_("x","y","z",1,-1,t,e,n,s,r,4),_("x","y","z",-1,-1,t,e,-n,s,r,5),this.setIndex(c),this.setAttribute("position",new ye(l,3)),this.setAttribute("normal",new ye(h,3)),this.setAttribute("uv",new ye(p,2));function _(y,m,f,S,R,T,E,A,g,M,B){let P=T/g,D=E/M,k=T/2,q=E/2,I=A/2,W=g+1,$=M+1,G=0,et=0,H=new O;for(let Q=0;Q<$;Q++){let j=Q*D-q;for(let St=0;St<W;St++){let Lt=St*P-k;H[y]=Lt*S,H[m]=j*R,H[f]=I,l.push(H.x,H.y,H.z),H[y]=0,H[m]=0,H[f]=A>0?1:-1,h.push(H.x,H.y,H.z),p.push(St/g),p.push(1-Q/M),G+=1}}for(let Q=0;Q<M;Q++)for(let j=0;j<g;j++){let St=u+j+W*Q,Lt=u+j+W*(Q+1),Z=u+(j+1)+W*(Q+1),pt=u+(j+1)+W*Q;c.push(St,Lt,pt),c.push(Lt,Z,pt),et+=6}o.addGroup(d,et,B),d+=et,u+=G}}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.depth,t.widthSegments,t.heightSegments,t.depthSegments)}};var mr=class{constructor(){this.type="Curve",this.arcLengthDivisions=200,this.needsUpdate=!1,this.cacheArcLengths=null}getPoint(){wt("Curve: .getPoint() not implemented.")}getPointAt(t,e){let n=this.getUtoTmapping(t);return this.getPoint(n,e)}getPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPoint(n/t));return e}getSpacedPoints(t=5){let e=[];for(let n=0;n<=t;n++)e.push(this.getPointAt(n/t));return e}getLength(){let t=this.getLengths();return t[t.length-1]}getLengths(t=this.arcLengthDivisions){if(this.cacheArcLengths&&this.cacheArcLengths.length===t+1&&!this.needsUpdate)return this.cacheArcLengths;this.needsUpdate=!1;let e=[],n,s=this.getPoint(0),r=0;e.push(0);for(let a=1;a<=t;a++)n=this.getPoint(a/t),r+=n.distanceTo(s),e.push(r),s=n;return this.cacheArcLengths=e,e}updateArcLengths(){this.needsUpdate=!0,this.getLengths()}getUtoTmapping(t,e=null){let n=this.getLengths(),s=0,r=n.length,a;e?a=e:a=t*n[r-1];let o=0,c=r-1,l;for(;o<=c;)if(s=Math.floor(o+(c-o)/2),l=n[s]-a,l<0)o=s+1;else if(l>0)c=s-1;else{c=s;break}if(s=c,n[s]===a)return s/(r-1);let h=n[s],u=n[s+1]-h,d=(a-h)/u;return(s+d)/(r-1)}getTangent(t,e){let s=t-1e-4,r=t+1e-4;s<0&&(s=0),r>1&&(r=1);let a=this.getPoint(s),o=this.getPoint(r),c=e||(a.isVector2?new zt:new O);return c.copy(o).sub(a).normalize(),c}getTangentAt(t,e){let n=this.getUtoTmapping(t);return this.getTangent(n,e)}computeFrenetFrames(t,e=!1){let n=new O,s=[],r=[],a=[],o=new O,c=new $t;for(let d=0;d<=t;d++){let _=d/t;s[d]=this.getTangentAt(_,new O)}r[0]=new O,a[0]=new O;let l=Number.MAX_VALUE,h=Math.abs(s[0].x),p=Math.abs(s[0].y),u=Math.abs(s[0].z);h<=l&&(l=h,n.set(1,0,0)),p<=l&&(l=p,n.set(0,1,0)),u<=l&&n.set(0,0,1),o.crossVectors(s[0],n).normalize(),r[0].crossVectors(s[0],o),a[0].crossVectors(s[0],r[0]);for(let d=1;d<=t;d++){if(r[d]=r[d-1].clone(),a[d]=a[d-1].clone(),o.crossVectors(s[d-1],s[d]),o.length()>Number.EPSILON){o.normalize();let _=Math.acos(kt(s[d-1].dot(s[d]),-1,1));r[d].applyMatrix4(c.makeRotationAxis(o,_))}a[d].crossVectors(s[d],r[d])}if(e===!0){let d=Math.acos(kt(r[0].dot(r[t]),-1,1));d/=t,s[0].dot(o.crossVectors(r[0],r[t]))>0&&(d=-d);for(let _=1;_<=t;_++)r[_].applyMatrix4(c.makeRotationAxis(s[_],d*_)),a[_].crossVectors(s[_],r[_])}return{tangents:s,normals:r,binormals:a}}clone(){return new this.constructor().copy(this)}copy(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}toJSON(){let t={metadata:{version:4.7,type:"Curve",generator:"Curve.toJSON"}};return t.arcLengthDivisions=this.arcLengthDivisions,t.type=this.type,t}fromJSON(t){return this.arcLengthDivisions=t.arcLengthDivisions,this.cacheArcLengths=null,this}};function Lo(){let i=0,t=0,e=0,n=0;function s(r,a,o,c){i=r,t=o,e=-3*r+3*a-2*o-c,n=2*r-2*a+o+c}return{initCatmullRom:function(r,a,o,c,l){s(a,o,l*(o-r),l*(c-a))},initNonuniformCatmullRom:function(r,a,o,c,l,h,p){let u=(a-r)/l-(o-r)/(l+h)+(o-a)/h,d=(o-a)/h-(c-a)/(h+p)+(c-o)/p;u*=h,d*=h,s(a,o,u,d)},calc:function(r){let a=r*r,o=a*r;return i+t*r+e*a+n*o}}}var Ml=new O,bl=new O,qa=new Lo,Ya=new Lo,Za=new Lo,rs=class extends mr{constructor(t=[],e=!1,n="centripetal",s=.5){super(),this.isCatmullRomCurve3=!0,this.type="CatmullRomCurve3",this.points=t,this.closed=e,this.curveType=n,this.tension=s}getPoint(t,e=new O){let n=e,s=this.points,r=s.length,a=(r-(this.closed?0:1))*t,o=Math.floor(a),c=a-o;this.closed?o+=o>0?0:(Math.floor(Math.abs(o)/r)+1)*r:c===0&&o===r-1&&(o=r-2,c=1);let l,h;this.closed||o>0?l=s[(o-1)%r]:(bl.subVectors(s[0],s[1]).add(s[0]),l=bl);let p=s[o%r],u=s[(o+1)%r];if(this.closed||o+2<r?h=s[(o+2)%r]:(Ml.subVectors(s[r-1],s[r-2]).add(s[r-1]),h=Ml),this.curveType==="centripetal"||this.curveType==="chordal"){let d=this.curveType==="chordal"?.5:.25,_=Math.pow(l.distanceToSquared(p),d),y=Math.pow(p.distanceToSquared(u),d),m=Math.pow(u.distanceToSquared(h),d);y<1e-4&&(y=1),_<1e-4&&(_=y),m<1e-4&&(m=y),qa.initNonuniformCatmullRom(l.x,p.x,u.x,h.x,_,y,m),Ya.initNonuniformCatmullRom(l.y,p.y,u.y,h.y,_,y,m),Za.initNonuniformCatmullRom(l.z,p.z,u.z,h.z,_,y,m)}else this.curveType==="catmullrom"&&(qa.initCatmullRom(l.x,p.x,u.x,h.x,this.tension),Ya.initCatmullRom(l.y,p.y,u.y,h.y,this.tension),Za.initCatmullRom(l.z,p.z,u.z,h.z,this.tension));return n.set(qa.calc(c),Ya.calc(c),Za.calc(c)),n}copy(t){super.copy(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(s.clone())}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}toJSON(){let t=super.toJSON();t.points=[];for(let e=0,n=this.points.length;e<n;e++){let s=this.points[e];t.points.push(s.toArray())}return t.closed=this.closed,t.curveType=this.curveType,t.tension=this.tension,t}fromJSON(t){super.fromJSON(t),this.points=[];for(let e=0,n=t.points.length;e<n;e++){let s=t.points[e];this.points.push(new O().fromArray(s))}return this.closed=t.closed,this.curveType=t.curveType,this.tension=t.tension,this}};var jn=class i extends Ze{constructor(t=1,e=1,n=1,s=1){super(),this.type="PlaneGeometry",this.parameters={width:t,height:e,widthSegments:n,heightSegments:s};let r=t/2,a=e/2,o=Math.floor(n),c=Math.floor(s),l=o+1,h=c+1,p=t/o,u=e/c,d=[],_=[],y=[],m=[];for(let f=0;f<h;f++){let S=f*u-a;for(let R=0;R<l;R++){let T=R*p-r;_.push(T,-S,0),y.push(0,0,1),m.push(R/o),m.push(1-f/c)}}for(let f=0;f<c;f++)for(let S=0;S<o;S++){let R=S+l*f,T=S+l*(f+1),E=S+1+l*(f+1),A=S+1+l*f;d.push(R,T,A),d.push(T,E,A)}this.setIndex(d),this.setAttribute("position",new ye(_,3)),this.setAttribute("normal",new ye(y,3)),this.setAttribute("uv",new ye(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.width,t.height,t.widthSegments,t.heightSegments)}};var as=class i extends Ze{constructor(t=1,e=32,n=16,s=0,r=Math.PI*2,a=0,o=Math.PI){super(),this.type="SphereGeometry",this.parameters={radius:t,widthSegments:e,heightSegments:n,phiStart:s,phiLength:r,thetaStart:a,thetaLength:o},e=Math.max(3,Math.floor(e)),n=Math.max(2,Math.floor(n));let c=Math.min(a+o,Math.PI),l=0,h=[],p=new O,u=new O,d=[],_=[],y=[],m=[];for(let f=0;f<=n;f++){let S=[],R=f/n,T=a+R*o,E=t*Math.cos(T),A=Math.sqrt(t*t-E*E),g=0;f===0&&a===0?g=.5/e:f===n&&c===Math.PI&&(g=-.5/e);for(let M=0;M<=e;M++){let B=M/e,P=s+B*r;p.x=-A*Math.cos(P),p.y=E,p.z=A*Math.sin(P),_.push(p.x,p.y,p.z),u.copy(p).normalize(),y.push(u.x,u.y,u.z),m.push(B+g,1-R),S.push(l++)}h.push(S)}for(let f=0;f<n;f++)for(let S=0;S<e;S++){let R=h[f][S+1],T=h[f][S],E=h[f+1][S],A=h[f+1][S+1];(f!==0||a>0)&&d.push(R,T,A),(f!==n-1||c<Math.PI)&&d.push(T,E,A)}this.setIndex(d),this.setAttribute("position",new ye(_,3)),this.setAttribute("normal",new ye(y,3)),this.setAttribute("uv",new ye(m,2))}copy(t){return super.copy(t),this.parameters=Object.assign({},t.parameters),this}static fromJSON(t){return new i(t.radius,t.widthSegments,t.heightSegments,t.phiStart,t.phiLength,t.thetaStart,t.thetaLength)}};function ai(i){let t={};for(let e in i){t[e]={};for(let n in i[e]){let s=i[e][n];if(Tl(s))s.isRenderTargetTexture?(wt("UniformsUtils: Textures of render targets cannot be cloned via cloneUniforms() or mergeUniforms()."),t[e][n]=null):t[e][n]=s.clone();else if(Array.isArray(s))if(Tl(s[0])){let r=[];for(let a=0,o=s.length;a<o;a++)r[a]=s[a].clone();t[e][n]=r}else t[e][n]=s.slice();else t[e][n]=s}}return t}function Ie(i){let t={};for(let e=0;e<i.length;e++){let n=ai(i[e]);for(let s in n)t[s]=n[s]}return t}function Tl(i){return i&&(i.isColor||i.isMatrix3||i.isMatrix4||i.isVector2||i.isVector3||i.isVector4||i.isTexture||i.isQuaternion)}function Ph(i){let t=[];for(let e=0;e<i.length;e++)t.push(i[e].clone());return t}function Do(i){let t=i.getRenderTarget();return t===null?i.outputColorSpace:t.isXRRenderTarget===!0?t.texture.colorSpace:Wt.workingColorSpace}var gc={clone:ai,merge:Ie},Lh=`void main() {
	gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
}`,Dh=`void main() {
	gl_FragColor = vec4( 1.0, 0.0, 0.0, 1.0 );
}`,$e=class extends En{constructor(t){super(),this.isShaderMaterial=!0,this.type="ShaderMaterial",this.defines={},this.uniforms={},this.uniformsGroups=[],this.vertexShader=Lh,this.fragmentShader=Dh,this.linewidth=1,this.wireframe=!1,this.wireframeLinewidth=1,this.fog=!1,this.lights=!1,this.clipping=!1,this.forceSinglePass=!0,this.extensions={clipCullDistance:!1,multiDraw:!1},this.defaultAttributeValues={color:[1,1,1],uv:[0,0],uv1:[0,0]},this.index0AttributeName=void 0,this.uniformsNeedUpdate=!1,this.glslVersion=null,t!==void 0&&this.setValues(t)}copy(t){return super.copy(t),this.fragmentShader=t.fragmentShader,this.vertexShader=t.vertexShader,this.uniforms=ai(t.uniforms),this.uniformsGroups=Ph(t.uniformsGroups),this.defines=Object.assign({},t.defines),this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.fog=t.fog,this.lights=t.lights,this.clipping=t.clipping,this.extensions=Object.assign({},t.extensions),this.glslVersion=t.glslVersion,this.defaultAttributeValues=Object.assign({},t.defaultAttributeValues),this.index0AttributeName=t.index0AttributeName,this.uniformsNeedUpdate=t.uniformsNeedUpdate,this}toJSON(t){let e=super.toJSON(t);e.glslVersion=this.glslVersion,e.uniforms={};for(let s in this.uniforms){let a=this.uniforms[s].value;a&&a.isTexture?e.uniforms[s]={type:"t",value:a.toJSON(t).uuid}:a&&a.isColor?e.uniforms[s]={type:"c",value:a.getHex()}:a&&a.isVector2?e.uniforms[s]={type:"v2",value:a.toArray()}:a&&a.isVector3?e.uniforms[s]={type:"v3",value:a.toArray()}:a&&a.isVector4?e.uniforms[s]={type:"v4",value:a.toArray()}:a&&a.isMatrix3?e.uniforms[s]={type:"m3",value:a.toArray()}:a&&a.isMatrix4?e.uniforms[s]={type:"m4",value:a.toArray()}:e.uniforms[s]={value:a}}Object.keys(this.defines).length>0&&(e.defines=this.defines),e.vertexShader=this.vertexShader,e.fragmentShader=this.fragmentShader,e.lights=this.lights,e.clipping=this.clipping;let n={};for(let s in this.extensions)this.extensions[s]===!0&&(n[s]=!0);return Object.keys(n).length>0&&(e.extensions=n),e}fromJSON(t,e){if(super.fromJSON(t,e),t.uniforms!==void 0)for(let n in t.uniforms){let s=t.uniforms[n];switch(this.uniforms[n]={},s.type){case"t":this.uniforms[n].value=e[s.value]||null;break;case"c":this.uniforms[n].value=new Ft().setHex(s.value);break;case"v2":this.uniforms[n].value=new zt().fromArray(s.value);break;case"v3":this.uniforms[n].value=new O().fromArray(s.value);break;case"v4":this.uniforms[n].value=new ie().fromArray(s.value);break;case"m3":this.uniforms[n].value=new It().fromArray(s.value);break;case"m4":this.uniforms[n].value=new $t().fromArray(s.value);break;default:this.uniforms[n].value=s.value}}if(t.defines!==void 0&&(this.defines=t.defines),t.vertexShader!==void 0&&(this.vertexShader=t.vertexShader),t.fragmentShader!==void 0&&(this.fragmentShader=t.fragmentShader),t.glslVersion!==void 0&&(this.glslVersion=t.glslVersion),t.extensions!==void 0)for(let n in t.extensions)this.extensions[n]=t.extensions[n];return t.lights!==void 0&&(this.lights=t.lights),t.clipping!==void 0&&(this.clipping=t.clipping),this}},gr=class extends $e{constructor(t){super(t),this.isRawShaderMaterial=!0,this.type="RawShaderMaterial"}},os=class extends En{constructor(t){super(),this.isMeshStandardMaterial=!0,this.type="MeshStandardMaterial",this.defines={STANDARD:""},this.color=new Ft(16777215),this.roughness=1,this.metalness=0,this.map=null,this.lightMap=null,this.lightMapIntensity=1,this.aoMap=null,this.aoMapIntensity=1,this.emissive=new Ft(0),this.emissiveIntensity=1,this.emissiveMap=null,this.bumpMap=null,this.bumpScale=1,this.normalMap=null,this.normalMapType=ma,this.normalScale=new zt(1,1),this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.roughnessMap=null,this.metalnessMap=null,this.alphaMap=null,this.envMap=null,this.envMapRotation=new An,this.envMapIntensity=1,this.wireframe=!1,this.wireframeLinewidth=1,this.wireframeLinecap="round",this.wireframeLinejoin="round",this.flatShading=!1,this.fog=!0,this.setValues(t)}copy(t){return super.copy(t),this.defines={STANDARD:""},this.color.copy(t.color),this.roughness=t.roughness,this.metalness=t.metalness,this.map=t.map,this.lightMap=t.lightMap,this.lightMapIntensity=t.lightMapIntensity,this.aoMap=t.aoMap,this.aoMapIntensity=t.aoMapIntensity,this.emissive.copy(t.emissive),this.emissiveMap=t.emissiveMap,this.emissiveIntensity=t.emissiveIntensity,this.bumpMap=t.bumpMap,this.bumpScale=t.bumpScale,this.normalMap=t.normalMap,this.normalMapType=t.normalMapType,this.normalScale.copy(t.normalScale),this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.roughnessMap=t.roughnessMap,this.metalnessMap=t.metalnessMap,this.alphaMap=t.alphaMap,this.envMap=t.envMap,this.envMapRotation.copy(t.envMapRotation),this.envMapIntensity=t.envMapIntensity,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this.wireframeLinecap=t.wireframeLinecap,this.wireframeLinejoin=t.wireframeLinejoin,this.flatShading=t.flatShading,this.fog=t.fog,this}};var _r=class extends En{constructor(t){super(),this.isMeshDepthMaterial=!0,this.type="MeshDepthMaterial",this.depthPacking=ec,this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.wireframe=!1,this.wireframeLinewidth=1,this.setValues(t)}copy(t){return super.copy(t),this.depthPacking=t.depthPacking,this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this.wireframe=t.wireframe,this.wireframeLinewidth=t.wireframeLinewidth,this}},xr=class extends En{constructor(t){super(),this.isMeshDistanceMaterial=!0,this.type="MeshDistanceMaterial",this.map=null,this.alphaMap=null,this.displacementMap=null,this.displacementScale=1,this.displacementBias=0,this.setValues(t)}copy(t){return super.copy(t),this.map=t.map,this.alphaMap=t.alphaMap,this.displacementMap=t.displacementMap,this.displacementScale=t.displacementScale,this.displacementBias=t.displacementBias,this}};function _i(i,t){return!i||i.constructor===t?i:typeof t.BYTES_PER_ELEMENT=="number"?new t(i):Array.prototype.slice.call(i)}function Js(i){return i!==void 0&&i.inTangents!==void 0&&i.outTangents!==void 0}var zn=class{constructor(t,e,n,s){this.parameterPositions=t,this._cachedIndex=0,this.resultBuffer=s!==void 0?s:new e.constructor(n),this.sampleValues=e,this.valueSize=n,this.settings=null,this.DefaultSettings_={}}evaluate(t){let e=this.parameterPositions,n=this._cachedIndex,s=e[n],r=e[n-1];n:{t:{let a;e:{i:if(!(t<s)){for(let o=n+2;;){if(s===void 0){if(t<r)break i;return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}if(n===o)break;if(r=s,s=e[++n],t<s)break t}a=e.length;break e}if(!(t>=r)){let o=e[1];t<o&&(n=2,r=o);for(let c=n-2;;){if(r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(n===c)break;if(s=r,r=e[--n-1],t>=r)break t}a=n,n=0;break e}break n}for(;n<a;){let o=n+a>>>1;t<e[o]?a=o:n=o+1}if(s=e[n],r=e[n-1],r===void 0)return this._cachedIndex=0,this.copySampleValue_(0);if(s===void 0)return n=e.length,this._cachedIndex=n,this.copySampleValue_(n-1)}this._cachedIndex=n,this.intervalChanged_(n,r,s)}return this.interpolate_(n,r,t,s)}getSettings_(){return this.settings||this.DefaultSettings_}copySampleValue_(t){let e=this.resultBuffer,n=this.sampleValues,s=this.valueSize,r=t*s;for(let a=0;a!==s;++a)e[a]=n[r+a];return e}interpolate_(){throw new Error("THREE.Interpolant: Call to abstract method.")}intervalChanged_(){}},vr=class extends zn{constructor(t,e,n,s){super(t,e,n,s),this._weightPrev=-0,this._offsetPrev=-0,this._weightNext=-0,this._offsetNext=-0,this.DefaultSettings_={endingStart:Ka,endingEnd:Ka}}intervalChanged_(t,e,n){let s=this.parameterPositions,r=t-2,a=t+1,o=s[r],c=s[a];if(o===void 0)switch(this.getSettings_().endingStart){case Qa:r=t,o=2*e-n;break;case ja:r=s.length-2,o=e+s[r]-s[r+1];break;default:r=t,o=n}if(c===void 0)switch(this.getSettings_().endingEnd){case Qa:a=t,c=2*n-e;break;case ja:a=1,c=n+s[1]-s[0];break;default:a=t-1,c=e}let l=(n-e)*.5,h=this.valueSize;this._weightPrev=l/(e-o),this._weightNext=l/(c-n),this._offsetPrev=r*h,this._offsetNext=a*h}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this._offsetPrev,p=this._offsetNext,u=this._weightPrev,d=this._weightNext,_=(n-e)/(s-e),y=_*_,m=y*_,f=-u*m+2*u*y-u*_,S=(1+u)*m+(-1.5-2*u)*y+(-.5+u)*_+1,R=(-1-d)*m+(1.5+d)*y+.5*_,T=d*m-d*y;for(let E=0;E!==o;++E)r[E]=f*a[h+E]+S*a[l+E]+R*a[c+E]+T*a[p+E];return r}},yr=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=(n-e)/(s-e),p=1-h;for(let u=0;u!==o;++u)r[u]=a[l+u]*p+a[c+u]*h;return r}},Sr=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t){return this.copySampleValue_(t-1)}},Mr=class extends zn{interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=t*o,l=c-o,h=this.inTangents,p=this.outTangents;if(!h||!p){let _=(n-e)/(s-e),y=1-_;for(let m=0;m!==o;++m)r[m]=a[l+m]*y+a[c+m]*_;return r}let u=o*2,d=t-1;for(let _=0;_!==o;++_){let y=a[l+_],m=a[c+_],f=d*u+_*2,S=p[f],R=p[f+1],T=t*u+_*2,E=h[T],A=h[T+1],g=Uh(n,e,S,E,s);r[_]=_c(g,y,R,A,m)}return r}};function _c(i,t,e,n,s){let r=1-i;return r*r*r*t+3*r*r*i*e+3*r*i*i*n+i*i*i*s}function Nh(i,t,e,n,s){let r=1-i;return 3*r*r*(e-t)+6*r*i*(n-e)+3*i*i*(s-n)}function Uh(i,t,e,n,s){let r=(i-t)/(s-t);for(let a=0;a<8;a++){let o=_c(r,t,e,n,s)-i;if(Math.abs(o)<1e-10)break;let c=Nh(r,t,e,n,s);if(Math.abs(c)<1e-10)break;r=Math.max(0,Math.min(1,r-o/c))}return r}var Be=class{constructor(t,e,n,s){if(t===void 0)throw new Error("THREE.KeyframeTrack: track name is undefined");if(e===void 0||e.length===0)throw new Error("THREE.KeyframeTrack: no keyframes in track named "+t);this.name=t,this.times=_i(e,this.TimeBufferType),this.values=_i(n,this.ValueBufferType),this.setInterpolation(s||this.DefaultInterpolation)}static toJSON(t){let e=t.constructor,n;if(e.toJSON!==this.toJSON)n=e.toJSON(t);else{n={name:t.name,times:_i(t.times,Array),values:_i(t.values,Array)};let s=t.getInterpolation();s!==t.DefaultInterpolation&&(n.interpolation=s),Js(t.settings)&&(n.settings={inTangents:_i(t.settings.inTangents,Array),outTangents:_i(t.settings.outTangents,Array)})}return n.type=t.ValueTypeName,n}InterpolantFactoryMethodDiscrete(t){return new Sr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodLinear(t){return new yr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodSmooth(t){return new vr(this.times,this.values,this.getValueSize(),t)}InterpolantFactoryMethodBezier(t){let e=new Mr(this.times,this.values,this.getValueSize(),t);return this.settings&&(e.inTangents=this.settings.inTangents,e.outTangents=this.settings.outTangents),e}setInterpolation(t){let e;switch(t){case Hi:e=this.InterpolantFactoryMethodDiscrete;break;case lr:e=this.InterpolantFactoryMethodLinear;break;case Qs:e=this.InterpolantFactoryMethodSmooth;break;case $a:e=this.InterpolantFactoryMethodBezier;break}if(e===void 0){let n="unsupported interpolation for "+this.ValueTypeName+" keyframe track named "+this.name;if(this.createInterpolant===void 0)if(t!==this.DefaultInterpolation)this.setInterpolation(this.DefaultInterpolation);else throw new Error(n);return wt("KeyframeTrack:",n),this}return this.createInterpolant=e,this}getInterpolation(){switch(this.createInterpolant){case this.InterpolantFactoryMethodDiscrete:return Hi;case this.InterpolantFactoryMethodLinear:return lr;case this.InterpolantFactoryMethodSmooth:return Qs;case this.InterpolantFactoryMethodBezier:return $a}}getValueSize(){return this.values.length/this.times.length}shift(t){if(t!==0){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]+=t;Js(this.settings)&&(Al(this.settings.inTangents,t),Al(this.settings.outTangents,t))}return this}scale(t){if(t!==1){let e=this.times;for(let n=0,s=e.length;n!==s;++n)e[n]*=t;Js(this.settings)&&(El(this.settings.inTangents,t),El(this.settings.outTangents,t))}return this}trim(t,e){let n=this.times,s=n.length,r=0,a=s-1;for(;r!==s&&n[r]<t;)++r;for(;a!==-1&&n[a]>e;)--a;if(++a,r!==0||a!==s){r>=a&&(a=Math.max(a,1),r=a-1);let o=this.getValueSize();this.times=n.slice(r,a),this.values=this.values.slice(r*o,a*o)}return this}validate(){let t=!0,e=this.getValueSize();e-Math.floor(e)!==0&&(Ct("KeyframeTrack: Invalid value size in track.",this),t=!1);let n=this.times,s=this.values,r=n.length;r===0&&(Ct("KeyframeTrack: Track is empty.",this),t=!1);let a=null;for(let o=0;o!==r;o++){let c=n[o];if(typeof c=="number"&&isNaN(c)){Ct("KeyframeTrack: Time is not a valid number.",this,o,c),t=!1;break}if(a!==null&&a>c){Ct("KeyframeTrack: Out of order keys.",this,o,c,a),t=!1;break}a=c}if(s!==void 0&&ch(s))for(let o=0,c=s.length;o!==c;++o){let l=s[o];if(isNaN(l)){Ct("KeyframeTrack: Value is not a valid number.",this,o,l),t=!1;break}}return t}optimize(){let t=this.times.slice(),e=this.values.slice(),n=this.getValueSize(),s=this.getInterpolation()===Qs,r=t.length-1,a=1;for(let o=1;o<r;++o){let c=!1,l=t[o],h=t[o+1];if(l!==h&&(o!==1||l!==t[0]))if(s)c=!0;else{let p=o*n,u=p-n,d=p+n;for(let _=0;_!==n;++_){let y=e[p+_];if(y!==e[u+_]||y!==e[d+_]){c=!0;break}}}if(c){if(o!==a){t[a]=t[o];let p=o*n,u=a*n;for(let d=0;d!==n;++d)e[u+d]=e[p+d]}++a}}if(r>0){t[a]=t[r];for(let o=r*n,c=a*n,l=0;l!==n;++l)e[c+l]=e[o+l];++a}return a!==t.length?(this.times=t.slice(0,a),this.values=e.slice(0,a*n)):(this.times=t,this.values=e),this}clone(){let t=this.times.slice(),e=this.values.slice(),n=this.constructor,s=new n(this.name,t,e);return s.createInterpolant=this.createInterpolant,Js(this.settings)&&(s.settings={inTangents:this.settings.inTangents.slice(),outTangents:this.settings.outTangents.slice()}),s}};function Al(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]+=t}function El(i,t){for(let e=0,n=i.length;e!==n;e+=2)i[e]*=t}Be.prototype.ValueTypeName="";Be.prototype.TimeBufferType=Float32Array;Be.prototype.ValueBufferType=Float32Array;Be.prototype.DefaultInterpolation=lr;var kn=class extends Be{constructor(t,e,n){super(t,e,n)}};kn.prototype.ValueTypeName="bool";kn.prototype.ValueBufferType=Array;kn.prototype.DefaultInterpolation=Hi;kn.prototype.InterpolantFactoryMethodLinear=void 0;kn.prototype.InterpolantFactoryMethodSmooth=void 0;var br=class extends Be{constructor(t,e,n,s){super(t,e,n,s)}};br.prototype.ValueTypeName="color";var Tr=class extends Be{constructor(t,e,n,s){super(t,e,n,s)}};Tr.prototype.ValueTypeName="number";var Ar=class extends zn{constructor(t,e,n,s){super(t,e,n,s)}interpolate_(t,e,n,s){let r=this.resultBuffer,a=this.sampleValues,o=this.valueSize,c=(n-e)/(s-e),l=t*o;for(let h=l+o;l!==h;l+=4)dn.slerpFlat(r,0,a,l-o,a,l,c);return r}},ls=class extends Be{constructor(t,e,n,s){super(t,e,n,s)}InterpolantFactoryMethodLinear(t){return new Ar(this.times,this.values,this.getValueSize(),t)}};ls.prototype.ValueTypeName="quaternion";ls.prototype.InterpolantFactoryMethodSmooth=void 0;var Gn=class extends Be{constructor(t,e,n){super(t,e,n)}};Gn.prototype.ValueTypeName="string";Gn.prototype.ValueBufferType=Array;Gn.prototype.DefaultInterpolation=Hi;Gn.prototype.InterpolantFactoryMethodLinear=void 0;Gn.prototype.InterpolantFactoryMethodSmooth=void 0;var Er=class extends Be{constructor(t,e,n,s){super(t,e,n,s)}};Er.prototype.ValueTypeName="vector";var wr=class{constructor(t,e,n){let s=this,r=!1,a=0,o=0,c,l=[];this.onStart=void 0,this.onLoad=t,this.onProgress=e,this.onError=n,this._abortController=null,this.itemStart=function(h){o++,r===!1&&s.onStart!==void 0&&s.onStart(h,a,o),r=!0},this.itemEnd=function(h){a++,s.onProgress!==void 0&&s.onProgress(h,a,o),a===o&&(r=!1,s.onLoad!==void 0&&s.onLoad())},this.itemError=function(h){s.onError!==void 0&&s.onError(h)},this.resolveURL=function(h){return h=h.normalize("NFC"),c?c(h):h},this.setURLModifier=function(h){return c=h,this},this.addHandler=function(h,p){return l.push(h,p),this},this.removeHandler=function(h){let p=l.indexOf(h);return p!==-1&&l.splice(p,2),this},this.getHandler=function(h){for(let p=0,u=l.length;p<u;p+=2){let d=l[p],_=l[p+1];if(d.global&&(d.lastIndex=0),d.test(h))return _}return null},this.abort=function(){return this.abortController.abort(),this._abortController=null,this}}get abortController(){return this._abortController||(this._abortController=new AbortController),this._abortController}},xc=new wr,Rr=class{constructor(t){this.manager=t!==void 0?t:xc,this.crossOrigin="anonymous",this.withCredentials=!1,this.path="",this.resourcePath="",this.requestHeader={},this.priority="auto",this.cache="default",typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}load(){}loadAsync(t,e){let n=this;return new Promise(function(s,r){n.load(t,s,e,r)})}parse(){}setCrossOrigin(t){return this.crossOrigin=t,this}setWithCredentials(t){return this.withCredentials=t,this}setPath(t){return this.path=t,this}setResourcePath(t){return this.resourcePath=t,this}setRequestHeader(t){return this.requestHeader=t,this}setPriority(t){return this.priority=t,this}setCache(t){return this.cache=t,this}abort(){return this}};Rr.DEFAULT_MATERIAL_NAME="__DEFAULT";var Ii=class extends Me{static registerNode(t){this.prototype._lightNode=t}constructor(t,e=1){super(),this.isLight=!0,this.type="Light",this.color=new Ft(t),this.intensity=e}copy(t,e){return super.copy(t,e),this.color.copy(t.color),this.intensity=t.intensity,this}toJSON(t){let e=super.toJSON(t);return e.object.color=this.color.getHex(),e.object.intensity=this.intensity,e}},cs=class extends Ii{constructor(t,e,n){super(t,n),this.isHemisphereLight=!0,this.type="HemisphereLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.groundColor=new Ft(e)}copy(t,e){return super.copy(t,e),this.groundColor.copy(t.groundColor),this}toJSON(t){let e=super.toJSON(t);return e.object.groundColor=this.groundColor.getHex(),e}},Ja=new $t,wl=new O,Rl=new O,hs=class{constructor(t){this.camera=t,this.intensity=1,this.bias=0,this.biasNode=null,this.normalBias=0,this.radius=1,this.blurSamples=8,this.mapSize=new zt(512,512),this.mapType=Ce,this.map=null,this.mapPass=null,this.matrix=new $t,this.autoUpdate=!0,this.needsUpdate=!1,this._frustum=new Bn,this._frameExtents=new zt(1,1),this._viewportCount=1,this._viewports=[new ie(0,0,1,1)]}getViewportCount(){return this._viewportCount}getCamera(){return this.camera}getFrustum(){return this._frustum}updateMatrices(t){let e=this.camera;wl.setFromMatrixPosition(t.matrixWorld),e.position.copy(wl),Rl.setFromMatrixPosition(t.target.matrixWorld),e.lookAt(Rl),e.updateMatrixWorld(),this._updateMatrix(e,this.matrix,this._frustum)}_updateMatrix(t,e,n,s){Ja.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),n.setFromProjectionMatrix(Ja,t.coordinateSystem,t.reversedDepth);let r=this._frameExtents,a=s?s.z/r.x:1,o=s?s.w/r.y:1,c=s?s.x/r.x:0,l=s?s.y/r.y:0;t.coordinateSystem===bi||t.reversedDepth?e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,1,0,0,0,0,1):e.set(.5*a,0,0,.5*a+c,0,.5*o,0,.5*o+l,0,0,.5,.5,0,0,0,1),e.multiply(Ja)}getViewport(t){return this._viewports[t]}getFrameExtents(){return this._frameExtents}dispose(){this.map&&this.map.dispose(),this.mapPass&&this.mapPass.dispose()}copy(t){return this.camera=t.camera.clone(),this.intensity=t.intensity,this.bias=t.bias,this.radius=t.radius,this.autoUpdate=t.autoUpdate,this.needsUpdate=t.needsUpdate,this.normalBias=t.normalBias,this.blurSamples=t.blurSamples,this.mapSize.copy(t.mapSize),this.mapType=t.mapType,this.biasNode=t.biasNode,this}clone(){return new this.constructor().copy(this)}toJSON(){let t={};return t.intensity=this.intensity,t.bias=this.bias,t.normalBias=this.normalBias,t.radius=this.radius,t.blurSamples=this.blurSamples,t.mapSize=this.mapSize.toArray(),t.mapType=this.mapType,t.camera=this.camera.toJSON(!1).object,delete t.camera.matrix,t}},$s=new O,Ks=new dn,ln=new O,us=class extends Me{constructor(){super(),this.isCamera=!0,this.type="Camera",this.matrixWorldInverse=new $t,this.projectionMatrix=new $t,this.projectionMatrixInverse=new $t,this.coordinateSystem=Ye,this._reversedDepth=!1}get reversedDepth(){return this._reversedDepth}copy(t,e){return super.copy(t,e),this.matrixWorldInverse.copy(t.matrixWorldInverse),this.projectionMatrix.copy(t.projectionMatrix),this.projectionMatrixInverse.copy(t.projectionMatrixInverse),this.coordinateSystem=t.coordinateSystem,this}getWorldDirection(t){return super.getWorldDirection(t).negate()}updateMatrixWorld(t){super.updateMatrixWorld(t),this.matrixWorld.decompose($s,Ks,ln),ln.x===1&&ln.y===1&&ln.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose($s,Ks,ln.set(1,1,1)).invert()}updateWorldMatrix(t,e,n=!1){super.updateWorldMatrix(t,e,n),this.matrixWorld.decompose($s,Ks,ln),ln.x===1&&ln.y===1&&ln.z===1?this.matrixWorldInverse.copy(this.matrixWorld).invert():this.matrixWorldInverse.compose($s,Ks,ln.set(1,1,1)).invert()}clone(){return new this.constructor().copy(this)}},Un=new O,Cl=new zt,Il=new zt,Re=class extends us{constructor(t=50,e=1,n=.1,s=2e3){super(),this.isPerspectiveCamera=!0,this.type="PerspectiveCamera",this.fov=t,this.zoom=1,this.near=n,this.far=s,this.focus=10,this.aspect=e,this.view=null,this.filmGauge=35,this.filmOffset=0,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.fov=t.fov,this.zoom=t.zoom,this.near=t.near,this.far=t.far,this.focus=t.focus,this.aspect=t.aspect,this.view=t.view===null?null:Object.assign({},t.view),this.filmGauge=t.filmGauge,this.filmOffset=t.filmOffset,this}setFocalLength(t){let e=.5*this.getFilmHeight()/t;this.fov=cr*2*Math.atan(e),this.updateProjectionMatrix()}getFocalLength(){let t=Math.tan(Aa*.5*this.fov);return .5*this.getFilmHeight()/t}getEffectiveFOV(){return cr*2*Math.atan(Math.tan(Aa*.5*this.fov)/this.zoom)}getFilmWidth(){return this.filmGauge*Math.min(this.aspect,1)}getFilmHeight(){return this.filmGauge/Math.max(this.aspect,1)}getViewBounds(t,e,n){Un.set(-1,-1,.5).applyMatrix4(this.projectionMatrixInverse),e.set(Un.x,Un.y).multiplyScalar(-t/Un.z),Un.set(1,1,.5).applyMatrix4(this.projectionMatrixInverse),n.set(Un.x,Un.y).multiplyScalar(-t/Un.z)}getViewSize(t,e){return this.getViewBounds(t,Cl,Il),e.subVectors(Il,Cl)}setViewOffset(t,e,n,s,r,a){this.aspect=t/e,this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=this.near,e=t*Math.tan(Aa*.5*this.fov)/this.zoom,n=2*e,s=this.aspect*n,r=-.5*s,a=this.view;if(this.view!==null&&this.view.enabled){let c=a.fullWidth,l=a.fullHeight;r+=a.offsetX*s/c,e-=a.offsetY*n/l,s*=a.width/c,n*=a.height/l}let o=this.filmOffset;o!==0&&(r+=t*o/this.getFilmWidth()),this.projectionMatrix.makePerspective(r,r+s,e,e-n,t,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.fov=this.fov,e.object.zoom=this.zoom,e.object.near=this.near,e.object.far=this.far,e.object.focus=this.focus,e.object.aspect=this.aspect,this.view!==null&&(e.object.view=Object.assign({},this.view)),e.object.filmGauge=this.filmGauge,e.object.filmOffset=this.filmOffset,e}};var eo=class extends hs{constructor(){super(new Re(90,1,.5,500)),this.isPointLightShadow=!0}},ds=class extends Ii{constructor(t,e,n=0,s=2){super(t,e),this.isPointLight=!0,this.type="PointLight",this.distance=n,this.decay=s,this.shadow=new eo}get power(){return this.intensity*4*Math.PI}set power(t){this.intensity=t/(4*Math.PI)}dispose(){super.dispose(),this.shadow.dispose()}copy(t,e){return super.copy(t,e),this.distance=t.distance,this.decay=t.decay,this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.distance=this.distance,e.object.decay=this.decay,e.object.shadow=this.shadow.toJSON(),e}},ti=class extends us{constructor(t=-1,e=1,n=1,s=-1,r=.1,a=2e3){super(),this.isOrthographicCamera=!0,this.type="OrthographicCamera",this.zoom=1,this.view=null,this.left=t,this.right=e,this.top=n,this.bottom=s,this.near=r,this.far=a,this.updateProjectionMatrix()}copy(t,e){return super.copy(t,e),this.left=t.left,this.right=t.right,this.top=t.top,this.bottom=t.bottom,this.near=t.near,this.far=t.far,this.zoom=t.zoom,this.view=t.view===null?null:Object.assign({},t.view),this}setViewOffset(t,e,n,s,r,a){this.view===null&&(this.view={enabled:!0,fullWidth:1,fullHeight:1,offsetX:0,offsetY:0,width:1,height:1}),this.view.enabled=!0,this.view.fullWidth=t,this.view.fullHeight=e,this.view.offsetX=n,this.view.offsetY=s,this.view.width=r,this.view.height=a,this.updateProjectionMatrix()}clearViewOffset(){this.view!==null&&(this.view.enabled=!1),this.updateProjectionMatrix()}updateProjectionMatrix(){let t=(this.right-this.left)/(2*this.zoom),e=(this.top-this.bottom)/(2*this.zoom),n=(this.right+this.left)/2,s=(this.top+this.bottom)/2,r=n-t,a=n+t,o=s+e,c=s-e;if(this.view!==null&&this.view.enabled){let l=(this.right-this.left)/this.view.fullWidth/this.zoom,h=(this.top-this.bottom)/this.view.fullHeight/this.zoom;r+=l*this.view.offsetX,a=r+l*this.view.width,o-=h*this.view.offsetY,c=o-h*this.view.height}this.projectionMatrix.makeOrthographic(r,a,o,c,this.near,this.far,this.coordinateSystem,this.reversedDepth),this.projectionMatrixInverse.copy(this.projectionMatrix).invert()}toJSON(t){let e=super.toJSON(t);return e.object.zoom=this.zoom,e.object.left=this.left,e.object.right=this.right,e.object.top=this.top,e.object.bottom=this.bottom,e.object.near=this.near,e.object.far=this.far,this.view!==null&&(e.object.view=Object.assign({},this.view)),e}},no=class extends hs{constructor(){super(new ti(-5,5,5,-5,.5,500)),this.isDirectionalLightShadow=!0}},fs=class extends Ii{constructor(t,e){super(t,e),this.isDirectionalLight=!0,this.type="DirectionalLight",this.position.copy(Me.DEFAULT_UP),this.updateMatrix(),this.target=new Me,this.shadow=new no}dispose(){super.dispose(),this.shadow.dispose()}copy(t){return super.copy(t),this.target=t.target.clone(),this.shadow=t.shadow.clone(),this}toJSON(t){let e=super.toJSON(t);return e.object.shadow=this.shadow.toJSON(),e.object.target=this.target.uuid,e}};var xi=-90,vi=1,Pi=class extends Me{constructor(t,e,n){super(),this.type="CubeCamera",this.renderTarget=n,this.coordinateSystem=null,this.activeMipmapLevel=0;let s=new Re(xi,vi,t,e);s.layers=this.layers,this.add(s);let r=new Re(xi,vi,t,e);r.layers=this.layers,this.add(r);let a=new Re(xi,vi,t,e);a.layers=this.layers,this.add(a);let o=new Re(xi,vi,t,e);o.layers=this.layers,this.add(o);let c=new Re(xi,vi,t,e);c.layers=this.layers,this.add(c);let l=new Re(xi,vi,t,e);l.layers=this.layers,this.add(l)}updateCoordinateSystem(){let t=this.coordinateSystem,e=this.children.concat(),[n,s,r,a,o,c]=e;for(let l of e)this.remove(l);if(t===Ye)n.up.set(0,1,0),n.lookAt(1,0,0),s.up.set(0,1,0),s.lookAt(-1,0,0),r.up.set(0,0,-1),r.lookAt(0,1,0),a.up.set(0,0,1),a.lookAt(0,-1,0),o.up.set(0,1,0),o.lookAt(0,0,1),c.up.set(0,1,0),c.lookAt(0,0,-1);else if(t===bi)n.up.set(0,-1,0),n.lookAt(-1,0,0),s.up.set(0,-1,0),s.lookAt(1,0,0),r.up.set(0,0,1),r.lookAt(0,1,0),a.up.set(0,0,-1),a.lookAt(0,-1,0),o.up.set(0,-1,0),o.lookAt(0,0,1),c.up.set(0,-1,0),c.lookAt(0,0,-1);else throw new Error("THREE.CubeCamera.updateCoordinateSystem(): Invalid coordinate system: "+t);for(let l of e)this.add(l),l.updateMatrixWorld()}update(t,e){this.parent===null&&this.updateMatrixWorld();let{renderTarget:n,activeMipmapLevel:s}=this;this.coordinateSystem!==t.coordinateSystem&&(this.coordinateSystem=t.coordinateSystem,this.updateCoordinateSystem());let[r,a,o,c,l,h]=this.children,p=t.getRenderTarget(),u=t.getActiveCubeFace(),d=t.getActiveMipmapLevel(),_=t.xr.enabled;t.xr.enabled=!1;let y=n.texture.mipmapsAutoUpdate;n.texture.mipmapsAutoUpdate=!1;let m=!1;t.isWebGLRenderer===!0?m=t.state.buffers.depth.getReversed():m=t.reversedDepthBuffer,t.setRenderTarget(n,0,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,r),t.setRenderTarget(n,1,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,a),t.setRenderTarget(n,2,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,o),t.setRenderTarget(n,3,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,c),t.setRenderTarget(n,4,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,l),n.texture.mipmapsAutoUpdate=y,t.setRenderTarget(n,5,s),m&&t.autoClear===!1&&t.clearDepth(),t.render(e,h),t.setRenderTarget(p,u,d),t.xr.enabled=_,n.texture.needsPMREMUpdate=!0}},Cr=class extends Re{constructor(t=[]){super(),this.isArrayCamera=!0,this.isMultiViewCamera=!1,this.cameras=t,this.perCameraFrustumCulled=!1}};var No="\\[\\]\\.:\\/",Fh=new RegExp("["+No+"]","g"),Uo="[^"+No+"]",Oh="[^"+No.replace("\\.","")+"]",Bh=/((?:WC+[\/:])*)/.source.replace("WC",Uo),zh=/(WCOD+)?/.source.replace("WCOD",Oh),kh=/(?:\.(WC+)(?:\[(.+)\])?)?/.source.replace("WC",Uo),Gh=/\.(WC+)(?:\[(.+)\])?/.source.replace("WC",Uo),Vh=new RegExp("^"+Bh+zh+kh+Gh+"$"),Hh=["material","materials","bones","map"],io=class{constructor(t,e,n){let s=n||te.parseTrackName(e);this._targetGroup=t,this._bindings=t.subscribe_(e,s)}getValue(t,e){this.bind();let n=this._targetGroup.nCachedObjects_,s=this._bindings[n];s!==void 0&&s.getValue(t,e)}setValue(t,e){let n=this._bindings;for(let s=this._targetGroup.nCachedObjects_,r=n.length;s!==r;++s)n[s].setValue(t,e)}bind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].bind()}unbind(){let t=this._bindings;for(let e=this._targetGroup.nCachedObjects_,n=t.length;e!==n;++e)t[e].unbind()}},te=class i{constructor(t,e,n){this.path=e,this.parsedPath=n||i.parseTrackName(e),this.node=i.findNode(t,this.parsedPath.nodeName),this.rootNode=t,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}static create(t,e,n){return t&&t.isAnimationObjectGroup?new i.Composite(t,e,n):new i(t,e,n)}static sanitizeNodeName(t){return t.replace(/\s/g,"_").replace(Fh,"")}static parseTrackName(t){let e=Vh.exec(t);if(e===null)throw new Error("THREE.PropertyBinding: Cannot parse trackName: "+t);let n={nodeName:e[2],objectName:e[3],objectIndex:e[4],propertyName:e[5],propertyIndex:e[6]},s=n.nodeName&&n.nodeName.lastIndexOf(".");if(s!==void 0&&s!==-1){let r=n.nodeName.substring(s+1);Hh.indexOf(r)!==-1&&(n.nodeName=n.nodeName.substring(0,s),n.objectName=r)}if(n.propertyName===null||n.propertyName.length===0)throw new Error("THREE.PropertyBinding: can not parse propertyName from trackName: "+t);return n}static findNode(t,e){if(e===void 0||e===""||e==="."||e===-1||e===t.name||e===t.uuid)return t;if(t.skeleton){let n=t.skeleton.getBoneByName(e);if(n!==void 0)return n}if(t.children){let n=function(r){for(let a=0;a<r.length;a++){let o=r[a];if(o.name===e||o.uuid===e)return o;let c=n(o.children);if(c)return c}return null},s=n(t.children);if(s)return s}return null}_getValue_unavailable(){}_setValue_unavailable(){}_getValue_direct(t,e){t[e]=this.targetObject[this.propertyName]}_getValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)t[e++]=n[s]}_getValue_arrayElement(t,e){t[e]=this.resolvedProperty[this.propertyIndex]}_getValue_toArray(t,e){this.resolvedProperty.toArray(t,e)}_setValue_direct(t,e){this.targetObject[this.propertyName]=t[e]}_setValue_direct_setNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.needsUpdate=!0}_setValue_direct_setMatrixWorldNeedsUpdate(t,e){this.targetObject[this.propertyName]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_array(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++]}_setValue_array_setNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.needsUpdate=!0}_setValue_array_setMatrixWorldNeedsUpdate(t,e){let n=this.resolvedProperty;for(let s=0,r=n.length;s!==r;++s)n[s]=t[e++];this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_arrayElement(t,e){this.resolvedProperty[this.propertyIndex]=t[e]}_setValue_arrayElement_setNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.needsUpdate=!0}_setValue_arrayElement_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty[this.propertyIndex]=t[e],this.targetObject.matrixWorldNeedsUpdate=!0}_setValue_fromArray(t,e){this.resolvedProperty.fromArray(t,e)}_setValue_fromArray_setNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.needsUpdate=!0}_setValue_fromArray_setMatrixWorldNeedsUpdate(t,e){this.resolvedProperty.fromArray(t,e),this.targetObject.matrixWorldNeedsUpdate=!0}_getValue_unbound(t,e){this.bind(),this.getValue(t,e)}_setValue_unbound(t,e){this.bind(),this.setValue(t,e)}bind(){let t=this.node,e=this.parsedPath,n=e.objectName,s=e.propertyName,r=e.propertyIndex;if(t||(t=i.findNode(this.rootNode,e.nodeName),this.node=t),this.getValue=this._getValue_unavailable,this.setValue=this._setValue_unavailable,!t){wt("PropertyBinding: No target node found for track: "+this.path+".");return}if(n){let l=e.objectIndex;switch(n){case"materials":if(!t.material){Ct("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.materials){Ct("PropertyBinding: Can not bind to material.materials as node.material does not have a materials array.",this);return}t=t.material.materials;break;case"bones":if(!t.skeleton){Ct("PropertyBinding: Can not bind to bones as node does not have a skeleton.",this);return}t=t.skeleton.bones;for(let h=0;h<t.length;h++)if(t[h].name===l){l=h;break}break;case"map":if("map"in t){t=t.map;break}if(!t.material){Ct("PropertyBinding: Can not bind to material as node does not have a material.",this);return}if(!t.material.map){Ct("PropertyBinding: Can not bind to material.map as node.material does not have a map.",this);return}t=t.material.map;break;default:if(t[n]===void 0){Ct("PropertyBinding: Can not bind to objectName of node undefined.",this);return}t=t[n]}if(l!==void 0){if(t[l]===void 0){Ct("PropertyBinding: Trying to bind to objectIndex of objectName, but is undefined.",this,t);return}t=t[l]}}let a=t[s];if(a===void 0){let l=e.nodeName;Ct("PropertyBinding: Trying to update property for track: "+l+"."+s+" but it wasn't found.",t);return}let o=this.Versioning.None;this.targetObject=t,t.isMaterial===!0?o=this.Versioning.NeedsUpdate:t.isObject3D===!0&&(o=this.Versioning.MatrixWorldNeedsUpdate);let c=this.BindingType.Direct;if(r!==void 0){if(s==="morphTargetInfluences"){if(!t.geometry){Ct("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.",this);return}if(!t.geometry.morphAttributes){Ct("PropertyBinding: Can not bind to morphTargetInfluences because node does not have a geometry.morphAttributes.",this);return}t.morphTargetDictionary[r]!==void 0&&(r=t.morphTargetDictionary[r])}c=this.BindingType.ArrayElement,this.resolvedProperty=a,this.propertyIndex=r}else a.fromArray!==void 0&&a.toArray!==void 0?(c=this.BindingType.HasFromToArray,this.resolvedProperty=a):Array.isArray(a)?(c=this.BindingType.EntireArray,this.resolvedProperty=a):this.propertyName=s;this.getValue=this.GetterByBindingType[c],this.setValue=this.SetterByBindingTypeAndVersioning[c][o]}unbind(){this.node=null,this.getValue=this._getValue_unbound,this.setValue=this._setValue_unbound}};te.Composite=io;te.prototype.BindingType={Direct:0,EntireArray:1,ArrayElement:2,HasFromToArray:3};te.prototype.Versioning={None:0,NeedsUpdate:1,MatrixWorldNeedsUpdate:2};te.prototype.GetterByBindingType=[te.prototype._getValue_direct,te.prototype._getValue_array,te.prototype._getValue_arrayElement,te.prototype._getValue_toArray];te.prototype.SetterByBindingTypeAndVersioning=[[te.prototype._setValue_direct,te.prototype._setValue_direct_setNeedsUpdate,te.prototype._setValue_direct_setMatrixWorldNeedsUpdate],[te.prototype._setValue_array,te.prototype._setValue_array_setNeedsUpdate,te.prototype._setValue_array_setMatrixWorldNeedsUpdate],[te.prototype._setValue_arrayElement,te.prototype._setValue_arrayElement_setNeedsUpdate,te.prototype._setValue_arrayElement_setMatrixWorldNeedsUpdate],[te.prototype._setValue_fromArray,te.prototype._setValue_fromArray_setNeedsUpdate,te.prototype._setValue_fromArray_setMatrixWorldNeedsUpdate]];var Nm=new Float32Array(1);var so=class{static{this.prototype.isMatrix2=!0}constructor(t,e,n,s){this.elements=[1,0,0,1],t!==void 0&&this.set(t,e,n,s)}identity(){return this.set(1,0,0,1),this}fromArray(t,e=0){for(let n=0;n<4;n++)this.elements[n]=t[n+e];return this}set(t,e,n,s){let r=this.elements;return r[0]=t,r[2]=e,r[1]=n,r[3]=s,this}};function Fo(i,t,e,n){let s=Wh(n);switch(e){case bo:return i*t;case Ao:return i*t/s.components*s.byteLength;case Fr:return i*t/s.components*s.byteLength;case Wn:return i*t*2/s.components*s.byteLength;case Or:return i*t*2/s.components*s.byteLength;case To:return i*t*3/s.components*s.byteLength;case Ge:return i*t*4/s.components*s.byteLength;case Br:return i*t*4/s.components*s.byteLength;case _s:case xs:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case vs:case ys:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case kr:case Vr:return Math.max(i,16)*Math.max(t,8)/4;case zr:case Gr:return Math.max(i,8)*Math.max(t,8)/2;case Hr:case Wr:case qr:case Yr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*8;case Xr:case Ss:case Zr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case Jr:return Math.floor((i+3)/4)*Math.floor((t+3)/4)*16;case $r:return Math.floor((i+4)/5)*Math.floor((t+3)/4)*16;case Kr:return Math.floor((i+4)/5)*Math.floor((t+4)/5)*16;case Qr:return Math.floor((i+5)/6)*Math.floor((t+4)/5)*16;case jr:return Math.floor((i+5)/6)*Math.floor((t+5)/6)*16;case ta:return Math.floor((i+7)/8)*Math.floor((t+4)/5)*16;case ea:return Math.floor((i+7)/8)*Math.floor((t+5)/6)*16;case na:return Math.floor((i+7)/8)*Math.floor((t+7)/8)*16;case ia:return Math.floor((i+9)/10)*Math.floor((t+4)/5)*16;case sa:return Math.floor((i+9)/10)*Math.floor((t+5)/6)*16;case ra:return Math.floor((i+9)/10)*Math.floor((t+7)/8)*16;case aa:return Math.floor((i+9)/10)*Math.floor((t+9)/10)*16;case oa:return Math.floor((i+11)/12)*Math.floor((t+9)/10)*16;case la:return Math.floor((i+11)/12)*Math.floor((t+11)/12)*16;case ca:case ha:case ua:return Math.ceil(i/4)*Math.ceil(t/4)*16;case da:case fa:return Math.ceil(i/4)*Math.ceil(t/4)*8;case Ms:case pa:return Math.ceil(i/4)*Math.ceil(t/4)*16}throw new Error(`Unable to determine texture byte length for ${e} format.`)}function Wh(i){switch(i){case Ce:case vo:return{byteLength:1,components:1};case Ni:case yo:case ke:return{byteLength:2,components:1};case Nr:case Ur:return{byteLength:2,components:4};case ze:case Dr:case an:return{byteLength:4,components:1};case So:case Mo:return{byteLength:4,components:3}}throw new Error(`THREE.TextureUtils: Unknown texture type ${i}.`)}typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("register",{detail:{revision:"187"}}));typeof window<"u"&&(window.__THREE__?wt("WARNING: Multiple instances of Three.js being imported."):window.__THREE__="187");function kc(){let i=null,t=!1,e=null,n=null;function s(r,a){n=i.requestAnimationFrame(s),e(r,a)}return{start:function(){t!==!0&&e!==null&&i!==null&&(n=i.requestAnimationFrame(s),t=!0)},stop:function(){i!==null&&i.cancelAnimationFrame(n),t=!1},setAnimationLoop:function(r){e=r},setContext:function(r){i=r}}}function qh(i){let t=new WeakMap;function e(o,c){let l=o.array,h=o.usage,p=l.byteLength,u=i.createBuffer();i.bindBuffer(c,u),i.bufferData(c,l,h),o.onUploadCallback();let d;if(l instanceof Float32Array)d=i.FLOAT;else if(typeof Float16Array<"u"&&l instanceof Float16Array)d=i.HALF_FLOAT;else if(l instanceof Uint16Array)o.isFloat16BufferAttribute?d=i.HALF_FLOAT:d=i.UNSIGNED_SHORT;else if(l instanceof Int16Array)d=i.SHORT;else if(l instanceof Uint32Array)d=i.UNSIGNED_INT;else if(l instanceof Int32Array)d=i.INT;else if(l instanceof Int8Array)d=i.BYTE;else if(l instanceof Uint8Array)d=i.UNSIGNED_BYTE;else if(l instanceof Uint8ClampedArray)d=i.UNSIGNED_BYTE;else throw new Error("THREE.WebGLAttributes: Unsupported buffer data format: "+l);return{buffer:u,type:d,bytesPerElement:l.BYTES_PER_ELEMENT,version:o.version,size:p}}function n(o,c,l){let h=c.array,p=c.updateRanges;if(i.bindBuffer(l,o),p.length===0)i.bufferSubData(l,0,h);else{p.sort((d,_)=>d.start-_.start);let u=0;for(let d=1;d<p.length;d++){let _=p[u],y=p[d];y.start<=_.start+_.count+1?_.count=Math.max(_.count,y.start+y.count-_.start):(++u,p[u]=y)}p.length=u+1;for(let d=0,_=p.length;d<_;d++){let y=p[d];i.bufferSubData(l,y.start*h.BYTES_PER_ELEMENT,h,y.start,y.count)}c.clearUpdateRanges()}c.onUploadCallback()}function s(o){return o.isInterleavedBufferAttribute&&(o=o.data),t.get(o)}function r(o){o.isInterleavedBufferAttribute&&(o=o.data);let c=t.get(o);c&&(i.deleteBuffer(c.buffer),t.delete(o))}function a(o,c){if(o.isInterleavedBufferAttribute&&(o=o.data),o.isGLBufferAttribute){let h=t.get(o);(!h||h.version<o.version)&&t.set(o,{buffer:o.buffer,type:o.type,bytesPerElement:o.elementSize,version:o.version});return}let l=t.get(o);if(l===void 0)t.set(o,e(o,c));else if(l.version<o.version){if(l.size!==o.array.byteLength)throw new Error("THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.");n(l.buffer,o,c),l.version=o.version}}return{get:s,remove:r,update:a}}var Yh=`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,Zh=`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,Jh=`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,$h=`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,Kh=`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,Qh=`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,jh=`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	reflectedLight.indirectDiffuse *= ambientOcclusion;
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( USE_ENVMAP ) && defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		reflectedLight.indirectSpecular *= computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
	#endif
#endif`,tu=`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,eu=`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,nu=`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,iu=`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,su=`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,ru=`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,au=`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,ou=`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,lu=`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,cu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,hu=`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,uu=`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,du=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,fu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,pu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,mu=`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,gu=`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,_u=`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,xu=`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,vu=`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,yu=`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,Su=`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,Mu="gl_FragColor = linearToOutputTexel( gl_FragColor );",bu=`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,Tu=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,Au=`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,Eu=`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,wu=`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,Ru=`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,Cu=`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,Iu=`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,Pu=`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,Lu=`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,Du=`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( texture2D( gradientMap, coord ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,Nu=`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,Uu=`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,Fu=`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,Ou=`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
#if defined( USE_LIGHT_PROBES )
	uniform vec3 lightProbe[ 9 ];
#endif
vec3 shGetIrradianceAt( in vec3 normal, in vec3 shCoefficients[ 9 ] ) {
	float x = normal.x, y = normal.y, z = normal.z;
	vec3 result = shCoefficients[ 0 ] * 0.886227;
	result += shCoefficients[ 1 ] * 2.0 * 0.511664 * y;
	result += shCoefficients[ 2 ] * 2.0 * 0.511664 * z;
	result += shCoefficients[ 3 ] * 2.0 * 0.511664 * x;
	result += shCoefficients[ 4 ] * 2.0 * 0.429043 * x * y;
	result += shCoefficients[ 5 ] * 2.0 * 0.429043 * y * z;
	result += shCoefficients[ 6 ] * ( 0.743125 * z * z - 0.247708 );
	result += shCoefficients[ 7 ] * 2.0 * 0.429043 * x * z;
	result += shCoefficients[ 8 ] * 0.429043 * ( x * x - y * y );
	return result;
}
vec3 getLightProbeIrradiance( const in vec3 lightProbe[ 9 ], const in vec3 normal ) {
	vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec3 irradiance = shGetIrradianceAt( worldNormal, lightProbe );
	return irradiance;
}
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
#endif
#include <lightprobes_pars_fragment>`,Bu=`#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 bentNormal = cross( bitangent, viewDir );
				bentNormal = normalize( cross( bentNormal, bitangent ) );
				bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
				return getIBLRadiance( viewDir, bentNormal, roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					vec3 bentNormal = cross( bitangent, viewDir );
					bentNormal = normalize( cross( bentNormal, bitangent ) );
					bentNormal = normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
					return getIBLRetroRadiance( viewDir, bentNormal, roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,zu=`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,ku=`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,Gu=`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,Vu=`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,Hu=`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,Wu=`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = texture2D( dfgLUT, vec2( roughness, dotNV ) ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = texture2D( ltc_1, uv );
		vec4 t2 = texture2D( ltc_2, uv );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = texture2D( ltc_1, uvClearcoat );
			vec4 t2Clearcoat = texture2D( ltc_2, uvClearcoat );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 irradiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	#ifdef USE_SHEEN
		sheenSpecularIndirect += irradiance * material.sheenColor * IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness ) * RECIPROCAL_PI;
 	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 totalScatteringDielectric = singleScatteringDielectric + multiScatteringDielectric;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuse = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness ) * ( 1.0 - totalScatteringDielectric );
	#else
		vec3 diffuse = material.diffuseContribution * ( 1.0 - totalScatteringDielectric );
	#endif
	vec3 cosineWeightedIrradiance = irradiance * RECIPROCAL_PI;
	vec3 indirectSpecular = radiance * singleScattering;
	indirectSpecular += multiScattering * cosineWeightedIrradiance;
	vec3 indirectDiffuse = diffuse * cosineWeightedIrradiance;
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
		indirectDiffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
	reflectedLight.indirectDiffuse += indirectDiffuse;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}`,Xu=`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = texture2D( dfgLUT, vec2( material.roughness, dotNVms ) ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 iblIrradiance = vec3( 0.0 );
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if defined( USE_LIGHT_PROBES )
		irradiance += getLightProbeIrradiance( lightProbe, geometryNormal );
	#endif
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal );
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	vec3 radiance = vec3( 0.0 );
	vec3 clearcoatRadiance = vec3( 0.0 );
#endif`,qu=`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			iblIrradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,Yu=`#if defined( RE_IndirectDiffuse )
	#if defined( LAMBERT ) || defined( PHONG )
		irradiance += iblIrradiance;
	#endif
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, iblIrradiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,Zu=`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5;
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = texture( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ) );
	vec4 s1 = texture( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ) );
	vec4 s2 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s3 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s4 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s5 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ) );
	vec4 s6 = texture( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ) );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,Ju=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,$u=`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Ku=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,Qu=`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,ju=`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,td=`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,ed=`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,nd=`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,id=`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,sd=`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,rd=`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,ad=`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,od=`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,ld=`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,cd=`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,hd=`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,ud=`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,dd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,fd=`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,pd=`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,md=`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,gd=`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,_d=`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,xd=`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,vd=`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,yd=`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,Sd=`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,Md=`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,bd=`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,Td=`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,Ad=`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,Ed=`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,wd=`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,Rd=`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = texture2D( shadowMap, shadowCoord.xy ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = texture2D( shadowMap, shadowCoord.xy ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureCube( shadowMap, bd3D ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,Cd=`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,Id=`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,Pd=`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,Ld=`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,Dd=`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,Nd=`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,Ud=`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,Fd=`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,Od=`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,Bd=`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,zd=`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,kd=`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,Gd=`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,Vd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Hd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,Wd=`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,Xd=`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,qd=`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,Yd=`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Zd=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Jd=`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec4 texColor = textureCube( envMap, backgroundRotation * vWorldDirection );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,$d=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,Kd=`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,Qd=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,jd=`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,tf=`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,ef=`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,nf=`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,sf=`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,rf=`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,af=`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,of=`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,lf=`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,cf=`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,hf=`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,uf=`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,df=`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,ff=`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,pf=`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,mf=`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,gf=`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,_f=`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,xf=`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,vf=`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,yf=`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,Sf=`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,Mf=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,bf=`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,Tf=`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,Af=`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,Ef=`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`,Bt={alphahash_fragment:Yh,alphahash_pars_fragment:Zh,alphamap_fragment:Jh,alphamap_pars_fragment:$h,alphatest_fragment:Kh,alphatest_pars_fragment:Qh,aomap_fragment:jh,aomap_pars_fragment:tu,batching_pars_vertex:eu,batching_vertex:nu,begin_vertex:iu,beginnormal_vertex:su,bsdfs:ru,iridescence_fragment:au,bumpmap_pars_fragment:ou,clipping_planes_fragment:lu,clipping_planes_pars_fragment:cu,clipping_planes_pars_vertex:hu,clipping_planes_vertex:uu,color_fragment:du,color_pars_fragment:fu,color_pars_vertex:pu,color_vertex:mu,common:gu,defaultnormal_vertex:_u,displacementmap_pars_vertex:xu,displacementmap_vertex:vu,emissivemap_fragment:yu,emissivemap_pars_fragment:Su,colorspace_fragment:Mu,colorspace_pars_fragment:bu,envmap_fragment:Tu,envmap_common_pars_fragment:Au,envmap_pars_fragment:Eu,envmap_pars_vertex:wu,envmap_physical_pars_fragment:Bu,envmap_vertex:Ru,fog_vertex:Cu,fog_pars_vertex:Iu,fog_fragment:Pu,fog_pars_fragment:Lu,gradientmap_pars_fragment:Du,lightmap_pars_fragment:Nu,lights_lambert_fragment:Uu,lights_lambert_pars_fragment:Fu,lights_pars_begin:Ou,lights_toon_fragment:zu,lights_toon_pars_fragment:ku,lights_phong_fragment:Gu,lights_phong_pars_fragment:Vu,lights_physical_fragment:Hu,lights_physical_pars_fragment:Wu,lights_fragment_begin:Xu,lights_fragment_maps:qu,lights_fragment_end:Yu,lightprobes_pars_fragment:Zu,logdepthbuf_fragment:Ju,logdepthbuf_pars_fragment:$u,logdepthbuf_pars_vertex:Ku,logdepthbuf_vertex:Qu,map_fragment:ju,map_pars_fragment:td,map_particle_fragment:ed,map_particle_pars_fragment:nd,metalnessmap_fragment:id,metalnessmap_pars_fragment:sd,morphinstance_vertex:rd,morphcolor_vertex:ad,morphnormal_vertex:od,morphtarget_pars_vertex:ld,morphtarget_vertex:cd,normal_fragment_begin:hd,normal_fragment_maps:ud,normal_pars_fragment:dd,normal_pars_vertex:fd,normal_vertex:pd,normalmap_pars_fragment:md,clearcoat_normal_fragment_begin:gd,clearcoat_normal_fragment_maps:_d,clearcoat_pars_fragment:xd,iridescence_pars_fragment:vd,opaque_fragment:yd,packing:Sd,premultiplied_alpha_fragment:Md,project_vertex:bd,dithering_fragment:Td,dithering_pars_fragment:Ad,roughnessmap_fragment:Ed,roughnessmap_pars_fragment:wd,shadowmap_pars_fragment:Rd,shadowmap_pars_vertex:Cd,shadowmap_vertex:Id,shadowmask_pars_fragment:Pd,skinbase_vertex:Ld,skinning_pars_vertex:Dd,skinning_vertex:Nd,skinnormal_vertex:Ud,specularmap_fragment:Fd,specularmap_pars_fragment:Od,tonemapping_fragment:Bd,tonemapping_pars_fragment:zd,transmission_fragment:kd,transmission_pars_fragment:Gd,uv_pars_fragment:Vd,uv_pars_vertex:Hd,uv_vertex:Wd,worldpos_vertex:Xd,background_vert:qd,background_frag:Yd,backgroundCube_vert:Zd,backgroundCube_frag:Jd,cube_vert:$d,cube_frag:Kd,depth_vert:Qd,depth_frag:jd,distance_vert:tf,distance_frag:ef,equirect_vert:nf,equirect_frag:sf,linedashed_vert:rf,linedashed_frag:af,meshbasic_vert:of,meshbasic_frag:lf,meshlambert_vert:cf,meshlambert_frag:hf,meshmatcap_vert:uf,meshmatcap_frag:df,meshnormal_vert:ff,meshnormal_frag:pf,meshphong_vert:mf,meshphong_frag:gf,meshphysical_vert:_f,meshphysical_frag:xf,meshtoon_vert:vf,meshtoon_frag:yf,points_vert:Sf,points_frag:Mf,shadow_vert:bf,shadow_frag:Tf,sprite_vert:Af,sprite_frag:Ef},ft={common:{diffuse:{value:new Ft(16777215)},opacity:{value:1},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new It}},envmap:{envMap:{value:null},envMapRotation:{value:new It},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new It}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new It}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new It},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new It},normalScale:{value:new zt(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new It},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new It}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new It}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new It}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new Ft(16777215)}},lights:{ambientLightColor:{value:[]},lightProbe:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]}},points:{diffuse:{value:new Ft(16777215)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0},uvTransform:{value:new It}},sprite:{diffuse:{value:new Ft(16777215)},opacity:{value:1},center:{value:new zt(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new It},alphaMap:{value:null},alphaMapTransform:{value:new It},alphaTest:{value:0}}},mn={basic:{uniforms:Ie([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.fog]),vertexShader:Bt.meshbasic_vert,fragmentShader:Bt.meshbasic_frag},lambert:{uniforms:Ie([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Ft(0)},envMapIntensity:{value:1}}]),vertexShader:Bt.meshlambert_vert,fragmentShader:Bt.meshlambert_frag},phong:{uniforms:Ie([ft.common,ft.specularmap,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,ft.lights,{emissive:{value:new Ft(0)},specular:{value:new Ft(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:Bt.meshphong_vert,fragmentShader:Bt.meshphong_frag},standard:{uniforms:Ie([ft.common,ft.envmap,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.roughnessmap,ft.metalnessmap,ft.fog,ft.lights,{emissive:{value:new Ft(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag},toon:{uniforms:Ie([ft.common,ft.aomap,ft.lightmap,ft.emissivemap,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.gradientmap,ft.fog,ft.lights,{emissive:{value:new Ft(0)}}]),vertexShader:Bt.meshtoon_vert,fragmentShader:Bt.meshtoon_frag},matcap:{uniforms:Ie([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,ft.fog,{matcap:{value:null}}]),vertexShader:Bt.meshmatcap_vert,fragmentShader:Bt.meshmatcap_frag},points:{uniforms:Ie([ft.points,ft.fog]),vertexShader:Bt.points_vert,fragmentShader:Bt.points_frag},dashed:{uniforms:Ie([ft.common,ft.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:Bt.linedashed_vert,fragmentShader:Bt.linedashed_frag},depth:{uniforms:Ie([ft.common,ft.displacementmap]),vertexShader:Bt.depth_vert,fragmentShader:Bt.depth_frag},normal:{uniforms:Ie([ft.common,ft.bumpmap,ft.normalmap,ft.displacementmap,{opacity:{value:1}}]),vertexShader:Bt.meshnormal_vert,fragmentShader:Bt.meshnormal_frag},sprite:{uniforms:Ie([ft.sprite,ft.fog]),vertexShader:Bt.sprite_vert,fragmentShader:Bt.sprite_frag},background:{uniforms:{uvTransform:{value:new It},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:Bt.background_vert,fragmentShader:Bt.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new It}},vertexShader:Bt.backgroundCube_vert,fragmentShader:Bt.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:Bt.cube_vert,fragmentShader:Bt.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:Bt.equirect_vert,fragmentShader:Bt.equirect_frag},distance:{uniforms:Ie([ft.common,ft.displacementmap,{referencePosition:{value:new O},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:Bt.distance_vert,fragmentShader:Bt.distance_frag},shadow:{uniforms:Ie([ft.lights,ft.fog,{color:{value:new Ft(0)},opacity:{value:1}}]),vertexShader:Bt.shadow_vert,fragmentShader:Bt.shadow_frag}};mn.physical={uniforms:Ie([mn.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new It},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new It},clearcoatNormalScale:{value:new zt(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new It},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new It},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new It},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new It},sheen:{value:0},sheenColor:{value:new Ft(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new It},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new It},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new It},transmissionSamplerSize:{value:new zt},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new It},attenuationDistance:{value:0},attenuationColor:{value:new Ft(0)},specularColor:{value:new Ft(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new It},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new It},anisotropyVector:{value:new zt},anisotropyMap:{value:null},anisotropyMapTransform:{value:new It}}]),vertexShader:Bt.meshphysical_vert,fragmentShader:Bt.meshphysical_frag};var ga={r:0,b:0,g:0},wf=new $t,Gc=new It;Gc.set(-1,0,0,0,1,0,0,0,1);function Rf(i,t,e,n,s,r){let a=new Ft(0),o=s===!0?0:1,c,l,h=null,p=0,u=null;function d(S){let R=S.isScene===!0?S.background:null;if(R&&R.isTexture){let T=S.backgroundBlurriness>0;R=t.get(R,T)}return R}function _(S){let R=!1,T=d(S);T===null?m(a,o):T&&T.isColor&&(m(T,1),R=!0);let E=i.xr.getEnvironmentBlendMode();E==="additive"?e.buffers.color.setClear(0,0,0,1,r):E==="alpha-blend"&&e.buffers.color.setClear(0,0,0,0,r),(i.autoClear||R)&&(e.buffers.depth.setTest(!0),e.buffers.depth.setMask(!0),e.buffers.color.setMask(!0),i.clear(i.autoClearColor,i.autoClearDepth,i.autoClearStencil))}function y(S,R){let T=d(R);T&&T.isCubeTexture?(l===void 0&&(l=new Je(new Ci(1,1,1),new $e({name:"BackgroundCubeMaterial",uniforms:ai(mn.backgroundCube.uniforms),vertexShader:mn.backgroundCube.vertexShader,fragmentShader:mn.backgroundCube.fragmentShader,side:be,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute("normal"),l.geometry.deleteAttribute("uv"),l.onBeforeRender=function(E,A,g){this.matrixWorld.copyPosition(g.matrixWorld)},Object.defineProperty(l.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),n.update(l)),l.material.uniforms.envMap.value=T,l.material.uniforms.backgroundBlurriness.value=R.backgroundBlurriness,l.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,l.material.uniforms.backgroundRotation.value.setFromMatrix4(wf.makeRotationFromEuler(R.backgroundRotation)).transpose(),T.isRenderTargetTexture===!1&&l.material.uniforms.backgroundRotation.value.premultiply(Gc),l.material.toneMapped=Wt.getTransfer(T.colorSpace)!==Yt,(h!==T||p!==T.version||u!==i.toneMapping)&&(l.material.needsUpdate=!0,h=T,p=T.version,u=i.toneMapping),l.layers.enableAll(),S.unshift(l,l.geometry,l.material,0,0,null)):T&&T.isTexture&&(c===void 0&&(c=new Je(new jn(2,2),new $e({name:"BackgroundMaterial",uniforms:ai(mn.background.uniforms),vertexShader:mn.background.vertexShader,fragmentShader:mn.background.fragmentShader,side:Vn,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),c.geometry.deleteAttribute("normal"),Object.defineProperty(c.material,"map",{get:function(){return this.uniforms.t2D.value}}),n.update(c)),c.material.uniforms.t2D.value=T,c.material.uniforms.backgroundIntensity.value=R.backgroundIntensity,c.material.toneMapped=Wt.getTransfer(T.colorSpace)!==Yt,T.matrixAutoUpdate===!0&&T.updateMatrix(),c.material.uniforms.uvTransform.value.copy(T.matrix),(h!==T||p!==T.version||u!==i.toneMapping)&&(c.material.needsUpdate=!0,h=T,p=T.version,u=i.toneMapping),c.layers.enableAll(),S.unshift(c,c.geometry,c.material,0,0,null))}function m(S,R){S.getRGB(ga,Do(i)),e.buffers.color.setClear(ga.r,ga.g,ga.b,R,r)}function f(){l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),c!==void 0&&(c.geometry.dispose(),c.material.dispose(),c=void 0)}return{getClearColor:function(){return a},setClearColor:function(S,R=1){a.set(S),o=R,m(a,o)},getClearAlpha:function(){return o},setClearAlpha:function(S){o=S,m(a,o)},render:_,addToRenderList:y,dispose:f}}function Cf(i,t){let e=i.getParameter(i.MAX_VERTEX_ATTRIBS),n={},s=u(null),r=s,a=!1;function o(D,k,q,I,W){let $=!1,G=p(D,I,q,k);r!==G&&(r=G,l(r.object)),$=d(D,I,q,W),$&&_(D,I,q,W),W!==null&&t.update(W,i.ELEMENT_ARRAY_BUFFER),($||a)&&(a=!1,T(D,k,q,I),W!==null&&i.bindBuffer(i.ELEMENT_ARRAY_BUFFER,t.get(W).buffer))}function c(){return i.createVertexArray()}function l(D){return i.bindVertexArray(D)}function h(D){return i.deleteVertexArray(D)}function p(D,k,q,I){let W=I.wireframe===!0,$=n[k.id];$===void 0&&($={},n[k.id]=$);let G=D.isInstancedMesh===!0?D.id:0,et=$[G];et===void 0&&(et={},$[G]=et);let H=et[q.id];H===void 0&&(H={},et[q.id]=H);let Q=H[W];return Q===void 0&&(Q=u(c()),H[W]=Q),Q}function u(D){let k=[],q=[],I=[];for(let W=0;W<e;W++)k[W]=0,q[W]=0,I[W]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:k,enabledAttributes:q,attributeDivisors:I,object:D,attributes:{},index:null}}function d(D,k,q,I){let W=r.attributes,$=k.attributes,G=0,et=q.getAttributes();for(let H in et)if(et[H].location>=0){let j=W[H],St=$[H];if(St===void 0&&(H==="instanceMatrix"&&D.instanceMatrix&&(St=D.instanceMatrix),H==="instanceColor"&&D.instanceColor&&(St=D.instanceColor)),j===void 0||j.attribute!==St||St&&j.data!==St.data)return!0;G++}return r.attributesNum!==G||r.index!==I}function _(D,k,q,I){let W={},$=k.attributes,G=0,et=q.getAttributes();for(let H in et)if(et[H].location>=0){let j=$[H];j===void 0&&(H==="instanceMatrix"&&D.instanceMatrix&&(j=D.instanceMatrix),H==="instanceColor"&&D.instanceColor&&(j=D.instanceColor));let St={};St.attribute=j,j&&j.data&&(St.data=j.data),W[H]=St,G++}r.attributes=W,r.attributesNum=G,r.index=I}function y(){let D=r.newAttributes;for(let k=0,q=D.length;k<q;k++)D[k]=0}function m(D){f(D,0)}function f(D,k){let q=r.newAttributes,I=r.enabledAttributes,W=r.attributeDivisors;q[D]=1,I[D]===0&&(i.enableVertexAttribArray(D),I[D]=1),W[D]!==k&&(i.vertexAttribDivisor(D,k),W[D]=k)}function S(){let D=r.newAttributes,k=r.enabledAttributes;for(let q=0,I=k.length;q<I;q++)k[q]!==D[q]&&(i.disableVertexAttribArray(q),k[q]=0)}function R(D,k,q,I,W,$,G){G===!0?i.vertexAttribIPointer(D,k,q,W,$):i.vertexAttribPointer(D,k,q,I,W,$)}function T(D,k,q,I){y();let W=I.attributes,$=q.getAttributes(),G=k.defaultAttributeValues;for(let et in $){let H=$[et];if(H.location>=0){let Q=W[et];if(Q===void 0&&(et==="instanceMatrix"&&D.instanceMatrix&&(Q=D.instanceMatrix),et==="instanceColor"&&D.instanceColor&&(Q=D.instanceColor)),Q!==void 0){let j=Q.normalized,St=Q.itemSize,Lt=t.get(Q);if(Lt===void 0)continue;let Z=Lt.buffer,pt=Lt.type,xt=Lt.bytesPerElement,At=pt===i.INT||pt===i.UNSIGNED_INT||Q.gpuType===Dr;if(Q.isInterleavedBufferAttribute){let mt=Q.data,Nt=mt.isInterleavedBuffer===!0?mt.stride:mt.itemSize,ae=Q.offset;if(mt.isInstancedInterleavedBuffer||mt.isInstancedBufferAttribute){for(let Rt=0;Rt<H.locationSize;Rt++)f(H.location+Rt,mt.meshPerAttribute);D.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=mt.meshPerAttribute*mt.count)}else for(let Rt=0;Rt<H.locationSize;Rt++)m(H.location+Rt);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let Rt=0;Rt<H.locationSize;Rt++)R(H.location+Rt,St/H.locationSize,pt,j,Nt*xt,(ae+St/H.locationSize*Rt)*xt,At)}else{if(Q.isInstancedBufferAttribute){for(let mt=0;mt<H.locationSize;mt++)f(H.location+mt,Q.meshPerAttribute);D.isInstancedMesh!==!0&&I._maxInstanceCount===void 0&&(I._maxInstanceCount=Q.meshPerAttribute*Q.count)}else for(let mt=0;mt<H.locationSize;mt++)m(H.location+mt);i.bindBuffer(i.ARRAY_BUFFER,Z);for(let mt=0;mt<H.locationSize;mt++)R(H.location+mt,St/H.locationSize,pt,j,St*xt,St/H.locationSize*mt*xt,At)}}else if(G!==void 0){let j=G[et];if(j!==void 0)switch(j.length){case 2:i.vertexAttrib2fv(H.location,j);break;case 3:i.vertexAttrib3fv(H.location,j);break;case 4:i.vertexAttrib4fv(H.location,j);break;default:i.vertexAttrib1fv(H.location,j)}}}}S()}function E(){B();for(let D in n){let k=n[D];for(let q in k){let I=k[q];for(let W in I){let $=I[W];for(let G in $)h($[G].object),delete $[G];delete I[W]}}delete n[D]}}function A(D){if(n[D.id]===void 0)return;let k=n[D.id];for(let q in k){let I=k[q];for(let W in I){let $=I[W];for(let G in $)h($[G].object),delete $[G];delete I[W]}}delete n[D.id]}function g(D){for(let k in n){let q=n[k];for(let I in q){let W=q[I];if(W[D.id]===void 0)continue;let $=W[D.id];for(let G in $)h($[G].object),delete $[G];delete W[D.id]}}}function M(D){for(let k in n){let q=n[k],I=D.isInstancedMesh===!0?D.id:0,W=q[I];if(W!==void 0){for(let $ in W){let G=W[$];for(let et in G)h(G[et].object),delete G[et];delete W[$]}delete q[I],Object.keys(q).length===0&&delete n[k]}}}function B(){P(),a=!0,r!==s&&(r=s,l(r.object))}function P(){s.geometry=null,s.program=null,s.wireframe=!1}return{setup:o,reset:B,resetDefaultState:P,dispose:E,releaseStatesOfGeometry:A,releaseStatesOfObject:M,releaseStatesOfProgram:g,initAttributes:y,enableAttribute:m,disableUnusedAttributes:S}}function If(i,t,e){let n;function s(c){n=c}function r(c,l){i.drawArrays(n,c,l),e.update(l,n,1)}function a(c,l,h){h!==0&&(i.drawArraysInstanced(n,c,l,h),e.update(l,n,h))}function o(c,l,h){if(h===0)return;t.get("WEBGL_multi_draw").multiDrawArraysWEBGL(n,c,0,l,0,h);let u=0;for(let d=0;d<h;d++)u+=l[d];e.update(u,n,1)}this.setMode=s,this.render=r,this.renderInstances=a,this.renderMultiDraw=o}function Pf(i,t,e,n){let s;function r(){if(s!==void 0)return s;if(t.has("EXT_texture_filter_anisotropic")===!0){let g=t.get("EXT_texture_filter_anisotropic");s=i.getParameter(g.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else s=0;return s}function a(g){return!(g!==Ge&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_FORMAT))}function o(g){let M=g===ke&&(t.has("EXT_color_buffer_half_float")||t.has("EXT_color_buffer_float"));return!(g!==Ce&&g!==an&&!M&&n.convert(g)!==i.getParameter(i.IMPLEMENTATION_COLOR_READ_TYPE))}function c(g){if(g==="highp"){if(i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.HIGH_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.HIGH_FLOAT).precision>0)return"highp";g="mediump"}return g==="mediump"&&i.getShaderPrecisionFormat(i.VERTEX_SHADER,i.MEDIUM_FLOAT).precision>0&&i.getShaderPrecisionFormat(i.FRAGMENT_SHADER,i.MEDIUM_FLOAT).precision>0?"mediump":"lowp"}let l=e.precision!==void 0?e.precision:"highp",h=c(l);h!==l&&(wt("WebGLRenderer:",l,"not supported, using",h,"instead."),l=h);let p=e.reversedDepthBuffer===!0&&t.has("EXT_clip_control"),u=e.logarithmicDepthBuffer===!0&&p===!1;e.reversedDepthBuffer===!0&&p===!1&&wt("WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer."),e.logarithmicDepthBuffer===!0&&p===!0&&wt("WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.");let d=i.getParameter(i.MAX_TEXTURE_IMAGE_UNITS),_=i.getParameter(i.MAX_VERTEX_TEXTURE_IMAGE_UNITS),y=i.getParameter(i.MAX_TEXTURE_SIZE),m=i.getParameter(i.MAX_CUBE_MAP_TEXTURE_SIZE),f=i.getParameter(i.MAX_VERTEX_ATTRIBS),S=i.getParameter(i.MAX_VERTEX_UNIFORM_VECTORS),R=i.getParameter(i.MAX_VARYING_VECTORS),T=i.getParameter(i.MAX_FRAGMENT_UNIFORM_VECTORS),E=i.getParameter(i.MAX_SAMPLES),A=i.getParameter(i.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:r,getMaxPrecision:c,textureFormatReadable:a,textureTypeReadable:o,precision:l,logarithmicDepthBuffer:u,reversedDepthBuffer:p,maxTextures:d,maxVertexTextures:_,maxTextureSize:y,maxCubemapSize:m,maxAttributes:f,maxVertexUniforms:S,maxVaryings:R,maxFragmentUniforms:T,maxSamples:E,samples:A}}function Lf(i){let t=this,e=null,n=0,s=!1,r=!1,a=new nn,o=new It,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(p,u){let d=p.length!==0||u||n!==0||s;return s=u,n=p.length,d},this.beginShadows=function(){r=!0,h(null)},this.endShadows=function(){r=!1},this.setGlobalState=function(p,u){e=h(p,u,0)},this.setState=function(p,u,d){let _=p.clippingPlanes,y=p.clipIntersection,m=p.clipShadows,f=i.get(p);if(!s||_===null||_.length===0||r&&!m)r?h(null):l();else{let S=r?0:n,R=S*4,T=f.clippingState||null;c.value=T,T=h(_,u,R,d);for(let E=0;E!==R;++E)T[E]=e[E];f.clippingState=T,this.numIntersection=y?this.numPlanes:0,this.numPlanes+=S}};function l(){c.value!==e&&(c.value=e,c.needsUpdate=n>0),t.numPlanes=n,t.numIntersection=0}function h(p,u,d,_){let y=p!==null?p.length:0,m=null;if(y!==0){if(m=c.value,_!==!0||m===null){let f=d+y*4,S=u.matrixWorldInverse;o.getNormalMatrix(S),(m===null||m.length<f)&&(m=new Float32Array(f));for(let R=0,T=d;R!==y;++R,T+=4)a.copy(p[R]).applyMatrix4(S,o),a.normal.toArray(m,T),m[T+3]=a.constant}c.value=m,c.needsUpdate=!0}return t.numPlanes=y,t.numIntersection=0,m}}var Es=class extends Ne{constructor(t=1,e={}){super(t,t,e),this.isWebGLCubeRenderTarget=!0;let n={width:t,height:t,depth:1},s=[n,n,n,n,n,n];this.texture=new es(s),this._setTextureOptions(e),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(t,e){this.texture.type=e.type,this.texture.colorSpace=e.colorSpace,this.texture.generateMipmaps=e.generateMipmaps,this.texture.minFilter=e.minFilter,this.texture.magFilter=e.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},s=new Ci(5,5,5),r=new $e({name:"CubemapFromEquirect",uniforms:ai(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:be,blending:ni});r.uniforms.tEquirect.value=e;let a=new Je(s,r),o=e.minFilter;return e.minFilter===rn&&(e.minFilter=Se),new Pi(1,10,this).update(t,a),e.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(t,e=!0,n=!0,s=!0){let r=t.getRenderTarget();for(let a=0;a<6;a++)t.setRenderTarget(this,a),t.clear(e,n,s);t.setRenderTarget(r)}},vc=256,Df=3,Nf=20,Vc=256,Hc=16,Uf=3,Ff=new O,Of=new Ft,xa=class i{constructor(t){this._renderer=t,this._cubeSize=0,this._sourceTarget=null,this._cubeCamera=new Pi(1,10,null),this._boxMesh=new Je(new Ci(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null,this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(t,e=0,n=.1,s=100,r={}){let{size:a=256,position:o=Ff}=r,c=this._renderer;this._setSize(a);let l=this._allocateTarget(),h=this._getSourceTarget(!0);e>0&&(h.texture.mipmapsAutoUpdate=!1);let p=c.autoClear,u=c.autoClearColor,d=c.autoClearDepth,_=c.autoClearStencil,y=t.background;c.autoClear=!0,c.autoClearColor=!0,c.autoClearDepth=!0,c.autoClearStencil=!0,y===null&&(t.background=c.getClearColor(Of));let m=new Pi(n,s,h);return m.position.copy(o),m.update(c,t),c.autoClear=p,c.autoClearColor=u,c.autoClearDepth=d,c.autoClearStencil=_,t.background=y,e>0&&(h.texture.mipmapsAutoUpdate=!0,this._blur(l,e)),this._applyPMREM(l),l}fromEquirectangular(t,e=null){return this._fromTexture(t,e)}fromCubemap(t,e=null){return this._fromTexture(t,e)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=Mc(),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=Sc(),this._compileMaterial(this._equirectMaterial))}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._boxMesh.geometry.dispose()}static lodToRoughness(t,e){return e>0?1-Math.sqrt(1-t/e):0}_setSize(t){this._cubeSize=Math.max(vc,pc(t))}_fromTexture(t,e){t.mapping===si||t.mapping===Di?this._setSize(t.image.length===0?vc:t.image[0].width||t.image[0].image.width):this._setSize(t.image.width/4);let n=e||this._allocateTarget();return this._textureToCubemap(t),this._applyPMREM(n),n}_allocateTarget(){let t=this._cubeSize,e=yc(t,!1,!1),n=Math.log2(t)-Df;for(let s=0;s<=n;s++)e.texture.mipmaps.push({width:t>>s,height:t>>s});return e.texture.name="PMREM",e.texture.isPMREMTexture=!0,e}_getSourceTarget(t=!1){let e=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==e||t&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=yc(e,!0,t)),this._sourceTarget}_compileMaterial(t){this._boxMesh.material=t,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}_renderCube(t,e,n){let s=this._boxMesh,r=this._cubeCamera;s.material=n,r.renderTarget=t,r.activeMipmapLevel=e;let a=t.width>>e;t.viewport.set(0,0,a,a),r.update(this._renderer,s),t.viewport.set(0,0,t.width,t.height)}_textureToCubemap(t){let e;t.mapping===si||t.mapping===Di?(this._cubemapMaterial===null&&(this._cubemapMaterial=Mc()),e=this._cubemapMaterial,e.uniforms.flipEnvMap.value=t.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=Sc()),e=this._equirectMaterial),e.uniforms.envMap.value=t,this._renderCube(this._getSourceTarget(),0,e)}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=Bf(),this._integrationMaterial=zf());let e=this._cubeSize,n=t.texture.mipmaps.length-1,s=this._ggxMaterial.uniforms;s.envMap.value=this._sourceTarget.texture;let r=this._integrationMaterial.uniforms;r.envMap.value=this._sourceTarget.texture,r.sourceLod.value=Math.log2(e/Hc);for(let a=0;a<=n;a++){let o=i.lodToRoughness(a,n);if(a>n-Uf)r.roughness.value=o,this._renderCube(t,a,this._integrationMaterial);else{let c=o>0?Math.log2(e)+.5*Math.log2(6/(Vc*Math.pow(o,4)))+.5:0;s.roughness.value=o,s.lodBias.value=c,this._renderCube(t,a,this._ggxMaterial)}}}_blur(t,e){this._blurMaterial===null&&(this._blurMaterial=kf());let n=this._blurMaterial,s=n.uniforms,r=this._sourceTarget;s.sigma.value=Math.min(e,Math.PI)/Math.SQRT2,s.envMap.value=r.texture,this._renderCube(t,0,n),s.envMap.value=t.texture,this._renderCube(r,0,n)}};function yc(i,t,e){return new Es(i,{minFilter:rn,generateMipmaps:t,type:ke,colorSpace:Wi,depthBuffer:e})}function ws(i,t,e){return new $e({name:i,uniforms:t,vertexShader:Bt.cube_vert,fragmentShader:e,side:be,blending:ni,depthTest:!1,depthWrite:!1})}function Bf(){return ws("PMREMGGXConvolution",{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${Vc}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function zf(){return ws("PMREMGGXIntegration",{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:Hc}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function kf(){return ws("PMREMSphericalGaussianBlur",{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${Nf}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function Sc(){return ws("PMREMEquirectangularToCubemap",{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function Mc(){return ws("PMREMCubemapToCubemap",{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureCube( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ) ).rgb, 1.0 );

		}
	`)}function Gf(i){let t=new WeakMap,e=new WeakMap,n=null;function s(u,d=!1){return u==null?null:d?a(u):r(u)}function r(u){if(u&&u.isTexture){let d=u.mapping;if(d===Ir||d===Pr)if(t.has(u)){let _=t.get(u).texture;return o(_,u.mapping)}else{let _=u.image;if(_&&_.height>0){let y=new Es(_.height);return y.fromEquirectangularTexture(i,u),t.set(u,y),u.addEventListener("dispose",l),o(y.texture,u.mapping)}else return null}}return u}function a(u){if(u&&u.isTexture&&u.isPMREMTexture!==!0){let d=u.mapping,_=d===Ir||d===Pr,y=d===si||d===Di;if(_||y){let m=e.get(u),f=m!==void 0?m.texture.pmremVersion:0;if(u.isRenderTargetTexture&&u.pmremVersion!==f)return n===null&&(n=new xa(i)),m=_?n.fromEquirectangular(u,m):n.fromCubemap(u,m),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),m.texture;if(m!==void 0)return m.texture;{let S=u.image;return _&&S&&S.height>0||y&&S&&c(S)?(n===null&&(n=new xa(i)),m=_?n.fromEquirectangular(u):n.fromCubemap(u),m.texture.pmremVersion=u.pmremVersion,e.set(u,m),u.addEventListener("dispose",h),m.texture):null}}}return u}function o(u,d){return d===Ir?u.mapping=si:d===Pr&&(u.mapping=Di),u}function c(u){let d=0,_=6;for(let y=0;y<_;y++)u[y]!==void 0&&d++;return d===_}function l(u){let d=u.target;d.removeEventListener("dispose",l);let _=t.get(d);_!==void 0&&(t.delete(d),_.dispose())}function h(u){let d=u.target;d.removeEventListener("dispose",h);let _=e.get(d);_!==void 0&&(e.delete(d),_.dispose())}function p(){t=new WeakMap,e=new WeakMap,n!==null&&(n.dispose(),n=null)}return{get:s,dispose:p}}function Vf(i){let t={};function e(n){if(t[n]!==void 0)return t[n];let s=i.getExtension(n);return t[n]=s,s}return{has:function(n){return e(n)!==null},init:function(){e("EXT_color_buffer_float"),e("WEBGL_clip_cull_distance"),e("OES_texture_float_linear"),e("EXT_color_buffer_half_float"),e("WEBGL_multisampled_render_to_texture"),e("WEBGL_render_shared_exponent")},get:function(n){let s=e(n);return s===null&&Vi("WebGLRenderer: "+n+" extension not supported."),s}}}function Hf(i,t,e,n){let s={},r=new WeakMap,a=new FinalizationRegistry(_=>delete s[_]);function o(_){c(_.target)}function c(_){_.index!==null&&t.remove(_.index);for(let m in _.attributes)t.remove(_.attributes[m]);_.removeEventListener("dispose",o),delete s[_.id],a.unregister(_);let y=r.get(_);y&&(t.remove(y),r.delete(_)),n.releaseStatesOfGeometry(_),_.isInstancedBufferGeometry===!0&&delete _._maxInstanceCount,e.memory.geometries--}function l(_,y){return s[y.id]!==void 0||(y.addEventListener("dispose",o),s[y.id]=new WeakRef(y),a.register(y,y.id,y),e.memory.geometries++),y}function h(_){let y=_.attributes;for(let m in y)t.update(y[m],i.ARRAY_BUFFER)}function p(_){let y=_.index,m=_.attributes.position,f=0;if(m===void 0)return;let S=y!==null?y.array.length:m.array.length/3-1,R=m.count>=65535?Qi:Ki,T=new R(Math.ceil(S/3)*6,1),E=T.array;if(y!==null){let g=y.array;f=y.version;for(let M=0,B=0;M<S;M+=3){let P=g[M+0],D=g[M+1],k=g[M+2];E[B++]=P,E[B++]=D,E[B++]=D,E[B++]=k,E[B++]=k,E[B++]=P}}else{f=m.version;for(let g=0,M=0;g<S;g+=3){let B=g+0,P=g+1,D=g+2;E[M++]=B,E[M++]=P,E[M++]=P,E[M++]=D,E[M++]=D,E[M++]=B}}T.version=f;let A=r.get(_);A&&t.remove(A),r.set(_,T)}function u(_){let y=r.get(_);if(y){let m=_.index;m!==null&&y.version<m.version&&p(_)}else p(_);return r.get(_)}function d(){for(let _ in s){let y=s[_].deref();y!==void 0&&c(y)}}return{get:l,update:h,getWireframeAttribute:u,dispose:d}}function Wf(i,t,e){let n;function s(p){n=p}let r,a;function o(p){r=p.type,a=p.bytesPerElement}function c(p,u){i.drawElements(n,u,r,p*a),e.update(u,n,1)}function l(p,u,d){d!==0&&(i.drawElementsInstanced(n,u,r,p*a,d),e.update(u,n,d))}function h(p,u,d){if(d===0)return;t.get("WEBGL_multi_draw").multiDrawElementsWEBGL(n,u,0,r,p,0,d);let y=0;for(let m=0;m<d;m++)y+=u[m];e.update(y,n,1)}this.setMode=s,this.setIndex=o,this.render=c,this.renderInstances=l,this.renderMultiDraw=h}function Xf(i){let t={geometries:0,textures:0},e={frame:0,calls:0,triangles:0,points:0,lines:0};function n(r,a,o){switch(e.calls++,a){case i.TRIANGLES:e.triangles+=o*(r/3);break;case i.LINES:e.lines+=o*(r/2);break;case i.LINE_STRIP:e.lines+=o*(r-1);break;case i.LINE_LOOP:e.lines+=o*r;break;case i.POINTS:e.points+=o*r;break;default:Ct("WebGLInfo: Unknown draw mode:",a);break}}function s(){e.calls=0,e.triangles=0,e.points=0,e.lines=0}return{memory:t,render:e,programs:null,autoReset:!0,reset:s,update:n}}function qf(i,t,e){let n=new WeakMap,s=new ie;function r(a,o,c){let l=a.morphTargetInfluences,h=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,p=h!==void 0?h.length:0,u=n.get(o);if(u===void 0||u.count!==p){let B=function(){g.dispose(),n.delete(o),o.removeEventListener("dispose",B)};u!==void 0&&u.texture.dispose();let d=o.morphAttributes.position!==void 0,_=o.morphAttributes.normal!==void 0,y=o.morphAttributes.color!==void 0,m=o.morphAttributes.position||[],f=o.morphAttributes.normal||[],S=o.morphAttributes.color||[],R=0;d===!0&&(R=1),_===!0&&(R=2),y===!0&&(R=3);let T=o.attributes.position.count*R,E=1;T>t.maxTextureSize&&(E=Math.ceil(T/t.maxTextureSize),T=t.maxTextureSize);let A=new Float32Array(T*E*4*p),g=new Yi(A,T,E,p);g.type=an,g.needsUpdate=!0;let M=R*4;for(let P=0;P<p;P++){let D=m[P],k=f[P],q=S[P],I=T*E*4*P;for(let W=0;W<D.count;W++){let $=W*M;d===!0&&(s.fromBufferAttribute(D,W),A[I+$+0]=s.x,A[I+$+1]=s.y,A[I+$+2]=s.z,A[I+$+3]=0),_===!0&&(s.fromBufferAttribute(k,W),A[I+$+4]=s.x,A[I+$+5]=s.y,A[I+$+6]=s.z,A[I+$+7]=0),y===!0&&(s.fromBufferAttribute(q,W),A[I+$+8]=s.x,A[I+$+9]=s.y,A[I+$+10]=s.z,A[I+$+11]=q.itemSize===4?s.w:1)}}u={count:p,texture:g,size:new zt(T,E)},n.set(o,u),o.addEventListener("dispose",B)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)c.getUniforms().setValue(i,"morphTexture",a.morphTexture,e);else{let d=0;for(let y=0;y<l.length;y++)d+=l[y];let _=o.morphTargetsRelative?1:1-d;c.getUniforms().setValue(i,"morphTargetBaseInfluence",_),c.getUniforms().setValue(i,"morphTargetInfluences",l)}c.getUniforms().setValue(i,"morphTargetsTexture",u.texture,e),c.getUniforms().setValue(i,"morphTargetsTextureSize",u.size)}return{update:r}}function Yf(i,t,e,n,s){let r=new WeakMap;function a(l){let h=s.render.frame,p=l.geometry,u=t.get(l,p);if(r.get(u)!==h&&(t.update(u),r.set(u,h)),l.isInstancedMesh&&(l.hasEventListener("dispose",c)===!1&&l.addEventListener("dispose",c),r.get(l)!==h&&(e.update(l.instanceMatrix,i.ARRAY_BUFFER),l.instanceColor!==null&&e.update(l.instanceColor,i.ARRAY_BUFFER),r.set(l,h))),l.isSkinnedMesh){let d=l.skeleton;r.get(d)!==h&&(d.update(),r.set(d,h))}return u}function o(){r=new WeakMap}function c(l){let h=l.target;h.removeEventListener("dispose",c),n.releaseStatesOfObject(h),e.remove(h.instanceMatrix),h.instanceColor!==null&&e.remove(h.instanceColor)}return{update:a,dispose:o}}var Zf={[uo]:"LINEAR_TONE_MAPPING",[fo]:"REINHARD_TONE_MAPPING",[po]:"CINEON_TONE_MAPPING",[ms]:"ACES_FILMIC_TONE_MAPPING",[go]:"AGX_TONE_MAPPING",[_o]:"NEUTRAL_TONE_MAPPING",[mo]:"CUSTOM_TONE_MAPPING"};function Jf(i,t,e,n,s,r){let a=new Ne(t,e,{type:i,depthBuffer:s,stencilBuffer:r,samples:n?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),o=null,c=null,l=null,h=new Ze;h.setAttribute("position",new ye([-1,3,0,-1,-1,0,3,-1,0],3)),h.setAttribute("uv",new ye([0,2,0,0,2,0],2));let p=new gr({uniforms:{tDiffuse:{value:null}},vertexShader:`
			precision highp float;

			uniform mat4 modelViewMatrix;
			uniform mat4 projectionMatrix;

			attribute vec3 position;
			attribute vec2 uv;

			varying vec2 vUv;

			void main() {
				vUv = uv;
				gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );
			}`,fragmentShader:`
			precision highp float;

			uniform sampler2D tDiffuse;

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

				#ifdef LINEAR_TONE_MAPPING
					gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );
				#elif defined( REINHARD_TONE_MAPPING )
					gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );
				#elif defined( CINEON_TONE_MAPPING )
					gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );
				#elif defined( ACES_FILMIC_TONE_MAPPING )
					gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );
				#elif defined( AGX_TONE_MAPPING )
					gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );
				#elif defined( NEUTRAL_TONE_MAPPING )
					gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );
				#elif defined( CUSTOM_TONE_MAPPING )
					gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );
				#endif

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),u=new Je(h,p),d=new ti(-1,1,1,-1,0,1),_=null,y=null,m=!1,f,S=null,R=[],T=!1;this.setSize=function(E,A){a.setSize(E,A),o!==null&&o.setSize(E,A),c!==null&&c.setSize(E,A);for(let g=0;g<R.length;g++){let M=R[g];M.setSize&&M.setSize(E,A)}},this.setEffects=function(E){R=E,T=R.length>0&&R[0].isRenderPass===!0;let A=a.width,g=a.height;R.length>0&&o===null&&(o=new Ne(A,g,{type:ke,depthBuffer:!1,stencilBuffer:!1}),c=new Ne(A,g,{type:ke,depthBuffer:!1,stencilBuffer:!1}));let M=s===!0&&R.some(B=>B.needsDepthTexture===!0);M!==(a.depthTexture!==null)&&(M===!0&&l===null&&(l=new sn(A,g),r===!0&&(l.format=wn,l.type=ri)),a.dispose(),a.depthTexture=M?l:null,a.resolveDepthBuffer=M,a.storeMultisampledDepthBuffer=M);for(let B=0;B<R.length;B++){let P=R[B];P.setSize&&P.setSize(A,g),M&&P.needsDepthTexture===!0&&P.setDepthTexture&&P.setDepthTexture(l)}},this.begin=function(E,A){if(m||E.toneMapping===fn&&R.length===0)return!1;if(S=A,A!==null){let g=A.width,M=A.height;(a.width!==g||a.height!==M)&&this.setSize(g,M)}return T===!1&&E.setRenderTarget(a),f=E.toneMapping,E.toneMapping=fn,!0},this.hasRenderPass=function(){return T},this.end=function(E,A){E.toneMapping=f,m=!0;let g=a,M=o;for(let B=0;B<R.length;B++){let P=R[B];P.enabled!==!1&&(P.render(E,M,g,A),P.needsSwap!==!1&&(g=M,M=M===o?c:o))}if(_!==E.outputColorSpace||y!==E.toneMapping){_=E.outputColorSpace,y=E.toneMapping,p.defines={},Wt.getTransfer(_)===Yt&&(p.defines.SRGB_TRANSFER="");let B=Zf[y];B&&(p.defines[B]=""),p.needsUpdate=!0}p.uniforms.tDiffuse.value=g.texture,E.setRenderTarget(S),E.render(u,d),S=null,m=!1},this.isCompositing=function(){return m},this.dispose=function(){a.dispose(),o!==null&&o.dispose(),c!==null&&c.dispose(),h.dispose(),p.dispose()}}var Wc=new De,Xc=new sn(1,1),qc=new is(1),Yc=new Yi,Zc=new dr,Jc=new es,bc=[],Tc=[],Ac=new Float32Array(16),Ec=new Float32Array(9),wc=new Float32Array(4);function Fi(i,t,e){let n=i[0];if(n<=0||n>0)return i;let s=t*e,r=bc[s];if(r===void 0&&(r=new Float32Array(s),bc[s]=r),t!==0){n.toArray(r,0);for(let a=1,o=0;a!==t;++a)o+=e,i[a].toArray(r,o)}return r}function ue(i,t){if(i.length!==t.length)return!1;for(let e=0,n=i.length;e<n;e++)if(i[e]!==t[e])return!1;return!0}function de(i,t){for(let e=0,n=t.length;e<n;e++)i[e]=t[e]}function ya(i,t){let e=Tc[t];e===void 0&&(e=new Int32Array(t),Tc[t]=e);for(let n=0;n!==t;++n)e[n]=i.allocateTextureUnit();return e}function $f(i,t){let e=this.cache;e[0]!==t&&(i.uniform1f(this.addr,t),e[0]=t)}function Kf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2f(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2fv(this.addr,t),de(e,t)}}function Qf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3f(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else if(t.r!==void 0)(e[0]!==t.r||e[1]!==t.g||e[2]!==t.b)&&(i.uniform3f(this.addr,t.r,t.g,t.b),e[0]=t.r,e[1]=t.g,e[2]=t.b);else{if(ue(e,t))return;i.uniform3fv(this.addr,t),de(e,t)}}function jf(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4f(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4fv(this.addr,t),de(e,t)}}function tp(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix2fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;wc.set(n),i.uniformMatrix2fv(this.addr,!1,wc),de(e,n)}}function ep(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix3fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;Ec.set(n),i.uniformMatrix3fv(this.addr,!1,Ec),de(e,n)}}function np(i,t){let e=this.cache,n=t.elements;if(n===void 0){if(ue(e,t))return;i.uniformMatrix4fv(this.addr,!1,t),de(e,t)}else{if(ue(e,n))return;Ac.set(n),i.uniformMatrix4fv(this.addr,!1,Ac),de(e,n)}}function ip(i,t){let e=this.cache;e[0]!==t&&(i.uniform1i(this.addr,t),e[0]=t)}function sp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2i(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2iv(this.addr,t),de(e,t)}}function rp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3i(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ue(e,t))return;i.uniform3iv(this.addr,t),de(e,t)}}function ap(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4i(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4iv(this.addr,t),de(e,t)}}function op(i,t){let e=this.cache;e[0]!==t&&(i.uniform1ui(this.addr,t),e[0]=t)}function lp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y)&&(i.uniform2ui(this.addr,t.x,t.y),e[0]=t.x,e[1]=t.y);else{if(ue(e,t))return;i.uniform2uiv(this.addr,t),de(e,t)}}function cp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z)&&(i.uniform3ui(this.addr,t.x,t.y,t.z),e[0]=t.x,e[1]=t.y,e[2]=t.z);else{if(ue(e,t))return;i.uniform3uiv(this.addr,t),de(e,t)}}function hp(i,t){let e=this.cache;if(t.x!==void 0)(e[0]!==t.x||e[1]!==t.y||e[2]!==t.z||e[3]!==t.w)&&(i.uniform4ui(this.addr,t.x,t.y,t.z,t.w),e[0]=t.x,e[1]=t.y,e[2]=t.z,e[3]=t.w);else{if(ue(e,t))return;i.uniform4uiv(this.addr,t),de(e,t)}}function Sa(i){return i.version===0&&(i.compareFunction=Ro,i.needsUpdate=!0),i}function up(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_2D_SHADOW?r=Sa(Xc):r=Wc,e.setTexture2D(t||r,s)}function dp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture3D(t||Zc,s)}function fp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s);let r;this.type===i.SAMPLER_CUBE_SHADOW?r=Sa(qc):r=Jc,e.setTextureCube(t||r,s)}function pp(i,t,e){let n=this.cache,s=e.allocateTextureUnit();n[0]!==s&&(i.uniform1i(this.addr,s),n[0]=s),e.setTexture2DArray(t||Yc,s)}function mp(i){switch(i){case 5126:return $f;case 35664:return Kf;case 35665:return Qf;case 35666:return jf;case 35674:return tp;case 35675:return ep;case 35676:return np;case 5124:case 35670:return ip;case 35667:case 35671:return sp;case 35668:case 35672:return rp;case 35669:case 35673:return ap;case 5125:return op;case 36294:return lp;case 36295:return cp;case 36296:return hp;case 35678:case 36198:case 36298:case 36306:case 35682:return up;case 35679:case 36299:case 36307:return dp;case 35680:case 36300:case 36308:case 36293:return fp;case 36289:case 36303:case 36311:case 36292:return pp}}function gp(i,t){i.uniform1fv(this.addr,t)}function _p(i,t){let e=Fi(t,this.size,2);i.uniform2fv(this.addr,e)}function xp(i,t){let e=Fi(t,this.size,3);i.uniform3fv(this.addr,e)}function vp(i,t){let e=Fi(t,this.size,4);i.uniform4fv(this.addr,e)}function yp(i,t){let e=Fi(t,this.size,4);i.uniformMatrix2fv(this.addr,!1,e)}function Sp(i,t){let e=Fi(t,this.size,9);i.uniformMatrix3fv(this.addr,!1,e)}function Mp(i,t){let e=Fi(t,this.size,16);i.uniformMatrix4fv(this.addr,!1,e)}function bp(i,t){i.uniform1iv(this.addr,t)}function Tp(i,t){i.uniform2iv(this.addr,t)}function Ap(i,t){i.uniform3iv(this.addr,t)}function Ep(i,t){i.uniform4iv(this.addr,t)}function wp(i,t){i.uniform1uiv(this.addr,t)}function Rp(i,t){i.uniform2uiv(this.addr,t)}function Cp(i,t){i.uniform3uiv(this.addr,t)}function Ip(i,t){i.uniform4uiv(this.addr,t)}function Pp(i,t,e){let n=this.cache,s=t.length,r=ya(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));let a;this.type===i.SAMPLER_2D_SHADOW?a=Sa(Xc):a=Wc;for(let o=0;o!==s;++o)e.setTexture2D(t[o]||a,r[o])}function Lp(i,t,e){let n=this.cache,s=t.length,r=ya(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));for(let a=0;a!==s;++a)e.setTexture3D(t[a]||Zc,r[a])}function Dp(i,t,e){let n=this.cache,s=t.length,r=ya(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));let a;this.type===i.SAMPLER_CUBE_SHADOW?a=Sa(qc):a=Jc;for(let o=0;o!==s;++o)e.setTextureCube(t[o]||a,r[o])}function Np(i,t,e){let n=this.cache,s=t.length,r=ya(e,s);ue(n,r)||(i.uniform1iv(this.addr,r),de(n,r));for(let a=0;a!==s;++a)e.setTexture2DArray(t[a]||Yc,r[a])}function Up(i){switch(i){case 5126:return gp;case 35664:return _p;case 35665:return xp;case 35666:return vp;case 35674:return yp;case 35675:return Sp;case 35676:return Mp;case 5124:case 35670:return bp;case 35667:case 35671:return Tp;case 35668:case 35672:return Ap;case 35669:case 35673:return Ep;case 5125:return wp;case 36294:return Rp;case 36295:return Cp;case 36296:return Ip;case 35678:case 36198:case 36298:case 36306:case 35682:return Pp;case 35679:case 36299:case 36307:return Lp;case 35680:case 36300:case 36308:case 36293:return Dp;case 36289:case 36303:case 36311:case 36292:return Np}}var zo=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.setValue=mp(e.type)}},ko=class{constructor(t,e,n){this.id=t,this.addr=n,this.cache=[],this.type=e.type,this.size=e.size,this.setValue=Up(e.type)}},Go=class{constructor(t){this.id=t,this.seq=[],this.map={}}setValue(t,e,n){let s=this.seq;for(let r=0,a=s.length;r!==a;++r){let o=s[r];o.setValue(t,e[o.id],n)}}},Oo=/(\w+)(\])?(\[|\.)?/g;function Rc(i,t){i.seq.push(t),i.map[t.id]=t}function Fp(i,t,e){let n=i.name,s=n.length;for(Oo.lastIndex=0;;){let r=Oo.exec(n),a=Oo.lastIndex,o=r[1],c=r[2]==="]",l=r[3];if(c&&(o=o|0),l===void 0||l==="["&&a+2===s){Rc(e,l===void 0?new zo(o,i,t):new ko(o,i,t));break}else{let p=e.map[o];p===void 0&&(p=new Go(o),Rc(e,p)),e=p}}}var Ui=class{constructor(t,e){this.seq=[],this.map={};let n=t.getProgramParameter(e,t.ACTIVE_UNIFORMS);for(let a=0;a<n;++a){let o=t.getActiveUniform(e,a),c=t.getUniformLocation(e,o.name);Fp(o,c,this)}let s=[],r=[];for(let a of this.seq)a.type===t.SAMPLER_2D_SHADOW||a.type===t.SAMPLER_CUBE_SHADOW||a.type===t.SAMPLER_2D_ARRAY_SHADOW?s.push(a):r.push(a);s.length>0&&(this.seq=s.concat(r))}setValue(t,e,n,s){let r=this.map[e];r!==void 0&&r.setValue(t,n,s)}setOptional(t,e,n){let s=e[n];s!==void 0&&this.setValue(t,n,s)}static upload(t,e,n,s){for(let r=0,a=e.length;r!==a;++r){let o=e[r],c=n[o.id];c.needsUpdate!==!1&&o.setValue(t,c.value,s)}}static seqWithValue(t,e){let n=[];for(let s=0,r=t.length;s!==r;++s){let a=t[s];a.id in e&&n.push(a)}return n}};function Cc(i,t,e){let n=i.createShader(t);return i.shaderSource(n,e),i.compileShader(n),n}var Op=37297,Bp=0;function zp(i,t){let e=i.split(`
`),n=[],s=Math.max(t-6,0),r=Math.min(t+6,e.length);for(let a=s;a<r;a++){let o=a+1;n.push(`${o===t?">":" "} ${o}: ${e[a]}`)}return n.join(`
`)}var Ic=new It;function kp(i){Wt._getMatrix(Ic,Wt.workingColorSpace,i);let t=`mat3( ${Ic.elements.map(e=>e.toFixed(4))} )`;switch(Wt.getTransfer(i)){case Xi:return[t,"LinearTransferOETF"];case Yt:return[t,"sRGBTransferOETF"];default:return wt("WebGLProgram: Unsupported color space: ",i),[t,"LinearTransferOETF"]}}function Pc(i,t,e){let n=i.getShaderParameter(t,i.COMPILE_STATUS),r=(i.getShaderInfoLog(t)||"").trim();if(n&&r==="")return"";let a=/ERROR: 0:(\d+)/.exec(r);if(a){let o=parseInt(a[1]);return e.toUpperCase()+`

`+r+`

`+zp(i.getShaderSource(t),o)}else return r}function Gp(i,t){let e=kp(t);return[`vec4 ${i}( vec4 value ) {`,`	return ${e[1]}( vec4( ${e[0]} * value.rgb, value.a ) );`,"}"].join(`
`)}var Vp={[uo]:"Linear",[fo]:"Reinhard",[po]:"Cineon",[ms]:"ACESFilmic",[go]:"AgX",[_o]:"Neutral",[mo]:"Custom"};function Hp(i,t){let e=Vp[t];return e===void 0?(wt("WebGLProgram: Unsupported toneMapping:",t),"vec3 "+i+"( vec3 color ) { return LinearToneMapping( color ); }"):"vec3 "+i+"( vec3 color ) { return "+e+"ToneMapping( color ); }"}var _a=new O;function Wp(){Wt.getLuminanceCoefficients(_a);let i=_a.x.toFixed(4),t=_a.y.toFixed(4),e=_a.z.toFixed(4);return["float luminance( const in vec3 rgb ) {",`	const vec3 weights = vec3( ${i}, ${t}, ${e} );`,"	return dot( weights, rgb );","}"].join(`
`)}function Xp(i){return[i.extensionClipCullDistance?"#extension GL_ANGLE_clip_cull_distance : require":"",i.extensionMultiDraw?"#extension GL_ANGLE_multi_draw : require":""].filter(As).join(`
`)}function qp(i){let t=[];for(let e in i){let n=i[e];n!==!1&&t.push("#define "+e+" "+n)}return t.join(`
`)}function Yp(i,t){let e={},n=i.getProgramParameter(t,i.ACTIVE_ATTRIBUTES);for(let s=0;s<n;s++){let r=i.getActiveAttrib(t,s),a=r.name,o=1;r.type===i.FLOAT_MAT2&&(o=2),r.type===i.FLOAT_MAT3&&(o=3),r.type===i.FLOAT_MAT4&&(o=4),e[a]={type:r.type,location:i.getAttribLocation(t,a),locationSize:o}}return e}function As(i){return i!==""}function Lc(i,t){let e=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return i.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,e).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function Dc(i,t){return i.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var Zp=/^[ \t]*#include +<([\w\d./]+)>/gm;function Vo(i){return i.replace(Zp,Jp)}function Jp(i,t){let e=Bt[t];if(e===void 0)throw new Error("THREE.WebGLProgram: Can not resolve #include <"+t+">");return Vo(e)}var $p=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function Nc(i){return i.replace($p,Kp)}function Kp(i,t,e,n){let s="";for(let r=parseInt(t);r<parseInt(e);r++)s+=n.replace(/\[\s*i\s*\]/g,"[ "+r+" ]").replace(/UNROLLED_LOOP_INDEX/g,r);return s}function Uc(i){let t=`precision ${i.precision} float;
	precision ${i.precision} int;
	precision ${i.precision} sampler2D;
	precision ${i.precision} samplerCube;
	precision ${i.precision} sampler3D;
	precision ${i.precision} sampler2DArray;
	precision ${i.precision} sampler2DShadow;
	precision ${i.precision} samplerCubeShadow;
	precision ${i.precision} sampler2DArrayShadow;
	precision ${i.precision} isampler2D;
	precision ${i.precision} isampler3D;
	precision ${i.precision} isamplerCube;
	precision ${i.precision} isampler2DArray;
	precision ${i.precision} usampler2D;
	precision ${i.precision} usampler3D;
	precision ${i.precision} usamplerCube;
	precision ${i.precision} usampler2DArray;
	`;return i.precision==="highp"?t+=`
#define HIGH_PRECISION`:i.precision==="mediump"?t+=`
#define MEDIUM_PRECISION`:i.precision==="lowp"&&(t+=`
#define LOW_PRECISION`),t}var Qp={[ei]:"SHADOWMAP_TYPE_PCF",[Li]:"SHADOWMAP_TYPE_VSM"};function jp(i){return Qp[i.shadowMapType]||"SHADOWMAP_TYPE_BASIC"}var tm={[Di]:"ENVMAP_MODE_REFRACTION"};function em(i){return i.envMap===!1?"ENVMAP_MODE_REFLECTION":tm[i.envMapMode]||"ENVMAP_MODE_REFLECTION"}var nm={[ho]:"ENVMAP_BLENDING_MULTIPLY",[Ql]:"ENVMAP_BLENDING_MIX",[jl]:"ENVMAP_BLENDING_ADD"};function im(i){return i.envMap===!1?"ENVMAP_BLENDING_NONE":nm[i.combine]||"ENVMAP_BLENDING_NONE"}function sm(i,t,e,n){let s=i.getContext(),r=e.defines,a=e.vertexShader,o=e.fragmentShader,c=jp(e),l=e.envMapPMREM===!0?"ENVMAP_TYPE_PMREM":"ENVMAP_TYPE_CUBE",h=em(e),p=im(e),u=Xp(e),d=qp(r),_=s.createProgram(),y,m,f=e.glslVersion?"#version "+e.glslVersion+`
`:"";e.isRawShaderMaterial?(y=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(As).join(`
`),y.length>0&&(y+=`
`),m=["#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d].filter(As).join(`
`),m.length>0&&(m+=`
`)):(y=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.extensionClipCullDistance?"#define USE_CLIP_DISTANCE":"",e.batching?"#define USE_BATCHING":"",e.batchingColor?"#define USE_BATCHING_COLOR":"",e.instancing?"#define USE_INSTANCING":"",e.instancingColor?"#define USE_INSTANCING_COLOR":"",e.instancingMorph?"#define USE_INSTANCING_MORPH":"",e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.map?"#define USE_MAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+h:"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.displacementMap?"#define USE_DISPLACEMENTMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.mapUv?"#define MAP_UV "+e.mapUv:"",e.alphaMapUv?"#define ALPHAMAP_UV "+e.alphaMapUv:"",e.lightMapUv?"#define LIGHTMAP_UV "+e.lightMapUv:"",e.aoMapUv?"#define AOMAP_UV "+e.aoMapUv:"",e.emissiveMapUv?"#define EMISSIVEMAP_UV "+e.emissiveMapUv:"",e.bumpMapUv?"#define BUMPMAP_UV "+e.bumpMapUv:"",e.normalMapUv?"#define NORMALMAP_UV "+e.normalMapUv:"",e.displacementMapUv?"#define DISPLACEMENTMAP_UV "+e.displacementMapUv:"",e.metalnessMapUv?"#define METALNESSMAP_UV "+e.metalnessMapUv:"",e.roughnessMapUv?"#define ROUGHNESSMAP_UV "+e.roughnessMapUv:"",e.anisotropyMapUv?"#define ANISOTROPYMAP_UV "+e.anisotropyMapUv:"",e.clearcoatMapUv?"#define CLEARCOATMAP_UV "+e.clearcoatMapUv:"",e.clearcoatNormalMapUv?"#define CLEARCOAT_NORMALMAP_UV "+e.clearcoatNormalMapUv:"",e.clearcoatRoughnessMapUv?"#define CLEARCOAT_ROUGHNESSMAP_UV "+e.clearcoatRoughnessMapUv:"",e.diffuseRoughnessMapUv?"#define DIFFUSE_ROUGHNESSMAP_UV "+e.diffuseRoughnessMapUv:"",e.iridescenceMapUv?"#define IRIDESCENCEMAP_UV "+e.iridescenceMapUv:"",e.iridescenceThicknessMapUv?"#define IRIDESCENCE_THICKNESSMAP_UV "+e.iridescenceThicknessMapUv:"",e.sheenColorMapUv?"#define SHEEN_COLORMAP_UV "+e.sheenColorMapUv:"",e.sheenRoughnessMapUv?"#define SHEEN_ROUGHNESSMAP_UV "+e.sheenRoughnessMapUv:"",e.specularMapUv?"#define SPECULARMAP_UV "+e.specularMapUv:"",e.specularColorMapUv?"#define SPECULAR_COLORMAP_UV "+e.specularColorMapUv:"",e.specularIntensityMapUv?"#define SPECULAR_INTENSITYMAP_UV "+e.specularIntensityMapUv:"",e.transmissionMapUv?"#define TRANSMISSIONMAP_UV "+e.transmissionMapUv:"",e.thicknessMapUv?"#define THICKNESSMAP_UV "+e.thicknessMapUv:"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexNormals?"#define HAS_NORMAL":"",e.vertexColors?"#define USE_COLOR":"",e.vertexAlphas?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.flatShading?"#define FLAT_SHADED":"",e.skinning?"#define USE_SKINNING":"",e.morphTargets?"#define USE_MORPHTARGETS":"",e.morphNormals&&e.flatShading===!1?"#define USE_MORPHNORMALS":"",e.morphColors?"#define USE_MORPHCOLORS":"",e.morphTargetsCount>0?"#define MORPHTARGETS_TEXTURE_STRIDE "+e.morphTextureStride:"",e.morphTargetsCount>0?"#define MORPHTARGETS_COUNT "+e.morphTargetsCount:"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.sizeAttenuation?"#define USE_SIZEATTENUATION":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 modelMatrix;","uniform mat4 modelViewMatrix;","uniform mat4 projectionMatrix;","uniform mat4 viewMatrix;","uniform mat3 normalMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;","#ifdef USE_INSTANCING","	attribute mat4 instanceMatrix;","#endif","#ifdef USE_INSTANCING_COLOR","	attribute vec3 instanceColor;","#endif","#ifdef USE_INSTANCING_MORPH","	uniform sampler2D morphTexture;","#endif","attribute vec3 position;","attribute vec3 normal;","attribute vec2 uv;","#ifdef USE_UV1","	attribute vec2 uv1;","#endif","#ifdef USE_UV2","	attribute vec2 uv2;","#endif","#ifdef USE_UV3","	attribute vec2 uv3;","#endif","#ifdef USE_TANGENT","	attribute vec4 tangent;","#endif","#if defined( USE_COLOR_ALPHA )","	attribute vec4 color;","#elif defined( USE_COLOR )","	attribute vec3 color;","#endif","#ifdef USE_SKINNING","	attribute vec4 skinIndex;","	attribute vec4 skinWeight;","#endif",`
`].filter(As).join(`
`),m=[Uc(e),"#define SHADER_TYPE "+e.shaderType,"#define SHADER_NAME "+e.shaderName,d,e.useFog&&e.fog?"#define USE_FOG":"",e.useFog&&e.fogExp2?"#define FOG_EXP2":"",e.alphaToCoverage?"#define ALPHA_TO_COVERAGE":"",e.map?"#define USE_MAP":"",e.matcap?"#define USE_MATCAP":"",e.envMap?"#define USE_ENVMAP":"",e.envMap?"#define "+l:"",e.envMap?"#define "+h:"",e.envMap?"#define "+p:"",e.envMapPMREM?"#define ENVMAP_MAX_LOD "+e.envMapMaxLod+".0":"",e.envMapPMREM?"#define ENVMAP_SIZE "+e.envMapSize+".0":"",e.lightMap?"#define USE_LIGHTMAP":"",e.aoMap?"#define USE_AOMAP":"",e.bumpMap?"#define USE_BUMPMAP":"",e.normalMap?"#define USE_NORMALMAP":"",e.normalMapObjectSpace?"#define USE_NORMALMAP_OBJECTSPACE":"",e.normalMapTangentSpace?"#define USE_NORMALMAP_TANGENTSPACE":"",e.packedNormalMap?"#define USE_PACKED_NORMALMAP":"",e.emissiveMap?"#define USE_EMISSIVEMAP":"",e.anisotropy?"#define USE_ANISOTROPY":"",e.anisotropyMap?"#define USE_ANISOTROPYMAP":"",e.clearcoat?"#define USE_CLEARCOAT":"",e.clearcoatMap?"#define USE_CLEARCOATMAP":"",e.clearcoatRoughnessMap?"#define USE_CLEARCOAT_ROUGHNESSMAP":"",e.clearcoatNormalMap?"#define USE_CLEARCOAT_NORMALMAP":"",e.diffuseRoughness?"#define USE_DIFFUSE_ROUGHNESS":"",e.diffuseRoughnessMap?"#define USE_DIFFUSE_ROUGHNESSMAP":"",e.dispersion?"#define USE_DISPERSION":"",e.retroreflection?"#define USE_RETROREFLECTION":"",e.iridescence?"#define USE_IRIDESCENCE":"",e.iridescenceMap?"#define USE_IRIDESCENCEMAP":"",e.iridescenceThicknessMap?"#define USE_IRIDESCENCE_THICKNESSMAP":"",e.specularMap?"#define USE_SPECULARMAP":"",e.specularColorMap?"#define USE_SPECULAR_COLORMAP":"",e.specularIntensityMap?"#define USE_SPECULAR_INTENSITYMAP":"",e.roughnessMap?"#define USE_ROUGHNESSMAP":"",e.metalnessMap?"#define USE_METALNESSMAP":"",e.alphaMap?"#define USE_ALPHAMAP":"",e.alphaTest?"#define USE_ALPHATEST":"",e.alphaHash?"#define USE_ALPHAHASH":"",e.sheen?"#define USE_SHEEN":"",e.sheenColorMap?"#define USE_SHEEN_COLORMAP":"",e.sheenRoughnessMap?"#define USE_SHEEN_ROUGHNESSMAP":"",e.transmission?"#define USE_TRANSMISSION":"",e.transmissionMap?"#define USE_TRANSMISSIONMAP":"",e.thicknessMap?"#define USE_THICKNESSMAP":"",e.vertexTangents&&e.flatShading===!1?"#define USE_TANGENT":"",e.vertexColors||e.instancingColor?"#define USE_COLOR":"",e.vertexAlphas||e.batchingColor?"#define USE_COLOR_ALPHA":"",e.vertexUv1s?"#define USE_UV1":"",e.vertexUv2s?"#define USE_UV2":"",e.vertexUv3s?"#define USE_UV3":"",e.pointsUvs?"#define USE_POINTS_UV":"",e.gradientMap?"#define USE_GRADIENTMAP":"",e.flatShading?"#define FLAT_SHADED":"",e.doubleSided?"#define DOUBLE_SIDED":"",e.flipSided?"#define FLIP_SIDED":"",e.shadowMapEnabled?"#define USE_SHADOWMAP":"",e.shadowMapEnabled?"#define "+c:"",e.premultipliedAlpha?"#define PREMULTIPLIED_ALPHA":"",e.numLightProbes>0?"#define USE_LIGHT_PROBES":"",e.decodeVideoTexture?"#define DECODE_VIDEO_TEXTURE":"",e.decodeVideoTextureEmissive?"#define DECODE_VIDEO_TEXTURE_EMISSIVE":"",e.logarithmicDepthBuffer?"#define USE_LOGARITHMIC_DEPTH_BUFFER":"",e.reversedDepthBuffer?"#define USE_REVERSED_DEPTH_BUFFER":"","uniform mat4 viewMatrix;","uniform vec3 cameraPosition;","uniform bool isOrthographic;",e.toneMapping!==fn?"#define TONE_MAPPING":"",e.toneMapping!==fn?Bt.tonemapping_pars_fragment:"",e.toneMapping!==fn?Hp("toneMapping",e.toneMapping):"",e.dithering?"#define DITHERING":"",e.opaque?"#define OPAQUE":"",Bt.colorspace_pars_fragment,Gp("linearToOutputTexel",e.outputColorSpace),Wp(),e.useDepthPacking?"#define DEPTH_PACKING "+e.depthPacking:"",`
`].filter(As).join(`
`)),a=Vo(a),a=Lc(a,e),a=Dc(a,e),o=Vo(o),o=Lc(o,e),o=Dc(o,e),a=Nc(a),o=Nc(o),e.isRawShaderMaterial!==!0&&(f=`#version 300 es
`,y=[u,"#define attribute in","#define varying out","#define texture2D texture"].join(`
`)+`
`+y,m=["#define varying in",e.glslVersion===Co?"":"layout(location = 0) out highp vec4 pc_fragColor;",e.glslVersion===Co?"":"#define gl_FragColor pc_fragColor","#define gl_FragDepthEXT gl_FragDepth","#define texture2D texture","#define textureCube texture","#define texture2DProj textureProj","#define texture2DLodEXT textureLod","#define texture2DProjLodEXT textureProjLod","#define textureCubeLodEXT textureLod","#define texture2DGradEXT textureGrad","#define texture2DProjGradEXT textureProjGrad","#define textureCubeGradEXT textureGrad"].join(`
`)+`
`+m);let S=f+y+a,R=f+m+o,T=Cc(s,s.VERTEX_SHADER,S),E=Cc(s,s.FRAGMENT_SHADER,R);s.attachShader(_,T),s.attachShader(_,E),e.index0AttributeName!==void 0?s.bindAttribLocation(_,0,e.index0AttributeName):e.hasPositionAttribute===!0&&s.bindAttribLocation(_,0,"position"),s.linkProgram(_);function A(P){if(i.debug.checkShaderErrors){let D=s.getProgramInfoLog(_)||"",k=s.getShaderInfoLog(T)||"",q=s.getShaderInfoLog(E)||"",I=D.trim(),W=k.trim(),$=q.trim(),G=!0,et=!0;if(s.getProgramParameter(_,s.LINK_STATUS)===!1)if(G=!1,typeof i.debug.onShaderError=="function")i.debug.onShaderError(s,_,T,E);else{let H=Pc(s,T,"vertex"),Q=Pc(s,E,"fragment");Ct("WebGLProgram: Shader Error "+s.getError()+" - VALIDATE_STATUS "+s.getProgramParameter(_,s.VALIDATE_STATUS)+`

Material Name: `+P.name+`
Material Type: `+P.type+`

Program Info Log: `+I+`
`+H+`
`+Q)}else I!==""?wt("WebGLProgram: Program Info Log:",I):(W===""||$==="")&&(et=!1);et&&(P.diagnostics={runnable:G,programLog:I,vertexShader:{log:W,prefix:y},fragmentShader:{log:$,prefix:m}})}s.deleteShader(T),s.deleteShader(E),g=new Ui(s,_),M=Yp(s,_)}let g;this.getUniforms=function(){return g===void 0&&A(this),g};let M;this.getAttributes=function(){return M===void 0&&A(this),M};let B=e.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return B===!1&&(B=s.getProgramParameter(_,Op)),B},this.destroy=function(){n.releaseStatesOfProgram(this),s.deleteProgram(_),this.program=void 0},this.type=e.shaderType,this.name=e.shaderName,this.id=Bp++,this.cacheKey=t,this.usedTimes=1,this.program=_,this.vertexShader=T,this.fragmentShader=E,this}var rm=0,Ho=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(t,e,n){let s=this._getShaderCacheForMaterial(t);return s.has(e)===!1&&(s.add(e),e.usedTimes++),s.has(n)===!1&&(s.add(n),n.usedTimes++),this}remove(t){let e=this.materialCache.get(t);for(let n of e)n.usedTimes--,n.usedTimes===0&&this.shaderCache.delete(n.code);return this.materialCache.delete(t),this}getVertexShaderStage(t){return this._getShaderStage(t.vertexShader)}getFragmentShaderStage(t){return this._getShaderStage(t.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(t){let e=this.materialCache,n=e.get(t);return n===void 0&&(n=new Set,e.set(t,n)),n}_getShaderStage(t){let e=this.shaderCache,n=e.get(t);return n===void 0&&(n=new Wo(t),e.set(t,n)),n}},Wo=class{constructor(t){this.id=rm++,this.code=t,this.usedTimes=0}};function am(i){return i===Wn||i===Ss||i===Ms}function om(i,t,e,n,s,r){let a=new Zi,o=new Ho,c=new Set,l=[],h=new Map,p=n.logarithmicDepthBuffer,u={MeshDepthMaterial:"depth",MeshDistanceMaterial:"distance",MeshNormalMaterial:"normal",MeshBasicMaterial:"basic",MeshLambertMaterial:"lambert",MeshPhongMaterial:"phong",MeshToonMaterial:"toon",MeshStandardMaterial:"physical",MeshPhysicalMaterial:"physical",MeshMatcapMaterial:"matcap",LineBasicMaterial:"basic",LineDashedMaterial:"dashed",PointsMaterial:"points",ShadowMaterial:"shadow",SpriteMaterial:"sprite"};function d(g){return c.add(g),g===0?"uv":`uv${g}`}function _(g,M,B,P,D,k){let q=P.fog,I=D.geometry,W=g.isMeshStandardMaterial||g.isMeshLambertMaterial||g.isMeshPhongMaterial?P.environment:null,$=g.isMeshStandardMaterial||g.isMeshLambertMaterial&&!g.envMap||g.isMeshPhongMaterial&&!g.envMap,G=t.get(g.envMap||W,$),et=u[g.type],H=n.precision;g.precision!==null&&(H=n.getMaxPrecision(g.precision),H!==g.precision&&wt("WebGLProgram.getParameters:",g.precision,"not supported, using",H,"instead."));let Q=I.morphAttributes.position||I.morphAttributes.normal||I.morphAttributes.color,j=Q!==void 0?Q.length:0,St=0;I.morphAttributes.position!==void 0&&(St=1),I.morphAttributes.normal!==void 0&&(St=2),I.morphAttributes.color!==void 0&&(St=3);let Lt,Z,pt,xt;if(et){let dt=mn[et];Lt=dt.vertexShader,Z=dt.fragmentShader}else{Lt=g.vertexShader,Z=g.fragmentShader;let dt=o.getVertexShaderStage(g),Jt=o.getFragmentShaderStage(g);o.update(g,dt,Jt),pt=dt.id,xt=Jt.id}let At=i.getRenderTarget(),mt=i.state.buffers.depth.getReversed(),Nt=D.isInstancedMesh===!0,ae=D.isBatchedMesh===!0,Rt=!!g.map,Zt=!!g.matcap,Kt=!!G,Gt=Kt&&G.isPMREMTexture===!0,xe=!!g.aoMap,ce=!!g.lightMap,Ue=!!g.bumpMap&&g.wireframe===!1,se=!!g.normalMap,on=!!g.displacementMap,fe=!!g.emissiveMap,Ve=!!g.metalnessMap,He=!!g.roughnessMap,We=g.anisotropy>0,L=g.clearcoat>0,Xe=g.diffuseRoughness>0,ee=g.dispersion>0,ne=g.retroreflectivity>0,ut=g.iridescence>0,he=g.sheen>0,Et=g.transmission>0,Pt=We&&!!g.anisotropyMap,b=L&&!!g.clearcoatMap,x=L&&!!g.clearcoatNormalMap,U=L&&!!g.clearcoatRoughnessMap,tt=Xe&&!!g.diffuseRoughnessMap,K=ut&&!!g.iridescenceMap,st=ut&&!!g.iridescenceThicknessMap,ct=he&&!!g.sheenColorMap,X=he&&!!g.sheenRoughnessMap,Y=!!g.specularMap,at=!!g.specularColorMap,w=!!g.specularIntensityMap,J=Et&&!!g.transmissionMap,V=Et&&!!g.thicknessMap,ot=!!g.gradientMap,it=!!g.alphaMap,rt=g.alphaTest>0,bt=!!g.alphaHash,Ot=!!g.extensions,nt=fn;g.toneMapped&&(At===null||At.isXRRenderTarget===!0)&&(nt=i.toneMapping);let Tt=Gt?G.isCompressedCubeTexture?G.image[0].mipmaps:G.mipmaps:null,Ut={shaderID:et,shaderType:g.type,shaderName:g.name,vertexShader:Lt,fragmentShader:Z,defines:g.defines,customVertexShaderID:pt,customFragmentShaderID:xt,isRawShaderMaterial:g.isRawShaderMaterial===!0,glslVersion:g.glslVersion,precision:H,batching:ae,batchingColor:ae&&D._colorsTexture!==null,instancing:Nt,instancingColor:Nt&&D.instanceColor!==null,instancingMorph:Nt&&D.morphTexture!==null,outputColorSpace:At===null?i.outputColorSpace:At.isXRRenderTarget===!0?At.texture.colorSpace:Wt.workingColorSpace,alphaToCoverage:!!g.alphaToCoverage,map:Rt,matcap:Zt,envMap:Kt,envMapMode:Kt&&G.mapping,envMapPMREM:Gt,envMapMaxLod:Gt?Tt.length-1:null,envMapSize:Gt?Tt[0].width:null,aoMap:xe,lightMap:ce,bumpMap:Ue,normalMap:se,displacementMap:on,emissiveMap:fe,normalMapObjectSpace:se&&g.normalMapType===nc,normalMapTangentSpace:se&&g.normalMapType===ma,packedNormalMap:se&&g.normalMapType===ma&&am(g.normalMap.format),metalnessMap:Ve,roughnessMap:He,anisotropy:We,anisotropyMap:Pt,clearcoat:L,clearcoatMap:b,clearcoatNormalMap:x,clearcoatRoughnessMap:U,diffuseRoughness:Xe,diffuseRoughnessMap:tt,dispersion:ee,retroreflection:ne,iridescence:ut,iridescenceMap:K,iridescenceThicknessMap:st,sheen:he,sheenColorMap:ct,sheenRoughnessMap:X,specularMap:Y,specularColorMap:at,specularIntensityMap:w,transmission:Et,transmissionMap:J,thicknessMap:V,gradientMap:ot,opaque:g.transparent===!1&&g.blending===Hn&&g.alphaToCoverage===!1,alphaMap:it,alphaTest:rt,alphaHash:bt,combine:g.combine,mapUv:Rt&&d(g.map.channel),aoMapUv:xe&&d(g.aoMap.channel),lightMapUv:ce&&d(g.lightMap.channel),bumpMapUv:Ue&&d(g.bumpMap.channel),normalMapUv:se&&d(g.normalMap.channel),displacementMapUv:on&&d(g.displacementMap.channel),emissiveMapUv:fe&&d(g.emissiveMap.channel),metalnessMapUv:Ve&&d(g.metalnessMap.channel),roughnessMapUv:He&&d(g.roughnessMap.channel),anisotropyMapUv:Pt&&d(g.anisotropyMap.channel),clearcoatMapUv:b&&d(g.clearcoatMap.channel),clearcoatNormalMapUv:x&&d(g.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:U&&d(g.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:tt&&d(g.diffuseRoughnessMap.channel),iridescenceMapUv:K&&d(g.iridescenceMap.channel),iridescenceThicknessMapUv:st&&d(g.iridescenceThicknessMap.channel),sheenColorMapUv:ct&&d(g.sheenColorMap.channel),sheenRoughnessMapUv:X&&d(g.sheenRoughnessMap.channel),specularMapUv:Y&&d(g.specularMap.channel),specularColorMapUv:at&&d(g.specularColorMap.channel),specularIntensityMapUv:w&&d(g.specularIntensityMap.channel),transmissionMapUv:J&&d(g.transmissionMap.channel),thicknessMapUv:V&&d(g.thicknessMap.channel),alphaMapUv:it&&d(g.alphaMap.channel),vertexTangents:!!I.attributes.tangent&&(se||We),vertexNormals:!!I.attributes.normal,vertexColors:g.vertexColors,vertexAlphas:g.vertexColors===!0&&!!I.attributes.color&&I.attributes.color.itemSize===4,pointsUvs:D.isPoints===!0&&!!I.attributes.uv&&(Rt||it),fog:!!q,useFog:g.fog===!0,fogExp2:!!q&&q.isFogExp2,flatShading:g.wireframe===!1&&(g.flatShading===!0||I.attributes.normal===void 0&&se===!1&&(g.isMeshLambertMaterial||g.isMeshPhongMaterial||g.isMeshStandardMaterial||g.isMeshPhysicalMaterial)),sizeAttenuation:g.sizeAttenuation===!0,logarithmicDepthBuffer:p,reversedDepthBuffer:mt,skinning:D.isSkinnedMesh===!0,hasPositionAttribute:I.attributes.position!==void 0,morphTargets:I.morphAttributes.position!==void 0,morphNormals:I.morphAttributes.normal!==void 0,morphColors:I.morphAttributes.color!==void 0,morphTargetsCount:j,morphTextureStride:St,numSunLights:M.sun.length,numDirLights:M.directional.length,numPointLights:M.point.length,numSpotLights:M.spot.length,numSpotLightMaps:M.spotLightMap.length,numRectAreaLights:M.rectArea.length,numHemiLights:M.hemi.length,numSunLightShadows:M.sunShadowMap.length,numDirLightShadows:M.directionalShadowMap.length,numPointLightShadows:M.pointShadowMap.length,numSpotLightShadows:M.spotShadowMap.length,numSpotLightShadowsWithMaps:M.numSpotLightShadowsWithMaps,numLightProbes:M.numLightProbes,numLightProbeGrids:k.filter(dt=>dt.texture!==null).length,numClippingPlanes:r.numPlanes,numClipIntersection:r.numIntersection,dithering:g.dithering,shadowMapEnabled:i.shadowMap.enabled&&B.length>0,shadowMapType:i.shadowMap.type,toneMapping:nt,decodeVideoTexture:Rt&&g.map.isVideoTexture===!0&&Wt.getTransfer(g.map.colorSpace)===Yt,decodeVideoTextureEmissive:fe&&g.emissiveMap.isVideoTexture===!0&&Wt.getTransfer(g.emissiveMap.colorSpace)===Yt,premultipliedAlpha:g.premultipliedAlpha,doubleSided:g.side===Ke,flipSided:g.side===be,useDepthPacking:g.depthPacking>=0,depthPacking:g.depthPacking||0,index0AttributeName:g.index0AttributeName,extensionClipCullDistance:Ot&&g.extensions.clipCullDistance===!0&&e.has("WEBGL_clip_cull_distance"),extensionMultiDraw:(Ot&&g.extensions.multiDraw===!0||ae)&&e.has("WEBGL_multi_draw"),rendererExtensionParallelShaderCompile:e.has("KHR_parallel_shader_compile"),customProgramCacheKey:g.customProgramCacheKey()};return Ut.vertexUv1s=c.has(1),Ut.vertexUv2s=c.has(2),Ut.vertexUv3s=c.has(3),c.clear(),Ut}function y(g){let M=[];if(g.shaderID?M.push(g.shaderID):(M.push(g.customVertexShaderID),M.push(g.customFragmentShaderID)),g.defines!==void 0)for(let B in g.defines)M.push(B),M.push(g.defines[B]);return g.isRawShaderMaterial===!1&&(m(M,g),f(M,g),M.push(i.outputColorSpace)),M.push(g.customProgramCacheKey),M.join()}function m(g,M){g.push(M.precision),g.push(M.outputColorSpace),g.push(M.envMapMode),g.push(M.envMapPMREM),g.push(M.envMapMaxLod),g.push(M.envMapSize),g.push(M.mapUv),g.push(M.alphaMapUv),g.push(M.lightMapUv),g.push(M.aoMapUv),g.push(M.bumpMapUv),g.push(M.normalMapUv),g.push(M.displacementMapUv),g.push(M.emissiveMapUv),g.push(M.metalnessMapUv),g.push(M.roughnessMapUv),g.push(M.anisotropyMapUv),g.push(M.clearcoatMapUv),g.push(M.clearcoatNormalMapUv),g.push(M.clearcoatRoughnessMapUv),g.push(M.diffuseRoughnessMapUv),g.push(M.iridescenceMapUv),g.push(M.iridescenceThicknessMapUv),g.push(M.sheenColorMapUv),g.push(M.sheenRoughnessMapUv),g.push(M.specularMapUv),g.push(M.specularColorMapUv),g.push(M.specularIntensityMapUv),g.push(M.transmissionMapUv),g.push(M.thicknessMapUv),g.push(M.combine),g.push(M.fogExp2),g.push(M.sizeAttenuation),g.push(M.morphTargetsCount),g.push(M.numSunLights),g.push(M.numDirLights),g.push(M.numPointLights),g.push(M.numSpotLights),g.push(M.numSpotLightMaps),g.push(M.numHemiLights),g.push(M.numRectAreaLights),g.push(M.numSunLightShadows),g.push(M.numDirLightShadows),g.push(M.numPointLightShadows),g.push(M.numSpotLightShadows),g.push(M.numSpotLightShadowsWithMaps),g.push(M.numLightProbes),g.push(M.numLightProbeGrids),g.push(M.shadowMapType),g.push(M.toneMapping),g.push(M.numClippingPlanes),g.push(M.numClipIntersection),g.push(M.depthPacking)}function f(g,M){a.disableAll(),M.instancing&&a.enable(0),M.instancingColor&&a.enable(1),M.instancingMorph&&a.enable(2),M.matcap&&a.enable(3),M.envMap&&a.enable(4),M.normalMapObjectSpace&&a.enable(5),M.normalMapTangentSpace&&a.enable(6),M.clearcoat&&a.enable(7),M.iridescence&&a.enable(8),M.alphaTest&&a.enable(9),M.vertexColors&&a.enable(10),M.vertexAlphas&&a.enable(11),M.vertexUv1s&&a.enable(12),M.vertexUv2s&&a.enable(13),M.vertexUv3s&&a.enable(14),M.vertexTangents&&a.enable(15),M.anisotropy&&a.enable(16),M.alphaHash&&a.enable(17),M.batching&&a.enable(18),M.dispersion&&a.enable(19),M.retroreflection&&a.enable(24),M.diffuseRoughness&&a.enable(25),M.batchingColor&&a.enable(20),M.gradientMap&&a.enable(21),M.packedNormalMap&&a.enable(22),M.vertexNormals&&a.enable(23),g.push(a.mask),a.disableAll(),M.fog&&a.enable(0),M.useFog&&a.enable(1),M.flatShading&&a.enable(2),M.logarithmicDepthBuffer&&a.enable(3),M.reversedDepthBuffer&&a.enable(4),M.skinning&&a.enable(5),M.morphTargets&&a.enable(6),M.morphNormals&&a.enable(7),M.morphColors&&a.enable(8),M.premultipliedAlpha&&a.enable(9),M.shadowMapEnabled&&a.enable(10),M.doubleSided&&a.enable(11),M.flipSided&&a.enable(12),M.useDepthPacking&&a.enable(13),M.dithering&&a.enable(14),M.transmission&&a.enable(15),M.sheen&&a.enable(16),M.opaque&&a.enable(17),M.pointsUvs&&a.enable(18),M.decodeVideoTexture&&a.enable(19),M.decodeVideoTextureEmissive&&a.enable(20),M.alphaToCoverage&&a.enable(21),M.numLightProbeGrids>0&&a.enable(22),M.hasPositionAttribute&&a.enable(23),g.push(a.mask)}function S(g){let M=u[g.type],B;if(M){let P=mn[M];B=gc.clone(P.uniforms)}else B=g.uniforms;return B}function R(g,M){let B=h.get(M);return B!==void 0?++B.usedTimes:(B=new sm(i,M,g,s),l.push(B),h.set(M,B)),B}function T(g){if(--g.usedTimes===0){let M=l.indexOf(g);l[M]=l[l.length-1],l.pop(),h.delete(g.cacheKey),g.destroy()}}function E(g){o.remove(g)}function A(){o.dispose()}return{getParameters:_,getProgramCacheKey:y,getUniforms:S,acquireProgram:R,releaseProgram:T,releaseShaderCache:E,programs:l,dispose:A}}function lm(){let i=new WeakMap;function t(a){return i.has(a)}function e(a){let o=i.get(a);return o===void 0&&(o={},i.set(a,o)),o}function n(a){i.delete(a)}function s(a,o,c){i.get(a)[o]=c}function r(){i=new WeakMap}return{has:t,get:e,remove:n,update:s,dispose:r}}function cm(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.material.id!==t.material.id?i.material.id-t.material.id:i.materialVariant!==t.materialVariant?i.materialVariant-t.materialVariant:i.z!==t.z?i.z-t.z:i.id-t.id}function Fc(i,t){return i.groupOrder!==t.groupOrder?i.groupOrder-t.groupOrder:i.renderOrder!==t.renderOrder?i.renderOrder-t.renderOrder:i.z!==t.z?t.z-i.z:i.id-t.id}function Oc(){let i=[],t=0,e=[],n=[],s=[];function r(){t=0,e.length=0,n.length=0,s.length=0}function a(u){let d=0;return u.isInstancedMesh&&(d+=2),u.isSkinnedMesh&&(d+=1),d}function o(u,d,_,y,m,f){let S=i[t];return S===void 0?(S={id:u.id,object:u,geometry:d,material:_,materialVariant:a(u),groupOrder:y,renderOrder:u.renderOrder,z:m,group:f},i[t]=S):(S.id=u.id,S.object=u,S.geometry=d,S.material=_,S.materialVariant=a(u),S.groupOrder=y,S.renderOrder=u.renderOrder,S.z=m,S.group=f),t++,S}function c(u,d,_,y,m,f,S){S.reversedDepth===!0&&(m=-m);let R=o(u,d,_,y,m,f);_.transmission>0?n.push(R):_.transparent===!0?s.push(R):e.push(R)}function l(u,d,_,y,m,f){let S=o(u,d,_,y,m,f);_.transmission>0?n.unshift(S):_.transparent===!0?s.unshift(S):e.unshift(S)}function h(u,d){e.length>1&&e.sort(u||cm),n.length>1&&n.sort(d||Fc),s.length>1&&s.sort(d||Fc)}function p(){for(let u=t,d=i.length;u<d;u++){let _=i[u];if(_.id===null)break;_.id=null,_.object=null,_.geometry=null,_.material=null,_.group=null}}return{opaque:e,transmissive:n,transparent:s,init:r,push:c,unshift:l,finish:p,sort:h}}function hm(){let i=new WeakMap;function t(n,s){let r=i.get(n),a;return r===void 0?(a=new Oc,i.set(n,[a])):s>=r.length?(a=new Oc,r.push(a)):a=r[s],a}function e(){i=new WeakMap}return{get:t,dispose:e}}function um(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={direction:new O,color:new Ft};break;case"SpotLight":e={position:new O,direction:new O,color:new Ft,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case"PointLight":e={position:new O,color:new Ft,distance:0,decay:0};break;case"HemisphereLight":e={direction:new O,skyColor:new Ft,groundColor:new Ft};break;case"RectAreaLight":e={color:new Ft,position:new O,halfWidth:new O,halfHeight:new O};break}return i[t.id]=e,e}}}function dm(){let i={};return{get:function(t){if(i[t.id]!==void 0)return i[t.id];let e;switch(t.type){case"SunLight":case"DirectionalLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"SpotLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt};break;case"PointLight":e={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new zt,shadowCameraNear:1,shadowCameraFar:1e3};break}return i[t.id]=e,e}}}var fm=0;function pm(i,t){return(t.castShadow?2:0)-(i.castShadow?2:0)+(t.map?1:0)-(i.map?1:0)}function mm(i){let t=new um,e=dm(),n={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1,numLightProbes:-1},ambient:[0,0,0],probe:[],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0,numLightProbes:0};for(let l=0;l<9;l++)n.probe.push(new O);let s=new O,r=new $t,a=new $t;function o(l){let h=0,p=0,u=0;for(let k=0;k<9;k++)n.probe[k].set(0,0,0);let d=0,_=0,y=0,m=0,f=0,S=0,R=0,T=0,E=0,A=0,g=0,M=0,B=0,P=0;l.sort(pm);for(let k=0,q=l.length;k<q;k++){let I=l[k],W=I.color,$=I.intensity,G=I.distance,et=null;if(I.shadow&&I.shadow.map&&(I.shadow.map.texture.format===Wn?et=I.shadow.map.texture:et=I.shadow.map.depthTexture||I.shadow.map.texture),I.isAmbientLight)h+=W.r*$,p+=W.g*$,u+=W.b*$;else if(I.isLightProbe){for(let H=0;H<9;H++)n.probe[H].addScaledVector(I.sh.coefficients[H],$);P++}else if(I.isSunLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,j=e.get(I);j.shadowIntensity=Q.intensity,j.shadowBias=Q.bias,j.shadowNormalBias=Q.normalBias,j.shadowRadius=Q.radius,j.shadowMapSize.copy(Q.mapSize).multiply(Q.getFrameExtents()),n.sunShadow[_]=j,n.sunShadowMap[_]=et;let St=Q.getViewportCount();for(let Lt=0;Lt<St;Lt++)n.sunShadowMatrix[y+Lt]=Q.getMatrix(Lt),n.sunShadowCascade[y+Lt]=Q._cascadeData[Lt];y+=St,_++}n.sun[d]=H,d++}else if(I.isDirectionalLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),I.castShadow){let Q=I.shadow,j=e.get(I);j.shadowIntensity=Q.intensity,j.shadowBias=Q.bias,j.shadowNormalBias=Q.normalBias,j.shadowRadius=Q.radius,j.shadowMapSize=Q.mapSize,n.directionalShadow[m]=j,n.directionalShadowMap[m]=et,n.directionalShadowMatrix[m]=I.shadow.matrix,E++}n.directional[m]=H,m++}else if(I.isSpotLight){let H=t.get(I);H.position.setFromMatrixPosition(I.matrixWorld),H.color.copy(W).multiplyScalar($),H.distance=G,H.coneCos=Math.cos(I.angle),H.penumbraCos=Math.cos(I.angle*(1-I.penumbra)),H.decay=I.decay,n.spot[S]=H;let Q=I.shadow;if(I.map&&(n.spotLightMap[M]=I.map,M++,Q.updateMatrices(I),I.castShadow&&B++),n.spotLightMatrix[S]=Q.matrix,I.castShadow){let j=e.get(I);j.shadowIntensity=Q.intensity,j.shadowBias=Q.bias,j.shadowNormalBias=Q.normalBias,j.shadowRadius=Q.radius,j.shadowMapSize=Q.mapSize,n.spotShadow[S]=j,n.spotShadowMap[S]=et,g++}S++}else if(I.isRectAreaLight){let H=t.get(I);H.color.copy(W).multiplyScalar($),H.halfWidth.set(I.width*.5,0,0),H.halfHeight.set(0,I.height*.5,0),n.rectArea[R]=H,R++}else if(I.isPointLight){let H=t.get(I);if(H.color.copy(I.color).multiplyScalar(I.intensity),H.distance=I.distance,H.decay=I.decay,I.castShadow){let Q=I.shadow,j=e.get(I);j.shadowIntensity=Q.intensity,j.shadowBias=Q.bias,j.shadowNormalBias=Q.normalBias,j.shadowRadius=Q.radius,j.shadowMapSize=Q.mapSize,j.shadowCameraNear=Q.camera.near,j.shadowCameraFar=Q.camera.far,n.pointShadow[f]=j,n.pointShadowMap[f]=et,n.pointShadowMatrix[f]=I.shadow.matrix,A++}n.point[f]=H,f++}else if(I.isHemisphereLight){let H=t.get(I);H.skyColor.copy(I.color).multiplyScalar($),H.groundColor.copy(I.groundColor).multiplyScalar($),n.hemi[T]=H,T++}}R>0&&(i.has("OES_texture_float_linear")===!0?(n.rectAreaLTC1=ft.LTC_FLOAT_1,n.rectAreaLTC2=ft.LTC_FLOAT_2):(n.rectAreaLTC1=ft.LTC_HALF_1,n.rectAreaLTC2=ft.LTC_HALF_2)),n.ambient[0]=h,n.ambient[1]=p,n.ambient[2]=u;let D=n.hash;(D.sunLength!==d||D.directionalLength!==m||D.pointLength!==f||D.spotLength!==S||D.rectAreaLength!==R||D.hemiLength!==T||D.numSunShadows!==_||D.numDirectionalShadows!==E||D.numPointShadows!==A||D.numSpotShadows!==g||D.numSpotMaps!==M||D.numLightProbes!==P)&&(n.sun.length=d,n.directional.length=m,n.spot.length=S,n.rectArea.length=R,n.point.length=f,n.hemi.length=T,n.sunShadow.length=_,n.sunShadowMap.length=_,n.sunShadowMatrix.length=y,n.sunShadowCascade.length=y,n.directionalShadow.length=E,n.directionalShadowMap.length=E,n.directionalShadowMatrix.length=E,n.pointShadow.length=A,n.pointShadowMap.length=A,n.pointShadowMatrix.length=A,n.spotShadow.length=g,n.spotShadowMap.length=g,n.spotLightMatrix.length=g+M-B,n.spotLightMap.length=M,n.numSpotLightShadowsWithMaps=B,n.numLightProbes=P,D.sunLength=d,D.directionalLength=m,D.pointLength=f,D.spotLength=S,D.rectAreaLength=R,D.hemiLength=T,D.numSunShadows=_,D.numDirectionalShadows=E,D.numPointShadows=A,D.numSpotShadows=g,D.numSpotMaps=M,D.numLightProbes=P,n.version=fm++)}function c(l,h){let p=0,u=0,d=0,_=0,y=0,m=0,f=h.matrixWorldInverse;for(let S=0,R=l.length;S<R;S++){let T=l[S];if(T.isSunLight){let E=n.sun[p];E.direction.setFromMatrixPosition(T.matrixWorld),E.direction.transformDirection(f),p++}else if(T.isDirectionalLight){let E=n.directional[u];E.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(f),u++}else if(T.isSpotLight){let E=n.spot[_];E.position.setFromMatrixPosition(T.matrixWorld),E.position.applyMatrix4(f),E.direction.setFromMatrixPosition(T.matrixWorld),s.setFromMatrixPosition(T.target.matrixWorld),E.direction.sub(s),E.direction.transformDirection(f),_++}else if(T.isRectAreaLight){let E=n.rectArea[y];E.position.setFromMatrixPosition(T.matrixWorld),E.position.applyMatrix4(f),a.identity(),r.copy(T.matrixWorld),r.premultiply(f),a.extractRotation(r),E.halfWidth.set(T.width*.5,0,0),E.halfHeight.set(0,T.height*.5,0),E.halfWidth.applyMatrix4(a),E.halfHeight.applyMatrix4(a),y++}else if(T.isPointLight){let E=n.point[d];E.position.setFromMatrixPosition(T.matrixWorld),E.position.applyMatrix4(f),d++}else if(T.isHemisphereLight){let E=n.hemi[m];E.direction.setFromMatrixPosition(T.matrixWorld),E.direction.transformDirection(f),m++}}}return{setup:o,setupView:c,state:n}}function Bc(i){let t=new mm(i),e=[],n=[],s=[];function r(p){h.camera=p,e.length=0,n.length=0,s.length=0}function a(p){p.isLightProbeGrid?s.push(p):e.push(p)}function o(p){n.push(p)}function c(){t.setup(e),s.sort((p,u)=>p.priority-u.priority||p.id-u.id)}function l(p){t.setupView(e,p)}let h={lightsArray:e,shadowsArray:n,lightProbeGridArray:s,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:r,state:h,setupLights:c,setupLightsView:l,pushLight:a,pushShadow:o}}function gm(i){let t=new WeakMap;function e(s,r=0){let a=t.get(s),o;return a===void 0?(o=new Bc(i),t.set(s,[o])):r>=a.length?(o=new Bc(i),a.push(o)):o=a[r],o}function n(){t=new WeakMap}return{get:e,dispose:n}}var _m=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,xm=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = texture2D( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,vm=[new O(1,0,0),new O(-1,0,0),new O(0,1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1)],ym=[new O(0,-1,0),new O(0,-1,0),new O(0,0,1),new O(0,0,-1),new O(0,-1,0),new O(0,-1,0)],zc=new $t,Ts=new O,Bo=new O;function Sm(i,t,e){let n=new Bn,s=new zt,r=new zt,a=new ie,o=new _r,c=new xr,l={},h=e.maxTextureSize,p={[Vn]:be,[be]:Vn,[Ke]:Ke},u=new $e({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new zt},radius:{value:4}},vertexShader:_m,fragmentShader:xm}),d=u.clone();d.defines.HORIZONTAL_PASS=1;let _=new Ze;_.setAttribute("position",new hn(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let y=new Je(_,u),m=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=ei;let f=this.type;this.render=function(A,g,M){if(m.enabled===!1||m.autoUpdate===!1&&m.needsUpdate===!1||A.length===0)return;this.type===Dl&&(wt("WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead."),this.type=ei);let B=i.getRenderTarget(),P=i.getActiveCubeFace(),D=i.getActiveMipmapLevel(),k=i.state;k.setBlending(ni),k.buffers.depth.getReversed()===!0?k.buffers.color.setClear(0,0,0,0):k.buffers.color.setClear(1,1,1,1),k.buffers.depth.setTest(!0),k.setScissorTest(!1);let q=f!==this.type;q&&g.traverse(function(I){I.material&&(Array.isArray(I.material)?I.material.forEach(W=>W.needsUpdate=!0):I.material.needsUpdate=!0)});for(let I=0,W=A.length;I<W;I++){let $=A[I],G=$.shadow;if(G===void 0){wt("WebGLShadowMap:",$,"has no shadow.");continue}if(G.autoUpdate===!1&&G.needsUpdate===!1)continue;s.copy(G.mapSize);let et=G.getFrameExtents();s.multiply(et),r.copy(G.mapSize),(s.x>h||s.y>h)&&(s.x>h&&(r.x=Math.floor(h/et.x),s.x=r.x*et.x,G.mapSize.x=r.x),s.y>h&&(r.y=Math.floor(h/et.y),s.y=r.y*et.y,G.mapSize.y=r.y));let H=i.state.buffers.depth.getReversed();if(G.camera._reversedDepth=H,G.map===null||q===!0){if(G.map!==null&&(G.map.depthTexture!==null&&(G.map.depthTexture.dispose(),G.map.depthTexture=null),G.map.dispose()),this.type===Li){if($.isPointLight){wt("WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.");continue}G.map=new Ne(s.x,s.y,{format:Wn,type:ke,minFilter:Se,magFilter:Se,generateMipmaps:!1}),G.map.texture.name=$.name+".shadowMap",G.map.depthTexture=new sn(s.x,s.y,an),G.map.depthTexture.name=$.name+".shadowMapDepth",G.map.depthTexture.format=Tn,G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=_e,G.map.depthTexture.magFilter=_e}else $.isPointLight?(G.map=new Es(s.x),G.map.depthTexture=new is(s.x,ze)):(G.map=new Ne(s.x,s.y),G.map.depthTexture=new sn(s.x,s.y,ze)),G.map.depthTexture.name=$.name+".shadowMap",G.map.depthTexture.format=Tn,this.type===ei?(G.map.depthTexture.compareFunction=H?wo:Eo,G.map.depthTexture.minFilter=Se,G.map.depthTexture.magFilter=Se):(G.map.depthTexture.compareFunction=null,G.map.depthTexture.minFilter=_e,G.map.depthTexture.magFilter=_e);G.camera.updateProjectionMatrix()}G.map.isWebGLCubeRenderTarget!==!0&&(G.map.width!==s.x||G.map.height!==s.y)&&G.map.setSize(s.x,s.y);let Q=G.map.isWebGLCubeRenderTarget?6:G.getViewportCount();$.isPointLight!==!0&&G.updateMatrices($,M);let j=(G.camera.layers.mask&4294967294)!==0?G.camera.layers:M.layers;for(let St=0;St<Q;St++){let Lt=G.getCamera(St);if($.isPointLight){let Z=G.camera,pt=G.matrix,xt=$.distance||Z.far;xt!==Z.far&&(Z.far=xt,Z.updateProjectionMatrix()),Ts.setFromMatrixPosition($.matrixWorld),Z.position.copy(Ts),Bo.copy(Z.position),Bo.add(vm[St]),Z.up.copy(ym[St]),Z.lookAt(Bo),Z.updateMatrixWorld(),pt.makeTranslation(-Ts.x,-Ts.y,-Ts.z),zc.multiplyMatrices(Z.projectionMatrix,Z.matrixWorldInverse),G._frustum.setFromProjectionMatrix(zc,Z.coordinateSystem,Z.reversedDepth)}if(G.map.isWebGLCubeRenderTarget)i.setRenderTarget(G.map,St),i.clear();else{St===0&&(i.setRenderTarget(G.map),i.clear());let Z=G.getViewport(St);a.set(r.x*Z.x,r.y*Z.y,r.x*Z.z,r.y*Z.w),k.viewport(a)}n=G.getFrustum(St),T(g,M,Lt,$,j,this.type)}G.isPointLightShadow!==!0&&this.type===Li&&S(G,M),G.needsUpdate=!1}f=this.type,m.needsUpdate=!1,i.setRenderTarget(B,P,D)};function S(A,g){let M=t.update(y);u.defines.VSM_SAMPLES!==A.blurSamples&&(u.defines.VSM_SAMPLES=A.blurSamples,d.defines.VSM_SAMPLES=A.blurSamples,u.needsUpdate=!0,d.needsUpdate=!0),A.mapPass===null?A.mapPass=new Ne(s.x,s.y,{format:Wn,type:ke}):(A.mapPass.width!==A.map.width||A.mapPass.height!==A.map.height)&&A.mapPass.setSize(A.map.width,A.map.height),u.uniforms.shadow_pass.value=A.map.depthTexture,u.uniforms.resolution.value.set(A.map.width,A.map.height),u.uniforms.radius.value=A.radius,i.setRenderTarget(A.mapPass),i.clear(),i.renderBufferDirect(g,null,M,u,y,null),d.uniforms.shadow_pass.value=A.mapPass.texture,d.uniforms.resolution.value.set(A.map.width,A.map.height),d.uniforms.radius.value=A.radius,i.setRenderTarget(A.map),i.clear(),i.renderBufferDirect(g,null,M,d,y,null)}function R(A,g,M,B){let P=null,D=M.isPointLight===!0?A.customDistanceMaterial:A.customDepthMaterial;if(D!==void 0)P=D;else if(P=M.isPointLight===!0?c:o,i.localClippingEnabled&&g.clipShadows===!0&&Array.isArray(g.clippingPlanes)&&g.clippingPlanes.length!==0||g.displacementMap&&g.displacementScale!==0||g.alphaMap&&g.alphaTest>0||g.map&&g.alphaTest>0||g.alphaToCoverage===!0){let k=P.uuid,q=g.uuid,I=l[k];I===void 0&&(I={},l[k]=I);let W=I[q];W===void 0&&(W=P.clone(),I[q]=W,g.addEventListener("dispose",E)),P=W}if(P.visible=g.visible,P.wireframe=g.wireframe,B===Li?P.side=g.shadowSide!==null?g.shadowSide:g.side:P.side=g.shadowSide!==null?g.shadowSide:p[g.side],P.alphaMap=g.alphaMap,P.alphaTest=g.alphaToCoverage===!0?.5:g.alphaTest,P.map=g.map,P.clipShadows=g.clipShadows,P.clippingPlanes=g.clippingPlanes,P.clipIntersection=g.clipIntersection,P.displacementMap=g.displacementMap,P.displacementScale=g.displacementScale,P.displacementBias=g.displacementBias,P.wireframeLinewidth=g.wireframeLinewidth,P.linewidth=g.linewidth,M.isPointLight===!0&&P.isMeshDistanceMaterial===!0){let k=i.properties.get(P);k.light=M}return P}function T(A,g,M,B,P,D){if(A.visible===!1)return;if(A.layers.test(P)&&(A.isMesh||A.isLine||A.isPoints)&&(A.castShadow||A.receiveShadow&&D===Li)&&(!A.frustumCulled||A.intersectsFrustum(n))){A.modelViewMatrix.multiplyMatrices(M.matrixWorldInverse,A.matrixWorld);let I=t.update(A),W=A.material;if(Array.isArray(W)){let $=I.groups;for(let G=0,et=$.length;G<et;G++){let H=$[G],Q=W[H.materialIndex];if(Q&&Q.visible){let j=R(A,Q,B,D);A.onBeforeShadow(i,A,g,M,I,j,H),i.renderBufferDirect(M,null,I,j,A,H),A.onAfterShadow(i,A,g,M,I,j,H)}}}else if(W.visible){let $=R(A,W,B,D);A.onBeforeShadow(i,A,g,M,I,$,null),i.renderBufferDirect(M,null,I,$,A,null),A.onAfterShadow(i,A,g,M,I,$,null)}}let q=A.children;for(let I=0,W=q.length;I<W;I++)T(q[I],g,M,B,P,D)}function E(A){A.target.removeEventListener("dispose",E);for(let M in l){let B=l[M],P=A.target.uuid;P in B&&(B[P].dispose(),delete B[P])}}}function Mm(i,t){function e(){let w=!1,J=new ie,V=null,ot=new ie(0,0,0,0);return{setMask:function(it){V!==it&&!w&&(i.colorMask(it,it,it,it),V=it)},setLocked:function(it){w=it},setClear:function(it,rt,bt,Ot,nt){nt===!0&&(it*=Ot,rt*=Ot,bt*=Ot),J.set(it,rt,bt,Ot),ot.equals(J)===!1&&(i.clearColor(it,rt,bt,Ot),ot.copy(J))},reset:function(){w=!1,V=null,ot.set(-1,0,0,0)}}}function n(){let w=!1,J=!1,V=null,ot=null,it=null;return{setReversed:function(rt){if(J!==rt){let bt=t.get("EXT_clip_control");rt?bt.clipControlEXT(bt.LOWER_LEFT_EXT,bt.ZERO_TO_ONE_EXT):bt.clipControlEXT(bt.LOWER_LEFT_EXT,bt.NEGATIVE_ONE_TO_ONE_EXT),J=rt;let Ot=it;it=null,this.setClear(Ot)}},getReversed:function(){return J},setTest:function(rt){rt?mt(i.DEPTH_TEST):Nt(i.DEPTH_TEST)},setMask:function(rt){V!==rt&&!w&&(i.depthMask(rt),V=rt)},setFunc:function(rt){if(J&&(rt=fc[rt]),ot!==rt){switch(rt){case tr:i.depthFunc(i.NEVER);break;case er:i.depthFunc(i.ALWAYS);break;case nr:i.depthFunc(i.LESS);break;case Si:i.depthFunc(i.LEQUAL);break;case ir:i.depthFunc(i.EQUAL);break;case sr:i.depthFunc(i.GEQUAL);break;case rr:i.depthFunc(i.GREATER);break;case ar:i.depthFunc(i.NOTEQUAL);break;default:i.depthFunc(i.LEQUAL)}ot=rt}},setLocked:function(rt){w=rt},setClear:function(rt){it!==rt&&(it=rt,J&&(rt=1-rt),i.clearDepth(rt))},reset:function(){w=!1,V=null,ot=null,it=null,J=!1}}}function s(){let w=!1,J=null,V=null,ot=null,it=null,rt=null,bt=null,Ot=null,nt=null;return{setTest:function(Tt){w||(Tt?mt(i.STENCIL_TEST):Nt(i.STENCIL_TEST))},setMask:function(Tt){J!==Tt&&!w&&(i.stencilMask(Tt),J=Tt)},setFunc:function(Tt,Ut,dt){(V!==Tt||ot!==Ut||it!==dt)&&(i.stencilFunc(Tt,Ut,dt),V=Tt,ot=Ut,it=dt)},setOp:function(Tt,Ut,dt){(rt!==Tt||bt!==Ut||Ot!==dt)&&(i.stencilOp(Tt,Ut,dt),rt=Tt,bt=Ut,Ot=dt)},setLocked:function(Tt){w=Tt},setClear:function(Tt){nt!==Tt&&(i.clearStencil(Tt),nt=Tt)},reset:function(){w=!1,J=null,V=null,ot=null,it=null,rt=null,bt=null,Ot=null,nt=null}}}let r=new e,a=new n,o=new s,c={},l=new WeakMap,h={},p={},u={},d=new WeakMap,_=[],y=null,m=!1,f=null,S=null,R=null,T=null,E=null,A=null,g=null,M=new Ft(0,0,0),B=0,P=!1,D=null,k=null,q=null,I=null,W=null,$=i.getParameter(i.MAX_COMBINED_TEXTURE_IMAGE_UNITS),G=!1,et=0,H=i.getParameter(i.VERSION);H.indexOf("WebGL")!==-1?(et=parseFloat(/^WebGL (\d)/.exec(H)[1]),G=et>=1):H.indexOf("OpenGL ES")!==-1&&(et=parseFloat(/^OpenGL ES (\d)/.exec(H)[1]),G=et>=2);let Q=null,j={},St=i.getParameter(i.SCISSOR_BOX),Lt=i.getParameter(i.VIEWPORT),Z=new ie().fromArray(St),pt=new ie().fromArray(Lt);function xt(w,J,V,ot){let it=new Uint8Array(4),rt=i.createTexture();i.bindTexture(w,rt),i.texParameteri(w,i.TEXTURE_MIN_FILTER,i.NEAREST),i.texParameteri(w,i.TEXTURE_MAG_FILTER,i.NEAREST);for(let bt=0;bt<V;bt++)w===i.TEXTURE_3D||w===i.TEXTURE_2D_ARRAY?i.texImage3D(J,0,i.RGBA,1,1,ot,0,i.RGBA,i.UNSIGNED_BYTE,it):i.texImage2D(J+bt,0,i.RGBA,1,1,0,i.RGBA,i.UNSIGNED_BYTE,it);return rt}let At={};At[i.TEXTURE_2D]=xt(i.TEXTURE_2D,i.TEXTURE_2D,1),At[i.TEXTURE_CUBE_MAP]=xt(i.TEXTURE_CUBE_MAP,i.TEXTURE_CUBE_MAP_POSITIVE_X,6),At[i.TEXTURE_2D_ARRAY]=xt(i.TEXTURE_2D_ARRAY,i.TEXTURE_2D_ARRAY,1,1),At[i.TEXTURE_3D]=xt(i.TEXTURE_3D,i.TEXTURE_3D,1,1),r.setClear(0,0,0,1),a.setClear(1),o.setClear(0),mt(i.DEPTH_TEST),a.setFunc(Si),Ue(!1),se(ro),mt(i.CULL_FACE),xe(ni);function mt(w){h[w]!==!0&&(i.enable(w),h[w]=!0)}function Nt(w){h[w]!==!1&&(i.disable(w),h[w]=!1)}function ae(w,J){return u[w]!==J?(i.bindFramebuffer(w,J),u[w]=J,w===i.DRAW_FRAMEBUFFER&&(u[i.FRAMEBUFFER]=J),w===i.FRAMEBUFFER&&(u[i.DRAW_FRAMEBUFFER]=J),!0):!1}function Rt(w,J){let V=_,ot=!1;if(w){V=d.get(J),V===void 0&&(V=[],d.set(J,V));let it=w.textures;if(V.length!==it.length||V[0]!==i.COLOR_ATTACHMENT0){for(let rt=0,bt=it.length;rt<bt;rt++)V[rt]=i.COLOR_ATTACHMENT0+rt;V.length=it.length,ot=!0}}else V[0]!==i.BACK&&(V[0]=i.BACK,ot=!0);ot&&i.drawBuffers(V)}function Zt(w){return y!==w?(i.useProgram(w),y=w,!0):!1}let Kt={[ii]:i.FUNC_ADD,[Ul]:i.FUNC_SUBTRACT,[Fl]:i.FUNC_REVERSE_SUBTRACT};Kt[Ol]=i.MIN,Kt[Bl]=i.MAX;let Gt={[zl]:i.ZERO,[kl]:i.ONE,[Gl]:i.SRC_COLOR,[lo]:i.SRC_ALPHA,[Yl]:i.SRC_ALPHA_SATURATE,[Xl]:i.DST_COLOR,[Hl]:i.DST_ALPHA,[Vl]:i.ONE_MINUS_SRC_COLOR,[co]:i.ONE_MINUS_SRC_ALPHA,[ql]:i.ONE_MINUS_DST_COLOR,[Wl]:i.ONE_MINUS_DST_ALPHA,[Zl]:i.CONSTANT_COLOR,[Jl]:i.ONE_MINUS_CONSTANT_COLOR,[$l]:i.CONSTANT_ALPHA,[Kl]:i.ONE_MINUS_CONSTANT_ALPHA};function xe(w,J,V,ot,it,rt,bt,Ot,nt,Tt){if(w===ni){m===!0&&(Nt(i.BLEND),m=!1);return}if(m===!1&&(mt(i.BLEND),m=!0),w!==Nl){if(w!==f||Tt!==P){if((S!==ii||E!==ii)&&(i.blendEquation(i.FUNC_ADD),S=ii,E=ii),Tt)switch(w){case Hn:i.blendFuncSeparate(i.ONE,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ps:i.blendFunc(i.ONE,i.ONE);break;case ao:i.blendFuncSeparate(i.ZERO,i.ONE_MINUS_SRC_COLOR,i.ZERO,i.ONE);break;case oo:i.blendFuncSeparate(i.DST_COLOR,i.ONE_MINUS_SRC_ALPHA,i.ZERO,i.ONE);break;default:Ct("WebGLState: Invalid blending: ",w);break}else switch(w){case Hn:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE_MINUS_SRC_ALPHA,i.ONE,i.ONE_MINUS_SRC_ALPHA);break;case ps:i.blendFuncSeparate(i.SRC_ALPHA,i.ONE,i.ONE,i.ONE);break;case ao:Ct("WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true");break;case oo:Ct("WebGLState: MultiplyBlending requires material.premultipliedAlpha = true");break;default:Ct("WebGLState: Invalid blending: ",w);break}R=null,T=null,A=null,g=null,M.set(0,0,0),B=0,f=w,P=Tt}return}it=it||J,rt=rt||V,bt=bt||ot,(J!==S||it!==E)&&(i.blendEquationSeparate(Kt[J],Kt[it]),S=J,E=it),(V!==R||ot!==T||rt!==A||bt!==g)&&(i.blendFuncSeparate(Gt[V],Gt[ot],Gt[rt],Gt[bt]),R=V,T=ot,A=rt,g=bt),(Ot.equals(M)===!1||nt!==B)&&(i.blendColor(Ot.r,Ot.g,Ot.b,nt),M.copy(Ot),B=nt),f=w,P=!1}function ce(w,J){w.side===Ke?Nt(i.CULL_FACE):mt(i.CULL_FACE);let V=w.side===be;J&&(V=!V),Ue(V),w.blending===Hn&&w.transparent===!1?xe(ni):xe(w.blending,w.blendEquation,w.blendSrc,w.blendDst,w.blendEquationAlpha,w.blendSrcAlpha,w.blendDstAlpha,w.blendColor,w.blendAlpha,w.premultipliedAlpha),a.setFunc(w.depthFunc),a.setTest(w.depthTest),a.setMask(w.depthWrite),r.setMask(w.colorWrite);let ot=w.stencilWrite;o.setTest(ot),ot&&(o.setMask(w.stencilWriteMask),o.setFunc(w.stencilFunc,w.stencilRef,w.stencilFuncMask),o.setOp(w.stencilFail,w.stencilZFail,w.stencilZPass)),fe(w.polygonOffset,w.polygonOffsetFactor,w.polygonOffsetUnits),w.alphaToCoverage===!0?mt(i.SAMPLE_ALPHA_TO_COVERAGE):Nt(i.SAMPLE_ALPHA_TO_COVERAGE)}function Ue(w){D!==w&&(w?i.frontFace(i.CW):i.frontFace(i.CCW),D=w)}function se(w){w!==Pl?(mt(i.CULL_FACE),w!==k&&(w===ro?i.cullFace(i.BACK):w===Ll?i.cullFace(i.FRONT):i.cullFace(i.FRONT_AND_BACK))):Nt(i.CULL_FACE),k=w}function on(w){w!==q&&(G&&i.lineWidth(w),q=w)}function fe(w,J,V){w?(mt(i.POLYGON_OFFSET_FILL),(I!==J||W!==V)&&(I=J,W=V,a.getReversed()&&(J=-J,V=-V),i.polygonOffset(J,V))):Nt(i.POLYGON_OFFSET_FILL)}function Ve(w){w?mt(i.SCISSOR_TEST):Nt(i.SCISSOR_TEST)}function He(w){w===void 0&&(w=i.TEXTURE0+$-1),Q!==w&&(i.activeTexture(w),Q=w)}function We(w,J,V){V===void 0&&(Q===null?V=i.TEXTURE0+$-1:V=Q);let ot=j[V];ot===void 0&&(ot={type:void 0,texture:void 0},j[V]=ot),(ot.type!==w||ot.texture!==J)&&(Q!==V&&(i.activeTexture(V),Q=V),i.bindTexture(w,J||At[w]),ot.type=w,ot.texture=J)}function L(){let w=j[Q];w!==void 0&&w.type!==void 0&&(i.bindTexture(w.type,null),w.type=void 0,w.texture=void 0)}function Xe(){try{i.compressedTexImage2D(...arguments)}catch(w){Ct("WebGLState:",w)}}function ee(){try{i.compressedTexImage3D(...arguments)}catch(w){Ct("WebGLState:",w)}}function ne(){try{i.texSubImage2D(...arguments)}catch(w){Ct("WebGLState:",w)}}function ut(){try{i.texSubImage3D(...arguments)}catch(w){Ct("WebGLState:",w)}}function he(){try{i.compressedTexSubImage2D(...arguments)}catch(w){Ct("WebGLState:",w)}}function Et(){try{i.compressedTexSubImage3D(...arguments)}catch(w){Ct("WebGLState:",w)}}function Pt(){try{i.texStorage2D(...arguments)}catch(w){Ct("WebGLState:",w)}}function b(){try{i.texStorage3D(...arguments)}catch(w){Ct("WebGLState:",w)}}function x(){try{i.texImage2D(...arguments)}catch(w){Ct("WebGLState:",w)}}function U(){try{i.texImage3D(...arguments)}catch(w){Ct("WebGLState:",w)}}function tt(w){return p[w]!==void 0?p[w]:i.getParameter(w)}function K(w,J){p[w]!==J&&(i.pixelStorei(w,J),p[w]=J)}function st(w){Z.equals(w)===!1&&(i.scissor(w.x,w.y,w.z,w.w),Z.copy(w))}function ct(w){pt.equals(w)===!1&&(i.viewport(w.x,w.y,w.z,w.w),pt.copy(w))}function X(w,J){let V=l.get(J);V===void 0&&(V=new WeakMap,l.set(J,V));let ot=V.get(w);ot===void 0&&(ot=i.getUniformBlockIndex(J,w.name),i.uniformBlockBinding(J,ot,ot),V.set(w,ot))}function Y(w,J,V){let it=l.get(J).get(w);c[it]!==V&&(i.bindBufferBase(i.UNIFORM_BUFFER,it,V),c[it]=V)}function at(){i.disable(i.BLEND),i.disable(i.CULL_FACE),i.disable(i.DEPTH_TEST),i.disable(i.POLYGON_OFFSET_FILL),i.disable(i.SCISSOR_TEST),i.disable(i.STENCIL_TEST),i.disable(i.SAMPLE_ALPHA_TO_COVERAGE),i.blendEquation(i.FUNC_ADD),i.blendFunc(i.ONE,i.ZERO),i.blendFuncSeparate(i.ONE,i.ZERO,i.ONE,i.ZERO),i.blendColor(0,0,0,0),i.colorMask(!0,!0,!0,!0),i.clearColor(0,0,0,0),i.depthMask(!0),i.depthFunc(i.LESS),a.setReversed(!1),i.clearDepth(1),i.stencilMask(4294967295),i.stencilFunc(i.ALWAYS,0,4294967295),i.stencilOp(i.KEEP,i.KEEP,i.KEEP),i.clearStencil(0),i.cullFace(i.BACK),i.frontFace(i.CCW),i.polygonOffset(0,0),i.activeTexture(i.TEXTURE0),i.bindFramebuffer(i.FRAMEBUFFER,null),i.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),i.bindFramebuffer(i.READ_FRAMEBUFFER,null),i.useProgram(null),i.lineWidth(1),i.scissor(0,0,i.canvas.width,i.canvas.height),i.viewport(0,0,i.canvas.width,i.canvas.height),i.pixelStorei(i.PACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_ALIGNMENT,4),i.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,!1),i.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),i.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,i.BROWSER_DEFAULT_WEBGL),i.pixelStorei(i.PACK_ROW_LENGTH,0),i.pixelStorei(i.PACK_SKIP_PIXELS,0),i.pixelStorei(i.PACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_ROW_LENGTH,0),i.pixelStorei(i.UNPACK_IMAGE_HEIGHT,0),i.pixelStorei(i.UNPACK_SKIP_PIXELS,0),i.pixelStorei(i.UNPACK_SKIP_ROWS,0),i.pixelStorei(i.UNPACK_SKIP_IMAGES,0),h={},p={},Q=null,j={},u={},c={},d=new WeakMap,_=[],y=null,m=!1,f=null,S=null,R=null,T=null,E=null,A=null,g=null,M=new Ft(0,0,0),B=0,P=!1,D=null,k=null,q=null,I=null,W=null,Z.set(0,0,i.canvas.width,i.canvas.height),pt.set(0,0,i.canvas.width,i.canvas.height),r.reset(),a.reset(),o.reset()}return{buffers:{color:r,depth:a,stencil:o},enable:mt,disable:Nt,bindFramebuffer:ae,drawBuffers:Rt,useProgram:Zt,setBlending:xe,setMaterial:ce,setFlipSided:Ue,setCullFace:se,setLineWidth:on,setPolygonOffset:fe,setScissorTest:Ve,activeTexture:He,bindTexture:We,unbindTexture:L,compressedTexImage2D:Xe,compressedTexImage3D:ee,texImage2D:x,texImage3D:U,pixelStorei:K,getParameter:tt,updateUBOMapping:X,uniformBlockBinding:Y,texStorage2D:Pt,texStorage3D:b,texSubImage2D:ne,texSubImage3D:ut,compressedTexSubImage2D:he,compressedTexSubImage3D:Et,scissor:st,viewport:ct,reset:at}}function bm(i,t,e,n,s,r,a){let o=t.has("WEBGL_multisampled_render_to_texture")?t.get("WEBGL_multisampled_render_to_texture"):null,c=typeof navigator>"u"?!1:/OculusBrowser/g.test(navigator.userAgent),l=new zt,h=new WeakMap,p=new Set,u,d=new WeakMap,_=new Set,y=new FinalizationRegistry(b=>_.delete(b)),m=!1;try{m=typeof OffscreenCanvas<"u"&&new OffscreenCanvas(1,1).getContext("2d")!==null}catch{}function f(b,x){return m?new OffscreenCanvas(b,x):qi("canvas")}function S(b,x,U){let tt=1,K=Pt(b);if((K.width>U||K.height>U)&&(tt=U/Math.max(K.width,K.height)),tt<1)if(typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement||typeof HTMLCanvasElement<"u"&&b instanceof HTMLCanvasElement||typeof ImageBitmap<"u"&&b instanceof ImageBitmap||typeof VideoFrame<"u"&&b instanceof VideoFrame){let st=Math.floor(tt*K.width),ct=Math.floor(tt*K.height);u===void 0&&(u=f(st,ct));let X=x?f(st,ct):u;return X.width=st,X.height=ct,X.getContext("2d").drawImage(b,0,0,st,ct),wt("WebGLRenderer: Texture has been resized from ("+K.width+"x"+K.height+") to ("+st+"x"+ct+")."),X}else return"data"in b&&wt("WebGLRenderer: Image in DataTexture is too big ("+K.width+"x"+K.height+")."),b;return b}function R(b){return b.generateMipmaps}function T(b){i.generateMipmap(b)}function E(b){return b.isWebGLCubeRenderTarget?i.TEXTURE_CUBE_MAP:b.isWebGL3DRenderTarget?i.TEXTURE_3D:b.isWebGLArrayRenderTarget||b.isCompressedArrayTexture?i.TEXTURE_2D_ARRAY:i.TEXTURE_2D}function A(b,x,U,tt,K,st=!1){if(b!==null){if(i[b]!==void 0)return i[b];wt("WebGLRenderer: Attempt to use non-existing WebGL internal format '"+b+"'")}let ct;tt&&(ct=t.get("EXT_texture_norm16"),ct||wt("WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension"));let X=x;if(x===i.RED&&(U===i.FLOAT&&(X=i.R32F),U===i.HALF_FLOAT&&(X=i.R16F),U===i.UNSIGNED_BYTE&&(X=i.R8),U===i.UNSIGNED_SHORT&&ct&&(X=ct.R16_EXT),U===i.SHORT&&ct&&(X=ct.R16_SNORM_EXT)),x===i.RED_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.R8UI),U===i.UNSIGNED_SHORT&&(X=i.R16UI),U===i.UNSIGNED_INT&&(X=i.R32UI),U===i.BYTE&&(X=i.R8I),U===i.SHORT&&(X=i.R16I),U===i.INT&&(X=i.R32I)),x===i.RG&&(U===i.FLOAT&&(X=i.RG32F),U===i.HALF_FLOAT&&(X=i.RG16F),U===i.UNSIGNED_BYTE&&(X=i.RG8),U===i.UNSIGNED_SHORT&&ct&&(X=ct.RG16_EXT),U===i.SHORT&&ct&&(X=ct.RG16_SNORM_EXT)),x===i.RG_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RG8UI),U===i.UNSIGNED_SHORT&&(X=i.RG16UI),U===i.UNSIGNED_INT&&(X=i.RG32UI),U===i.BYTE&&(X=i.RG8I),U===i.SHORT&&(X=i.RG16I),U===i.INT&&(X=i.RG32I)),x===i.RGB_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGB8UI),U===i.UNSIGNED_SHORT&&(X=i.RGB16UI),U===i.UNSIGNED_INT&&(X=i.RGB32UI),U===i.BYTE&&(X=i.RGB8I),U===i.SHORT&&(X=i.RGB16I),U===i.INT&&(X=i.RGB32I)),x===i.RGBA_INTEGER&&(U===i.UNSIGNED_BYTE&&(X=i.RGBA8UI),U===i.UNSIGNED_SHORT&&(X=i.RGBA16UI),U===i.UNSIGNED_INT&&(X=i.RGBA32UI),U===i.BYTE&&(X=i.RGBA8I),U===i.SHORT&&(X=i.RGBA16I),U===i.INT&&(X=i.RGBA32I)),x===i.RGB&&(U===i.UNSIGNED_SHORT&&ct&&(X=ct.RGB16_EXT),U===i.SHORT&&ct&&(X=ct.RGB16_SNORM_EXT),U===i.UNSIGNED_INT_5_9_9_9_REV&&(X=i.RGB9_E5),U===i.UNSIGNED_INT_10F_11F_11F_REV&&(X=i.R11F_G11F_B10F)),x===i.RGBA){let Y=st?Xi:Wt.getTransfer(K);U===i.FLOAT&&(X=i.RGBA32F),U===i.HALF_FLOAT&&(X=i.RGBA16F),U===i.UNSIGNED_BYTE&&(X=Y===Yt?i.SRGB8_ALPHA8:i.RGBA8),U===i.UNSIGNED_SHORT&&ct&&(X=ct.RGBA16_EXT),U===i.SHORT&&ct&&(X=ct.RGBA16_SNORM_EXT),U===i.UNSIGNED_SHORT_4_4_4_4&&(X=i.RGBA4),U===i.UNSIGNED_SHORT_5_5_5_1&&(X=i.RGB5_A1)}return(X===i.R16F||X===i.R32F||X===i.RG16F||X===i.RG32F||X===i.RGBA16F||X===i.RGBA32F)&&t.get("EXT_color_buffer_float"),X}function g(b,x){let U;return b?x===null||x===ze||x===ri?U=i.DEPTH24_STENCIL8:x===an?U=i.DEPTH32F_STENCIL8:x===Ni&&(U=i.DEPTH24_STENCIL8,wt("DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.")):x===null||x===ze||x===ri?U=i.DEPTH_COMPONENT24:x===an?U=i.DEPTH_COMPONENT32F:x===Ni&&(U=i.DEPTH_COMPONENT16),U}function M(b,x){return R(b)===!0||b.isFramebufferTexture&&b.minFilter!==_e&&b.minFilter!==Se?Math.log2(Math.max(x.width,x.height))+1:b.mipmaps.length>0?b.mipmaps.length:b.isCompressedTexture&&Array.isArray(b.image)?x.mipmaps.length:1}function B(b){let x=new WeakRef(b);n.get(b).__ref=x,_.add(x),y.register(b,x,x)}function P(b){let x=n.get(b).__ref;x!==void 0&&(_.delete(x),y.unregister(x))}function D(b){q(b.target)}function k(b){I(b.target)}function q(b){b.removeEventListener("dispose",D),P(b),$(b),b.isVideoTexture&&h.delete(b),b.isHTMLTexture&&p.delete(b)}function I(b){b.removeEventListener("dispose",k),P(b),et(b)}function W(){for(let b of _){let x=b.deref();x!==void 0&&(x.isRenderTarget===!0?I(x):q(x))}_.clear(),p.clear()}function $(b){let x=n.get(b);if(x.__webglInit===void 0)return;let U=b.source,tt=d.get(U);if(tt){let K=tt[x.__cacheKey];K.usedTimes--,K.usedTimes===0&&G(b),Object.keys(tt).length===0&&d.delete(U)}n.remove(b)}function G(b){let x=n.get(b);i.deleteTexture(x.__webglTexture);let U=b.source,tt=d.get(U);delete tt[x.__cacheKey],a.memory.textures--}function et(b){let x=n.get(b);x.__depthDisposeCallback&&x.__depthDisposeCallback();let U=b.depthTexture;if(U&&U.renderTarget===b&&q(U),b.isWebGLCubeRenderTarget)for(let K=0;K<6;K++){if(Array.isArray(x.__webglFramebuffer[K]))for(let st=0;st<x.__webglFramebuffer[K].length;st++)i.deleteFramebuffer(x.__webglFramebuffer[K][st]);else i.deleteFramebuffer(x.__webglFramebuffer[K]);x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer[K])}else{if(Array.isArray(x.__webglFramebuffer))for(let K=0;K<x.__webglFramebuffer.length;K++)i.deleteFramebuffer(x.__webglFramebuffer[K]);else i.deleteFramebuffer(x.__webglFramebuffer);if(x.__webglDepthbuffer&&i.deleteRenderbuffer(x.__webglDepthbuffer),x.__webglMultisampledFramebuffer&&i.deleteFramebuffer(x.__webglMultisampledFramebuffer),x.__webglColorRenderbuffer)for(let K=0;K<x.__webglColorRenderbuffer.length;K++)x.__webglColorRenderbuffer[K]&&i.deleteRenderbuffer(x.__webglColorRenderbuffer[K]);x.__webglDepthRenderbuffer&&i.deleteRenderbuffer(x.__webglDepthRenderbuffer)}let tt=b.textures;for(let K=0,st=tt.length;K<st;K++){let ct=n.get(tt[K]);ct.__webglTexture&&(i.deleteTexture(ct.__webglTexture),a.memory.textures--),n.remove(tt[K])}n.remove(b)}let H=0;function Q(){H=0}function j(){return H}function St(b){H=b}function Lt(){let b=H;return b>=s.maxTextures&&wt("WebGLTextures: Trying to use "+(b+1)+" texture units while this GPU supports only "+s.maxTextures),H+=1,b}function Z(b){let x=[];return x.push(b.wrapS),x.push(b.wrapT),x.push(b.wrapR||0),x.push(b.magFilter),x.push(b.minFilter),x.push(b.anisotropy),x.push(b.internalFormat),x.push(b.format),x.push(b.type),x.push(b.generateMipmaps),x.push(b.mipmapsAutoUpdate),x.push(b.premultiplyAlpha),x.push(b.flipY),x.push(b.unpackAlignment),x.push(b.colorSpace),x.join()}function pt(b,x){let U=n.get(b);if(b.isVideoTexture&&he(b),b.isRenderTargetTexture===!1&&b.isExternalTexture!==!0&&b.version>0&&U.__version!==b.version){let tt=b.image;if(tt===null)wt("WebGLRenderer: Texture marked for update but no image data found.");else if(tt.complete===!1)wt("WebGLRenderer: Texture marked for update but image is incomplete");else{ce(U,b,x);return}}else b.isExternalTexture&&(U.__webglTexture=b.sourceTexture?b.sourceTexture:null);e.bindTexture(i.TEXTURE_2D,U.__webglTexture,i.TEXTURE0+x)}function xt(b,x){let U=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&U.__version!==b.version){ce(U,b,x);return}else b.isExternalTexture&&(U.__webglTexture=b.sourceTexture?b.sourceTexture:null);e.bindTexture(i.TEXTURE_2D_ARRAY,U.__webglTexture,i.TEXTURE0+x)}function At(b,x){let U=n.get(b);if(b.isRenderTargetTexture===!1&&b.version>0&&U.__version!==b.version){ce(U,b,x);return}e.bindTexture(i.TEXTURE_3D,U.__webglTexture,i.TEXTURE0+x)}function mt(b,x){let U=n.get(b);if(b.version>0&&U.__version!==b.version){Ue(U,b,x);return}e.bindTexture(i.TEXTURE_CUBE_MAP,U.__webglTexture,i.TEXTURE0+x)}let Nt={[Mi]:i.REPEAT,[cn]:i.CLAMP_TO_EDGE,[or]:i.MIRRORED_REPEAT},ae={[_e]:i.NEAREST,[tc]:i.NEAREST_MIPMAP_NEAREST,[gs]:i.NEAREST_MIPMAP_LINEAR,[Se]:i.LINEAR,[Lr]:i.LINEAR_MIPMAP_NEAREST,[rn]:i.LINEAR_MIPMAP_LINEAR},Rt={[sc]:i.NEVER,[Ro]:i.ALWAYS,[rc]:i.LESS,[Eo]:i.LEQUAL,[ac]:i.EQUAL,[wo]:i.GEQUAL,[oc]:i.GREATER,[lc]:i.NOTEQUAL};function Zt(b,x){if(x.type===an&&t.has("OES_texture_float_linear")===!1&&(x.magFilter===Se||x.magFilter===Lr||x.magFilter===gs||x.magFilter===rn||x.minFilter===Se||x.minFilter===Lr||x.minFilter===gs||x.minFilter===rn)&&wt("WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device."),i.texParameteri(b,i.TEXTURE_WRAP_S,Nt[x.wrapS]),i.texParameteri(b,i.TEXTURE_WRAP_T,Nt[x.wrapT]),(b===i.TEXTURE_3D||b===i.TEXTURE_2D_ARRAY)&&i.texParameteri(b,i.TEXTURE_WRAP_R,Nt[x.wrapR]),i.texParameteri(b,i.TEXTURE_MAG_FILTER,ae[x.magFilter]),i.texParameteri(b,i.TEXTURE_MIN_FILTER,ae[x.minFilter]),x.compareFunction&&(i.texParameteri(b,i.TEXTURE_COMPARE_MODE,i.COMPARE_REF_TO_TEXTURE),i.texParameteri(b,i.TEXTURE_COMPARE_FUNC,Rt[x.compareFunction])),t.has("EXT_texture_filter_anisotropic")===!0){if(x.magFilter===_e||x.minFilter!==gs&&x.minFilter!==rn||x.type===an&&t.has("OES_texture_float_linear")===!1)return;if(x.anisotropy>1||n.get(x).__currentAnisotropy){let U=t.get("EXT_texture_filter_anisotropic");i.texParameterf(b,U.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(x.anisotropy,s.getMaxAnisotropy())),n.get(x).__currentAnisotropy=x.anisotropy}}}function Kt(b,x){let U=!1;b.__webglInit===void 0&&(b.__webglInit=!0,x.addEventListener("dispose",D),B(x));let tt=x.source,K=d.get(tt);K===void 0&&(K={},d.set(tt,K));let st=Z(x);if(st!==b.__cacheKey){K[st]===void 0&&(K[st]={texture:i.createTexture(),usedTimes:0},a.memory.textures++,U=!0),K[st].usedTimes++;let ct=K[b.__cacheKey];ct!==void 0&&(K[b.__cacheKey].usedTimes--,ct.usedTimes===0&&G(x)),b.__cacheKey=st,b.__webglTexture=K[st].texture}return U}function Gt(b,x,U){return Math.floor(Math.floor(b/U)/x)}function xe(b,x,U,tt){let st=b.updateRanges;if(st.length===0)e.texSubImage2D(i.TEXTURE_2D,0,0,0,x.width,x.height,U,tt,x.data);else{st.sort((w,J)=>w.start-J.start);let ct=0;for(let w=1;w<st.length;w++){let J=st[ct],V=st[w],ot=J.start+J.count,it=Gt(V.start,x.width,4),rt=Gt(J.start,x.width,4);V.start<=ot+1&&it===rt&&Gt(V.start+V.count-1,x.width,4)===it?J.count=Math.max(J.count,V.start+V.count-J.start):(++ct,st[ct]=V)}st.length=ct+1;let X=e.getParameter(i.UNPACK_ROW_LENGTH),Y=e.getParameter(i.UNPACK_SKIP_PIXELS),at=e.getParameter(i.UNPACK_SKIP_ROWS);e.pixelStorei(i.UNPACK_ROW_LENGTH,x.width);for(let w=0,J=st.length;w<J;w++){let V=st[w],ot=Math.floor(V.start/4),it=Math.ceil(V.count/4),rt=ot%x.width,bt=Math.floor(ot/x.width),Ot=it,nt=1;e.pixelStorei(i.UNPACK_SKIP_PIXELS,rt),e.pixelStorei(i.UNPACK_SKIP_ROWS,bt),e.texSubImage2D(i.TEXTURE_2D,0,rt,bt,Ot,nt,U,tt,x.data)}b.clearUpdateRanges(),e.pixelStorei(i.UNPACK_ROW_LENGTH,X),e.pixelStorei(i.UNPACK_SKIP_PIXELS,Y),e.pixelStorei(i.UNPACK_SKIP_ROWS,at)}}function ce(b,x,U){let tt=i.TEXTURE_2D;(x.isDataArrayTexture||x.isCompressedArrayTexture)&&(tt=i.TEXTURE_2D_ARRAY),x.isData3DTexture&&(tt=i.TEXTURE_3D);let K=Kt(b,x),st=x.source;e.bindTexture(tt,b.__webglTexture,i.TEXTURE0+U);let ct=n.get(st);if(st.version!==ct.__version||K===!0){if(e.activeTexture(i.TEXTURE0+U),(typeof ImageBitmap<"u"&&x.image instanceof ImageBitmap)===!1){let nt=Wt.getPrimaries(Wt.workingColorSpace),Tt=x.colorSpace===Rn?null:Wt.getPrimaries(x.colorSpace),Ut=x.colorSpace===Rn||nt===Tt?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Ut)}e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment);let Y=S(x.image,!1,s.maxTextureSize);Y=Et(x,Y);let at=r.convert(x.format,x.colorSpace),w=r.convert(x.type),J=A(x.internalFormat,at,w,x.normalized,x.colorSpace,x.isVideoTexture);Zt(tt,x);let V,ot=x.mipmaps,it=x.isVideoTexture!==!0,rt=ct.__version===void 0||K===!0,bt=st.dataReady,Ot=M(x,Y);if(x.isDepthTexture)J=g(x.format===wn,x.type),rt&&(it?e.texStorage2D(i.TEXTURE_2D,1,J,Y.width,Y.height):e.texImage2D(i.TEXTURE_2D,0,J,Y.width,Y.height,0,at,w,null));else if(x.isDataTexture)if(ot.length>0){it&&rt&&e.texStorage2D(i.TEXTURE_2D,Ot,J,ot[0].width,ot[0].height);for(let nt=0,Tt=ot.length;nt<Tt;nt++)V=ot[nt],it?bt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,V.width,V.height,at,w,V.data):e.texImage2D(i.TEXTURE_2D,nt,J,V.width,V.height,0,at,w,V.data);x.generateMipmaps=!1}else it?(rt&&e.texStorage2D(i.TEXTURE_2D,Ot,J,Y.width,Y.height),bt&&xe(x,Y,at,w)):e.texImage2D(i.TEXTURE_2D,0,J,Y.width,Y.height,0,at,w,Y.data);else if(x.isCompressedTexture)if(x.isCompressedArrayTexture){it&&rt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ot,J,ot[0].width,ot[0].height,Y.depth);for(let nt=0,Tt=ot.length;nt<Tt;nt++)if(V=ot[nt],x.format!==Ge)if(at!==null)if(it){if(bt)if(x.layerUpdates.size>0){let Ut=Fo(V.width,V.height,x.format,x.type);for(let dt of x.layerUpdates){let Jt=V.data.subarray(dt*Ut/V.data.BYTES_PER_ELEMENT,(dt+1)*Ut/V.data.BYTES_PER_ELEMENT);e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,dt,V.width,V.height,1,at,Jt)}}else e.compressedTexSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,V.width,V.height,Y.depth,at,V.data)}else e.compressedTexImage3D(i.TEXTURE_2D_ARRAY,nt,J,V.width,V.height,Y.depth,0,V.data,0,0);else wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()");else it?bt&&e.texSubImage3D(i.TEXTURE_2D_ARRAY,nt,0,0,0,V.width,V.height,Y.depth,at,w,V.data):e.texImage3D(i.TEXTURE_2D_ARRAY,nt,J,V.width,V.height,Y.depth,0,at,w,V.data);x.layerUpdates.size>0&&x.clearLayerUpdates()}else{it&&rt&&e.texStorage2D(i.TEXTURE_2D,Ot,J,ot[0].width,ot[0].height);for(let nt=0,Tt=ot.length;nt<Tt;nt++)V=ot[nt],x.format!==Ge?at!==null?it?bt&&e.compressedTexSubImage2D(i.TEXTURE_2D,nt,0,0,V.width,V.height,at,V.data):e.compressedTexImage2D(i.TEXTURE_2D,nt,J,V.width,V.height,0,V.data):wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()"):it?bt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,V.width,V.height,at,w,V.data):e.texImage2D(i.TEXTURE_2D,nt,J,V.width,V.height,0,at,w,V.data)}else if(x.isDataArrayTexture)if(it){if(rt&&e.texStorage3D(i.TEXTURE_2D_ARRAY,Ot,J,Y.width,Y.height,Y.depth),bt)if(x.layerUpdates.size>0){let nt=Fo(Y.width,Y.height,x.format,x.type);for(let Tt of x.layerUpdates){let Ut=Y.data.subarray(Tt*nt/Y.data.BYTES_PER_ELEMENT,(Tt+1)*nt/Y.data.BYTES_PER_ELEMENT);e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,Tt,Y.width,Y.height,1,at,w,Ut)}x.clearLayerUpdates()}else e.texSubImage3D(i.TEXTURE_2D_ARRAY,0,0,0,0,Y.width,Y.height,Y.depth,at,w,Y.data)}else e.texImage3D(i.TEXTURE_2D_ARRAY,0,J,Y.width,Y.height,Y.depth,0,at,w,Y.data);else if(x.isData3DTexture)it?(rt&&e.texStorage3D(i.TEXTURE_3D,Ot,J,Y.width,Y.height,Y.depth),bt&&e.texSubImage3D(i.TEXTURE_3D,0,0,0,0,Y.width,Y.height,Y.depth,at,w,Y.data)):e.texImage3D(i.TEXTURE_3D,0,J,Y.width,Y.height,Y.depth,0,at,w,Y.data);else if(x.isFramebufferTexture){if(rt)if(it)e.texStorage2D(i.TEXTURE_2D,Ot,J,Y.width,Y.height);else{let nt=Y.width,Tt=Y.height;for(let Ut=0;Ut<Ot;Ut++)e.texImage2D(i.TEXTURE_2D,Ut,J,nt,Tt,0,at,w,null),nt>>=1,Tt>>=1}}else if(x.isHTMLTexture){if("texElementImage2D"in i){let nt=i.canvas;if(nt.hasAttribute("layoutsubtree")||nt.setAttribute("layoutsubtree","true"),Y.parentNode!==nt){nt.appendChild(Y),p.add(x),nt.onpaint=Tt=>{let Ut=Tt.changedElements;for(let dt of p)Ut.includes(dt.image)&&(dt.needsUpdate=!0)},nt.requestPaint();return}if(i.texElementImage2D.length===3)i.texElementImage2D(i.TEXTURE_2D,i.RGBA8,Y);else{let Ut=i.RGBA,dt=i.RGBA,Jt=i.UNSIGNED_BYTE;i.texElementImage2D(i.TEXTURE_2D,0,Ut,dt,Jt,Y)}i.texParameteri(i.TEXTURE_2D,i.TEXTURE_MIN_FILTER,i.LINEAR),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_S,i.CLAMP_TO_EDGE),i.texParameteri(i.TEXTURE_2D,i.TEXTURE_WRAP_T,i.CLAMP_TO_EDGE)}}else if(ot.length>0){if(it&&rt){let nt=Pt(ot[0]);e.texStorage2D(i.TEXTURE_2D,Ot,J,nt.width,nt.height)}for(let nt=0,Tt=ot.length;nt<Tt;nt++)V=ot[nt],it?bt&&e.texSubImage2D(i.TEXTURE_2D,nt,0,0,at,w,V):e.texImage2D(i.TEXTURE_2D,nt,J,at,w,V);x.generateMipmaps=!1}else if(it){if(rt){let nt=Pt(Y);e.texStorage2D(i.TEXTURE_2D,Ot,J,nt.width,nt.height)}bt&&e.texSubImage2D(i.TEXTURE_2D,0,0,0,at,w,Y)}else e.texImage2D(i.TEXTURE_2D,0,J,at,w,Y);R(x)&&x.mipmapsAutoUpdate===!0&&T(tt),ct.__version=st.version,x.onUpdate&&x.onUpdate(x)}b.__version=x.version}function Ue(b,x,U){if(x.image.length!==6)return;let tt=Kt(b,x),K=x.source;e.bindTexture(i.TEXTURE_CUBE_MAP,b.__webglTexture,i.TEXTURE0+U);let st=n.get(K);if(K.version!==st.__version||tt===!0){e.activeTexture(i.TEXTURE0+U);let ct=Wt.getPrimaries(Wt.workingColorSpace),X=x.colorSpace===Rn?null:Wt.getPrimaries(x.colorSpace),Y=x.colorSpace===Rn||ct===X?i.NONE:i.BROWSER_DEFAULT_WEBGL;e.pixelStorei(i.UNPACK_FLIP_Y_WEBGL,x.flipY),e.pixelStorei(i.UNPACK_PREMULTIPLY_ALPHA_WEBGL,x.premultiplyAlpha),e.pixelStorei(i.UNPACK_ALIGNMENT,x.unpackAlignment),e.pixelStorei(i.UNPACK_COLORSPACE_CONVERSION_WEBGL,Y);let at=x.isCompressedTexture||x.image[0].isCompressedTexture,w=x.image[0]&&x.image[0].isDataTexture,J=[];for(let dt=0;dt<6;dt++)!at&&!w?J[dt]=S(x.image[dt],!0,s.maxCubemapSize):J[dt]=w?x.image[dt].image:x.image[dt],J[dt]=Et(x,J[dt]);let V=J[0],ot=r.convert(x.format,x.colorSpace),it=r.convert(x.type),rt=A(x.internalFormat,ot,it,x.normalized,x.colorSpace),bt=x.isVideoTexture!==!0,Ot=st.__version===void 0||tt===!0,nt=K.dataReady,Tt=M(x,V);Zt(i.TEXTURE_CUBE_MAP,x);let Ut;if(x.isDepthTexture){if(rt=g(x.format===wn,x.type),Ot)if(bt)e.texStorage2D(i.TEXTURE_CUBE_MAP,1,rt,V.width,V.height);else for(let dt=0;dt<6;dt++)e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,rt,V.width,V.height,0,ot,it,null)}else if(at){bt&&Ot&&e.texStorage2D(i.TEXTURE_CUBE_MAP,Tt,rt,V.width,V.height);for(let dt=0;dt<6;dt++){Ut=J[dt].mipmaps;for(let Jt=0;Jt<Ut.length;Jt++){let pe=Ut[Jt];x.format!==Ge?ot!==null?bt?nt&&e.compressedTexSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt,0,0,pe.width,pe.height,ot,pe.data):e.compressedTexImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt,rt,pe.width,pe.height,0,pe.data):wt("WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()"):bt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt,0,0,pe.width,pe.height,ot,it,pe.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt,rt,pe.width,pe.height,0,ot,it,pe.data)}}}else{if(Ut=x.mipmaps,bt&&Ot){Ut.length>0&&Tt++;let dt=Pt(J[0]);e.texStorage2D(i.TEXTURE_CUBE_MAP,Tt,rt,dt.width,dt.height)}for(let dt=0;dt<6;dt++)if(w){bt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,J[dt].width,J[dt].height,ot,it,J[dt].data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,rt,J[dt].width,J[dt].height,0,ot,it,J[dt].data);for(let Jt=0;Jt<Ut.length;Jt++){let Cn=Ut[Jt].image[dt].image;bt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt+1,0,0,Cn.width,Cn.height,ot,it,Cn.data):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt+1,rt,Cn.width,Cn.height,0,ot,it,Cn.data)}}else{bt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,0,0,ot,it,J[dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,0,rt,ot,it,J[dt]);for(let Jt=0;Jt<Ut.length;Jt++){let pe=Ut[Jt];bt?nt&&e.texSubImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt+1,0,0,ot,it,pe.image[dt]):e.texImage2D(i.TEXTURE_CUBE_MAP_POSITIVE_X+dt,Jt+1,rt,ot,it,pe.image[dt])}}}R(x)&&x.mipmapsAutoUpdate===!0&&T(i.TEXTURE_CUBE_MAP),st.__version=K.version,x.onUpdate&&x.onUpdate(x)}b.__version=x.version}function se(b,x,U,tt,K,st){let ct=r.convert(U.format,U.colorSpace),X=r.convert(U.type),Y=A(U.internalFormat,ct,X,U.normalized,U.colorSpace),at=n.get(x),w=n.get(U);if(w.__renderTarget=x,!at.__hasExternalTextures){let J=Math.max(1,x.width>>st),V=Math.max(1,x.height>>st);K===i.TEXTURE_3D||K===i.TEXTURE_2D_ARRAY?e.texImage3D(K,st,Y,J,V,x.depth,0,ct,X,null):e.texImage2D(K,st,Y,J,V,0,ct,X,null)}e.bindFramebuffer(i.FRAMEBUFFER,b),ut(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,tt,K,w.__webglTexture,0,ne(x)):(K===i.TEXTURE_2D||K>=i.TEXTURE_CUBE_MAP_POSITIVE_X&&K<=i.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&i.framebufferTexture2D(i.FRAMEBUFFER,tt,K,w.__webglTexture,st),e.bindFramebuffer(i.FRAMEBUFFER,null)}function on(b,x,U){if(i.bindRenderbuffer(i.RENDERBUFFER,b),x.depthBuffer){let tt=x.depthTexture,K=tt&&tt.isDepthTexture?tt.type:null,st=g(x.stencilBuffer,K),ct=x.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;ut(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ne(x),st,x.width,x.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,ne(x),st,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,st,x.width,x.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,ct,i.RENDERBUFFER,b)}else{let tt=x.textures;for(let K=0;K<tt.length;K++){let st=tt[K],ct=r.convert(st.format,st.colorSpace),X=r.convert(st.type),Y=A(st.internalFormat,ct,X,st.normalized,st.colorSpace);ut(x)?o.renderbufferStorageMultisampleEXT(i.RENDERBUFFER,ne(x),Y,x.width,x.height):U?i.renderbufferStorageMultisample(i.RENDERBUFFER,ne(x),Y,x.width,x.height):i.renderbufferStorage(i.RENDERBUFFER,Y,x.width,x.height)}}i.bindRenderbuffer(i.RENDERBUFFER,null)}function fe(b,x,U){let tt=x.isWebGLCubeRenderTarget===!0;if(e.bindFramebuffer(i.FRAMEBUFFER,b),!(x.depthTexture&&x.depthTexture.isDepthTexture))throw new Error("THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.");let K=n.get(x.depthTexture);K.__renderTarget=x;let st=tt?x.depthTexture.image[0]:x.depthTexture.image;(!K.__webglTexture||st.width!==x.width||st.height!==x.height)&&(st.width=x.width,st.height=x.height,x.depthTexture.needsUpdate=!0),tt?mt(x.depthTexture,0):pt(x.depthTexture,0);let ct=K.__webglTexture,X=ne(x),Y=tt?i.TEXTURE_CUBE_MAP_POSITIVE_X+U:i.TEXTURE_2D,at=x.depthTexture.format===wn?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;if(x.depthTexture.format===Tn)ut(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,Y,ct,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,at,Y,ct,0);else if(x.depthTexture.format===wn)ut(x)?o.framebufferTexture2DMultisampleEXT(i.FRAMEBUFFER,at,Y,ct,0,X):i.framebufferTexture2D(i.FRAMEBUFFER,at,Y,ct,0);else throw new Error("THREE.WebGLTextures: Unknown depthTexture format.")}function Ve(b){let x=n.get(b),U=b.isWebGLCubeRenderTarget===!0;if(x.__boundDepthTexture!==b.depthTexture){let tt=b.depthTexture;if(x.__depthDisposeCallback&&x.__depthDisposeCallback(),tt){let K=()=>{delete x.__boundDepthTexture,delete x.__depthDisposeCallback,tt.removeEventListener("dispose",K)};tt.addEventListener("dispose",K),x.__depthDisposeCallback=K}x.__boundDepthTexture=tt}if(b.depthTexture&&!x.__autoAllocateDepthBuffer)if(U)for(let tt=0;tt<6;tt++)fe(x.__webglFramebuffer[tt],b,tt);else b.texture.mipmaps.length>0?fe(x.__webglFramebuffer[0],b,0):fe(x.__webglFramebuffer,b,0);else if(U){x.__webglDepthbuffer=[];for(let tt=0;tt<6;tt++)if(e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[tt]),x.__webglDepthbuffer[tt]===void 0)x.__webglDepthbuffer[tt]=i.createRenderbuffer(),on(x.__webglDepthbuffer[tt],b,!1);else{let K=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=x.__webglDepthbuffer[tt];i.bindRenderbuffer(i.RENDERBUFFER,st),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,st)}}else if(b.texture.mipmaps.length>0?e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer[0]):e.bindFramebuffer(i.FRAMEBUFFER,x.__webglFramebuffer),x.__webglDepthbuffer===void 0)x.__webglDepthbuffer=i.createRenderbuffer(),on(x.__webglDepthbuffer,b,!1);else{let K=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,st=x.__webglDepthbuffer;i.bindRenderbuffer(i.RENDERBUFFER,st),i.framebufferRenderbuffer(i.FRAMEBUFFER,K,i.RENDERBUFFER,st)}e.bindFramebuffer(i.FRAMEBUFFER,null)}function He(b,x,U){let tt=n.get(b);x!==void 0&&se(tt.__webglFramebuffer,b,b.texture,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,0),U!==void 0&&Ve(b)}function We(b){let x=b.texture,U=n.get(b),tt=n.get(x);b.addEventListener("dispose",k),B(b);let K=b.textures,st=b.isWebGLCubeRenderTarget===!0,ct=K.length>1;if(ct||(tt.__webglTexture===void 0&&(tt.__webglTexture=i.createTexture()),tt.__version=x.version,a.memory.textures++),st){U.__webglFramebuffer=[];for(let X=0;X<6;X++)if(x.mipmaps.length>0){U.__webglFramebuffer[X]=[];for(let Y=0;Y<x.mipmaps.length;Y++)U.__webglFramebuffer[X][Y]=i.createFramebuffer()}else U.__webglFramebuffer[X]=i.createFramebuffer()}else{if(x.mipmaps.length>0){U.__webglFramebuffer=[];for(let X=0;X<x.mipmaps.length;X++)U.__webglFramebuffer[X]=i.createFramebuffer()}else U.__webglFramebuffer=i.createFramebuffer();if(ct)for(let X=0,Y=K.length;X<Y;X++){let at=n.get(K[X]);at.__webglTexture===void 0&&(at.__webglTexture=i.createTexture(),a.memory.textures++)}if(b.samples>0&&ut(b)===!1){U.__webglMultisampledFramebuffer=i.createFramebuffer(),U.__webglColorRenderbuffer=[],e.bindFramebuffer(i.FRAMEBUFFER,U.__webglMultisampledFramebuffer);for(let X=0;X<K.length;X++){let Y=K[X];U.__webglColorRenderbuffer[X]=i.createRenderbuffer(),i.bindRenderbuffer(i.RENDERBUFFER,U.__webglColorRenderbuffer[X]);let at=r.convert(Y.format,Y.colorSpace),w=r.convert(Y.type),J=A(Y.internalFormat,at,w,Y.normalized,Y.colorSpace,b.isXRRenderTarget===!0),V=ne(b);i.renderbufferStorageMultisample(i.RENDERBUFFER,V,J,b.width,b.height),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+X,i.RENDERBUFFER,U.__webglColorRenderbuffer[X])}i.bindRenderbuffer(i.RENDERBUFFER,null),b.depthBuffer&&(U.__webglDepthRenderbuffer=i.createRenderbuffer(),on(U.__webglDepthRenderbuffer,b,!0)),e.bindFramebuffer(i.FRAMEBUFFER,null)}}if(st){e.bindTexture(i.TEXTURE_CUBE_MAP,tt.__webglTexture),Zt(i.TEXTURE_CUBE_MAP,x);for(let X=0;X<6;X++)if(x.mipmaps.length>0)for(let Y=0;Y<x.mipmaps.length;Y++)se(U.__webglFramebuffer[X][Y],b,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,Y);else se(U.__webglFramebuffer[X],b,x,i.COLOR_ATTACHMENT0,i.TEXTURE_CUBE_MAP_POSITIVE_X+X,0);R(x)?T(i.TEXTURE_CUBE_MAP):x.mipmaps.length>0&&i.texParameteri(i.TEXTURE_CUBE_MAP,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}else if(ct){for(let X=0,Y=K.length;X<Y;X++){let at=K[X],w=n.get(at),J=i.TEXTURE_2D;(b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(J=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(J,w.__webglTexture),Zt(J,at),se(U.__webglFramebuffer,b,at,i.COLOR_ATTACHMENT0+X,J,0),R(at)&&T(J)}e.unbindTexture()}else{let X=i.TEXTURE_2D;if((b.isWebGL3DRenderTarget||b.isWebGLArrayRenderTarget)&&(X=b.isWebGL3DRenderTarget?i.TEXTURE_3D:i.TEXTURE_2D_ARRAY),e.bindTexture(X,tt.__webglTexture),Zt(X,x),x.mipmaps.length>0)for(let Y=0;Y<x.mipmaps.length;Y++)se(U.__webglFramebuffer[Y],b,x,i.COLOR_ATTACHMENT0,X,Y);else se(U.__webglFramebuffer,b,x,i.COLOR_ATTACHMENT0,X,0);R(x)?T(X):x.mipmaps.length>0&&i.texParameteri(X,i.TEXTURE_MAX_LEVEL,x.mipmaps.length-1),e.unbindTexture()}b.depthBuffer&&Ve(b)}function L(b){let x=b.textures;for(let U=0,tt=x.length;U<tt;U++){let K=x[U];if(R(K)&&K.mipmapsAutoUpdate===!0){let st=E(b),ct=n.get(K).__webglTexture;e.bindTexture(st,ct),T(st),e.unbindTexture()}}}let Xe=[];function ee(b){if(b.samples>0){if(ut(b)===!1){let x=b.textures,U=b.width,tt=b.height,K=i.COLOR_BUFFER_BIT,st=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT,ct=n.get(b),X=x.length>1;if(X)for(let at=0;at<x.length;at++)e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,null),e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,null,0);e.bindFramebuffer(i.READ_FRAMEBUFFER,ct.__webglMultisampledFramebuffer),b.texture.mipmaps.length>0?e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ct.__webglFramebuffer[0]):e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ct.__webglFramebuffer);for(let at=0;at<x.length;at++){if(b.resolveDepthBuffer&&(b.depthBuffer&&(K|=i.DEPTH_BUFFER_BIT),b.stencilBuffer&&b.resolveStencilBuffer&&(K|=i.STENCIL_BUFFER_BIT)),X){i.framebufferRenderbuffer(i.READ_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.RENDERBUFFER,ct.__webglColorRenderbuffer[at]);let w=n.get(x[at]).__webglTexture;i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0,i.TEXTURE_2D,w,0)}i.blitFramebuffer(0,0,U,tt,0,0,U,tt,K,i.NEAREST),c===!0&&(Xe.length=0,Xe.push(i.COLOR_ATTACHMENT0+at),b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&Xe.push(st),i.invalidateFramebuffer(i.READ_FRAMEBUFFER,Xe))}if(e.bindFramebuffer(i.READ_FRAMEBUFFER,null),e.bindFramebuffer(i.DRAW_FRAMEBUFFER,null),X)for(let at=0;at<x.length;at++){e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglMultisampledFramebuffer),i.framebufferRenderbuffer(i.FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.RENDERBUFFER,ct.__webglColorRenderbuffer[at]);let w=n.get(x[at]).__webglTexture;e.bindFramebuffer(i.FRAMEBUFFER,ct.__webglFramebuffer),i.framebufferTexture2D(i.DRAW_FRAMEBUFFER,i.COLOR_ATTACHMENT0+at,i.TEXTURE_2D,w,0)}e.bindFramebuffer(i.DRAW_FRAMEBUFFER,ct.__webglMultisampledFramebuffer)}else if(b.depthBuffer&&b.storeMultisampledDepthBuffer===!1&&c){let x=b.stencilBuffer?i.DEPTH_STENCIL_ATTACHMENT:i.DEPTH_ATTACHMENT;i.invalidateFramebuffer(i.DRAW_FRAMEBUFFER,[x])}}}function ne(b){return Math.min(s.maxSamples,b.samples)}function ut(b){let x=n.get(b);return b.samples>0&&t.has("WEBGL_multisampled_render_to_texture")===!0&&x.__useRenderToTexture!==!1}function he(b){let x=a.render.frame;h.get(b)!==x&&(h.set(b,x),b.update())}function Et(b,x){let U=b.colorSpace,tt=b.format,K=b.type;return b.isCompressedTexture===!0||b.isVideoTexture===!0||U!==Wi&&U!==Rn&&(Wt.getTransfer(U)===Yt?(tt!==Ge||K!==Ce)&&wt("WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType."):Ct("WebGLTextures: Unsupported texture color space:",U)),x}function Pt(b){return typeof HTMLImageElement<"u"&&b instanceof HTMLImageElement?(l.width=b.naturalWidth||b.width,l.height=b.naturalHeight||b.height):typeof VideoFrame<"u"&&b instanceof VideoFrame?(l.width=b.displayWidth,l.height=b.displayHeight):(l.width=b.width,l.height=b.height),l}this.allocateTextureUnit=Lt,this.resetTextureUnits=Q,this.getTextureUnits=j,this.setTextureUnits=St,this.setTexture2D=pt,this.setTexture2DArray=xt,this.setTexture3D=At,this.setTextureCube=mt,this.rebindTextures=He,this.setupRenderTarget=We,this.updateRenderTargetMipmap=L,this.updateMultisampleRenderTarget=ee,this.setupDepthRenderbuffer=Ve,this.setupFrameBufferTexture=se,this.useMultisampledRTT=ut,this.dispose=W}function Tm(i,t){function e(n,s=Rn){let r,a=Wt.getTransfer(s);if(n===Ce)return i.UNSIGNED_BYTE;if(n===Nr)return i.UNSIGNED_SHORT_4_4_4_4;if(n===Ur)return i.UNSIGNED_SHORT_5_5_5_1;if(n===So)return i.UNSIGNED_INT_5_9_9_9_REV;if(n===Mo)return i.UNSIGNED_INT_10F_11F_11F_REV;if(n===vo)return i.BYTE;if(n===yo)return i.SHORT;if(n===Ni)return i.UNSIGNED_SHORT;if(n===Dr)return i.INT;if(n===ze)return i.UNSIGNED_INT;if(n===an)return i.FLOAT;if(n===ke)return i.HALF_FLOAT;if(n===bo)return i.ALPHA;if(n===To)return i.RGB;if(n===Ge)return i.RGBA;if(n===Tn)return i.DEPTH_COMPONENT;if(n===wn)return i.DEPTH_STENCIL;if(n===Ao)return i.RED;if(n===Fr)return i.RED_INTEGER;if(n===Wn)return i.RG;if(n===Or)return i.RG_INTEGER;if(n===Br)return i.RGBA_INTEGER;if(n===_s||n===xs||n===vs||n===ys)if(a===Yt)if(r=t.get("WEBGL_compressed_texture_s3tc_srgb"),r!==null){if(n===_s)return r.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===xs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===vs)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===ys)return r.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null;else if(r=t.get("WEBGL_compressed_texture_s3tc"),r!==null){if(n===_s)return r.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===xs)return r.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===vs)return r.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===ys)return r.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null;if(n===zr||n===kr||n===Gr||n===Vr)if(r=t.get("WEBGL_compressed_texture_pvrtc"),r!==null){if(n===zr)return r.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===kr)return r.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===Gr)return r.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===Vr)return r.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null;if(n===Hr||n===Wr||n===Xr||n===qr||n===Yr||n===Ss||n===Zr)if(r=t.get("WEBGL_compressed_texture_etc"),r!==null){if(n===Hr||n===Wr)return a===Yt?r.COMPRESSED_SRGB8_ETC2:r.COMPRESSED_RGB8_ETC2;if(n===Xr)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:r.COMPRESSED_RGBA8_ETC2_EAC;if(n===qr)return r.COMPRESSED_R11_EAC;if(n===Yr)return r.COMPRESSED_SIGNED_R11_EAC;if(n===Ss)return r.COMPRESSED_RG11_EAC;if(n===Zr)return r.COMPRESSED_SIGNED_RG11_EAC}else return null;if(n===Jr||n===$r||n===Kr||n===Qr||n===jr||n===ta||n===ea||n===na||n===ia||n===sa||n===ra||n===aa||n===oa||n===la)if(r=t.get("WEBGL_compressed_texture_astc"),r!==null){if(n===Jr)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:r.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===$r)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:r.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===Kr)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:r.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===Qr)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:r.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===jr)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:r.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===ta)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:r.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===ea)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:r.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===na)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:r.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===ia)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:r.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===sa)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:r.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===ra)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:r.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===aa)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:r.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===oa)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:r.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===la)return a===Yt?r.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:r.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null;if(n===ca||n===ha||n===ua)if(r=t.get("EXT_texture_compression_bptc"),r!==null){if(n===ca)return a===Yt?r.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:r.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===ha)return r.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===ua)return r.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null;if(n===da||n===fa||n===Ms||n===pa)if(r=t.get("EXT_texture_compression_rgtc"),r!==null){if(n===da)return r.COMPRESSED_RED_RGTC1_EXT;if(n===fa)return r.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===Ms)return r.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===pa)return r.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null;return n===ri?i.UNSIGNED_INT_24_8:i[n]!==void 0?i[n]:null}return{convert:e}}var Am=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,Em=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,Xo=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(t,e){if(this.texture===null){let n=new ss(t.texture);(t.depthNear!==e.depthNear||t.depthFar!==e.depthFar)&&(this.depthNear=t.depthNear,this.depthFar=t.depthFar),this.texture=n}}getMesh(t){if(this.texture!==null&&this.mesh===null){let e=t.cameras[0].viewport,n=new $e({vertexShader:Am,fragmentShader:Em,uniforms:{depthColor:{value:this.texture},depthWidth:{value:e.z},depthHeight:{value:e.w}}});this.mesh=new Je(new jn(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},qo=class extends un{constructor(t,e){super();let n=this,s=null,r=1,a=null,o="local-floor",c=1,l=null,h=null,p=null,u=null,d=null,_=null,y=typeof XRWebGLBinding<"u",m=new Xo,f={},S=e.getContextAttributes(),R=null,T=null,E=[],A=[],g=new zt,M=null,B=null,P=new Re;P.viewport=new ie;let D=new Re;D.viewport=new ie;let k=[P,D],q=new Cr,I=null,W=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(Z){let pt=E[Z];return pt===void 0&&(pt=new Ei,E[Z]=pt),pt.getTargetRaySpace()},this.getControllerGrip=function(Z){let pt=E[Z];return pt===void 0&&(pt=new Ei,E[Z]=pt),pt.getGripSpace()},this.getHand=function(Z){let pt=E[Z];return pt===void 0&&(pt=new Ei,E[Z]=pt),pt.getHandSpace()};function $(Z){let pt=A.indexOf(Z.inputSource);if(pt===-1)return;let xt=E[pt];xt!==void 0&&(xt.update(Z.inputSource,Z.frame,l||a),xt.dispatchEvent({type:Z.type,data:Z.inputSource}))}function G(){s.removeEventListener("select",$),s.removeEventListener("selectstart",$),s.removeEventListener("selectend",$),s.removeEventListener("squeeze",$),s.removeEventListener("squeezestart",$),s.removeEventListener("squeezeend",$),s.removeEventListener("end",G),s.removeEventListener("inputsourceschange",et);for(let Z=0;Z<E.length;Z++){let pt=A[Z];pt!==null&&(A[Z]=null,E[Z].disconnect(pt))}I=null,W=null,m.reset();for(let Z in f)delete f[Z];if(t.setRenderTarget(R),d=null,u=null,p=null,s=null,T=null,Lt.stop(),n.isPresenting=!1,t.setPixelRatio(M),t.setSize(g.width,g.height,!1),B!==null){let Z=B.camera;Z.fov=B.fov,Z.zoom=B.zoom,Z.updateProjectionMatrix(),B=null}n.dispatchEvent({type:"sessionend"})}this.setFramebufferScaleFactor=function(Z){r=Z,n.isPresenting===!0&&wt("WebXRManager: Cannot change framebuffer scale while presenting.")},this.setReferenceSpaceType=function(Z){o=Z,n.isPresenting===!0&&wt("WebXRManager: Cannot change reference space type while presenting.")},this.getReferenceSpace=function(){return l||a},this.setReferenceSpace=function(Z){l=Z},this.getBaseLayer=function(){return u!==null?u:d},this.getBinding=function(){return p===null&&y&&(p=new XRWebGLBinding(s,e)),p},this.getFrame=function(){return _},this.getSession=function(){return s},this.setSession=async function(Z){if(s=Z,s!==null){if(R=t.getRenderTarget(),s.addEventListener("select",$),s.addEventListener("selectstart",$),s.addEventListener("selectend",$),s.addEventListener("squeeze",$),s.addEventListener("squeezestart",$),s.addEventListener("squeezeend",$),s.addEventListener("end",G),s.addEventListener("inputsourceschange",et),S.xrCompatible!==!0&&await e.makeXRCompatible(),M=t.getPixelRatio(),t.getSize(g),y&&"createProjectionLayer"in XRWebGLBinding.prototype){let xt=null,At=null,mt=null;S.depth&&(mt=S.stencil?e.DEPTH24_STENCIL8:e.DEPTH_COMPONENT24,xt=S.stencil?wn:Tn,At=S.stencil?ri:ze);let Nt={colorFormat:e.RGBA8,depthFormat:mt,scaleFactor:r};p=this.getBinding(),u=p.createProjectionLayer(Nt),s.updateRenderState({layers:[u]}),t.setPixelRatio(1),t.setSize(u.textureWidth,u.textureHeight,!1),T=new Ne(u.textureWidth,u.textureHeight,{format:Ge,type:Ce,depthTexture:new sn(u.textureWidth,u.textureHeight,At,void 0,void 0,void 0,void 0,void 0,void 0,xt),stencilBuffer:S.stencil,colorSpace:t.outputColorSpace,samples:S.antialias?4:0,resolveDepthBuffer:u.ignoreDepthValues===!1,resolveStencilBuffer:u.ignoreDepthValues===!1,storeMultisampledDepthBuffer:u.ignoreDepthValues===!1,storeMultisampledStencilBuffer:u.ignoreDepthValues===!1})}else{let xt={antialias:S.antialias,alpha:!0,depth:S.depth,stencil:S.stencil,framebufferScaleFactor:r};d=new XRWebGLLayer(s,e,xt),s.updateRenderState({baseLayer:d}),t.setPixelRatio(1),t.setSize(d.framebufferWidth,d.framebufferHeight,!1),T=new Ne(d.framebufferWidth,d.framebufferHeight,{format:Ge,type:Ce,colorSpace:t.outputColorSpace,stencilBuffer:S.stencil,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}T.isXRRenderTarget=!0,this.setFoveation(c),l=null,a=await s.requestReferenceSpace(o),Lt.setContext(s),Lt.start(),n.isPresenting=!0,n.dispatchEvent({type:"sessionstart"})}},this.getEnvironmentBlendMode=function(){if(s!==null)return s.environmentBlendMode},this.getDepthTexture=function(){return m.getDepthTexture()};function et(Z){for(let pt=0;pt<Z.removed.length;pt++){let xt=Z.removed[pt],At=A.indexOf(xt);At>=0&&(A[At]=null,E[At].disconnect(xt))}for(let pt=0;pt<Z.added.length;pt++){let xt=Z.added[pt],At=A.indexOf(xt);if(At===-1){for(let Nt=0;Nt<E.length;Nt++)if(Nt>=A.length){A.push(xt),At=Nt;break}else if(A[Nt]===null){A[Nt]=xt,At=Nt;break}if(At===-1)break}let mt=E[At];mt&&mt.connect(xt)}}function H(Z,pt){pt===null?Z.matrixWorld.copy(Z.matrix):Z.matrixWorld.multiplyMatrices(pt.matrixWorld,Z.matrix),Z.matrixWorldInverse.copy(Z.matrixWorld).invert()}this.updateCamera=function(Z){if(s===null)return;let pt=Z.near,xt=Z.far;m.texture!==null&&(m.depthNear>0&&(pt=m.depthNear),m.depthFar>0&&(xt=m.depthFar)),q.near=D.near=P.near=pt,q.far=D.far=P.far=xt,(I!==q.near||W!==q.far)&&(s.updateRenderState({depthNear:q.near,depthFar:q.far}),I=q.near,W=q.far),q.layers.mask=Z.layers.mask|6,P.layers.mask=q.layers.mask&-5,D.layers.mask=q.layers.mask&-3;let At=Z.parent,mt=q.cameras;H(q,At);for(let Nt=0;Nt<mt.length;Nt++)H(mt[Nt],At);q.projectionMatrix.copy(P.projectionMatrix),q.projectionMatrixInverse.copy(P.projectionMatrixInverse),B===null&&Z.isPerspectiveCamera&&(B={camera:Z,fov:Z.fov,zoom:Z.zoom}),Q(Z,q,At)};function Q(Z,pt,xt){xt===null?Z.matrix.copy(pt.matrixWorld):(Z.matrix.copy(xt.matrixWorld),Z.matrix.invert(),Z.matrix.multiply(pt.matrixWorld)),Z.matrix.decompose(Z.position,Z.quaternion,Z.scale),Z.updateMatrixWorld(!0),Z.projectionMatrix.copy(pt.projectionMatrix),Z.projectionMatrixInverse.copy(pt.projectionMatrixInverse),Z.isPerspectiveCamera&&(Z.fov=cr*2*Math.atan(1/Z.projectionMatrix.elements[5]),Z.zoom=1)}this.getCamera=function(){return q},this.getFoveation=function(){if(!(u===null&&d===null))return c},this.setFoveation=function(Z){c=Z,u!==null&&(u.fixedFoveation=Z),d!==null&&d.fixedFoveation!==void 0&&(d.fixedFoveation=Z)},this.hasDepthSensing=function(){return m.texture!==null},this.getDepthSensingMesh=function(){return m.getMesh(q)},this.getCameraTexture=function(Z){return f[Z]};let j=null;function St(Z,pt){if(h=pt.getViewerPose(l||a),_=pt,h!==null){let xt=h.views;d!==null&&(t.setRenderTargetFramebuffer(T,d.framebuffer),t.setRenderTarget(T));let At=!1;xt.length!==q.cameras.length&&(q.cameras.length=0,At=!0);for(let Rt=0;Rt<xt.length;Rt++){let Zt=xt[Rt],Kt=null;if(d!==null)Kt=d.getViewport(Zt);else{let xe=p.getViewSubImage(u,Zt);Kt=xe.viewport,Rt===0&&(t.setRenderTargetTextures(T,xe.colorTexture,xe.depthStencilTexture),t.setRenderTarget(T))}let Gt=k[Rt];Gt===void 0&&(Gt=new Re,Gt.layers.enable(Rt),Gt.viewport=new ie,k[Rt]=Gt),Gt.matrix.fromArray(Zt.transform.matrix),Gt.matrix.decompose(Gt.position,Gt.quaternion,Gt.scale),Gt.projectionMatrix.fromArray(Zt.projectionMatrix),Gt.projectionMatrixInverse.copy(Gt.projectionMatrix).invert(),Gt.viewport.set(Kt.x,Kt.y,Kt.width,Kt.height),Rt===0&&(q.matrix.copy(Gt.matrix),q.matrix.decompose(q.position,q.quaternion,q.scale)),At===!0&&q.cameras.push(Gt)}let mt=s.enabledFeatures;if(mt&&mt.includes("depth-sensing")&&s.depthUsage=="gpu-optimized"&&y){p=n.getBinding();let Rt=p.getDepthInformation(xt[0]);Rt&&Rt.isValid&&Rt.texture&&m.init(Rt,s.renderState)}if(mt&&mt.includes("camera-access")&&y){t.state.unbindTexture(),p=n.getBinding();for(let Rt=0;Rt<xt.length;Rt++){let Zt=xt[Rt].camera;if(Zt){let Kt=f[Zt];Kt||(Kt=new ss,f[Zt]=Kt);let Gt=p.getCameraImage(Zt);Kt.sourceTexture=Gt}}}}for(let xt=0;xt<E.length;xt++){let At=A[xt],mt=E[xt];At!==null&&mt!==void 0&&mt.update(At,pt,l||a)}j&&j(Z,pt),pt.detectedPlanes&&n.dispatchEvent({type:"planesdetected",data:pt}),_=null}let Lt=new kc;Lt.setAnimationLoop(St),this.setAnimationLoop=function(Z){j=Z},this.dispose=function(){}}},wm=new $t,$c=new It;$c.set(-1,0,0,0,1,0,0,0,1);function Rm(i,t){function e(m,f){m.matrixAutoUpdate===!0&&m.updateMatrix(),f.value.copy(m.matrix)}function n(m,f){f.color.getRGB(m.fogColor.value,Do(i)),f.isFog?(m.fogNear.value=f.near,m.fogFar.value=f.far):f.isFogExp2&&(m.fogDensity.value=f.density)}function s(m,f,S,R,T){f.isNodeMaterial?f.uniformsNeedUpdate=!1:f.isMeshBasicMaterial?r(m,f):f.isMeshLambertMaterial?(r(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshToonMaterial?(r(m,f),p(m,f)):f.isMeshPhongMaterial?(r(m,f),h(m,f),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)):f.isMeshStandardMaterial?(r(m,f),u(m,f),f.isMeshPhysicalMaterial&&d(m,f,T)):f.isMeshMatcapMaterial?(r(m,f),_(m,f)):f.isMeshDepthMaterial?r(m,f):f.isMeshDistanceMaterial?(r(m,f),y(m,f)):f.isMeshNormalMaterial?r(m,f):f.isLineBasicMaterial?(a(m,f),f.isLineDashedMaterial&&o(m,f)):f.isPointsMaterial?c(m,f,S,R):f.isSpriteMaterial?l(m,f):f.isShadowMaterial?(m.color.value.copy(f.color),m.opacity.value=f.opacity):f.isShaderMaterial&&(f.uniformsNeedUpdate=!1)}function r(m,f){m.opacity.value=f.opacity,f.color&&m.diffuse.value.copy(f.color),f.emissive&&m.emissive.value.copy(f.emissive).multiplyScalar(f.emissiveIntensity),f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.bumpMap&&(m.bumpMap.value=f.bumpMap,e(f.bumpMap,m.bumpMapTransform),m.bumpScale.value=f.bumpScale,f.side===be&&(m.bumpScale.value*=-1)),f.normalMap&&(m.normalMap.value=f.normalMap,e(f.normalMap,m.normalMapTransform),m.normalScale.value.copy(f.normalScale),f.side===be&&m.normalScale.value.negate()),f.displacementMap&&(m.displacementMap.value=f.displacementMap,e(f.displacementMap,m.displacementMapTransform),m.displacementScale.value=f.displacementScale,m.displacementBias.value=f.displacementBias),f.emissiveMap&&(m.emissiveMap.value=f.emissiveMap,e(f.emissiveMap,m.emissiveMapTransform)),f.specularMap&&(m.specularMap.value=f.specularMap,e(f.specularMap,m.specularMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest);let S=t.get(f),R=S.envMap,T=S.envMapRotation;R&&(m.envMap.value=R,m.envMapRotation.value.setFromMatrix4(wm.makeRotationFromEuler(T)).transpose(),R.isCubeTexture&&R.isRenderTargetTexture===!1&&m.envMapRotation.value.premultiply($c),m.reflectivity.value=f.reflectivity,m.ior.value=f.ior,m.refractionRatio.value=f.refractionRatio),f.lightMap&&(m.lightMap.value=f.lightMap,m.lightMapIntensity.value=f.lightMapIntensity,e(f.lightMap,m.lightMapTransform)),f.aoMap&&(m.aoMap.value=f.aoMap,m.aoMapIntensity.value=f.aoMapIntensity,e(f.aoMap,m.aoMapTransform))}function a(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform))}function o(m,f){m.dashSize.value=f.dashSize,m.totalSize.value=f.dashSize+f.gapSize,m.scale.value=f.scale}function c(m,f,S,R){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.size.value=f.size*S,m.scale.value=R*.5,f.map&&(m.map.value=f.map,e(f.map,m.uvTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function l(m,f){m.diffuse.value.copy(f.color),m.opacity.value=f.opacity,m.rotation.value=f.rotation,f.map&&(m.map.value=f.map,e(f.map,m.mapTransform)),f.alphaMap&&(m.alphaMap.value=f.alphaMap,e(f.alphaMap,m.alphaMapTransform)),f.alphaTest>0&&(m.alphaTest.value=f.alphaTest)}function h(m,f){m.specular.value.copy(f.specular),m.shininess.value=Math.max(f.shininess,1e-4)}function p(m,f){f.gradientMap&&(m.gradientMap.value=f.gradientMap)}function u(m,f){m.metalness.value=f.metalness,f.metalnessMap&&(m.metalnessMap.value=f.metalnessMap,e(f.metalnessMap,m.metalnessMapTransform)),m.roughness.value=f.roughness,f.roughnessMap&&(m.roughnessMap.value=f.roughnessMap,e(f.roughnessMap,m.roughnessMapTransform)),f.envMap&&(m.envMapIntensity.value=f.envMapIntensity)}function d(m,f,S){m.ior.value=f.ior,f.diffuseRoughness>0&&(m.diffuseRoughness.value=f.diffuseRoughness,f.diffuseRoughnessMap&&(m.diffuseRoughnessMap.value=f.diffuseRoughnessMap,e(f.diffuseRoughnessMap,m.diffuseRoughnessMapTransform))),f.sheen>0&&(m.sheenColor.value.copy(f.sheenColor).multiplyScalar(f.sheen),m.sheenRoughness.value=f.sheenRoughness,f.sheenColorMap&&(m.sheenColorMap.value=f.sheenColorMap,e(f.sheenColorMap,m.sheenColorMapTransform)),f.sheenRoughnessMap&&(m.sheenRoughnessMap.value=f.sheenRoughnessMap,e(f.sheenRoughnessMap,m.sheenRoughnessMapTransform))),f.clearcoat>0&&(m.clearcoat.value=f.clearcoat,m.clearcoatRoughness.value=f.clearcoatRoughness,f.clearcoatMap&&(m.clearcoatMap.value=f.clearcoatMap,e(f.clearcoatMap,m.clearcoatMapTransform)),f.clearcoatRoughnessMap&&(m.clearcoatRoughnessMap.value=f.clearcoatRoughnessMap,e(f.clearcoatRoughnessMap,m.clearcoatRoughnessMapTransform)),f.clearcoatNormalMap&&(m.clearcoatNormalMap.value=f.clearcoatNormalMap,e(f.clearcoatNormalMap,m.clearcoatNormalMapTransform),m.clearcoatNormalScale.value.copy(f.clearcoatNormalScale),f.side===be&&m.clearcoatNormalScale.value.negate())),f.dispersion>0&&(m.dispersion.value=f.dispersion),f.retroreflectivity>0&&(m.retroreflectivity.value=f.retroreflectivity),f.iridescence>0&&(m.iridescence.value=f.iridescence,m.iridescenceIOR.value=f.iridescenceIOR,m.iridescenceThicknessMinimum.value=f.iridescenceThicknessMinimum,m.iridescenceThicknessMaximum.value=f.iridescenceThicknessMaximum,f.iridescenceMap&&(m.iridescenceMap.value=f.iridescenceMap,e(f.iridescenceMap,m.iridescenceMapTransform)),f.iridescenceThicknessMap&&(m.iridescenceThicknessMap.value=f.iridescenceThicknessMap,e(f.iridescenceThicknessMap,m.iridescenceThicknessMapTransform))),f.transmission>0&&(m.transmission.value=f.transmission,m.transmissionSamplerMap.value=S.texture,m.transmissionSamplerSize.value.set(S.width,S.height),f.transmissionMap&&(m.transmissionMap.value=f.transmissionMap,e(f.transmissionMap,m.transmissionMapTransform)),m.thickness.value=f.thickness,f.thicknessMap&&(m.thicknessMap.value=f.thicknessMap,e(f.thicknessMap,m.thicknessMapTransform)),m.attenuationDistance.value=f.attenuationDistance,m.attenuationColor.value.copy(f.attenuationColor)),f.anisotropy>0&&(m.anisotropyVector.value.set(f.anisotropy*Math.cos(f.anisotropyRotation),f.anisotropy*Math.sin(f.anisotropyRotation)),f.anisotropyMap&&(m.anisotropyMap.value=f.anisotropyMap,e(f.anisotropyMap,m.anisotropyMapTransform))),m.specularIntensity.value=f.specularIntensity,m.specularColor.value.copy(f.specularColor),f.specularColorMap&&(m.specularColorMap.value=f.specularColorMap,e(f.specularColorMap,m.specularColorMapTransform)),f.specularIntensityMap&&(m.specularIntensityMap.value=f.specularIntensityMap,e(f.specularIntensityMap,m.specularIntensityMapTransform))}function _(m,f){f.matcap&&(m.matcap.value=f.matcap)}function y(m,f){let S=t.get(f).light;m.referencePosition.value.setFromMatrixPosition(S.matrixWorld),m.nearDistance.value=S.shadow.camera.near,m.farDistance.value=S.shadow.camera.far}return{refreshFogUniforms:n,refreshMaterialUniforms:s}}function Cm(i,t,e,n){let s={},r={};function a(S,R){let T=R.program;n.uniformBlockBinding(S,T,s[S.id])}function o(S,R){let T=s[S.id];T===void 0&&(_(S),T=c(S),s[S.id]=T,S.addEventListener("dispose",m));let E=R.program;n.updateUBOMapping(S,E);let A=t.render.frame;r[S.id]!==A&&(l(S),r[S.id]=A)}function c(S){let R=i.createBuffer(),T=S.__size,E=S.usage;return i.bindBuffer(i.UNIFORM_BUFFER,R),i.bufferData(i.UNIFORM_BUFFER,T,E),i.bindBuffer(i.UNIFORM_BUFFER,null),R}function l(S){let R=s[S.id],T=S.uniforms,E=S.__cache;i.bindBuffer(i.UNIFORM_BUFFER,R);for(let A=0,g=T.length;A<g;A++){let M=T[A];if(Array.isArray(M))for(let B=0,P=M.length;B<P;B++)h(M[B],A,B,E);else h(M,A,0,E)}i.bindBuffer(i.UNIFORM_BUFFER,null)}function h(S,R,T,E){if(u(S,R,T,E)===!0){let A=S.__offset,g=S.value;if(Array.isArray(g)){let M=0;for(let B=0;B<g.length;B++){let P=g[B],D=y(P,!0);p(P,S.__data,M),M+=D.storage/Float32Array.BYTES_PER_ELEMENT}}else p(g,S.__data,0);i.bufferSubData(i.UNIFORM_BUFFER,A,S.__data)}}function p(S,R,T){typeof S=="number"||typeof S=="boolean"?R[T]=S:S.isMatrix3?(R[T]=S.elements[0],R[T+1]=S.elements[1],R[T+2]=S.elements[2],R[T+3]=0,R[T+4]=S.elements[3],R[T+5]=S.elements[4],R[T+6]=S.elements[5],R[T+7]=0,R[T+8]=S.elements[6],R[T+9]=S.elements[7],R[T+10]=S.elements[8],R[T+11]=0):ArrayBuffer.isView(S)?R.set(S.subarray(0,R.length-T),T):S.toArray(R,T)}function u(S,R,T,E){let A=S.value,g=R+"_"+T;if(Array.isArray(A)){E[g]===void 0&&(E[g]=[]);let M=E[g],B=!1;for(let P=0;P<A.length;P++)d(A[P],M,P)===!0&&(B=!0);return B}return d(A,E,g)}function d(S,R,T){if(R[T]===void 0)return typeof S=="number"||typeof S=="boolean"?R[T]=S:ArrayBuffer.isView(S)?R[T]=S.slice():R[T]=S.clone(),!0;{let E=R[T];if(typeof S=="number"||typeof S=="boolean"){if(E!==S)return R[T]=S,!0}else{if(ArrayBuffer.isView(S))return!0;if(E.equals(S)===!1)return E.copy(S),!0}}return!1}function _(S){let R=S.uniforms,T=0,E=16;for(let g=0,M=R.length;g<M;g++){let B=Array.isArray(R[g])?R[g]:[R[g]];for(let P=0,D=B.length;P<D;P++){let k=B[P],q=Array.isArray(k.value)?k.value:[k.value],I=Array.isArray(R[g])||Array.isArray(k.value),W=T;for(let G=0,et=q.length;G<et;G++){let H=q[G],Q=y(H,I),j=T%E,St=j%Q.boundary,Lt=j+St;T+=St,Lt!==0&&E-Lt<Q.storage&&(T+=E-Lt),G===0&&(W=T),T+=Q.storage}let $=k.type==="int"?Int32Array:k.type==="uint"?Uint32Array:Float32Array;k.__data=new $((T-W)/Float32Array.BYTES_PER_ELEMENT),k.__offset=W}}let A=T%E;return A>0&&(T+=E-A),S.__size=T,S.__cache={},this}function y(S,R){let T={boundary:0,storage:0};return typeof S=="number"||typeof S=="boolean"?(T.boundary=4,T.storage=4):S.isVector2?(T.boundary=8,T.storage=8):S.isVector3||S.isColor?(T.boundary=16,T.storage=12):S.isVector4?(T.boundary=16,T.storage=16):S.isMatrix3?(T.boundary=16,T.storage=48):S.isMatrix4?(T.boundary=16,T.storage=64):S.isTexture?wt("WebGLRenderer: Texture samplers can not be part of an uniforms group."):ArrayBuffer.isView(S)?(T.boundary=16,T.storage=S.byteLength):wt("WebGLRenderer: Unsupported uniform value type.",S),R===!0&&(T.boundary=16,T.storage=Math.ceil(T.storage/16)*16),T}function m(S){let R=S.target;R.removeEventListener("dispose",m),i.deleteBuffer(s[R.id]),delete s[R.id],delete r[R.id]}function f(){for(let S in s)i.deleteBuffer(s[S]);s={},r={}}return{bind:a,update:o,dispose:f}}var Im=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),pn=null;function Pm(){return pn===null&&(pn=new wi(Im,16,16,Wn,ke),pn.name="DFG_LUT",pn.minFilter=Se,pn.magFilter=Se,pn.wrapS=cn,pn.wrapT=cn,pn.generateMipmaps=!1,pn.needsUpdate=!0),pn}var va=class{constructor(t={}){let{canvas:e=hc(),context:n=null,depth:s=!0,stencil:r=!1,alpha:a=!1,antialias:o=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:l=!1,powerPreference:h="default",failIfMajorPerformanceCaveat:p=!1,reversedDepthBuffer:u=!1,outputBufferType:d=Ce}=t;this.isWebGLRenderer=!0;let _;if(n!==null){if(typeof WebGLRenderingContext<"u"&&n instanceof WebGLRenderingContext)throw new Error("THREE.WebGLRenderer: WebGL 1 is not supported since r163.");_=n.getContextAttributes().alpha}else _=a;let y=d,m=new Set([Br,Or,Fr]),f=new Set([Ce,ze,Ni,ri,Nr,Ur]),S=new Uint32Array(4),R=new Int32Array(4),T={textures:[],min:[],max:[],resolution:[]},E=null,A=null,g=[],M=[],B=null;this.domElement=e,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=fn,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let P=this,D=!1,k=null,q=null,I=null,W=null;this._outputColorSpace=Le;let $=0,G=0,et=null,H=-1,Q=null,j=new ie,St=new ie,Lt=null,Z=new Ft(0),pt=0,xt=e.width,At=e.height,mt=1,Nt=null,ae=null,Rt=new ie(0,0,xt,At),Zt=new ie(0,0,xt,At),Kt=!1,Gt=new Bn,xe=new pr,ce=!1,Ue=!1,se=new $t,on=new O,fe=new ie,Ve={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},He=!1;function We(){return et===null?mt:1}let L=n;function Xe(v,C){return e.getContext(v,C)}let ee,ne,ut,he,Et,Pt,b,x,U,tt,K,st,ct,X,Y,at,w,J,V,ot,it,rt,bt;try{let v={alpha:!0,depth:s,stencil:r,antialias:o,premultipliedAlpha:c,preserveDrawingBuffer:l,powerPreference:h,failIfMajorPerformanceCaveat:p};if("setAttribute"in e&&e.setAttribute("data-engine",`three.js r${"187"}`),e.addEventListener("webglcontextlost",Tt,!1),e.addEventListener("webglcontextrestored",Ut,!1),e.addEventListener("webglcontextcreationerror",dt,!1),L===null){let C="webgl2";if(L=Xe(C,v),L===null)throw Xe(C)?new Error("THREE.WebGLRenderer: Error creating WebGL context with your selected attributes."):new Error("THREE.WebGLRenderer: Error creating WebGL context.")}Ot()}catch(v){throw e.removeEventListener("webglcontextlost",Tt,!1),e.removeEventListener("webglcontextrestored",Ut,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),Ct("WebGLRenderer: "+v.message),v}function Ot(){ee=new Vf(L),ee.init(),it=new Tm(L,ee),ne=new Pf(L,ee,t,it),ut=new Mm(L,ee),ne.reversedDepthBuffer&&u&&ut.buffers.depth.setReversed(!0),q=L.createFramebuffer(),I=L.createFramebuffer(),W=L.createFramebuffer(),he=new Xf(L),Et=new lm,Pt=new bm(L,ee,ut,Et,ne,it,he),b=new Gf(P),x=new qh(L),rt=new Cf(L,x),U=new Hf(L,x,he,rt),tt=new Yf(L,U,x,rt,he),J=new qf(L,ne,Pt),Y=new Lf(Et),K=new om(P,b,ee,ne,rt,Y),st=new Rm(P,Et),ct=new hm,X=new gm(ee),w=new Rf(P,b,ut,tt,_,c),at=new Sm(P,tt,ne),bt=new Cm(L,he,ne,ut),V=new If(L,ee,he),ot=new Wf(L,ee,he),he.programs=K.programs,P.capabilities=ne,P.extensions=ee,P.properties=Et,P.renderLists=ct,P.shadowMap=at,P.state=ut,P.info=he}y!==Ce&&(B=new Jf(y,e.width,e.height,o,s,r));let nt=new qo(P,L);this.xr=nt,this.getContext=function(){return L},this.getContextAttributes=function(){return L.getContextAttributes()},this.forceContextLoss=function(){let v=ee.get("WEBGL_lose_context");v&&v.loseContext()},this.forceContextRestore=function(){let v=ee.get("WEBGL_lose_context");v&&v.restoreContext()},this.getPixelRatio=function(){return mt},this.setPixelRatio=function(v){v!==void 0&&(mt=v,this.setSize(xt,At,!1))},this.getSize=function(v){return v.set(xt,At)},this.setSize=function(v,C,z=!0){if(nt.isPresenting){wt("WebGLRenderer: Can't change size while VR device is presenting.");return}xt=v,At=C,e.width=Math.floor(v*mt),e.height=Math.floor(C*mt),z===!0&&(e.style.width=v+"px",e.style.height=C+"px"),B!==null&&B.setSize(e.width,e.height),this.setViewport(0,0,v,C)},this.getDrawingBufferSize=function(v){return v.set(xt*mt,At*mt).floor()},this.setDrawingBufferSize=function(v,C,z){xt=v,At=C,mt=z,e.width=Math.floor(v*z),e.height=Math.floor(C*z),this.setViewport(0,0,v,C)},this.setEffects=function(v){if(y===Ce){Ct("WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.");return}if(v){for(let C=0;C<v.length;C++)if(v[C].isOutputPass===!0){wt("WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.");break}}B.setEffects(v||[])},this.getCurrentViewport=function(v){return v.copy(j)},this.getViewport=function(v){return v.copy(Rt)},this.setViewport=function(v,C,z,N){v.isVector4?Rt.set(v.x,v.y,v.z,v.w):Rt.set(v,C,z,N),ut.viewport(j.copy(Rt).multiplyScalar(We()).round())},this.getScissor=function(v){return v.copy(Zt)},this.setScissor=function(v,C,z,N){v.isVector4?Zt.set(v.x,v.y,v.z,v.w):Zt.set(v,C,z,N),ut.scissor(St.copy(Zt).multiplyScalar(We()).round())},this.getScissorTest=function(){return Kt},this.setScissorTest=function(v){ut.setScissorTest(Kt=v)},this.setOpaqueSort=function(v){Nt=v},this.setTransparentSort=function(v){ae=v},this.getClearColor=function(v){return v.copy(w.getClearColor())},this.setClearColor=function(){w.setClearColor(...arguments)},this.getClearAlpha=function(){return w.getClearAlpha()},this.setClearAlpha=function(){w.setClearAlpha(...arguments)},this.clear=function(v=!0,C=!0,z=!0){let N=0;if(v){let F=!1;if(et!==null){let ht=et.texture.format;F=m.has(ht)}if(F){let ht=et.texture.type,_t=f.has(ht),lt=w.getClearColor(),gt=w.getClearAlpha(),Mt=lt.r,Dt=lt.g,Vt=lt.b;_t?(S[0]=Mt,S[1]=Dt,S[2]=Vt,S[3]=gt,L.clearBufferuiv(L.COLOR,0,S)):(R[0]=Mt,R[1]=Dt,R[2]=Vt,R[3]=gt,L.clearBufferiv(L.COLOR,0,R))}else N|=L.COLOR_BUFFER_BIT}C&&(N|=L.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),z&&(N|=L.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(4294967295)),N!==0&&L.clear(N)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(v){v.setRenderer(this),k=v},this.dispose=function(){e.removeEventListener("webglcontextlost",Tt,!1),e.removeEventListener("webglcontextrestored",Ut,!1),e.removeEventListener("webglcontextcreationerror",dt,!1),w.dispose(),ct.dispose(),X.dispose(),Pt.dispose(),Et.dispose(),b.dispose(),tt.dispose(),U.dispose(),rt.dispose(),bt.dispose(),K.dispose(),nt.dispose(),nt.removeEventListener("sessionstart",Zo),nt.removeEventListener("sessionend",Jo),Xn.stop()};function Tt(v){v.preventDefault(),Io("WebGLRenderer: Context Lost."),D=!0}function Ut(){Io("WebGLRenderer: Context Restored."),D=!1;let v=he.autoReset,C=at.enabled,z=at.autoUpdate,N=at.needsUpdate,F=at.type;Ot(),he.autoReset=v,at.enabled=C,at.autoUpdate=z,at.needsUpdate=N,at.type=F}function dt(v){Ct("WebGLRenderer: A WebGL context could not be created. Reason: ",v.statusMessage)}function Jt(v){let C=v.target;C.removeEventListener("dispose",Jt),pe(C)}function pe(v){Cn(v),Et.remove(v)}function Cn(v){let C=Et.get(v).programs;C!==void 0&&(C.forEach(function(z){K.releaseProgram(z)}),v.isShaderMaterial&&K.releaseShaderCache(v))}this.renderBufferDirect=function(v,C,z,N,F,ht){C===null&&(C=Ve);let _t=F.isMesh&&F.matrixWorld.determinantAffine()<0,lt=jc(v,C,z,N,F);ut.setMaterial(N,_t);let gt=z.index,Mt=1;if(N.wireframe===!0){if(gt=U.getWireframeAttribute(z),gt===void 0)return;Mt=2}let Dt=z.drawRange,Vt=z.attributes.position,vt=Dt.start*Mt,Ht=(Dt.start+Dt.count)*Mt;ht!==null&&(vt=Math.max(vt,ht.start*Mt),Ht=Math.min(Ht,(ht.start+ht.count)*Mt)),gt!==null?(vt=Math.max(vt,0),Ht=Math.min(Ht,gt.count)):Vt!=null&&(vt=Math.max(vt,0),Ht=Math.min(Ht,Vt.count));let oe=Ht-vt;if(oe<0||oe===1/0)return;rt.setup(F,N,lt,z,gt);let jt,Qt=V;if(gt!==null&&(jt=x.get(gt),Qt=ot,Qt.setIndex(jt)),F.isMesh)N.wireframe===!0?(ut.setLineWidth(N.wireframeLinewidth*We()),Qt.setMode(L.LINES)):Qt.setMode(L.TRIANGLES);else if(F.isLine){let Te=N.linewidth;Te===void 0&&(Te=1),ut.setLineWidth(Te*We()),F.isLineSegments?Qt.setMode(L.LINES):F.isLineLoop?Qt.setMode(L.LINE_LOOP):Qt.setMode(L.LINE_STRIP)}else F.isPoints?Qt.setMode(L.POINTS):F.isSprite&&Qt.setMode(L.TRIANGLES);if(F.isBatchedMesh)if(ee.get("WEBGL_multi_draw"))Qt.renderMultiDraw(F._multiDrawStarts,F._multiDrawCounts,F._multiDrawCount);else{let Te=F._multiDrawStarts,yt=F._multiDrawCounts,Pe=F._multiDrawCount,qt=gt?x.get(gt).bytesPerElement:1,qn=Et.get(N).currentProgram.getUniforms();for(let Ae=0;Ae<Pe;Ae++)qn.setValue(L,"_gl_DrawID",Ae),Qt.render(Te[Ae]/qt,yt[Ae])}else if(F.isInstancedMesh)Qt.renderInstances(vt,oe,F.count);else if(z.isInstancedBufferGeometry){let Te=z._maxInstanceCount!==void 0?z._maxInstanceCount:1/0,yt=Math.min(z.instanceCount,Te);Qt.renderInstances(vt,oe,yt)}else Qt.render(vt,oe)};function Yo(v,C,z,N){k!==null&&v.isNodeMaterial&&k.setObject(N,v),ce===!0&&Y.setState(v,z,!1),v.transparent===!0&&v.side===Ke&&v.forceSinglePass===!1?(v.side=be,v.needsUpdate=!0,Oi(v,C,N),v.side=Vn,v.needsUpdate=!0,Oi(v,C,N),v.side=Ke):Oi(v,C,N)}this.compile=function(v,C,z=null){z===null&&(z=v),k!==null&&k.renderStart(v,C,z),A=X.get(z),A.init(C),M.push(A),z.traverseVisible(function(F){F.isLight&&F.layers.test(C.layers)&&(A.pushLight(F),F.castShadow&&A.pushShadow(F))}),v!==z&&v.traverseVisible(function(F){F.isLight&&F.layers.test(C.layers)&&(A.pushLight(F),F.castShadow&&A.pushShadow(F))}),A.setupLights(),k!==null&&k.updateLights(A.state.lightsArray),Ue=this.localClippingEnabled,ce=Y.init(this.clippingPlanes,Ue),ce===!0&&Y.setGlobalState(this.clippingPlanes,C),k!==null&&at.render(A.state.shadowsArray,z,C);let N=new Set;return v.traverse(function(F){if(!(F.isMesh||F.isPoints||F.isLine||F.isSprite))return;let ht=F.material;if(ht)if(Array.isArray(ht))for(let _t=0;_t<ht.length;_t++){let lt=ht[_t];Yo(lt,z,C,F),N.add(lt)}else Yo(ht,z,C,F),N.add(ht)}),A=M.pop(),k!==null&&k.renderEnd(),N},this.compileAsync=function(v,C,z=null){let N=this.compile(v,C,z);return new Promise(F=>{function ht(){if(N.forEach(function(_t){let gt=Et.get(_t).currentProgram;(gt===void 0||gt.isReady())&&N.delete(_t)}),N.size===0){F(v);return}setTimeout(ht,10)}ee.get("KHR_parallel_shader_compile")!==null?ht():setTimeout(ht,10)})};let Ma=null;function Kc(v){Ma&&Ma(v)}function Zo(){Xn.stop()}function Jo(){Xn.start()}let Xn=new kc;Xn.setAnimationLoop(Kc),typeof self<"u"&&Xn.setContext(self),this.setAnimationLoop=function(v){Ma=v,nt.setAnimationLoop(v),v===null?Xn.stop():Xn.start()},nt.addEventListener("sessionstart",Zo),nt.addEventListener("sessionend",Jo),this.render=function(v,C){if(C!==void 0&&C.isCamera!==!0){Ct("WebGLRenderer.render: camera is not an instance of THREE.Camera.");return}if(D===!0)return;k!==null&&k.renderStart(v,C);let z=nt.enabled===!0&&nt.isPresenting===!0,N=B!==null&&(et===null||z)&&B.begin(P,et);if(v.matrixWorldAutoUpdate===!0&&v.updateMatrixWorld(),C.parent===null&&C.matrixWorldAutoUpdate===!0&&C.updateMatrixWorld(),nt.enabled===!0&&nt.isPresenting===!0&&(B===null||B.isCompositing()===!1)&&(nt.cameraAutoUpdate===!0&&nt.updateCamera(C),C=nt.getCamera()),v.isScene===!0&&v.onBeforeRender(P,v,C,et),A=X.get(v,M.length),A.init(C),A.state.textureUnits=Pt.getTextureUnits(),M.push(A),se.multiplyMatrices(C.projectionMatrix,C.matrixWorldInverse),C.isArrayCamera?xe.setFromArrayCamera(C):Gt.setFromProjectionMatrix(se,Ye,C.reversedDepth),Ue=this.localClippingEnabled,ce=Y.init(this.clippingPlanes,Ue),E=ct.get(v,g.length),E.init(),g.push(E),this.info.render.frame++,nt.enabled===!0&&nt.isPresenting===!0){let _t=P.xr.getDepthSensingMesh();_t!==null&&ba(_t,C,-1/0,P.sortObjects)}ba(v,C,0,P.sortObjects),E.finish(),k!==null&&k.updateLights(A.state.lightsArray),P.sortObjects===!0&&E.sort(Nt,ae),He=nt.enabled===!1||nt.isPresenting===!1||nt.hasDepthSensing()===!1,He&&w.addToRenderList(E,v),this.info.autoReset===!0&&this.info.reset(),ce===!0&&Y.beginShadows();let F=A.state.shadowsArray;if(at.render(F,v,C),ce===!0&&Y.endShadows(),(N&&B.hasRenderPass())===!1){let _t=E.opaque,lt=E.transmissive;if(A.setupLights(),C.isArrayCamera){let gt=C.cameras;if(lt.length>0)for(let Mt=0,Dt=gt.length;Mt<Dt;Mt++){let Vt=gt[Mt];Ko(_t,lt,v,Vt)}He&&w.render(v);for(let Mt=0,Dt=gt.length;Mt<Dt;Mt++){let Vt=gt[Mt];$o(E,v,Vt,Vt.viewport)}}else lt.length>0&&Ko(_t,lt,v,C),He&&w.render(v),$o(E,v,C)}et!==null&&G===0&&(Pt.updateMultisampleRenderTarget(et),Pt.updateRenderTargetMipmap(et)),N&&B.end(P),v.isScene===!0&&v.onAfterRender(P,v,C),rt.resetDefaultState(),H=-1,Q=null,M.pop(),M.length>0?(A=M[M.length-1],Pt.setTextureUnits(A.state.textureUnits),ce===!0&&Y.setGlobalState(P.clippingPlanes,A.state.camera)):A=null,g.pop(),g.length>0?E=g[g.length-1]:E=null,k!==null&&k.renderEnd()};function ba(v,C,z,N){if(v.visible===!1)return;if(v.layers.test(C.layers)){if(v.isGroup)z=v.renderOrder;else if(v.isLOD)v.autoUpdate===!0&&v.update(C);else if(v.isLight)A.pushLight(v),v.castShadow&&A.pushShadow(v);else if(v.isSprite){let _t=C.isArrayCamera?xe:Gt;if(!v.frustumCulled||v.intersectsFrustum(_t)){N&&fe.setFromMatrixPosition(v.matrixWorld).applyMatrix4(se);let lt=tt.update(v),gt=v.material;gt.visible&&E.push(v,lt,gt,z,fe.z,null,C)}}else if(v.isMesh||v.isLine||v.isPoints){let _t=C.isArrayCamera?xe:Gt;if(!v.frustumCulled||v.intersectsFrustum(_t)){let lt=tt.update(v),gt=v.material;if(N&&(v.boundingSphere!==void 0?(v.boundingSphere===null&&v.computeBoundingSphere(),fe.copy(v.boundingSphere.center)):(lt.boundingSphere===null&&lt.computeBoundingSphere(),fe.copy(lt.boundingSphere.center)),fe.applyMatrix4(v.matrixWorld).applyMatrix4(se)),Array.isArray(gt)){let Mt=lt.groups;for(let Dt=0,Vt=Mt.length;Dt<Vt;Dt++){let vt=Mt[Dt],Ht=gt[vt.materialIndex];Ht&&Ht.visible&&E.push(v,lt,Ht,z,fe.z,vt,C)}}else gt.visible&&E.push(v,lt,gt,z,fe.z,null,C)}}}let ht=v.children;for(let _t=0,lt=ht.length;_t<lt;_t++)ba(ht[_t],C,z,N)}function $o(v,C,z,N){let{opaque:F,transmissive:ht,transparent:_t}=v;A.setupLightsView(z),ce===!0&&Y.setGlobalState(P.clippingPlanes,z),N&&ut.viewport(j.copy(N)),F.length>0&&Rs(F,C,z),ht.length>0&&Rs(ht,C,z),_t.length>0&&Rs(_t,C,z),ut.buffers.depth.setTest(!0),ut.buffers.depth.setMask(!0),ut.buffers.color.setMask(!0),ut.setPolygonOffset(!1)}function Ko(v,C,z,N){if((z.isScene===!0?z.overrideMaterial:null)!==null)return;if(A.state.transmissionRenderTarget[N.id]===void 0){let vt=ee.has("EXT_color_buffer_half_float")||ee.has("EXT_color_buffer_float");A.state.transmissionRenderTarget[N.id]=new Ne(1,1,{generateMipmaps:!0,type:vt?ke:Ce,minFilter:rn,samples:Math.max(4,ne.samples),stencilBuffer:r,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:Wt.workingColorSpace})}let ht=A.state.transmissionRenderTarget[N.id],_t=N.viewport||j;ht.setSize(_t.z*P.transmissionResolutionScale,_t.w*P.transmissionResolutionScale);let lt=P.getRenderTarget(),gt=P.getActiveCubeFace(),Mt=P.getActiveMipmapLevel();P.setRenderTarget(ht),P.getClearColor(Z),pt=P.getClearAlpha(),pt<1&&P.setClearColor(16777215,.5),P.clear(),He&&w.render(z);let Dt=P.toneMapping;P.toneMapping=fn;let Vt=N.viewport;if(N.viewport!==void 0&&(N.viewport=void 0),A.setupLightsView(N),ce===!0&&Y.setGlobalState(P.clippingPlanes,N),Rs(v,z,N),Pt.updateMultisampleRenderTarget(ht),Pt.updateRenderTargetMipmap(ht),ee.has("WEBGL_multisampled_render_to_texture")===!1){let vt=!1;for(let Ht=0,oe=C.length;Ht<oe;Ht++){let jt=C[Ht],{object:Qt,geometry:Te,material:yt,group:Pe}=jt;if(yt.side===Ke&&Qt.layers.test(N.layers)){let qt=yt.side;yt.side=be,yt.needsUpdate=!0,Qo(Qt,z,N,Te,yt,Pe),yt.side=qt,yt.needsUpdate=!0,vt=!0}}vt===!0&&(Pt.updateMultisampleRenderTarget(ht),Pt.updateRenderTargetMipmap(ht))}P.setRenderTarget(lt,gt,Mt),P.setClearColor(Z,pt),Vt!==void 0&&(N.viewport=Vt),P.toneMapping=Dt}function Rs(v,C,z){let N=C.isScene===!0?C.overrideMaterial:null;for(let F=0,ht=v.length;F<ht;F++){let _t=v[F],{object:lt,geometry:gt,group:Mt}=_t,Dt=_t.material;Dt.allowOverride===!0&&N!==null&&(Dt=N),lt.layers.test(z.layers)&&Qo(lt,C,z,gt,Dt,Mt)}}function Qo(v,C,z,N,F,ht){k!==null&&F.isNodeMaterial&&k.setObject(v,F),v.onBeforeRender(P,C,z,N,F,ht),v.modelViewMatrix.multiplyMatrices(z.matrixWorldInverse,v.matrixWorld),v.normalMatrix.getNormalMatrix(v.modelViewMatrix),F.onBeforeRender(P,C,z,N,v,ht),F.transparent===!0&&F.side===Ke&&F.forceSinglePass===!1?(F.side=be,F.needsUpdate=!0,P.renderBufferDirect(z,C,N,F,v,ht),F.side=Vn,F.needsUpdate=!0,P.renderBufferDirect(z,C,N,F,v,ht),F.side=Ke):P.renderBufferDirect(z,C,N,F,v,ht),v.onAfterRender(P,C,z,N,F,ht)}function jo(v){let C=0;for(let z of v)z.texture!==null&&C++;return C}function Oi(v,C,z){C.isScene!==!0&&(C=Ve);let N=Et.get(v),F=A.state.lights,ht=A.state.shadowsArray,_t=F.state.version,lt=K.getParameters(v,F.state,ht,C,z,A.state.lightProbeGridArray),gt=K.getProgramCacheKey(lt),Mt=N.programs;N.environment=v.isMeshStandardMaterial||v.isMeshLambertMaterial||v.isMeshPhongMaterial?C.environment:null,N.fog=C.fog;let Dt=v.isMeshStandardMaterial||v.isMeshLambertMaterial&&!v.envMap||v.isMeshPhongMaterial&&!v.envMap;N.envMap=b.get(v.envMap||N.environment,Dt),N.envMapRotation=N.environment!==null&&v.envMap===null?C.environmentRotation:v.envMapRotation,Mt===void 0&&(v.addEventListener("dispose",Jt),Mt=new Map,N.programs=Mt,N.programVariants=new Map);let Vt=Mt.get(gt);if(Vt!==void 0){if(N.currentProgram===Vt&&N.lightsStateVersion===_t)return el(v,lt),Vt}else lt.uniforms=K.getUniforms(v),k!==null&&v.isNodeMaterial&&k.build(v,z,lt),v.onBeforeCompile(lt,P),Vt=K.acquireProgram(lt,gt),Mt.set(gt,Vt),N.uniforms=lt.uniforms;let vt=N.uniforms;return(!v.isShaderMaterial&&!v.isRawShaderMaterial||v.clipping===!0)&&(vt.clippingPlanes=Y.uniform),el(v,lt),N.needsLights=eh(v),N.lightsStateVersion=_t,N.needsLights&&(vt.ambientLightColor.value=F.state.ambient,vt.lightProbe.value=F.state.probe,vt.sunLights.value=F.state.sun,vt.sunLightShadows.value=F.state.sunShadow,vt.directionalLights.value=F.state.directional,vt.directionalLightShadows.value=F.state.directionalShadow,vt.spotLights.value=F.state.spot,vt.spotLightShadows.value=F.state.spotShadow,vt.rectAreaLights.value=F.state.rectArea,vt.ltc_1.value=F.state.rectAreaLTC1,vt.ltc_2.value=F.state.rectAreaLTC2,vt.pointLights.value=F.state.point,vt.pointLightShadows.value=F.state.pointShadow,vt.hemisphereLights.value=F.state.hemi,vt.sunShadowMatrix.value=F.state.sunShadowMatrix,vt.sunShadowCascade.value=F.state.sunShadowCascade,vt.directionalShadowMatrix.value=F.state.directionalShadowMatrix,vt.spotLightMatrix.value=F.state.spotLightMatrix,vt.spotLightMap.value=F.state.spotLightMap,vt.pointShadowMatrix.value=F.state.pointShadowMatrix),N.numLightProbeGrids=jo(A.state.lightProbeGridArray),N.currentProgram=Vt,N.uniformsList=null,Vt}function Qc(v,C,z,N,F){let ht=Et.get(v),_t=ht.currentProgram.id+","+N+","+F,lt=ht.programVariants.get(_t);return lt===void 0?(lt=Oi(v,C,z),ht.programVariants.set(_t,lt)):(ht.currentProgram=lt,ht.uniformsList=null,ht.outputColorSpace=N,ht.toneMapping=F),lt}function tl(v){if(v.uniformsList===null){let C=v.currentProgram.getUniforms();v.uniformsList=Ui.seqWithValue(C.seq,v.uniforms)}return v.uniformsList}function el(v,C){let z=Et.get(v);z.outputColorSpace=C.outputColorSpace,z.batching=C.batching,z.batchingColor=C.batchingColor,z.instancing=C.instancing,z.instancingColor=C.instancingColor,z.instancingMorph=C.instancingMorph,z.skinning=C.skinning,z.morphTargets=C.morphTargets,z.morphNormals=C.morphNormals,z.morphColors=C.morphColors,z.morphTargetsCount=C.morphTargetsCount,z.numClippingPlanes=C.numClippingPlanes,z.numIntersection=C.numClipIntersection,z.vertexAlphas=C.vertexAlphas,z.vertexTangents=C.vertexTangents,z.toneMapping=C.toneMapping}function jc(v,C,z,N,F){C.isScene!==!0&&(C=Ve),Pt.resetTextureUnits();let ht=C.fog,_t=N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial?C.environment:null,lt=et===null?P.outputColorSpace:et.isXRRenderTarget===!0?et.texture.colorSpace:Wt.workingColorSpace,gt=N.isMeshStandardMaterial||N.isMeshLambertMaterial&&!N.envMap||N.isMeshPhongMaterial&&!N.envMap,Mt=b.get(N.envMap||_t,gt),Dt=N.vertexColors===!0&&!!z.attributes.color&&z.attributes.color.itemSize===4,Vt=!!z.attributes.tangent&&(!!N.normalMap||N.anisotropy>0),vt=!!z.morphAttributes.position,Ht=!!z.morphAttributes.normal,oe=!!z.morphAttributes.color,jt=fn;N.toneMapped&&(et===null||et.isXRRenderTarget===!0)&&(jt=P.toneMapping);let Qt=z.morphAttributes.position||z.morphAttributes.normal||z.morphAttributes.color,Te=Qt!==void 0?Qt.length:0,yt=Et.get(N),Pe=A.state.lights;if(ce===!0&&(Ue===!0||v!==Q)){let re=v===Q&&N.id===H;Y.setState(N,v,re)}let qt=!1,qn=!1;N.version===yt.__version?yt.needsLights&&yt.lightsStateVersion!==Pe.state.version||F.isBatchedMesh&&yt.batching===!1||!F.isBatchedMesh&&yt.batching===!0||F.isBatchedMesh&&yt.batchingColor===!0&&F._colorsTexture===null||F.isBatchedMesh&&yt.batchingColor===!1&&F._colorsTexture!==null||F.isInstancedMesh&&yt.instancing===!1||!F.isInstancedMesh&&yt.instancing===!0||F.isSkinnedMesh&&yt.skinning===!1||!F.isSkinnedMesh&&yt.skinning===!0||F.isInstancedMesh&&yt.instancingColor===!0&&F.instanceColor===null||F.isInstancedMesh&&yt.instancingColor===!1&&F.instanceColor!==null||F.isInstancedMesh&&yt.instancingMorph===!0&&F.morphTexture===null||F.isInstancedMesh&&yt.instancingMorph===!1&&F.morphTexture!==null||yt.envMap!==Mt||N.fog===!0&&yt.fog!==ht||yt.numClippingPlanes!==void 0&&(yt.numClippingPlanes!==Y.numPlanes||yt.numIntersection!==Y.numIntersection)||yt.vertexAlphas!==Dt||yt.vertexTangents!==Vt||yt.morphTargets!==vt||yt.morphNormals!==Ht||yt.morphColors!==oe||yt.morphTargetsCount!==Te||yt.numLightProbeGrids!==jo(A.state.lightProbeGridArray)?qt=!0:(yt.outputColorSpace!==lt||yt.toneMapping!==jt)&&(qn=!0):(qt=!0,yt.__version=N.version);let Ae=yt.currentProgram;(qt===!0||qn===!0)&&(Ae=qn===!0?Qc(N,C,F,lt,jt):Oi(N,C,F),k&&N.isNodeMaterial&&k.onUpdateProgram(N,Ae,yt));let Cs=!1,In=!1,Yn=!1,Xt=Ae.getUniforms(),ve=yt.uniforms;if(ut.useProgram(Ae.program)&&(Cs=!0,In=!0,Yn=!0),N.id!==H&&(H=N.id,In=!0),Cs||Q!==v){ut.buffers.depth.getReversed()&&v.reversedDepth!==!0&&(v._reversedDepth=!0,v.updateProjectionMatrix()),Xt.setValue(L,"projectionMatrix",v.projectionMatrix),Xt.setValue(L,"viewMatrix",v.matrixWorldInverse);let me=Xt.map.cameraPosition;me!==void 0&&me.setValue(L,on.setFromMatrixPosition(v.matrixWorld)),ne.logarithmicDepthBuffer&&Xt.setValue(L,"logDepthBufFC",2/(Math.log(v.far+1)/Math.LN2)),(N.isMeshPhongMaterial||N.isMeshToonMaterial||N.isMeshLambertMaterial||N.isMeshBasicMaterial||N.isMeshStandardMaterial||N.isShaderMaterial)&&Xt.setValue(L,"isOrthographic",v.isOrthographicCamera===!0),Q!==v&&(Q=v,In=!0,Yn=!0)}if(yt.needsLights&&(Pe.state.sunShadowMap.length>0&&Xt.setValue(L,"sunShadowMap",Pe.state.sunShadowMap,Pt),Pe.state.directionalShadowMap.length>0&&Xt.setValue(L,"directionalShadowMap",Pe.state.directionalShadowMap,Pt),Pe.state.spotShadowMap.length>0&&Xt.setValue(L,"spotShadowMap",Pe.state.spotShadowMap,Pt),Pe.state.pointShadowMap.length>0&&Xt.setValue(L,"pointShadowMap",Pe.state.pointShadowMap,Pt)),F.isSkinnedMesh){Xt.setOptional(L,F,"bindMatrix"),Xt.setOptional(L,F,"bindMatrixInverse");let re=F.skeleton;re&&(re.boneTexture===null&&re.computeBoneTexture(),Xt.setValue(L,"boneTexture",re.boneTexture,Pt))}F.isBatchedMesh&&(Xt.setOptional(L,F,"batchingTexture"),Xt.setValue(L,"batchingTexture",F._matricesTexture,Pt),Xt.setOptional(L,F,"batchingIdTexture"),Xt.setValue(L,"batchingIdTexture",F._indirectTexture,Pt),Xt.setOptional(L,F,"batchingColorTexture"),F._colorsTexture!==null&&Xt.setValue(L,"batchingColorTexture",F._colorsTexture,Pt));let Qe=z.morphAttributes;if((Qe.position!==void 0||Qe.normal!==void 0||Qe.color!==void 0)&&J.update(F,z,Ae),(In||yt.receiveShadow!==F.receiveShadow)&&(yt.receiveShadow=F.receiveShadow,Xt.setValue(L,"receiveShadow",F.receiveShadow)),(N.isMeshStandardMaterial||N.isMeshLambertMaterial||N.isMeshPhongMaterial)&&N.envMap===null&&C.environment!==null&&(ve.envMapIntensity.value=C.environmentIntensity),ve.dfgLUT!==void 0&&(ve.dfgLUT.value=Pm()),In){if(Xt.setValue(L,"toneMappingExposure",P.toneMappingExposure),yt.needsLights&&th(ve,Yn),ht&&N.fog===!0&&st.refreshFogUniforms(ve,ht),st.refreshMaterialUniforms(ve,N,mt,At,A.state.transmissionRenderTarget[v.id]),yt.needsLights&&yt.numLightProbeGrids>0){let re=T,me=0;for(let gn of A.state.lightProbeGridArray)gn.texture!==null&&(re.textures[me]=gn.texture,re.min[me]=gn.boundingBox.min,re.max[me]=gn.boundingBox.max,re.resolution[me]=gn.resolution,me++);for(let gn in re)re[gn].length=me;ve.probesSH.value=re.textures,ve.probesMin.value=re.min,ve.probesMax.value=re.max,ve.probesResolution.value=re.resolution}Ui.upload(L,tl(yt),ve,Pt)}if(N.isShaderMaterial&&N.uniformsNeedUpdate===!0&&(Ui.upload(L,tl(yt),ve,Pt),N.uniformsNeedUpdate=!1),N.isSpriteMaterial&&Xt.setValue(L,"center",F.center),Xt.setValue(L,"modelViewMatrix",F.modelViewMatrix),Xt.setValue(L,"normalMatrix",F.normalMatrix),Xt.setValue(L,"modelMatrix",F.matrixWorld),N.uniformsGroups!==void 0){let re=N.uniformsGroups;for(let me=0,gn=re.length;me<gn;me++){let il=re[me];bt.update(il,Ae),bt.bind(il,Ae)}}return Ae}function th(v,C){v.ambientLightColor.needsUpdate=C,v.lightProbe.needsUpdate=C,v.sunLights.needsUpdate=C,v.sunLightShadows.needsUpdate=C,v.directionalLights.needsUpdate=C,v.directionalLightShadows.needsUpdate=C,v.pointLights.needsUpdate=C,v.pointLightShadows.needsUpdate=C,v.spotLights.needsUpdate=C,v.spotLightShadows.needsUpdate=C,v.rectAreaLights.needsUpdate=C,v.hemisphereLights.needsUpdate=C}function eh(v){return v.isMeshLambertMaterial||v.isMeshToonMaterial||v.isMeshPhongMaterial||v.isMeshStandardMaterial||v.isShadowMaterial||v.isShaderMaterial&&v.lights===!0}this.getActiveCubeFace=function(){return $},this.getActiveMipmapLevel=function(){return G},this.getRenderTarget=function(){return et},this.setRenderTargetTextures=function(v,C,z){let N=Et.get(v);N.__autoAllocateDepthBuffer=v.resolveDepthBuffer===!1,N.__autoAllocateDepthBuffer===!1&&(N.__useRenderToTexture=!1),Et.get(v.texture).__webglTexture=C,Et.get(v.depthTexture).__webglTexture=N.__autoAllocateDepthBuffer?void 0:z,N.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(v,C){let z=Et.get(v);z.__webglFramebuffer=C,z.__useDefaultFramebuffer=C===void 0},this.setRenderTarget=function(v,C=0,z=0){et=v,$=C,G=z;let N=null,F=!1,ht=!1;if(v){let lt=Et.get(v);if(lt.__useDefaultFramebuffer!==void 0){ut.bindFramebuffer(L.FRAMEBUFFER,lt.__webglFramebuffer),j.copy(v.viewport),St.copy(v.scissor),Lt=v.scissorTest,ut.viewport(j),ut.scissor(St),ut.setScissorTest(Lt),H=-1;return}else if(lt.__webglFramebuffer===void 0)Pt.setupRenderTarget(v);else if(lt.__hasExternalTextures)Pt.rebindTextures(v,Et.get(v.texture).__webglTexture,Et.get(v.depthTexture).__webglTexture);else if(v.depthBuffer){let Dt=v.depthTexture;if(lt.__boundDepthTexture!==Dt){if(Dt!==null&&Et.has(Dt)&&(v.width!==Dt.image.width||v.height!==Dt.image.height))throw new Error("THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.");Pt.setupDepthRenderbuffer(v)}}let gt=v.texture;(gt.isData3DTexture||gt.isDataArrayTexture||gt.isCompressedArrayTexture)&&(ht=!0);let Mt=Et.get(v).__webglFramebuffer;v.isWebGLCubeRenderTarget?(Array.isArray(Mt[C])?N=Mt[C][z]:N=Mt[C],F=!0):v.samples>0&&Pt.useMultisampledRTT(v)===!1?N=Et.get(v).__webglMultisampledFramebuffer:Array.isArray(Mt)?N=Mt[z]:N=Mt,j.copy(v.viewport),St.copy(v.scissor),Lt=v.scissorTest}else j.copy(Rt).multiplyScalar(mt).floor(),St.copy(Zt).multiplyScalar(mt).floor(),Lt=Kt;if(z!==0&&(N=q),ut.bindFramebuffer(L.FRAMEBUFFER,N)&&ut.drawBuffers(v,N),ut.viewport(j),ut.scissor(St),ut.setScissorTest(Lt),F){let lt=Et.get(v.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_CUBE_MAP_POSITIVE_X+C,lt.__webglTexture,z)}else if(ht){let lt=C;for(let gt=0;gt<v.textures.length;gt++){let Mt=Et.get(v.textures[gt]);L.framebufferTextureLayer(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0+gt,Mt.__webglTexture,z,lt)}}else if(v!==null&&z!==0){let lt=Et.get(v.texture);L.framebufferTexture2D(L.FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,lt.__webglTexture,z)}H=-1};function nl(v){let C=Et.get(v);return(C.__readFormat!==v.format||C.__readType!==v.type)&&(C.__readFormat=v.format,C.__readType=v.type,C.__formatReadable=ne.textureFormatReadable(v.format),C.__typeReadable=ne.textureTypeReadable(v.type)),C}this.readRenderTargetPixels=function(v,C,z,N,F,ht,_t,lt=0){if(!(v&&v.isWebGLRenderTarget)){Ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");return}let gt=Et.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&_t!==void 0&&(gt=gt[_t],Array.isArray(gt)&&(gt=gt[0])),gt){ut.bindFramebuffer(L.FRAMEBUFFER,gt);try{let Mt=v.textures[lt],Dt=Mt.format,Vt=Mt.type;v.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+lt);let vt=nl(Mt);if(vt.__formatReadable===!1){Ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.");return}if(vt.__typeReadable===!1){Ct("WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.");return}C>=0&&C<=v.width-N&&z>=0&&z<=v.height-F&&L.readPixels(C,z,N,F,it.convert(Dt),it.convert(Vt),ht)}finally{let Mt=et!==null?Et.get(et).__webglFramebuffer:null;ut.bindFramebuffer(L.FRAMEBUFFER,Mt)}}},this.readRenderTargetPixelsAsync=async function(v,C,z,N,F,ht,_t,lt=0){if(!(v&&v.isWebGLRenderTarget))throw new Error("THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.");let gt=Et.get(v).__webglFramebuffer;if(v.isWebGLCubeRenderTarget&&_t!==void 0&&(gt=gt[_t],Array.isArray(gt)&&(gt=gt[0])),gt)if(C>=0&&C<=v.width-N&&z>=0&&z<=v.height-F){ut.bindFramebuffer(L.FRAMEBUFFER,gt);let Mt=v.textures[lt],Dt=Mt.format,Vt=Mt.type;v.textures.length>1&&L.readBuffer(L.COLOR_ATTACHMENT0+lt);let vt=nl(Mt);if(vt.__formatReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.");if(vt.__typeReadable===!1)throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.");let Ht=L.createBuffer();L.bindBuffer(L.PIXEL_PACK_BUFFER,Ht),L.bufferData(L.PIXEL_PACK_BUFFER,ht.byteLength,L.STREAM_READ),L.readPixels(C,z,N,F,it.convert(Dt),it.convert(Vt),0),L.bindBuffer(L.PIXEL_PACK_BUFFER,null);let oe=et!==null?Et.get(et).__webglFramebuffer:null;ut.bindFramebuffer(L.FRAMEBUFFER,oe);let jt=L.fenceSync(L.SYNC_GPU_COMMANDS_COMPLETE,0);return L.flush(),await dc(L,jt,4),L.bindBuffer(L.PIXEL_PACK_BUFFER,Ht),L.getBufferSubData(L.PIXEL_PACK_BUFFER,0,ht),L.bindBuffer(L.PIXEL_PACK_BUFFER,null),L.deleteBuffer(Ht),L.deleteSync(jt),ht}else throw new Error("THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.")},this.copyFramebufferToTexture=function(v,C=null,z=0){let N=Math.pow(2,-z),F=Math.floor(v.image.width*N),ht=Math.floor(v.image.height*N),_t=C!==null?C.x:0,lt=C!==null?C.y:0;Pt.setTexture2D(v,0),L.copyTexSubImage2D(L.TEXTURE_2D,z,0,0,_t,lt,F,ht),ut.unbindTexture()},this.copyTextureToTexture=function(v,C,z=null,N=null,F=0,ht=0){let _t,lt,gt,Mt,Dt,Vt,vt,Ht,oe,jt=v.isCompressedTexture?v.mipmaps[ht]:v.image;if(z!==null)_t=z.max.x-z.min.x,lt=z.max.y-z.min.y,gt=z.isBox3?z.max.z-z.min.z:1,Mt=z.min.x,Dt=z.min.y,Vt=z.isBox3?z.min.z:0;else{let Xt=Math.pow(2,-F);_t=Math.floor(jt.width*Xt),lt=Math.floor(jt.height*Xt),v.isDataArrayTexture?gt=jt.depth:v.isData3DTexture?gt=Math.floor(jt.depth*Xt):gt=1,Mt=0,Dt=0,Vt=0}N!==null?(vt=N.x,Ht=N.y,oe=N.z):(vt=0,Ht=0,oe=0);let Qt=it.convert(C.format),Te=it.convert(C.type),yt;C.isData3DTexture?(Pt.setTexture3D(C,0),yt=L.TEXTURE_3D):C.isDataArrayTexture||C.isCompressedArrayTexture?(Pt.setTexture2DArray(C,0),yt=L.TEXTURE_2D_ARRAY):(Pt.setTexture2D(C,0),yt=L.TEXTURE_2D),ut.activeTexture(L.TEXTURE0),ut.pixelStorei(L.UNPACK_FLIP_Y_WEBGL,C.flipY),ut.pixelStorei(L.UNPACK_PREMULTIPLY_ALPHA_WEBGL,C.premultiplyAlpha),ut.pixelStorei(L.UNPACK_ALIGNMENT,C.unpackAlignment);let Pe=ut.getParameter(L.UNPACK_ROW_LENGTH),qt=ut.getParameter(L.UNPACK_IMAGE_HEIGHT),qn=ut.getParameter(L.UNPACK_SKIP_PIXELS),Ae=ut.getParameter(L.UNPACK_SKIP_ROWS),Cs=ut.getParameter(L.UNPACK_SKIP_IMAGES);ut.pixelStorei(L.UNPACK_ROW_LENGTH,jt.width),ut.pixelStorei(L.UNPACK_IMAGE_HEIGHT,jt.height),ut.pixelStorei(L.UNPACK_SKIP_PIXELS,Mt),ut.pixelStorei(L.UNPACK_SKIP_ROWS,Dt),ut.pixelStorei(L.UNPACK_SKIP_IMAGES,Vt);let In=v.isDataArrayTexture||v.isData3DTexture,Yn=C.isDataArrayTexture||C.isData3DTexture;if(v.isDepthTexture){let Xt=Et.get(v),ve=Et.get(C),Qe=Et.get(Xt.__renderTarget),re=Et.get(ve.__renderTarget);ut.bindFramebuffer(L.READ_FRAMEBUFFER,Qe.__webglFramebuffer),ut.bindFramebuffer(L.DRAW_FRAMEBUFFER,re.__webglFramebuffer);for(let me=0;me<gt;me++)In&&(L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Et.get(v).__webglTexture,F,Vt+me),L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Et.get(C).__webglTexture,ht,oe+me)),L.blitFramebuffer(Mt,Dt,Mt+_t,Dt+lt,vt,Ht,vt+_t,Ht+lt,L.DEPTH_BUFFER_BIT,L.NEAREST);ut.bindFramebuffer(L.READ_FRAMEBUFFER,null),ut.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else if(F!==0||v.isRenderTargetTexture||Et.has(v)){let Xt=Et.get(v),ve=Et.get(C);ut.bindFramebuffer(L.READ_FRAMEBUFFER,I),ut.bindFramebuffer(L.DRAW_FRAMEBUFFER,W);for(let Qe=0;Qe<gt;Qe++)In?L.framebufferTextureLayer(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,Xt.__webglTexture,F,Vt+Qe):L.framebufferTexture2D(L.READ_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,Xt.__webglTexture,F),Yn?L.framebufferTextureLayer(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,ve.__webglTexture,ht,oe+Qe):L.framebufferTexture2D(L.DRAW_FRAMEBUFFER,L.COLOR_ATTACHMENT0,L.TEXTURE_2D,ve.__webglTexture,ht),F!==0?L.blitFramebuffer(Mt,Dt,Mt+_t,Dt+lt,vt,Ht,vt+_t,Ht+lt,L.COLOR_BUFFER_BIT,L.NEAREST):Yn?L.copyTexSubImage3D(yt,ht,vt,Ht,oe+Qe,Mt,Dt,_t,lt):L.copyTexSubImage2D(yt,ht,vt,Ht,Mt,Dt,_t,lt);ut.bindFramebuffer(L.READ_FRAMEBUFFER,null),ut.bindFramebuffer(L.DRAW_FRAMEBUFFER,null)}else Yn?v.isDataTexture||v.isData3DTexture?L.texSubImage3D(yt,ht,vt,Ht,oe,_t,lt,gt,Qt,Te,jt.data):C.isCompressedArrayTexture?L.compressedTexSubImage3D(yt,ht,vt,Ht,oe,_t,lt,gt,Qt,jt.data):L.texSubImage3D(yt,ht,vt,Ht,oe,_t,lt,gt,Qt,Te,jt):v.isDataTexture?L.texSubImage2D(L.TEXTURE_2D,ht,vt,Ht,_t,lt,Qt,Te,jt.data):v.isCompressedTexture?L.compressedTexSubImage2D(L.TEXTURE_2D,ht,vt,Ht,jt.width,jt.height,Qt,jt.data):L.texSubImage2D(L.TEXTURE_2D,ht,vt,Ht,_t,lt,Qt,Te,jt);ut.pixelStorei(L.UNPACK_ROW_LENGTH,Pe),ut.pixelStorei(L.UNPACK_IMAGE_HEIGHT,qt),ut.pixelStorei(L.UNPACK_SKIP_PIXELS,qn),ut.pixelStorei(L.UNPACK_SKIP_ROWS,Ae),ut.pixelStorei(L.UNPACK_SKIP_IMAGES,Cs),ht===0&&C.generateMipmaps===!0&&C.mipmapsAutoUpdate===!0&&L.generateMipmap(yt),ut.unbindTexture()},this.initRenderTarget=function(v){Et.get(v).__webglFramebuffer===void 0&&Pt.setupRenderTarget(v)},this.initTexture=function(v){v.isCubeTexture?Pt.setTextureCube(v,0):v.isData3DTexture?Pt.setTexture3D(v,0):v.isDataArrayTexture||v.isCompressedArrayTexture?Pt.setTexture2DArray(v,0):Pt.setTexture2D(v,0),ut.unbindTexture()},this.resetState=function(){$=0,G=0,et=null,ut.reset(),rt.reset()},typeof __THREE_DEVTOOLS__<"u"&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent("observe",{detail:this}))}get coordinateSystem(){return Ye}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(t){this._outputColorSpace=t;let e=this.getContext();e.drawingBufferColorSpace=Wt._getDrawingBufferColorSpace(t),e.unpackColorSpace=Wt._getUnpackColorSpace()}};return oh(Lm);})();

const studioStyle=document.createElement('style');
studioStyle.textContent=`@font-face{font-family:"Lumio Song";font-style:normal;font-weight:400 900;font-display:swap;src:url(data:font/woff2;base64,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) format("woff2")}`;
document.head.appendChild(studioStyle);
  global.LUMIO_THREE = THREE;
})(window);
