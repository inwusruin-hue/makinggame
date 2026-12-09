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
		m.level = 12
		m.card_mode = 0
		m.start_night()
		for t in 30:
			m.show_cards()
			var hasrec := false
			for c in m.cur_cards: if c.rec: hasrec = true
			if hasrec: break
	if f == 8:
		root.get_texture().get_image().get_region(Rect2i(140, 150, 1000, 420)).save_png("/tmp/cards.png")
		quit()
	return false
