extends SceneTree
var m
var frame := 0
var jobs := ["monk","knight","ranger","cleric","wizard"]
var ji := 0
var phase := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
	if frame > 2 and frame % 6 == 0:
		var j: String = jobs[ji]
		if phase == 0:
			m.start_job(j)
			m.level = 30
			m.start_night()
			for i in 6:
				m.spawn_enemy()
				m.enemies[i].position = m.player_pos + Vector2.from_angle(i * 1.0) * (150 + i * 40)
				m.enemies[i].max_hp = 1000000
				m.enemies[i].hp = 1000000
			m.player_hp = m.player_max
			m.ult_cd = 0.0
			m.use_ult()
			phase = 1
		elif phase == 1:
			for u in m.ult_shows: u.t = u.life * 0.45
			phase = 2
		elif phase == 2:
			root.get_texture().get_image().save_png("/tmp/ush_%s_a.png" % j)
			for u in m.ult_shows: u.t = u.life * 0.75
			phase = 3
		elif phase == 3:
			root.get_texture().get_image().save_png("/tmp/ush_%s_b.png" % j)
			phase = 0
			ji += 1
			if ji >= jobs.size(): quit()
	return false
