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
		m.wave = 5
		m.spawn_boss()
		m.boss_ref.hp = int(m.boss_ref.max_hp * 0.2)
	if frame > 2 and frame < 400:
		m.update_boss_magic(0.05)
	if frame == 400:
		print("phase ", m.boss_phase, " bolts ", m.boss_bolts.size(), " player_hp ", m.player_hp, "/", m.player_max, " castle ", m.lantern_hp)
		quit()
	return false
