extends SceneTree
class Sheet extends Node2D:
	var jobs := ["monk","knight","ranger","bowman","cleric","wizard"]
	func _draw() -> void:
		draw_rect(Rect2(0, 0, 1280, 720), Color(0.25, 0.3, 0.25))
		for r in jobs.size():
			var j: String = jobs[r]
			Fx.gear_job = j
			Fx.hero_rank = 0
			Fx.hero_tier = 2
			for c in 8:
				var p := Vector2(80 + c * 150, 70 + r * 115)
				Fx.hero_moving = c < 3
				Fx.walk_override = [0.0, 0.12, 0.24][c] if c < 3 else -1.0
				Fx.punch_prog = 1.0 if c < 3 else [0.1, 0.25, 0.4, 0.55, 0.8][c - 3]
				Fx.face_vy = 0.0
				Fx.ai_hero(self, p, 1.0, j, "", false, 1.0)
		Fx.punch_prog = 1.0
func _process(_d: float) -> bool:
	return false
func _init() -> void:
	Fx.gear_tier = {"armor": 2, "helm": 2, "gloves": 2, "boots": 2, "cape": 2}
	Fx.pixel_skin = true
	Fx.use_sprites = true
	var s := Sheet.new()
	root.add_child(s)
	var t := Timer.new()
	t.wait_time = 1.0
	t.one_shot = true
	root.add_child(t)
	t.timeout.connect(func():
		root.get_texture().get_image().save_png("/tmp/herosheet.png")
		quit())
	t.start()
