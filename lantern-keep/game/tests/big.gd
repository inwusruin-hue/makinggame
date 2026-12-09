extends SceneTree
var m
var frame := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.wave = 8
		m.start_night()
		for i in 6:
			m.spawn_enemy()
			var e = m.enemies[i]
			e.position = m.player_pos + Vector2(-250 + i * 100, -120 + (i % 2) * 140)
			e.speed = 0.0
			if i % 2 == 0: e.make_big()
	if frame == 10:
		root.get_texture().get_image().save_png("/tmp/big.png")
		quit()
	return false
