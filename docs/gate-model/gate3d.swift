// Beyazıt kapısı modeli. Derleme: swiftc -O gate3d.swift -o gate3d
// Masaüstü: ./gate3d rw 4096 2304 0 79 80 walk && python3 post.py rw <gate/w> 2048 1152 74 80
// Mobil: ./gate3d rm 1800 3000 0 79 80 walk && python3 post.py rm <gate/m> 900 1500 70 80
// Gece: ./gate3d rn 3600 2400 0 0 1 night
import SceneKit
import AppKit
import Metal

// usage: gate3d <outdir> <W> <H> <first> <last> <total> <path:walk|night>
let A = CommandLine.arguments
let outDir = A[1], W = Int(A[2])!, H = Int(A[3])!, first = Int(A[4])!, last = Int(A[5])!, total = Int(A[6])!, mode = A[7]
let portrait = H > W

func rgb(_ r: CGFloat, _ g: CGFloat, _ b: CGFloat) -> NSColor { NSColor(srgbRed: r/255, green: g/255, blue: b/255, alpha: 1) }
func V(_ x: Double, _ y: Double, _ z: Double) -> SCNVector3 { SCNVector3(x, y, z) }
let scene = SCNScene()
let root = scene.rootNode

// ---------- materials (procedural, so they stay sharp at any distance)
let noiseLib = """
#pragma declaration
float h31(float3 p){ return fract(sin(dot(p, float3(127.1,311.7,74.7)))*43758.5453); }
float vnoise(float3 p){ float3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
 float a=mix(mix(mix(h31(i),h31(i+float3(1,0,0)),f.x),mix(h31(i+float3(0,1,0)),h31(i+float3(1,1,0)),f.x),f.y),
 mix(mix(h31(i+float3(0,0,1)),h31(i+float3(1,0,1)),f.x),mix(h31(i+float3(0,1,1)),h31(i+float3(1,1,1)),f.x),f.y),f.z); return a; }
float fbm(float3 p){ float s=0.0,a=0.5; for(int k=0;k<5;k++){ s+=a*vnoise(p); p=p*2.03+7.1; a*=0.5; } return s; }
"""
func stone(_ c: NSColor, blocks: Bool, rough: CGFloat = 0.62, vein: Double = 0.16) -> SCNMaterial {
  let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = c; m.roughness.contents = rough; m.metalness.contents = 0.0
  m.isDoubleSided = true
  let joints = blocks ? """
  float u = wp.x*wn.z - wp.z*wn.x; float rowH=0.34; float row=floor(wp.y/rowH); float bw=0.78;
  float uu=u+fmod(row,2.0)*bw*0.5; float col=floor(uu/bw);
  float dx=min(fract(uu/bw),1.0-fract(uu/bw))*bw; float dy=min(fract(wp.y/rowH),1.0-fract(wp.y/rowH))*rowH;
  float vertical=1.0-smoothstep(0.75,0.95,abs(wn.y));
  float j=(1.0-smoothstep(0.004,0.012,min(dx,dy)))*vertical;
  float tone=h31(float3(row,col,floor(wn.x*3.0)))*0.13-0.065;
  _surface.diffuse.rgb*=1.0+tone*vertical; _surface.diffuse.rgb*=1.0-0.38*j;
  """ : ""
  m.shaderModifiers = [.surface: noiseLib + "\n" + """
  #pragma body
  float3 wp=(scn_frame.inverseViewTransform*float4(_surface.position,1.0)).xyz;
  float3 wn=(scn_frame.inverseViewTransform*float4(_surface.normal,0.0)).xyz;
  float n=fbm(wp*1.7); float v=abs(fbm(wp*float3(2.2,1.1,2.2)+n*1.4)-0.5)*2.0;
  _surface.diffuse.rgb*=1.0-\(vein)*(1.0-smoothstep(0.0,0.22,v));
  _surface.diffuse.rgb*=0.9+0.2*n;
  _surface.roughness=clamp(_surface.roughness+0.25*(n-0.5),0.2,1.0);
  \(joints)
  float grime=smoothstep(0.9,0.0,wp.y)*0.16+0.1*smoothstep(0.55,0.8,fbm(wp*float3(1.2,0.35,1.2)+3.0));
  _surface.diffuse.rgb*=1.0-grime;
  """]
  return m
}
func flat(_ c: NSColor, rough: CGFloat = 0.7, metal: CGFloat = 0) -> SCNMaterial {
  let m = SCNMaterial(); m.lightingModel = .physicallyBased; m.diffuse.contents = c; m.roughness.contents = rough; m.metalness.contents = metal; m.isDoubleSided = true; return m
}
func glow(_ c: NSColor, _ k: CGFloat) -> SCNMaterial { let m = SCNMaterial(); m.lightingModel = .constant; m.diffuse.contents = NSColor.black; m.emission.contents = c; m.emission.intensity = k; m.isDoubleSided = true; return m }

let wall = stone(rgb(226,214,194), blocks: true)
let trim = stone(rgb(236,226,208), blocks: false, vein: 0.10)
let pale = stone(rgb(240,232,218), blocks: false, vein: 0.12)
let rose = stone(rgb(158,140,132), blocks: false, vein: 0.2)
let verde = stone(rgb(74,98,86), blocks: false, rough: 0.28, vein: 0.5)
let recess = stone(rgb(150,136,116), blocks: false, rough: 0.9)
let iron = flat(rgb(16,18,22), rough: 0.45, metal: 0.8)
let gold = flat(rgb(214,168,84), rough: 0.3, metal: 1.0)
let emerald = flat(rgb(20,74,58), rough: 0.4, metal: 0.1)
let lead = flat(rgb(70,80,94), rough: 0.5, metal: 0.4)
let dark = flat(rgb(10,12,16), rough: 0.9)
let lit = glow(rgb(255,168,84), 0.95)

// ---------- helpers
func add(_ g: SCNGeometry, _ m: SCNMaterial, _ x: Double, _ y: Double, _ z: Double, to p: SCNNode = root) -> SCNNode {
  g.materials = [m]; let n = SCNNode(geometry: g); n.position = V(x,y,z); p.addChildNode(n); return n
}
@discardableResult func box(_ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double, _ z0: Double, _ z1: Double, _ m: SCNMaterial, _ ch: Double = 0.012, to p: SCNNode = root) -> SCNNode {
  add(SCNBox(width: x1-x0, height: y1-y0, length: z1-z0, chamferRadius: ch), m, (x0+x1)/2, (y0+y1)/2, (z0+z1)/2, to: p)
}
// extruded shape whose back sits on z0
@discardableResult func shape(_ path: NSBezierPath, _ z0: Double, _ depth: Double, _ m: SCNMaterial, chamfer: Double = 0, to p: SCNNode = root) -> SCNNode {
  path.windingRule = .evenOdd; path.flatness = 0.0015
  let g = SCNShape(path: path, extrusionDepth: depth)
  if chamfer > 0 { g.chamferRadius = chamfer; g.chamferMode = .front }
  return add(g, m, 0, 0, z0 + depth/2, to: p)
}
func pt(_ x: Double, _ y: Double) -> NSPoint { NSPoint(x: x, y: y) }
// horseshoe arch outline: jambs half width hw up to y1, circle radius r centred at cy
func horseshoe(_ cx: Double, _ hw: Double, _ y0: Double, _ cy: Double, _ r: Double) -> NSBezierPath {
  let a = acos(min(1, hw/r)) // angle below the horizontal where the circle meets the jamb
  let p = NSBezierPath(); p.move(to: pt(cx-hw, y0)); p.line(to: pt(cx-hw, cy - r*sin(a)))
  let n = 96; let start = Double.pi + a, end = -a
  for i in 0...n { let t = start + (end-start)*Double(i)/Double(n); p.line(to: pt(cx + r*cos(t), cy + r*sin(t))) }
  p.line(to: pt(cx+hw, y0)); p.close(); return p
}
func pointed(_ cx: Double, _ hw: Double, _ y0: Double, _ ys: Double, _ top: Double) -> NSBezierPath {
  let p = NSBezierPath(); p.move(to: pt(cx-hw,y0)); p.line(to: pt(cx-hw,ys))
  p.curve(to: pt(cx,top), controlPoint1: pt(cx-hw,ys+(top-ys)*0.62), controlPoint2: pt(cx-hw*0.45,top-(top-ys)*0.14))
  p.curve(to: pt(cx+hw,ys), controlPoint1: pt(cx+hw*0.45,top-(top-ys)*0.14), controlPoint2: pt(cx+hw,ys+(top-ys)*0.62))
  p.line(to: pt(cx+hw,y0)); p.close(); return p
}
// rectangle whose bottom edge is notched by arches (cx, hw, cy, r), left to right
func notched(_ x0: Double,_ x1: Double,_ top: Double,_ arches: [(Double,Double,Double,Double)]) -> NSBezierPath {
  let p = NSBezierPath(); p.move(to: pt(x0,0))
  for (cx,hw,cy,r) in arches { let a = acos(min(1,hw/r)); p.line(to: pt(cx-hw,0)); p.line(to: pt(cx-hw,cy-r*sin(a))); let n=96; let st = Double.pi+a, en = -a
    for i in 1..<n { let t = st+(en-st)*Double(i)/Double(n); p.line(to: pt(cx+r*cos(t),cy+r*sin(t))) }
    p.line(to: pt(cx+hw,cy-r*sin(a))); p.line(to: pt(cx+hw,0)) }
  p.line(to: pt(x1,0)); p.line(to: pt(x1,top)); p.line(to: pt(x0,top)); p.close(); return p
}
func rect(_ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double) -> NSBezierPath { NSBezierPath(rect: NSRect(x: x0, y: y0, width: x1-x0, height: y1-y0)) }
func diamond(_ x: Double, _ y: Double, _ a: Double, _ b: Double) -> NSBezierPath { let p = NSBezierPath(); p.move(to: pt(x,y+b)); p.line(to: pt(x+a,y)); p.line(to: pt(x,y-b)); p.line(to: pt(x-a,y)); p.close(); return p }
func circle(_ x: Double, _ y: Double, _ r: Double) -> NSBezierPath { NSBezierPath(ovalIn: NSRect(x: x-r, y: y-r, width: 2*r, height: 2*r)) }

// ---------- main block with three through-arches
let cY = 2.62, cR = 1.14, cHW = 1.0
let facade = notched(-3.25,3.25,6.75,[(-2.42,0.42,2.12,0.47),(0,cHW,cY,cR),(2.42,0.42,2.12,0.47)])
shape(facade, -2.8, 2.8, wall)
// top block and stepped crown
box(-3.25,3.25,6.7,7.6,-2.8,0, wall)
box(-3.46,3.46,7.6,7.68,-3.0,0.2, lead)
box(-1.36,1.36,7.68,7.94,-1.2,0.06, trim); box(-1.06,1.06,7.94,8.12,-1.1,0.06, trim)
box(-1.42,1.42,7.9,7.96,-1.22,0.1, pale); box(-1.12,1.12,8.1,8.16,-1.12,0.1, pale)
func crest(_ x0: Double, _ x1: Double, _ y: Double, _ n: Int, _ h: Double) {
  let w = (x1-x0)/Double(n)
  for i in 0..<n { let cx = x0 + w*(Double(i)+0.5)
    let p = NSBezierPath(); p.move(to: pt(cx-w*0.42,y)); p.curve(to: pt(cx,y+h), controlPoint1: pt(cx-w*0.62,y+h*0.62), controlPoint2: pt(cx-w*0.1,y+h*0.6)); p.curve(to: pt(cx+w*0.42,y), controlPoint1: pt(cx+w*0.1,y+h*0.6), controlPoint2: pt(cx+w*0.62,y+h*0.62)); p.close()
    p.append(circle(cx, y+h*0.36, w*0.13))
    shape(p, -0.02, 0.08, pale, chamfer: 0.01) } }
crest(-1.06,1.06,8.16,13,0.2); crest(-1.36,-1.08,7.96,2,0.15); crest(1.08,1.36,7.96,2,0.15)
let crown = NSBezierPath(); crown.move(to: pt(-0.36,8.16)); crown.curve(to: pt(0,8.6), controlPoint1: pt(-0.34,8.4), controlPoint2: pt(-0.08,8.38)); crown.curve(to: pt(0.36,8.16), controlPoint1: pt(0.08,8.38), controlPoint2: pt(0.34,8.4)); crown.close(); shape(crown, -0.01, 0.1, pale, chamfer: 0.02)
// oval medallion
func oval(_ a: Double, _ b: Double) -> NSBezierPath { NSBezierPath(ovalIn: NSRect(x: -a, y: 7.17-b, width: 2*a, height: 2*b)) }
let ring = oval(0.52,0.31); ring.append(oval(0.43,0.23)); shape(ring, 0, 0.1, pale, chamfer: 0.02)
shape(oval(0.44,0.24), 0, 0.03, emerald)
let mg = oval(0.37,0.18); mg.append(oval(0.345,0.155)); shape(mg, 0.03, 0.015, gold)
for k in 0..<8 { let a = Double(k)*Double.pi/8; let p = NSBezierPath(); p.move(to: pt(-0.3*cos(a), 7.17-0.12*sin(a))); p.line(to: pt(0.3*cos(a)+0.004, 7.17+0.12*sin(a)+0.004)); p.line(to: pt(0.3*cos(a)-0.004, 7.17+0.12*sin(a)-0.004)); p.close(); shape(p, 0.03, 0.012, gold) }

// cornices
func cornice(_ y: Double, _ out: Double, _ h: Double, _ x: Double = 3.25) { box(-x-out, x+out, y, y+h, -2.9, out, pale, 0.02) }
cornice(5.52,0.06,0.07); cornice(5.6,0.1,0.06)
cornice(6.28,0.07,0.06); cornice(6.64,0.2,0.07); cornice(6.71,0.26,0.07); cornice(7.5,0.14,0.08)
// muqarnas band: strips with niches stepping outwards
func niches(_ y0: Double, _ y1: Double, _ step: Double, _ z: Double, _ x: Double, _ sh: Double = 0) {
  let p = rect(-x, x, y0, y1); let n = Int(2*x/step); let off = -Double(n)*step/2
  for i in 0..<n { let cx = off + step*(Double(i)+0.5)+sh; if abs(cx) > x - step*0.4 { continue }; p.append(pointed(cx, step*0.36, y0-0.001+0.012, y0+(y1-y0)*0.45, y1-0.025)) }
  shape(p, z, 0.07, trim, chamfer: 0.012)
}
niches(6.34,6.5,0.16,0.0,3.28); niches(6.48,6.65,0.2,0.07,3.34,0.1)
box(-3.26,3.26,6.34,6.66,-0.02,0.01, recess)
niches(5.34,5.5,0.13,0.0,3.26); box(-3.26,3.26,5.34,5.5,-0.02,0.005, recess)

// inscription
let t = SCNText(string: "T.C. İSTANBUL ÜNİVERSİTESİ", extrusionDepth: 0.6); t.font = NSFont(name: "Georgia-Bold", size: 10); t.flatness = 0.02; t.chamferRadius = 0.08
t.materials = [gold]; let tn = SCNNode(geometry: t); let (mn, mx) = t.boundingBox
let ts = 0.033; tn.scale = V(ts,ts,ts*2); tn.position = V(-Double(mx.x+mn.x)*ts/2, 5.86-0.07, 0.0); root.addChildNode(tn)

// green panels with gold tracery
func panel(_ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double) {
  let f = rect(x0-0.09,x1+0.09,y0-0.09,y1+0.09); f.append(rect(x0,x1,y0,y1)); shape(f, 0, 0.1, pale, chamfer: 0.025)
  box(x0,x1,y0,y1,-0.02,0.02, emerald, 0)
  let g = rect(x0+0.045,x1-0.045,y0+0.045,y1-0.045); g.append(rect(x0+0.06,x1-0.06,y0+0.06,y1-0.06)); shape(g, 0.02, 0.012, gold)
  let h = (y1-y0)*0.5-0.1, n = max(2, Int((x1-x0-0.16)/(h*1.7))), w = (x1-x0-0.16)/Double(n), cy = (y0+y1)/2
  for i in 0..<n { let cx = x0+0.08+w*(Double(i)+0.5)
    for k in 0..<2 { let q = NSBezierPath(); for e in 0..<8 { let a = Double(e)*Double.pi/4 + Double(k)*Double.pi/8; let r = e % 2 == 0 ? h : h*0.46; let pp = pt(cx+r*cos(a)*min(1,w*0.5/h), cy+r*sin(a)); e == 0 ? q.move(to: pp) : q.line(to: pp) }; q.close()
      let q2 = NSBezierPath(); for e in 0..<8 { let a = Double(e)*Double.pi/4 + Double(k)*Double.pi/8; let r = (e % 2 == 0 ? h : h*0.46)-0.02; let pp = pt(cx+r*cos(a)*min(1,w*0.5/h), cy+r*sin(a)); e == 0 ? q2.move(to: pp) : q2.line(to: pp) }; q2.close(); q.append(q2)
      shape(q, 0.02, 0.012, gold) }
    let c = circle(cx,cy,h*0.22); c.append(circle(cx,cy,h*0.15)); shape(c, 0.02, 0.014, gold) } }
panel(-1.52,1.52,4.62,5.14); panel(-2.86,-1.98,4.62,5.14); panel(1.98,2.86,4.62,5.14)
cornice(4.36,0.06,0.07); cornice(5.26,0.05,0.05)

// pilasters
for s in [-1.0,1.0] { for (a,b) in [(1.66,1.86),(2.98,3.25)] { let x0 = min(s*a,s*b), x1 = max(s*a,s*b); box(x0,x1,2.5,5.34,0,0.09, trim, 0.02) } }

// carved lattice
func lattice(_ x0: Double, _ x1: Double, _ y0: Double, _ y1: Double, _ a: Double, _ b: Double, keep: (Double,Double)->Bool) {
  let p = rect(x0,x1,y0,y1); var any = false
  let xc = (x0+x1)/2, yc = (y0+y1)/2; let nx = Int((x1-x0)/(2*a))+2, ny = Int((y1-y0)/b)+2
  for j in -ny...ny { for i in -nx...nx { let x = xc+Double(i)*2*a+(abs(j)%2 == 1 ? a : 0), y = yc+Double(j)*b
      if x-a < x0+0.005 || x+a > x1-0.005 || y-b < y0+0.005 || y+b > y1-0.005 || !keep(x,y) { continue }
      any = true; p.append(diamond(x,y,a*0.84,b*0.84)); p.append(diamond(x,y,a*0.6,b*0.6)); p.append(circle(x,y,a*0.25)) } }
  if any { shape(p, 0.012, 0.075, trim, chamfer: 0.012) }
  box(x0,x1,y0,y1,-0.02,0.012, recess, 0)
}
for s in [-1.0,1.0] {
  let x0 = min(s*1.9,s*2.94), x1 = max(s*1.9,s*2.94)
  lattice(x0,x1,2.86,4.3,0.128,0.177) { _,_ in true }
  let f = rect(x0-0.05,x1+0.05,2.81,4.35); f.append(rect(x0,x1,2.86,4.3)); shape(f, 0, 0.12, pale, chamfer: 0.02)
}
// spandrels of the great arch: plate with arch cut, carved outside the ring
let sp = NSBezierPath(); do { let r0 = 1.56, a0 = asin((cY-2.5)/r0); sp.move(to: pt(-1.62,2.5)); sp.line(to: pt(-r0*cos(a0),2.5)); for k in 1..<120 { let t = Double.pi+a0 - (Double.pi+2*a0)*Double(k)/120; sp.line(to: pt(r0*cos(t),cY+r0*sin(t))) }; sp.line(to: pt(r0*cos(a0),2.5)); sp.line(to: pt(1.62,2.5)); sp.line(to: pt(1.62,4.3)); sp.line(to: pt(-1.62,4.3)); sp.close() }
for j in 0..<16 { for i in -14...14 { let x = Double(i)*0.115 + (j%2==0 ? 0 : 0.0575), y = 2.6+Double(j)*0.112; if abs(x) > 1.5 || y > 4.2 || hypot(x,y-cY) < 1.66 { continue }
  sp.append(diamond(x,y,0.05,0.05)); sp.append(circle(x,y,0.018)) } }
shape(sp, 0, 0.06, trim, chamfer: 0.008)
// plate must not cover the opening below the ring
// voussoirs
func voussoirs(_ cx: Double, _ cy: Double, _ r0: Double, _ r1: Double, _ n: Int, _ a0: Double, _ z: Double, _ d: Double) {
  let start = Double.pi + a0, end = -a0
  for i in 0..<n { let t0 = start+(end-start)*Double(i)/Double(n), t1 = start+(end-start)*Double(i+1)/Double(n); let p = NSBezierPath()
    for k in 0...8 { let t = t0+(t1-t0)*Double(k)/8; let q = pt(cx+r0*cos(t), cy+r0*sin(t)); k == 0 ? p.move(to: q) : p.line(to: q) }
    for k in 0...8 { let t = t1+(t0-t1)*Double(k)/8; p.line(to: pt(cx+r1*cos(t), cy+r1*sin(t))) }
    p.close(); shape(p, z, d, i % 2 == 0 ? pale : rose, chamfer: 0.008) } }
let ah = acos(cHW/cR)
voussoirs(0,cY,cR,1.5,23,ah,-0.3,0.42)
func hoop(_ cx: Double,_ cy: Double,_ r0: Double,_ r1: Double,_ z: Double,_ d: Double) { let p = NSBezierPath(); let n=80
  for k in 0...n { let a = Double.pi+0.3 + (-0.6-Double.pi)*Double(k)/Double(n); let q = pt(cx+r0*cos(a),cy+r0*sin(a)); k==0 ? p.move(to:q) : p.line(to:q) }
  for k in 0...n { let a = -0.3 + (0.6+Double.pi)*Double(k)/Double(n); p.line(to: pt(cx+r1*cos(a),cy+r1*sin(a))) }
  p.close(); shape(p,z,d,trim,chamfer:0.01) }
hoop(0,cY,1.5,1.57,0,0.16)
for s in [-1.0,1.0] { voussoirs(s*2.42,2.12,0.47,0.66,15,acos(0.42/0.47),-0.2,0.28) }
// inner second arch at the back of the passage
let inner = notched(-1.3,1.3,4.2,[(0,0.9,2.55,0.98)]); shape(inner, -2.9, 0.35, trim)
let innerS = 0.0; _ = innerS
// lantern hanging in the passage
box(-0.01,0.01,3.0,3.7,-1.4,-1.38, iron, 0); _ = add(SCNSphere(radius: 0.11), glow(rgb(255,206,130), 2.4), 0,2.95,-1.39); _ = add(SCNCone(topRadius: 0.02, bottomRadius: 0.15, height: 0.14), iron, 0,3.08,-1.39)

// columns, imposts, plinths
func column(_ x: Double, _ z: Double, _ r: Double = 0.12) {
  _ = add(SCNCylinder(radius: r, height: 1.42), verde, x, 1.1, z)
  _ = add(SCNCylinder(radius: r*1.22, height: 0.07), pale, x, 0.39, z); _ = add(SCNTorus(ringRadius: r*1.08, pipeRadius: 0.035), pale, x, 0.44, z)
  _ = add(SCNTorus(ringRadius: r*0.98, pipeRadius: 0.025), pale, x, 1.78, z)
  _ = add(SCNCone(topRadius: r*1.6, bottomRadius: r*1.0, height: 0.2), pale, x, 1.9, z)
  for k in 0..<10 { let a = Double(k)*Double.pi/5; let s = add(SCNSphere(radius: 0.035), pale, x+cos(a)*r*1.36, 1.93, z+sin(a)*r*1.36); s.scale = V(1,1.6,1) }
  box(x-r*1.65,x+r*1.65,1.99,2.06,z-r*1.65,z+r*1.65, pale)
}
for s in [-1.0,1.0] {
  for x in [1.2,1.52,1.84] { column(s*x, 0.2) }
  column(s*3.06, 0.2)
  let a0 = min(s*1.03,s*2.02), a1 = max(s*1.03,s*2.02); box(a0,a1,2.06,2.5,-0.02,0.42, trim, 0.02); box(a0-0.03,a1+0.03,2.42,2.5,-0.02,0.46, pale, 0.01)
  let b0 = min(s*2.86,s*3.27), b1 = max(s*2.86,s*3.27); box(b0,b1,2.06,2.5,-0.02,0.42, trim, 0.02); box(b0-0.02,b1+0.02,2.42,2.5,-0.02,0.46, pale, 0.01)
  box(a0,a1,0,0.36,-0.02,0.44, trim, 0.02); box(b0,b1,0,0.36,-0.02,0.44, trim, 0.02)
}

// iron leaves, opened inwards
func leaf(_ x: Double, _ w: Double, _ angle: Double, _ z: Double, _ h0: Double) {
  let n = SCNNode(); n.position = V(x,0,z); n.eulerAngles = SCNVector3(0, CGFloat(angle), 0); root.addChildNode(n)
  let c = max(6, Int(w/0.085)); for i in 0...c { let px = w*Double(i)/Double(c); let hh = h0 + 0.28*sin(Double.pi*Double(i)/Double(c)*0.5)
    _ = add(SCNCylinder(radius: i == 0 || i == c ? 0.022 : 0.011, height: hh), iron, px, hh/2+0.03, 0, to: n); _ = add(SCNCone(topRadius: 0, bottomRadius: 0.024, height: 0.09), iron, px, hh+0.07, 0, to: n) }
  for y in [0.14,0.62,h0-0.08] { box(0,w,y-0.018,y+0.018,-0.016,0.016, iron, 0, to: n) }
}
leaf(-1.0,0.95,-1.18,-0.9,1.5); let rl = SCNNode(); _ = rl
func leafR(_ x: Double, _ w: Double, _ angle: Double, _ z: Double, _ h0: Double) { leaf(x,w,angle,z,h0) }
leafR(1.0,0.95,Double.pi+1.18,-0.9,1.5)
for s in [-1.0,1.0] { leaf(s*2.42-0.42,0.84,0,-0.7,1.5) }

// ---------- octagonal towers
func tower(_ s: Double) {
  let n = SCNNode(); n.position = V(s*4.62,0,-0.55); root.addChildNode(n)
  func octa(_ R: Double) -> NSBezierPath { let p = NSBezierPath(); for k in 0..<8 { let a = Double.pi/8 + Double(k)*Double.pi/4; let q = pt(R*cos(a),R*sin(a)); k==0 ? p.move(to:q) : p.line(to:q) }; p.close(); return p }
  func slab(_ R: Double,_ y0: Double,_ y1: Double,_ m: SCNMaterial) { let g = SCNShape(path: octa(R), extrusionDepth: y1-y0); g.materials=[m]; let q = SCNNode(geometry:g); q.eulerAngles = SCNVector3(-CGFloat.pi/2,0,0); q.position = V(0,(y0+y1)/2,0); n.addChildNode(q) }
  let R = 1.62; let ap = R*cos(Double.pi/8), fw = 2*R*sin(Double.pi/8)
  slab(R+0.1,0,0.28,trim); slab(R,0.28,4.3,wall); slab(R+0.03,2.02,2.1,pale); slab(R+0.05,4.22,4.3,pale); slab(R+0.17,4.5,4.6,pale); slab(R+0.15,4.6,4.86,wall); slab(R-0.1,4.86,4.9,lead)
  for k in -2...2 { let f = SCNNode(); f.eulerAngles = SCNVector3(0, CGFloat(Double(k)*Double.pi/4), 0); n.addChildNode(f)
    func put(_ p: NSBezierPath,_ z: Double,_ d: Double,_ m: SCNMaterial,_ ch: Double = 0) { shape(p, ap+z, d, m, chamfer: ch, to: f) }
    // door niche
    let dr = pointed(0,0.4,0.2,1.35,1.86); dr.append(pointed(0,0.3,0.28,1.28,1.7)); put(dr,0,0.07,pale,0.015); put(pointed(0,0.3,0.28,1.28,1.7),0,0.012,dark)
    for i in -3...3 { let x = Double(i)*0.08; box(x-0.009,x+0.009,0.28,1.2,ap+0.015,ap+0.035, iron,0,to:f) }
    // window, lit from inside
    let wi = horseshoe(0,0.21,2.36,3.2,0.25); wi.append(horseshoe(0,0.15,2.42,3.2,0.18)); put(wi,0,0.07,pale,0.015); put(horseshoe(0,0.15,2.42,3.2,0.18),0,0.012,lit)
    box(-0.008,0.008,2.42,3.36,ap+0.013,ap+0.03,iron,0,to:f); for y in [2.7,2.98] { box(-0.15,0.15,y-0.007,y+0.007,ap+0.013,ap+0.03,iron,0,to:f) }
    box(-0.27,0.27,2.28,2.36,ap,ap+0.1,pale,0.01,to:f)
    // clock
    if k == 0 { let c = circle(0,3.82,0.27); c.append(circle(0,3.82,0.22)); put(c,0,0.07,pale,0.015); put(circle(0,3.82,0.22),0,0.02,flat(rgb(244,238,224),rough:0.4)); for h in 0..<12 { let a = Double(h)*Double.pi/6; put(circle(0.18*cos(a),3.82+0.18*sin(a),0.012),0.02,0.006,iron) }
      box(-0.007,0.007,3.82,3.98,ap+0.02,ap+0.032,iron,0,to:f); box(0,0.11,3.813,3.827,ap+0.02,ap+0.032,iron,0,to:f) }
    // corbel table and battlements
    let cb = rect(-fw/2-0.04,fw/2+0.04,4.3,4.5); for i in 0..<7 { let x = (Double(i)-3)*fw/7; cb.append(pointed(x,fw*0.05,4.315,4.38,4.46)) }; put(cb,0.0,0.15,trim,0.01)
    for i in 0..<4 { let w = fw*1.1/4; let x = (Double(i)-1.5)*w; box(x-w*0.31,x+w*0.31,4.86,5.16,ap-0.06,ap+0.14,wall,0.012,to:f); box(x-w*0.35,x+w*0.35,5.14,5.2,ap-0.08,ap+0.16,pale,0.01,to:f) }
  }
  for k in 0..<8 { let a = Double.pi/8 + Double(k)*Double.pi/4; _ = add(SCNCylinder(radius: 0.05, height: 4.0), trim, R*cos(a)*0.99, 2.28, R*sin(a)*0.99, to: n) }
}
tower(-1); tower(1)

// ---------- surroundings
box(-30,-6.1,0,0.72,-1.6,-1.3, wall); box(6.1,30,0,0.72,-1.6,-1.3, wall); box(-30,-6.1,0.72,0.8,-1.66,-1.24, pale); box(6.1,30,0.72,0.8,-1.66,-1.24, pale)
let leafM = flat(rgb(12,20,20), rough: 1)
leafM.shaderModifiers = [.geometry: noiseLib + "\n" + """
#pragma body
float3 q=_geometry.position.xyz; float n=fbm(q*3.2+scn_node.modelTransform[3].xyz)-0.5; float m=fbm(q*11.0)-0.5; _geometry.position.xyz+=_geometry.normal*(n*0.35+m*0.28+(fbm(q*30.0)-0.5)*0.16);
"""]
srand48(7)
func cypress(_ x: Double,_ z: Double,_ h: Double) { let g = SCNSphere(radius: 1); g.segmentCount = 220; let n = add(g, leafM, x, h*0.5, z); n.scale = V(h*0.14, h*0.56, h*0.14) }
for s in [-1.0,1.0] { for i in 0..<9 { cypress(s*(6.8+Double(i)*1.15+drand48()*0.5), -2.6-drand48()*3.4, 4.6+drand48()*3.2) } }
// avenue behind the gate
for s in [-1.0,1.0] { for i in 0..<9 { cypress(s*(3.5+drand48()*0.3), -6.5-Double(i)*2.5, 5.4+drand48()*1.6) } }

// campus silhouettes at the end of the avenue: main building and Beyazıt Tower
let far = flat(rgb(26,28,36), rough: 1)
box(-11,11,0,3.0,-47,-44, far, 0); box(-3.4,3.4,3.0,3.7,-46.5,-44, far, 0)
do { let g = SCNNode(); g.position = V(2.7,0,-41); root.addChildNode(g)
  _ = add(SCNCylinder(radius: 1.15, height: 1.6), far, 0,0.8,0, to: g); _ = add(SCNCone(topRadius: 0.56, bottomRadius: 0.92, height: 8.6), far, 0,5.9,0, to: g)
  var y = 10.2; for (w,h) in [(0.98,0.16),(0.66,1.0),(0.86,0.14),(0.54,0.8),(0.72,0.12),(0.42,0.75),(0.58,0.1),(0.3,0.6)] { _ = add(SCNCylinder(radius: w, height: h), far, 0, y+h/2, 0, to: g); y += h }
  _ = add(SCNCone(topRadius: 0.02, bottomRadius: 0.3, height: 1.1), far, 0, y+0.55, 0, to: g); _ = add(SCNCylinder(radius: 0.03, height: 1.6), far, 0, y+1.6, 0, to: g) }
let floor = SCNFloor(); floor.reflectivity = 0.11; floor.reflectionFalloffEnd = 7; floor.reflectionResolutionScaleFactor = 1
let fm = flat(rgb(88,86,84), rough: 0.5)
fm.shaderModifiers = [.surface: noiseLib + "\n" + """
#pragma body
float3 wp=(scn_frame.inverseViewTransform*float4(_surface.position,1.0)).xyz;
float2 g=wp.xz/float2(0.95,0.95); float2 f=min(fract(g),1.0-fract(g))*0.95; float dist=length(wp.xz-(scn_frame.inverseViewTransform*float4(0,0,0,1)).xz);
float j=(1.0-smoothstep(0.008,0.03+dist*0.003,min(f.x,f.y)))*smoothstep(26.0,6.0,dist);
float t=h31(float3(floor(g),1.0)); _surface.diffuse.rgb*=0.82+0.3*t*smoothstep(30.0,8.0,dist); _surface.diffuse.rgb*=1.0-0.5*j;
_surface.diffuse.rgb*=0.8+0.4*fbm(wp*0.8); _surface.roughness=0.32+0.4*fbm(wp*1.3);
"""]
floor.materials = [fm]; root.addChildNode(SCNNode(geometry: floor))

// ---------- sky and environment
func gradient(_ w: Int,_ h: Int,_ stops: [(CGFloat, NSColor)]) -> NSImage {
  let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: w, pixelsHigh: h, bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
  NSGraphicsContext.saveGraphicsState(); NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
  NSGradient(colors: stops.map{$0.1}, atLocations: stops.map{$0.0}, colorSpace: .deviceRGB)!.draw(in: NSRect(x:0,y:0,width:w,height:h), angle: 90)
  NSGraphicsContext.restoreGraphicsState(); let im = NSImage(size: NSSize(width:w,height:h)); im.addRepresentation(rep); return im
}
let night = mode == "night"
scene.lightingEnvironment.contents = gradient(512,256,[(0,rgb(24,26,32)),(0.48,rgb(60,56,58)),(0.52,rgb(150,128,112)),(0.62,rgb(74,96,130)),(1,rgb(20,38,66))])
scene.lightingEnvironment.intensity = night ? 0.5 : 0.95
// sky dome with procedural gradient + thin cloud
let dome = SCNSphere(radius: 90); dome.segmentCount = 96; let sky = SCNMaterial(); sky.lightingModel = .constant; sky.isDoubleSided = true; sky.diffuse.contents = NSColor.black; sky.writesToDepthBuffer = false
sky.shaderModifiers = [.surface: noiseLib + "\n" + """
#pragma body
float3 wp=(scn_frame.inverseViewTransform*float4(_surface.position,1.0)).xyz; float3 d=normalize(wp); float y=max(d.y,0.0);
float3 top=float3(0.009,0.020,0.045), mid=float3(0.028,0.072,0.150), low=float3(0.15,0.135,0.15), hot=float3(1.0,0.50,0.18);
float3 c=mix(low,mid,smoothstep(0.0,0.22,y)); c=mix(c,top,smoothstep(0.16,0.62,y));
float sun=exp(-abs(d.x)*2.3)*exp(-y*9.0); c+=hot*sun*\(night ? 0.12 : 0.62);
float cl=fbm(float3(d.x*3.0/(y+0.25),d.y*7.0/(y+0.25),2.0)); cl=smoothstep(0.5,0.8,cl)*smoothstep(0.02,0.16,y)*smoothstep(0.7,0.2,y);
c+=mix(float3(0.10,0.11,0.15),float3(0.42,0.26,0.17),exp(-y*7.0))*cl*\(night ? 0.18 : 0.6);
c*=\(night ? 0.55 : 1.0); c+=(h31(d*911.0)-0.5)*0.004;
_surface.emission=float4(c,1.0); _surface.diffuse=float4(0,0,0,1);
"""]
dome.materials=[sky]; let dn = SCNNode(geometry: dome); dn.castsShadow = false; root.addChildNode(dn)

func light(_ type: SCNLight.LightType,_ c: NSColor,_ i: CGFloat,_ p: SCNVector3,_ look: SCNVector3) -> SCNLight {
  let l = SCNLight(); l.type = type; l.color = c; l.intensity = i; let n = SCNNode(); n.light = l; n.position = p; n.look(at: look); root.addChildNode(n); return l }
let key = light(.directional, rgb(255,228,200), night ? 60 : 520, V(-9,9,12), V(0,2,0))
key.castsShadow = true; key.shadowMapSize = CGSize(width: 8192, height: 8192); key.shadowSampleCount = 32; key.shadowRadius = 5; key.orthographicScale = 11; key.zFar = 60; key.shadowColor = NSColor(white: 0, alpha: 0.75); key.shadowBias = 2; key.automaticallyAdjustsShadowProjection = false
// architectural uplights
for (x,z,a) in [(-4.6,3.0,900.0),(4.6,3.0,900.0),(-2.0,2.6,620.0),(2.0,2.6,620.0),(-6.4,1.6,420.0),(6.4,1.6,420.0)] {
  let l = light(.spot, rgb(255,212,164), CGFloat(a)*(night ? 0.05 : 0.055), V(x,0.12,z), V(x*0.96,5.4,-0.2)); l.spotInnerAngle = 0; l.spotOuterAngle = 150; l.attenuationStartDistance = 1; l.attenuationEndDistance = 12; l.attenuationFalloffExponent = 1.6 }
// light from inside the gate
let back = light(.spot, rgb(255,206,140), night ? 300 : 420, V(0,3.2,-15), V(0,0.6,8)); back.spotInnerAngle = 0; back.spotOuterAngle = 110; back.castsShadow = true; back.shadowMapSize = CGSize(width: 4096, height: 4096); back.shadowSampleCount = 32; back.shadowRadius = 8; back.shadowColor = NSColor(white:0,alpha:0.9)
let pass = light(.omni, rgb(255,190,116), night ? 12 : 5, V(0,2.7,-1.4), V(0,0,0)); pass.attenuationStartDistance = 0.3; pass.attenuationEndDistance = 5
for s in [-1.0,1.0] { let l = light(.omni, rgb(255,180,104), 4, V(s*2.42,1.7,-1.5), V(0,0,0)); l.attenuationStartDistance = 0.2; l.attenuationEndDistance = 3 }
// sun seen through the arch
let sunG = SCNPlane(width: 22, height: 22); let sm = SCNMaterial(); sm.lightingModel = .constant; sm.diffuse.contents = NSColor.black; sm.blendMode = .add; sm.writesToDepthBuffer = false
sm.shaderModifiers = [.surface: """
#pragma arguments
float power;
#pragma body
float2 u=_surface.diffuseTexcoord-0.5; float r=length(u)*2.0; float g=exp(-r*r*90.0)*1.5+exp(-r*7.0)*0.75+exp(-r*2.6)*0.16; g*=smoothstep(1.0,0.6,r); _surface.emission=float4(float3(1.0,0.80,0.52)*g*power,1.0); _surface.diffuse=float4(0,0,0,1);
"""]
sunG.materials=[sm]; let sunN = SCNNode(geometry: sunG); sunN.position = V(0,2.9,-34); sunN.castsShadow = false; root.addChildNode(sunN)

let cam = SCNCamera(); cam.zNear = 0.05; cam.zFar = 200; cam.wantsHDR = true; cam.wantsExposureAdaptation = false
cam.screenSpaceAmbientOcclusionIntensity = 1.5; cam.screenSpaceAmbientOcclusionRadius = 0.32; cam.screenSpaceAmbientOcclusionBias = 0.01; cam.screenSpaceAmbientOcclusionNormalThreshold = 0.2
cam.bloomThreshold = 1.0; cam.bloomBlurRadius = CGFloat(H)/70; cam.contrast = 0.12; cam.saturation = 1.04; cam.vignettingIntensity = 0.5; cam.vignettingPower = 0.6
let cn = SCNNode(); cn.camera = cam; root.addChildNode(cn)

let dev = MTLCreateSystemDefaultDevice()!
let R = SCNRenderer(device: dev, options: nil); R.scene = scene; R.pointOfView = cn
func lerp(_ a: Double,_ b: Double,_ t: Double) -> Double { a+(b-a)*t }
func smooth(_ a: Double,_ b: Double,_ v: Double) -> Double { let t = min(1,max(0,(v-a)/(b-a))); return t*t*(3-2*t) }
for i in first...last {
  let p = total > 1 ? Double(i)/Double(total-1) : 0
  cam.projectionDirection = .vertical
  if night {
    cam.fieldOfView = 34; cn.position = V(-9.0,0.75,15.6); cn.look(at: V(-0.35,3.75,-0.4)); cam.exposureOffset = 0.25; cam.bloomIntensity = 0.7; sm.setValue(0.35, forKey: "power"); cam.vignettingIntensity = 0
  } else {
    // ease: long approach, then accelerate slightly through the arch
    let e = p*p*(0.35) + p*0.65
    let z0 = portrait ? 19.0 : 18.8
    let z = lerp(z0, -1.5, e)
    let yb = lerp(1.25, 1.75, smooth(0,0.8,p))
    cam.fieldOfView = CGFloat(portrait ? lerp(46,54,p) : lerp(33,46,p))
    let ty = lerp(portrait ? 4.2 : 4.35, 1.85, smooth(0.05,0.75,p))
    cn.position = V(lerp(portrait ? 0 : -0.9,0,smooth(0,0.6,p)), yb, z); cn.look(at: V(0,ty,z-9 < -12 ? z-9 : min(-1.0,z-9)))
    let burst = smooth(0.74,1.0,p)
    sm.setValue(0.75+smooth(0.3,0.8,p)*0.9+burst*0.9, forKey: "power"); let sc = 1+burst*0.25; sunN.scale = V(sc,sc,1)
    cam.exposureOffset = CGFloat(0.05-0.4*smooth(0.4,0.72,p)+burst*0.7); cam.bloomIntensity = CGFloat(0.6+burst*0.7)
  }
  let im = R.snapshot(atTime: 0, with: CGSize(width: W, height: H), antialiasingMode: .multisampling4X)
  let rep = NSBitmapImageRep(data: im.tiffRepresentation!)!
  try! rep.representation(using: .png, properties: [:])!.write(to: URL(fileURLWithPath: String(format: "%@/%03d.png", outDir, i)))
}
