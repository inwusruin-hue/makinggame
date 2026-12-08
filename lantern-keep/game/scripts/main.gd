extends Node2D
## Lantern Keep prototype: day (prep) -> night (waves), Monk with 3-hit combo.

const DAY_TIME := 6.0
const ATTACK_RANGE := 70.0
const COMBO := [
	{"dmg": 10, "force": 260.0, "stop": 0.05, "shake": 4.0, "reach": 70.0},
	{"dmg": 12, "force": 320.0, "stop": 0.06, "shake": 6.0, "reach": 70.0},
	{"dmg": 22, "force": 620.0, "stop": 0.12, "shake": 14.0, "reach": 90.0},
]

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
var q_cd := 0.0
var e_cd := 0.0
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
var f_cd := 0.0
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
var r_cd := 0.0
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
	add_child(cl)

func _process(delta: float) -> void:
	if over:
		if Input.is_action_just_pressed("ui_accept"): retry_wave()
		return
	# movement
	var v := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if v != Vector2.ZERO:
		facing = v.normalized()
		if absf(v.x) > 0.1: face_x = signf(v.x)
		player_pos += v * 230.0 * delta
	player_pos = player_pos.clamp(Vector2(30, 30), Vector2(1250, 690))
	# attack
	atk_cd -= delta
	combo_reset -= delta
	swing = maxf(0.0, swing - delta)
	if combo_reset <= 0.0: combo_i = 0
	if atk_cd <= 0.0 and (Input.is_key_pressed(KEY_SPACE) or Input.is_key_pressed(KEY_J)):
		attack()
	q_cd = maxf(0.0, q_cd - delta)
	e_cd = maxf(0.0, e_cd - delta)
	meteor_flash = maxf(0.0, meteor_flash - delta)
	kick_t = maxf(0.0, kick_t - delta)
	punch_t = maxf(0.0, punch_t - delta)
	r_cd = maxf(0.0, r_cd - delta)
	f_cd = maxf(0.0, f_cd - delta)
	update_thunder(delta)
	update_q(delta)
	curse_wave = maxf(0.0, curse_wave - delta)
	boom_cd = maxf(0.0, boom_cd - delta)
	if Input.is_key_pressed(KEY_Q): skill_single()
	if Input.is_key_pressed(KEY_E): skill_meteor()
	if Input.is_key_pressed(KEY_R): skill_curse()
	if Input.is_key_pressed(KEY_F): skill_thunder()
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
	if lantern_hp <= 0: end_game(false)
	# shake
	shake = move_toward(shake, 0.0, 40.0 * delta)
	cam.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * shake
	hud.text = "Wave %d  [%s %d]   Lantern HP: %d   Move: WASD  Punch: Space  Q kick  E meteor  R curse  F thunder" % [wave, phase, int(maxf(timer, 0)), lantern_hp]
	queue_redraw()
	hudc.queue_redraw()

func on_enemy_died(e) -> void:
	enemies.erase(e)
	if randf() < 0.4 and items.size() < 40:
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
	return int(100.0 * pow(1.5, maxi(w - 1, 0)))

func start_night() -> void:
	phase = "night"
	wave += 1
	music_pen = 0.0
	var old_max := lantern_max
	lantern_max = castle_max(wave)
	lantern_hp += lantern_max - old_max
	to_spawn = int(5.0 * pow(1.8, wave - 1))
	spawn_cd = 0.0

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

func spawn_enemy() -> void:
	var e := Enemy.new()
	var ang := randf() * TAU
	e.position = lantern_pos + Vector2.from_angle(ang) * 560.0
	e.position = e.position.clamp(Vector2(10, 10), Vector2(1270, 710))
	e.target = lantern_pos
	e.setup(pick_kind(), wave)
	e.died.connect(on_enemy_died)
	e.hit_lantern.connect(func(d): lantern_hp -= d; shake = maxf(shake, 5.0))
	add_child(e)
	enemies.append(e)

func attack() -> void:
	var c: Dictionary = COMBO[combo_i]
	atk_cd = 0.18 if combo_i < 2 else 0.4
	swing = 0.12
	punch_t = 0.16
	sfx("whoosh", -6.0, randf_range(0.9, 1.2))
	combo_reset = 0.7
	var hit_any := false
	var finisher := combo_i == 2
	for e in enemies.duplicate():
		if e.dead: continue
		var d: Vector2 = e.position - player_pos
		if d.length() <= c.reach and d.normalized().dot(facing) > 0.2:
			hit_any = true
			var dir := d.normalized()
			e.take_hit(c.dmg + atk_bonus, dir, c.force)
			Fx.damage_number(self, e.position, c.dmg + atk_bonus, finisher)
			Fx.sparks(self, e.position, dir, finisher)
	if hit_any:
		sfx("hit", 0.0 if not finisher else 4.0, randf_range(0.85, 1.15))
		if finisher: sfx("thump", 2.0)
		shake = maxf(shake, c.shake)
		if is_inside_tree(): Fx.hitstop(get_tree(), c.stop)
	player_pos += facing * (14.0 if finisher else 6.0)  # lunge
	combo_i = (combo_i + 1) % 3

func skill_single() -> void:
	if q_cd > 0.0 or enemies.is_empty(): return
	var cands: Array = []
	for e in enemies:
		if not e.dead: cands.append(e)
	if cands.is_empty(): return
	cands.sort_custom(func(a, b): return a.position.distance_to(player_pos) < b.position.distance_to(player_pos))
	q_cd = 4.0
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
	if f_cd > 0.0 or thunder_t > 0.0: return
	f_cd = 6.0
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
	if r_cd > 0.0: return
	r_cd = 3.0
	curse_wave = 0.7
	sfx("curse", 2.0)
	shake = maxf(shake, 8.0)
	for e in enemies:
		if not e.dead:
			e.curse_t = 8.0
			e.curse_fx = 0.8
			pass

func skill_meteor() -> void:
	if e_cd > 0.0 or not meteors.is_empty(): return
	e_cd = 15.0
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
	Fx.draw_person(self, player_pos + Vector2(0, jump_y), face_x, Color(0.9, 0.55, 0.2), Color(0.95, 0.8, 0.65), Color(0.1, 0.1, 0.1), false, "kick" if (kick_t > 0.0 or thunder_t > 0.55) else ("punch" if punch_t > 0.0 else ""))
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
	var defs := [
		{"k": "Q", "cd": q_cd, "max": 4.0, "col": Color(1.0, 0.8, 0.3)},
		{"k": "E", "cd": e_cd, "max": 15.0, "col": Color(0.4, 0.7, 1.0)},
		{"k": "R", "cd": r_cd, "max": 3.0, "col": Color(0.9, 0.15, 0.15)},
		{"k": "F", "cd": f_cd, "max": 6.0, "col": Color(1.0, 0.6, 0.1)},
	]
	for i in 4:
		var d: Dictionary = defs[i]
		var c := Vector2(1280 - 296 + i * 76, 720 - 56)
		var ready: bool = d.cd <= 0.0
		hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), Color(0.08, 0.08, 0.12, 0.9))
		var col: Color = d.col
		# icon glyphs
		if i == 0:
			hudc.draw_line(c + Vector2(-16, 12), c + Vector2(14, -8), col, 8)
			hudc.draw_circle(c + Vector2(16, -9), 8, col)
		elif i == 1:
			hudc.draw_line(c + Vector2(-20, -22), c + Vector2(4, 2), col.darkened(0.3), 10)
			hudc.draw_circle(c + Vector2(8, 6), 13, col)
			hudc.draw_circle(c + Vector2(8, 6), 6, Color.WHITE)
		elif i == 3:
			hudc.draw_line(c + Vector2(-18, -16), c + Vector2(6, 6), col, 9)
			hudc.draw_circle(c + Vector2(10, 10), 9, col)
			hudc.draw_arc(c + Vector2(10, 10), 18, 0.2, 2.6, 10, Color.WHITE, 3)
		else:
			hudc.draw_circle(c + Vector2(0, -2), 17, col)
			hudc.draw_rect(Rect2(c.x - 9, c.y - 8, 6, 7), Color.BLACK)
			hudc.draw_rect(Rect2(c.x + 3, c.y - 8, 6, 7), Color.BLACK)
			hudc.draw_rect(Rect2(c.x - 6, c.y + 8, 12, 5), col.darkened(0.3))
		if not ready:
			var frac: float = clampf(d.cd / d.max, 0.0, 1.0)
			var pts := PackedVector2Array([c])
			var steps := 24
			for s in steps + 1:
				var ang := -PI / 2.0 + TAU * frac * float(s) / steps
				pts.append(c + Vector2(cos(ang), sin(ang)) * 46.0)
			var clipped := PackedVector2Array()
			for p in pts: clipped.append(Vector2(clampf(p.x, c.x - 32, c.x + 32), clampf(p.y, c.y - 32, c.y + 32)))
			hudc.draw_colored_polygon(clipped, Color(0, 0, 0, 0.7))
			hudc.draw_string(font, c + Vector2(-8, 8), str(ceili(d.cd)), HORIZONTAL_ALIGNMENT_LEFT, -1, 24, Color.WHITE)
		var bc := col if ready else Color(0.35, 0.35, 0.4)
		hudc.draw_rect(Rect2(c - Vector2(32, 32), Vector2(64, 64)), bc, false, 3.0)
		hudc.draw_string(font, c + Vector2(-30, -37), d.k, HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Color.WHITE)
