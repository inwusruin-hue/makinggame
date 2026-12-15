extends SceneTree
## Use a disposable user:// directory. Optional RIG_SHEET points to a review PNG.
var m
var checks := 0
var failures := 0

func _initialize() -> void:
	run.call_deferred()

func check(ok: bool, msg: String) -> void:
	checks += 1
	if not ok:
		failures += 1
		printerr("FAIL ",msg)

func old_save() -> void:
	var cfg := ConfigFile.new()
	var old := {}
	var bag := []
	for key in m.GEAR_SLOTS + m.LEGACY_SLOT.keys():
		old[key] = {"slot":key,"name":"Steel "+key,"atk":12,"mag":9,"req":1,"enh":2,"epic":false}
	for i in 24: bag.append(old["Belt"].duplicate())
	var data := {"job":"knight","gear":old,"bag":bag,"atk":37+12*old.size(),"mag":55+9*old.size(),"gold":1234,"weapon":2,"weapon_enh":12}
	for field in data: cfg.set_value("s",field,data[field])
	var path := "user://test_legacy_"+str(Time.get_ticks_usec())+".cfg"
	check(cfg.save(path)==OK,"save fixture")
	m.load_game(path)
	m.set_process(false)
	DirAccess.remove_absolute(ProjectSettings.globalize_path(path))
	check(m.SLOT_ORDER==["Weapon","Helm","Armor","Gloves","Boots","Cape","Ring","Necklace"],"eight slots")
	check(m.gear.size()==7 and m.weapon_lv==2 and m.weapon_enh==12,"weapon separate")
	check(m.bag.size()==32 and m.gold==1234,"no autosale")
	check(m.atk_bonus==121 and m.mag_bonus==118,"keep non-gear stats")
	for item in m.bag:
		check(item.slot in m.GEAR_SLOTS and item.enh==2 and item.has("legacy_slot"),"migrated "+str(item.slot))
	m.migrate_equipment()
	check(m.atk_bonus==121 and m.mag_bonus==118 and m.bag.size()==32,"idempotent")
	m.toggle_equip()
	for i in 5: await process_frame
	var canvas = m.equip_list.get_child(0)
	var scroll = canvas.get_node("Bag")
	check(scroll.get_v_scroll_bar().max_value>scroll.size.y,"overflow scroll")
	for key in m.SLOT_ORDER:
		var button = canvas.get_node("Slot"+key)
		check(canvas.get_global_rect().encloses(button.get_global_rect()),"visible "+key)
	m.equip_from_bag(0)
	check(m.equip_sel=="Armor" and m.gear.Armor.legacy_slot=="Belt" and m.bag.size()==32,"legacy equip")
	m.bag[0].atk = 999
	check(m.auto_equip_best()==1 and m.gear.Armor.atk==999 and m.bag.size()==32,"retain swapped armor")
	m.toggle_equip()
	m.slot_id = "test_migrated_"+str(Time.get_ticks_usec())
	m.save_game(true)
	var saved := ConfigFile.new()
	var filename := "%s/%s.cfg"%[m.SAVE_DIR,m.slot_id]
	check(saved.load(filename)==OK and saved.get_value("s","bag").size()==32 and saved.get_value("s","gear").Armor.atk==999,"round trip")
	DirAccess.remove_absolute(ProjectSettings.globalize_path(filename))
	m.gear = {}
	m.bag = []
	m.atk_bonus = 0
	m.mag_bonus = 0
	m.weapon_lv = 0
	m.weapon_enh = 0

func poses() -> void:
	var rig = m.hero_rig
	var sheet := Image.create(8*114,3*112,false,Image.FORMAT_RGBA8)
	sheet.fill(Color("9babbd"))
	for j in 3:
		m.job = ["knight","wizard","bowman"][j]
		m.gear.clear()
		m.weapon_lv = 0
		rig.prepare(m)
		var base: Image = rig.compose(4,-1,-1)
		sheet.blit_rect_mask(base,base,Rect2i(10,0,114,112),Vector2i(0,j*112))
		var prev := base.get_data()
		for k in 7:
			m.gear[m.GEAR_SLOTS[k]] = m.armory_gear(k*3+2)
			rig.prepare(m)
			var next: PackedByteArray = rig.compose(4,-1,-1).get_data()
			check(prev!=next,m.job+" visible "+m.GEAR_SLOTS[k])
			prev = next
		m.weapon_lv = 3
		rig.prepare(m)
		for i in range(1,8):
			var frame: Image = rig.compose([4,4,3,2,2,2,2,1][i],[-1,-1,1,5,-1,-1,-1,3][i],[-1,-1,-1,-1,1,3,5,-1][i])
			sheet.blit_rect_mask(frame,frame,Rect2i(10,0,114,112),Vector2i(i*114,j*112))
		for face in 5:
			var walk := {}
			var strikes := {}
			for frame in 8:
				var img: Image = rig.compose(face,frame,-1)
				walk[hash(img.get_data())]=true
				var hit: Image = rig.compose(face,-1,frame)
				strikes[hash(hit.get_data())]=true
				check(Rect2i(1,1,126,126).encloses(hit.get_used_rect()),m.job+" no clipping "+str([face,frame,hit.get_used_rect()]))
			check(walk.size()>=6 and strikes.size()>=5,m.job+" distinct poses "+str([face,walk.size(),strikes.size()]))
		rig.compose(2,2,-1)
		var h: Vector2 = rig.hand
		var t: Vector2 = rig.tip
		rig.compose(2,6,-1)
		check(rig.hand!=h and rig.tip!=t,m.job+" shared hand/weapon motion")
	var export_path := OS.get_environment("RIG_SHEET")
	if export_path!="":
		sheet.resize(sheet.get_width()*2,sheet.get_height()*2,Image.INTERPOLATE_NEAREST)
		check(sheet.save_png(export_path)==OK,"contact sheet")
	m.gear.clear()
	m.weapon_lv = 0

func combat() -> void:
	m.facing = Vector2.RIGHT
	for i in 4:
		m.level = [1,10,30,60][i]
		check(m.atk_stage()==i,"growth milestone")
		m.job = "wizard"
		m.attack()
		check(m.bolts[0].splash==70+16*i,"star radius")
		m.bolts.clear()
		m.job = "bowman"
		m.attack()
		check(m.bolts.size()==[1,1,2,3][i] and m.bolts[0].pierce_n==i+1,"arrow growth")
		m.bolts.clear()
		m.job = "knight"
		m.atk_fx.clear()
		m.attack()
		check(m.atk_fx.size()==i+1,"slash growth")
	m.level = 30
	m.player_max = 1000
	m.player_hp = 1000
	m.ult_on = true
	Fx.crit_chance = 0
	Fx.skill_boost = 1
	for dist in [90,260,480,600]:
		m.spawn_enemy()
		var unit = m.enemies.back()
		unit.position = m.player_pos + Vector2(dist,0)
		unit.set_process(false)
		unit.hp = 500000
		unit.max_hp = 500000
		unit.shield_hp = 0
	m.use_ult()
	check(m.ult_q.size()==1 and m.ult_shows[0].job=="knight_ult","blade cast")
	m.update_ult_shows(0.45)
	check(m.enemies[0].hp==500000,"no premature hit")
	m.update_ult_shows(0.02)
	var hp: int = m.enemies[0].hp
	check(hp<500000 and m.enemies[1].hp==500000,"inner ring")
	m.update_ult_shows(0.6)
	check(m.enemies[0].hp==hp and m.enemies[1].hp<500000 and m.enemies[2].hp<500000 and m.enemies[3].hp==500000 and m.ult_q.is_empty(),"once per target, bounded range")
	m.job = "wizard"
	m.player_hp = 1000
	m.ult_cd = 0.0
	m.use_ult()
	m.update_ult_shows(0.49)
	check(m.enemies[0].hp==hp,"meteor windup")
	m.update_ult_shows(0.02)
	check(m.enemies[0].hp<hp and m.ult_q.is_empty(),"meteor landing")
	m.job = "bowman"
	m.player_hp = 1000
	m.ult_cd = 0.0
	m.use_ult()
	m.update_ult_shows(0.01)
	check(m.bolts.size()==28,"first volley")
	m.update_ult_shows(0.9)
	check(m.bolts.size()==112 and m.ult_q.is_empty(),"four volleys")
	m.wave = 10
	m.spawn_boss()
	m.boss_ref.set_process(false)
	check(m.boss_alive() and m.bgm_boss and m.boss_intro>0 and m.bgm.stream==m.bgm_streams.boss,"boss entrance")
	m.update_score(0.25)
	var first: float = m.heart.pitch_scale
	m.boss_ref.hp = m.boss_ref.max_hp/5
	m.update_score(0.25)
	check(m.heart.pitch_scale>first and m.boss_phase_of(m.boss_ref)==3,"heartbeat ramp")
	m.ult_q.append({"job":"knight"})
	m.retry_wave()
	m.update_score(0.25)
	check(not m.bgm_boss and m.boss_intro==0 and m.heart.pitch_scale==1 and m.ult_q.is_empty() and m.ult_shows.is_empty(),"restart cleanup")

func run() -> void:
	seed(20261215)
	m = load("res://scripts/main.gd").new()
	root.add_child(m)
	await old_save()
	poses()
	combat()
	Engine.time_scale = 1.0
	await create_timer(2.0).timeout
	m.queue_free()
	await process_frame
	print("Wardrobe: ",checks," checks; failures: ",failures)
	quit(failures)
