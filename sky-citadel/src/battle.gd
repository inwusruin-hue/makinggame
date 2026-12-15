extends RefCounted
# Logical coordinates are ground contacts. Integrate at 120 Hz so that even
# the launched giant advances less than a small enemy radius per substep.
const READY := 0
const PLAY := 1
const CHEST := 2
const OVER := 3
const STEP := 1.0 / 120.0
const KEEP := Vector2(302, 378)
const TOWER := Vector2(1124, 377)
const HOME := Vector2(454, 378)
const TOWER_MAX := 3100
const ORB_RADIUS := 32.0
const DURATION := 30.0
const PORTS := [Vector2(1190,370),Vector2(1040,596),Vector2(630,660),Vector2(211,600),Vector2(70,375),Vector2(212,130),Vector2(630,85),Vector2(1040,136)]
const WAVE_ORDER := [6,2,1,5,0,7,3,4,6,0,2,1,7,5,0,3]
const COOLDOWN := 0.93

var mode := READY
var auto := true
var elapsed := 0.0
var time := 0.0
var accumulator := 0.0
var choice_time := 0.0
var perk := -1
var mage := HOME
var aim := Vector2.RIGHT
var movement := Vector2.ZERO
var pointer := TOWER
var pointing := false
var aimed_request := false
var shoot_held := false
var request := 0.0
var step_cycle := 0.0
var recharge := 0.0
var cast := 0.0
var hp := 100
var tower_hp := TOWER_MAX
var collapsed := -1.0
var freeze := 0.0
var slow := 0.0
var picked_at := 0.0
var destroyed_at := -1.0
var trauma := 0.0
var blaze := 0.0
var enemies := []
var shots := []
var flares := []
var echoes := []
var fields := []
var particles := []
var numbers := []
var sounds := []
var kills := 0
var coins := 0
var chain := 0
var peak := 0
var chain_t := 0.0
var impacts := 0
var collisions := 0
var tower_hits := 0
var giant_hits := 0
var launches := 0
var gates := {}
var serial := 0
var next_wave := 3.4
var wave := 0
var next_crack := 0.0
var next_debris := 0.0
var rng := RandomNumberGenerator.new()
var fx := RandomNumberGenerator.new()

func _init() -> void:
	rng.seed = 1216
	fx.seed = 412
	spawn(Vector2(679,378),2)
	for col in 10:
		for row in 5:
			var spacing := 34.0+float(col)*1.6
			var p := Vector2(754+31*col,378+(row-2)*spacing+((col%2)*12-6))
			spawn(p+Vector2(rng.randf_range(-3,3),rng.randf_range(-4,4)),1 if (col+row)%4==0 else 0)

func spawn(p: Vector2, kind: int) -> void:
	serial += 1
	var health: int = [38,31,120][kind]
	enemies.append({"id":serial,"p":p,"kind":kind,"hp":health,"max":health,
		"r":float([15,16,42][kind]),"speed":float([45,64,32][kind])+rng.randf_range(-4,4),
		"v":Vector2.ZERO,"flash":0.0,"launched":false,"flight":0.0,"dead":false,"swing":0.0})

func start() -> void:
	if mode != READY: return
	mode = PLAY
	recharge = 0.72
	request = 0.82
	sound("bell")

func choose(index: int) -> void:
	if mode != CHEST or index < 0 or index > 2: return
	perk = index
	picked_at = elapsed
	mode = PLAY
	recharge = 0.0
	request = 0.30
	sound("reward")
	spark(mage,22,Color("fff48c"),145.0)

func sound(key: String) -> void:
	sounds.append(key)

func spark(p: Vector2, n: int, color: Color, power: float) -> void:
	for i in mini(n, 230-particles.size()):
		var dir := Vector2.from_angle(fx.randf()*TAU)
		var life := fx.randf_range(0.22,0.62)
		particles.append({"p":p,"v":dir*fx.randf_range(power*0.35,power)-Vector2(0,65),
			"t":life,"life":life,"color":color,"w":fx.randf_range(2,5)})

func number(p: Vector2, value: int, heavy: bool) -> void:
	# Keep the heavy readout visible even in a dense cascade.
	for i in range(numbers.size()-1,-1,-1):
		var n: Dictionary = numbers[i]
		if absf(n.p.x-p.x)<66 and absf(n.p.y-p.y+26)<47:
			if not heavy: return
			numbers.remove_at(i)
	if numbers.size() >= 16: numbers.pop_front()
	numbers.append({"p":p+Vector2(fx.randf_range(-13,13),-26),"t":0.65,"value":value,"heavy":heavy})

func impact(stop: float, strength: float) -> void:
	freeze = maxf(freeze,stop)
	trauma = minf(1.0,trauma+strength)
	blaze = maxf(blaze,0.10)

func fall(e: Dictionary) -> void:
	if e.dead: return
	e.dead = true
	kills += 1
	coins += 8 if e.kind==2 else 1
	spark(e.p,9 if e.kind==2 else 3,Color("ffe079"),200)
	if time >= next_debris:
		next_debris = time+0.14
		sound("debris")

func damage(e: Dictionary, amount: int, dir: Vector2, force: float, big: bool) -> void:
	if e.dead: return
	e.hp -= amount
	e.flash = 0.075
	if big or numbers.size()<10 or e.id%4==0: number(e.p,amount,big)
	if e.hp<=0 and not e.launched:
		# Lethal hits turn a body into a short-lived projectile. The enemy
		# cannot damage the keep or be counted a second time during flight.
		e.launched = true
		e.flight = 0.62 if e.kind==2 else 0.33
		e.v = dir*force
		if e.kind==2: giant_hits += 1
		chain = chain+1 if chain_t>0 else 1
		chain_t = 1.2
		peak = maxi(peak,chain)
		spark(e.p,4,Color("ff7128"),160)

func hit_tower(amount: int) -> void:
	if tower_hp<=0: return
	tower_hp = maxi(0,tower_hp-amount)
	tower_hits += 1
	if amount>=60: number(TOWER-Vector2(0,90),amount,true)
	if tower_hp==0:
		collapsed = time
		destroyed_at = elapsed
		impact(0.105,1.0)
		spark(TOWER-Vector2(0,80),68,Color("ffc477"),365)
		sound("boom")
		sound("reward")
		coins += 100

func incoming() -> void:
	if wave >= WAVE_ORDER.size(): return
	var gate: int = WAVE_ORDER[wave]
	gates[gate] = true
	var at: Vector2 = PORTS[gate]
	if gate!=4: at += at.direction_to(KEEP)*72.0
	var side := at.direction_to(KEEP).orthogonal()
	var count := 6 if gate==4 else (15 if gate in [0,1,6,7] else 9)
	for i in count:
		var lane := side*(float(i%3)-1.0)*31.0
		spawn(at+lane+KEEP.direction_to(at)*float(i/3)*39.0,1 if i%3==1 else 0)
	if gate==0: spawn(at-Vector2(192,0),2)
	wave += 1
	next_wave = time + (1.55 if perk>=0 else 1.8)

func target() -> Vector2:
	var point := TOWER
	var score := INF
	for e in enemies:
		if e.launched or e.dead: continue
		var urgency: float = e.p.distance_to(KEEP)
		if e.kind==2: urgency -= 260.0
		if urgency < score:
			score = urgency
			point = e.p
	return point

func cast_orb(dir: Vector2) -> void:
	aim = dir.normalized() if dir.length_squared()>0.001 else Vector2.RIGHT
	launches += 1
	recharge = COOLDOWN
	cast = 0.34
	sound("cast")
	var angles := [-0.25,0.0,0.25] if perk==1 else [0.0]
	for angle in angles:
		var v := aim.rotated(float(angle))
		shots.append({"p":mage+v*37.0,"v":v,"life":2.0,"age":0.0,
			"pierce":2 if perk==0 else 0,"small":angle!=0.0,"seen":{}})

func light(p: Vector2, dir: Vector2, small: bool) -> void:
	var radius := 131.0 if perk==2 else (63.0 if small else 89.0)
	flares.append({"p":p,"dir":dir,"r":radius,"age":0.0,"fired":false,"small":small})
	if time>=next_crack:
		sound("strike")
		next_crack = time+0.08

func burst(f: Dictionary) -> void:
	f.fired = true
	impacts += 1
	if impacts==1: slow = 1.15
	if not f.small:
		impact(0.075 if impacts==1 else 0.043,0.65)
		sound("boom")
	spark(f.p,12 if f.small else 26,Color("ffb32c"),310.0)
	fields.append({"p":f.p,"r":float(f.r)*0.82,"life":2.35,"tick":0.22})
	if fields.size()>16: fields.pop_front()
	for e in enemies:
		if e.dead or e.launched: continue
		var delta: Vector2 = e.p-f.p
		if delta.length()>f.r+e.r: continue
		var push: Vector2 = (f.dir*1.45+delta.normalized()*0.57).normalized()
		if e.kind==2: push = f.dir
		damage(e,90 if f.small else 160,push,980 if e.kind==2 else 615,e.kind==2)
	if f.p.distance_to(TOWER) <= f.r+46:
		hit_tower(70 if f.small else (225 if perk==2 else 175))

func fly(dt: float) -> void:
	for b in shots:
		b.age += dt
		b.life -= dt
		b.p += b.v*(395.0 if launches==1 else 690.0)*dt
		var r := 21.0 if b.small else ORB_RADIUS
		var victim = null
		for e in enemies:
			if e.dead or e.launched or b.seen.has(e.id): continue
			if b.p.distance_squared_to(e.p)<(r+e.r)*(r+e.r):
				victim = e
				break
		if victim!=null:
			b.seen[victim.id] = true
			light(victim.p,b.v,b.small)
			if b.pierce>0:
				b.pierce -= 1
			else: b.life = 0.0
		elif tower_hp>0 and b.p.distance_to(TOWER)<r+48.0:
			light(TOWER,b.v,b.small)
			b.life = 0.0
		elif b.life<=0.0 or not Rect2(0,0,1280,720).has_point(b.p):
			light(b.p,b.v,b.small)
			b.life = 0.0
	shots = shots.filter(func(b): return b.life>0.0)
	for f in flares:
		f.age += dt
		if not f.fired and f.age>=0.12: burst(f)
	flares = flares.filter(func(f): return f.age<0.58)
	for pool in fields:
		pool.life -= dt
		pool.tick -= dt
		if pool.tick>0: continue
		pool.tick += 0.24
		for e in enemies:
			if not e.dead and not e.launched and pool.p.distance_to(e.p) < pool.r+e.r:
				damage(e,15,pool.p.direction_to(e.p),340.0,false)
		if pool.p.distance_to(TOWER)<pool.r+32.0: hit_tower(4)
	fields = fields.filter(func(h): return h.life>0.0)

func chain_blast(p: Vector2, dir: Vector2) -> void:
	# A contact ignites a small secondary blast, never a timer-only chain.
	echoes.append({"p":p,"age":0.0})
	for e in enemies:
		if e.dead or e.launched or e.p.distance_squared_to(p)>44.0*44.0: continue
		damage(e,42,(dir+p.direction_to(e.p)*0.4).normalized(),525.0,false)

func move_enemies(dt: float) -> void:
	for wavelet in echoes: wavelet.age += dt
	echoes = echoes.filter(func(w): return w.age<0.28)
	for e in enemies:
		if e.dead: continue
		e.flash = maxf(0,e.flash-dt)
		if e.launched:
			e.p += e.v*dt
			e.flight -= dt
			if tower_hp>0 and e.p.distance_to(TOWER)<49.0+e.r:
				hit_tower(225 if e.kind==2 else 14)
				fall(e)
				continue
			if e.flight<=0 or not Rect2(-30,-30,1340,780).has_point(e.p):
				fall(e)
				continue
			for other in enemies:
				if other.dead or other.launched: continue
				var diff: Vector2 = other.p-e.p
				var reach: float = other.r+e.r+4.0
				if diff.length_squared()>reach*reach or diff.dot(e.v)<0: continue
				collisions += 1
				var dir: Vector2 = (e.v.normalized()+diff.normalized()*0.36).normalized()
				damage(other,130 if e.kind==2 else 54,dir,570.0,other.kind==2)
				# A nonlethal collision stops the source, preventing repeat hits.
				if not other.launched:
					fall(e)
					break
				if collisions%5==1: chain_blast(other.p,dir)
				if time>=next_crack:
					next_crack = time+0.09
					sound("strike")
					trauma = minf(1.0,trauma+0.12)
				spark(other.p,3,Color("ff7929"),185.0)
		else:
			var d: Vector2 = KEEP-e.p
			if d.length()>43+e.r:
				e.p += d.normalized()*e.speed*dt
			else:
				e.swing -= dt
				if e.swing<=0:
					e.swing = 1.2
					hp = maxi(0,hp-(9 if e.kind==2 else 2))
					spark(KEEP,6,Color("fc5259"),85)
					trauma = minf(1.0,trauma+0.2)
	enemies = enemies.filter(func(e): return not e.dead)

func advance(dt: float) -> void:
	accumulator += minf(dt,0.25)
	while accumulator+0.00000001 >= STEP:
		accumulator -= STEP
		tick(STEP)

func tick(dt: float) -> void:
	if mode==READY or mode==OVER: return
	elapsed += dt
	if elapsed+0.00000001>=DURATION or hp<=0:
		if elapsed+0.00000001>=DURATION: elapsed = DURATION
		mode = OVER
		return
	if mode==CHEST:
		choice_time += dt
		if choice_time+0.00000001>=4.0: choose(2)
		return
	if freeze>0.0:
		freeze = maxf(0,freeze-dt)
		return
	if slow>0:
		slow -= dt
		dt *= 0.32
	time += dt
	trauma = maxf(0,trauma-dt*2.3)
	blaze = maxf(0,blaze-dt)
	chain_t = maxf(0,chain_t-dt)
	recharge = maxf(0,recharge-dt)
	cast = maxf(0,cast-dt)
	request = maxf(0,request-dt)
	if movement.length_squared()>0.01:
		var next := mage+movement.limit_length(1.0)*270.0*dt
		mage = next.clamp(Vector2(217,182),Vector2(1056,558))
		if mage.distance_to(KEEP)<86.0: mage = KEEP+KEEP.direction_to(mage)*86.0
		step_cycle += dt*13.0
	if time>=next_wave: incoming()
	if recharge<=0 and (auto or request>0 or shoot_held):
		var manual_aim := pointing or (aimed_request and request>0)
		var point := pointer if manual_aim else target()
		if manual_aim or tower_hp>0 or point!=TOWER: cast_orb(point-mage)
		request = 0.0
		aimed_request = false
	fly(dt)
	move_enemies(dt)
	for n in numbers: n.t -= dt
	numbers = numbers.filter(func(n): return n.t>0.0)
	for p in particles:
		p.t -= dt
		p.p += p.v*dt
		p.v.y += 420*dt
	particles = particles.filter(func(p): return p.t>0.0)
	if perk<0 and elapsed>=7.0 and (kills>=12 or elapsed>=9.0):
		mode = CHEST
		pointing = false
		aimed_request = false
		shoot_held = false
		sound("bell")
