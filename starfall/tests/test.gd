extends SceneTree
const Game = preload("res://src/battle.gd")
var checks = 0
var failures = 0
func _initialize():
	run.call_deferred()

func check(condition,why):
	checks += 1
	if not condition:
		failures += 1
		push_error(why)

func test_run(fps):
	var b = Game.new()
	b.prepare()
	b.advance(0.1)
	check(b.timer==0 and b.mobs.size()>90,"title")
	b.begin()
	var high = 0
	for i in 30*fps:
		b.advance(1.0/fps)
		high = maxi(high,b.mobs.size())
		if i==fps-1:
			check(b.kills>=45 and b.contacts>10,"first second")
			check(b.level==1,"three shots unlocked")
		if i==21*fps:
			check(b.boss_active,"tyrant")
	check(b.state==2 and b.timer==30.0,"end")
	check(b.hp>0 and b.hit_goal and b.kills>=2000 and b.boss_down,"2000 and boss")
	check(b.solar_count>=4 and b.level==4,"solar and progression")
	check(b.record==b.kills and b.kills==b.enemy_id-b.mobs.filter(func(e): return not e.dead).size(),"kill accounting")
	check(high<=310 and high>150,"density")
	print(fps," fps, kills=",b.kills," contacts=",b.contacts," max sprites=",high)
	return b.kills

func run():
	var at30 = test_run(30)
	var at60 = test_run(60)
	check(at30==at60,"fixed simulation")
	var scene = load("res://main.tscn").instantiate()
	root.add_child(scene)
	scene.set_process(false)
	await process_frame
	scene.click_at(Vector2(640,578))
	scene.toggle(0)
	scene.toggle(1)
	scene.toggle(2)
	check(scene.b.state==1 and not scene.b.auto_cast and not scene.b.motion and scene.b.quiet,"manual mode")
	scene.click_at(Vector2(792,342))
	scene.held = false
	var b = scene.b
	b.move_x = 1.0
	b.advance(0.1)
	b.move_x = 0.0
	check(b.hero_x>668 and b.pending,"movement plus target buffered")
	scene.toggle(3)
	b.advance(0.2)
	check(abs(b.timer-0.1)<0.00001,"pause")
	scene.toggle(3)
	var hit_point = false
	for i in 250:
		b.advance(1.0/60)
		for h in b.blasts:
			if h.kind==2 and h.x==792 and h.y==342: hit_point = true
	check(b.solar_count==1 and hit_point,"manual solar impact point")
	scene.queue_redraw()
	await process_frame
	b.hp = 0
	b.advance(0.05)
	check(b.state==2,"early defeat")
	scene.restart()
	check(scene.b.kills==0 and scene.b.state==1 and not scene.b.auto_cast and scene.b.record==b.record,"retry")
	scene.free()
	print("checks=",checks," failures=",failures)
	quit(1 if failures else 0)
