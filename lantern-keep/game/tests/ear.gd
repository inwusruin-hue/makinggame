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
		m.level = 30
		m.gold = 5000
		m.start_night()
	if f == 4:
		var b: int = m.player_max
		m.buy_earring(); m.buy_earring(); m.buy_earring()
		print("ear ", m.earrings, " gold ", m.gold)
		m.toggle_shop()
	if f == 8:
		print("max ", m.player_max)
		root.get_texture().get_image().save_png("/tmp/ear.png")
		quit()
	return false
