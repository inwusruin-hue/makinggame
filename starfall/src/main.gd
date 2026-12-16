extends "res://src/ink.gd"

const Game = preload("res://src/battle.gd")
const AudioRack = preload("res://src/sound.gd")
var synth = AudioRack.new()
var b = Game.new()
var held = false
var pointer = Vector2.ZERO

func _ready():
	add_child(synth)
	texture_filter = CanvasItem.TEXTURE_FILTER_LINEAR
	b.prepare()
	b.loot_rng = randi_range(1,2147483646)

func restart():
	var next = Game.new()
	next.auto_cast = b.auto_cast
	next.auto_pick = b.auto_pick
	next.quiet = b.quiet
	next.motion = b.motion
	next.record = b.record
	next.record_front = b.record_front
	next.prepare()
	next.loot_rng = randi_range(1,2147483646)
	next.select_job(b.job)
	b = next
	held = false

func toggle(index):
	if b.bag:
		if index==3: b.toggle_bag()
		return
	if index==0:
		b.auto_cast = not b.auto_cast
	elif index==1:
		b.motion = not b.motion
	elif index==2:
		b.quiet = not b.quiet
		synth.toggle()
	elif index==3 and (b.state==1 or b.state==3 or b.state==4):
		b.paused = not b.paused
		held = false
	elif index==4:
		b.auto_pick = not b.auto_pick
		b.card_time = 0.0

func click_at(p):
	if b.bag_click(p.x,p.y):
		held = false
		return
	if p.y>=15 and p.y<=62 and p.x>=949 and p.x<=1265:
		toggle(int((p.x-949)/80))
	elif b.paused:
		b.paused = false
	elif b.state==2:
		restart()
	elif b.state==0:
		if p.x>=105 and p.x<=565:
			if p.y>=179 and p.y<=306: b.select_job(int((p.x-105)/157))
			elif p.y>=324 and p.y<=397: b.set_mode(false)
			elif p.y>=417 and p.y<=490: b.set_mode(true)
			elif p.y>=510 and p.y<=564: toggle(4)
	elif b.state==3:
		if p.y>=548 and p.y<=618 and abs(p.x-640)<244: toggle(4)
		else: b.choose(b.card_at(p.x,p.y))
	elif p.y>626 and abs(p.x-870)<87:
		b.evade()
	elif p.y>626 and p.x>962:
		b.focus(b.hero_x,b.hero_y)
	else:
		held = true
		pointer = p
		b.focus(b.hero_x+p.x-640,b.hero_y+p.y-400)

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
			KEY_I: b.toggle_bag()
			KEY_SHIFT: b.evade()
			KEY_Q, KEY_W, KEY_E: b.select_job([KEY_Q,KEY_W,KEY_E].find(e.keycode))
			KEY_C: toggle(4)
			KEY_1, KEY_2, KEY_3:
				var n = [KEY_1, KEY_2, KEY_3].find(e.keycode)
				if b.state==0 and n<2: b.set_mode(n==1)
				elif b.state==3: b.choose(n)
			KEY_SPACE, KEY_ENTER:
				if b.state==0: b.set_mode(false)
				elif b.state==2: restart()
				elif b.bag: b.toggle_bag()
				elif b.paused: b.paused = false
				else: b.focus(b.hero_x,b.hero_y)

func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		held = false
		if b.state==1 or b.state==3 or b.state==4: b.paused = true

func _process(dt):
	var axes = Input.get_vector("ui_left","ui_right","ui_up","ui_down")
	b.move_x = axes.x+float(Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_A))
	b.move_y = axes.y+float(Input.is_key_pressed(KEY_S))-float(Input.is_key_pressed(KEY_W))
	b.hover_x = pointer.x
	b.hover_y = pointer.y
	if b.state!=1: held = false
	if held: b.focus(b.hero_x+pointer.x-640,b.hero_y+pointer.y-400)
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

func sorted_mobs():
	var order = b.mobs.duplicate()
	order.sort_custom(func(a,z): return a.y<z.y)
	return order

func relic(col,row,x,y,size):
	if recording:
		commands.append(["r",col,row,x,y,size])
		return
	var pos = Vector2(x,y)+offset-Vector2.ONE*size*0.5
	draw_texture_rect_region(IMAGES["relics"],Rect2(pos,Vector2.ONE*size),Rect2(col*48,(row-1)*48,48,48))

# Scene drawing
func paint():
	commands.clear()
	if b.state==0:
		title_scene()
		return
	var force = 0.0
	if b.motion and b.state==1:
		force = b.shake*b.shake*5
	var cx = 640-b.hero_x+sin(b.clock*119)*force
	var cy = 400-b.hero_y+cos(b.clock*137)*force
	var u = floor(cx/1536.0)
	var v = floor(cy/1024.0)
	var left = round(cx-u*1536.0)
	var top = round(cy-v*1024.0)
	for i in 4:
		img("map",left+768-(i%2)*1536,top+512-floor(i/2.0)*1024,1536,1024)
	for i in 25:
		var xx = fmod(i*211+b.clock*36+sin(i+b.clock*2)*22,1270.0)
		var yy = fmod(i*137+b.clock*47+sin(b.clock+i)*13,720.0)
		stroke(xx,yy,xx+6*cos(b.clock*3+i),yy+3,2,"ffbf67",0.7)
	shift(cx,cy)
	if b.breach>0 and not b.broken:
		var past = 1-b.breach/1.12
		for j in 2:
			var side = j*2-1
			img("portal",b.ruins_x+side*99*past,b.ruins_y-78+86*past*past,-side*184,184,side*past*0.93,1-past*past)
		img("hit0",b.ruins_x,b.ruins_y-63,128+past*360,128+past*360,past,1-past)
		circ(b.ruins_x,b.ruins_y-63,280*past,245*past,"ffefbb",1-past,7)
	if b.core==null:
		draw_portal()
	for h in b.blasts:
		if b.job==1 and h.age>0 and h.kind!=1 and h.kind!=3:
			var fade = min(1.0,(0.96-h.age)*2.6)
			circ(h.x,h.y,h.r*0.65,h.r*0.42,"662331",fade*0.36)
			for i in 7:
				var x = h.x+cos(i*2.4)*h.r*0.62*sqrt((i+1)/7.0)
				var y = h.y+sin(i*2.4)*h.r*0.39*sqrt((i+1)/7.0)
				var width = 26+8*sin(i+b.clock*16)
				img("bolt0",x,y-10,width*1.6,width,1.53+sin(i+b.clock*7)*0.3,fade*0.52)
	for w in b.danger:
		circ(w.x,w.y,112,112,"8f0811",0.53)
		circ(w.x,w.y,112,112,"ffce9a",0.9,4)
		circ(w.x,w.y,112*(1-w.t),112*(1-w.t),"ff2b12",0.8,7)
		txt("!",w.x,w.y-22,43,"ffffff",5)
	for enemy in b.raiders:
		if enemy.wind>0:
			var end_u = enemy.x+enemy.ux*500
			var end_v = enemy.y+enemy.uy*500
			stroke(enemy.x,enemy.y,end_u,end_v,87,"b21524",0.27)
			stroke(enemy.x,enemy.y,end_u,end_v,4,"ff7857",0.92)
			for j in 2:
				var px = enemy.uy*(j*2-1)*44
				var py = -enemy.ux*(j*2-1)*44
				stroke(enemy.x+px,enemy.y+py,end_u+px,end_v+py,2,"ff9b68",0.81)
	for e in sorted_mobs():
		if e.wind<=0 and e.k!=4:
			draw_mob(e)
	for enemy in b.raiders:
		if enemy.wind>0:
			draw_mob(enemy)
	if b.core!=null:
		draw_portal()
	if b.pending:
		circ(b.focus_x,b.focus_y,36,20,"fff4ab",0.95,3)
		circ(b.focus_x,b.focus_y,21,11,"ff643a",0.96,4)
	for s in b.trails:
		var t = s.t*s.t
		if not b.boss_active:
			var sx = s.x+(b.gate_x-s.x)*t+s.swirl*sin(t*3.14159)
			var sy = s.y+(b.gate_y-64-s.y)*t-sin(t*3.14159)*78
			img("shard",sx,sy,15,24,atan2(b.gate_y-s.y,b.gate_x-s.x),1-t*0.4)
			continue
		var x = s.x+(b.hero_x-s.x)*t+s.swirl*sin(t*3.14159)
		var y = s.y+(b.hero_y-38-s.y)*t-sin(t*3.14159)*73
		img("shard",x,y,17,21,b.clock*2,1.0-t*0.63)
	for l in b.arcs:
		var x = l.x
		var y = l.y-20
		for i in 5:
			var t = (i+1)/5.0
			var u1 = l.x+(l.u-l.x)*t+sin(i*18+l.x)*sin(t*3.14159)*16
			var v1 = l.y+(l.v-l.y)*t-20+cos(i*9+l.x)*sin(t*3.14159)*16
			stroke(x,y,u1,v1,8,"a82dff",l.life*3.0)
			stroke(x,y,u1,v1,2.6,"fffaff",l.life*6)
			x = u1
			y = v1
		img("hit2",x,y,72,72,b.clock*2,l.life*4.5)
	for sw in b.sweeps:
		var a = sw.life/0.24
		var r = sw.r*(1-0.77*a*a*a)
		var color = "f74430"
		if b.ranks[1]>0:
			color = "36b5ed"
		for j in 2:
			var x = sw.x+cos(sw.a-sw.half)*r
			var y = sw.y+sin(sw.a-sw.half)*r-25
			for i in 36:
				var phi = sw.a+sw.half*((i+1)/18.0-1)
				var u1 = sw.x+cos(phi)*r
				var v1 = sw.y+sin(phi)*r-25
				var w = sin((i+0.5)*0.087266)
				stroke(x,y,u1,v1,29*w,color,a*0.38)
				stroke(x,y,u1,v1,7*w,"fff5dc",a)
				x = u1
				y = v1
			r *= 0.62
	for o in b.shots:
		if b.job==2:
			var tint = "52ffbd"
			if o.ice:
				tint = "7fe9ff"
			missile(o.x,o.y-32,o.dx,o.dy,99,tint,1.0)
			continue
		var scale = o.radius*0.034
		var key = "bolt0"
		if o.ice:
			key = "bolt1"
			scale *= 0.89
		if b.level>2:
			scale *= 0.78
		img(key,o.x-o.dx*36*scale,o.y-34-o.dy*36*scale,160*scale,80*scale,atan2(o.dy,o.dx))
	for h in b.blasts:
		if h.age<0.4:
			burst(h)
	for echo in b.echoes:
		figure(0,echo.x,echo.y-35,76,echo.face,0.12,0,echo.life*3.1,1)
	draw_hero()
	draw_relics()
	for enemy in b.raiders:
		if enemy.wind>0:
			stroke(enemy.x,enemy.y,enemy.x+enemy.ux*500,enemy.y+enemy.uy*500,4,"ff6338",0.76)
			var yy = enemy.y-121
			stroke(enemy.x-48,yy,enemy.x+48,yy,12,"1c1224")
			stroke(enemy.x-46,yy,enemy.x-46+92*enemy.shield/float(enemy.full),yy,7,"ffb34e")
			txt("돌진  "+str(int(ceil(enemy.wind))),enemy.x,yy-23,18,"ffe5b7",4)
	for p in b.sparks:
		stroke(p.x,p.y,p.x-p.vx*0.032,p.y-p.vy*0.032,2.4,["ff9970","ffdf60","69ffcf"][b.job],min(1.0,p.life*6))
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

func draw_portal():
	var x = b.gate_x
	var y = b.gate_y-63
	var pulse = sin(b.clock*5)
	var t = 0.0
	if b.core!=null and b.motion:
		x += b.fracture*sin(b.clock*101)*21
	if b.broken:
		t = clamp(1-b.breach/1.12,0.0,1.0)
	var hue = ["ff5838","bc62ff","38e8f9"][(b.front-1)%3]
	circ(x,y+72,106,26,"0d0c26",0.68)
	if not b.broken:
		circ(x,y+4,54,76,"0f0925",0.97)
		circ(x,y+5,42,61,hue,0.30+0.09*pulse)
		img("hit2",x,y,115,146,b.clock*0.38,0.73)
		for j in 3:
			var u = fmod(b.clock*0.56+j*0.333,1.0)
			circ(x,y+4,5+u*42,6+u*63,hue,(1-u)*0.96,2.5)
		if b.core!=null:
			var size = 78+pulse*9+b.core.hit*340
			img("hit0",x,y,size,size,b.clock*1.6)
			circ(x,y,14,18,"fff8be",0.91)
		else:
			for j in 2:
				var dy = (j*2-1)*31
				stroke(x-44,y-dy,x+44,y+dy,7,"271932",0.97)
				stroke(x-44,y-dy,x+44,y+dy,2,hue,0.9)
	for j in 2:
		var dir = j*2-1
		img("portal",x+dir*99*t,y-15+86*t*t,-dir*184,184,dir*t*0.93,1-t*t)
	if b.broken:
		img("hit0",x,y,128+t*360,128+t*360,t,1-t)
		circ(x,y,280*t,245*t,"ffefbb",1-t,7)
	elif b.core!=null:
		for j in 2:
			var dir = j*2-1
			if b.core.hp*3<b.core.maxhp*(j+1):
				stroke(x+dir*67,y-32,x+dir*55,y-5,4,"ffdd8e")
				stroke(x+dir*55,y-5,x+dir*67,y+11,3,"ffecad")
				stroke(x+dir*67,y+11,x+dir*52,y+51,3,"ff963a")
		if b.fracture>0:
			circ(x,y,105-b.fracture*280,95-b.fracture*245,"ffdb80",b.fracture*3.5,6)
	elif not b.boss_active:
		circ(x,y,42,61,"b8faff",0.78,2)
		circ(x,y,15,15,"1b1834",1.0)
		txt(str(int(ceil(100.0*(b.ward-b.kills)/b.ward)))+"%",x,y,15,"fff0a8",3)

func draw_mob(e):
	var width = [61,68,110,171][e.k]
	var face = 1
	if e.x<b.hero_x:
		face = -1
	if e.k>=2:
		face *= -1
	var x = e.x
	var y = e.y
	var t = b.clock*7+e.id
	var spin = 0.018*sin(t)
	var glow = 1.0
	var alpha = 1.0
	var air = abs(sin(t))*4
	if e.k==1:
		air += 10+sin(t)*6
	if e.hit>0.054:
		glow = 4.6
	if e.dead:
		air = sin(e.air*8.97)*40
		spin = (0.35-e.air)*4.2*sin(e.id)
		alpha = min(1.0,e.air*4.3)
		width *= 0.41+alpha*0.59
		if e.hit>0:
			img("shard",x,y-air-13,45,87,atan2(e.dy,e.dx),alpha)
	circ(x,y,width*0.39,width*0.113,"110d21",0.63*alpha)
	var frame = int(fmod(t*1.6,4.0))
	if e.k>=2:
		frame = int(fmod(t*0.58,2.0))
	var key = ["maw","wraith","brute","king"][e.k]+str(frame)
	if e.wind>0:
		spin = 0.14*e.ux
		circ(x,y-52,58,58,"ff3f22",0.35+sin(t*3)*0.16)
	img(key,x,y-width*0.44-air,width*face*(1+e.hit*1.48),width*(1-e.hit*1.48),spin,alpha,glow)
	if not e.dead and e.wind<=0 and e.hp<e.maxhp and e.k==2:
		stroke(x-27,y-109,x+27,y-109,7,"160f20")
		stroke(x-26,y-109,x-26+52*e.hp/float(e.maxhp),y-109,4,"eb634b")
	if e.ice>0 and not e.dead:
		img("hit1",x,y-width*0.38,width,width,0,0.65)
	if e.k==3 and not e.dead:
		var boss_name = "폭군"
		if b.phase==4:
			boss_name = "군단장"
		txt(boss_name,x,y-190,20,"ffbd8e",4)
		stroke(x-66,y-163,x+66,y-163,12,"2a1830")
		stroke(x-64,y-163,x-64+128*e.hp/float(e.maxhp),y-163,7,"ff4552")

func missile(x,y,dx,dy,n,tint,a):
	stroke(x,y,x-dx*n,y-dy*n,10,tint,a*0.34)
	stroke(x,y,x-dx*n*0.74,y-dy*n*0.74,3,"edffff",a)
	for j in 2:
		stroke(x,y,x-dx*16+dy*(j*2-1)*7,y-dy*16-dx*(j*2-1)*7,4,tint,a)

# The selection screen and resting pose use the original 128px sprites.
# Moving layers each rotate around a joint in the original sprite coordinates.
func joint(key,x,y,h,face,lean,px,py,turn,lift,alpha,glow):
	var q = h/128.0
	var dx = (px-64)*q
	var dy = (py-64)*q
	var a = lean+turn
	var ox = dx*(cos(lean)-cos(a))-dy*(sin(lean)-sin(a))
	var oy = dy*(cos(lean)-cos(a))+dx*(sin(lean)-sin(a))
	img(key,x+face*ox,y+oy-lift,h*face,h,face*a,alpha,glow)

func figure(job,x,y,h,face,lean,swing,alpha,glow,stride=0.0):
	var key = str(job)
	if abs(swing)+abs(stride)<0.001:
		img("hero"+key,x,y,h*face,h,face*lean,alpha,glow)
		return
	if job==0:
		# Cloth hidden by the sword in the original resting pose.
		var dx = -5*cos(lean)-30*sin(lean)
		var dy = 30*cos(lean)-5*sin(lean)
		circ(x+face*dx*h/128.0,y+dy*h/128.0,h*0.131,h*0.095,"241932",alpha)
	for j in 2:
		var leg = stride*(j*2-1)
		joint(["leftfoot","rightfoot"][j]+key,x,y,h,face,lean,45+23*j,101,leg*0.37,max(0.0,leg)*h*0.056,alpha,glow)
	img("torso"+key,x,y,h*face,h,face*lean,alpha,glow)
	joint("gear"+key,x,y,h,face,lean,[43,90,87][job],[90,70,80][job],swing+stride*0.055,0,alpha,glow)

func draw_hero():
	var x = b.hero_x
	var y = b.hero_y
	var step = sin(b.clock*4)*1.1
	var stride = 0.0
	if abs(b.move_x)+abs(b.move_y)>0:
		stride = sin(b.clock*17)
		step += abs(stride)*2
	circ(x,y,32,9,"101328",0.7)
	circ(x,y,36,11,"fff4ba",0.88,2)
	var wind = 0.0
	if b.cooldown<0.12:
		wind = sin(min(1.0,1-b.cooldown/0.12)*2.14)
	var release = b.cast/0.21
	var lean = -0.12*wind+0.21*release+0.027*b.lean_x*b.face
	var swing = [-1.72,-0.91,-0.19][b.job]*wind+[0.42,0.69,0.14][b.job]*release*release
	if b.cooldown<0.05:
		var pull = clamp(1-b.cooldown/0.05,0.0,1.0)
		swing += (0.12-swing)*pull*pull
		lean += 0.17*pull*pull
	if b.dash_left>0:
		stride = 0.68
		lean = 0.4
		swing = -0.55
	var glow = 1.0
	if b.hurt>0.55:
		glow = 3.7
	if b.job==1 and b.cast>0.08:
		for i in 7:
			var t = i/7.0
			var angle = 0.14+swing+lean-t*1.6
			img("hit0",x+b.face*(15+sin(angle)*28),y-32-step-cos(angle)*28,20-11*t,20-11*t,angle,(1-t)*release)
	figure(b.job,x,y-35-step,76,b.face,lean,swing,1.0,glow,stride)
	if b.state==1:
		stroke(x-34,y+26,x+34,y+26,9,"12283c")
		if b.hp>0:
			stroke(x-32,y+26,x-32+64*b.hp/float(b.max_hp),y+26,5,"60ffbf")


func burst(h):
	var x = h.x
	var y = h.y-24
	if b.job!=1 and h.kind!=1:
		var tint = ["ff6c44","ff9942","65ffc4"][b.job]
		var fade = 1-max(0.0,h.age)*2.5
		var r = h.r*(1-fade*fade)
		if h.kind==2:
			for i in 17:
				var d = i*2.4
				var u = x+cos(d)*sqrt(i/17.0)*h.r*0.78
				var v = y+sin(d)*sqrt(i/17.0)*h.r*0.73+min(0.0,h.age)*1610
				if b.job==0:
					stroke(u,v-117,u,v,12,tint,fade*0.6)
					stroke(u-18,v-85,u+18,v-85,6,"ffd679",fade)
					stroke(u,v-88,u,v,4,"fff5db",fade)
				else:
					missile(u,v,-0.31,0.95,148,tint,fade)
		if h.age>=0:
			circ(x,y,r,r*0.88,tint,fade*0.86,4)
			img("hit1",x,y,r*0.85,r*0.85,h.age,fade*0.55)
		return
	if h.age<0:
		if h.kind==2:
			img("bolt2",x,y+h.age*1700-61,394,200,1.57)
			stroke(x,y+1200*h.age-360,x,y+1200*h.age,20,"ffdccc",0.45)
		else:
			img("shard",x,y,96,96,0.8)
		return
	var t = clamp(h.age/0.4,0.0,1.0)
	var a = 1-t
	var radius = h.r*(0.35+0.72*(1-a*a*a*a))
	var key = "hit0"
	if h.kind==3:
		key = "hit1"
	if h.kind==2:
		key = "hit2"
		for i in 9:
			var angle = i*0.69813
			img("bolt2",x+cos(angle)*radius*0.71,y+sin(angle)*radius*0.71,153,77,angle,a)
	if h.kind==1:
		img(["hit0","hit0","hit1"][b.job],x,y,radius*1.3,radius*1.3,h.x,a)
	else:
		img(key,x,y,radius*2.03,radius*1.73,h.y+t*0.48,a*a*0.81)
		img("shard",x,y,radius*2.4,radius*0.64,0.12,a*a)
		for j in 6:
			var d = j*1.047+h.x
			var s = max(4.0,radius*0.57*a)
			img(key,x+cos(d)*radius*0.62,y+sin(d)*radius*0.57,s,s,d,a)

func controls():
	for i in 4:
		var fill = "0e192ded"
		if [b.auto_cast,b.motion,not b.quiet,b.paused][i]:
			fill = "174846ec"
		box(949+i*80,18,73,40,fill,"9fbdad")
		var tag = ["AUTO","효과","소리","II"][i]
		if i==3 and b.paused:
			tag = ">"
		txt(tag,985+i*80,37,16,"fff7df",0)

func title_scene():
	img("cover",640,360,1280,720)
	var t = b.clock
	circ(915,524,154,21,"151224",0.69)
	for i in 70:
		var x = 650+fmod(i*89+t*13,640.0)
		var y = 685-fmod(i*57+t*47,720.0)
		var size = 5+6*abs(sin(i+t*2))
		img("shard",x,y,size,size*2.4,0.46)
	figure(b.job,915,373+sin(t*3)*2,312,-1,0,0,1,1)
	txt(b.JOBS[b.job],915,579,36,"fff4db",4)
	txt(["광역 검기  ·  질풍참  ·  천검강림","화염구  ·  잔불  ·  대폭발","관통 화살  ·  파열  ·  폭풍천궁"][b.job],915,627,19,"ffe1b3",3)
	controls()
	txt("무한 웨이브",335,39,17,"f5be76",0)
	stroke(106,39,231,39,1.4,"d09a58")
	stroke(439,39,564,39,1.4,"d09a58")
	txt("SIEGE",335,91,71,"ffedca",3)
	txt("결계 돌파    /    폭군 격파    /    소환문 파괴",335,149,17,"dfdfe0",1)
	for i in 3:
		var left = 105+i*157
		var fill = "0f192aea"
		var tone = "8994aa"
		if b.hover_x>=left and b.hover_x<=left+146 and b.hover_y>=179 and b.hover_y<=306:
			fill = "2f4258ef"
		if b.job==i:
			fill = "57352bf7"
			tone = "ffce75"
		box(left,179,146,127,fill,tone)
		figure(i,left+73,227,84,1,0,0,1,1)
		txt(["Q","W","E"][i],left+16,197,14,tone,0)
		txt(b.JOBS[i],left+73,284,19,"ffe9ca",1)
	for i in 2:
		var y = 324+i*93
		var tint = ["ffdb84","f99a7c"][i]
		var fill = ["53341ff0","411f32f0"][i]
		if b.hover_x>105 and b.hover_x<565 and b.hover_y>=y and b.hover_y<=y+73:
			fill = ["905527","853144"][i]
		box(105,y,460,73,fill,tint)
		img(["hit0","hit2"][i],145,y+36,55,55,t*0.7)
		txt(["보통","전문가"][i],224,y+35,26,tint,1)
		txt(["5웨이브마다 대공세","적 1.5배 · 폭군 추가 공격"][i],406,y+36,17,"fff4e2",0)
		txt(">",535,y+36,20,tint,0)
	var pick_text = "카드 직접 선택"
	if b.auto_pick:
		pick_text = "카드 자동 선택"
	box(105,515,460,45,"0b192dea","54687c")
	txt(pick_text+"    [ C ]",335,537,17,"a4e9df",0)
	txt("60처치 첫 무기     ·     900처치 돌진형 해금",335,589,16,"ffca7a",1)
	txt("WASD 이동    SHIFT 대시    SPACE 필살기    I 장비",335,625,16,"f2d9b4",1)
	txt("직업과 난이도를 선택하세요  ·  빨간 돌진선은 옆으로 회피",335,657,15,"95a7b8",0)

func card_screen():
	circ(640,360,980,810,"040b1b",0.80)
	txt("WAVE  "+str(b.front)+"     ·     "+str(b.earned+1)+" / 3",640,98,21,"ffd985",1)
	txt("두 단계 강화할 스킬 선택",640,150,37,"fff4da",3)
	var shades = ["ffbc64","83eeff","e4aeff","ff985e","e497ff","a8f6d9","ffa788","ffdc71","a4ffd2","8ad9ff"]
	for i in 3:
		var which = b.offers[i]
		var tint = shades[which]
		var x = 322+318*i
		var y = 212
		var bg = "101b30fc"
		if b.card_at(b.hover_x,b.hover_y)==i:
			bg = "293956"
			y -= 5
		box(x-148,y,296,312,bg,tint)
		txt(str(i+1),x-117,y+28,18,tint,0)
		txt("LV "+str(b.ranks[which])+"  +2",x+91,y+28,15,tint,0)
		var t = b.card_time
		if which>=7:
			img(["hit0","shard","hit1"][which-7],x,y+97,122,122,t*0.6)
			txt("+2",x,y+97,31,"ffffff",4)
		elif which==6:
			circ(x,y+96,46,46,"ff9655",0.7,5)
			for j in 3:
				stroke(x-24,y+72+j*17,x,y+90+j*17,5,"ffe3bb")
				stroke(x+24,y+72+j*17,x,y+90+j*17,5,"ffe3bb")
		elif b.job!=1 and which!=2 and which!=5:
			circ(x,y+92,47,47,tint,0.24,3)
			joint("gear"+str(b.job),x-21,y+76,142,1,0,[43,90,87][b.job],[90,70,80][b.job],[-0.74,0.2,0.18][b.job]+0.08*sin(t*3),0,1,1)
		elif which==0 or which==1:
			for j in 3:
				img(["bolt0","bolt1"][which],x-20,y+95+(j-1)*29,106,53,(j-1)*0.43-0.32)
		elif which==2:
			img("hit2",x,y+94,113,113,t)
			for j in 3:
				stroke(x+25-j*18,y+36+j*30,x-j*18,y+76+j*30,6,"ffeefe")
		elif which==3:
			img("hit0",x,y+93,147,147,t*0.6)
		elif which==4:
			for j in 3:
				img("bolt2",x+34-j*30,y+69+j*17,98,49,2.06)
		else:
			img("shard",x,y+95,142,142,t*0.7)
			stroke(x-23,y+94,x+23,y+94,12,"61ffc6")
			stroke(x,y+71,x,y+117,12,"61ffc6")
		txt(b.SKILLS[which],x,y+188,28,tint,1)
		stroke(x-91,y+220,x+91,y+220,1,tint,0.5)
		txt(b.INFO[which],x,y+259,18,"fff6e6",0)
	var caption = "직접 선택 중    /    자동 선택 켜기   [ C ]"
	if b.auto_pick:
		caption = "자동 선택 중    /    직접 선택으로 전환   [ C ]"
	box(396,556,488,48,"101d31","76adae")
	txt(caption,640,580,17,"aceddb",0)
	if b.auto_pick:
		stroke(407,600,407+465*max(0,1-b.card_time/1.8),600,3,"6ff2d3")
	belt()
	txt("선택 중에는 전투가 멈춥니다",978,673,16,"c2cbd9",0)

func draw_relics():
	for q in b.rush_fx:
		if q.meteor:
			var t = min(1.0,(0.24-q.t)*9)
			img("bolt0",q.x+(q.u-q.x)*t,q.y+(q.v-q.y)*t,200,98,1.34,q.t*5)
		else:
			var c = ["ff7659","ffaf48","6dffc7"][b.job]
			var t = min(1.0,(0.33-q.t)*5)
			var dx = q.u-q.x
			var dy = q.v-q.y
			var face_dir = 1
			if dx<0:
				face_dir = -1
			for i in 4:
				var f = max(0.0,t-i*0.16)
				var x = q.x+dx*f
				var y = q.y+dy*f
				stroke(q.x,q.y-30,x,y-30,7+i*9,c,q.t*0.51)
				figure(b.job,x,y-34,80,face_dir,0.19,0,q.t*(3.2-i*0.68),1)
			stroke(q.x,q.y-30,q.x+dx*t,q.y+dy*t-30,3,"fffde3",q.t*3)
	for f in b.loot_flights:
		var u = clamp((f.age-0.26)/0.47,0.0,1.0)
		var t = u*u
		var x = f.x+(b.hero_x-f.x)*t
		var y = f.y-42+(b.hero_y-f.y)*t-65*sin(f.age*4.30)
		var c = b.TONES[f.grade]
		stroke(x,y-85,x,y,16,c,0.36*(1-t))
		stroke(x,y-95,x,y,3,c,0.8*(1-t))
		circ(x,y,32,32,"101628",0.94)
		circ(x,y,32,32,c,1,2)
		relic(b.icon_id(f.slot),f.grade,x,y,59)

func belt():
	box(378,639,390,63,"0c1828f7","ac9062")
	txt("장비  I",420,658,16,"ffdc93",0)
	txt(str(b.pieces)+" / 8",420,683,15,"fff6df",0)
	for i in 8:
		var x = 479+i*36
		var grade = b.gear[i]
		var c = b.TONES[grade]
		if grade==0:
			circ(x,669,4,4,c)
		else:
			relic(b.icon_id(i),grade,x,666,36)
			stroke(x-12,689,x+12,689,3,c)
	if b.notice>0 and b.recent>=0:
		var slot = b.recent
		var r = b.gear[slot]
		var c = b.TONES[r]
		var title = b.RARITY[r]+"  "+b.relic_name(slot)
		var desc = b.effect(slot)
		if slot==4:
			desc = "돌진형 해금   ·   장비 [ I ]"
		if b.temper[slot]>0:
			title += "  +"+str(b.temper[slot])
			desc = "추가 피해 합계 +"+str(b.power*2)+"%"
		box(18,544,338,83,"0b1628f7",c)
		relic(b.icon_id(slot),r,66,586,70)
		txt(title,219,568,18,c,0)
		txt(desc,219,603,15,"fff6e5",0)

func wardrobe():
	circ(640,360,1000,860,"020919",0.78)
	box(108,39,1064,642,"0a1425fc","e7bf7f")
	txt("공성 전리품",235,86,30,"ffe5ab",0)
	txt("WAVE  "+str(b.front)+"    /    장착  "+str(b.pieces)+" / 8",642,86,19,"cee2f4",0)
	txt("닫기  ×",1115,85,17,"ffce81",0)
	stroke(148,124,1132,124,1,"927855")
	for i in 8:
		var x = 149
		if i>=4:
			x = 798
		var y = 142+i%4*83
		var r = b.gear[i]
		var c = b.TONES[r]
		box(x,y,333,75,"111f34",c)
		var name_text = b.SLOTS[i]
		if r>0:
			name_text = b.relic_name(i)
			if b.temper[i]>0:
				name_text += " +"+str(b.temper[i])
			relic(b.icon_id(i),r,x+42,y+37,65)
			txt(b.RARITY[r],x+291,y+21,15,c,0)
		else:
			txt(b.SLOTS[i],x+42,y+38,15,"8da1b9",0)
			name_text = b.relic_name(i)
		txt(name_text,x+169,y+22,18,c,0)
		txt(b.effect(i),x+194,y+52,16,"c1d2e5",0)
	circ(640,288,132,132,"192841",0.74)
	circ(640,288,132,132,"917349",0.75,1)
	circ(640,288,121,121,"977b51",0.52,1)
	figure(b.job,640,276,221,1,0,0,1,1)
	txt(b.JOBS[b.job],640,409,25,"ffe490",4)
	var hint = "60마리 처치 시 무기 획득"
	if b.pieces>0:
		hint = "장비 자동 장착"
	if b.power>0:
		hint = "제련 피해 +"+str(b.power*2)+"%"
	txt(hint,640,450,16,"aecbe5",0)
	for i in 2:
		var x = 151+i*495
		var active = b.path_id==i and b.gear[0]>0
		var c = "8ca4bf"
		var bg = "111f34"
		var tag = "선택"
		var desc = ["세 번째 공격마다 뒤쪽까지 추가 베기","세 번째 공격마다 유성 두 발 추가","세 번째 공격마다 냉기 화살 7발 추가"][b.job]
		if i==1:
			desc = "대시 또는 100처치 시 환영 돌진"
		if active:
			bg = "432c22"
			c = "ffd38a"
			tag = "적용 중"
		elif b.gear[0]==0 or (i==1 and b.gear[4]==0):
			tag = "잠김"
			desc = ["무기 획득 시 해금  ·  60처치","신발 획득 시 해금  ·  900처치"][i]
		elif abs(b.hover_x-x-241)<242 and abs(b.hover_y-540)<44:
			bg = "243b54"
		box(x,497,483,87,bg,c)
		txt(tag,x+64,540,17,c,0)
		stroke(x+119,514,x+119,566,1,c)
		txt(b.art_name(i),x+297,523,21,c,0)
		txt(desc,x+297,558,16,"e8eff9",0)
	box(490,602,300,57,"663a22","fcc477")
	txt("전투 복귀    [ I ]",640,630,20,"fff4d7",0)
	if b.crowns==0:
		txt("군단장 처치 시 전설 장비 확정",305,630,16,"a9c6df",0)
		txt("5웨이브 점령 시 왕관 획득",977,630,16,"ffd598",0)
	else:
		txt("왕관 "+str(b.crowns)+"개   ·   보스와 문 피해 +"+str(b.crowns*8)+"%",305,630,16,"ffcf77",0)
		txt("보스전에서 두 전투 기술 동시 발동",977,630,16,"ffd598",0)

func hud():
	var navy = "0c1828ee"
	var edge = "dfa960"
	box(18,16,207,62,navy,edge)
	txt("처치",57,46,18,"ffc875",0)
	txt(str(b.total),147,45,27,"fff2cf",0)
	box(245,16,444,62,navy,edge)
	var goal = "결계 파괴"
	var ratio = clamp(1.0-b.kills/float(b.ward),0.0,1.0)
	var bar = "87ecff"
	if b.boss_active:
		goal = "폭군 격파"
		if b.phase==4:
			goal = "군단장 격파"
		bar = "e891ff"
		ratio = 0.0
		for e in b.mobs:
			if e.k==3:
				ratio = max(0.0,e.hp/float(e.maxhp))
	if b.core!=null:
		goal = "소환문 파괴"
		bar = "ff905e"
		ratio = b.core.hp/float(b.core.maxhp)
	var title_color = "ffe09f"
	if b.phase==4:
		title_color = "ff8765"
	txt("WAVE  "+str(b.front),311,36,18,title_color,0)
	for i in 5:
		var c = "414a5e"
		if i<=b.phase:
			c = title_color
		stroke(267+i*19,60,279+i*19,60,5,c)
	txt(goal,451,34,17,bar,0)
	txt(str(int(ceil(100*ratio)))+"%",624,34,16,"ffffff",0)
	stroke(388,60,661,60,8,"3c4859")
	if ratio>0:
		stroke(388,60,388+273*ratio,60,8,bar)
	var difficulty = "보통"
	if b.expert:
		difficulty = "전문가"
	var seconds = str(int(fmod(b.elapsed,60.0)))
	if int(fmod(b.elapsed,60.0))<10:
		seconds = "0"+seconds
	txt(b.WAVES[b.phase],805,31,18,title_color,3)
	txt(difficulty+"   "+str(int(floor(b.elapsed/60.0)))+":"+seconds,805,56,15,"fff2d5",3)
	controls()
	if b.state==1:
		var gx = b.gate_x-b.hero_x
		var gy = b.gate_y-b.hero_y
		if abs(gx)>517 or gy< -176 or gy>260 or (b.core!=null and gx*gx+gy*gy>243036):
			var a = atan2(gy,gx)
			var u = 640+cos(a)*305
			var v = 381+sin(a)*166
			missile(u,v,cos(a),sin(a),42,"ffbd63",1.0)
			txt("소환문",u,v-24,17,"ffd780",4)
		if b.link>0 and b.chain>2:
			txt(str(b.chain)+" 연쇄",640,123,27,"ffe470",5)
		if b.boost>0 and b.last_pick>=0:
			txt(b.SKILLS[b.last_pick]+"  +2",640,163,25,"fffef4",5,b.boost*4)
		elif b.front>1 and b.timer<2.15:
			txt("WAVE "+str(b.front)+"   "+b.WAVES[b.phase],640,161,27,title_color,5,min(1.0,(2.15-b.timer)*3))
		elif b.timer<2.3:
			txt("적을 처치해 결계를 깨세요",640,163,20,"ffefc9",4)
		elif b.core!=null:
			txt("소환문을 공격하세요",640,163,22,"ffdf97",4)
		belt()
		if b.crowns>0 and b.phase==0 and b.timer<4.0:
			txt("군단장의 왕관 획득   ·   보스전에서 두 기술 동시 발동",640,204,19,"ffdc82",4)
		elif b.dual():
			txt("왕관 발동   ·   연속 공격 + 환영 돌진",640,208,17,"ffd582",4)
		elif b.phase==4 and b.timer<4.0:
			txt("점령 보상   ·   군단장의 왕관",640,205,19,"ffdc82",4)
		if b.proc_t>0:
			txt(b.proc_name,640,273,19,"a9ffef",4,min(1.0,b.proc_t*4))
		box(18,639,338,63,navy,edge)
		figure(b.job,51,669,56,1,0,0,1,1)
		txt("LV  "+str(b.cards*2+1),120,661,19,"ffe196",0)
		var width = 242.0
		var detail = "강화 완료"
		if b.earned<b.GOALS.size():
			var lo = 0
			if b.earned>0:
				lo = b.GOALS[b.earned-1]
			var hi = b.GOALS[b.earned]
			width *= (b.kills-lo)/float(hi-lo)
			detail = str(b.kills)+" / "+str(hi)
		txt(detail,265,661,16,"ffffff",0)
		stroke(87,685,329,685,7,"45536a")
		if width>0:
			stroke(87,685,87+width,685,7,"ffb537")
		if b.threat()!=null:
			txt("돌진 경고    /    집중 공격 또는 옆으로 대시",640,594,19,"ffe69d",5)
		elif b.parry>0:
			txt("돌진 저지!",640,594,25,"99fff5",4,b.parry*3)
		var dash = ["질풍참","대시","대시"][b.job]
		if b.dash_cd>0:
			dash = str(int(ceil(b.dash_cd)))+"초"
		box(786,639,168,63,navy,edge)
		txt("SHIFT",830,670,15,"b5cbd8",0)
		txt(dash,902,670,18,"89ffe3",0)
		var status = "준비"
		if b.special>0:
			status = str(int(ceil(b.special)))+"초"
		box(1003,639,258,63,navy,edge)
		txt(b.ULT[b.job],1060,670,19,"ffd783",0)
		txt("SPACE",1146,670,15,"b5cbd8",0)
		txt(status,1222,670,20,"ffffff",0)
	if b.state==3 and not b.paused:
		card_screen()
	if b.bag:
		wardrobe()
		return
	if b.paused or b.state==2:
		circ(640,360,900,780,"081022",0.69)
		box(375,206,530,308,"111d30fc","ffce77")
		if b.paused:
			txt("일시 정지",640,277,36,"ffe297")
			txt("클릭   /   SPACE   계속",640,358,22)
			txt("V  AUTO     F  효과     M  소리     R  시작 화면",640,438,16)
		else:
			txt(str(b.total)+" 마리 처치",640,276,42,"ffe38e",4)
			var verdict = "WAVE "+str(b.front)+"   /   점령 "+str(b.front-1)+"회"
			txt(verdict+"    /    최고 WAVE "+str(b.record_front),640,335,21,"ffffff")
			txt(b.JOBS[b.job]+"    ·    최고 연쇄 "+str(b.peak)+"    ·    최고 처치 "+str(b.record),640,375,18,"a3ece2")
			box(489,410,302,59,"a33524","ffd374")
			txt("직업 선택",640,438,21,"fffad1")
