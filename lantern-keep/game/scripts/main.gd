extends Node2D
## Lantern Keep prototype: day (prep) -> night (waves), Monk with 3-hit combo.

const DAY_TIME := 6.0
const WAVES := 3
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
var meteor := 0.0
var meteor_flash := 0.0
var hud: Label
var cam: Camera2D

func _ready() -> void:
	cam = Camera2D.new()
	cam.position = Vector2(640, 360)
	add_child(cam)
	var cl := CanvasLayer.new()
	hud = Label.new()
	hud.position = Vector2(20, 10)
	hud.add_theme_font_size_override("font_size", 22)
	cl.add_child(hud)
	add_child(cl)

func _process(delta: float) -> void:
	if over:
		if Input.is_action_just_pressed("ui_accept"): get_tree().reload_current_scene()
		return
	# movement
	var v := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down")
	if v != Vector2.ZERO:
		facing = v.normalized()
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
	if Input.is_key_pressed(KEY_Q): skill_single()
	if Input.is_key_pressed(KEY_E): skill_meteor()
	if meteor > 0.0:
		meteor -= delta
		if meteor <= 0.0: meteor_hit()
	# phases
	timer -= delta
	if phase == "day":
		if timer <= 0.0: start_night()
	else:
		spawn_cd -= delta
		if to_spawn > 0 and spawn_cd <= 0.0:
			spawn_cd = 0.8
			to_spawn -= 1
			spawn_enemy()
		if to_spawn == 0 and enemies.is_empty():
			if wave >= WAVES: end_game(true)
			else:
				phase = "day"; timer = DAY_TIME
	if lantern_hp <= 0: end_game(false)
	# shake
	shake = move_toward(shake, 0.0, 40.0 * delta)
	cam.offset = Vector2(randf_range(-1, 1), randf_range(-1, 1)) * shake
	hud.text = "Wave %d/%d  [%s %d]   Lantern HP: %d   WASD/Arrows move, Space/J attack, Q one-hit kill(%.0fs), E blue meteor(%.0fs)" % [wave, WAVES, phase, int(maxf(timer, 0)), lantern_hp, q_cd, e_cd]
	queue_redraw()

func start_night() -> void:
	phase = "night"
	wave += 1
	to_spawn = 4 + wave * 3
	spawn_cd = 0.0

func spawn_enemy() -> void:
	var e := Enemy.new()
	var ang := randf() * TAU
	e.position = lantern_pos + Vector2.from_angle(ang) * 560.0
	e.position = e.position.clamp(Vector2(10, 10), Vector2(1270, 710))
	e.target = lantern_pos
	e.died.connect(func(x): enemies.erase(x))
	e.hit_lantern.connect(func(d): lantern_hp -= d; shake = maxf(shake, 5.0))
	add_child(e)
	enemies.append(e)

func attack() -> void:
	var c: Dictionary = COMBO[combo_i]
	atk_cd = 0.18 if combo_i < 2 else 0.4
	swing = 0.12
	combo_reset = 0.7
	var hit_any := false
	var finisher := combo_i == 2
	for e in enemies.duplicate():
		if e.dead: continue
		var d: Vector2 = e.position - player_pos
		if d.length() <= c.reach and d.normalized().dot(facing) > 0.2:
			hit_any = true
			var dir := d.normalized()
			e.take_hit(c.dmg, dir, c.force)
			Fx.damage_number(self, e.position, c.dmg, finisher)
			Fx.sparks(self, e.position, dir, finisher)
	if hit_any:
		shake = maxf(shake, c.shake)
		if is_inside_tree(): Fx.hitstop(get_tree(), c.stop)
	player_pos += facing * (14.0 if finisher else 6.0)  # lunge
	combo_i = (combo_i + 1) % 3

func skill_single() -> void:
	if q_cd > 0.0 or enemies.is_empty(): return
	var best = null
	for e in enemies:
		if e.dead: continue
		if best == null or e.position.distance_to(player_pos) < best.position.distance_to(player_pos): best = e
	if best == null: return
	q_cd = 4.0
	var dir: Vector2 = (best.position - player_pos).normalized()
	player_pos = best.position - dir * 30.0
	facing = dir
	best.take_hit(999, dir, 700.0)
	Fx.damage_number(self, best.position, 999, true)
	Fx.sparks(self, best.position, dir, true)
	shake = maxf(shake, 16.0)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.15)

func skill_meteor() -> void:
	if e_cd > 0.0 or meteor > 0.0: return
	e_cd = 15.0
	meteor = 0.5

func meteor_hit() -> void:
	meteor_flash = 0.3
	shake = 28.0
	for e in enemies.duplicate():
		if e.dead: continue
		e.take_hit(999, (e.position - lantern_pos).normalized(), 500.0)
		Fx.damage_number(self, e.position, 999, true)
		Fx.sparks(self, e.position, Vector2.UP, true)
	if is_inside_tree(): Fx.hitstop(get_tree(), 0.2)

func end_game(win: bool) -> void:
	over = true
	hud.text = ("VICTORY! " if win else "The lantern went out... ") + "Press Enter to retry"

func _draw() -> void:
	draw_rect(Rect2(0, 0, 1280, 720), Color(0.1, 0.11, 0.15) if phase == "day" else Color(0.03, 0.03, 0.07))
	draw_circle(lantern_pos, 36, Color(1, 0.8, 0.3, 0.25 + 0.5 * lantern_hp / 100.0))
	draw_circle(lantern_pos, 18, Color(1, 0.85, 0.4))
	draw_circle(player_pos, 18, Color(0.9, 0.6, 0.3))
	draw_line(player_pos, player_pos + facing * 24, Color.WHITE, 4)
	if meteor > 0.0:
		var f := 1.0 - meteor / 0.5
		for e in enemies:
			if not e.dead: draw_line(e.position + Vector2(0, -700 * (1.0 - f)), e.position, Color(0.4, 0.7, 1.0, 0.8), 10)
		draw_circle(Vector2(640, 360 - 600 * (1.0 - f)), 40, Color(0.4, 0.75, 1.0))
	if meteor_flash > 0.0:
		draw_rect(Rect2(0, 0, 1280, 720), Color(0.5, 0.8, 1.0, meteor_flash * 2.0))
	if swing > 0.0:
		draw_arc(player_pos, 60, facing.angle() - 0.9, facing.angle() + 0.9, 12, Color(1, 1, 1, 0.8), 6)
