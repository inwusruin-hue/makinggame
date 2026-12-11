extends SceneTree
# Run with a display (xvfb): plays a scripted fight and saves PNGs.
var m
var frame := 0
func _initialize() -> void:
	m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m.start_night()
	for i in 5:
		m.spawn_enemy()
		m.enemies[i].position = m.player_pos + Vector2(50 + i * 20, (i - 2) * 18)
	m.facing = Vector2.RIGHT
func _process(_d: float) -> bool:
	frame += 1
	if frame in [2, 20, 40]:
		m.atk_cd = 0.0
		m.attack()
	if frame in [5, 24, 44]:
		root.get_texture().get_image().save_png("/tmp/shot_%d.png" % frame)
	if frame > 46: quit()
	return false
