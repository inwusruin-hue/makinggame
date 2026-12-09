extends SceneTree
var m
var f := 0
func _process(delta: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.start_night()
		m.player_hp = m.player_max
		m.passive_on = true
		print("start ", m.player_hp, "/", m.player_max)
	if f == 40:
		print("after ", m.player_hp, " frames ", f, " drained% ", 100.0 * (1.0 - float(m.player_hp) / m.player_max))
		quit()
	return false
