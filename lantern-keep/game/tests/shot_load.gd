extends SceneTree
var m
var frame := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		DirAccess.make_dir_recursive_absolute(m.SAVE_DIR)
		for i in 9:
			var c := ConfigFile.new()
			c.set_value("s", "job", "knight"); c.set_value("s", "wave", i + 2); c.set_value("s", "level", i + 3)
			c.set_value("meta", "name", "검호 test %d" % i); c.set_value("meta", "time", "2026-12-14 21:4%d" % i); c.set_value("meta", "unix", 1000 + i)
			c.save("%s/test_%d.cfg" % [m.SAVE_DIR, i])
		m.load_panel.visible = true
		m.build_load_list()
	if frame == 12:
		root.get_texture().get_image().save_png("/tmp/load_screen.png")
		print("scroll size ", m.load_scroll.size, " list ", m.load_list.size, " sel ", m.select_box.size)
		for i in 9: DirAccess.remove_absolute("%s/test_%d.cfg" % [m.SAVE_DIR, i])
		quit()
	return false
