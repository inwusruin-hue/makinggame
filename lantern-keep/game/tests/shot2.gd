extends SceneTree
var m
var frame := 0
var job := OS.get_environment("SIMJOB")
func _initialize() -> void:
	pass
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job(job)
		m.facing = Vector2.RIGHT
		m.face_x = 1.0
	if frame >= 2 and m != null: m.facing = Vector2(0.05, float(OS.get_environment("FVY"))).normalized()
	if frame >= 6 and frame % 14 == 6 and frame < 100:
		m.atk_cd = 0.0
		m.attack()
	if frame >= 7 and frame < 100 and (frame - 7) % 14 in [0, 2, 4, 6, 9]:
		var img = root.get_texture().get_image()
		var c = m.player_pos
		var cam = m.cam.get_screen_center_position() if m.cam else c
		img.save_png("/tmp/s_%s%s_%03d.png" % [job, OS.get_environment("FVY"), frame])
	if frame > 100: quit()
	return false
