extends SceneTree
var m
var f := 0
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.level = 20
		m.start_night()
		m.passive_on = true
		m.refresh_power()
	if f == 10:
		var img = root.get_texture().get_image()
		img.get_region(Rect2i(480, 220, 320, 260)).save_png("/tmp/rage.png")
		quit()
	return false
