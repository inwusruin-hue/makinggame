extends SceneTree
var m
var frame := 0
var jobs := ["monk","knight","ranger","cleric","wizard"]
var ji := 0
func _initialize() -> void:
	m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m.start_job("monk")
	m.start_night()
	m.facing = Vector2.RIGHT
func _process(_d: float) -> bool:
	frame += 1
	if frame % 12 == 1:
		var j: String = jobs[ji % 5]
		var tier := ji / 5
		m.start_job(j)
		m.start_night()
		m.rank = tier
		m.gear = {}
		if tier >= 1:
			for s in ["cape","armor","helm","gloves","boots"]:
				m.gear[s] = {"slot": s, "atk": 1, "mag": 1, "epic": tier == 2}
		m.facing = Vector2.RIGHT
	if frame % 12 == 8:
		var img := root.get_texture().get_image()
		var c := img.get_region(Rect2i(Vector2i(m.player_pos) - Vector2i(0,0), Vector2i(1,1)))
		img.save_png("/tmp/s_%d.png" % ji)
		ji += 1
		if ji >= 15: quit()
	return false
