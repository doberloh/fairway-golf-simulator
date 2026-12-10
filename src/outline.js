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
// The green's edge, metres in its stretched frame, at angle `a`: its size
// times one plus three waves (2 and 3 with the hole's phase, 5 without).
export function greenEdge(g,a){return (g.greenSize??17)*(1+(g.greenWave2??0)*Math.sin(a*2+g.phase)+(g.greenWave3??.075)*Math.sin(a*3+g.phase)+(g.greenWave5??.045)*Math.cos(a*5));}
// The signed distance to one green's edge (negative inside), measured as the
// paint measures it: turned into the green's frame (skipped with no turn),
// across the hole shrunk by the aspect, then the radius less the edge there.
export function greenOutlineDistance(g,x,z){const c=g.green??g.pin,t=g.greenTurn;let ux=x-c.x,uz=z-c.z;if(t){const cs=Math.cos(t),sn=Math.sin(t),rx=ux*cs+uz*sn;uz=-ux*sn+uz*cs;ux=rx;}const dx=ux/(g.greenAspect??1.17),dz=uz,angle=Math.atan2(dz,dx);return Math.hypot(dx,dz)-greenEdge(g,angle);}
// The point at angle `a`, `r` out in the stretched frame (r = greenEdge is the
// edge), from the green's centre, turned with the green.
export function greenOutlineOffset(g,a,r){const x=Math.cos(a)*r*(g.greenAspect??1.17),z=Math.sin(a)*r,t=g.greenTurn;if(!t)return {x,z};const cs=Math.cos(t),sn=Math.sin(t);return {x:x*cs-z*sn,z:x*sn+z*cs};}
// The same, in the hole's frame.
export function greenOutlinePoint(g,a,r){const c=g.green??g.pin,o=greenOutlineOffset(g,a,r);return {x:c.x+o.x,z:c.z+o.z};}
// The green's half-width across the hole's line (its local x), metres: the
// half-extent of its frame, the ellipse of `greenSize` stretched by the aspect
// and turned, without the waves (piece 6, part 4, step 3a: what the neck and a
// par three's apron read, which read `greenSize*greenAspect` until a turned
// green made that the width across its own frame, not the hole's). Exactly
// `greenSize*greenAspect` with no turn, so the range and built courses keep it
// to the bit.
export function greenHalfAcross(g){const s=g.greenSize??17,A=g.greenAspect??1.17,t=g.greenTurn;if(!t)return s*A;const c=Math.cos(t),n=Math.sin(t);return s*Math.sqrt(A*A*c*c+n*n);}
// The farthest the edge reaches from the green's centre, metres: a bound, not
// the exact maximum (every wave at its peak at once, on the longer axis). A
// turn does not change it.
export function greenReach(g){return (g.greenSize??17)*(1+Math.abs(g.greenWave2??0)+Math.abs(g.greenWave3??.075)+Math.abs(g.greenWave5??.045))*Math.max(g.greenAspect??1.17,1);}
// The green's area, square metres, exactly: half the integral of the squared
// edge round the circle, times the aspect. The three waves are orthogonal over
// a turn, so the cross terms vanish and each adds half its square (piece 6,
// part 4, step 3a; green-form.js holds a course's mean area with it).
export function greenArea(g){const w2=g.greenWave2??0,w3=g.greenWave3??.075,w5=g.greenWave5??.045,s=g.greenSize??17;return Math.PI*s*s*(g.greenAspect??1.17)*(1+(w2*w2+w3*w3+w5*w5)/2);}
// THE TIGHTEST BEND OF A GREEN'S EDGE (piece 6, part 4, step 3a), metres: the
// smallest radius of curvature of the real outline (the aspect applied; a turn
// changes no curvature), outward (a convex bend, a lobe's tip) and inward (a
// concave one, a waist), from the edge's own first and second derivatives at
// `n` angles -- no finite differences. `inward` is Infinity on an outline that
// never bends in. The plan's "no sharp edges" is held on it by green-form.js's
// fit (`greenBendFloor`, by the green's own size) and tests/green-form.test.mjs.
export function greenBend(g,n=1440){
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

// ---- Hazards: bunkers, collection areas, ponds ----------------------------
// A pond (or lake) carries `banks`: 257 samples along z of an across-hole
// centre and half-width. Its outline at z is that centre and half-width; a
// bunker's is its own centre and rx.
export function outlineProfile(o,z){if(!o.banks)return {x:o.x,rx:o.rx};const f=clamp((z-o.z)/o.rz*.5+.5,0,1)*(o.banks.length-1),i=Math.min(o.banks.length-2,Math.floor(f)),t=f-i;return {x:o.banks[i].x+(o.banks[i+1].x-o.banks[i].x)*t,rx:o.banks[i].rx+(o.banks[i+1].rx-o.banks[i].rx)*t};}
// The radius ratio: under 1 inside the outline grown by `margin` metres on
// each axis, 1 on it. A bunker's wavy edge divides it; a pond's banks are the
// edge already.
export function outlineMetric(o,x,z,margin=0){const profile=outlineProfile(o,z),nx=(x-profile.x)/(profile.rx+margin),nz=(z-o.z)/(o.rz+margin),a=Math.atan2(nz,nx);return Math.hypot(nx,nz)/(o.banks?1:1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase));}
// Inside the outline grown by `margin`.
export function outlineInside(o,x,z,margin=0){return outlineMetric(o,x,z,margin)<1;}
// The outline's point at angle `a` from the centre, grown by `margin`, as an
// offset from the centre.
export function outlinePoint(o,a,margin=0){if(o.banks){const z=o.z+Math.sin(a)*(o.rz+margin),p=outlineProfile(o,z);return {x:p.x-o.x+Math.cos(a)*(p.rx+margin),z:z-o.z};}return {x:Math.cos(a)*(o.rx+margin)*(1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase)),z:Math.sin(a)*(o.rz+margin)*(1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase))};}
// The signed distance in metres (negative inside): the radius ratio against
// the edge, scaled back to metres along the ray from the centre -- the
// shader's own measure (OUTLINE_GLSL hazardDist). For a bunker this is the
// old surface-field.js bunkerDistance, unchanged; a pond's banks are its edge.
export function outlineDistance(o,x,z){
 if(o.banks){const p=outlineProfile(o,z),qx=(x-p.x)/p.rx,qz=(z-o.z)/o.rz,q=Math.hypot(qx,qz);return (q-1)*Math.hypot(x-o.x,z-o.z)/Math.max(q,1e-4);}
 const qx=(x-o.x)/o.rx,qz=(z-o.z)/o.rz,a=Math.atan2(qz,qx),q=Math.hypot(qx,qz);
 const edge=1+(o.wave2??0)*Math.sin(a*2+o.phase)+(o.wave3??.07)*Math.sin(a*3+o.phase);
 return (q-edge)*Math.hypot(x-o.x,z-o.z)/Math.max(q,1e-4);
}
// The farthest the outline grown by `margin` reaches from the centre, metres:
// a bound on every outlinePoint. Not yet read by the refine boxes, the basin
// reach, the Phone skip bound or freeze.js, which keep their own arithmetic
// until the steps that change their shapes (the plan, step 2).
export function outlineReach(o,margin=0){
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
//  hazardEdgeG: one plus a bunker's two waves at q's angle.
//  hazardDistG: the radius ratio q against edge, scaled to metres by dist,
//   the pixel's distance from the centre.
export const OUTLINE_GLSL=`float greenEdgeG(float a,float ph,vec3 w){return 1.+w.x*sin(a*2.+ph)+w.y*sin(a*3.+ph)+w.z*cos(a*5.);}
 float greenDistG(vec2 u,float turn,float size,float aspect,float ph,vec3 w){if(turn!=0.){float cs=cos(turn),sn=sin(turn);u=vec2(u.x*cs+u.y*sn,-u.x*sn+u.y*cs);}vec2 g=vec2(u.x/aspect,u.y);return length(g)-size*greenEdgeG(atan(g.y,g.x),ph,w);}
 float hazardEdgeG(vec2 q,float ph,float w2,float w3){float a=atan(q.y,q.x);return 1.+w2*sin(a*2.+ph)+w3*sin(a*3.+ph);}
 float hazardDistG(vec2 q,float edge,float dist){return (length(q)-edge)*dist/max(length(q),.0001);}`;
