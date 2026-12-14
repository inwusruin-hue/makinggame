extends SceneTree
# soak: start at wave 18 with a Lv17 bowman and watch for a wave that stops progressing; prints the stragglers
var m
var t := 0.0
var last_wave := -1
var last_change := 0.0
var rep := 0.0
func _initialize() -> void:
	Engine.time_scale = 6.0
	Fx.base_speed = 6.0
	m = load("res://scripts/main.gd").new()
	root.add_child(m)
	m._ready()
	m.start_job(OS.get_environment("SIMJOB"))
	m.auto_on = true
	m.card_mode = 4
	m.level = 17
	m.wave = 18
	m.refresh_power()
func _process(delta: float) -> bool:
	t += delta
	if m.wave != last_wave:
		last_wave = m.wave
		last_change = t
		print("wave ", m.wave, " t=", int(t), " lv ", m.level, " castle ", m.lantern_hp, " en ", m.enemies.size(), " to_spawn ", m.to_spawn)
	if t - last_change > 120.0 and t - rep > 30.0:
		rep = t
		print("STUCK wave ", m.wave, " phase ", m.phase, " en ", m.enemies.size(), " to_spawn ", m.to_spawn, " ts ", Engine.time_scale, " player ", m.player_pos, " halt ", Fx.halt)
		for e in m.enemies:
			if not e.dead: print("  ", e.kind, " mut=", e.mutant, " pos ", e.position, " stun ", e.stun_t, " hp ", e.hp, " frozen ", e.frozen, " spd ", e.speed)
	if t > 600.0 or m.over:
		print("END over ", m.over, " wave ", m.wave, " t ", int(t))
		quit()
	return false
