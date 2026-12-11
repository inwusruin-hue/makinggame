extends SceneTree
var m
var f := 0
var jobs := ["monk","knight","ranger","bowman","cleric","wizard"]
var i := 0
var step := 0
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
	if f > 2 and f % 6 == 0:
		if i >= jobs.size(): quit(); return false
		var job: String = jobs[i]
		if step == 0:
			m.start_job(job)
			m.level = 60
			for k in ["armor","helm","gloves","boots","cape","belt"]: Fx.gear_tier[k] = 2
			m.start_night()
			for e in m.enemies: e.queue_free()
			m.enemies.clear()
			m.to_spawn = 0
			m.player_pos = Vector2(1180, 720)
			m.spawn_enemy()
			m.enemies[0].position = m.player_pos + Vector2(150, 90)
			m.enemies[0].max_hp = 100000000
			m.enemies[0].hp = 100000000
			Fx.hero_moving = true
			step = 1
		elif step == 1:
			Fx.hero_moving = true
			m.player_pos = Vector2(1180, 720)
			root.get_texture().get_image().get_region(Rect2i(520, 280, 240, 240)).save_png("/tmp/w_%s_a.png" % job)
			step = 2
		elif step == 2:
			Fx.hero_moving = true
			root.get_texture().get_image().get_region(Rect2i(520, 280, 240, 240)).save_png("/tmp/w_%s_b.png" % job)
			Fx.hero_moving = false
			m.atk_anim = 0.3
			step = 3
		elif step == 3:
			m.atk_anim = 0.3 * (1.0 - 0.4)
			Fx.punch_prog = 0.4
			step = 4
		elif step == 4:
			m.atk_anim = 0.3 * (1.0 - 0.4)
			root.get_texture().get_image().get_region(Rect2i(520, 280, 240, 240)).save_png("/tmp/w_%s_c.png" % job)
			step = 0
			i += 1
	return false
