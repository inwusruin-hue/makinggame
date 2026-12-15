extends SceneTree
const Relic := preload("res://scripts/relic_icon.gd")
const Court := preload("res://scripts/court.gd")
var failures := 0
var checks := 0

func check(ok: bool, what: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL: ", what)

func _initialize() -> void:
	run.call_deferred()

func panel_fits(m, list: Control, what: String) -> void:
	# Wait through deferred container ordering in 4.3. Measure the displayed
	# panel (including its margins) in the same logical space as the viewport.
	for frame in 5: await process_frame
	var panel: Control = list.get_parent()
	var screen: Rect2 = m.get_viewport_rect()
	var rect := panel.get_global_rect()
	print(what," panel ",rect," viewport ",screen)
	check(panel.is_visible_in_tree() and rect.has_area() and screen.encloses(rect),what)
	check(rect.encloses(list.get_global_rect()),what+" content")
	for child in list.get_children():
		check(list.get_global_rect().encloses(child.get_global_rect()),what+" row "+str(child.get_index()))

func run() -> void:
	root.size = Vector2i(1280,720)
	root.content_scale_size = Vector2i(1280,720)
	await process_frame
	seed(88)
	var m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m.start_job("knight")
	m.set_process(false)
	m.auto_on = true
	m.level = 50
	m.gold = 90000
	Fx.halt = false
	Fx.crit_chance = 0
	var center: Vector2 = m.lantern_pos
	for i in 4:
		var gate := Court.gate(m.WORLD,i,0.0)
		check((gate-center).normalized()==Court.GATE_AXES[i],"spawn axis")
		check(Rect2(Vector2.ZERO,m.WORLD).has_point(gate),"spawn in bounds")
	var units := []
	for pos in [center+Vector2(400,0),center+Vector2(0,350),center+Vector2(750,0),center+Vector2(190,150)]:
		m.spawn_enemy()
		var e = m.enemies.back()
		e.position = pos
		e.hp = 5000
		e.max_hp = 5000
		e.set_process(false)
		units.append(e)
	m.player_pos = center + Vector2(350,0)
	m.facing = Vector2.RIGHT
	m.combo_i = 2
	m.attack_melee(1.0,0.0)
	check(units[0].hp<5000 and units[1].hp<5000 and units[2].hp==5000 and units[3].hp==5000,"seal turns a successful finisher")
	check(m.court.trail.size()==3 and m.court.trail[1]==center,"seal location")
	m.switch_stance()
	var hits: Array = m.court.cast(m.player_pos,m.facing,center,units,[units[0]])
	check(hits==[units[2]],"pierce without duplicate damage")
	check(m.court.trail.size()==2,"straight trail")
	var foe = units[3]
	foe.take_hit(1,Vector2.RIGHT,990)
	foe.take_hit(1,Vector2.ZERO,0)
	check(foe.knock.x>0 and foe.knock.x<=245,"capped and retained impulse")
	check(is_equal_approx(foe.local_stop,0.02) and foe.flash_frames==2,"local stop + flash")
	var before: Vector2 = foe.position
	foe._process(0.01)
	check(foe.position==before and foe.scale.y<1.0,"hold target and squash")
	foe._process(0.01)
	check(foe.self_modulate==Color.WHITE and foe.flash_frames==0,"flash release")
	foe._process(0.16)
	check(foe.scale.is_equal_approx(Vector2.ONE),"recoil release")
	foe.kind="boss"
	foe.knock=Vector2.ZERO
	foe.push_lock=0
	foe.take_hit(1,Vector2.RIGHT,999)
	check(foe.knock==Vector2.ZERO,"boss immunity")
	m.motion = false
	m.shake = 100.0
	m.cam_punch = 0.1
	m.camera_motion(0.0)
	check(m.cam.offset==Vector2.ZERO and is_equal_approx(m.cam.zoom.x,m.CAM_ZOOM),"motion disabled")
	m.motion = true
	m.shake = 100
	m.camera_motion(0.01)
	check(m.shake<=16 and m.cam.offset.length()<5.7,"motion limits")
	m.cds[1] = 0.121
	m.request_skill(1)
	check(m.pending_skill==-1,"reject early")
	m.cds[1] = 0.12
	m.request_skill(1)
	check(m.pending_skill==1,"accept at threshold")
	m.cds[1] = 0.0
	m.flush_skill()
	check(m.pending_skill==-1 and m.cds[1]>0.0 and foe.knock==Vector2.ZERO,"buffered cast, immune boss")
	var cd: float = m.cds[1]
	m.flush_skill()
	check(m.cds[1]==cd,"no repeat")
	m.cds[2] = 0.09
	m.request_skill(2)
	m.paused = true
	m.flush_skill()
	check(m.pending_skill==-1,"pause cancels pending")
	m.paused = false
	for i in 6:
		check(Relic.border([0,1,5,10,20,30][i])==i,"border threshold")
	check(Relic.border(5000)==5,"highest border")
	for i in 3:
		check(Relic.tier(m.armory_gear(i))==i,"armory tier")
	for pair in [["sun_court",Vector2(2200,1238)],["relics",Vector2(480,144)],["inlays",Vector2(512,384)]]:
		var texture = Fx.tex(pair[0])
		check(texture!=null and texture.get_size()==pair[1],pair[0])
	m.gear["Helm"]=m.armory_gear(2)
	m.weapon_enh=30
	m.toggle_equip()
	await panel_fits(m,m.equip_list,"equipment")
	check(m.equip_open and m.equip_list.get_child(0).get_node("SlotWeapon")!=null,"equipment active")
	m.toggle_equip()
	m.toggle_shop()
	for tab in 6:
		m.set_shop_tab(tab)
		await panel_fits(m,m.shop_list,"shop "+str(tab))
	check(m.shop_grid.get_child_count()==9,"first page")
	m.change_armory_page(1)
	await panel_fits(m,m.shop_list,"armory 2")
	check(m.shop_grid.get_child_count()==9,"middle page")
	m.change_armory_page(2)
	await panel_fits(m,m.shop_list,"armory 3")
	check(m.shop_grid.get_child_count()==4,"last page")
	m.toggle_shop()
	var test_host := Node2D.new()
	root.add_child(test_host)
	for i in 600: Fx.damage_number(test_host,Vector2.ZERO,1000+i,true)
	var pool = test_host.get_node("DamageNumbers")
	check(pool.created==48,"600 requests bounded")
	await create_timer(2.0).timeout
	check(pool.spare.size()==48,"labels returned")
	Fx.damage_number(test_host,Vector2.ONE,22)
	check(pool.created==48 and pool.spare.size()==47,"label reused")
	test_host.queue_free()
	m.queue_free()
	await process_frame
	print("Court: ",checks," checks; failures: ",failures)
	quit(failures)
