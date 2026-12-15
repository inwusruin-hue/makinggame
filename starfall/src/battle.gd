extends RefCounted

const GOALS = [45,145,300,520]
const RANKS = ["화염구","3중 화염구","5중 화염구","회전 불꽃","화염 폭풍"]
const TAU2 = 6.283185307179586
var clock = 0.0
var timer = 0.0
var acc = 0.0
var state = 0
var paused = false
var auto_cast = true
var motion = true
var quiet = false
var hero_x = 668.0
var hero_y = 396.0
var move_x = 0.0
var move_y = 0.0
var hp = 100
var hurt = 0.0
var cast = 0.0
var cooldown = 0.0
var face = 1.0
var aim = 0.0
var level = 0
var kills = 0
var chain = 0
var peak = 0
var link = 0.0
var wave = 0
var next_wave = 0.8
var enemy_id = 0
var seed_value = 1216
var mobs = []
var shots = []
var blasts = []
var sparks = []
var values = []
var audio = []
var boost = 0.0
var freeze = 0.0
var flash = 0.0
var shake = 0.0
var special = 0.0
var pending = false
var focus_x = 0.0
var focus_y = 0.0
var focus_t = 0.0
var solar_count = 0
var boss_down = false
var boss_active = false
var contacts = 0
var thump = 0.0
var splinters = 0.0
var record = 0
var hit_goal = false

func rand01():
	seed_value = (seed_value*16807)%2147483647
	return seed_value/2147483647.0

func sound(name):
	if not quiet:
		audio.append(name)

func spawn(x,y,kind):
	enemy_id += 1
	var health = [34,29,218,6100]
	var speed = [53,74,44,51]
	var radii = [14,16,32,56]
	mobs.append({"id":enemy_id,"x":x,"y":y,"k":kind,"r":radii[kind],"hp":health[kind],"v":speed[kind]+rand01()*15+timer*1.35,"hit":0.0,"air":0.0,"dx":0.0,"dy":0.0,"dead":false,"toss":false})

func prepare():
	spawn(851.0,395.0,2)
	for i in 54:
		var row = floor(i/6.0)
		spawn(901.0+row*33+rand01()*7,306.0+(i%6)*34+rand01()*17,int(rand01()*1.42))
	for i in 72:
		var a = i*2.399963
		var d = 262.0+rand01()*180
		if cos(a)<0.65:
			spawn(hero_x+cos(a)*d,hero_y+sin(a)*d*0.69,int(rand01()*1.6))

func begin():
	if state!=0:
		return
	state = 1
	cooldown = 0.12
	special = 2.25
	sound("bell")

func volley():
	var target = 0.0
	var nearest = 9999999.0
	for e in mobs:
		if e.dead:
			continue
		var dx = e.x-hero_x
		var dy = e.y-hero_y
		var sq = dx*dx+dy*dy
		if sq<nearest:
			nearest = sq
			target = atan2(dy,dx)
	if focus_t>0:
		target = atan2(focus_y-hero_y,focus_x-hero_x)
	if timer<0.5:
		target = 0.0
	aim = target
	face = 1.0
	if cos(target)<0:
		face = -1.0
	cast = 0.27
	cooldown = 0.66-level*0.072
	var count = [1,3,5,8,12][level]
	for i in count:
		var a = target+(i-floor(count*0.5))*0.315
		if level>=3:
			a = target+TAU2*i/count+0.12*sin(timer*10)
		var v = 730.0+level*42.0
		if timer<0.5:
			v = 490.0
		shots.append({"x":hero_x+cos(a)*35,"y":hero_y+sin(a)*35,"dx":cos(a),"dy":sin(a),"age":0.0,"v":v,"radius":34.0+level*1.5,"gone":false})
	sound("cast")

func focus(x,y):
	if state!=1 or paused:
		return
	focus_x = x
	focus_y = y
	focus_t = max(cooldown+0.04,0.28)
	pending = true

func solar(x,y):
	special = 4.4
	solar_count += 1
	pending = false
	ignite(x,y,252.0+level*22,0.0,0.0,2)
	sound("bell")

func ignite(x,y,r,dx,dy,style):
	var wait = 0.095
	if style==2:
		wait = 0.28
	if style==1:
		wait = 0.0
	blasts.append({"x":x,"y":y,"r":r,"dx":dx,"dy":dy,"kind":style,"age":-wait,"fired":style==1,"tick":0.25})
	if thump<=0 and style!=1:
		sound("strike")
		thump = 0.105

func shower(x,y,n):
	for i in n:
		if sparks.size()>=220:
			return
		var a = rand01()*TAU2
		var v = 80+rand01()*350
		sparks.append({"x":x,"y":y,"vx":cos(a)*v,"vy":sin(a)*v-90,"life":0.22+rand01()*0.27})

func hurt_enemy(e,dmg,dx,dy):
	if e.dead:
		return
	e.hp -= dmg
	e.hit = 0.09
	if e.k>=2 or (e.id%11==0 and values.size()<8):
		values.append({"x":e.x,"y":e.y-2*e.r,"t":0.55,"n":dmg,"large":e.k>1})
	if e.hp>0:
		return
	e.dead = true
	kills += 1
	if kills==2000:
		hit_goal = true
		boost = 1.35
		sound("reward")
	chain += 1
	peak = max(peak,chain)
	link = 1.25
	if e.k==3:
		boss_down = true
		freeze = 0.105
		flash = 0.18
		shake = 0.98
		sound("reward")
	var v = 505.0
	if e.k==2:
		v = 970.0
	e.air = 0.35
	e.dx = dx*v
	e.dy = dy*v
	shower(e.x,e.y-18,4)
	if splinters<=0:
		splinters = 0.14
		sound("debris")
	if level<4 and kills>=GOALS[level]:
		level += 1
		boost = 1.23
		sound("reward")
		cooldown = 0.0

func detonate(b):
	b.fired = true
	var dmg = 235+level*34
	var force = 0.46
	if b.kind==2:
		force = 1.0
		dmg = 830
	if timer<1:
		force = 0.88
	if flash<=0.005 or b.kind==2:
		sound("boom")
		freeze = max(freeze,force*0.074)
		shake = max(shake,force)
		flash = force*0.14
	shower(b.x,b.y,19)
	for e in mobs:
		if e.dead:
			continue
		var x = e.x-b.x
		var y = e.y-b.y
		if x*x+y*y>(b.r+e.r)*(b.r+e.r):
			continue
		var a = atan2(y,x)
		if b.kind!=2:
			a = atan2(b.dy+0.48*sin(a),b.dx+0.48*cos(a))
		hurt_enemy(e,dmg,cos(a),sin(a))

func fly(dt):
	for s in shots:
		s.age += dt
		s.x += s.dx*s.v*dt
		s.y += s.dy*s.v*dt
		if s.x< -25 or s.x>1305 or s.y< -25 or s.y>745:
			s.gone = true
			continue
		for e in mobs:
			if e.dead:
				continue
			var x = e.x-s.x
			var y = e.y-s.y
			if x*x+y*y<(s.radius+e.r)*(s.radius+e.r):
				ignite(e.x,e.y,103+level*7,s.dx,s.dy,0)
				s.gone = true
				break
	for b in blasts:
		b.age += dt
		if b.age<0:
			continue
		if not b.fired:
			detonate(b)
		if b.kind==1:
			continue
		b.tick -= dt
		if b.tick<=0:
			b.tick += 0.24
			for e in mobs:
				if e.dead:
					continue
				var x = e.x-b.x
				var y = e.y-b.y
				if x*x+y*y<b.r*b.r*0.44:
					var a = atan2(y,x)
					hurt_enemy(e,22,cos(a),sin(a))
	shots = shots.filter(func(s): return not s.gone)
	blasts = blasts.filter(func(b): return b.age<0.31 or (b.kind!=1 and b.age<1.15))

func march(dt):
	for e in mobs:
		e.hit = max(0.0,e.hit-dt)
		if e.dead:
			e.air -= dt
			e.x += dt*e.dx
			e.y += dt*e.dy
			if e.toss or e.air<=0.08:
				continue
			for o in mobs:
				if o.dead:
					continue
				var ox = o.x-e.x
				var oy = o.y-e.y
				var reach = o.r+e.r+5
				if ox*ox+oy*oy>reach*reach or ox*e.dx+oy*e.dy<0:
					continue
				contacts += 1
				var dir = atan2(e.dy+oy*4,e.dx+ox*4)
				hurt_enemy(o,72,cos(dir),sin(dir))
				if contacts%4==1:
					ignite(o.x,o.y,56.0,0,0,1)
				if e.k!=2 or not o.dead:
					e.toss = true
					break
		else:
			var dx = hero_x-e.x
			var dy = hero_y-e.y
			var dist = max(0.01,sqrt(dx*dx+dy*dy))
			if dist<e.r+14.0:
				if hurt<=0:
					hp = max(0,hp-10-e.k*3)
					hurt = 0.73
					shake = 0.64
					sound("strike")
			else:
				e.x += dx*dt*e.v/dist
				e.y += dy*dt*e.v/dist
	mobs = mobs.filter(func(e): return not e.dead or e.air>0)

func pack():
	wave += 1
	next_wave += 0.5
	var n = 10+int(timer*1.19)
	if wave%11==0 or wave==57:
		n += 121
	if timer>25:
		n += 13
	for i in n:
		if mobs.size()>=310:
			break
		var a = wave*2.4+i*0.122+rand01()*0.08
		var d = 410.0+rand01()*270.0
		var x = clamp(hero_x+cos(a)*d,45.0,1250.0)
		var y = clamp(hero_y+sin(a)*d*0.61,82.0,690.0)
		if abs(x-hero_x)+abs(y-hero_y)<196:
			x = 1325.0-x
			y = 770.0-y
		var k = int(rand01()*1.7)
		if wave%3==0 and i==0:
			k = 2
		spawn(x,y,k)

func step_game(dt):
	timer += dt
	if timer>=29.999999 or hp<=0:
		state = 2
		timer = min(30.0,timer+0.000001)
		record = max(kills,record)
		sound("reward")
		return
	shake = max(0.0,shake-dt*3.6)
	flash = max(0.0,flash-dt)
	freeze -= dt
	if freeze>0:
		return
	if timer>0.53 and timer<1.05:
		dt *= 0.47
	cast = max(0.0,cast-dt)
	hurt = max(0.0,hurt-dt)
	thump -= dt
	splinters -= dt
	focus_t -= dt
	boost -= dt
	link -= dt
	if link<=0:
		chain = 0
	var speed = 284*dt/max(1.0,sqrt(move_x*move_x+move_y*move_y))
	hero_x = clamp(hero_x+move_x*speed,253.0,1120.0)
	hero_y = clamp(hero_y+move_y*speed,175.0,626.0)
	if timer>=next_wave:
		pack()
	if timer>=20 and not boss_active:
		boss_active = true
		spawn(1090,227,3)
		sound("bell")
	cooldown -= dt
	if cooldown<=0:
		volley()
	special = max(0.0,special-dt)
	if special<=0:
		if pending:
			solar(focus_x,focus_y)
		elif auto_cast:
			solar(hero_x,hero_y)
	fly(dt)
	march(dt)
	for s in sparks:
		s.x += s.vx*dt
		s.y += s.vy*dt
		s.vy += 720*dt
		s.life -= dt
	for v in values:
		v.t -= dt
	sparks = sparks.filter(func(s): return s.life>0)
	values = values.filter(func(v): return v.t>0)

func advance(dt):
	if paused:
		return
	clock += dt
	if state!=1:
		return
	acc += min(0.25,dt)
	while acc+0.00000001>=0.016666666666666666 and state==1:
		acc -= 0.016666666666666666
		step_game(0.016666666666666666)
