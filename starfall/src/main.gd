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
	next.auto_pick = b.auto_pick
	next.quiet = b.quiet
	next.motion = b.motion
	next.record = b.record
	next.prepare()
	b = next
	held = false

func toggle(index):
	if index==0:
		b.auto_cast = not b.auto_cast
	elif index==1:
		b.motion = not b.motion
	elif index==2:
		b.quiet = not b.quiet
		synth.toggle()
	elif index==3 and (b.state==1 or b.state==3):
		b.paused = not b.paused
		held = false
	elif index==4:
		b.auto_pick = not b.auto_pick
		b.card_time = 0.0

func click_at(p):
	if p.y>=15 and p.y<=62 and p.x>=949 and p.x<=1265:
		toggle(int((p.x-949)/80))
	elif b.paused:
		b.paused = false
	elif b.state==2:
		restart()
	elif b.state==0:
		if p.x>=105 and p.x<=565:
			if p.y>=324 and p.y<=397: b.set_mode(false)
			elif p.y>=417 and p.y<=490: b.set_mode(true)
			elif p.y>=510 and p.y<=564: toggle(4)
	elif b.state==3:
		if p.y>=548 and p.y<=618 and abs(p.x-640)<244: toggle(4)
		else: b.choose(b.card_at(p.x,p.y))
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
			KEY_C: toggle(4)
			KEY_1, KEY_2, KEY_3:
				var n = [KEY_1, KEY_2, KEY_3].find(e.keycode)
				if b.state==0 and n<2: b.set_mode(n==1)
				elif b.state==3: b.choose(n)
			KEY_SPACE, KEY_ENTER:
				if b.state==0: b.set_mode(false)
				elif b.state==2: restart()
				elif b.paused: b.paused = false
				else: b.focus(b.hero_x,b.hero_y)

func _notification(what):
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		held = false
		if b.state==1 or b.state==3: b.paused = true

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
	for h in b.blasts:
		if h.age>0 and h.kind!=1 and h.kind!=3:
			var fade = min(1.0,(0.96-h.age)*2.6)
			circ(h.x,h.y,h.r*0.65,h.r*0.42,"662331",fade*0.36)
			for i in 7:
				var x = h.x+cos(i*2.4)*h.r*0.62*sqrt((i+1)/7.0)
				var y = h.y+sin(i*2.4)*h.r*0.39*sqrt((i+1)/7.0)
				var width = 26+8*sin(i+b.clock*16)
				img("bolt0",x,y-10,width*1.6,width,1.53+sin(i+b.clock*7)*0.3,fade*0.87)
	for w in b.danger:
		circ(w.x,w.y,112,112,"8f0811",0.53)
		circ(w.x,w.y,112,112,"ffce9a",0.9,4)
		circ(w.x,w.y,112*(1-w.t),112*(1-w.t),"ff2b12",0.8,7)
		txt("!",w.x,w.y-22,43,"ffffff",5)
	for e in b.mobs:
		draw_mob(e)
	if b.pending:
		circ(b.focus_x,b.focus_y,36,20,"fff4ab",0.95,3)
		circ(b.focus_x,b.focus_y,21,11,"ff643a",0.96,4)
	for s in b.trails:
		var t = s.t*s.t
		var x = s.x+(b.hero_x-s.x)*t+s.swirl*sin(t*3.14159)
		var y = s.y+(b.hero_y-38-s.y)*t-sin(t*3.14159)*73
		img("shard",x,y,27,31,b.clock*2,1.0-t*0.63)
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
	for o in b.shots:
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
		spin = (0.35-e.air)*4.2*sin(e.id)
		alpha = min(1.0,e.air*4.3)
		width *= 0.41+alpha*0.59
		if e.hit>0:
			img("shard",x,y-air-13,45,87,atan2(e.dy,e.dx),alpha)
	circ(x,y,width*0.38,width*0.102,"0a1940",0.43*alpha)
	img(["slime","bat","giant","giant"][e.k],x,y-width*0.44-air,width*face*(1+e.hit*2.9),width*(1-e.hit*2.9),spin,alpha,glow)
	if e.ice>0 and not e.dead:
		img("hit1",x,y-width*0.38,width,width,0,0.65)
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
	img("hit0",x+42*b.face,y-80-step,orb,orb,b.clock*3)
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
		img("hit0",x,y,radius*1.3,radius*1.3,h.x,a)
	else:
		img(key,x,y,radius*2.17,radius*1.83,h.y+t*0.48,a*a)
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
	img("mage",904,401+sin(t*3)*4,-264,261,-0.018+0.021*sin(t*3))
	img("hit0",797,342+sin(t*3)*5,125,125,t*0.9)
	for i in 70:
		var x = 650+fmod(i*89+t*13,640.0)
		var y = 685-fmod(i*57+t*47,720.0)
		var size = 5+6*abs(sin(i+t*2))
		img("shard",x,y,size,size*2.4,0.46)
	controls()
	txt("S T A R F A L L",335,113,21,"f5be76",0)
	stroke(106,113,222,113,1.4,"d09a58")
	stroke(448,113,564,113,1.4,"d09a58")
	txt("불꽃의 숲",335,189,82,"ffedca",3)
	txt("별부름이   /   30초 동안 몬스터 2,000마리 처치",335,269,19,"dfdfe0",1)
	for i in 2:
		var y = 324+i*93
		var tint = ["ffdb84","f99a7c"][i]
		var fill = ["53341ff0","411f32f0"][i]
		if b.hover_x>105 and b.hover_x<565 and b.hover_y>=y and b.hover_y<=y+73:
			fill = ["905527","853144"][i]
		box(105,y,460,73,fill,tint)
		img(["hit0","hit2"][i],145,y+36,55,55,t*0.7)
		txt(["보통","전문가"][i],224,y+35,26,tint,1)
		txt(["시원한 연쇄 폭발","적 1.5배 · 폭군 추가 공격"][i],406,y+36,17,"fff4e2",0)
		txt(">",535,y+36,20,tint,0)
	var pick_text = "카드 직접 선택"
	if b.auto_pick:
		pick_text = "카드 자동 선택"
	box(105,515,460,45,"0b192dea","54687c")
	txt(pick_text+"    [ C ]",335,537,17,"a4e9df",0)
	txt("WASD 이동     클릭 조준     SPACE 대폭발",335,620,17,"f2d9b4",1)
	txt("난이도를 선택하면 바로 시작합니다",335,657,15,"95a7b8",0)

func card_screen():
	circ(640,360,980,810,"040b1b",0.80)
	txt("LEVEL   "+str(b.level+2),640,98,21,"ffd985",1)
	txt("스킬 한 장 선택",640,150,37,"fff4da",3)
	var shades = ["ffbc64","83eeff","e4aeff","ff985e","e497ff","a8f6d9"]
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
		txt("LV "+str(b.ranks[which]+1),x+103,y+28,15,tint,0)
		var t = b.card_time
		if which==0 or which==1:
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
	txt("선택하는 동안 전투와 시간은 멈춥니다",640,647,16,"c2cbd9",0)

func hud():
	var navy = "0c1828ee"
	var edge = "dfa960"
	box(18,16,207,62,navy,edge)
	txt("처치",57,46,18,"ffc875",0)
	txt(str(b.kills),152,45,32,"fff2cf",0)
	var secs = int(ceil(30.0-b.timer))
	var digits = str(secs)
	if secs<10:
		digits = "0"+digits
	box(555,16,170,68,navy,edge)
	var difficulty = "보통"
	if b.expert:
		difficulty = "전문가"
	txt(difficulty,640,32,14,"ffcf8d",0)
	txt("00 : "+digits,640,59,24,"ffffff",0)
	controls()
	if b.state==1:
		if b.link>0 and b.chain>2:
			txt(str(b.chain)+" 연쇄",640,123,27,"ffe470",5)
		if b.boost>0 and b.hit_goal:
			txt("2,000마리 처치 성공!",640,163,27,"fffad4",5,b.boost*4)
		elif b.boost>0 and b.last_pick>=0:
			txt(b.SKILLS[b.last_pick]+" 강화!",640,163,25,"fffef4",5,b.boost*4)
		box(18,639,338,63,navy,edge)
		img("hit0",51,671,54,54,b.clock)
		txt("LV  "+str(b.level+1),120,661,19,"ffe196",0)
		var width = 242.0
		var detail = "MAX"
		if b.level<b.GOALS.size():
			var lo = 0
			if b.level>0:
				lo = b.GOALS[b.level-1]
			var hi = b.GOALS[b.level]
			width *= (b.kills-lo)/float(hi-lo)
			detail = str(b.kills)+" / "+str(hi)
		txt(detail,265,661,16,"ffffff",0)
		stroke(87,685,329,685,7,"45536a")
		if width>0:
			stroke(87,685,87+width,685,7,"ffb537")
		var status = "준비"
		if b.special>0:
			status = str(int(ceil(b.special)))+"초"
		box(1003,639,258,63,navy,edge)
		txt("대폭발",1060,670,19,"ffd783",0)
		txt("SPACE",1146,670,15,"b5cbd8",0)
		txt(status,1222,670,20,"ffffff",0)
	if b.state==3 and not b.paused:
		card_screen()
	if b.paused or b.state==2:
		circ(640,360,900,780,"081022",0.69)
		box(375,206,530,308,"111d30fc","ffce77")
		if b.paused:
			txt("일시 정지",640,277,36,"ffe297")
			txt("클릭   /   SPACE   계속",640,358,22)
			txt("V  AUTO     F  효과     M  소리     R  시작 화면",640,438,16)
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
			txt("난이도 선택",640,438,21,"fffad1")
