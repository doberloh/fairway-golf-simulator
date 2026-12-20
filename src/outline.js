// ONE HOME FOR AN OUTLINE (piece 6, part 4, step 2; docs/studies part-4-plan
// section 3.1). How far a green's or a hazard's outline reaches at an angle,
// the distance to it, a point on it and its reach, said once, here, and once
// more for the ground shader (OUTLINE_GLSL, below), held to this by
// tests/outline.test.mjs over a grid.
//
// Pure: no DOM, no three.js, no import of course.js (course.js imports this).
// course.js keeps its old names (greenRadius, greenDistance, greenPoint,
// greenOffset, hazardProfile, hazardMetric, ovalRadius, insideOval) as thin
// calls into these, so the files that import them need not change, and
// surface-field.js's bunkerDistance is outlineDistance.
//
// Step 2 moves the arithmetic and changes none of it: every body below is the
// old one-liner, operation for operation (the same Math.hypot, the same order
// of the wave sum, the same defaults: a green's size 17, aspect 1.17, waves
// 0/.075/.045; a hazard's waves 0/.07), and tests/outline.test.mjs compares
// them with copies of the old lines with Object.is. Nothing generated moves.
// The new fields of the later steps (a turn and bend on a hazard, w4, a bay)
// are to be skipped when unset, not multiplied by one, as greenTurn is.
// Step 3a (greens turned and the first kinds) adds two readings and no new
// arithmetic to the outline: `greenArea` and `greenBend`, below. The kinds'
// draw and their frame and wave values are in green-form.js.
//
// Every shape is star-shaped from its centre in its own frame (the plan's
// section 2.4): each reader may sample it by angle or measure it by the
// radius ratio.

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

// ---- Greens -------------------------------------------------------------
// A GREEN OF A KIND (piece 6, part 4, step 3b; generator 145): a green that
// green-form.js made (`greenKind` set: every generated hole's) takes three
// more terms and a metric distance. The range's greens and a built hole carry
// no kind and take the old arithmetic exactly, every new term skipped. The
// ground shader keys on the same thing: renderer.js writes -1 in the pin
// texel's third channel for a green with a kind (greenFormDistG, below).
//  - `greenWave4`: a fourth wave, cos 4a with no phase, so a negative one puts
//    the corners on the diagonals of the green's own frame (the squared kind).
//  - `greenBayDepth`, `greenBayAngle`: one smooth dent, depth times
//    ((1 + cos(a - angle))/2)^6 (its half depth about 39 degrees either side;
//    the power PLACED), MacKenzie's bunker eating into a green.
//  - `greenArc`: a bend, 1/m. The frame's long axis (local x when the aspect is
//    1 or more, local z under 1) laid along a curve: the across offset grows
//    as arc*s*s/2 with s along the long axis, a parabola out to the outline's
//    reach and straight past it (so the far ground is not sheared without
//    end). A shear: the area is unchanged.
// And its distance is in metres all round: the outline's own value (radius
// less edge, in the stretched frame) over the length of its gradient, a first
// order distance, so the fringe, the collar, the pin's margin and the bunker's
// gap are one width along the long axis and the short one alike.
const BAY_POWER=6;
export const greenHasForm=g=>g.greenKind!=null;
// One plus every wave and the bay at angle `a`, with its first two derivatives.
export function greenFormWave(g,a){
 const w2=g.greenWave2??0,w3=g.greenWave3??.075,w5=g.greenWave5??.045,w4=g.greenWave4??0,p=g.phase??0,bd=g.greenBayDepth??0;
 const s2=Math.sin(a*2+p),c2=Math.cos(a*2+p),s3=Math.sin(a*3+p),c3=Math.cos(a*3+p),s5=Math.sin(a*5),c5=Math.cos(a*5),s4=Math.sin(a*4),c4=Math.cos(a*4);
 let e=1+w2*s2+w3*s3+w5*c5+w4*c4,e1=2*w2*c2+3*w3*c3-5*w5*s5-4*w4*s4,e2=-4*w2*s2-9*w3*s3-25*w5*c5-16*w4*c4;
 if(bd){const D=a-(g.greenBayAngle??0),h=.5+.5*Math.cos(D),h1=-.5*Math.sin(D),h2=-.5*Math.cos(D),h4=h*h*h*h;
  e-=bd*h4*h*h;e1-=bd*BAY_POWER*h4*h*h1;e2-=bd*BAY_POWER*h4*((BAY_POWER-1)*h1*h1+h*h2);}
 return {e,e1,e2};
}
// How far along the long axis the bend is a parabola: the outline's reach.
function arcSpan(g){const S=g.greenSize??17,A=g.greenAspect??1.17;return S*Math.max(A,1)*(1+Math.abs(g.greenWave2??0)+Math.abs(g.greenWave3??.075)+Math.abs(g.greenWave5??.045)+Math.abs(g.greenWave4??0));}
// The bend's offset across the long axis at `s` along it, and its slope.
function arcSag(k,L,s){const c=s<-L?-L:s>L?L:s;return k*(c*s-c*c/2);}
// The green's edge, metres in its stretched frame, at angle `a`: its size
// times one plus three waves (2 and 3 with the hole's phase, 5 without); a
// green with a kind adds its fourth wave and its bay.
export function greenEdge(g,a){if(greenHasForm(g))return (g.greenSize??17)*greenFormWave(g,a).e;return (g.greenSize??17)*(1+(g.greenWave2??0)*Math.sin(a*2+g.phase)+(g.greenWave3??.075)*Math.sin(a*3+g.phase)+(g.greenWave5??.045)*Math.cos(a*5));}
// The signed distance to one green's edge (negative inside), measured as the
// paint measures it: turned into the green's frame (skipped with no turn),
// across the hole shrunk by the aspect, then the radius less the edge there.
// A green with a kind: metres, by greenFormDistance.
export function greenOutlineDistance(g,x,z){if(greenHasForm(g))return greenFormDistance(g,x,z);const c=g.green??g.pin,t=g.greenTurn;let ux=x-c.x,uz=z-c.z;if(t){const cs=Math.cos(t),sn=Math.sin(t),rx=ux*cs+uz*sn;uz=-ux*sn+uz*cs;ux=rx;}const dx=ux/(g.greenAspect??1.17),dz=uz,angle=Math.atan2(dz,dx);return Math.hypot(dx,dz)-greenEdge(g,angle);}
// THE METRIC DISTANCE of a green with a kind (step 3b): unturned, unbent,
// unstretched, the outline's value F = r - size*e(angle), then F over its
// gradient's length in metres. Near the centre the angle's term is held at
// half the edge's radius, so the centre reads well inside, never zero. No
// Math.hypot: greenGap (course.js) asks it on the layout path.
// A first order distance is off by the square of the collar over the bend's
// radius, which a tight lobe makes felt (13% on the worst generated oval at a
// 2 m fringe); so it is taken twice: once at the point, then again at the foot
// it points to, and the two added (under 5% all round; tests/green-form).
export function greenFormDistance(g,x,z){
 const c=g.green??g.pin,t=g.greenTurn;
 let ux=x-c.x,uz=z-c.z;if(t){const cs=Math.cos(t),sn=Math.sin(t),rx=ux*cs+uz*sn;uz=-ux*sn+uz*cs;ux=rx;}
 const a=greenFormValue(g,ux,uz),la=Math.sqrt(a.fx*a.fx+a.fz*a.fz),d1=a.F/la;
 const b=greenFormValue(g,ux-a.fx/la*d1,uz-a.fz/la*d1);
 return d1+b.F/Math.sqrt(b.fx*b.fx+b.fz*b.fz);
}
// The outline's value and its gradient in metres, at (ux, uz) in the green's
// turned frame.
function greenFormValue(g,ux,uz){
 const S=g.greenSize??17,A=g.greenAspect??1.17,k=g.greenArc??0;
 let slope=0;
 if(k){const L=arcSpan(g);if(A>=1){uz-=arcSag(k,L,ux);slope=k*Math.max(-L,Math.min(L,ux));}else{ux-=arcSag(k,L,uz);slope=k*Math.max(-L,Math.min(L,uz));}}
 const gx=ux/A,gz=uz,r=Math.sqrt(gx*gx+gz*gz),a=Math.atan2(gz,gx),w=greenFormWave(g,a);
 const F=r-S*w.e,q=S*w.e1/Math.max(r,.5*S*w.e),ca=r>0?gx/r:1,sa=r>0?gz/r:0;
 let fx=(ca+q*sa)/A,fz=sa-q*ca;
 if(k){if(A>=1)fx-=slope*fz;else fz-=slope*fx;}
 return {F,fx,fz};
}
// The point at angle `a`, `r` out in the stretched frame (r = greenEdge is the
// edge), from the green's centre, turned with the green (and bent first, on a
// green with a bend).
export function greenOutlineOffset(g,a,r){let x=Math.cos(a)*r*(g.greenAspect??1.17),z=Math.sin(a)*r;const t=g.greenTurn;if(g.greenArc&&greenHasForm(g)){const k=g.greenArc,L=arcSpan(g);if((g.greenAspect??1.17)>=1)z+=arcSag(k,L,x);else x+=arcSag(k,L,z);}if(!t)return {x,z};const cs=Math.cos(t),sn=Math.sin(t);return {x:x*cs-z*sn,z:x*sn+z*cs};}
// The same, in the hole's frame.
export function greenOutlinePoint(g,a,r){const c=g.green??g.pin,o=greenOutlineOffset(g,a,r);return {x:c.x+o.x,z:c.z+o.z};}
// The green's half-width across the hole's line (its local x), metres: the
// half-extent of its frame, the ellipse of `greenSize` stretched by the aspect
// and turned, without the waves (piece 6, part 4, step 3a: what the neck and a
// par three's apron read, which read `greenSize*greenAspect` until a turned
// green made that the width across its own frame, not the hole's). Exactly
// `greenSize*greenAspect` with no turn, so the range and built courses keep it
// to the bit.
// A bent green (step 3b) adds the bend's sag at the frame's end, a bound.
export function greenHalfAcross(g){const s=g.greenSize??17,A=g.greenAspect??1.17,t=g.greenTurn;const sag=g.greenArc&&greenHasForm(g)?Math.abs(g.greenArc)*s*s*Math.max(A,1)*Math.max(A,1)/2:0;if(!t)return s*A+sag;const c=Math.cos(t),n=Math.sin(t);return s*Math.sqrt(A*A*c*c+n*n)+sag;}
// The farthest the edge reaches from the green's centre, metres: a bound, not
// the exact maximum (every wave at its peak at once, on the longer axis). A
// turn does not change it; a bend adds its sag at the reach (step 3b).
export function greenReach(g){if(greenHasForm(g)){const L=arcSpan(g);return L+Math.abs(g.greenArc??0)*L*L/2;}return (g.greenSize??17)*(1+Math.abs(g.greenWave2??0)+Math.abs(g.greenWave3??.075)+Math.abs(g.greenWave5??.045))*Math.max(g.greenAspect??1.17,1);}
// The green's area, square metres, exactly: half the integral of the squared
// edge round the circle, times the aspect. The three waves are orthogonal over
// a turn, so the cross terms vanish and each adds half its square (piece 6,
// part 4, step 3a; green-form.js holds a course's mean area with it). Step 3b:
// the fourth wave adds half its square too; a bend is a shear and changes
// nothing; a bay is not orthogonal to the waves, so a green with one is summed
// at 720 angles (a smooth periodic sum: exact to rounding).
export function greenArea(g){
 if(greenHasForm(g)&&g.greenBayDepth){const n=720,s=g.greenSize??17;let sum=0;for(let i=0;i<n;i++){const e=greenFormWave(g,i*2*Math.PI/n).e;sum+=e*e;}return Math.PI*s*s*(g.greenAspect??1.17)*sum/n;}
 const w2=g.greenWave2??0,w3=g.greenWave3??.075,w5=g.greenWave5??.045,s=g.greenSize??17;if(greenHasForm(g)&&g.greenWave4){const w4=g.greenWave4;return Math.PI*s*s*(g.greenAspect??1.17)*(1+(w2*w2+w3*w3+w5*w5+w4*w4)/2);}return Math.PI*s*s*(g.greenAspect??1.17)*(1+(w2*w2+w3*w3+w5*w5)/2);}
// THE TIGHTEST BEND OF A GREEN'S EDGE (piece 6, part 4, step 3a), metres: the
// smallest radius of curvature of the real outline (the aspect applied; a turn
// changes no curvature), outward (a convex bend, a lobe's tip) and inward (a
// concave one, a waist), from the edge's own first and second derivatives at
// `n` angles -- no finite differences. `inward` is Infinity on an outline that
// never bends in. The plan's "no sharp edges" is held on it by green-form.js's
// fit (`greenBendFloor`, by the green's own size) and tests/green-form.test.mjs.
export function greenBend(g,n=1440){
 if(greenHasForm(g))return greenFormBend(g,n);
 const s=g.greenSize??17,A=g.greenAspect??1.17,w2=g.greenWave2??0,w3=g.greenWave3??.075,w5=g.greenWave5??.045,p=g.phase??0;
 let outward=Infinity,inward=Infinity;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,c=Math.cos(a),sn=Math.sin(a);
  const r=s*(1+w2*Math.sin(a*2+p)+w3*Math.sin(a*3+p)+w5*Math.cos(a*5));
  const r1=s*(2*w2*Math.cos(a*2+p)+3*w3*Math.cos(a*3+p)-5*w5*Math.sin(a*5));
  const r2=s*(-4*w2*Math.sin(a*2+p)-9*w3*Math.sin(a*3+p)-25*w5*Math.cos(a*5));
  const x1=A*(r1*c-r*sn),x2=A*(r2*c-2*r1*sn-r*c),z1=r1*sn+r*c,z2=r2*sn+2*r1*c-r*sn;
  const speed=Math.hypot(x1,z1),cross=x1*z2-z1*x2;
  if(Math.abs(cross)<1e-12)continue;
  const R=speed*speed*speed/Math.abs(cross);
  if(cross>0)outward=Math.min(outward,R);else inward=Math.min(inward,R);
 }
 return {outward,inward,tightest:Math.min(outward,inward)};
}
// The same for a green with a kind (step 3b): the fourth wave, the bay and the
// bend in the derivatives, and `star`: whether the outline turns one way about
// the centre all round (the cross of the point and its tangent never at or
// under zero), so every ray from the centre crosses it once.
export function greenFormBend(g,n=1440){
 const s=g.greenSize??17,A=g.greenAspect??1.17,k=g.greenArc??0,L=k?arcSpan(g):0;
 let outward=Infinity,inward=Infinity,star=true;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,c=Math.cos(a),sn=Math.sin(a),w=greenFormWave(g,a);
  const r=s*w.e,r1=s*w.e1,r2=s*w.e2;
  let x=A*r*c,z=r*sn,x1=A*(r1*c-r*sn),x2=A*(r2*c-2*r1*sn-r*c),z1=r1*sn+r*c,z2=r2*sn+2*r1*c-r*sn;
  if(k){if(A>=1){const sl=k*Math.max(-L,Math.min(L,x)),cv=Math.abs(x)<L?k:0;z+=arcSag(k,L,x);z2+=cv*x1*x1+sl*x2;z1+=sl*x1;}
   else{const sl=k*Math.max(-L,Math.min(L,z)),cv=Math.abs(z)<L?k:0;x+=arcSag(k,L,z);x2+=cv*z1*z1+sl*z2;x1+=sl*z1;}}
  if(x*z1-z*x1<=0)star=false;
  const speed=Math.sqrt(x1*x1+z1*z1),cross=x1*z2-z1*x2;
  if(Math.abs(cross)<1e-12)continue;
  const R=speed*speed*speed/Math.abs(cross);
  if(cross>0)outward=Math.min(outward,R);else inward=Math.min(inward,R);
 }
 return {outward,inward,tightest:Math.min(outward,inward),star};
}

// ---- Hazards: bunkers, collection areas, ponds ----------------------------
// A pond (or lake) carries `banks`: 257 samples along z of an across-hole
// centre and half-width. Its outline at z is that centre and half-width; a
// bunker's is its own centre and rx.
//
// A BUNKER OF A KIND (piece 6, part 4, step 4; generator 146): a generated
// bunker carries `turn` (radians: its own x axis lies along (cos, sin) of it in
// the hole's frame), `bend` (1/m: its x axis laid along a curve, the across
// offset growing as bend*s*s/2 out to the span and straight past it, as a
// green's arc) and `wave4` (a fourth wave, sin(4a + phase)). `hazardHasShape`
// says whether any is set; a bunker with none (a built course's, the range's,
// an old save's) takes the old one-liners below exactly. The shader keys on
// the same: renderer.js writes .25 in the slot's type channel for a shaped
// bunker and [cos turn, sin turn, bend, wave4] in its shapes texel.
// HAZARD_SHAPE caps, PLACED: wave4 at most .12 and the bend's sag, out to the
// outline's reach plus a metre, at most half the bunker's longer half-axis, so
// the Phone tier's skip bound is read from the slot's own two texels (no third
// read for a far bunker): max(rx, rz) * (1 + |w2| + |w3| + w4max + sagmax) + 1.
export const HAZARD_SHAPE={w4max:.12,sagmax:.5};
export const hazardHasShape=o=>!o.banks&&!!(o.turn||o.bend||o.wave4);
const hazardSum=o=>Math.abs(o.wave2??0)+Math.abs(o.wave3??.07)+Math.abs(o.wave4??0);
// How far along its x axis a bunker's bend is a parabola.
export const hazardSpan=o=>o.rx*(1+hazardSum(o));
// The largest bend the skip bound allows a bunker (HAZARD_SHAPE): the sag at
// the bound's reach plus a metre no more than sagmax of the longer half-axis.
export function hazardBendCap(o){const m=Math.max(o.rx,o.rz),M=m*(1+Math.abs(o.wave2??0)+Math.abs(o.wave3??.07)+HAZARD_SHAPE.w4max)+1;return 2*HAZARD_SHAPE.sagmax*m/(M*M);}
const hazardWave=(o,a)=>1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase)+(o.wave4??0)*Math.sin(a*4+o.phase);
// Into the bunker's frame: turned (skipped with no turn), then unbent.
function hazardLocal(o,x,z){let ux=x-o.x,uz=z-o.z;const t=o.turn;if(t){const c=Math.cos(t),s=Math.sin(t),r=ux*c+uz*s;uz=-ux*s+uz*c;ux=r;}if(o.bend)uz-=arcSag(o.bend,hazardSpan(o),ux);return {ux,uz};}
export function outlineProfile(o,z){if(!o.banks)return {x:o.x,rx:o.rx};const f=clamp((z-o.z)/o.rz*.5+.5,0,1)*(o.banks.length-1),i=Math.min(o.banks.length-2,Math.floor(f)),t=f-i;return {x:o.banks[i].x+(o.banks[i+1].x-o.banks[i].x)*t,rx:o.banks[i].rx+(o.banks[i+1].rx-o.banks[i].rx)*t};}
// The radius ratio: under 1 inside the outline grown by `margin` metres on
// each axis, 1 on it. A bunker's wavy edge divides it; a pond's banks are the
// edge already. A shaped bunker: in its own frame.
export function outlineMetric(o,x,z,margin=0){if(hazardHasShape(o)){const u=hazardLocal(o,x,z),nx=u.ux/(o.rx+margin),nz=u.uz/(o.rz+margin);return Math.sqrt(nx*nx+nz*nz)/hazardWave(o,Math.atan2(nz,nx));}const profile=outlineProfile(o,z),nx=(x-profile.x)/(profile.rx+margin),nz=(z-o.z)/(o.rz+margin),a=Math.atan2(nz,nx);return Math.hypot(nx,nz)/(o.banks?1:1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase));}
// Inside the outline grown by `margin`.
export function outlineInside(o,x,z,margin=0){return outlineMetric(o,x,z,margin)<1;}
// The outline's point at angle `a` from the centre, grown by `margin`, as an
// offset from the centre. A shaped bunker's `a` is in its own frame; the point
// is bent, then turned, into the hole's.
export function outlinePoint(o,a,margin=0){if(hazardHasShape(o)){const E=hazardWave(o,a);let x=Math.cos(a)*(o.rx+margin)*E,z=Math.sin(a)*(o.rz+margin)*E;if(o.bend)z+=arcSag(o.bend,hazardSpan(o),x);const t=o.turn;if(!t)return {x,z};const c=Math.cos(t),s=Math.sin(t);return {x:x*c-z*s,z:x*s+z*c};}if(o.banks){const z=o.z+Math.sin(a)*(o.rz+margin),p=outlineProfile(o,z);return {x:p.x-o.x+Math.cos(a)*(p.rx+margin),z:z-o.z};}return {x:Math.cos(a)*(o.rx+margin)*(1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase)),z:Math.sin(a)*(o.rz+margin)*(1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase))};}
// The signed distance in metres (negative inside): the radius ratio against
// the edge, scaled back to metres along the ray from the centre -- the
// shader's own measure (OUTLINE_GLSL hazardDist). For a bunker this is the
// old surface-field.js bunkerDistance, unchanged; a pond's banks are its edge.
export function outlineDistance(o,x,z){
 if(o.banks){const p=outlineProfile(o,z),qx=(x-p.x)/p.rx,qz=(z-o.z)/o.rz,q=Math.hypot(qx,qz);return (q-1)*Math.hypot(x-o.x,z-o.z)/Math.max(q,1e-4);}
 if(hazardHasShape(o)){const u=hazardLocal(o,x,z),qx=u.ux/o.rx,qz=u.uz/o.rz,q=Math.sqrt(qx*qx+qz*qz);return (q-hazardWave(o,Math.atan2(qz,qx)))*Math.sqrt(u.ux*u.ux+u.uz*u.uz)/Math.max(q,1e-4);}
 const qx=(x-o.x)/o.rx,qz=(z-o.z)/o.rz,a=Math.atan2(qz,qx),q=Math.hypot(qx,qz);
 const edge=1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase);
 return (q-edge)*Math.hypot(x-o.x,z-o.z)/Math.max(q,1e-4);
}
// THE TIGHTEST BEND OF A SHAPED BUNKER'S EDGE (step 4), metres, as greenFormBend
// reads a green's: the smallest radius of curvature, outward and inward, from
// the edge's own derivatives at `n` angles (a turn changes no curvature), and
// `star`: every ray from the centre crosses the outline once. course.js's fit
// holds `tightest` at or over HAZARD_BEND_FLOOR (course.js; PLACED).
export function hazardBend(o,n=720){
 const A=o.rx,B=o.rz,k=o.bend??0,L=k?hazardSpan(o):0,w2=o.wave2??0,w3=o.wave3??.07,w4=o.wave4??0,p=o.phase??0;
 let outward=Infinity,inward=Infinity,star=true;
 for(let i=0;i<n;i++){
  const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);
  const E=1+w2*Math.sin(a*2+p)+w3*Math.sin(a*3+p)+w4*Math.sin(a*4+p),E1=2*w2*Math.cos(a*2+p)+3*w3*Math.cos(a*3+p)+4*w4*Math.cos(a*4+p),E2=-4*w2*Math.sin(a*2+p)-9*w3*Math.sin(a*3+p)-16*w4*Math.sin(a*4+p);
  let x=A*E*c,z=B*E*s,x1=A*(E1*c-E*s),x2=A*(E2*c-2*E1*s-E*c),z1=B*(E1*s+E*c),z2=B*(E2*s+2*E1*c-E*s);
  if(k){const sl=k*Math.max(-L,Math.min(L,x)),cv=Math.abs(x)<L?k:0;z+=arcSag(k,L,x);z2+=cv*x1*x1+sl*x2;z1+=sl*x1;}
  if(x*z1-z*x1<=0)star=false;
  const speed=Math.sqrt(x1*x1+z1*z1),cross=x1*z2-z1*x2;
  if(Math.abs(cross)<1e-12)continue;
  const R=speed*speed*speed/Math.abs(cross);
  if(cross>0)outward=Math.min(outward,R);else inward=Math.min(inward,R);
 }
 return {outward,inward,tightest:Math.min(outward,inward),star};
}
// The farthest the outline grown by `margin` reaches from the centre, metres:
// a bound on every outlinePoint. Read for a shaped bunker (step 4) by the
// refine boxes, the basin reach, the play-ground boxes, the surface field and
// freeze.js; a plain one keeps their old arithmetic. A shaped bunker adds its
// bend's sag at the reach along its x axis.
export function outlineReach(o,margin=0){
 if(hazardHasShape(o)){const S=1+hazardSum(o),X=(o.rx+margin)*S;return (Math.max(o.rx,o.rz)+margin)*S+Math.abs(o.bend??0)*X*X/2;}
 if(o.banks){let x=0;for(const b of o.banks)x=Math.max(x,Math.abs(b.x-o.x)+b.rx);return Math.hypot(x+margin,o.rz+margin);}
 return Math.max(o.rx,o.rz)*(1+Math.abs(o.wave2??0)+Math.abs(o.wave3??.07))+margin*(1+Math.abs(o.wave2??0)+Math.abs(o.wave3??.07));
}

// ---- A pond's form (pond-sharp-points; generator 151) ----------------------
// The owner, 19 December 2026, of the pointed pond ends: "Yes round them. And
// also work on them looking less "elliptical "". A generated hole pond keeps its
// banks (257 rows along the hole, each an across-hole centre and half-width,
// read by every outline function above and by the ground shader's bank rows),
// so every reader still agrees; only the rows are made differently.
//  - The anchor (the semi-rough's edge the near bank is laid from) is taken as
//    its farthest-from-play value over `anchorReach` metres either way, then
//    blurred over `anchorBlur` metres: a kink or a step in the corridor's edge
//    no longer makes a corner in the water, and the bank never comes nearer
//    play than the edge it was laid from.
//  - The width's four drawn sizes are joined by one smooth cubic, not three
//    smoothsteps (they made a crease at each third).
//  - `fullness` (a row's half-width grows by (1 + k u^2), the area held): the
//    ends of a pond are blunt, a bean or a rounded oblong, not a lens's point.
//  - `bend`: the pond bowed away from play (its middle or its two ends pushed
//    out), a kidney or a crescent; `bay`: one soft bay in the far shore.
//  - Rounded as a closed loop (`roundRows`): the outline walked round at a
//    quarter metre a step, its x and z each blurred along the loop over
//    `sigma` metres (a blur of a closed curve has no ends, so no point), then
//    cut back into the 257 rows; the rows' own ends stay the ends.
//  - No new water in play, by one rigid move across the hole (no bend added):
//    a pond whose old outline stood `playGap` metres or more off the fairway's
//    edge stays at least that far off it; one that reached nearer (a bite, a
//    carry to the green) has its nearest point where the old one's was (a shot
//    over that water is still over water), then moves off play until it
//    covers no more of the fairway than the old outline did. (Row by row,
//    never nearer than the old outline, was built first: it pulled a carry's
//    rounded near end back off the line, and the Challenge Course lost its
//    shot over the water.)
//  - Fitted like a bunker: the tightest bend over a metre of shore, and over
//    half a metre, at least `floor` (2.05 m, the bunkers' floor), and aimed at
//    `aim` (0.12) of the smaller of the pond's mean half-width and rz where
//    that is more (a 2 m point on a 90 m pond still reads as a point from
//    above, and its bank drew a wedge past it; Classic Parkland FAIRWAY hole
//    8, the owner's circled spot); the best of the tries is kept; on a miss the
//    blur grows by half `sigma`, fullness rises by .1 (to .5 at most), bend, bay
//    and the four sizes' spread ease to 0.6 of what they were, and it is tried
//    again (`tries`). The blur alone does not round a narrow pond's ends (it
//    pulls the sides in as much as the point); the fullness does. A pond cut
//    down later (course.js shrinkPond), a lake and a pond a creek ends in are
//    held to the same floor by `pondRound`.
// `strength` scales fullness, bend and bay together: 0 is today's lens with the
// creases and kinks taken out; .5 the mild form; 1 the bolder one. PLACED, all.
export const POND_FORM={strength:.5,floor:2.05,aim:.12,span:1,sigma:1.5,fullness:.42,bend:.4,bay:.45,anchorReach:3,anchorBlur:2,playGap:1,tries:8,narrow:2.2,aspect:1.6,lean:1,endShare:1/3};
const smoothStep=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
// The tightest bend of a pond's outline, metres: the outline at `n` angles,
// resampled every span/4 metres of shore, the turn between directions `span`
// metres apart, R = span / turn. `at` is where (degrees round the centre).
export function pondBend(o,n=2048,span=POND_FORM.span){
 const P=[];for(let i=0;i<n;i++){const p=outlinePoint(o,i/n*2*Math.PI);P.push(p.x,p.z);}
 const L=[0];for(let i=0;i<n;i++){const j=(i+1)%n;L.push(L[i]+Math.hypot(P[j*2]-P[i*2],P[j*2+1]-P[i*2+1]));}
 const total=L[n],ds=span/4,m=Math.max(8,Math.floor(total/ds)),Q=[];
 for(let k=0,i=0;k<m;k++){const t=k/m*total;while(L[i+1]<t)i++;const j=(i+1)%n,f=(t-L[i])/Math.max(1e-9,L[i+1]-L[i]);Q.push([P[i*2]+(P[j*2]-P[i*2])*f,P[i*2+1]+(P[j*2+1]-P[i*2+1])*f]);}
 const dir=Q.map((q,k)=>{const r=Q[(k+1)%m];return Math.atan2(r[1]-q[1],r[0]-q[0]);});
 const turn=dir.map((d,k)=>{let a=dir[(k+1)%m]-d;while(a>Math.PI)a-=2*Math.PI;while(a<-Math.PI)a+=2*Math.PI;return a;});
 const w=Math.max(1,Math.round(span/(total/m)));let tight=Infinity,at=0,sum=0;
 for(let k=0;k<w;k++)sum+=turn[k];
 for(let k=0;k<m;k++){const R=span/Math.max(1e-9,Math.abs(sum));if(R<tight){tight=R;at=k;}sum+=turn[(k+w)%m]-turn[k];}
 const q=Q[at];return {tightest:tight,at:(Math.atan2(q[1],q[0])*180/Math.PI+360)%360,length:total};
}
// A pond's rows (see above). `anchor(z)`: the semi-rough's edge across the
// hole at z (the old anchor); `edge(z)`: the fairway's own edge, for the play
// rule; `variation`: the four sizes drawn; `form`: {strength, bend (-1..1),
// bay (0..1), bayAt (-1..1)}, drawn on ':pond-form:' by the caller.
//
// A NARROW POND IS MADE SHORTER AND WIDER (the owner, 19 December 2026: "My answer
// is C", C being "Mild, plus one more round on the narrow ponds, letting them
// become shorter and wider so they stop looking like ovals"). A form lying across
// its hole whose long half-extent is over `narrow` times its short one (pondAspect,
// along its principal axes) is built again with its rows' length times s and their
// radius over s (s = sqrt(aspect / `aspect`), so the drawn area is about held), its
// two long sides made unlike: its rows fuller toward one end than the other (`lean`,
// from its bend draw, which across the hole only sheared it), one long side
// straighter, the other bowed; the fit aims at `endShare` of its short half-width.
// The near bank stays on the same anchor; the play rule caps its fairway water at
// the mild form's as well as the lens's (`wetCap`). Tried where it stands, then
// grown away from one end only, then at half the stretch; kept where its aspect is
// at least a tenth less and `accept(o, mild)` (course.js) passes it: no nearer a
// landing than the lens or the mild form, as clear of the green and the tees as the
// refusals ask, no more fairway water on a half-metre grid. Else the mild form
// stands. A carry (`narrow: false`) and a pond along its hole are left mild. PLACED.
export function pondForm(args){
 const mild=pondFormCore(args);
 const F=POND_FORM,o=mild;if(!o||!(F.narrow>1))return mild;
 let lo=Infinity,hi=-Infinity;for(let j=0;j<o.banks.length;j++){const u=j/(o.banks.length-1)*2-1,s=Math.sqrt(Math.max(0,1-u*u)),b=o.banks[j];lo=Math.min(lo,b.x-b.rx*s);hi=Math.max(hi,b.x+b.rx*s);}
 const across=(hi-lo)/2,aspect=pondAspect(o);
 if(aspect<=F.narrow)return mild;
 const wetCap=pondFormWet(mild,args),st=args.form?.strength??F.strength,full=Math.sqrt(aspect/F.aspect),wide=across>o.rz;
 // Only a pond lying across its hole, and not a carry (its water is the shot across it; shrunk
 // later to fit its ground, a longer carry put more water on the fairway). A narrow pond along
 // the hole, widened, stood out over steeper ground and one was lost (Desert Mountain S2 hole 2).
 if(!wide||args.narrow===false)return mild;
 // Each stretch is tried where it stands, then with one end held where the mild form's was (the
 // pond grown only the other way: a pond by the green grows away from it).
 for(const s of [full,(1+full)/2]){const grow=wide?args.rz*(s-1):0;
  for(const dz of [0,grow,-grow]){
   const c=pondFormCore({...args,z:args.z+dz,lensZ:args.z,wetCap,aim:F.endShare,stretch:wide?[s,1/s]:[1/s,s],lean:wide?clamp(F.lean*2*st*(args.form?.bend??0),-1,1):0});
   // Refused, it is moved off play half a metre at a time (2 m at most) and asked again: a
   // few quarter metres of fairway water more than the mild form refused Lowcountry EGRET hole 4.
   if(c&&pondAspect(c)<=aspect*.9)for(const d of [0,.5,1,1.5,2]){
    const cs=d?{...c,banks:c.banks.map(b=>({x:b.x+args.side*d,rx:b.rx}))}:c;
    if(!args.accept||args.accept(cs,mild))return {...cs,stretch:s};}
   if(!grow)break;}
 }
 return mild;
}
// A form's aspect: its long half-extent over its short one, along the principal axes of its water.
export function pondAspect(o){
 const n=256,P=[],x0=o.banks[(o.banks.length-1)>>1].x,f={x:x0,z:o.z,rz:o.rz,banks:o.banks};for(let i=0;i<n;i++){const q=outlinePoint(f,i/n*2*Math.PI);P.push([q.x,q.z]);}
 let cx=0,cz=0;for(const q of P){cx+=q[0]/n;cz+=q[1]/n;}let sxx=0,szz=0,sxz=0;for(const q of P){const dx=q[0]-cx,dz=q[1]-cz;sxx+=dx*dx;szz+=dz*dz;sxz+=dx*dz;}
 const th=.5*Math.atan2(2*sxz,sxx-szz),ux=Math.cos(th),uz=Math.sin(th);let a0=Infinity,a1=-Infinity,b0=Infinity,b1=-Infinity;
 for(const q of P){const a=(q[0]-cx)*ux+(q[1]-cz)*uz,b=-(q[0]-cx)*uz+(q[1]-cz)*ux;a0=Math.min(a0,a);a1=Math.max(a1,a);b0=Math.min(b0,b);b1=Math.max(b1,b);}
 return Math.max(a1-a0,b1-b0)/Math.max(1e-9,Math.min(a1-a0,b1-b0));
}
// A form's water on the fairway, m2: row by row, the part of each row nearer play than the fairway's edge.
export function pondFormWet(o,{side,edge}){let a=0;const N=o.banks.length;for(let j=0;j<N;j++){const u=j/(N-1)*2-1,s=Math.sqrt(Math.max(0,1-u*u)),b=o.banks[j],e=side*edge(o.z+u*o.rz),n=side*b.x-b.rx*s-e,f=side*b.x+b.rx*s-e;a+=Math.max(0,Math.min(0,f)-n)*o.rz/((N-1)/2);}return a;}
function pondFormCore({z,lensZ=z,rz:lensRz,rx:lensRx,side,gap,variation,anchor,edge,form={},stretch=[1,1],wetCap=Infinity,lean=0,aim=POND_FORM.aim}){
 const F=POND_FORM,st=form.strength??F.strength,N=257,rz=lensRz*stretch[0],rx=lensRx*stretch[1];
 // The anchor, away from play positive, on a half-metre grid past both ends.
 const pad=F.anchorReach+3*F.anchorBlur,step=.5,M=Math.ceil((2*rz+2*pad)/step)+1,z0=z-rz-pad;
 const raw=new Float64Array(M);for(let i=0;i<M;i++)raw[i]=side*anchor(z0+i*step);
 const r=Math.round(F.anchorReach/step),dil=new Float64Array(M);
 for(let i=0;i<M;i++){let m=-Infinity;for(let k=Math.max(0,i-r);k<=Math.min(M-1,i+r);k++)m=Math.max(m,raw[k]);dil[i]=m;}
 const blur=(a,sig)=>{if(!(sig>0))return Float64Array.from(a);const K=Math.ceil(3*sig),o=new Float64Array(a.length);for(let i=0;i<a.length;i++){let s=0,ws=0;for(let k=-K;k<=K;k++){const j=clamp(i+k,0,a.length-1),w=Math.exp(-k*k/(2*sig*sig));s+=a[j]*w;ws+=w;}o[i]=s/ws;}return o;};
 const anc=blur(dil,F.anchorBlur/step),ancAt=zz=>{const f=clamp((zz-z0)/step,0,M-1),i=Math.min(M-2,Math.floor(f)),t=f-i;return anc[i]+(anc[i+1]-anc[i])*t;};
 const v=variation,cubic=u=>{const t=(u+1)*1.5;return clamp(-v[0]*(t-1)*(t-2)*(t-3)/6+v[1]*t*(t-2)*(t-3)/2-v[2]*t*(t-1)*(t-3)/2+v[3]*t*(t-1)*(t-2)/6,0,1);};
 const U=new Float64Array(N),S=new Float64Array(N),A=new Float64Array(N),size=new Float64Array(N);
 for(let j=0;j<N;j++){const u=j/128-1;U[j]=u;S[j]=Math.sqrt(Math.max(0,1-u*u));A[j]=ancAt(z+u*rz);size[j]=rx*(.65+.65*cubic(u));}
 let mean=0;for(let j=0;j<N;j++)mean+=size[j]/N;
 const gTip=Math.sqrt(1.25*F.floor*rz),u0=clamp(form.bayAt??0,-1,1)*.45,wb=.38;
 const build=(k,b,D,sig,vary=1)=>{
  const X=new Float64Array(N),G=new Float64Array(N),sz=j=>mean+(size[j]-mean)*vary;
  let g0=sz(0)*(1+k*(1-lean))/(1+k/4),g1=sz(N-1)*(1+k*(1+lean))/(1+k/4);const dL=Math.max(0,gTip-g0),dR=Math.max(0,gTip-g1);
  for(let j=0;j<N;j++){const u=U[j],s=S[j];
   let g=sz(j)*(1+k*u*u*(1+lean*u))/(1+k/4)+dL*(u<0?u**4:0)+dR*(u>0?u**4:0);
   const bend=Math.abs(b)*Math.min(mean,rz)*(b>0?1-u*u:u*u),bump=D*mean*Math.exp(-((u-u0)/wb)*((u-u0)/wb));
   X[j]=A[j]+gap+.75+g+bend-bump*s*s/2;G[j]=Math.max(g*.3,g-bump*s/2);}
  const r=sig>0?roundRows(X,G,z,rz,sig):{X,G,z,rz};if(!r)return null;const Xs=r.X,Gs=r.G;
  // The play rule, as one rigid move across the hole (it adds no bend). A pond the lens kept
  // `playGap` or more off the fairway's edge is kept at least that far off it. A pond whose lens
  // reached nearer (a bite, a carry to the green) has its nearest point moved to the lens's
  // nearest (so a shot over the lens's water is still over water), then back off play as far as
  // it takes to cover no more of the fairway than the lens did, row by row summed.
  const near=new Float64Array(N),far=new Float64Array(N);let nearNew=Infinity,nearOld=Infinity,wet=0;
  for(let j=0;j<N;j++){const u=j/128-1,zz=r.z+u*r.rz,s=Math.sqrt(Math.max(0,1-u*u)),e=side*edge(zz);near[j]=Xs[j]-Gs[j]*s-e;far[j]=Xs[j]+Gs[j]*s-e;nearNew=Math.min(nearNew,near[j]);
   const zo=lensZ+u*lensRz,uu=(u+1)/2,kk=Math.min(2,Math.floor(uu*3)),t=smoothStep(uu*3-kk),so=lensRx*(.65+.65*(v[kk]*(1-t)+v[kk+1]*t)),eo=side*edge(zo),no=side*anchor(zo)+gap+.75+so*(1-s)-eo;
   nearOld=Math.min(nearOld,no);wet+=Math.max(0,Math.min(0,no+2*so*s)-no)*lensRz/128;}
  wet=Math.min(wet,wetCap);
  const wetAt=d=>{let a=0;for(let j=0;j<N;j++)a+=Math.max(0,Math.min(0,far[j]+d)-(near[j]+d))*r.rz/128;return a;};
  let shift=nearOld>=F.playGap?Math.max(0,F.playGap-nearNew):nearOld-nearNew;
  if(nearOld<F.playGap&&wetAt(shift)>wet){let lo=shift,hi=shift+Math.max(1,-nearOld+1);while(wetAt(hi)>wet)hi+=4;for(let k=0;k<30;k++){const m=(lo+hi)/2;if(wetAt(m)>wet)lo=m;else hi=m;}shift=hi;}
  for(let j=0;j<N;j++)Xs[j]+=shift;
  return {z:r.z,rz:r.rz,banks:Array.from({length:N},(_,j)=>({x:side*Xs[j],rx:Gs[j]}))};
 };
 let k=F.fullness*st,b=F.bend*st*clamp(form.bend??0,-1,1),D=F.bay*st*clamp(form.bay??0,0,1),sig=F.sigma,vary=1,best=null;
 for(let t=0;t<F.tries;t++){
  const o=build(k,b,D,sig,vary),R=o?pondTight({x:o.banks[128].x,...o}):0;
  if(o&&(!best||R>best.R))best={...o,R};
  if(R>=Math.max(F.floor,aim*Math.min(mean,rz)))break;
  k=Math.min(.5,k+.1);b*=.6;D*=.6;vary*=.6;sig+=F.sigma/2;
 }
 return best??build(0,0,0,0);
}
// The tightest bend a pond's outline has, over a metre of shore and over half a metre.
export const pondTight=o=>Math.min(pondBend(o,1024,POND_FORM.span).tightest,pondBend(o,1024,POND_FORM.span/2).tightest);
// ROUND A POND'S ROWS AS A CLOSED LOOP. Rows X (centre across), G (half-width) over
// z - rz .. z + rz; the loop walked round at a quarter metre a step, x and z blurred
// round it over `sigma` metres (wrapping), grown back about its middle to the area it
// had, and cut into rows again over its own length (a new z and rz, a little shorter or
// longer than the old): a row's near and far crossings give its centre and, over the
// ellipse's sqrt(1 - u^2), its half-width; the two end rows take the end points and
// their neighbour's half-width. (Stretching the loop back to the old length was tried
// first: a strong blur shortens a narrow pond, and the stretch sharpened its ends
// again.) Null where a row crosses the loop more than twice (the shore doubles back
// along the hole: more blur).
export function roundRows(X,G,z,rz,sigma){
 const N=X.length,n=1024,P=[];
 for(let i=0;i<n;i++){const a=i/n*2*Math.PI,f=(Math.sin(a)+1)/2*(N-1),j=Math.min(N-2,Math.floor(f)),t=f-j;P.push([X[j]+(X[j+1]-X[j])*t+Math.cos(a)*(G[j]+(G[j+1]-G[j])*t),z+Math.sin(a)*rz]);}
 const L=[0];for(let i=0;i<n;i++){const q=P[(i+1)%n],p=P[i];L.push(L[i]+Math.hypot(q[0]-p[0],q[1]-p[1]));}
 const total=L[n],m=Math.max(64,Math.round(total/.25)),Q=[];
 for(let k=0,i=0;k<m;k++){const t=k/m*total;while(L[i+1]<t)i++;const q=P[(i+1)%n],p=P[i],f=(t-L[i])/Math.max(1e-9,L[i+1]-L[i]);Q.push([p[0]+(q[0]-p[0])*f,p[1]+(q[1]-p[1])*f]);}
 const sp=sigma/(total/m),K=Math.min(Math.floor(m/2)-1,Math.ceil(3*sp)),w=[];let ws=0;for(let k=-K;k<=K;k++){const v=Math.exp(-k*k/(2*sp*sp));w.push(v);ws+=v;}
 const B=Q.map((_,i)=>{let x=0,y=0;for(let k=-K;k<=K;k++){const q=Q[((i+k)%m+m)%m],v=w[k+K];x+=q[0]*v;y+=q[1]*v;}return [x/ws,y/ws];});
 // A blur draws a loop in; it is grown back about its middle to the area it had.
 const area=L=>{let s=0;for(let i=0;i<L.length;i++){const p=L[i],q=L[(i+1)%L.length];s+=p[0]*q[1]-q[0]*p[1];}return Math.abs(s)/2;};
 let cx=0,cz=0;for(const q of B){cx+=q[0]/m;cz+=q[1]/m;}const grow=Math.sqrt(area(Q)/Math.max(1e-9,area(B)));for(const q of B){q[0]=cx+(q[0]-cx)*grow;q[1]=cz+(q[1]-cz)*grow;}
 let lo=Infinity,hi=-Infinity,iLo=0,iHi=0;for(let i=0;i<m;i++){if(B[i][1]<lo){lo=B[i][1];iLo=i;}if(B[i][1]>hi){hi=B[i][1];iHi=i;}}
 const Z=(lo+hi)/2,RZ=(hi-lo)/2,OX=new Float64Array(N),OG=new Float64Array(N);
 for(let j=1;j<N-1;j++){const zz=Z+(j/(N-1)*2-1)*RZ;let a=Infinity,b=-Infinity,c=0;
  for(let i=0;i<m;i++){const p=B[i],q=B[(i+1)%m];if((p[1]<zz)===(q[1]<zz))continue;c++;const x=p[0]+(q[0]-p[0])*(zz-p[1])/(q[1]-p[1]);a=Math.min(a,x);b=Math.max(b,x);}
  if(c!==2)return null;const u=j/(N-1)*2-1;OX[j]=(a+b)/2;OG[j]=Math.max(.02,(b-a)/2/Math.sqrt(1-u*u));}
 OX[0]=B[iLo][0];OX[N-1]=B[iHi][0];OG[0]=OG[1];OG[N-1]=OG[N-2];
 return {X:OX,G:OG,z:Z,rz:RZ};
}
// A pond made another way (a lake, a pond a creek ends in, one cut down after its
// form) held to the same floor: its rows rounded (roundRows) with a growing blur until
// its tightest bend is at least POND_FORM.floor; rows that already hold it come back
// unchanged.
export function pondRound(o){
 if(pondTight(o)>=POND_FORM.floor)return {z:o.z,rz:o.rz,banks:o.banks};
 const X=Float64Array.from(o.banks,b=>b.x),G=Float64Array.from(o.banks,b=>b.rx);let best=null;
 for(let t=1;t<=POND_FORM.tries;t++){const r=roundRows(X,G,o.z,o.rz,POND_FORM.sigma*t);if(!r)continue;
  const q={z:r.z,rz:r.rz,banks:Array.from(r.X,(x,j)=>({x,rx:r.G[j]}))},R=pondTight({x:o.x,...q});if(!best||R>best.R)best={...q,R};if(R>=POND_FORM.floor)break;}
 return best??{z:o.z,rz:o.rz,banks:o.banks};
}

// ---- The ground round a pond (pond-sharp-points; generator 151) ------------
// The owner, 19 December 2026: "we now have pointed edges in the land around the
// edge of the ponds as well". Every band round a pond (the cut bank, the brown
// soil, the semi-rough brought round the shore, the 12 m kept clear of tall grass
// and blowouts, the shelf) is a distance from the shore. That distance used to be
// read along the line from the pond's centre, from the row at the point's own z,
// and the rows stop dead at the pond's two ends: past an end every point read the
// end row, so each band's outer edge came to a point where it crossed that row,
// however round the water was (98 of 102 ponds on 31 courses; RESEARCH.md, *The
// land round a pond*). Now a point outside the water is placed on the shore by the
// pond's own angle a: p = P(a) + m (cos a, sin a), P(a) the shore at a (the row at
// z0 + rz sin a, as outlinePoint draws it), and m is its distance. The bands are
// then the shore moved out along those directions, which turn one way all round,
// so no band edge bends tighter than the shore does (the bend measured over a
// metre of edge, as pondBend). Solved by `steps` Newton steps from the old
// measure's answer, the same steps in JS and in the ground shader (OUTLINE_GLSL
// pondStepG), so the painted band and the played one agree. Inside the water the
// old measure stands (the bed, the ramp, the deep tint): nothing there moves.
//  - A pond whose shore leans too far from its own angle (the cosine between the
//    direction cos a, sin a and the shore's outward normal under `lean` anywhere:
//    a band measured that way would be pinched to under `lean` of its width, the
//    bank's cut steeper by as much) keeps the old measure (`pondShoreRays` false;
//    the shader reads that from the pond's hazard slot).
//  - `gate`: the shader takes the steps only where the old measure is under it;
//    past it every painted band is done at the default semi-rough (the widest,
//    the semi-rough brought round the water, reaches the band's outer edge, at most
//    16 m, plus the semi-rough's width: 22 m at the default 6 m, 31 m at the widest
//    15 m, where 48 m is short: 53.2 m wanted); the new measure is over 22 m wherever the
//    old one is over 39 m on 102 ponds of 31 courses). Not brought in: at the
//    default semi-rough the bands with their 2 m rounding reach 24 m, which the
//    old measure passes only past 41.7 m. `steps`: three are off by up to 0.19 m
//    within 22 m of the shore, four by 2 mm (98 ponds). The cost is the steps'
//    pixels only so long as ground.js reads their row with textureLod (RESEARCH.md,
//    *The land round a pond, and narrow ponds*, the cost). PLACED, all.
//  - k (the directions' ellipse, `ks`): 4 of those 102 ponds (one pond, the same
//    on four landscapes) lean too far at every k and keep the old measure.
export const POND_SHORE={steps:4,lean:.35,gate:48,ks:[1,.8,.62,.48,.37,.28,.2,.14,1.25,1.6,2.1,2.8,3.8]};
// A pond's row at z: the centre X and radius G of the rows' ellipse, and their
// slopes along z (the piece of the rows z falls in).
export function pondRow(o,z){const B=o.banks,N=B.length-1,f=clamp((z-o.z)/o.rz*.5+.5,0,1)*N,i=Math.min(N-1,Math.floor(f)),t=f-i,h=2*o.rz/N;return {X:B[i].x+(B[i+1].x-B[i].x)*t,G:B[i].rx+(B[i+1].rx-B[i].rx)*t,dX:(B[i+1].x-B[i].x)/h,dG:(B[i+1].rx-B[i].rx)/h};}
// One Newton step of p = P(a) + m e(a), e(a) = (cos a, k sin a) / its length (the
// normal of an ellipse of half-axes rz, k rz: it turns one way all round, for any
// k): u the point less (0, z0); X, G, dX, dG the row at z0 + rz sin a. Returns
// [a, m]. OUTLINE_GLSL pondStepG is its twin.
export function pondShoreStep(ux,uz,rz,k,a,m,X,G,dX,dG){
 const c=Math.cos(a),s=Math.sin(a),L=Math.hypot(c,k*s),ex=c/L,ez=k*s/L,dx=-s/L,dz=k*c/L,t=ex*dx+ez*dz,dex=dx-ex*t,dez=dz-ez*t;
 const Px=dX*rz*c-s*G+c*c*dG*rz,Pz=rz*c,fx=X+c*G+m*ex-ux,fz=rz*s+m*ez-uz;
 const j11=Px+m*dex,j21=Pz+m*dez,det=j11*ez-ex*j21;
 return [a-(fx*ez-ex*fz)/det,m-(j11*fz-j21*fx)/det];
}
// How a pond's bands are measured (above): the k whose directions lean least from
// the shore's own normal, tried from POND_SHORE.ks; 0 where even the best leans
// more than `lean` (the old measure). Kept with its rows.
const SHORE_RAYS=new WeakMap();
export function pondShoreK(o){
 if(!o.banks)return 0;
 const hit=SHORE_RAYS.get(o);if(hit&&hit.banks===o.banks&&hit.z===o.z&&hit.rz===o.rz)return hit.k;
 const n=1024,T=[];for(let i=0;i<n;i++){const a=i/n*2*Math.PI,c=Math.cos(a),s=Math.sin(a),r=pondRow(o,o.z+s*o.rz),Px=r.dX*o.rz*c-s*r.G+c*c*r.dG*o.rz,Pz=o.rz*c,L=Math.hypot(Px,Pz);if(L>1e-9)T.push([c,s,Pz/L,-Px/L]);}
 let best=0,lean=-Infinity;
 for(const k of POND_SHORE.ks){let least=Infinity;for(const [c,s,nx,nz] of T){const L=Math.hypot(c,k*s);least=Math.min(least,(c*nx+k*s*nz)/L);}if(least>lean){lean=least;best=k;}}
 const k=lean>=POND_SHORE.lean?best:0;
 SHORE_RAYS.set(o,{banks:o.banks,z:o.z,rz:o.rz,k});return k;
}
// THE DISTANCE FROM A POND'S SHORE, metres (negative inside), for every band round
// it: the old measure inside the water and on a pond that keeps it, else m above.
// `gated`: as the shader takes it (the old measure past POND_SHORE.gate).
export function pondShore(o,x,z,gated=false){
 const p=outlineProfile(o,z),qx=(x-p.x)/p.rx,qz=(z-o.z)/o.rz,q=Math.hypot(qx,qz),old=(q-1)*Math.hypot(x-o.x,z-o.z)/Math.max(q,1e-4);
 if(q<=1||gated&&old>=POND_SHORE.gate)return old;
 const k=pondShoreK(o);if(!k)return old;
 // Started at the angle the rows' ellipse grown by the old answer gives (the plain angle of
 // the radius ratio left a narrow pond's far points unsolved in four steps).
 let a=Math.atan2((z-o.z)/(o.rz+k*old),(x-p.x)/(p.rx+old)),m=old;
 for(let j=0;j<POND_SHORE.steps;j++){const r=pondRow(o,o.z+Math.sin(a)*o.rz);[a,m]=pondShoreStep(x,z-o.z,o.rz,k,a,m,r.X,r.G,r.dX,r.dG);}
 return m;
}
// The point m metres out from the shore at a, as an offset from the centre (outlinePoint's frame):
// where the bands' edges lie; the old ray's point on a pond that keeps the old measure.
export function pondShorePoint(o,a,m){
 const q=outlinePoint(o,a),k=pondShoreK(o);if(!k){const r=Math.hypot(q.x,q.z);return {x:q.x*(1+m/r),z:q.z*(1+m/r)};}
 const c=Math.cos(a),s=Math.sin(a),L=Math.hypot(c,k*s);return {x:q.x+m*c/L,z:q.z+m*k*s/L};
}

// ---- The ground shader's twin -----------------------------------------------
// Pure arithmetic, no texture reads (the bank lookup stays in ground.js). The
// same operations as greenEdge / greenOutlineDistance and the bunker's
// outlineDistance above; tests/outline.test.mjs evaluates this text in JS and
// compares it with them over a grid. No backticks in it: it is a template
// string inside ground.js's.
//  greenEdgeG: one plus a green's three waves at angle a (phase ph).
//  greenDistG: the signed distance from u (pixel less the green's centre, in
//   the hole's frame) to a green of the given size, aspect, turn and waves
//   (w = w2, w3, w5); the turn is skipped when zero.
//  greenFormDistG (step 3b): a green with a kind, the same arguments and its
//   shapes texel s = [bend, w4, bay angle, bay depth]: greenFormDistance's
//   two passes of greenFormValueG (the outline's value and its gradient in
//   metres, as a vec3), every term of it skipped when zero.
//  hazardEdgeG: one plus a bunker's two waves at q's angle.
//  hazardDistG: the radius ratio q against edge, scaled to metres by dist,
//   the pixel's distance from the centre.
//  hazardFrameG (step 4): u (pixel less the centre) into a shaped bunker's
//   frame, from its shapes texel sh = [cos turn, sin turn, bend, w4]: turned
//   (no trig: the texel holds the cosine and sine), then unbent over the span
//   rx * (1 + w), w the sum of the waves' sizes. hazardEdge4G: the edge with
//   the fourth wave.
//  pondStepG: one step of pondShore (pondShoreStep, operation for operation),
//   from the pond's row read at z0 + rz sin a (ground.js reads it, the loop is
//   there).
export const OUTLINE_GLSL=`float greenEdgeG(float a,float ph,vec3 w){return 1.+w.x*sin(a*2.+ph)+w.y*sin(a*3.+ph)+w.z*cos(a*5.);}
 float greenDistG(vec2 u,float turn,float size,float aspect,float ph,vec3 w){if(turn!=0.){float cs=cos(turn),sn=sin(turn);u=vec2(u.x*cs+u.y*sn,-u.x*sn+u.y*cs);}vec2 g=vec2(u.x/aspect,u.y);return length(g)-size*greenEdgeG(atan(g.y,g.x),ph,w);}
 float greenArcSagG(float k,float L,float s){float c=clamp(s,-L,L);return k*(c*s-c*c/2.);}
 vec3 greenFormValueG(float ux,float uz,float size,float aspect,float ph,vec3 w,vec4 s){float k=s.x,slope=0.;if(k!=0.){float L=size*max(aspect,1.)*(1.+abs(w.x)+abs(w.y)+abs(w.z)+abs(s.y));if(aspect>=1.){uz-=greenArcSagG(k,L,ux);slope=k*clamp(ux,-L,L);}else{ux-=greenArcSagG(k,L,uz);slope=k*clamp(uz,-L,L);}}float gx=ux/aspect,gz=uz,r=sqrt(gx*gx+gz*gz),a=atan(gz,gx);float s2=sin(a*2.+ph),c2=cos(a*2.+ph),s3=sin(a*3.+ph),c3=cos(a*3.+ph);float e=1.+w.x*s2+w.y*s3+w.z*cos(a*5.)+s.y*cos(a*4.),e1=2.*w.x*c2+3.*w.y*c3-5.*w.z*sin(a*5.)-4.*s.y*sin(a*4.);if(s.w!=0.){float D=a-s.z,h=.5+.5*cos(D),h1=-.5*sin(D),h4=h*h*h*h;e-=s.w*h4*h*h;e1-=s.w*6.*h4*h*h1;}float F=r-size*e,q=size*e1/max(r,.5*size*e),ca=r>0.?gx/r:1.,sa=r>0.?gz/r:0.;float fx=(ca+q*sa)/aspect,fz=sa-q*ca;if(k!=0.){if(aspect>=1.)fx-=slope*fz;else fz-=slope*fx;}return vec3(F,fx,fz);}
 float greenFormDistG(vec2 u,float turn,float size,float aspect,float ph,vec3 w,vec4 s){if(turn!=0.){float cs=cos(turn),sn=sin(turn);u=vec2(u.x*cs+u.y*sn,-u.x*sn+u.y*cs);}vec3 a=greenFormValueG(u.x,u.y,size,aspect,ph,w,s);float la=sqrt(a.y*a.y+a.z*a.z),d1=a.x/la;vec3 b=greenFormValueG(u.x-a.y/la*d1,u.y-a.z/la*d1,size,aspect,ph,w,s);return d1+b.x/sqrt(b.y*b.y+b.z*b.z);}
 float hazardEdgeG(vec2 q,float ph,float w2,float w3){float a=atan(q.y,q.x);return 1.+w2*sin(a*2.+ph)+w3*sin(a*3.+ph);}
 float hazardDistG(vec2 q,float edge,float dist){return (length(q)-edge)*dist/max(length(q),.0001);}
 vec2 hazardFrameG(vec2 u,float rx,float w,vec4 sh){u=vec2(u.x*sh.x+u.y*sh.y,-u.x*sh.y+u.y*sh.x);if(sh.z!=0.)u.y-=greenArcSagG(sh.z,rx*(1.+w),u.x);return u;}
 float hazardEdge4G(vec2 q,float ph,float w2,float w3,float w4){float a=atan(q.y,q.x);return 1.+w2*sin(a*2.+ph)+w3*sin(a*3.+ph)+w4*sin(a*4.+ph);}
 vec2 pondStepG(vec2 u,float rz,float k,float a,float m,float X,float G,float dX,float dG){float c=cos(a),s=sin(a),L=sqrt(c*c+k*k*s*s),ex=c/L,ez=k*s/L,dx=-s/L,dz=k*c/L,t=ex*dx+ez*dz,dex=dx-ex*t,dez=dz-ez*t;float Px=dX*rz*c-s*G+c*c*dG*rz,Pz=rz*c,fx=X+c*G+m*ex-u.x,fz=rz*s+m*ez-u.y;float j11=Px+m*dex,j21=Pz+m*dez,det=j11*ez-ex*j21;return vec2(a-(fx*ez-ex*fz)/det,m-(j11*fz-j21*fx)/det);}`;
