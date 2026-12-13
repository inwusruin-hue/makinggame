extends SceneTree
# basic attack growth: STAGE=<level> godot -s tests/shot_stage.gd -> /tmp/stage_<level>.png (knight third combo hit on a pack)
var m
var frame := 0
func _process(_d: float) -> bool:
	frame += 1
	if frame == 2:
		m = load("res://scripts/main.gd").new()
		root.add_child(m)
		m._ready()
		m.start_job("knight")
		m.auto_on = false
		m.level = int(OS.get_environment("STAGE"))
		m.wave = 3
		m.player_pos = m.lantern_pos + Vector2(220, 120)
		m.facing = Vector2.RIGHT
		for i in 6:
			m.spawn_enemy()
			var e = m.enemies[m.enemies.size() - 1]
			e.position = m.player_pos + Vector2(60 + (i % 3) * 38, -50 + (i / 3) * 60)
			e.target = e.position
			e.speed = 0.0
	if frame == 6:
		m.combo_i = 2
		m.atk_cd = 0.0
		m.attack_melee(1.3, 25.0)
	if frame == 11:
		root.get_texture().get_image().save_png("/tmp/stage_%s.png" % OS.get_environment("STAGE"))
		quit()
	return false
