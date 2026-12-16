extends RefCounted

const GOALS = [180,650,1350]
var front = 1
const WAVES = ["선봉대","마수 돌격","비행 군단","중갑 부대","대공세"]
var phase = 0
var elapsed = 0.0
var ruins_x = 0.0
var ruins_y = 0.0
var record_front = 1
var earned = 0
var cards = 0
var total = 0
var ward = 1650
var breach = 0.0
var gate_x = 1038.0
var gate_y = 395.0
var core = null
var side = 1
var fracture = 0.0
var boss_time = 0.0
var max_hp = 100
var force_scale = 1.0
var broken = false
var next_surge = 32.0
var SKILLS = []
var INFO = []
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
var expert = false
var auto_pick = false
var offers = []
var ranks = [0,0,0,0,0,0,0,0,0,0]
var last_pick = -1
var card_time = 0.0
var trails = []
var arcs = []
var danger = []
var boss_attack = 20.9
var speed_mult = 1.0
var lean_x = 0.0
var lean_y = 0.0
var hover_x = -1.0
var hover_y = -1.0
var lightning_cd = 0.0
var ring_cd = 0.0

const JOBS = ["검호","별부름이","풍궁수"]
const ULT = ["천검강림","대폭발","폭풍천궁"]
var job = 1
var sweeps = []
var dash_cd = 0.0
var dash_left = 0.0
var dash_x = 0.0
var dash_y = 0.0
var echoes = []
var dash_id = 0
var raid = 0
var breaks = 0
var rush_hits = 0
var boss_hits = 0
var parry = 0.0
var raiders = []

# Each expedition starts empty. Loot has a separate random stream, so it
# cannot change formations or card rolls just by choosing a different item.
const SLOTS = ["무기","투구","갑옷","장갑","신발","망토","반지","목걸이"]
const RARITY = ["미획득","일반","희귀","전설"]
const TONES = ["61758e","d3deec","6fdfff","ffca69"]
const ORDER = [0,4,6,3,1,7,5,2]
var gear = [0,0,0,0,0,0,0,0]
var temper = [0,0,0,0,0,0,0,0]
var loot_count = 0
var pieces = 0
var power = 0
var crowns = 0
var loot_rng = 12161
var loot_flights = []
var notice = 0.0
var recent = -1
var bag = false
var path_id = 0
var swings = 0
var echo_in = 0.0
var echo_angle = 0.0
var rush_cd = 0.0
var rush_charge = 0
var rush_fx = []
var proc_name = ""
var proc_t = 0.0
var triggers = 0

func relic_name(slot):
	if slot==0:
		return ["잔월검","유성 지팡이","회오리 활"][job]
	return ["","파성 투구","성벽 갑옷","광풍 장갑","유령 장화","흡혈 망토","뇌광 반지","일식 목걸이"][slot]

func icon_id(slot):
	if slot==0:
		return [0,9,8][job]
	return slot

func art_name(n):
	if n==0:
		return ["잔월 연참","쌍둥이 유성","폭풍 일제사격"][job]
	return ["환영 질풍참","불사조 돌진","바람길 돌파"][job]

func effect(slot):
	var r = gear[slot]
	if r==0:
		return "미획득"
	if slot==0:
		return art_name(path_id)+" · 피해 +"+str(6*r)+"%"
	return ["","보스·문 피해 +"+str(12*r)+"%","최대 체력 +"+str(12*r),"공격 속도 +"+str(6*r)+"%","대시 대기 −"+str(15*r)+"%","120처치마다 체력 +"+str(2*r),"낙뢰 전이 "+str(2*r)+"명","필살기 충전 +"+str(10*r)+"%"][slot]

func toggle_bag():
	if bag:
		bag = false
		paused = false
	elif (state==1 or state==3) and not paused:
		bag = true
		paused = true

func attune(n):
	if not bag or n<0 or n>1 or gear[0]==0 or (n==1 and gear[4]==0) or path_id==n:
		return
	path_id = n
	sound("bell")

func bag_click(x,y):
	if bag:
		if y>=497 and y<=584 and x>=151 and x<=1129:
			attune(int(x>=640))
		elif (y>=600 and y<=668 and abs(x-640)<170) or x<108 or x>1172 or y<39 or y>680 or (x>1071 and y<111):
			toggle_bag()
		return true
	if (state==1 or state==3) and not paused and y>=632 and y<=709 and x>=370 and x<=772:
		toggle_bag()
		return true
	return false

func drop_relic(x,y,boss):
	var slot = ORDER[loot_count%8]
	loot_rng = (loot_rng*16807)%2147483647
	var chance = loot_rng%100
	var grade = 1
	if boss or chance<25:
		grade = 2
	if (boss and phase==4) or chance<5:
		grade = 3
	if loot_count==0:
		grade = 1
	if loot_count>=8:
		# Prefer the least developed slot with a seeded tie-break.
		slot = loot_rng%8
		for i in 8:
			if gear[i]+temper[i]<gear[slot]+temper[slot]:
				slot = i
		grade = max(grade,min(3,gear[slot]+1))
	loot_count += 1
	loot_flights.append({"slot":slot,"grade":grade,"x":x,"y":y,"age":0.0})
	sound("bell")

func equip(slot,grade):
	var old = gear[slot]
	if old==0:
		pieces += 1
	if grade<=old:
		temper[slot] += 1
		power += 1
	gear[slot] = max(grade,old)
	if slot==2:
		var gain = 12*(gear[slot]-old)
		max_hp += gain
		hp = min(max_hp,hp+gain)
	if slot==0 and old==0:
		swings = 2
	recent = slot
	notice = 2.35
	sound("reward")

func relic_tick(dt):
	notice = max(0.0,notice-dt)
	proc_t = max(0.0,proc_t-dt)
	for f in loot_flights:
		f.age += dt
		if f.age>=0.73:
			equip(f.slot,f.grade)
	if loot_flights.size()>0:
		loot_flights = loot_flights.filter(func(f): return f.age<0.73)
	for q in rush_fx:
		q.t -= dt
	if rush_fx.size()>0:
		rush_fx = rush_fx.filter(func(q): return q.t>0)
	if echo_in>0:
		echo_in -= dt
		if echo_in<=0:
			repeat_strike()
	rush_cd = max(0.0,rush_cd-dt)
	if (path_id==1 or dual()) and rush_charge>=100 and rush_cd<=0:
		var angle = aim
		if dual():
			angle = atan2(gate_y-hero_y,gate_x-hero_x)
			if not boss_down:
				for enemy in mobs:
					if enemy.k==3 and not enemy.dead:
						angle = atan2(enemy.y-hero_y,enemy.x-hero_x)
		phantom(angle)

func trigger(n):
	triggers += 1
	proc_name = art_name(n)
	proc_t = 0.58
	sound(["blade","cast","bow"][job])

func repeat_strike():
	trigger(0)
	var a = echo_angle
	var tier = gear[0]
	if job==0:
		var reach = 385+30*tier
		sweeps.append({"x":hero_x,"y":hero_y,"a":a+3.14159,"r":reach,"half":2.28,"life":0.24})
		for e in mobs:
			var x = e.x-hero_x
			var y = e.y-hero_y
			if not e.dead and x*x+y*y<(reach+e.r)*(reach+e.r) and x*cos(a)+y*sin(a)<=0.651*sqrt(x*x+y*y):
				hurt_enemy(e,210+55*tier+30*level,-cos(a),-sin(a))
	elif job==1:
		for i in 2:
			var dir = a+(i*2-1)*0.57
			var x = hero_x+cos(dir)*225
			var y = hero_y+sin(dir)*225
			ignite(x,y,145+18*tier,cos(dir),sin(dir),0)
			rush_fx.append({"x":x-65,"y":y-280,"u":x,"v":y,"t":0.24,"meteor":true})
	else:
		for i in 7:
			var dir = a+(i-3)*0.19
			shots.append({"hits":0,"last":-1,"x":hero_x,"y":hero_y,"dx":cos(dir),"dy":sin(dir),"age":0.0,"v":1340.0,"ice":true,"radius":15.0+2*tier,"gone":false})

func dual():
	return crowns>0 and boss_active

func phantom(a):
	if rush_cd>0 or (path_id!=1 and not dual()):
		return
	rush_cd = 1.0
	rush_charge = 0
	trigger(1)
	var dx = cos(a)
	var dy = sin(a)
	var x = hero_x-dx*105
	var y = hero_y-dy*105
	var length = 615
	rush_fx.append({"x":x,"y":y,"u":x+length*dx,"v":y+length*dy,"t":0.33,"meteor":false})
	for e in mobs:
		var along = (e.x-x)*dx+(e.y-y)*dy
		var across = abs((e.x-x)*dy-(e.y-y)*dx)
		if not e.dead and along>=-e.r and along<=length+e.r and across<92+e.r+gear[4]*11:
			if job==2:
				e.ice = 0.78
			hurt_enemy(e,540+100*gear[0]+65*level,dx,dy)
	if job==1:
		for i in 3:
			ignite(x+dx*(140+i*172),y+dy*(140+i*172),109,dx,dy,0)
	if job==0:
		sweeps.append({"x":x+dx*380,"y":y+dy*380,"a":a,"r":223,"half":2.05,"life":0.24})

func medals():
	if hp<=0:
		return 0
	return int(hit_goal)+int(boss_down)+int(rush_hits+boss_hits==0)

func select_job(n):
	if state!=0 or n<0 or n>2:
		return
	job = n
	SKILLS = [["쌍월참","빙결참","연쇄 번개","장검","검의 비","흡혈"],["불꽃 분열","서리별","연쇄 번개","거대 화염","별의 비","불사조"],["다중 사격","서리깃","연쇄 번개","폭풍 촉","순풍","생명의 숲"]][n]
	INFO = [["검기 각도 확대 · 피해 +120","검기 빙결 · 피해 +110","번개가 적 6마리에게 전이","검기 사거리 +120","천검강림 충전 속도 +84%","즉시 40 회복 · 처치 시 흡혈"],["화염구 4발 추가","적을 얼리는 별 4발 추가","번개가 적 6마리에게 전이","폭발 반경 50% 증가","대폭발 충전 속도 +84%","즉시 40 회복 · 처치 시 흡혈"],["관통 화살 4발 추가","빙결 화살 4발 추가","번개가 적 6마리에게 전이","관통 +2 · 파열 반경 +30","폭풍천궁 충전 속도 +84%","즉시 40 회복 · 처치 시 흡혈"]][n]
	SKILLS.append("반격 태세")
	SKILLS.append("공성의 힘")
	SKILLS.append("불굴의 맹세")
	SKILLS.append("속전속결")
	INFO.append("돌진 피해 1/3 · 저지력 3배")
	INFO.append("공격력 30% 추가")
	INFO.append("최대 체력 +20 · 즉시 50 회복")
	INFO.append("공속과 필살기 충전 가속")

func evade():
	if state!=1 or paused or dash_cd>0:
		return
	var angle = aim
	if abs(move_x)+abs(move_y)>0:
		angle = atan2(move_y,move_x)
	dash_x = cos(angle)
	dash_y = sin(angle)
	face = 1.0
	if dash_x<0:
		face = -1.0
	dash_left = 0.15
	dash_cd = 2.0*(1.0-gear[4]*0.15)
	phantom(angle)
	dash_id += 1
	hurt = max(hurt,0.24)
	sound(["blade","cast","bow"][job])

func dash_step(dt):
	var v = 1050
	if job==0:
		v = 1520
		echoes.append({"x":hero_x,"y":hero_y,"life":0.17,"face":face})
	hero_x += dash_x*v*dt
	hero_y += dash_y*v*dt
	lean_x = 0.0
	lean_y = 0.0
	if job==0:
		for e in mobs:
			if not e.dead and e.dash_id!=dash_id and (hero_x-e.x)*(hero_x-e.x)+(hero_y-e.y)*(hero_y-e.y)<(63+e.r)*(63+e.r):
				e.dash_id = dash_id
				hurt_enemy(e,630+level*65,dash_x,dash_y)
	dash_left = max(0.0,dash_left-dt)
	if dash_left<0.001:
		dash_left = 0.0
		if job==0:
			cooldown = 0.0

func threat():
	for e in raiders:
		if not e.dead and e.wind>0:
			return e
	return null

func siege(dt):
	parry -= dt
	if raid<5 and timer>=[3.6,9.2,14.8,20.3,25.8][raid]:
		var a = [2.84,-0.58,0.37,3.62,0.0][raid]
		var n = 1
		if phase==4 or (expert and raid%2==1):
			n = 2
		for i in n:
			a += 3.14159*i
			spawn(hero_x+cos(a)*305,hero_y+sin(a)*305,2)
			var e = mobs[mobs.size()-1]
			e.wind = 1.5
			e.hp = 1550+raid*430
			e.maxhp = e.hp
			e.shield = 730+raid*305
			if expert:
				e.shield += 410
			e.full = e.shield
			e.ux = -cos(a)
			e.uy = -sin(a)
			raiders.append(e)
		raid += 1
		sound("warn")
	for e in raiders:
		if e.dead:
			continue
		if e.wind>0:
			e.wind -= dt
			if e.wind<=0:
				e.dash = 0.41
				sound("blade")
		elif e.dash>0:
			e.dash -= dt
			e.x += e.ux*dt*1220
			e.y += e.uy*dt*1220
			if not e.struck and dash_left<=0 and (hero_x-e.x)*(hero_x-e.x)+(hero_y-e.y)*(hero_y-e.y)<2500:
				e.struck = true
				if hurt>0:
					continue
				rush_hits += 1
				hp = max(0,hp-int(26/(1.0+ranks[6])))
				hurt = 0.58
				shake = 0.95
				sound("boom")
	raiders = raiders.filter(func(e): return not e.dead and (e.wind>0 or e.dash>0))

func offer():
	# Roles rotate, capped skills give way to uncapped damage, health and speed.
	var decks = [[0,1,2],[6,0,3],[4,2,5],[1,4,3],[0,6,2],[3,1,5],[2,4,0],[6,5,1],[0,2,4]]
	var limits = [4,4,6,4,4,4,2]
	var deck = decks[cards%decks.size()]
	offers = []
	for i in 3:
		var k = deck[i]
		if ranks[k]>=limits[k]:
			k = 7+i
		offers.append(k)
	card_time = 0.0
	state = 3
	acc = 0.0
	sound("bell")

func choose(index):
	if state!=3 or index<0 or index>2 or paused:
		return
	last_pick = offers[index]
	ranks[last_pick] += 2
	cards += 1
	earned += 1
	level = min(10,cards*2)
	if last_pick==5:
		hp = min(max_hp,hp+40)
	if last_pick==4:
		special = 0.0
	if last_pick==8:
		max_hp += 20
		hp = min(max_hp,hp+50)
	state = 1
	offers = []
	boost = 1.1
	cooldown = 0.0
	sound("reward")

func advance_front():
	# The field, hero, weapons, incoming attacks and combo remain live.
	if phase==4:
		crowns += 1
		sound("bell")
	ruins_x = gate_x
	ruins_y = gate_y
	breach = 1.12
	front += 1
	phase = (front-1)%5
	record_front = max(record_front,front)
	side *= -1
	gate_x = hero_x+side*370
	gate_y = hero_y+[0.0,45.0,-53.0][(front-1)%3]
	fracture = 0.0
	timer = 0.0
	wave = 0
	next_wave = 0.35
	next_surge = 32.0
	earned = 0
	kills = 0
	raid = 0
	rush_hits = 0
	boss_hits = 0
	boss_active = false
	boss_down = false
	hit_goal = false
	broken = false
	core = null
	boost = 0.0
	hp = min(max_hp,hp+32)
	mobs = mobs.filter(func(e): return e.k!=4)
	ward = 1650+min(850,100*(front-1))
	force_scale = 1.0+0.21*(front-1)+0.008*(front-1)*(front-1)
	speed_mult = 1.0+min(0.65,0.045*(front-1))
	if expert:
		speed_mult *= 1.2
	state = 1
	# The next vanguard pours out at the new gate. Do not reset to the opening formation.
	var count = 60
	if expert:
		count = 87
	if phase==4:
		count += 88
	var room = max(0,448-mobs.size())
	count = min(count,room)
	for i in count:
		var a = i*2.399963+phase
		var d = 72+rand01()*164
		var k = int(rand01()*1.7)
		if phase==1:
			k = 0
		elif phase==2:
			k = 1
		elif phase==3 and i%10==0:
			k = 2
		if phase==4 and i%2==0:
			spawn(hero_x+cos(a)*448,hero_y+sin(a)*255,i%3)
		else:
			spawn(gate_x+cos(a)*d,gate_y+sin(a)*d*0.72,k)
	sound("bell")
	if phase==4:
		sound("warn")

func reinforce():
	for i in 48:
		var a = i*2.399963
		spawn(hero_x+cos(a)*475.0,hero_y+sin(a)*274.0,i%2)

func resolve_assault():
	if hp<=0:
		state = 2
		record = max(total,record)
		sound("warn")
		return
	if not boss_active and kills>=ward:
		boss_active = true
		boss_time = timer
		boss_attack = timer+0.72
		spawn(gate_x,gate_y,3)
		if dual():
			rush_charge = 100
			swings = 2
		sound("warn")
	if boss_down and core==null:
		spawn(gate_x,gate_y,4)
		core = mobs[mobs.size()-1]
		if dual():
			rush_charge = 100
			swings = 2
		cooldown = 0.0
		special = 0.0
		danger = []
		sound("bell")
	if broken:
		breach = 1.12
		state = 4
		acc = 0.0
		sound("boom")
		sound("reward")
		return
	if earned<GOALS.size() and kills>=GOALS[earned]:
		offer()

func set_mode(hard):
	if state!=0:
		return
	expert = hard
	if hard:
		speed_mult = 1.2
		for e in mobs:
			e.v *= speed_mult
		reinforce()
	begin()

func card_at(x,y):
	for i in 3:
		var left = 174+i*318
		if y>=212 and y<=524 and x>=left and x<=left+296:
			return i
	return -1

func bolt_chain(e):
	var x = e.x
	var y = e.y
	var limit = ranks[2]*3+gear[6]*2
	lightning_cd = 0.28
	for i in limit:
		var sq = 235.0*235.0
		var best = -1
		for j in mobs.size():
			var o = mobs[j]
			if o.dead or o.hit>0:
				continue
			var d = (x-o.x)*(x-o.x)+(y-o.y)*(y-o.y)
			if d<sq:
				best = j
				sq = d
		if best<0:
			break
		var enemy = mobs[best]
		arcs.append({"x":x,"y":y,"u":enemy.x,"v":enemy.y,"life":0.22})
		var a = atan2(enemy.y-y,enemy.x-x)
		hurt_enemy(enemy,180,cos(a),sin(a))
		x = enemy.x
		y = enemy.y


func rand01():
	seed_value = (seed_value*16807)%2147483647
	return seed_value/2147483647.0

func sound(name):
	if not quiet:
		audio.append(name)

func spawn(x,y,kind):
	enemy_id += 1
	var health = [68,95,580,8100]
	if timer>=1.0:
		health = [83+int(timer*2),165+int(timer*4),650+int(timer*24),8100]
		if expert:
			health[0] += 30
			health[1] += 60
	health.append(10200)
	health[kind] = int(health[kind]*force_scale)
	var speed = [53,74,44,51,0]
	if phase==1 and kind==0:
		speed[0] = 88
	if phase==2 and kind==1:
		speed[1] = 99
	if phase==4 and kind==3:
		health[3] = int(health[3]*1.45)
	var radii = [18,18,37,59,64]
	mobs.append({"dash_id":0,"wind":0.0,"dash":0.0,"struck":false,"maxhp":health[kind],"id":enemy_id,"x":x,"y":y,"k":kind,"r":radii[kind],"hp":health[kind],"ice":0.0,"v":(speed[kind]+rand01()*15+timer*1.35)*speed_mult,"hit":0.0,"air":0.0,"dx":0.0,"dy":0.0,"dead":false,"toss":false})

func prepare():
	select_job(job)
	spawn(668.0+side*183,395.0,2)
	for i in 54:
		var row = floor(i/6.0)
		spawn(668.0+side*(233.0+row*41+rand01()*7),272.0+(i%6)*48+rand01()*17,int(rand01()*1.42))
	for i in 72:
		var a = i*2.399963
		var d = 262.0+rand01()*180
		if cos(a)*side<0.65:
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
	var urgent = threat()
	if core!=null:
		target = atan2(gate_y-hero_y,gate_x-hero_x)
		nearest = (gate_x-hero_x)*(gate_x-hero_x)+(gate_y-hero_y)*(gate_y-hero_y)
	if urgent!=null:
		target = atan2(urgent.y-hero_y,urgent.x-hero_x)
	if focus_t>0:
		target = atan2(focus_y-hero_y,focus_x-hero_x)
	if front==1 and timer<0.5:
		target = atan2(0.0,side)
	aim = target
	face = 1.0
	if cos(target)<0:
		face = -1.0
	cast = 0.21
	cooldown = max(0.31,0.61-level*0.047)/sqrt(1.0+0.25*ranks[9])
	cooldown /= 1.0+gear[3]*0.06
	if gear[0]>0 and (path_id==0 or dual()):
		swings += 1
		if swings>=3:
			swings = 0
			echo_in = 0.135
			echo_angle = target
	var count = 1+int(level*0.77)+2*ranks[0]+2*ranks[1]
	if job==0:
		var reach = 323+level*26+60*ranks[3]
		var half = min(3.14,1.23+level*0.13+ranks[0]*0.50)
		if core!=null:
			half = 3.141593
		sweeps.append({"x":hero_x,"y":hero_y,"a":target,"r":reach,"half":half,"life":0.24})
		sound("blade")
		for e in mobs:
			if e.dead:
				continue
			var x = e.x-hero_x
			var y = e.y-hero_y
			var d = sqrt(x*x+y*y)
			if d>reach+e.r or x*cos(target)+y*sin(target)<cos(half)*d:
				continue
			if ranks[1]>0:
				e.ice = 0.38
			hurt_enemy(e,174+level*36+ranks[0]*60+ranks[1]*55,cos(target),sin(target))
			if (ranks[2]>0 or gear[6]>0) and lightning_cd<=0:
				bolt_chain(e)
		return
	if job==2:
		count += 3
		cooldown *= 0.76
	for i in count:
		var a = target+(i-floor(count*0.5))*0.315
		if count>=5 and (job!=2 or count>=7):
			a = target+TAU2*i/count+0.12*sin(timer*10)
		var cold = i>0 and i<=2*ranks[1]
		if job==2 and ranks[1]>0:
			var primary = int(floor(count*0.5))
			if count>=7:
				primary = 0
			cold = (i+count-primary)%count<2*ranks[1]
		var v = 765.0+level*32.0
		if front==1 and timer<0.5:
			v = 490.0
		var radius = 34.0+4*ranks[3]
		var sx = hero_x+face*34
		var sy = hero_y-9
		if job==2:
			v = 1220.0
			radius = 13.0
			sy = hero_y-6
		if i>0 and (abs(sin(a))>0.7 or cos(a)*face<0):
			sx = hero_x+cos(a)*26
			sy = hero_y+sin(a)*26
		if a==target and timer>=0.5:
			var d = sqrt(nearest)
			if urgent!=null:
				d = sqrt((urgent.y-hero_y)*(urgent.y-hero_y)+(urgent.x-hero_x)*(urgent.x-hero_x))
			if focus_t>0:
				d = sqrt((focus_y-hero_y)*(focus_y-hero_y)+(focus_x-hero_x)*(focus_x-hero_x))
			a = atan2(hero_y+sin(target)*d-sy,hero_x+cos(target)*d-sx)
		shots.append({"hits":0,"last":-1,"x":sx,"y":sy,"dx":cos(a),"dy":sin(a),"age":0.0,"v":v,"ice":cold,"radius":radius,"gone":false})
	sound(["blade","cast","bow"][job])

func focus(x,y):
	if state!=1 or paused:
		return
	focus_x = x
	focus_y = y
	focus_t = max(cooldown+0.04,0.28)
	pending = true

func solar(x,y):
	special = 4.4/(1.0+0.42*ranks[4])/sqrt(1.0+0.25*ranks[9])
	special /= 1.0+gear[7]*0.1
	solar_count += 1
	pending = false
	ignite(x,y,295.0+level*23,0.0,0.0,2)
	sound("bell")

func ignite(x,y,r,dx,dy,style):
	var wait = 0.037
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
	var bonus = gear[0]*0.06+power*0.02
	if e.k>=3:
		bonus += gear[1]*0.12+crowns*0.08
	dmg = int(dmg*(1.0+bonus+0.15*ranks[7]+0.04*max(0,cards-3)))
	if e.k==4:
		var band = int(ceil(3.0*e.hp/e.maxhp))
		e.hp = max(0,e.hp-dmg)
		if e.hp>0 and int(ceil(3.0*e.hp/e.maxhp))<band:
			fracture = 0.28
			shake = 0.87
			shower(e.x,e.y-45,29)
			sound("boom")
		if dmg>=100 and e.hit<=0.02 and values.size()<12:
			values.append({"x":e.x,"y":e.y-135,"t":0.55,"n":dmg,"large":true})
		if e.hit<=0.0:
			shower(e.x,e.y-51,7)
			sound("strike")
			shake = max(shake,0.45)
			e.hit = 0.086
		if e.hp<=0:
			broken = true
			e.dead = true
			shower(e.x,e.y-67,60)
		return
	if e.wind>0:
		var stagger = min(dmg,540)
		if job==2:
			stagger *= 0.68
		if e.ice>0:
			stagger *= 1.35
			if job==2:
				stagger *= 1.6
		e.shield -= stagger*(1+ranks[6])
		if e.shield<=0:
			e.wind = 0.0
			e.ice = 0.88
			parry = 0.82
			breaks += 1
			ignite(e.x,e.y,163,dx,dy,4)
			sound("reward")
		dmg = int(dmg*0.32)
		if e.wind>0:
			dmg = min(dmg,e.hp-1)
	if e.k>=2 and e.hit<=0.0:
		shake = max(shake,0.41)
		freeze = max(freeze,0.028)
		sound("strike")
	if e.hp>dmg and e.wind<=0 and e.dash<=0:
		var push = 11.0
		if e.k>=2:
			push = 3.0
		e.x += dx*push
		e.y += dy*push
	if e.dash>0:
		dmg = int(dmg*0.12)
	if e.k==3 and timer<boss_time+1.4:
		dmg = min(dmg,135)
	e.hp -= dmg
	e.hit = 0.086
	if values.size()<12 and (e.k>=2 or (e.id%11==0 and values.size()<7)):
		values.append({"x":e.x,"y":e.y-2*e.r,"t":0.55,"n":dmg,"large":e.k>1})
	if e.hp>0:
		return
	e.dead = true
	kills += 1
	total += 1
	if path_id==1 or dual():
		rush_charge = min(100,rush_charge+1)
	if kills==60 or kills==900:
		drop_relic(e.x,e.y,false)
	if e.k==3:
		drop_relic(e.x,e.y,true)
	if gear[5]>0 and total%120==0:
		hp = min(max_hp,hp+gear[5]*2)
	if e.id%3==0 and trails.size()<42:
		trails.append({"x":e.x,"y":e.y,"t":0.0,"swirl":sin(e.id)*55})
	if ranks[5]>0 and kills%95==0:
		hp = min(max_hp,hp+2*ranks[5])
	if kills==ward:
		hit_goal = true
		sound("reward")
	chain += 1
	peak = max(peak,chain)
	link = 1.25
	if e.k==3:
		boss_down = true
		freeze = 0.055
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

func detonate(b):
	b.fired = true
	var dmg = 126+level*23
	if b.kind==4:
		dmg = 1450
	var force = 0.15
	if b.kind==2:
		force = 1.0
		dmg = 890
	if timer<1:
		force = 0.47
	if ring_cd<=0 or b.kind==2:
		sound("boom")
		ring_cd = 0.117
		if b.kind==2:
			freeze = 0.041
		shake = max(shake,force)
		flash = max(0.0,(force-0.35)*0.14)
	shower(b.x,b.y,12)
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
		if b.kind==3:
			e.ice = 0.61
		hurt_enemy(e,dmg,cos(a),sin(a))
		if (ranks[2]>0 or gear[6]>0) and lightning_cd<=0:
			bolt_chain(e)

func fly(dt):
	for s in shots:
		s.age += dt
		s.x += s.dx*s.v*dt
		s.y += s.dy*s.v*dt
		if abs(s.x-hero_x)>733 or abs(s.y-hero_y)>477 or s.age>1.6:
			s.gone = true
			continue
		for e in mobs:
			if e.dead:
				continue
			var x = e.x-s.x
			var y = e.y-s.y
			if x*x+y*y<(s.radius+e.r)*(s.radius+e.r):
				if job==2:
					if e.id==s.last:
						continue
					s.last = e.id
					s.hits += 1
					if s.ice:
						e.ice = 0.52
					hurt_enemy(e,147+level*25,s.dx,s.dy)
					if (ranks[2]>0 or gear[6]>0) and lightning_cd<=0:
						bolt_chain(e)
					if s.hits>=4+ranks[3] or e.k>=2:
						ignite(e.x,e.y,84+15*ranks[3],s.dx,s.dy,0)
						s.gone = true
						break
					continue
				var kind = 0
				if s.ice:
					kind = 3
				ignite(e.x,e.y,(104+level*5)*(1.0+ranks[3]*0.25),s.dx,s.dy,kind)
				s.gone = true
				break
	for b in blasts:
		b.age += dt
		if b.age<0:
			continue
		if not b.fired:
			detonate(b)
		if b.kind==1 or b.kind==3:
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
	blasts = blasts.filter(func(b): return b.age<0.31 or (b.kind!=1 and b.kind!=3 and b.age<0.96))

func march(dt):
	for e in mobs:
		e.hit = max(0.0,e.hit-dt)
		if e.k==4:
			continue
		if e.dead:
			if e.hit>0.064:
				continue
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
				hurt_enemy(o,103+level*12,cos(dir),sin(dir))
				if contacts%4==1:
					ignite(o.x,o.y,56.0,0,0,1)
				if e.k!=2 or not o.dead:
					e.toss = true
					break
		else:
			var dx = hero_x-e.x
			var dy = hero_y-e.y
			var dist = max(0.01,sqrt(dx*dx+dy*dy))
			if dist>880:
				e.x = hero_x-dx/dist*551.0
				e.y = hero_y-dy/dist*327.0
				continue
			e.ice = max(0.0,e.ice-dt)
			if (e.k!=3 and (e.hit>0.056 or e.ice>0)) or e.wind>0 or e.dash>0:
				continue
			if (expert or phase==4) and e.k==3 and timer>=boss_attack:
				boss_attack = timer+1.55
				danger.append({"x":hero_x,"y":hero_y,"t":0.88})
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
	next_wave += 0.5-min(0.11,(front-1)*0.012)
	var n = 10+int(min(timer,35.0)*1.19)
	if wave%11==0 or wave==57:
		n += 121
	if timer>25:
		n += 13
	if phase==4 and wave%4==1:
		n += 64
	var cap = 310
	if expert:
		n = int(n*1.5)
		cap = 440
	for i in n:
		if mobs.size()>=cap:
			break
		var a = wave*2.4+i*0.122+rand01()*0.08
		var d = 410.0+rand01()*270.0
		var x = hero_x+cos(a)*d
		var y = hero_y+sin(a)*d*0.60
		if i%5==1 and not boss_down and abs(hero_x-gate_x)>140 and abs(hero_x-gate_x)<590:
			x = gate_x-side*(42+rand01()*92)
			y = gate_y-52+rand01()*112
		var k = int(rand01()*1.7)
		if phase==1 and i%3!=0:
			k = 0
		if phase==2 and i%3!=0:
			k = 1
		if phase==3 and i%12==0:
			k = 2
		if wave%3==0 and (i==0 or (expert and i==1)):
			k = 2
		spawn(x,y,k)

func step_game(dt):
	timer += dt
	elapsed += dt
	breach = max(0.0,breach-dt)
	fracture = max(0.0,fracture-dt)
	if hp<=0:
		resolve_assault()
		return
	relic_tick(dt)
	if timer>=next_surge:
		next_surge += 4.0
		danger.append({"x":hero_x,"y":hero_y,"t":1.0})
		sound("warn")
	shake = max(0.0,shake-dt*3.6)
	flash = max(0.0,flash-dt)
	freeze = max(0.0,freeze-dt)
	lightning_cd -= dt
	ring_cd -= dt
	for l in arcs:
		l.life -= dt
	arcs = arcs.filter(func(l): return l.life>0)
	for s in trails:
		s.t += dt*2.45
	trails = trails.filter(func(s): return s.t<1)
	for warn in danger:
		warn.t -= dt
		if warn.t<=0:
			if (hero_x-warn.x)*(hero_x-warn.x)+(hero_y-warn.y)*(hero_y-warn.y)<12544 and hurt<=0:
				boss_hits += 1
				hp = max(0,hp-19)
				hurt = 0.49
			ignite(warn.x,warn.y,121,0,0,1)
			shake = 0.59
			sound("boom")
	danger = danger.filter(func(w): return w.t>0)
	cast = max(0.0,cast-dt)
	hurt = max(0.0,hurt-dt)
	thump -= dt
	splinters -= dt
	focus_t -= dt
	boost -= dt
	link -= dt
	if link<=0:
		chain = 0
	var speed = 370*dt/max(1.0,sqrt(move_x*move_x+move_y*move_y))
	lean_x += (move_x*speed-lean_x)*0.73
	lean_y += (move_y*speed-lean_y)*0.73
	dash_cd = max(0.0,dash_cd-dt)
	for echo in echoes:
		echo.life -= dt
	echoes = echoes.filter(func(q): return q.life>0)
	if dash_left>0:
		dash_step(dt)
	else:
		hero_x += lean_x
		hero_y += lean_y
	if timer>=next_wave:
		pack()
	siege(dt)
	for sw in sweeps:
		sw.life -= dt
	sweeps = sweeps.filter(func(sw): return sw.life>0)
	cooldown -= dt
	if cooldown<=0 and dash_left<=0:
		volley()
	special = max(0.0,special-dt)
	if special<=0:
		if pending:
			solar(focus_x,focus_y)
		elif auto_cast:
			var urgent = threat()
			if urgent!=null:
				solar(urgent.x,urgent.y)
			elif core!=null and abs(hero_x-gate_x)<620 and abs(hero_y-gate_y)<350:
				solar(gate_x,gate_y)
			else:
				solar(hero_x,hero_y)
	fly(dt)
	if freeze<=0:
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
	resolve_assault()

func advance(dt):
	if paused:
		return
	if state==3:
		card_time += dt
		if auto_pick and card_time>=1.8:
			choose(0)
		return
	clock += dt
	if state==4:
		advance_front()
		return
	if state!=1:
		return
	acc += min(0.25,dt)
	while acc+0.00000001>=0.016666666666666666 and state==1:
		acc -= 0.016666666666666666
		step_game(0.016666666666666666)
