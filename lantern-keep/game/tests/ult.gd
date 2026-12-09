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
		m.level = 20
		m.start_night()
		m.spawn_enemy()
		m.enemies[0].position = m.player_pos + Vector2(100, 0)
		m.enemies[0].max_hp = 100000
		m.enemies[0].hp = 100000
		m.player_hp = m.player_max
		print("before ", m.player_hp, "/", m.player_max, " enemy ", m.enemies[0].hp)
		m.use_ult()
	if frame == 8:
		print("after ", m.player_hp, " enemy ", m.enemies[0].hp, " cd ", m.ult_cd)
		root.get_texture().get_image().save_png("/tmp/ult2.png")
		quit()
	return false
