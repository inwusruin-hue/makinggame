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
		if b.state==2: break
		if b.state==3 and slot>=0:
			var saved = b.timer
			b.advance(0.15)
			check(b.timer==saved and b.offers.size()==3 and b.offers[0]!=b.offers[1] and b.offers[1]!=b.offers[2] and b.offers[0]!=b.offers[2],"distinct cards, paused clock")
			b.choose(slot)
			b.choose(slot)
			selections += 1
			check(b.level==selections and b.offers.is_empty(),"only one choice per level")
		b.advance(1.0/fps)
		if i==fps-1: opening = b.kills
		if not b.danger.is_empty(): saw_warning = true
	check(opening>=45 and b.contacts>0,"opening cascade")
	check(b.timer==30 and b.state==2 and b.hp>0,"survival")
	check(b.boss_down and b.hit_goal,"clear")
	check(b.level>=7 and b.ranks.reduce(func(a,k):return a+k,0)==b.level,"upgrades")
	check(saw_warning==expert,"expert telegraph")
	check(b.kills==b.enemy_id-b.mobs.filter(func(e):return not e.dead).size(),"count")
	check(b.raid==5 and b.breaks>0,"counter the charge")
	print(b.JOBS[job]," expert=",expert," slot=",slot," fps=",fps," kills=",b.kills," hp=",b.hp," level=",b.level+1)
	return b.kills
func run():
	for mode in [false,true]:
		var first = run_match(mode,60,0)
		check(run_match(mode,30,-1)==first,"card AUTO same outcome")
		run_match(mode,60,1)
		run_match(mode,60,2)
	for_new_classes()
	var m = load("res://main.tscn").instantiate()
	root.add_child(m)
	m.set_process(false)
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
	check(m.b.ranks[1]==1,"second card")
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
