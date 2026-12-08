extends Node2D
## Lantern Keep prototype: day (prep) -> night (waves), Monk with 3-hit combo.

const DAY_TIME := 6.0
const JOBS := {
	"monk": {"name": "Monk", "desc": "Punch combo\nChain kick x3\nDragon strike", "robe": Color(0.9, 0.55, 0.2), "hair": Color(0.1, 0.1, 0.1), "col": Color(1.0, 0.7, 0.2), "skills": [["Chain Kick", 4.0], ["Dragon", 6.0], ["Focus", 12.0]]},
	"knight": {"name": "Knight", "desc": "Sword combo\nSlayer strike\nWar cry, Iron wall", "robe": Color(0.55, 0.62, 0.75), "hair": Color(0.35, 0.25, 0.15), "col": Color(0.7, 0.8, 1.0), "skills": [["Slayer", 5.0], ["War Cry", 10.0], ["Iron Wall", 15.0]]},
	"ranger": {"name": "Ranger", "desc": "Arrow shots\nShadow snipe\nVolley, Shadow step", "robe": Color(0.25, 0.5, 0.3), "hair": Color(0.45, 0.3, 0.1), "col": Color(0.4, 0.9, 0.5), "skills": [["Snipe", 6.0], ["Volley", 8.0], ["Step", 5.0]]},
	"cleric": {"name": "Cleric", "desc": "Mace strikes\nLantern prayer\nCurse all, Holy light", "robe": Color(0.95, 0.95, 0.9), "hair": Color(0.9, 0.75, 0.2), "col": Color(1.0, 0.9, 0.5), "skills": [["Prayer", 12.0], ["Curse", 3.0], ["Holy", 10.0]]},
	"wizard": {"name": "Wizard", "desc": "Magic bolts\nBlue meteor\nFrost nova, Lightning", "robe": Color(0.4, 0.3, 0.7), "hair": Color(0.8, 0.8, 0.9), "col": Color(0.5, 0.7, 1.0), "skills": [["Meteor", 15.0], ["Frost", 9.0], ["Chain", 6.0]]},
}
const CARDS := [
	{"id": "atk", "name": "Power", "desc": "ATK +3"},
	{"id": "mag", "name": "Arcana", "desc": "MAG +3"},
	{"id": "castle", "name": "Fortify", "desc": "Castle max HP +20%"},
	{"id": "speed", "name": "Swift Boots", "desc": "Move speed +15%"},
	{"id": "cd", "name": "Quick Hands", "desc": "Cooldowns -15%"},
	{"id": "drop", "name": "Lucky Drops", "desc": "Item drop rate +10%"},
	{"id": "restore", "name": "Full Restore", "desc": "Castle HP to full"},
]
const ATTACK_RANGE := 70.0
const COMBO := [
	{"dmg": 10, "force": 260.0, "stop": 0.05, "shake": 4.0, "reach": 70.0},
	{"dmg": 12, "force": 320.0, "stop": 0.06, "shake": 6.0, "reach": 70.0},
	{"dmg": 22, "force": 620.0, "stop": 0.12, "shake": 14.0, "reach": 90.0},
]

var job := "monk"
var chosen := false
var paused := false
var choosing := false
var cds := [0.0, 0.0, 0.0]
var cd_mult := 1.0
var speed_mult := 1.0
var drop_rate := 0.4
var castle_mult := 1.0
var shield_t := 0.0
var buff_t := 0.0
var move_buff_t := 0.0
var prayer_t := 0.0
var prayer_tick := 0.0
var bolts: Array = []
var beams: Array = []
var rings: Array = []
var slashes: Array = []
var ghosts: Array = []
var lightning: Array = []
var boss_ref = null
var select_box: Control
var pause_box: Control
var card_box: Control
var card_row: HBoxContainer
var player_pos := Vector2(560, 360)
var facing := Vector2.RIGHT
var lantern_pos := Vector2(640, 360)
var lantern_hp := 100
var lantern_max := 100
var phase := "day"
var timer := DAY_TIME
var wave := 0
var enemies: Array = []
var to_spawn := 0
var spawn_cd := 0.0
var combo_i := 0
var combo_reset := 0.0
var atk_cd := 0.0
var swing := 0.0
var shake := 0.0
var over := false
var meteors: Array = []
var booms: Array = []
var meteor_flash := 0.0
var face_x := 1.0
var kick_t := 0.0
var items: Array = []
var heal_cd := 5.0
var music_pen := 0.0
var q_targets: Array = []
var q_i := 0
var q_timer := 0.0
var thunder_t := 0.0
var thunder_stage := 0
var thunder_dir := Vector2.RIGHT
var shocks: Array = []
var notes: Array = []
var cleric_cd := 1.0
var over_box: Control
var over_label: Label
var punch_t := 0.0
var atk_bonus := 0
var mag_bonus := 0
var curse_wave := 0.0
var hudc: Control
var kick_from := Vector2.ZERO
var kick_to := Vector2.ZERO
var boom_cd := 0.0
var sounds := {}
var hud: Label
var cam: Camera2D

func _ready() -> void:
	if cam != null: return
	for k in ["boom", "whistle", "hit", "whoosh", "thump", "curse", "note"]: sounds[k] = Fx.synth(k)
	cam = Camera2D.new()
	cam.position = Vector2(640, 360)
	add_child(cam)
	var cl := CanvasLayer.new()
	hud = Label.new()
	hud.position = Vector2(20, 10)
	hud.add_theme_font_size_override("font_size", 22)
	cl.add_child(hud)
	hudc = Control.new()
	hudc.set_anchors_preset(Control.PRESET_FULL_RECT)
	hudc.mouse_filter = Control.MOUSE_FILTER_IGNORE
	hudc.draw.connect(_draw_hud)
	cl.add_child(hudc)
	over_box = Control.new()
	over_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var bg := ColorRect.new()
	bg.color = Color(0, 0, 0, 0.6)
	bg.set_anchors_preset(Control.PRESET_FULL_RECT)
	over_box.add_child(bg)
	var cc := CenterContainer.new()
	cc.set_anchors_preset(Control.PRESET_FULL_RECT)
	over_box.add_child(cc)
	var vb := VBoxContainer.new()
	vb.custom_minimum_size = Vector2(420, 0)
	vb.add_theme_constant_override("separation", 14)
	cc.add_child(vb)
	over_label = Label.new()
	over_label.add_theme_font_size_override("font_size", 32)
	over_label.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	vb.add_child(over_label)
	var b1 := Button.new()
	b1.text = "Retry this wave"
	b1.add_theme_font_size_override("font_size", 26)
	b1.pressed.connect(retry_wave)
	vb.add_child(b1)
	var b2 := Button.new()
	b2.text = "Restart from wave 1"
	b2.add_theme_font_size_override("font_size", 26)
	b2.pressed.connect(func(): get_tree().reload_current_scene())
	vb.add_child(b2)
	over_box.visible = false
	cl.add_child(over_box)
	# pause button + overlay
	var pb := Button.new()
	pb.text = "Pause (P)"
	pb.position = Vector2(1150, 8)
	pb.custom_minimum_size = Vector2(120, 34)
	pb.focus_mode = Control.FOCUS_NONE
	pb.pressed.connect(toggle_pause)
	cl.add_child(pb)
	pause_box = Control.new()
	pause_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var pbg := ColorRect.new()
	pbg.color = Color(0, 0, 0, 0.6)
	pbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	pause_box.add_child(pbg)
	var pcc := CenterContainer.new()
	pcc.set_anchors_preset(Control.PRESET_FULL_RECT)
	pause_box.add_child(pcc)
	var pvb := VBoxContainer.new()
	pvb.custom_minimum_size = Vector2(320, 0)
	pvb.add_theme_constant_override("separation", 14)
	pcc.add_child(pvb)
	var pl := Label.new()
	pl.text = "Paused"
	pl.add_theme_font_size_override("font_size", 40)
	pl.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	pvb.add_child(pl)
	var pr := Button.new()
	pr.text = "Resume"
	pr.add_theme_font_size_override("font_size", 26)
	pr.pressed.connect(toggle_pause)
	pvb.add_child(pr)
	var pq := Button.new()
	pq.text = "Restart (choose hero)"
	pq.add_theme_font_size_override("font_size", 22)
	pq.pressed.connect(func(): get_tree().reload_current_scene())
	pvb.add_child(pq)
	pause_box.visible = false
	cl.add_child(pause_box)
	# hero select
	select_box = Control.new()
	select_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var sbg := ColorRect.new()
	sbg.color = Color(0.03, 0.03, 0.06, 0.95)
	sbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	select_box.add_child(sbg)
	var scc := CenterContainer.new()
	scc.set_anchors_preset(Control.PRESET_FULL_RECT)
	select_box.add_child(scc)
	var svb := VBoxContainer.new()
	svb.add_theme_constant_override("separation", 24)
	scc.add_child(svb)
	var st := Label.new()
	st.text = "Choose your hero"
	st.add_theme_font_size_override("font_size", 42)
	st.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	svb.add_child(st)
	var srow := HBoxContainer.new()
	srow.add_theme_constant_override("separation", 14)
	svb.add_child(srow)
	for jk in ["monk", "knight", "ranger", "cleric", "wizard"]:
		var jb := Button.new()
		jb.text = "%s\n\n%s" % [JOBS[jk].name, JOBS[jk].desc]
		jb.custom_minimum_size = Vector2(220, 190)
		jb.add_theme_font_size_override("font_size", 20)
		jb.pressed.connect(start_job.bind(jk))
		srow.add_child(jb)
	cl.add_child(select_box)
	# reward cards
	card_box = Control.new()
	card_box.set_anchors_preset(Control.PRESET_FULL_RECT)
	var cbg := ColorRect.new()
	cbg.color = Color(0, 0, 0, 0.7)
	cbg.set_anchors_preset(Control.PRESET_FULL_RECT)
	card_box.add_child(cbg)
	var ccc := CenterContainer.new()
	ccc.set_anchors_preset(Control.PRESET_FULL_RECT)
	card_box.add_child(ccc)
	var cvb := VBoxContainer.new()
	cvb.add_theme_constant_override("separation", 24)
	ccc.add_child(cvb)
	var ct := Label.new()
	ct.text = "Wave cleared! Pick a reward"
	ct.add_theme_font_size_override("font_size", 38)
	ct.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER
	cvb.add_child(ct)
	card_row = HBoxContainer.new()
	card_row.add_theme_constant_override("separation", 20)
	cvb.add_child(card_row)
	card_box.visible = false
	cl.add_child(card_box)
	add_child(cl)

func _unhandled_input(event: InputEvent) -> void:
	if event is InputEventKey and event.pressed and not event.echo and (event.keycode == KEY_P or event.keycode == KEY_ESCAPE):
		toggle_pause()

func toggle_pause() -> void:
	if not chosen or over or choosing: return
	paused = not paused
	pause_box.visible = paused

func start_job(j: String) -> void:
	job = j
	chosen = true
	select_box.visible = false
	phase = "day"
	timer = DAY_TIME

func _process(delta: float) -> void:
	if over:
		if Input.is_action_just_pressed("ui_accept"): retry_wave()
		return
	if paused or not chosen or choosing:
		queue_redraw()
		hudc.queue_redraw()
		return
	# movement
	var v := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if v != Vector2.ZERO:
		facing = v.normalized()
		if absf(v.x) > 0.1: face_x = signf(v.x)
		player_pos += v * 230.0 * speed_mult * (1.5 if move_buff_t > 0.0 else 1.0) * delta
	player_pos = player_pos.clamp(Vector2(30, 30), Vector2(1250, 690))
	# attack
	atk_cd -= delta
	combo_reset -= delta
	swing = maxf(0.0, swing - delta)
	if combo_reset <= 0.0: combo_i = 0
	if atk_cd <= 0.0 and (Input.is_key_pressed(KEY_SPACE) or Input.is_key_pressed(KEY_J)):
		attack()
	for ci in 3: cds[ci] = maxf(0.0, cds[ci] - delta)
	meteor_flash = maxf(0.0, meteor_flash - delta)
	kick_t = maxf(0.0, kick_t - delta)
	punch_t = maxf(0.0, punch_t - delta)
	shield_t = maxf(0.0, shield_t - delta)
	buff_t = maxf(0.0, buff_t - delta)
	move_buff_t = maxf(0.0, move_buff_t - delta)
	update_thunder(delta)
	update_q(delta)
	update_prayer(delta)
	update_bolts(delta)
	update_fx(delta)
	curse_wave = maxf(0.0, curse_wave - delta)
	boom_cd = maxf(0.0, boom_cd - delta)
	if Input.is_key_pressed(KEY_Q): use_skill(0)
	if Input.is_key_pressed(KEY_E): use_skill(1)
	if Input.is_key_pressed(KEY_R): use_skill(2)
	update_meteors(delta)
	update_cleric(delta)
	update_items(delta)
	# phases
	timer -= delta
	if phase == "day":
		if timer <= 0.0: start_night()
	else:
		spawn_cd -= delta
		if to_spawn > 0 and spawn_cd <= 0.0 and enemies.size() < 120:
			spawn_cd = clampf(40.0 / maxf(to_spawn, 1.0), 0.04, 0.7)
			to_spawn -= 1
			spawn_enemy()
		if to_spawn == 0 and enemies.is_empty():
			phase = "day"; timer = DAY_TIME
			lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.1))
			if wave >= 1: show_cards()
	if lantern_hp <= 0: end_game(false)
	# shake
	shake = move_toward(shake, 0.0, 40.0 * delta)
	cam.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * shake
	hud.text = "%s   Wave %d  [%s %d]   WASD move  Space attack  Q/E/R skills  P pause" % [JOBS[job].name, wave, phase, int(maxf(timer, 0))]
	queue_redraw()
	hudc.queue_redraw()

func on_enemy_died(e) -> void:
	enemies.erase(e)
	if e.kind == "boss":
		boss_ref = null
		shake = 30.0
		sfx("boom", 6.0, 0.7)
		lantern_hp = mini(lantern_max, lantern_hp + int(lantern_max * 0.2))
		Fx.popup_text(self, e.position, "BOSS DOWN!", Color(1.0, 0.85, 0.3))
		var kinds2 := ["heal", "atk", "mag"]
		for bi in 3:
			items.append({"pos": (e.position + Vector2(randf_range(-60, 60), randf_range(-40, 40))).clamp(Vector2(30, 60), Vector2(1250, 690)), "kind": kinds2[bi], "t": 0.0})
		return
	if randf() < drop_rate and items.size() < 40:
		var kinds := ["heal", "atk", "mag"]
		items.append({"pos": e.position.clamp(Vector2(30, 60), Vector2(1250, 690)), "kind": kinds[randi() % 3], "t": 0.0})

func update_items(delta: float) -> void:
	for it in items.duplicate():
		it.t += delta
		if it.t > 12.0:
			items.erase(it)
		elif player_pos.distance_to(it.pos) < 36.0:
			items.erase(it)
			sfx("note", -2.0, 1.5)
			match it.kind:
				"heal":
					var heal := maxi(5, int(lantern_max * 0.03))
					lantern_hp = mini(lantern_max, lantern_hp + heal)
					Fx.popup_text(self, it.pos, "Castle HP +%d" % heal, Color(0.4, 1.0, 0.5))
				"atk":
					atk_bonus += 1
					Fx.popup_text(self, it.pos, "ATK +1", Color(1.0, 0.7, 0.3))
				"mag":
					mag_bonus += 1
					Fx.popup_text(self, it.pos, "MAG +1", Color(0.5, 0.8, 1.0))

func sfx(kind: String, db := 0.0, pitch := 1.0) -> void:
	if not is_inside_tree() or not sounds.has(kind): return
	var p := AudioStreamPlayer.new()
	p.stream = sounds[kind]
	p.volume_db = db
	p.pitch_scale = pitch
	add_child(p)
	p.play()
	p.finished.connect(p.queue_free)

func castle_max(w: int) -> int:
	return int(100.0 * pow(1.5, maxi(w - 1, 0)) * castle_mult)

func start_night() -> void:
	phase = "night"
	wave += 1
	music_pen = 0.0
	var old_max := lantern_max
	lantern_max = castle_max(wave)
	lantern_hp += lantern_max - old_max
	to_spawn = int(5.0 * pow(1.8, wave - 1))
	spawn_cd = 0.0
	if wave % 5 == 0: spawn_boss()

func pick_kind() -> String:
	var kinds := ["slime"]
	if wave >= 3: kinds.append("bat")
	if wave >= 5: kinds.append("spider")
	if wave >= 7 and randf() < 0.35: return "ogre"
	return kinds[randi() % kinds.size()]

func retry_wave() -> void:
	for e in enemies: if is_instance_valid(e): e.queue_free()
	enemies.clear()
	notes.clear()
	meteors.clear()
	bolts.clear()
	beams.clear()
	boss_ref = null
	cds = [0.0, 0.0, 0.0]
	shield_t = 0.0
	prayer_t = 0.0
	choosing = false
	card_box.visible = false
	over = false
	over_box.visible = false
	items.clear()
	music_pen = 0.0
	heal_cd = 5.0
	wave = maxi(wave - 1, 0)
	lantern_max = castle_max(wave)
	lantern_hp = lantern_max
	phase = "day"
	timer = 3.0
	to_spawn = 0
	player_pos = Vector2(560, 360)

func cleric_pos() -> Vector2:
	return lantern_pos + Vector2(56, 52)

func update_cleric(delta: float) -> void:
	if job == "cleric": return
	cleric_cd -= delta
	heal_cd = maxf(0.0, heal_cd - delta)
	if heal_cd <= 0.0 and lantern_hp < lantern_max:
		var h := maxi(1, int(lantern_max * 0.05))
		lantern_hp = mini(lantern_max, lantern_hp + h)
		music_pen = minf(music_pen + 0.02, 0.9)
		heal_cd = 5.0
		sfx("note", -2.0, 1.8)
		Fx.popup_text(self, lantern_pos + Vector2(0, -30), "Heal +%d" % h, Color(0.5, 1.0, 0.6))
	if cleric_cd <= 0.0 and not enemies.is_empty():
		var cands: Array = []
		for e in enemies:
			if not e.dead and e.position.distance_to(cleric_pos()) < 300.0: cands.append(e)
		cands.sort_custom(func(a, b): return a.position.distance_to(cleric_pos()) < b.position.distance_to(cleric_pos()))
		if not cands.is_empty():
			cleric_cd = 1.4
			sfx("note", -4.0, randf_range(0.9, 1.3))
			for i in mini(3, cands.size()):
				notes.append({"e": cands[i], "t": 0.0, "from": cleric_pos() + Vector2(0, -20), "pos": cleric_pos()})
	for n in notes.duplicate():
		n.t += delta / 0.35
		if is_instance_valid(n.e) and not n.e.dead:
			n.pos = n.from.lerp(n.e.position, clampf(n.t, 0.0, 1.0))
		if n.t >= 1.0:
			notes.erase(n)
			if is_instance_valid(n.e) and not n.e.dead:
				var dmg := maxi(1, int(round((6 + wave * 2 + mag_bonus) * (1.0 - music_pen))))
				n.e.take_hit(dmg, (n.e.position - cleric_pos()).normalized(), 90.0)
				Fx.damage_number(self, n.e.position, dmg)
				Fx.sparks(self, n.e.position, Vector2.UP, false)

func on_lantern_hit(d: int) -> void:
	lantern_hp -= int(d * (0.5 if shield_t > 0.0 else 1.0))
	shake = maxf(shake, 5.0)

func spawn_boss() -> void:
	var e := Enemy.new()
	e.position = Vector2(640, 90)
	e.target = lantern_pos
	e.setup("boss", wave)
	e.died.connect(on_enemy_died)
	e.hit_lantern.connect(on_lantern_hit)
	add_child(e)
	enemies.append(e)
	boss_ref = e
	Fx.popup_text(self, Vector2(640, 200), "BOSS APPEARS!", Color(1.0, 0.3, 0.3))
	sfx("boom", 4.0, 0.6)

func spawn_enemy() -> void:
	var e := Enemy.new()
	var ang := randf() * TAU
	e.position = lantern_pos + Vector2.from_angle(ang) * 560.0
	e.position = e.position.clamp(Vector2(10, 10), Vector2(1270, 710))
	e.target = lantern_pos
	e.setup(pick_kind(), wave)
	e.died.connect(on_enemy_died)
	e.hit_lantern.connect(on_lantern_hit)
	add_child(e)
	enemies.append(e)

func attack() -> void:
	match job:
		"knight": attack_melee(1.3, 25.0)
		"cleric": attack_melee(0.9, 10.0)
		"ranger": shoot("arrow")
		"wizard": shoot("bolt")
		_: attack_melee(1.0, 0.0)

func shoot(kind: String) -> void:
	atk_cd = 0.28 if kind == "arrow" else 0.4
	swing = 0.08
	var f := facing.normalized()
	var best = null
	var best_d := 700.0
	for e in enemies:
		if e.dead: continue
		var d: Vector2 = e.position - player_pos
		if d.length() < best_d and d.normalized().dot(f) > 0.93:
			best = e
			best_d = d.length()
	if best != null: f = (best.position - player_pos).normalized()
	var dmg := (9 + atk_bonus) if kind == "arrow" else (8 + mag_bonus)
	bolts.append({"pos": player_pos + f * 20.0, "dir": f, "dmg": dmg, "kind": kind, "life": 0.9})
	sfx("whoosh" if kind == "arrow" else "note", -6.0, randf_range(1.2, 1.5) if kind == "arrow" else randf_range(1.4, 1.8))

func update_bolts(delta: float) -> void:
	for b in bolts.duplicate():
		b.pos += b.dir * 850.0 * delta
		b.life -= delta
		var done: bool = b.life <= 0.0
		if not done:
			for e in enemies:
				if e.dead: continue
				if e.position.distance_to(b.pos) < 24.0:
					e.take_hit(b.dmg, b.dir, 160.0)
					Fx.damage_number(self, e.position, b.dmg)
					Fx.sparks(self, e.position, b.dir, false, Color(0.6, 0.9, 1.0) if b.kind == "bolt" else Color(1.0, 0.9, 0.6))
					sfx("hit", -4.0, randf_range(1.0, 1.3))
					done = true
					break
		if done: bolts.erase(b)

func attack_melee(mult: float, reach_add: float) -> void:
	var c: Dictionary = COMBO[combo_i]
	atk_cd = (0.18 if combo_i < 2 else 0.4) * (0.5 if buff_t > 0.0 else 1.0)
	if buff_t > 0.0: mult *= 1.5
	swing = 0.12
	punch_t = 0.16 if job == "monk" else 0.0
	sfx("whoosh", -6.0, randf_range(0.9, 1.2))
	combo_reset = 0.7
	var hit_any := false
	var finisher := combo_i == 2
	for e in enemies.duplicate():
		if e.dead: continue
		var d: Vector2 = e.position - player_pos
		if d.length() <= c.reach + reach_add and d.normalized().dot(facing) > 0.2:
			hit_any = true
			var dir := d.normalized()
			var dmgv := int(round(c.dmg * mult)) + atk_bonus
			e.take_hit(dmgv, dir, c.force)
			Fx.damage_number(self, e.position, dmgv, finisher)
			Fx.sparks(self, e.position, dir, finisher)
	if hit_any:
		sfx("hit", 0.0 if not finisher else 4.0, randf_range(0.85, 1.15))
		if finisher: sfx("thump", 2.0)
		shake = maxf(shake, c.shake)
		if is_inside_tree(): Fx.hitstop(get_tree(), c.stop)
	player_pos += facing * (14.0 if finisher else 6.0)  # lunge
	combo_i = (combo_i + 1) % 3

func use_skill(i: int) -> void:
	match job:
		"monk":
			match i:
				0: skill_single()
				1: skill_thunder()
				2: monk_focus()
		"knight":
			match i:
				0: knight_q()
				1: knight_e()
				2: knight_r()
		"ranger":
			match i:
				0: ranger_q()
				1: ranger_e()
				2: ranger_r()
		"cleric":
			match i:
				0: cleric_q()
				1: skill_curse()
				2: cleric_r()
		"wizard":
			match i:
				0: skill_meteor()
				1: wizard_e()
				2: wizard_r()

func add_ring(pos: Vector2, col: Color, max_r: float, life: float) -> void:
	rings.append({"pos": pos, "col": col, "r": max_r, "t": 0.0, "life": life})

func update_fx(delta: float) -> void:
	for lst in [rings, beams, slashes, ghosts, lightning]:
		for f in lst.duplicate():
			f.t += delta
			if f.t > f.life: lst.erase(f)

func hit_enemy(e, dmg: int, dir: Vector2, force: float, col := Color(1.0, 0.9, 0.5)) -> void:
	e.take_hit(dmg, dir, force)
	Fx.damage_number(self, e.position, dmg, dmg >= 60)
	Fx.sparks(self, e.position, dir, dmg >= 60, col)

func living() -> Array:
	var out: Array = []
	for e in enemies:
		if not e.dead: out.append(e)
	return out

func monk_focus() -> void:
	if cds[2] > 0.0: return
	cds[2] = 12.0 * cd_mult
	buff_t = 5.0
	sfx("rise", -2.0, 1.2)
	add_ring(player_pos, Color(1.0, 0.6, 0.2), 130.0, 0.5)
	Fx.popup_text(self, player_pos, "FOCUS!", Color(1.0, 0.7, 0.3))

func knight_q() -> void:
	if cds[0] > 0.0: return
	cds[0] = 5.0 * cd_mult
	var f := facing.normalized()
	slashes.append({"pos": player_pos, "dir": f, "t": 0.0, "life": 0.35})
	var hit := false
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 175.0 and d.normalized().dot(f) > 0.0:
			hit = true
			hit_enemy(e, 120 + atk_bonus * 3, d.normalized(), 900.0, Color(1.0, 0.5, 0.3))
	shake = maxf(shake, 18.0)
	sfx("crack", 5.0, 0.8)
	sfx("thump", 4.0)
	player_pos += f * 20.0
	if hit and is_inside_tree(): Fx.hitstop(get_tree(), 0.12)

func knight_e() -> void:
	if cds[1] > 0.0: return
	cds[1] = 10.0 * cd_mult
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 290.0:
			e.stun_t = 1.5
			e.knock = d.normalized() * 550.0
	add_ring(player_pos, Color(1.0, 0.6, 0.2), 290.0, 0.5)
	shake = maxf(shake, 14.0)
	sfx("boom", 0.0, 0.8)
	Fx.popup_text(self, player_pos, "WAR CRY!", Color(1.0, 0.6, 0.2))

func knight_r() -> void:
	if cds[2] > 0.0: return
	cds[2] = 15.0 * cd_mult
	shield_t = 6.0
	add_ring(lantern_pos, Color(0.5, 0.8, 1.0), 150.0, 0.6)
	sfx("rise", 0.0, 0.8)
	Fx.popup_text(self, lantern_pos, "IRON WALL", Color(0.6, 0.85, 1.0))

func ranger_q() -> void:
	if cds[0] > 0.0: return
	var tgt = null
	for e in living():
		if tgt == null or e.max_hp > tgt.max_hp: tgt = e
	if tgt == null: return
	cds[0] = 6.0 * cd_mult
	beams.append({"a": player_pos, "b": tgt.position, "t": 0.0, "life": 0.4})
	hit_enemy(tgt, 150 + atk_bonus * 3, (tgt.position - player_pos).normalized(), 500.0, Color(1.0, 1.0, 1.0))
	sfx("crack", 6.0, 1.4)
	sfx("whistle", -2.0, 1.6)
	shake = maxf(shake, 12.0)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.1)

func ranger_e() -> void:
	if cds[1] > 0.0: return
	cds[1] = 8.0 * cd_mult
	for i in 9:
		var ang := facing.angle() + (i - 4) * 0.12
		bolts.append({"pos": player_pos + Vector2.from_angle(ang) * 20.0, "dir": Vector2.from_angle(ang), "dmg": 12 + atk_bonus, "kind": "arrow", "life": 0.8})
	sfx("whoosh", 0.0, 1.4)
	sfx("whoosh", -2.0, 1.1)

func ranger_r() -> void:
	if cds[2] > 0.0: return
	cds[2] = 5.0 * cd_mult
	var f := facing.normalized()
	var start := player_pos
	player_pos = (player_pos + f * 230.0).clamp(Vector2(30, 60), Vector2(1250, 690))
	for i in 5:
		ghosts.append({"pos": start.lerp(player_pos, i / 5.0), "t": 0.0, "life": 0.35})
	move_buff_t = 2.0
	sfx("whoosh", 2.0, 1.8)

func cleric_q() -> void:
	if cds[0] > 0.0: return
	cds[0] = 12.0 * cd_mult
	prayer_t = 4.0
	prayer_tick = 0.0
	add_ring(lantern_pos, Color(1.0, 0.9, 0.5), 160.0, 0.8)
	sfx("note", 0.0, 1.0)
	Fx.popup_text(self, lantern_pos, "PRAYER", Color(1.0, 0.95, 0.6))

func update_prayer(delta: float) -> void:
	if prayer_t <= 0.0: return
	prayer_t = maxf(0.0, prayer_t - delta)
	prayer_tick -= delta
	if prayer_tick <= 0.0:
		prayer_tick = 0.5
		var h := maxi(1, int(lantern_max * 0.15 / 8.0))
		lantern_hp = mini(lantern_max, lantern_hp + h)
		Fx.popup_text(self, lantern_pos + Vector2(randf_range(-20, 20), -10), "+%d" % h, Color(0.5, 1.0, 0.6))
		sfx("note", -8.0, randf_range(1.4, 1.8))

func cleric_r() -> void:
	if cds[2] > 0.0: return
	cds[2] = 10.0 * cd_mult
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 175.0:
			hit_enemy(e, 30 + mag_bonus * 2, d.normalized(), 600.0, Color(1.0, 1.0, 0.8))
	add_ring(player_pos, Color(1.0, 1.0, 0.8), 175.0, 0.45)
	meteor_flash = 0.1
	sfx("note", 2.0, 2.0)
	sfx("boom", -2.0, 1.3)
	shake = maxf(shake, 10.0)

func wizard_e() -> void:
	if cds[1] > 0.0: return
	cds[1] = 9.0 * cd_mult
	for e in living():
		var d: Vector2 = e.position - player_pos
		if d.length() <= 265.0:
			e.stun_t = 2.0
			e.frozen = true
			hit_enemy(e, 15 + mag_bonus * 2, d.normalized(), 100.0, Color(0.6, 0.9, 1.0))
	add_ring(player_pos, Color(0.6, 0.9, 1.0), 265.0, 0.5)
	sfx("crack", 3.0, 1.8)
	sfx("rise", -4.0, 1.4)
	shake = maxf(shake, 10.0)

func wizard_r() -> void:
	if cds[2] > 0.0: return
	var cur = null
	for e in living():
		if cur == null or e.position.distance_to(player_pos) < cur.position.distance_to(player_pos): cur = e
	if cur == null: return
	cds[2] = 6.0 * cd_mult
	var visited: Array = []
	var pts: Array = [player_pos + Vector2(0, -20)]
	for hop in 6:
		visited.append(cur)
		pts.append(cur.position)
		hit_enemy(cur, 35 + mag_bonus * 2, (cur.position - player_pos).normalized(), 200.0, Color(0.8, 0.9, 1.0))
		var nxt = null
		for e in living():
			if e in visited: continue
			if e.position.distance_to(cur.position) < 240.0 and (nxt == null or e.position.distance_to(cur.position) < nxt.position.distance_to(cur.position)): nxt = e
		if nxt == null: break
		cur = nxt
	lightning.append({"pts": pts, "t": 0.0, "life": 0.35})
	sfx("crack", 4.0, 1.8)
	sfx("hit", 0.0, 1.5)
	shake = maxf(shake, 10.0)

func show_cards() -> void:
	choosing = true
	for ch in card_row.get_children(): ch.queue_free()
	var pool: Array = CARDS.duplicate()
	pool.shuffle()
	for i in 3:
		var c: Dictionary = pool[i]
		var b := Button.new()
		b.text = "%s\n\n%s" % [c.name, c.desc]
		b.custom_minimum_size = Vector2(240, 170)
		b.add_theme_font_size_override("font_size", 22)
		b.pressed.connect(apply_card.bind(c.id))
		card_row.add_child(b)
	card_box.visible = true

func apply_card(id: String) -> void:
	match id:
		"atk": atk_bonus += 3
		"mag": mag_bonus += 3
		"castle":
			var old := lantern_max
			castle_mult += 0.2
			lantern_max = castle_max(maxi(wave, 1))
			lantern_hp += lantern_max - old
		"speed": speed_mult *= 1.15
		"cd": cd_mult = maxf(0.4, cd_mult * 0.85)
		"drop": drop_rate = minf(0.8, drop_rate + 0.1)
		"restore": lantern_hp = lantern_max
	choosing = false
	card_box.visible = false
	sfx("note", 0.0, 1.5)

func skill_single() -> void:
	if cds[0] > 0.0 or enemies.is_empty(): return
	var cands: Array = []
	for e in enemies:
		if not e.dead: cands.append(e)
	if cands.is_empty(): return
	cands.sort_custom(func(a, b): return a.position.distance_to(player_pos) < b.position.distance_to(player_pos))
	cds[0] = 4.0 * cd_mult
	q_targets = cands.slice(0, 3)
	q_i = 0
	q_timer = 0.0
	update_q(0.0)

func update_q(delta: float) -> void:
	if q_i >= q_targets.size(): return
	q_timer -= delta
	if q_timer > 0.0: return
	var best = q_targets[q_i]
	q_i += 1
	q_timer = 0.13
	if not is_instance_valid(best) or best.dead:
		update_q(0.0)
		return
	var dir: Vector2 = (best.position - player_pos).normalized()
	kick_from = player_pos
	player_pos = best.position - dir * 30.0
	kick_to = best.position
	kick_t = 0.3
	if absf(dir.x) > 0.1: face_x = signf(dir.x)
	sfx("whoosh", 0.0, 1.4 + 0.1 * q_i)
	sfx("crack", 5.0, 1.0 + 0.12 * q_i)
	sfx("hit", 2.0, 0.9 + 0.1 * q_i)
	best.take_hit(999, dir, 700.0)
	Fx.damage_number(self, best.position, 999, true)
	Fx.sparks(self, best.position, dir, true)
	shake = maxf(shake, 14.0)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.06)

func skill_thunder() -> void:
	if cds[1] > 0.0 or thunder_t > 0.0: return
	cds[1] = 6.0 * cd_mult
	thunder_t = 0.8
	thunder_stage = 0
	thunder_dir = facing.normalized()
	sfx("whoosh", 0.0, 0.7)

func update_thunder(delta: float) -> void:
	if thunder_t <= 0.0:
		for s in shocks.duplicate():
			s.t += delta
			if s.t > 0.7: shocks.erase(s)
		return
	thunder_t = maxf(0.0, thunder_t - delta)
	var el := 0.8 - thunder_t
	while thunder_stage < 3 and el >= 0.12 + 0.2 * thunder_stage:
		var i := thunder_stage
		thunder_stage += 1
		var center := player_pos + thunder_dir * (100.0 + 100.0 * i)
		shocks.append({"pos": center, "dir": thunder_dir, "t": 0.0, "seed": randf() * 10.0})
		var hit_any := false
		for e in enemies.duplicate():
			if e.dead: continue
			if e.position.distance_to(center) <= 90.0:
				hit_any = true
				var dmg := 30 + atk_bonus * 2
				e.take_hit(dmg, thunder_dir, 700.0)
				Fx.damage_number(self, e.position, dmg, true)
				Fx.sparks(self, e.position, Vector2.UP, true, Color(0.4, 0.8, 1.0))
		Fx.sparks(self, center, Vector2.UP, true, Color(0.5, 0.85, 1.0))
		shake = maxf(shake, 12.0 + 3.0 * i)
		sfx("crack", 3.0, 1.0 + 0.15 * i)
		sfx("rise", -2.0, 1.0 + 0.1 * i)
		if is_inside_tree() and hit_any: Fx.hitstop(get_tree(), 0.05)
	for s in shocks.duplicate():
		s.t += delta
		if s.t > 0.7: shocks.erase(s)

func skill_curse() -> void:
	if cds[1] > 0.0: return
	cds[1] = 3.0 * cd_mult
	curse_wave = 0.7
	sfx("curse", 2.0)
	shake = maxf(shake, 8.0)
	for e in enemies:
		if not e.dead:
			e.curse_t = 8.0
			e.curse_fx = 0.8
			pass

func skill_meteor() -> void:
	if cds[0] > 0.0 or not meteors.is_empty(): return
	cds[0] = 15.0 * cd_mult
	sfx("whistle", 0.0)
	var i := 0
	for e in enemies:
		if e.dead: continue
		meteors.append({"e": e, "t": -0.04 * i, "pos": e.position})
		i += 1

func update_meteors(delta: float) -> void:
	for m in meteors.duplicate():
		m.t += delta
		if is_instance_valid(m.e) and not m.e.dead: m.pos = m.e.position
		if m.t >= 0.45:
			meteors.erase(m)
			meteor_land(m)
	for b in booms.duplicate():
		b.t += delta
		if b.t > 0.6: booms.erase(b)

func meteor_land(m: Dictionary) -> void:
	booms.append({"pos": m.pos, "t": 0.0})
	if boom_cd <= 0.0:
		boom_cd = 0.08
		sfx("boom", 3.0, randf_range(0.9, 1.1))
	var e = m.e
	if is_instance_valid(e) and not e.dead:
		var mdmg: int
		if e.curse_t > 0.0:
			mdmg = 999 + mag_bonus
		else:
			mdmg = mini(int(e.max_hp * 0.5) + 1 + mag_bonus, e.max_hp - 1) + e.cur_ac()
		e.take_hit(mdmg, (e.position - m.pos + Vector2(0.1, 0)).normalized(), 450.0)
		Fx.damage_number(self, m.pos + Vector2(randf_range(-20, 20), randf_range(-10, 10)), randi_range(105000, 109999) + mag_bonus if e.curse_t > 0.0 else mdmg - e.cur_ac(), true)
	Fx.sparks(self, m.pos, Vector2.UP, true)
	shake = maxf(shake, 22.0)
	meteor_flash = 0.15
	if is_inside_tree() and meteors.is_empty(): Fx.hitstop(get_tree(), 0.12)

func end_game(win: bool) -> void:
	over = true
	over_box.visible = true
	over_label.text = "The lantern went out at wave %d" % wave
	hud.text = ""

func _draw() -> void:
	var night := phase == "night"
	# stone dungeon floor
	for gx in 20:
		for gy in 12:
			var hsh := ((gx * 73856093) ^ (gy * 19349663)) % 7
			var base := 0.20 + hsh * 0.012
			var col := Color(base, base * 0.95, base * 0.9)
			if night: col = col.darkened(0.55)
			draw_rect(Rect2(gx * 64, gy * 64, 64, 64), col)
			draw_rect(Rect2(gx * 64, gy * 64, 64, 2), col.darkened(0.4))
			draw_rect(Rect2(gx * 64, gy * 64, 2, 64), col.darkened(0.4))
	# brick wall + torches
	draw_rect(Rect2(0, 0, 1280, 36), Color(0.28, 0.18, 0.14) if not night else Color(0.12, 0.08, 0.07))
	for i in 5:
		var tx := 130.0 + i * 255.0
		var fl := 0.7 + 0.3 * sin(Time.get_ticks_msec() * 0.012 + i)
		draw_circle(Vector2(tx, 40), 70 * fl, Color(1, 0.6, 0.2, 0.10 if night else 0.05))
		draw_rect(Rect2(tx - 3, 12, 6, 14), Color(0.3, 0.2, 0.1))
		draw_circle(Vector2(tx, 10), 7 * fl, Color(1, 0.7, 0.2))
	# lantern: stone brazier
	var fl2 := 0.8 + 0.2 * sin(Time.get_ticks_msec() * 0.015)
	draw_circle(lantern_pos, 130 * fl2, Color(1, 0.8, 0.3, 0.07 + 0.08 * lantern_hp / lantern_max))
	draw_rect(Rect2(lantern_pos.x - 31, lantern_pos.y + 36, 62, 8), Color.BLACK)
	draw_rect(Rect2(lantern_pos.x - 30, lantern_pos.y + 37, 60.0 * clampf(float(lantern_hp) / float(lantern_max), 0.0, 1.0), 6), Color(0.3, 0.9, 0.4))
	draw_rect(Rect2(lantern_pos.x - 22, lantern_pos.y + 6, 44, 24), Color(0.45, 0.45, 0.5))
	draw_rect(Rect2(lantern_pos.x - 16, lantern_pos.y - 4, 32, 12), Color(0.35, 0.35, 0.4))
	draw_circle(lantern_pos + Vector2(0, -12), 14 * fl2, Color(1, 0.55, 0.15))
	draw_circle(lantern_pos + Vector2(0, -14), 8 * fl2, Color(1, 0.9, 0.5))
	for it in items:
		var ip: Vector2 = it.pos + Vector2(0, sin(Time.get_ticks_msec() * 0.008 + it.pos.x) * 3.0)
		if it.t > 9.0 and int(it.t * 6.0) % 2 == 0: continue
		draw_circle(ip + Vector2(0, 12), 9, Color(0, 0, 0, 0.3))
		match it.kind:
			"heal":
				draw_circle(ip, 10, Color(0.9, 0.15, 0.2))
				draw_rect(Rect2(ip.x - 2, ip.y - 7, 4, 14), Color.WHITE)
				draw_rect(Rect2(ip.x - 7, ip.y - 2, 14, 4), Color.WHITE)
			"atk":
				draw_line(ip + Vector2(-7, 7), ip + Vector2(7, -8), Color(1.0, 0.75, 0.3), 5)
				draw_line(ip + Vector2(-8, 1), ip + Vector2(-1, 8), Color(0.6, 0.4, 0.15), 4)
			"mag":
				draw_colored_polygon(PackedVector2Array([ip + Vector2(0, -11), ip + Vector2(8, 0), ip + Vector2(0, 11), ip + Vector2(-8, 0)]), Color(0.4, 0.75, 1.0))
				draw_circle(ip + Vector2(-2, -3), 2, Color.WHITE)
	# cleric in the castle (plays music to attack)
	var cp := cleric_pos()
	if job != "cleric":
		Fx.draw_person(self, cp, -1.0, Color(0.95, 0.95, 0.9), Color(0.95, 0.8, 0.65), Color(0.9, 0.75, 0.2))
		draw_circle(cp + Vector2(-8, 2), 8, Color(0.55, 0.35, 0.15))
		draw_line(cp + Vector2(-8, 2), cp + Vector2(-22, -12), Color(0.45, 0.3, 0.12), 3)
	for n in notes:
		var np: Vector2 = n.pos
		draw_circle(np, 7, Color(0.5, 0.9, 1.0))
		draw_line(np + Vector2(6, 0), np + Vector2(6, -16), Color(0.5, 0.9, 1.0), 3)
		draw_line(np + Vector2(6, -16), np + Vector2(13, -12), Color(0.5, 0.9, 1.0), 3)
	# kick afterimages + flying kick
	if kick_t > 0.0:
		draw_line(kick_from, kick_to, Color(1, 1, 1, 0.55 * kick_t / 0.3), 22)
		for i in 5:
			var gp := kick_from.lerp(kick_to, i / 5.0)
			Fx.draw_person(self, gp, face_x, Color(0.9, 0.55, 0.2), Color(0.95, 0.8, 0.65), Color(0.1, 0.1, 0.1), false, "kick", 0.5 * (i / 5.0) * kick_t / 0.3)
		for j in 8:
			var ang := j * TAU / 8.0
			draw_line(kick_to + Vector2.from_angle(ang) * 14, kick_to + Vector2.from_angle(ang) * (46 + 40 * (1.0 - kick_t / 0.3)), Color(1, 0.95, 0.6, kick_t / 0.3), 4)
	if curse_wave > 0.0:
		var k := 1.0 - curse_wave / 0.7
		draw_arc(player_pos, 40 + 1100 * k, 0, TAU, 48, Color(0.9, 0.1, 0.1, 1.0 - k), 14)
		draw_arc(player_pos, 20 + 1000 * k, 0, TAU, 48, Color(0.5, 0.0, 0.05, 0.6 * (1.0 - k)), 30)
	var jump_y := 0.0
	if thunder_t > 0.0:
		jump_y = 6.0 if thunder_t > 0.55 else 0.0
	var jd: Dictionary = JOBS[job]
	if buff_t > 0.0: draw_circle(player_pos, 30 + 4 * sin(Time.get_ticks_msec() * 0.02), Color(1.0, 0.6, 0.2, 0.25))
	for g in ghosts:
		Fx.draw_person(self, g.pos, face_x, jd.robe, Color(0.95, 0.8, 0.65), jd.hair, false, "", 0.5 * (1.0 - g.t / g.life))
	Fx.draw_person(self, player_pos + Vector2(0, jump_y), face_x, jd.robe, Color(0.95, 0.8, 0.65), jd.hair, false, "kick" if (kick_t > 0.0 or thunder_t > 0.55) else ("punch" if punch_t > 0.0 else ""))
	var pp := player_pos + Vector2(face_x * 12.0, -2.0)
	match job:
		"knight":
			draw_line(pp + Vector2(face_x * 2, 8), pp + Vector2(face_x * 14, -22), Color(0.85, 0.9, 1.0), 4)
			draw_line(pp + Vector2(face_x * -3, 2), pp + Vector2(face_x * 7, 5), Color(0.5, 0.4, 0.2), 4)
		"ranger":
			draw_arc(pp + Vector2(face_x * 8, -2), 14, -1.2, 1.2, 10, Color(0.55, 0.35, 0.15), 3) if face_x > 0 else draw_arc(pp + Vector2(-8, -2), 14, PI - 1.2, PI + 1.2, 10, Color(0.55, 0.35, 0.15), 3)
		"cleric":
			draw_line(pp + Vector2(0, 10), pp + Vector2(face_x * 4, -16), Color(0.7, 0.55, 0.2), 4)
			draw_circle(pp + Vector2(face_x * 4, -18), 6, Color(1.0, 0.9, 0.4))
		"wizard":
			draw_line(pp + Vector2(0, 12), pp + Vector2(face_x * 3, -20), Color(0.5, 0.35, 0.2), 4)
			draw_circle(pp + Vector2(face_x * 3, -22), 6, Color(0.5, 0.8, 1.0))
	if shield_t > 0.0:
		draw_arc(lantern_pos, 60, 0, TAU, 32, Color(0.5, 0.8, 1.0, 0.6 + 0.3 * sin(Time.get_ticks_msec() * 0.01)), 6)
		draw_circle(lantern_pos, 60, Color(0.4, 0.7, 1.0, 0.12))
	if prayer_t > 0.0:
		draw_line(lantern_pos + Vector2(0, -400), lantern_pos, Color(1.0, 0.95, 0.6, 0.35), 40)
		draw_line(lantern_pos + Vector2(0, -400), lantern_pos, Color(1.0, 1.0, 0.9, 0.5), 14)
	for r in rings:
		var rk: float = r.t / r.life
		var rc: Color = r.col
		draw_arc(r.pos, r.r * rk, 0, TAU, 40, Color(rc.r, rc.g, rc.b, 1.0 - rk), 8)
		draw_arc(r.pos, r.r * rk * 0.8, 0, TAU, 40, Color(1, 1, 1, 0.5 * (1.0 - rk)), 3)
	for sl in slashes:
		var sk: float = sl.t / sl.life
		var sa: float = sl.dir.angle()
		draw_arc(sl.pos, 60 + 110 * sk, sa - 1.1, sa + 1.1, 20, Color(1.0, 0.7, 0.5, 1.0 - sk), 18)
		draw_arc(sl.pos, 70 + 110 * sk, sa - 0.9, sa + 0.9, 20, Color(1, 1, 1, 1.0 - sk), 6)
	for bm in beams:
		var bk: float = 1.0 - bm.t / bm.life
		draw_line(bm.a, bm.b, Color(1.0, 1.0, 1.0, bk), 8)
		draw_line(bm.a, bm.b, Color(0.5, 1.0, 0.6, 0.6 * bk), 18)
	for lt in lightning:
		var lk: float = 1.0 - lt.t / lt.life
		var pts2: Array = lt.pts
		for pi in range(pts2.size() - 1):
			var pa: Vector2 = pts2[pi]
			var pb: Vector2 = pts2[pi + 1]
			var mid := (pa + pb) * 0.5 + Vector2(randf_range(-14, 14), randf_range(-14, 14))
			draw_line(pa, mid, Color(0.8, 0.9, 1.0, lk), 5)
			draw_line(mid, pb, Color(0.8, 0.9, 1.0, lk), 5)
			draw_line(pa, pb, Color(0.4, 0.6, 1.0, 0.5 * lk), 12)
	for b in bolts:
		if b.kind == "arrow":
			draw_line(b.pos - b.dir * 22.0, b.pos, Color(0.95, 0.9, 0.7), 3)
			draw_circle(b.pos, 3, Color(1.0, 1.0, 1.0))
		else:
			draw_circle(b.pos, 11, Color(0.4, 0.7, 1.0, 0.5))
			draw_circle(b.pos, 6, Color(0.9, 0.97, 1.0))
	for s in shocks:
		var sp: Vector2 = s.pos
		var fade: float = 1.0 - clampf((s.t - 0.35) / 0.35, 0.0, 1.0)
		# cracked ground
		for j in 7:
			var sd: float = s.seed
			var ang: float = j * TAU / 7.0 + sd
			var ln: float = (30.0 + 38.0 * fmod(sd * (j + 1), 1.0)) * minf(s.t / 0.1, 1.0)
			var mid: Vector2 = sp + Vector2.from_angle(ang + 0.25) * ln * 0.5
			draw_line(sp, mid, Color(0.02, 0.03, 0.08, fade), 5)
			draw_line(mid, sp + Vector2.from_angle(ang) * ln, Color(0.02, 0.03, 0.08, fade), 4)
			draw_line(sp, sp + Vector2.from_angle(ang) * ln * 0.8, Color(0.4, 0.8, 1.0, 0.7 * fade), 2)
		draw_circle(sp, 26 * fade, Color(0.3, 0.7, 1.0, 0.35 * fade))
		# blue dragon rising from the crack
		var rise: float = minf(s.t / 0.16, 1.0)
		var segs := 9
		for j in segs:
			var jf := float(j) / segs
			var yy := -j * 17.0 * rise
			var xx := sin(j * 0.9 + s.t * 22.0 + s.seed) * 11.0 * rise
			var r := (17.0 - j * 1.2)
			draw_circle(sp + Vector2(xx, yy), r + 6, Color(0.2, 0.5, 1.0, 0.25 * fade))
			draw_circle(sp + Vector2(xx, yy), r, Color(0.3 + 0.4 * jf, 0.7 + 0.2 * jf, 1.0, 0.9 * fade))
		var hx := sin((segs - 1) * 0.9 + s.t * 22.0 + s.seed) * 11.0 * rise
		var hp := sp + Vector2(hx, -(segs - 1) * 17.0 * rise - 8)
		draw_circle(hp, 15, Color(0.75, 0.95, 1.0, fade))
		draw_colored_polygon(PackedVector2Array([hp + Vector2(-12, -8), hp + Vector2(-20, -26), hp + Vector2(-4, -12)]), Color(0.5, 0.85, 1.0, fade))
		draw_colored_polygon(PackedVector2Array([hp + Vector2(12, -8), hp + Vector2(20, -26), hp + Vector2(4, -12)]), Color(0.5, 0.85, 1.0, fade))
		draw_circle(hp + Vector2(-6, -2), 3, Color(1, 1, 1, fade))
		draw_circle(hp + Vector2(6, -2), 3, Color(1, 1, 1, fade))
		draw_circle(hp + Vector2(-6, -2), 1.5, Color(0.1, 0.2, 0.6, fade))
		draw_circle(hp + Vector2(6, -2), 1.5, Color(0.1, 0.2, 0.6, fade))
	if swing > 0.0:
		draw_arc(player_pos, 60, facing.angle() - 0.9, facing.angle() + 0.9, 12, Color(1, 1, 1, 0.8), 6)
	for m in meteors:
		if m.t < 0.0: continue
		var f: float = m.t / 0.45
		var head: Vector2 = m.pos + Vector2(-260, -620) * (1.0 - f)
		draw_line(head + Vector2(-90, -220), head, Color(0.3, 0.6, 1.0, 0.45), 26)
		draw_line(head + Vector2(-60, -150), head, Color(0.6, 0.85, 1.0, 0.8), 14)
		draw_circle(head, 28, Color(0.35, 0.65, 1.0))
		draw_circle(head, 14, Color(0.9, 0.97, 1.0))
	for b in booms:
		var k: float = b.t / 0.6
		draw_circle(b.pos, 30 + 70 * k, Color(0.25, 0.5, 1.0, 0.6 * (1.0 - k)))
		draw_circle(b.pos, 18 + 40 * k, Color(0.7, 0.9, 1.0, 0.9 * (1.0 - k)))
		draw_arc(b.pos, 40 + 90 * k, 0, TAU, 24, Color(0.5, 0.8, 1.0, 1.0 - k), 5)
	if meteor_flash > 0.0:
		draw_rect(Rect2(0, 0, 1280, 720), Color(0.5, 0.8, 1.0, meteor_flash * 1.0))

func _draw_hud() -> void:
	var font := ThemeDB.fallback_font
	# castle HP bar
	var ratio := clampf(float(lantern_hp) / float(lantern_max), 0.0, 1.0)
	hudc.draw_rect(Rect2(438, 46, 404, 24), Color.BLACK)
	hudc.draw_rect(Rect2(440, 48, 400 * ratio, 20), Color(1.0 - ratio, 0.8 * ratio + 0.15, 0.2))
	hudc.draw_string(font, Vector2(560, 64), "CASTLE HP %d/%d" % [maxi(lantern_hp, 0), lantern_max], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
	hudc.draw_string(font, Vector2(480, 114), "Cleric heal in %ds   Music -%d%%" % [ceili(heal_cd), int(music_pen * 100)], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color(0.6, 1.0, 0.7))
	hudc.draw_string(font, Vector2(520, 92), "ATK +%d    MAG +%d" % [atk_bonus, mag_bonus], HORIZONTAL_ALIGNMENT_LEFT, -1, 18, Color(1, 0.9, 0.6))
	if boss_ref != null and is_instance_valid(boss_ref) and not boss_ref.dead:
		var br := clampf(float(boss_ref.hp) / boss_ref.max_hp, 0.0, 1.0)
		hudc.draw_rect(Rect2(338, 130, 604, 22), Color.BLACK)
		hudc.draw_rect(Rect2(340, 132, 600 * br, 18), Color(0.8, 0.15, 0.2))
		hudc.draw_string(font, Vector2(590, 148), "BOSS  %d/%d" % [boss_ref.hp, boss_ref.max_hp], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color.WHITE)
	var jd: Dictionary = JOBS[job]
	var keys := ["Q", "E", "R"]
	for i in 3:
		var sk: Array = jd.skills[i]
		var col: Color = jd.col
		var c := Vector2(1280 - 230 + i * 76, 720 - 56)
		var cdv: float = cds[i]
		var ready: bool = cdv <= 0.0
		hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), Color(0.08, 0.08, 0.12, 0.9))
		hudc.draw_circle(c + Vector2(0, -4), 18, col.darkened(0.2))
		hudc.draw_string(font, c + Vector2(-9, 7), str(sk[0]).substr(0, 1), HORIZONTAL_ALIGNMENT_LEFT, -1, 26, Color.WHITE)
		hudc.draw_string(font, c + Vector2(-30, 28), str(sk[0]), HORIZONTAL_ALIGNMENT_LEFT, 60, 11, Color(0.85, 0.85, 0.9))
		if not ready:
			var frac: float = clampf(cdv / (float(sk[1]) * cd_mult), 0.0, 1.0)
			var pts := PackedVector2Array([c])
			var steps := 24
			for s in steps + 1:
				var ang := -PI / 2.0 + TAU * frac * float(s) / steps
				pts.append(c + Vector2(cos(ang), sin(ang)) * 46.0)
			var clipped := PackedVector2Array()
			for p in pts: clipped.append(Vector2(clampf(p.x, c.x - 32, c.x + 32), clampf(p.y, c.y - 32, c.y + 32)))
			hudc.draw_colored_polygon(clipped, Color(0, 0, 0, 0.7))
			hudc.draw_string(font, c + Vector2(-8, 8), str(ceili(cdv)), HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.WHITE)
		var bc := col if ready else Color(0.35, 0.35, 0.4)
		hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), bc, false, 3.0)
		hudc.draw_string(font, c + Vector2(-30, -37), keys[i], HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
