extends SceneTree
# Usage with a disposable data directory: SIMJOB=knight godot --headless --fixed-fps 60 -s tests/court_wave.gd
var m
var seconds := 0.0
var last := -1
var finished := false
func _initialize() -> void:
	seed(1215)
	var job := OS.get_environment("SIMJOB")
	if job not in ["knight","wizard","bowman"]:
		printerr("Set SIMJOB to knight, wizard or bowman")
		quit(2)
		return
	m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m._ready()
	m.start_job(job)
	m.auto_on = true
	m.card_mode = 4
	Fx.base_speed = 3.0
	Engine.time_scale = 3.0

func _process(delta: float) -> bool:
	if finished: return false
	seconds += delta
	if last != m.wave:
		last = m.wave
		print(m.job," wave ",last," time ",int(seconds)," kills ",m.total_kills)
	if m.wave>=11 or m.shop_open or m.over or seconds>520.0:
		var passed: bool = m.wave>=11 and not m.over and not m.shop_open
		print("AUTO ", m.job, " pass=",passed," shop=",m.shop_open," over=",m.over)
		finished = true
		cleanup(passed)
	return false

func cleanup(passed: bool) -> void:
	m.set_process(false)
	for e in m.enemies: e.set_process(false)
	await create_timer(2.0).timeout
	m.queue_free()
	await process_frame
	quit(0 if passed else 1)
