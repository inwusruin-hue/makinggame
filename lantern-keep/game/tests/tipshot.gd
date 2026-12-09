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
		m.level = 29
		m.wave = 36
		m.start_night()
		m.show_tip(m.L("Monsters grow stronger as you go. Buy Life Earrings and gear from the shop (B)!"))
	if f == 8:
		root.get_texture().get_image().get_region(Rect2i(200, 120, 880, 140)).save_png("/tmp/tip1.png")
		m.tip_t = 0.0
	if f == 12:
		root.get_texture().get_image().get_region(Rect2i(200, 120, 880, 140)).save_png("/tmp/tip2.png")
		quit()
	return false
