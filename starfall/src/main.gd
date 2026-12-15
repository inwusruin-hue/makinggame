extends "res://src/ink.gd"

const Game = preload("res://src/battle.gd")
const AudioRack = preload("res://src/sound.gd")
var synth = AudioRack.new()
var b = Game.new()
var held = false
var pointer = Vector2.ZERO

func _ready():
	add_child(synth)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST
	b.prepare()

func restart():
	var next = Game.new()
	next.auto_cast = b.auto_cast
	next.quiet = b.quiet
	next.motion = b.motion
	next.record = b.record
	next.prepare()
	b = next
	held = false
	b.begin()

func toggle(index):
	if index==0:
		b.auto_cast = not b.auto_cast
	elif index==1:
		b.motion = not b.motion
	elif index==2:
		b.quiet = not b.quiet
		synth.toggle()
	elif index==3 and b.state==1:
		b.paused = not b.paused
		held = false

func click_at(p):
	if p.y<67 and p.x>=948:
		toggle(int((p.x-948)/80))
	elif b.paused:
		b.paused = false
	elif b.state==2:
		restart()
	elif b.state==0:
		b.begin()
	elif p.y>626 and p.x>962:
		b.focus(b.hero_x,b.hero_y)
	else:
		held = true
		pointer = p
		b.focus(p.x,p.y)

func _input(e):
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and e.device!=-1:
		if e.pressed: click_at(e.position)
		else: held = false
	if e is InputEventMouseMotion or e is InputEventScreenDrag: pointer = e.position
	if e is InputEventScreenTouch and e.device!=-1:
		if e.pressed: click_at(e.position)
		else: held = false
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_P, KEY_ESCAPE: toggle(3)
			KEY_V: toggle(0)
			KEY_F: toggle(1)
			KEY_M: toggle(2)
			KEY_R: restart()
			KEY_SPACE, KEY_ENTER:
				if b.state==0: b.begin()
				elif b.state==2: restart()
				elif b.paused: b.paused = false
				else: b.focus(b.hero_x,b.hero_y)

func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		held = false
		if b.state==1: b.paused = true

func _process(dt):
	var axes = Input.get_vector("ui_left","ui_right","ui_up","ui_down")
	b.move_x = axes.x+float(Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_A))
	b.move_y = axes.y+float(Input.is_key_pressed(KEY_S))-float(Input.is_key_pressed(KEY_W))
	if held: b.focus(pointer.x,pointer.y)
	b.advance(dt)
	for key in b.audio: synth.play(key)
	b.audio.clear()
	queue_redraw()

func _draw():
	paint()

func img(name,x,y,w,h,angle=0.0,alpha=1.0,brightness=1.0):
	pic(name,Vector2(x,y),Vector2(w,h),angle,Color(brightness,brightness,brightness,alpha))

func circ(x,y,w,h,col,alpha=1.0,outline=0.0):
	oval(Vector2(x,y),w,h,Color(Color(col),clampf(alpha,0.0,1.0)),outline)

func stroke(x,y,u,v,w,col,alpha=1.0):
	line(Vector2(x,y),Vector2(u,v),Color(Color(col),clampf(alpha,0.0,1.0)),w)

func txt(s,x,y,size,col="ffffff",border=3,alpha=1.0):
	label(s,Vector2(x,y),int(size),Color(Color(col),clampf(alpha,0.0,1.0)),border)

func box(x,y,w,h,fill,edge):
	panel(x,y,w,h,Color(fill),Color(edge),8.0)

func shift(x,y):
	offset = Vector2(x,y)

# Scene drawing
func paint():
	commands.clear()
	var force = 0.0
	if b.motion and b.state==1:
		force = b.shake*b.shake*8
	shift(sin(b.clock*119)*force,cos(b.clock*137)*force)
	img("map",640,360,1300,732)
	for i in 15:
		var xx = 86+(i*43)%91
		var yy = fmod(i*43+b.clock*250,118.0)
		stroke(xx,yy,xx,yy+11,2,"f2ffff",0.68)
		circ(118+sin(i*4)*47,149+sin(i)*7,7+fmod(b.clock*24+i*8,24.0),4,"d9ffff",0.38,2)
	for i in 40:
		var xx = fmod(i*211+b.clock*36+sin(i+b.clock*2)*22,1250.0)
		var yy = fmod(i*137+b.clock*47+sin(b.clock+i)*13,720.0)
		stroke(xx,yy,xx+6*cos(b.clock*3+i),yy+3,3,"ffbb52",0.8)
	for h in b.blasts:
		if h.age>0 and h.kind!=1:
			var fade = min(1.0,(1.15-h.age)*2.4)
			circ(h.x,h.y,h.r*0.70,h.r*0.41,"ff5321",fade*0.20)
			for i in 17:
				var x = h.x+cos(i*2.4)*h.r*0.66*sqrt((i+1)/17.0)
				var y = h.y+sin(i*2.4)*h.r*0.39*sqrt((i+1)/17.0)
				var length = 13+10*sin(i+b.clock*16)
				circ(x,y,11,5,"ff7d13",fade*0.44)
				stroke(x,y,x+4,y-length,6,"ff5321",fade)
				stroke(x,y,x+1,y-length*0.7,3,"ffee72",fade)
	for e in b.mobs:
		draw_mob(e)
	if b.pending:
		circ(b.focus_x,b.focus_y,36,20,"fff4ab",0.95,3)
		circ(b.focus_x,b.focus_y,21,11,"ff643a",0.96,4)
	for o in b.shots:
		var x = o.x
		var y = o.y-33
		var rr = o.radius
		if b.level>=2:
			rr *= 0.8
		for j in 5:
			var q = (5-j)*0.19
			var r = rr*(1-q*0.82)
			circ(x-o.dx*q*96,y-o.dy*q*96,r,r,"ff4713",0.68)
		img("star",x,y,rr*3.65,rr*3.65,b.clock*5)
	for h in b.blasts:
		if h.age<0.4:
			burst(h)
	draw_hero()
	for p in b.sparks:
		stroke(p.x,p.y,p.x-p.vx*0.032,p.y-p.vy*0.032,3.2,"ffdf60",min(1.0,p.life*6))
	for f in b.values:
		var size = 17
		var tint = "ffffff"
		if f.large:
			size = 28
			tint = "ffe477"
		txt(str(f.n),f.x,f.y-(0.55-f.t)*96,size,tint,4,f.t*5)
	shift(0,0)
	if b.flash>0 and b.motion:
		circ(640,360,852,797,"fffad5",b.flash)
	hud()

func draw_mob(e):
	var width = [41,49,96,154][e.k]
	var face = 1
	if e.x<b.hero_x:
		face = -1
	if e.k>=2:
		face *= -1
	var x = e.x
	var y = e.y
	var t = b.clock*7+e.id
	var spin = 0.04*sin(t)
	var glow = 1.0
	var alpha = 1.0
	var air = abs(sin(t))*4
	if e.k==1:
		air += 10+sin(t)*6
	if e.hit>0.054:
		glow = 4.6
	if e.dead:
		air = sin(e.air*8.97)*40
		spin = (0.35-e.air)*17
		alpha = min(1.0,e.air*6)
		stroke(x,y-air-14,x-e.dx*0.048,y-air-14-e.dy*0.048,7,"ff9123",alpha)
	circ(x,y,width*0.38,width*0.102,"0a1940",0.43*alpha)
	img(["slime","bat","giant","giant"][e.k],x,y-width*0.44-air,width*face*(1+e.hit*2.9),width*(1-e.hit*2.9),spin,alpha,glow)
	if e.k==3 and not e.dead:
		txt("폭군",x,y-190,20,"ffbd8e",4)
		stroke(x-66,y-163,x+66,y-163,12,"2a1830")
		stroke(x-64,y-163,x-64+128*e.hp/6100.0,y-163,7,"ff4552")

func draw_hero():
	var x = b.hero_x
	var y = b.hero_y
	var kick = sin(b.cast*11.63)
	var step = sin(b.clock*4)*2
	if abs(b.move_x)+abs(b.move_y)>0:
		step += abs(sin(b.clock*11))*5
	circ(x,y,43,12,"152840",0.53)
	circ(x,y,49,16,"fff6af",0.92,3)
	for j in 5:
		var a = j*1.256637+b.clock*2
		circ(x+cos(a)*49,y+sin(a)*16,3,3,"fffcc9")
	var pose = "mage"
	if sin(b.aim)< -0.65:
		pose = "back"
	var glow = 1.0
	if b.hurt>0.55:
		glow = 3.7
	img(pose,x-b.face*kick*6,y-51-step,b.face*(108-kick*9),109+kick*8,b.face*kick*0.1,1.0,glow)
	var orb = 39+sin(b.clock*4)*7
	if b.state==0:
		orb = 87+8*sin(b.clock*4)
	img("star",x+42*b.face,y-80-step,orb,orb,b.clock*3)
	if b.state==1:
		stroke(x-34,y+26,x+34,y+26,9,"12283c")
		if b.hp>0:
			stroke(x-32,y+26,x-32+64*b.hp/100.0,y+26,5,"60ffbf")
	if b.state==0:
		txt("별부름이",x,y-135,19,"fffad4",4)

func burst(h):
	var x = h.x
	var y = h.y-24
	if h.age<0:
		var scale = 102+(0.095+h.age)*650
		if h.kind==2:
			scale = 254
			circ(x,y,h.r*0.84,h.r*0.48,"fffa87",1.0,5)
			y += h.age*1300
		img("star",x,y,scale,scale,b.clock*6)
		return
	var t = clamp(h.age/0.4,0.0,1.0)
	var a = 1-t
	var r = h.r*(1.0-0.58*a*a*a)
	if h.kind==1:
		circ(x,y,r,r,"ff9c27",a,5)
		circ(x,y,r*a,r*a,"ffe887",a)
		return
	circ(x,y,r*1.16,r*0.86,"fff18c",a,3+a*4)
	circ(x,y,r,r,"ff410f",a*0.42)
	for i in 12:
		var dir = i*0.523599+h.x
		var dx = cos(dir)
		var dy = sin(dir)
		var ray = 1.17+0.18*sin(i*3)
		var size = r*(0.24+0.12*sin(dir*7+t*5))*a
		circ(x+dx*r*0.51,y+dy*r*0.51,size,size,"ff6314",a)
		stroke(x+dx*r*0.6,y+dy*r*0.6,x+dx*r*ray,y+dy*r*ray,4,"ffe566",a)
	circ(x,y,r*0.65*a,r*0.65*a,"ffbd16",a)
	circ(x,y,r*0.52*a,r*0.52*a,"fffbd7",a)

func hud():
	var navy = "10182deb"
	var edge = "efba68"
	box(18,16,207,64,navy,edge)
	txt("처치",57,47,18,"ffc875",0)
	txt(str(b.kills),152,46,34,"fff2cf",0)
	var secs = int(ceil(30.0-b.timer))
	var digits = str(secs)
	if secs<10:
		digits = "0"+digits
	box(573,16,134,49,navy,edge)
	txt("00 : "+digits,640,39,23,"fff5d4",0)
	for i in 4:
		var fill = navy
		if [b.auto_cast,b.motion,not b.quiet,b.paused][i]:
			fill = "165257f8"
		box(949+i*80,18,73,40,fill,"b7daca")
		var tag = ["AUTO","효과","소리","II"][i]
		if i==3 and b.paused:
			tag = ">"
		txt(tag,985+i*80,37,16,"ffffff",0)
	if b.state==0:
		txt("불꽃의 숲",640,116,42,"fff4cf",6)
		txt("30초 안에 2000마리 처치",640,162,20,"ffffff",4)
		box(478,560,324,65,"a33424","ffe597")
		txt("클릭   /   SPACE   시작",640,592,23,"fff9dd",2)
		txt("WASD 이동     클릭 조준     SPACE 대폭발",640,656,18,"fffcef",4)
	elif b.state==1:
		if b.link>0 and b.chain>2:
			txt(str(b.chain)+" 연쇄",640,104,31,"ffe470",5)
		if b.boost>0 and b.hit_goal:
			txt("2000마리 처치 성공!",640,156,30,"fffad4",5,b.boost*4)
		elif b.boost>0:
			txt(b.RANKS[b.level]+"  개방!",640,152,29,"fffef4",5,b.boost*4)
		box(18,639,338,63,navy,edge)
		img("star",52,671,60,60,b.clock)
		txt(b.RANKS[b.level],151,661,18,"ffe196",0)
		var width = 242.0
		var detail = "MAX"
		if b.level<4:
			var lo = 0
			if b.level>0:
				lo = b.GOALS[b.level-1]
			var hi = b.GOALS[b.level]
			width *= (b.kills-lo)/float(hi-lo)
			detail = str(b.kills)+" / "+str(hi)
		txt(detail,282,661,16,"ffffff",0)
		stroke(87,685,329,685,7,"45536a")
		if width>0:
			stroke(87,685,87+width,685,7,"ffb537")
		var label_color = "ffda91"
		var status = "준비"
		if b.special>0:
			status = str(int(ceil(b.special)))+"초"
			label_color = "ffffff"
		box(1003,639,258,63,navy,edge)
		txt("대폭발",1060,670,19,"ffd783",0)
		txt("SPACE",1146,670,15,"b5cbd8",0)
		txt(status,1222,670,20,label_color,0)
	if b.paused or b.state==2:
		circ(640,360,900,780,"081022",0.65)
		box(375,206,530,308,"111d30fc","ffce77")
		if b.paused:
			txt("일시 정지",640,277,36,"ffe297")
			txt("클릭   /   SPACE   계속",640,358,22)
			txt("V  AUTO     F  효과     M  소리     R  재시작",640,438,16)
		else:
			txt(str(b.kills)+" 마리 처치",640,276,42,"ffe38e",4)
			var verdict = "시간 종료"
			if b.hp<=0:
				verdict = "전투 실패"
			elif b.hit_goal and b.boss_down:
				verdict = "목표 달성  +  폭군 처치"
			elif b.hit_goal:
				verdict = "목표 달성"
			txt(verdict+"     /     최고 "+str(b.record)+" 마리",640,350,22,"ffffff")
			box(489,410,302,59,"a33524","ffd374")
			txt("클릭   /   다시 시작",640,438,21,"fffad1")
