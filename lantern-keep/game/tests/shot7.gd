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
		m.toggle_equip()
		
	if frame == 10:
		root.get_texture().get_image().save_png("/tmp/equip.png")
		quit()
	return false
