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
		m.card_mode = 4
		m.build_prio()
	if frame == 10:
		root.get_texture().get_image().save_png("/tmp/prio.png")
		quit()
	return false
