extends SceneTree
var m
var frame := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("monk")
		m.card_mode = 0
		m.wave = 10
		m.show_cards()
	if frame == 6:
		m.reroll_cards()
	if frame == 12:
		root.get_texture().get_image().save_png("/tmp/chest.png")
		print("tier ", m.chest_tier, " reroll_left ", m.reroll_left)
		quit()
	return false
