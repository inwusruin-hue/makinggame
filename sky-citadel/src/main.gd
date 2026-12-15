extends "res://src/ink.gd"
const Battle := preload("res://src/battle.gd")
const Synth := preload("res://src/sound.gd")
const SHADE := Color("14223cee")
const REWARDS := ["관통","분열","대폭발"]
const HINTS := ["첫 두 적을 뚫고 전진","화염구 세 발을 동시에","폭발과 화염 지대 확대"]
const KEYS := [KEY_1,KEY_2,KEY_3]
const OPTIONS := ["AUTO","SHAKE","SOUND","II"]
const MOB := ["slime","bat","giant"]
var b := Battle.new()
var synth := Synth.new()
var paused := false
var motion := true
var clock := 0.0
var hover := Vector2(-1,-1)
var touch_id := -1

func _ready() -> void:
	add_child(synth)
	texture_filter = CanvasItem.TEXTURE_FILTER_NEAREST

func reset() -> void:
	var old_auto := b.auto
	b = Battle.new()
	b.auto = old_auto
	touch_id = -1
	paused = false
	clock = 0.0

func option(i: int) -> void:
	match i:
		0: b.auto = not b.auto
		1: motion = not motion
		2: synth.toggle()
		3:
			if b.mode!=Battle.OVER: paused = not paused
			release()

func option_box(i: int) -> Rect2:
	return Rect2(911+i*88,20,80,40)

func reward_box(i: int) -> Rect2:
	return Rect2(202+296*i,302,284,165)

func release() -> void:
	touch_id = -1
	b.shoot_held = false
	b.pointing = false

func press(p: Vector2) -> void:
	for i in 4:
		if option_box(i).has_point(p):
			option(i)
			return
	if paused:
		paused = false
		return
	if b.mode==Battle.OVER:
		reset()
		return
	if b.mode==Battle.CHEST:
		for i in 3:
			if reward_box(i).has_point(p): b.choose(i)
		return
	if b.mode==Battle.READY:
		b.start()
		return
	b.pointer = p
	b.pointing = true
	b.aimed_request = true
	b.shoot_held = true
	b.request = maxf(b.recharge+0.05,0.15)

func _input(e: InputEvent) -> void:
	if e is InputEventKey and e.pressed and not e.echo:
		match e.keycode:
			KEY_V: option(0)
			KEY_F: option(1)
			KEY_M: option(2)
			KEY_ESCAPE,KEY_P: option(3)
			KEY_R: reset()
			KEY_SPACE,KEY_ENTER:
				if paused: paused = false
				elif b.mode==Battle.READY: b.start()
				elif b.mode==Battle.OVER: reset()
				elif b.mode==Battle.PLAY: b.request = maxf(b.recharge+0.05,0.15)
			_:
				if not paused and e.keycode in KEYS: b.choose(KEYS.find(e.keycode))
	if e is InputEventMouseMotion:
		hover = e.position
		if b.shoot_held: b.pointer = hover
	if e is InputEventMouseButton and e.button_index==MOUSE_BUTTON_LEFT and e.device!=-1:
		if e.pressed: press(e.position)
		else: release()
	if e is InputEventScreenTouch and e.device!=-1:
		if e.pressed and touch_id<0:
			touch_id = e.index
			press(e.position)
		elif not e.pressed and e.index==touch_id: release()
	if e is InputEventScreenDrag and e.index==touch_id:
		b.pointer = e.position

func _notification(what: int) -> void:
	if what==NOTIFICATION_APPLICATION_FOCUS_OUT and is_node_ready():
		release()
		if b.mode==Battle.PLAY or b.mode==Battle.CHEST: paused = true

func _process(dt: float) -> void:
	if not paused:
		clock += dt
		var v := Input.get_vector("ui_left","ui_right","ui_up","ui_down")
		v.x += float(Input.is_key_pressed(KEY_D))-float(Input.is_key_pressed(KEY_A))
		v.y += float(Input.is_key_pressed(KEY_S))-float(Input.is_key_pressed(KEY_W))
		b.movement = v.limit_length(1.0)
		if Input.is_key_pressed(KEY_SPACE): b.request = 0.12
		b.advance(dt)
		for event in b.sounds: synth.play(event)
		b.sounds.clear()
	queue_redraw()

func _draw() -> void:
	paint()

func paint() -> void:
	if recording: commands.clear()

	var kick := b.trauma*b.trauma if motion and b.mode==Battle.PLAY else 0.0
	offset = Vector2(sin(119*clock),cos(143*clock))*kick*7.0
	pic("map",Vector2(640,360),Vector2(1296,732))
	decorations()
	for pool in b.fields: draw_pool(pool)
	draw_tower()
	if b.pointing and b.mode==Battle.PLAY:
		for i in 14:
			var point := b.mage.lerp(b.pointer,float(i)/14.0)
			oval(point,3,2,DARK)
		oval(b.pointer,18,10,DARK,2)
	var units := b.enemies.duplicate()
	units.sort_custom(func(a,c): return a.p.y < c.p.y)
	for e in units: draw_enemy(e)
	draw_mage()
	for orb in b.shots: fireball(orb)
	for w in b.echoes:
		var t := float(w.age)/0.28
		var center: Vector2 = w.p-Vector2(0,21)
		var r := 12.0+32.0*(1.0-(1.0-t)*(1.0-t))
		oval(center,r,r,Color(1,0.28,0.04,0.46*(1-t)))
		oval(center,r,r,Color(1,0.85,0.2,1-t),5.5-4*t)
		oval(center,23*(1-t),23*(1-t),Color(1,1,0.8,1-t))
	for f in b.flares: explosion(f)
	for p in b.particles:
		var life: float = p.t/p.life
		line(p.p,p.p-p.v*0.034,Color(p.color,life),p.w)
		if p.w>4.0: gem(p.p,life*5,GOLD)
	for n in b.numbers:
		var k := 1.0-float(n.t)/0.65
		var pos: Vector2 = n.p-Vector2(0,(1.0-pow(1.0-k,3.0))*50.0)
		var size := (29 if n.heavy else 17)+int(9.0*sin(minf(1.0,k*4.0)*PI))
		label(str(n.value),pos,size,Color(GOLD if n.heavy else WHITE,minf(1.0,n.t*5.0)),5)
	offset = Vector2.ZERO
	hud()

func decorations() -> void:
	for i in 14:
		var p := Vector2(26+fposmod(i*157+clock*14,1214),95+fposmod(i*93-clock*13,540))
		var k := sin(i*51+clock*2.0)
		if k>0.4:
			line(p-Vector2(5,0)*k,p+Vector2(5,0)*k,CREAM,1.5)
			line(p-Vector2(0,7)*k,p+Vector2(0,7)*k,WHITE,1.5)
	for j in 8:
		var x := float([288,385,850,953][j%4])+4+(j/4)*16
		var y := 617+fposmod(clock*105+j*37,106)
		line(Vector2(x,y),Vector2(x,y+12),Color("ffffff92"),2)
	if b.mode==Battle.PLAY and b.wave<Battle.WAVE_ORDER.size() and b.next_wave-b.time<1.15:
		var p: Vector2 = Battle.PORTS[Battle.WAVE_ORDER[b.wave]]
		oval(p,35+sin(clock*10)*6,16,Color("d04537"),3)
		label("!",p-Vector2(0,16),26,GOLD)

func draw_tower() -> void:
	var p := Battle.TOWER
	if b.tower_hp>0:
		pic("tower",p-Vector2(0,81),Vector2(151,187))
		var ratio := float(b.tower_hp)/Battle.TOWER_MAX
		label("공성탑",p-Vector2(0,209),17,CREAM)
		line(p+Vector2(-63,-187),p+Vector2(63,-187),DARK,13)
		line(p+Vector2(-60,-187),p+Vector2(-60+120*ratio,-187),Color("fc4856"),7)
		if ratio<0.55:
			for j in 4:
				var w := fposmod(clock*1.6+j*0.25,1.0)
				oval(p+Vector2(-32+18*j,-92-w*71),16-10*w,21-12*w,Color(0.25,0.16,0.27,0.62*(1.0-w)))
				gem(p+Vector2(25-19*j,-63-10*w),11+8*w,Color("ff7f17"))
	else:
		var k := clampf((b.time-b.collapsed)/0.63,0.0,1.0)
		if k<1.0: pic("tower",p-Vector2(0,81*(1-k)),Vector2(151,187*(1-k)),k*0.52,Color(1,1,1,1-k))
		for i in 12:
			var q := p+Vector2(sin(i*13.0)*58,cos(i*8.0)*10)
			oval(q,13,8,Color("594360"))
			line(q-Vector2(9,3),q+Vector2(4,-5),Color("ba8490"),3)
		line(p,p-Vector2(0,112)*k,DARK,5)
		var flag := p-Vector2(0,109)*k
		shape(PackedVector2Array([flag,flag+Vector2(55,6),flag+Vector2(41,18),flag+Vector2(55,38),flag+Vector2(0,32)]),Color("147496"))
		gem(flag+Vector2(18,16),11,GOLD)
		label("탈환",p-Vector2(0,137),21,MINT)

func draw_mage() -> void:
	var s := 1.0 if b.aim.x>=0 else -1.0
	var p := b.mage
	var walk := sin(b.step_cycle) if b.movement.length()>0 else 0.0
	var kick := sin(PI*clampf(b.cast/0.34,0,1))
	var bob := sin(clock*3.6)*1.5+absf(walk)*4
	oval(p,35,10,Color("23243c62"))
	oval(p,42,15,Color("31acb3"),2.6)
	for i in 4:
		var angle := clock*1.6+i*PI*0.5
		gem(p+Vector2(42*cos(angle),15*sin(angle)),4,WHITE)
	var center := p-Vector2(0,44+bob)-b.aim*kick*6.0
	var key := "back" if b.aim.y < -0.52 else "mage"
	pic(key,center,Vector2(s*(93-9*kick),92+7*kick),s*(0.11*kick+walk*0.06))
	var wand := center+Vector2(27*s,-16)
	var grow := 0.0
	if b.mode==Battle.READY: grow=0.62
	elif b.mode==Battle.PLAY and b.recharge>0: grow = clampf(1-b.recharge/(0.72 if b.launches==0 else 0.39),0,1)
	if grow>0:
		var size := 16+grow*64.0
		pic("star",wand,Vector2(size,size),clock*3.0)
	if b.mode==Battle.READY:
		label("별부름이",p-Vector2(0,108),17,CREAM)

func draw_enemy(e: Dictionary) -> void:
	var large: bool = e.kind==2
	var size := 116.0 if large else (43.0 if e.kind==1 else 37.0)
	var p: Vector2 = e.p
	var phase: float = b.time*7.0+e.id*8.5
	var squish := float(e.flash)/0.075
	var air := 0.0
	if e.launched:
		air = sin(PI*e.flight/(0.62 if large else 0.33))*31
		line(p-Vector2(0,air+13),p-e.v*0.058-Vector2(0,air+13),Color("ff7b218e"),12)
	elif e.kind==1: air = 10+sin(phase)*5
	else: air = absf(sin(phase))*2.0
	oval(p,size*0.4,size*0.104,Color("44344857"))
	var turn: float = (1.0-e.flight)*6.0 if e.launched else sin(phase)*0.034
	var dir := -1.0 if large else (1.0 if p.x>Battle.KEEP.x else -1.0)
	var wh := Vector2(dir*size*(1+squish*0.28),size*(1-squish*0.30))
	var tint := Color(4,4,3,1) if e.flash>0.042 else WHITE
	pic(MOB[e.kind],p-Vector2(0,wh.y*0.43+air),wh,turn,tint)
	if large and not e.launched:
		var y := p-Vector2(0,126+sin(clock*6)*4)
		gem(y,12,Color("e3433a"))
		if b.mode==Battle.READY: label("첫 공격",y-Vector2(0,26),18,GOLD)

func fireball(o: Dictionary) -> void:
	var r := 21.0 if o.small else Battle.ORB_RADIUS
	var p: Vector2 = o.p-Vector2(0,33)
	var trail: float = minf(145,o.age*650.0)
	oval(o.p,r*1.28,r*0.38,Color("d1491b5b"))
	for i in range(8,0,-1):
		var k := i/8.0
		var n: Vector2 = p-o.v*k*trail+o.v.orthogonal()*sin(24*b.time+i)*k*7.0
		oval(n,r*(1-0.70*k),r*(1-0.68*k),Color(1,0.20+0.6*(1-k),0.04,0.85-0.5*k))
	pic("star",p,Vector2.ONE*r*3.72,b.time*6)

func draw_pool(pool: Dictionary) -> void:
	var radius: float = pool.r
	var fade := clampf(pool.life/0.5,0.0,1.0)
	oval(pool.p,radius,radius*0.60,Color(0.50,0.13,0.09,0.54*fade))
	oval(pool.p,radius,radius*0.60,Color(1,0.48,0.09,0.9*fade),3)
	for i in 15:
		var angle := i*2.4
		var p: Vector2 = pool.p+Vector2(cos(angle),sin(angle)*0.55)*radius*sqrt((i+1.0)/16.0)
		var h := 12+7*sin(b.time*11+i*1.7)
		var top := p+Vector2(4*sin(clock*9+i),-h)
		shape(PackedVector2Array([p+Vector2(-8,3),top-Vector2(0,9),p+Vector2(9,3)]),Color(1,0.23,0.0,fade*0.87))
		line(p,top,Color(1,0.8,0.15,fade),4)

func explosion(f: Dictionary) -> void:
	var p: Vector2 = f.p-Vector2(0,23)
	if not f.fired:
		var r: float = 64+f.age*540.0
		pic("star",p,Vector2.ONE*r*1.68,clock*4)
		oval(p,r*0.5,r*0.5,WHITE,4)
		return
	var k := clampf((f.age-0.12)/0.46,0.0,1.0)
	var r: float = f.r*(0.5+0.97*(1-pow(1-k,3.0)))
	var a := (1.0-k)*(0.7 if f.small else 1.0)
	oval(f.p,r*1.15,r*0.60,Color(1,0.97,0.69,a),9*a+1)
	oval(p,r,r,Color(1,0.34,0.08,a*0.36))
	for i in 14:
		var angle := TAU*i/14.0
		var d := Vector2.from_angle(angle)
		var length := r*(1.1+0.2*sin(i*42.0))
		var center := p+d*r*0.56
		var blob := (0.26+0.12*sin(i*4.0+k*8))*r*a
		oval(center,blob,blob,Color(1,0.22+0.12*(i%3),0.05,a))
		line(p+d*r*0.67,p+d*length,Color(1,0.87,0.23,a),6*a+1.0)
		line(p+d*r*0.82,p+d*length*1.06,Color(1,1,0.86,a),3*a+1.0)
	oval(p,r*0.61*a,r*0.61*a,Color(1,0.8,0.14,a))
	oval(p,r*0.52*a,r*0.52*a,Color(1,1,0.89,a))
	oval(p,r,r,Color(1,0.97,0.65,a),a*4.0+1.0)

func hud() -> void:
	if b.blaze>0 and motion and b.mode==Battle.PLAY:
		oval(Vector2(640,360),850,780,Color(1,0.8,0.4,b.blaze))
	panel(20,16,273,62,SHADE,GOLD)
	gem(Vector2(46,46),17,MINT)
	label("왕성",Vector2(93,36),17,CREAM,0)
	label(str(b.hp)+"%",Vector2(244,36),17,WHITE,0)
	line(Vector2(71,59),Vector2(271,59),Color("48516a"),9)
	if b.hp>0: line(Vector2(71,59),Vector2(71+2*b.hp,59),MINT,8)
	panel(518,11,244,68,SHADE,GOLD,15)
	label("공성탑 파괴" if b.tower_hp>0 else "왕성 수비",Vector2(640,31),16,GOLD,0)
	label("00  :  %02d"%maxi(0,ceili(Battle.DURATION-b.elapsed)),Vector2(640,57),23,WHITE,0)
	for i in 4:
		var rect := option_box(i)
		var active: bool = [b.auto,motion,not synth.muted,paused][i]
		var fill := Color("186771") if active else SHADE
		panel(rect.position.x,rect.position.y,80,40,fill,WHITE if rect.has_point(hover) else (MINT if active else GOLD))
		label(OPTIONS[i] if not (i==3 and paused) else ">",rect.get_center(),15 if i!=3 else 18,WHITE if active else GOLD,0)
	panel(22,651,275,49,SHADE,GOLD)
	label("처치  %d"%b.kills,Vector2(90,675),18,WHITE,0)
	gem(Vector2(166,675),10,GOLD)
	label("%d G"%b.coins,Vector2(225,675),18,GOLD,0)
	panel(982,651,276,49,SHADE,GOLD)
	label(REWARDS[b.perk] if b.perk>=0 else "화염구",Vector2(1037,675),18,GOLD,0)
	line(Vector2(1093,676),Vector2(1235,676),Color("46506b"),9)
	var progress := clampf(1.0-b.recharge/Battle.COOLDOWN,0,1)
	if progress>0: line(Vector2(1093,676),Vector2(1093+142*progress,676),Color("ff9850") if progress<1 else MINT,8)
	if b.mode==Battle.READY:
		panel(359,515,562,67,SHADE,GOLD,14)
		label("거인을 날려 공성탑을 파괴하라",Vector2(640,548),27,CREAM,0)
		panel(476,594,328,59,Color("a63231"),GOLD)
		label("SPACE   /   클릭   시작",Vector2(640,623),22,WHITE,2)
	else:
		if b.chain_t>0 and b.chain>=3:
			var scale_up := int(clampf((b.chain_t-1.02)*65,0,12))
			label("%d 연쇄!"%b.chain,Vector2(640,128),36+scale_up,GOLD,8)
		if b.tower_hp==0 and b.time-b.collapsed<2.0:
			label("공성탑 파괴!   +100 G",Vector2(640,186),32,CREAM,7)
	if b.mode==Battle.READY or b.mode==Battle.PLAY:
		panel(350,664,580,33,SHADE,Color("749bb2"),7)
		label("WASD  이동      SPACE  공격      V  AUTO      F  효과      M  소리      R  재시작",Vector2(640,680),14,WHITE,0)
	if paused or b.mode==Battle.CHEST or b.mode==Battle.OVER:
		shape(PackedVector2Array([Vector2.ZERO,Vector2(1280,0),Vector2(1280,720),Vector2(0,720)]),Color("0b1428aa"))
	if paused:
		panel(434,291,412,136,DARK,GOLD)
		label("일시 정지",Vector2(640,335),30,CREAM)
		label("클릭   /   ESC",Vector2(640,389),19)
	elif b.mode==Battle.CHEST:
		chest()
	elif b.mode==Battle.OVER:
		var won := b.hp>0 and b.tower_hp<=0
		panel(336,201,608,318,Color("17223bfd"),GOLD,21)
		label("왕성 수비 성공" if won else "수비 실패",Vector2(640,266),40,GOLD if won else Color("ffa685"))
		label("최고  %d 연쇄     /     %d 처치     /     %d G"%[b.peak,b.kills,b.coins],Vector2(640,351),22,WHITE)
		panel(488,417,304,58,Color("14616c"),MINT)
		label("R   /   다시 시작",Vector2(640,445),21,CREAM)

func chest() -> void:
	var t := b.choice_time
	var lift := 28.0*(1.0-pow(1.0-minf(t/0.4,1.0),3.0))
	var p := Vector2(640,185)
	for i in 12:
		var d := Vector2.from_angle(TAU*i/12.0+t*0.5)
		line(p+d*35,p+d*(55+10*sin(i+t*6.0)),Color("ffdc8180"),4)
	panel(596,184,88,43,Color("884834"),GOLD)
	panel(596,157-lift,88,27,Color("c07136"),GOLD)
	gem(p,14,MINT)
	label("화염구 강화",Vector2(640,259),34,GOLD,5)
	for i in 3:
		var r := reward_box(i)
		var selected := r.has_point(hover) or (i==2 and t>3.0)
		var c := r.get_center()
		var tone: Color = [MINT,Color("ddb2ff"),GOLD][i]
		panel(r.position.x,r.position.y,r.size.x,r.size.y,Color("293f59") if selected else SHADE,tone,15)
		label(str(i+1),c+Vector2(-112,-57),18,tone)
		var q := c-Vector2(0,40)
		if i==0:
			for j in 3: line(q+Vector2(-45,9*j-9),q+Vector2(22,9*j-9),tone,3)
			pic("star",q+Vector2(20,0),Vector2(60,60),t)
		elif i==1:
			for j in 3: pic("star",q+Vector2((j-1)*34,-10+abs(j-1)*13),Vector2(47,47),t)
		else:
			oval(q,29,29,tone,2)
			pic("star",q,Vector2(77,77),t)
		label(REWARDS[i],c+Vector2(0,11),24,tone)
		label(HINTS[i],c+Vector2(0,49),16,WHITE)
	label("1  /  2  /  3     또는 클릭     ·     %d초 후 대폭발 자동 선택"%ceili(4-t),Vector2(640,516),18,CREAM)
