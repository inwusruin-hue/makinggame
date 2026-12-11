extends SceneTree
var m
var f := 0
var jobs := ["monk", "knight", "ranger", "cleric", "wizard"]
func _process(_d: float) -> bool:
	f += 1
	if f == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("monk")
		m.level = 20
		m.start_night()
		m.player_pos = Vector2(1280, 720)
		m.enemies.clear()
	if f >= 6 and f % 6 == 0 and f / 6 - 1 < jobs.size() * 2:
		var i: int = f / 6 - 1
		if i > 0 or true:
			pass
	if f == 6:
		m.facing = Vector2.DOWN
		Fx.face_vy = 1.0
	if f == 10:
		root.get_texture().get_image().save_png("/tmp/px_down.png")
		Fx.punch_prog = 0.5
		Fx.face_vy = 0.0
		m.facing = Vector2.RIGHT
	if f == 12:
		root.get_texture().get_image().save_png("/tmp/px_punch.png")
		quit()
	return false
