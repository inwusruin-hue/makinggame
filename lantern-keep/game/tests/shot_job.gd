extends SceneTree
# renders the field for one job: JOB=<job> godot -s tests/shot_job.gd  -> /tmp/job_<job>.png (waves of monsters, walking)
var m
var frame := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job(OS.get_environment("JOB"))
		m.player_pos = m.lantern_pos + Vector2(220, 120)
		m.wave = 6
	if frame == 90:
		root.get_texture().get_image().save_png("/tmp/job_%s.png" % OS.get_environment("JOB"))
		quit()
	return false
