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
		m.ult_on = false
	if f == 8:
		root.get_texture().get_image().get_region(Rect2i(1080, 440, 200, 180)).save_png("/tmp/ulthud.png")
		quit()
	return false
