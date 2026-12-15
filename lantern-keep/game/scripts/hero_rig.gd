extends RefCounted
## Original pixel puppet. Five authored heads + mirroring; the same skeleton and
## equipment masks are used by the world, the wardrobe, and the contact sheet.
const Relic := preload("res://scripts/relic_icon.gd")
const HEADS := ["px_base_back","px_base_db","px_base","px_base_df","px_base_front"]
const ORIGIN := Vector2(64,56)
const INK := Color("141421")
const CLOTH := Color("292537")
const SKIN := Color("f9c9a8")
const WHITE := Color("fff6dc")
const GOLD := Color("f5bc62")
const COLORS := {
	"knight":[Color("463141"),Color("b94243"),Color("ff8354"),Color("f9d47a")],
	"wizard":[Color("302449"),Color("7444ac"),Color("cf8cff"),Color("8be9ff")],
	"bowman":[Color("113844"),Color("247869"),Color("60d4a6"),Color("d9fc8b")]
}
var heads := {}
var frames := {}
var outfit := ""
var stride := 0.0
var moving := false
var remaining := 0.0
var duration := 0.2
var aim := Vector2.RIGHT
var pixels: Image
var kit := {}
var palette: Array
var job := ""
var grade := 0
var hand := Vector2.ZERO
var tip := Vector2.ZERO

func advance(dt: float, travel: float) -> void:
	moving = travel > 0.01
	if moving: stride = fposmod(stride+travel/132.0,1.0)
	remaining = maxf(0.0,remaining-dt)

func strike(direction: Vector2, seconds: float) -> void:
	aim = direction.normalized() if direction.length_squared()>0.01 else Vector2.RIGHT
	duration = maxf(seconds,0.08)
	remaining = duration

func prepare(m) -> void:
	var key := "%s:%d:%d:%d" % [m.job,m.weapon_lv,Relic.border(m.weapon_enh),m.atk_stage()]
	for slot in m.GEAR_SLOTS:
		var g: Dictionary = m.gear.get(slot,{})
		key += str(0 if g.is_empty() else 1+Relic.tier(g))
	if key == outfit: return
	outfit = key
	frames.clear()
	job = m.job
	palette = COLORS[job]
	grade = mini(3, maxi(m.weapon_lv,Relic.border(m.weapon_enh)))
	kit.clear()
	for slot in m.gear:
		kit[slot] = 1+Relic.tier(m.gear[slot])

func paint(c: CanvasItem, m, center: Vector2, scale: float, alpha: float, preview := false) -> void:
	prepare(m)
	var dir: Vector2 = Vector2.DOWN if preview else (aim if remaining>0 else m.facing)
	var face := clampi(roundi(Vector2(absf(dir.x),dir.y).angle()/(PI*0.25))+2,0,4)
	var walk := int(stride*8) if moving and not preview and remaining<=0 else -1
	var attack := clampi(int(8*(1-remaining/duration)),0,7) if remaining>0 and not preview else -1
	var key := Vector3i(face,walk,attack)
	if not frames.has(key):
		frames[key] = ImageTexture.create_from_image(compose(face,walk,attack))
	var flip := -1.0 if dir.x<0 and not preview else 1.0
	c.draw_set_transform(center+Vector2(0,36*scale),0,Vector2(scale,scale*0.23))
	c.draw_circle(Vector2.ZERO,18,Color(0.04,0.06,0.13,0.46*alpha))
	c.draw_set_transform(center,0,Vector2(flip*scale,scale))
	c.draw_texture(frames[key],-ORIGIN,Color(1,1,1,alpha))
	c.draw_set_transform(Vector2.ZERO,0,Vector2.ONE)

func head(face: int) -> Image:
	if not heads.has(face):
		var texture = Fx.tex(HEADS[face])
		var source: Image = texture.get_image() if texture!=null else null
		# Dummy rendering in headless tests does not retain uploaded texture pixels.
		if source==null or source.is_empty():
			source = Image.load_from_file(ProjectSettings.globalize_path("res://art/"+HEADS[face]+".png"))
		source.convert(Image.FORMAT_RGBA8)
		var part := source.get_region(Rect2i([24,23,19,12,24][face],0,80,64))
		part.resize(27,22,Image.INTERPOLATE_NEAREST)
		heads[face] = part
	return heads[face]

func box(p: Vector2, w: int, h: int, col: Color) -> void:
	var r := Rect2i(Vector2i((p+ORIGIN).round())-Vector2i(w/2,h/2),Vector2i(w,h))
	pixels.fill_rect(r,col)

func line(a: Vector2,b: Vector2,width: int,col: Color) -> void:
	var n := maxi(1,ceili((b-a).length()))
	for i in n+1: box(a.lerp(b,float(i)/n),width,width,col)

func jewel(p: Vector2,col: Color,r := 3) -> void:
	for i in range(-r,r+1):
		box(p+Vector2(0,i),1+2*(r-absi(i)),1,INK)
	for i in range(1-r,r):
		box(p+Vector2(0,i),1+2*(r-1-absi(i)),1,col)
	box(p+Vector2(0,-1),1,1,WHITE)

func trim(slot: String) -> Color:
	var tier := int(kit.get(slot,0))
	return GOLD if tier==3 else (palette[3] if tier==2 else Color("a1b4ce"))

func leg(hip: Vector2, foot: Vector2) -> void:
	var knee := hip.lerp(foot,0.52)+Vector2(maxf(0,35-foot.y)*0.42,0)
	line(hip,knee,8,INK)
	line(knee,foot,7,INK)
	line(hip,knee,5,CLOTH)
	line(knee,foot,4,Color("393446"))
	box(foot+Vector2(1,1),10,5,INK)
	box(foot+Vector2(1,0),7,2,CLOTH)
	if kit.has("Boots"):
		line(knee+Vector2(0,2),foot,5,palette[1])
		box(knee+Vector2(0,2),8,3,trim("Boots"))
		box(foot+Vector2(1,0),7,2,trim("Boots"))
		box(foot+Vector2(-1,-3),2,4,palette[2])

func arm(shoulder: Vector2,wrist: Vector2) -> void:
	var elbow := shoulder.lerp(wrist,0.5)+Vector2(-1,2)
	line(shoulder,elbow,7,INK)
	line(elbow,wrist,6,INK)
	line(shoulder,elbow,5,CLOTH)
	line(elbow,wrist,4,SKIN)
	if kit.has("Armor"):
		box(shoulder,10,6,INK)
		box(shoulder,8,5,palette[1])
		box(shoulder+Vector2(0,-2),8,2,trim("Armor"))
	if kit.has("Gloves"):
		line(elbow,wrist,5,palette[1])
		box(elbow,7,3,trim("Gloves"))
		box(wrist,4,4,palette[2])

func tool(direction: Vector2, pull: Vector2, shot: float) -> void:
	var side := direction.orthogonal()
	var edge: Color = palette[3] if grade>0 else Color("c1d3e0")
	var metal: Color = GOLD if grade>=2 else Color("8795aa")
	if job=="knight":
		tip = hand + direction*(30+grade*2)
		line(hand-direction*6,tip,5,INK)
		line(hand+direction*4,tip-direction*2,4,edge)
		line(hand+direction*5+side,tip,1,WHITE)
		line(hand+direction*4-side*6,hand+direction*4+side*6,3,INK)
		line(hand+direction*4-side*5,hand+direction*4+side*5,2,metal)
		jewel(hand+direction*4,palette[2],2)
	elif job=="wizard":
		tip = hand+direction*30
		line(hand-direction*12,tip,4,INK)
		line(hand-direction*11,tip,2,metal)
		for sign_ in [-1,1]:
			var point: Vector2 = tip+side*sign_*6
			line(tip-direction*7,point,3,metal)
			line(point,point+direction*5,2,edge)
		jewel(tip,palette[2],5+grade)
		jewel(tip,palette[3],3)
		box(tip,1,7,WHITE)
		box(tip,5,1,WHITE)
		if shot>0: jewel(tip+direction*11,palette[3],3)
	else:
		tip = hand+direction*13
		var nock := pull if shot>0 else hand-direction*8
		for sign_ in [-1,1]:
			var bend: Vector2 = hand+side*sign_*10+direction*2
			var end: Vector2 = hand+side*sign_*(21-3*shot)-direction*(8+4*shot)
			line(end,nock,1,edge)
			line(hand,bend,4,INK)
			line(bend,end,4,INK)
			line(hand,bend,2,metal)
			line(bend,end,2,edge)
			box(end,3,3,palette[2])
		if shot>0:
			line(nock,tip,2,WHITE)
			jewel(tip,palette[3],2)
	if grade>=3 and job=="knight": jewel(hand+direction*4,palette[3],3)

func compose(face: int, walk: int, attack: int) -> Image:
	pixels = Image.create(128,128,false,Image.FORMAT_RGBA8)
	var step := 0.0 if walk<0 else sin(walk*PI/4.0)
	var lift := 0.0 if walk<0 else cos(walk*PI/4.0)
	var arc := 0.0 if attack<0 else float([-0.42,-0.62,0.08,0.86,1.0,0.75,0.4,0.13][attack])
	var bend := arc*(5.0 if job=="knight" else (-2.0 if job=="bowman" else 3.0))
	var lean := Vector2(bend,round(-2.0*absf(step)+3.0*absf(arc)))
	var hip := Vector2(bend*0.45,14+lean.y*0.5)
	var side := face==2
	var back := face<2
	var spread := 3 if side else 6
	var axis := Vector2.from_angle((face-2)*PI/4.0)
	var chest := Vector2(0,3)+lean
	var skull := Vector2(bend*1.3,-25+lean.y)
	if kit.has("Cape"):
		var drift := -step*4.0-absf(bend)
		for y in 32:
			var x := drift*y/32.0
			var w := 20+y/2 if job!="wizard" else 22+y/2
			var p := chest+Vector2(x,y-4)
			box(p,w+2,2,INK)
			box(p,w,1,palette[0])
			for sign_ in [-1,1]: box(p+Vector2(sign_*(w/2-2),0),3,1,trim("Cape") if y>27 else palette[1])
	for s in [-1,1]:
		var foot := Vector2(s*(spread+maxf(0,bend)+step*(7 if side else 2)),35-maxf(0,s*lift)*6)
		leg(hip+Vector2(s*spread*0.6,0),foot)
	line(hip,chest,16,INK)
	line(hip,chest,13,CLOTH)
	for s in [-1,1]:
		line(chest+Vector2(s*6,0),hip+Vector2(s*5,-3),2,Color("383647"))
		line(chest+Vector2(s*5,-4),chest+Vector2(0,-1),2,Color("11131e"))
	box(chest+Vector2(0,-4),4,2,SKIN)
	box(hip,16,3,INK)
	box(hip,4,2,Color("6a6170"))
	if kit.has("Armor"):
		var rim := trim("Armor")
		if job=="wizard":
			for row in 12:
				var center := hip+Vector2(-step*row/6.0,row)
				box(center,16+row,2,INK)
				box(center,14+row,1,rim if row==10 else palette[0])
				box(center,5,1,palette[1])
			for s in [-1,1]:
				line(chest+Vector2(s*5,-1),chest+Vector2(s*12,-7),4,palette[1])
		elif job=="bowman":
			for s in [-1,1]:
				var end := hip+Vector2(s*11,6-s*2-step)
				line(hip+Vector2(s*4,-1),end,5,palette[0])
				line(hip+Vector2(s*4,-1),end,2,palette[2])
		else:
			for row in 3:
				box(hip+Vector2(0,2*row),17+2*row,2,palette[0])
				box(hip+Vector2(0,2*row),15+2*row,1,rim)

		box(chest+Vector2(0,2),16,17,palette[0])
		for s in [-1,1]:
			line(chest+Vector2(s*7,-3),chest+Vector2(0,3),4,palette[1])
			line(chest+Vector2(s*7,-4),chest+Vector2(0,2),1,rim)
			var hem := hip+Vector2(s*7,9 if job=="wizard" else 4)
			line(hip+Vector2(s*5,0),hem,5,palette[1])
			box(hem,5,2,rim)
		if job=="bowman":
			line(chest+Vector2(7,-4),hip+Vector2(-6,-1),3,palette[2])
			line(chest+Vector2(6,-4),hip+Vector2(-7,-1),1,rim)
		box(hip,16,2,rim)
		jewel(hip,palette[3],2)
	if kit.has("Necklace") and not back:
		for s in [-1,1]: line(chest+Vector2(s*5,-5),chest,1,trim("Necklace"))
		jewel(chest,palette[3],3)
	var off := chest+Vector2(-13+step*4,11-absf(arc)*6)
	hand = chest+Vector2((20 if job=="bowman" else 16)-step*4,11+step*2)
	var dir := Vector2.UP.rotated(0.48-step*0.24) if job!="bowman" else Vector2.RIGHT.rotated(-0.12-step*0.14)
	var draw := 0.0
	if attack>=0:
		if job=="knight":
			dir = axis.rotated(float([-1.88,-2.32,-1.25,-0.38,0.35,0.88,0.24,-0.66][attack]))
			hand = chest+Vector2(9,1)+dir*9
			off = chest+Vector2(-11-arc*4,6-arc*7)
		elif job=="wizard":
			dir = axis.rotated(-1.04+arc*0.9)
			hand = chest+Vector2(10,1)+dir*7
			off = chest+Vector2(-12,-9*arc)
		else:
			dir = axis
			draw = float([0.3,0.7,1.0,0.85,0.18,0.0,0.0,0.0][attack])
			hand = chest+dir*17
			off = hand-dir*(10+15*draw)
	arm(chest+Vector2(-8,-2),off)
	if back:
		arm(chest+Vector2(8,-2),hand)
		tool(dir,off,draw)
		if kit.has("Cape"):
			box(chest+Vector2(0,9),18,26,palette[1])
			jewel(chest+Vector2(0,4),trim("Cape"),4)
	var hair := head(face)
	pixels.blit_rect_mask(hair,hair,Rect2i(0,0,27,22),Vector2i((ORIGIN+skull-Vector2(13,0)).round()))
	if kit.has("Helm"):
		var brow := skull+Vector2(0,6)
		var metal := trim("Helm")
		var gem := brow+Vector2(4 if face==3 else (8 if side else 0),0)
		match job:
			"knight":
				for row in 7:
					box(brow-Vector2(0,row),25-maxi(0,row-3)*4,1,INK)
					box(brow-Vector2(0,row),23-maxi(0,row-3)*4,1,palette[0] if row<5 else Color("61637b"))
				box(brow-Vector2(0,3),24,2,palette[1])
				box(brow-Vector2(0,1),25,2,metal)
				for s in [-1,1]:
					var wing := brow+Vector2(s*10,-1)
					line(wing,wing+Vector2(s*6,-8-kit.Helm),3,metal)
					line(wing,wing+Vector2(s*4,-6),1,WHITE)
					if not side or s<0: box(wing+Vector2(s*1,3),3,6,palette[0])
			"wizard":
				for s in [-1,1]:
					var wing := brow+Vector2(s*11,-3)
					line(wing,gem,2,metal)
					line(wing,wing+Vector2(s*4,-6),2,palette[3])
					jewel(wing+Vector2(s,3),palette[2],3)
				jewel(gem-Vector2(0,8),palette[2],3)
				box(gem-Vector2(0,8),9,1,WHITE)
			"bowman":
				box(brow,24,4,palette[0])
				box(brow-Vector2(0,1),23,2,palette[2])
				for i in 3:
					var plume := brow+Vector2(-10,0)
					var end := plume+Vector2(-4-i*3,-12+i*4)
					line(plume,end,3,INK)
					line(plume,end,2,metal if i==1 else palette[2])
				gem = brow+Vector2(-10,0)
		if not back: jewel(gem,palette[3],3)
	if not back:
		arm(chest+Vector2(8,-2),hand)
		tool(dir,off,draw)
	box(hand,5,5,INK)
	box(hand,4,4,trim("Gloves") if kit.has("Gloves") else SKIN)
	if kit.has("Ring"):
		box(hand,5,2,trim("Ring"))
		box(hand+Vector2(1,0),2,2,palette[3])
	return pixels
