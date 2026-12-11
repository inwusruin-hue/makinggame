extends SceneTree
var m
var frame := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.level = 40
		m.wave = 21
		m.auto_on = true
		m.start_night()
	if frame > 2:
		m.update_boss_magic(0.016)
		if frame % 20 == 0 and m.enemies.size() < 150: m.spawn_enemy()
	if frame % 300 == 0:
		print("f", frame, " wave ", m.wave, " enemies ", m.enemies.size(), " nodes ", Performance.get_monitor(Performance.OBJECT_NODE_COUNT), " mem ", int(Performance.get_monitor(Performance.MEMORY_STATIC)/1048576), "MB rings ", m.rings.size(), " beams ", m.beams.size(), " ghosts ", m.ghosts.size(), " eshots ", m.eshots.size(), " hp ", m.lantern_hp)
	if frame == 1800: quit()
	return false
