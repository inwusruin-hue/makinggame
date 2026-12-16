extends SceneTree
const Game = preload("res://src/battle.gd")
var checks = 0
var failures = 0
func _initialize():
	run.call_deferred()
func check(ok,msg):
	checks += 1
	if not ok:
		failures += 1
		push_error(msg)
func run_match(expert,fps,slot,job=1):
	var b = Game.new()
	b.prepare()
	b.select_job(job)
	b.set_mode(expert)
	b.select_job((job+1)%3)
	check(b.job==job,"class locked in combat")
	b.auto_pick = slot<0
	var selections = 0
	var opening = 0
	var saw_warning = false
	for i in 55*fps:
		if b.state==2 or b.state==4: break
		if b.state==3 and slot>=0:
			var saved = b.timer
			b.advance(0.15)
			check(b.timer==saved and b.offers.size()==3 and b.offers[0]!=b.offers[1] and b.offers[1]!=b.offers[2] and b.offers[0]!=b.offers[2],"distinct cards, paused clock")
			b.choose(slot)
			b.choose(slot)
			selections += 1
			check(b.level==2*selections and b.offers.is_empty(),"only one choice per level")
		b.advance(1.0/fps)
		if i==fps-1: opening = b.kills
		if not b.danger.is_empty(): saw_warning = true
	check(opening>=45 and b.contacts>0,"opening cascade")
	check(b.state==4 and b.broken and b.hp>0,"survival")
	check(b.boss_down and b.hit_goal,"clear")
	check(b.earned==3 and b.cards==3 and b.level==6 and b.ranks.reduce(func(a,k):return a+k,0)==6,"upgrades")
	check(saw_warning==expert,"expert telegraph")
	check(b.kills==b.total and b.kills==b.enemy_id-1-b.mobs.filter(func(e):return not e.dead and e.k!=4).size(),"count")
	check(b.raid>=3 and b.breaks>0,"counter the charge")
	print(b.JOBS[job]," expert=",expert," slot=",slot," fps=",fps," kills=",b.kills," hp=",b.hp," level=",b.level+1)
	var saved_kills = b.kills
	var saved_ranks = b.ranks.duplicate()
	var saved_hp = b.hp
	var saved_chain = b.chain
	var before_time = b.elapsed
	var before_x = b.hero_x
	var before_shots = b.shots.size()
	var living = b.mobs.filter(func(e): return not e.dead and e.k!=4)
	for i in fps*2:
		if b.front==2: break
		b.advance(1.0/fps)
	check(b.front==2 and b.state==1 and b.kills==0 and b.total==saved_kills,"automatic next assault")
	check(b.job==job and b.expert==expert and b.ranks==saved_ranks and b.hp==min(100,saved_hp+32),"progress preserved")
	check(b.earned==0 and b.raid==0 and b.core==null and not b.boss_down and not b.broken,"fresh fort")
	check(b.elapsed==before_time and b.chain==saved_chain and b.hero_x==before_x,"uninterrupted assault")
	check(b.shots.size()==before_shots and living.all(func(e): return b.mobs.has(e)),"preserve enemies and shots")
	return saved_kills
func run():
	for mode in [false,true]:
		var first = run_match(mode,60,0)
		check(run_match(mode,30,-1)==first,"card AUTO same outcome")
		run_match(mode,60,1)
		run_match(mode,60,2)
	for_new_classes()
	var field = Game.new()
	field.prepare()
	field.set_mode(false)
	field.hero_x = 1789.0
	field.hero_y = -300.0
	field.chain = 19
	field.link = 0.84
	field.dash_cd = 0.5
	field.front = 4
	field.advance_front()
	check(field.phase==4 and field.front==5 and field.WAVES[field.phase]=="대공세","fifth wave")
	check(field.hero_x==1789 and field.hero_y==-300 and field.dash_cd==0.5 and field.chain==19,"position and cooldown continuity")
	check(abs(field.gate_x-field.hero_x)==370 and field.mobs.size()>200,"new front and mass reinforcements")
	field.timer = 3.7
	field.siege(0.016)
	check(field.raiders.size()==2,"two chargers")
	field.front = 9
	field.advance_front()
	check(field.phase==4 and field.front==10,"repeating milestone")
	var endless = Game.new()
	endless.prepare()
	endless.set_mode(false)
	endless.timer = 30.05
	endless.advance(0.02)
	check(endless.state==1 and endless.front==1,"no timeout at 30 seconds")
	for i in 105:
		endless.offer()
		check(endless.offers.size()==3 and endless.offers[0]!=endless.offers[1] and endless.offers[1]!=endless.offers[2] and endless.offers[0]!=endless.offers[2],"three late choices")
		endless.choose(i%3)
		if endless.earned==3:
			endless.advance_front()
	check(endless.front==36 and endless.cards==105 and endless.ranks.reduce(func(a,k):return a+k,0)==210,"uncapped succession")
	var m = load("res://main.tscn").instantiate()
	root.add_child(m)
	m.set_process(false)
	m.recording = true
	m.paint()
	for i in 3:
		check(m.commands.any(func(c):return c[0]=="i" and c[1]=="hero"+str(i)),"original selection art")
		check(m.IMAGES["hero"+str(i)].get_width()==128,"classic 128px sprite")
	m.recording = false
	await process_frame
	for j in [0,2,1]:
		m.click_at(Vector2(170+j*157,226))
		check(m.b.job==j,"class selector")
	m.click_at(Vector2(131,434))
	check(m.b.expert and m.b.state==1,"start expert")
	m.click_at(Vector2(1130,51))
	check(m.b.quiet,"mute")
	m.b.move_x = 1
	m.b.freeze = 0.1
	m.b.advance(0.05)
	check(m.b.hero_x>668,"hero moves through impacts")
	m.b.move_x = 0
	for i in 900:
		if m.b.state==3: break
		m.b.advance(1.0/60)
	m.queue_redraw()
	await process_frame
	check(m.b.state==3,"selection")
	m.click_at(Vector2(641,320))
	check(m.b.ranks[1]==2,"second card")
	m.toggle(3)
	var t = m.b.timer
	m.b.advance(0.2)
	check(m.b.timer==t,"pause")
	m.toggle(3)
	m.b.hp = 0
	m.b.advance(0.05)
	check(m.b.state==2,"defeat")
	m.restart()
	m.click_at(Vector2(206,350))
	check(m.b.state==1 and not m.b.expert and m.b.level==0,"normal reset")
	m.free()
	print("checks=", checks," failed=", failures)
	quit(1 if failures else 0)

func for_new_classes():
	for j in [0,2]:
		for hard in [true,false]:
			var kills = run_match(hard,60,0,j)
			check(kills==run_match(hard,30,-1,j),"auto and manual agreement")
			run_match(hard,60,1,j)
			run_match(hard,60,2,j)
	for j in 3:
		var b = Game.new()
		b.prepare()
		b.select_job(j)
		b.set_mode(false)
		b.mobs.clear()
		b.cooldown = 1.0
		b.spawn(b.hero_x+96,b.hero_y,0)
		b.move_x = 1.0
		b.evade()
		b.advance(0.15)
		check(b.hero_x>820 and b.dash_left==0.0,"dash distance")
		check(b.kills==int(j==0),"dash slash unique to sword")
		b.evade()
		check(b.dash_left==0,"dash cooldown")
		b.timer = 3.61
		b.siege(0.01)
		var e = b.threat()
		check(e!=null and e.wind>0,"telegraph")
		e.ice = 0.4
		b.hurt_enemy(e,125,1,0)
		check(e.wind>0 and e.shield<e.full and e.shield>0,"guard resists")
		b.hurt_enemy(e,525,1,0)
		b.hurt_enemy(e,525,1,0)
		check(b.breaks==1 and b.threat()==null,"interrupt")
		b.boss_down = true
		b.hit_goal = true
		check(b.medals()==3,"perfect defense")
		b.boss_hits = 1
		check(b.medals()==2,"boss strike costs a medal")
		b.hp = 0
		check(b.medals()==0,"survival required")
