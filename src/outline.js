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
export const OUTLINE_GLSL=`float greenEdgeG(float a,float ph,vec3 w){return 1.+w.x*sin(a*2.+ph)+w.y*sin(a*3.+ph)+w.z*cos(a*5.);}
 float greenDistG(vec2 u,float turn,float size,float aspect,float ph,vec3 w){if(turn!=0.){float cs=cos(turn),sn=sin(turn);u=vec2(u.x*cs+u.y*sn,-u.x*sn+u.y*cs);}vec2 g=vec2(u.x/aspect,u.y);return length(g)-size*greenEdgeG(atan(g.y,g.x),ph,w);}
 float greenArcSagG(float k,float L,float s){float c=clamp(s,-L,L);return k*(c*s-c*c/2.);}
 vec3 greenFormValueG(float ux,float uz,float size,float aspect,float ph,vec3 w,vec4 s){float k=s.x,slope=0.;if(k!=0.){float L=size*max(aspect,1.)*(1.+abs(w.x)+abs(w.y)+abs(w.z)+abs(s.y));if(aspect>=1.){uz-=greenArcSagG(k,L,ux);slope=k*clamp(ux,-L,L);}else{ux-=greenArcSagG(k,L,uz);slope=k*clamp(uz,-L,L);}}float gx=ux/aspect,gz=uz,r=sqrt(gx*gx+gz*gz),a=atan(gz,gx);float s2=sin(a*2.+ph),c2=cos(a*2.+ph),s3=sin(a*3.+ph),c3=cos(a*3.+ph);float e=1.+w.x*s2+w.y*s3+w.z*cos(a*5.)+s.y*cos(a*4.),e1=2.*w.x*c2+3.*w.y*c3-5.*w.z*sin(a*5.)-4.*s.y*sin(a*4.);if(s.w!=0.){float D=a-s.z,h=.5+.5*cos(D),h1=-.5*sin(D),h4=h*h*h*h;e-=s.w*h4*h*h;e1-=s.w*6.*h4*h*h1;}float F=r-size*e,q=size*e1/max(r,.5*size*e),ca=r>0.?gx/r:1.,sa=r>0.?gz/r:0.;float fx=(ca+q*sa)/aspect,fz=sa-q*ca;if(k!=0.){if(aspect>=1.)fx-=slope*fz;else fz-=slope*fx;}return vec3(F,fx,fz);}
 float greenFormDistG(vec2 u,float turn,float size,float aspect,float ph,vec3 w,vec4 s){if(turn!=0.){float cs=cos(turn),sn=sin(turn);u=vec2(u.x*cs+u.y*sn,-u.x*sn+u.y*cs);}vec3 a=greenFormValueG(u.x,u.y,size,aspect,ph,w,s);float la=sqrt(a.y*a.y+a.z*a.z),d1=a.x/la;vec3 b=greenFormValueG(u.x-a.y/la*d1,u.y-a.z/la*d1,size,aspect,ph,w,s);return d1+b.x/sqrt(b.y*b.y+b.z*b.z);}
 float hazardEdgeG(vec2 q,float ph,float w2,float w3){float a=atan(q.y,q.x);return 1.+w2*sin(a*2.+ph)+w3*sin(a*3.+ph);}
 float hazardDistG(vec2 q,float edge,float dist){return (length(q)-edge)*dist/max(length(q),.0001);}
 vec2 hazardFrameG(vec2 u,float rx,float w,vec4 sh){u=vec2(u.x*sh.x+u.y*sh.y,-u.x*sh.y+u.y*sh.x);if(sh.z!=0.)u.y-=greenArcSagG(sh.z,rx*(1.+w),u.x);return u;}
 float hazardEdge4G(vec2 q,float ph,float w2,float w3,float w4){float a=atan(q.y,q.x);return 1.+w2*sin(a*2.+ph)+w3*sin(a*3.+ph)+w4*sin(a*4.+ph);}`;
