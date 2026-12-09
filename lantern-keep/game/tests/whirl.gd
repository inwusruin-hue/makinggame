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
		m.use_adv(0)
	if frame > 2 and frame < 120:
		m.update_whirl(0.016)
	if frame == 120:
		print("whirl enemy hp ", m.enemies[0].hp, " slashes ", m.slashes.size(), " whirl_t ", m.whirl_t)
		quit()
	return false
