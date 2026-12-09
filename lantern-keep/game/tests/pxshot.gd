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
		m.level = 20
		m.start_night()
		m.player_pos = Vector2(1280, 720)
	if f == 8:
		root.get_texture().get_image().save_png("/tmp/px_field.png")
		print("pixel_skin ", Fx.pixel_skin, " tex ", Fx.tex("px_knight") != null, " sprites ", Fx.use_sprites)
		quit()
	return false
