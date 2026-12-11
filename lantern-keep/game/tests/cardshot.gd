extends SceneTree
var m
var f := 0
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("monk")
		m.level = 30
		m.wave = 14
		m.combo = 23
		m.combo_t = 1.5
		m.card_mode = 0
		m.start_night()
		m.player_hp = m.player_max
	if f == 20:
		m.show_cards()
	if f == 40:
		root.get_texture().get_image().save_png("/tmp/card1.png")
		quit()
	return false
