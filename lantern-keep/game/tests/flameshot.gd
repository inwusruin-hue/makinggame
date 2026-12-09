extends SceneTree
var m
var f := 0
var st := 0
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.start_night()
		m.lantern_pos = m.player_pos
	if f > 2 and f % 3 == 0:
		if st > 0: root.get_texture().get_image().get_region(Rect2i(280, 60, 720, 600)).save_png("/tmp/fl_%d.png" % (st - 1))
		if st >= 10: quit(); return false
		m.keep_stage = st
		st += 1
	return false
